const dns = require("dns");
const https = require("https");
const mongoose = require("mongoose");

// Some ISP/router DNS resolvers (or Windows falling back to 127.0.0.1) refuse
// SRV lookups from Node (querySrv ECONNREFUSED). Use explicit DNS_SERVERS when
// configured, or fall back to public DNS when Node only has loopback resolvers.
const PUBLIC_DNS_SERVERS = ["8.8.8.8", "8.8.4.4", "1.1.1.1"];
if (process.env.DNS_SERVERS) {
  const dnsServers = process.env.DNS_SERVERS.split(",").map((s) => s.trim()).filter(Boolean);
  if (dnsServers.length) dns.setServers(dnsServers);
} else {
  const currentServers = dns.getServers();
  const isLoopbackOnly =
    currentServers.length === 0 ||
    currentServers.every((s) => s === "127.0.0.1" || s === "::1");
  if (isLoopbackOnly) {
    dns.setServers(PUBLIC_DNS_SERVERS);
  }
}

const fetchDohJson = (url) =>
  new Promise((resolve, reject) => {
    const req = https.get(
      url,
      { timeout: 10000, family: 4, headers: { Accept: "application/dns-json" } },
      (res) => {
        let data = "";
        res.on("data", (chunk) => { data += chunk; });
        res.on("end", () => {
          try {
            resolve(JSON.parse(data));
          } catch (err) {
            reject(err);
          }
        });
      }
    );
    req.on("error", reject);
    req.on("timeout", () => {
      req.destroy(new Error("DoH request timed out"));
    });
  });

const DOH_PROVIDERS = [
  (name, type) =>
    `https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${type}`,
  (name, type) =>
    `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`,
  (name, type) =>
    `https://8.8.8.8/resolve?name=${encodeURIComponent(name)}&type=${type}`,
  (name, type) =>
    `https://1.1.1.1/dns-query?name=${encodeURIComponent(name)}&type=${type}`,
];

const queryDoh = async (name, type) => {
  try {
    return await Promise.any(
      DOH_PROVIDERS.map(async (buildUrl) => {
        const json = await fetchDohJson(buildUrl(name, type));
        if (json && Array.isArray(json.Answer) && json.Answer.length > 0) {
          return json;
        }
        throw new Error(`No ${type} records returned for ${name}`);
      })
    );
  } catch (err) {
    throw err?.errors?.[0] || err || new Error(`DoH lookup failed for ${name}`);
  }
};

// Fallback for networks where Node's UDP SRV lookup fails (ECONNREFUSED / ETIMEOUT)
const resolveSrvViaDoh = async (srvUri) => {
  const parsed = new URL(srvUri);
  const host = parsed.hostname;
  if (host.includes("..")) {
    throw new Error(`Invalid MongoDB hostname (double dot): ${host}`);
  }
  const [srvRes, txtRes] = await Promise.all([
    queryDoh(`_mongodb._tcp.${host}`, "SRV"),
    queryDoh(host, "TXT").catch(() => null),
  ]);

  const hosts = (srvRes?.Answer || [])
    .map((ans) => {
      const parts = String(ans.data || "").trim().split(/\s+/);
      const port = parts[2] || "27017";
      const target = (parts[3] || "").replace(/\.$/, "");
      return target ? `${target}:${port}` : null;
    })
    .filter(Boolean);

  if (!hosts.length) {
    throw new Error(`No SRV records found via DoH for ${host}`);
  }

  const params = new URLSearchParams(parsed.search);
  const txtAnswer = txtRes?.Answer?.[0]?.data;
  if (txtAnswer) {
    const cleaned = String(txtAnswer).replace(/^"|"$/g, "");
    for (const [k, v] of new URLSearchParams(cleaned).entries()) {
      if (!params.has(k)) params.set(k, v);
    }
  }
  if (!params.has("ssl") && !params.has("tls")) {
    params.set("ssl", "true");
  }

  const auth = parsed.username
    ? `${parsed.username}${parsed.password ? `:${parsed.password}` : ""}@`
    : "";
  const dbPath = parsed.pathname && parsed.pathname !== "/" ? parsed.pathname : "/hustlex";
  return `mongodb://${auth}${hosts.join(",")}${dbPath}?${params.toString()}`;
};

