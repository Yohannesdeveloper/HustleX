const crypto = require("crypto");
const fs = require("fs");

const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GOOGLE_INDEXING_URL = "https://indexing.googleapis.com/v3/urlNotifications:publish";
const INDEXING_SCOPE = "https://www.googleapis.com/auth/indexing";
const DEDUP_WINDOW_MS = 5 * 60 * 1000;

let cachedAccessToken = null;
let cachedTokenExpiryMs = 0;
const recentSubmissions = new Map();
const submissionLog = [];
const MAX_LOG_ENTRIES = 100;

function recordLog(entry) {
  submissionLog.unshift({ ...entry, timestamp: new Date().toISOString() });
  if (submissionLog.length > MAX_LOG_ENTRIES) {
    submissionLog.length = MAX_LOG_ENTRIES;
  }
}

function loadServiceAccountCredentials() {
  const email = (process.env.GOOGLE_INDEXING_CLIENT_EMAIL || "").trim();
  const rawKey = (process.env.GOOGLE_INDEXING_PRIVATE_KEY || "").trim();
  if (email && rawKey) {
    return {
      client_email: email,
      private_key: rawKey.replace(/\\n/g, "\n"),
    };
  }

  const rawJson = (process.env.GOOGLE_INDEXING_CREDENTIALS_JSON || "").trim();
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson);
      if (parsed.client_email && parsed.private_key) {
        return {
          client_email: parsed.client_email,
          private_key: parsed.private_key.replace(/\\n/g, "\n"),
        };
      }
    } catch (err) {
      console.warn("⚠️  Invalid GOOGLE_INDEXING_CREDENTIALS_JSON:", err.message);
    }
  }

  const credPath = (process.env.GOOGLE_APPLICATION_CREDENTIALS || "").trim();
  if (credPath && fs.existsSync(credPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(credPath, "utf8"));
      if (parsed.client_email && parsed.private_key) {
        return parsed;
      }
    } catch (err) {
      console.warn("⚠️  Failed to read GOOGLE_APPLICATION_CREDENTIALS:", err.message);
    }
  }

  return null;
}

function base64UrlEncode(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(input, "utf8");
  return buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function getGoogleAccessToken(creds) {
  const now = Date.now();
  if (cachedAccessToken && now < cachedTokenExpiryMs - 60_000) {
    return cachedAccessToken;
  }

  const iat = Math.floor(now / 1000);
  const exp = iat + 3600;
  const header = base64UrlEncode(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claimSet = base64UrlEncode(
    JSON.stringify({
      iss: creds.client_email,
      scope: INDEXING_SCOPE,
      aud: GOOGLE_TOKEN_URL,
      iat,
      exp,
    })
  );

  const unsignedJwt = `${header}.${claimSet}`;
  const signer = crypto.createSign("RSA-SHA256");
  signer.update(unsignedJwt);
  const signature = base64UrlEncode(signer.sign(creds.private_key));
  const assertion = `${unsignedJwt}.${signature}`;

  const body = new URLSearchParams({
    grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
    assertion,
  });

  const res = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
    signal: AbortSignal.timeout(8000),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Google OAuth token error (${res.status}): ${errText || res.statusText}`);
  }

  const data = await res.json();
  cachedAccessToken = data.access_token;
  cachedTokenExpiryMs = now + (Number(data.expires_in) || 3600) * 1000;
  return cachedAccessToken;
}

/**
 * Publishes a URL_UPDATED or URL_DELETED notification to the Google Indexing API.
 * Retries transient 429/5xx errors and deduplicates repeated calls within 5 minutes.
 * @param {string} url
 * @param {"URL_UPDATED" | "URL_DELETED"} type
 */
async function publishGoogleIndexing(url, type = "URL_UPDATED") {
  const creds = loadServiceAccountCredentials();
  if (!creds) {
    return { ok: false, skipped: true, error: "Google Indexing credentials not configured" };
  }

  const dedupKey = `${type}:${url}`;
  const lastSent = recentSubmissions.get(dedupKey);
  if (lastSent && Date.now() - lastSent < DEDUP_WINDOW_MS) {
    return { ok: true, deduplicated: true, url, type };
  }

  const maxAttempts = 3;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const token = await getGoogleAccessToken(creds);
      const res = await fetch(GOOGLE_INDEXING_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ url, type }),
        signal: AbortSignal.timeout(8000),
      });

      if (res.ok) {
        recentSubmissions.set(dedupKey, Date.now());
        recordLog({ engine: "google", url, type, status: res.status, ok: true });
        console.log(`🔔 Google Indexing notified (${type}, ${res.status}): ${url}`);
        return { ok: true, status: res.status, url, type };
      }

      const errText = await res.text().catch(() => "");
      if ((res.status === 429 || res.status >= 500) && attempt < maxAttempts) {
        const delayMs = 500 * Math.pow(2, attempt - 1);
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
      }

      recordLog({ engine: "google", url, type, status: res.status, ok: false, error: errText });
      console.warn(`⚠️  Google Indexing returned ${res.status} for ${url}: ${errText || res.statusText}`);
      return { ok: false, status: res.status, error: errText || res.statusText };
    } catch (err) {
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 500 * Math.pow(2, attempt - 1)));
        continue;
      }
      recordLog({ engine: "google", url, type, ok: false, error: err?.message || String(err) });
      console.warn("⚠️  Google Indexing request failed:", err?.message || err);
      return { ok: false, error: err?.message || String(err) };
    }
  }
  return { ok: false, error: "Max retries exceeded" };
}

function getGoogleIndexingLogs() {
  return submissionLog.slice();
}

module.exports = {
  publishGoogleIndexing,
  getGoogleIndexingLogs,
};
