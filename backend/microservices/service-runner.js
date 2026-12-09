#!/usr/bin/env node
/**
 * HustleX Microservice Runner
 * Boots an isolated domain microservice by SERVICE_NAME:
 *   - auth-service         (port 5001): /api/auth, /api/users
 *   - job-service          (port 5002): /api/jobs, /api/applications, /api/companies, /api/recommendations
 *   - chat-service         (port 5003): /api/messages, /api/upload
 *   - notification-service (port 5005): /api/notifications, /api/contact
 */
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const mongoose = require("mongoose");
const connectDB = require("../config/database");
const { initializeRedis } = require("../middleware/cache");

const SERVICE_CONFIGS = {
  "auth-service": {
    defaultPort: 5001,
    routes: [
      { path: "/api/auth", module: "../routes/auth" },
      { path: "/api/users", module: "../routes/users" },
    ],
  },
  "job-service": {
    defaultPort: 5002,
    routes: [
      { path: "/api/jobs", module: "../routes/jobs" },
      { path: "/api/applications", module: "../routes/applications" },
      { path: "/api/companies", module: "../routes/companies" },
      { path: "/api/recommendations", module: "../routes/recommendations" },
    ],
  },
  "chat-service": {
    defaultPort: 5003,
    routes: [
      { path: "/api/messages", module: "../routes/messages" },
      { path: "/api/upload", module: "../routes/upload" },
    ],
  },
  "notification-service": {
    defaultPort: 5005,
    routes: [
      { path: "/api/notifications", module: "../routes/notifications" },
      { path: "/api/contact", module: "../routes/contact" },
    ],
  },
};

const serviceName = process.env.SERVICE_NAME || process.argv[2];
const config = SERVICE_CONFIGS[serviceName];

if (!config) {
  console.error(
    `❌ Unknown SERVICE_NAME "${serviceName}". Valid options: ${Object.keys(SERVICE_CONFIGS).join(", ")}`
  );
  process.exit(1);
}

const PORT = parseInt(process.env.PORT, 10) || config.defaultPort;

connectDB();
initializeRedis();

const app = express();
app.set("trust proxy", true);
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: true, credentials: true }));
app.use(compression());
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));

app.get("/health", (req, res) => {
  res.json({
    service: serviceName,
    status: "ok",
    dbState: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
  });
});

for (const route of config.routes) {
  app.use(route.path, require(route.module));
}

app.use((err, req, res, next) => {
  console.error(`[${serviceName}] Error:`, err.message);
  res.status(err.status || 500).json({ message: err.message || "Internal server error" });
});

const server = app.listen(PORT, () => {
  console.log(`✅ Microservice [${serviceName}] listening on port ${PORT}`);
});

function shutdown() {
  console.log(`🛑 Shutting down [${serviceName}]...`);
  server.close(() => process.exit(0));
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