const connectDB = async () => {
  try {
    // Enhanced connection options for high concurrency (1M+ users: Atlas M30+, sharded cluster)
    const isProduction = process.env.NODE_ENV === "production";
    const options = {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: isProduction ? 30000 : 12000,
      socketTimeoutMS: 75000,
      connectTimeoutMS: isProduction ? 30000 : 12000,
      heartbeatFrequencyMS: 10000,
      maxPoolSize: parseInt(process.env.MONGO_MAX_POOL_SIZE) || (isProduction ? 100 : 25),
      minPoolSize: parseInt(process.env.MONGO_MIN_POOL_SIZE) || (isProduction ? 10 : 2),
      // Limit simultaneous new connections to prevent thundering-herd on pod startup
      maxConnecting: 10,
      retryWrites: true,
      retryReads: true,
      w: "majority",
      readPreference: process.env.MONGO_READ_PREF || "primaryPreferred",
      family: 4,
      readPreferenceTags: process.env.MONGO_READ_TAGS || undefined,
      // SECURITY: Never allow invalid TLS certificates in production.
      // In development, set MONGODB_TLS_INSECURE=true only if needed (e.g. AV/SSL inspection).
      tlsAllowInvalidCertificates: isProduction
        ? false
        : process.env.MONGODB_TLS_INSECURE === "true",
    };

    let mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/hustlex";
    
    // Add database name to URI if it's missing (fixes Railway MongoDB plugin issue)
    const url = new URL(mongoUri);
    if (!url.pathname || url.pathname === "/" || url.pathname === "") {
      url.pathname = "/hustlex";
      mongoUri = url.toString();
      const safeUri = mongoUri.replace(/:([^:@/]+)@/, ":****@");
      console.log(`ℹ️  Auto-added database name to MongoDB URI: ${safeUri}`);
    }

    let conn;
    try {
      conn = await mongoose.connect(mongoUri, options);
    } catch (srvErr) {
      const errMsg = srvErr?.message || "";
      if (mongoUri.startsWith("mongodb+srv://") && errMsg.includes("querySrv")) {
        console.warn(`⚠️  SRV lookup failed (${errMsg}); resolving via DNS-over-HTTPS...`);
        const directUri = await resolveSrvViaDoh(mongoUri);
        conn = await mongoose.connect(directUri, options);
      } else {
        throw srvErr;
      }
    }

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📊 Database: ${conn.connection.name}`);
    console.log(`📖 Read Preference: ${options.readPreference}`);
    if (process.env.MONGO_READ_PREF) {
      console.log(`   (set via MONGO_READ_PREF — use secondaryPreferred on Atlas replica sets)`);
    }

    if (!global.__hustlexDbEventsHook) {
      global.__hustlexDbEventsHook = true;

      mongoose.connection.on("error", (err) => {
        console.error("❌ Mongoose connection error:", err.message);
      });

      mongoose.connection.on("disconnected", () => {
        if (process.env.NODE_ENV === "production") {
          console.warn("⚠️  Mongoose disconnected from MongoDB");
        }
      });

      mongoose.connection.on("reconnected", () => {
        console.log("🔄 Mongoose reconnected to MongoDB");
      });
    }

    if (process.env.NODE_ENV === "production" && !global.__hustlexDbShutdownHook) {
      global.__hustlexDbShutdownHook = true;
      const shutdown = async () => {
        await mongoose.connection.close();
        console.log("MongoDB connection closed");
        process.exit(0);
      };
      process.once("SIGINT", shutdown);
      process.once("SIGTERM", shutdown);
    }

  } catch (error) {
    const msg = error.message || String(error);
    console.error("❌ Database connection error:", msg);
    if (msg.includes("whitelist")) {
      console.log("💡 If your IP is already in Atlas Network Access, the cause may be TLS/credentials — check the full error above.");
    }
    console.log("⚠️  Server will continue running without database connection");
    console.log("📝 Data operations will fail until connection is restored");

    // Attempt to reconnect after 5 seconds
    setTimeout(() => {
      console.log("🔄 Attempting to reconnect to MongoDB...");
      connectDB();
    }, 5000);
  }
};

/**
 * Wait briefly for an in-progress Mongoose connection instead of failing immediately with 503
 * during server startup or transient reconnects.
 */
const waitForConnection = (timeoutMs = 8000) => {
  if (mongoose.connection.readyState === 1) {
    return Promise.resolve(true);
  }
  return new Promise((resolve) => {
    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      mongoose.connection.off("connected", onConnected);
      resolve(ok);
    };
    const onConnected = () => finish(true);
    const timer = setTimeout(() => finish(mongoose.connection.readyState === 1), timeoutMs);
    mongoose.connection.once("connected", onConnected);
  });
};

connectDB.waitForConnection = waitForConnection;

module.exports = connectDB;
