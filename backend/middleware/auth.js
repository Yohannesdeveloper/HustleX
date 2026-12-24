const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const mongoose = require("mongoose");
const User = require("../models/User");
const ApiKey = require("../models/ApiKey");

const resolveUserFromBearer = async (token) => {
  if (token.startsWith("hx_live_")) {
    const keyHash = crypto.createHash("sha256").update(token).digest("hex");
    const keyDoc = await ApiKey.findOne({ keyHash, isActive: true });
    if (!keyDoc) {
      return null;
    }
    const user = await User.findById(keyDoc.user).select("-password");
    if (!user) {
      return null;
    }
    ApiKey.updateOne({ _id: keyDoc._id }, { $set: { lastUsedAt: new Date() } }).catch(() => {});
    return user;
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  return User.findById(decoded.userId).select("-password");
};

const auth = async (req, res, next) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");
    console.log("Auth middleware - Token received:", token ? "Yes" : "No");

    if (!token) {
      console.log("Auth middleware - No token provided");
      return res
        .status(401)
        .json({ message: "No token, authorization denied" });
    }

    if (mongoose.connection.readyState !== 1) {
      return res
        .status(503)
        .json({ message: "Database temporarily unavailable" });
    }

    const user = await resolveUserFromBearer(token);

    if (!user) {
      console.log("Auth middleware - Invalid token or API key");
      return res.status(401).json({ message: "Token is not valid" });
    }

    if (!user.currentRole) {
      user.currentRole = Array.isArray(user.roles) && user.roles.length > 0 ? user.roles[0] : "freelancer";
    }

    console.log(
      "Auth middleware - User authenticated successfully:",
      user.email
    );
    req.user = user;
    next();
  } catch (error) {
    console.log("Auth middleware - Error:", error.message);
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError" ||
      error.name === "NotBeforeError"
    ) {
      return res.status(401).json({ message: "Token is not valid" });
    }
    return res
      .status(503)
      .json({ message: "Authentication service temporarily unavailable" });
  }
};

// Admin-only middleware
const adminAuth = async (req, res, next) => {
  try {
    // Optional admin-code header (only valid if ADMIN_CODE is explicitly configured in env)
    const headerCode = req.header("x-admin-code");
    const envAdminCode = process.env.ADMIN_CODE;
    if (headerCode && envAdminCode) {
      const a = Buffer.from(String(headerCode), "utf8");
      const b = Buffer.from(String(envAdminCode), "utf8");
      if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
        return next();
      }
    }
    // First check if user is authenticated
    const token = req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      return res
        .status(401)
        .json({ message: "No token, authorization denied" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select("-password");

    if (!user) {
      return res.status(401).json({ message: "Token is not valid" });
    }

    if (!user.currentRole) {
      user.currentRole = Array.isArray(user.roles) && user.roles.length > 0 ? user.roles[0] : "freelancer";
    }

    // Allow if ADMIN_ID matches or user has admin role
    const isEnvAdmin = process.env.ADMIN_ID && user._id.toString() === process.env.ADMIN_ID;
    const isRoleAdmin = Array.isArray(user.roles) && user.roles.includes('admin');
    if (!isEnvAdmin && !isRoleAdmin) {
      return res.status(403).json({ message: "Admin access required" });
    }

    req.user = user;
    next();
  } catch (error) {
    console.log("Admin auth middleware - Error:", error.message);
    res.status(401).json({ message: "Token is not valid" });
  }
};

// Optional auth - sets req.user if token present, but doesn't reject unauthenticated requests
async function optionalAuth(req, res, next) {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");
    if (!token) return next();
    const user = await resolveUserFromBearer(token);
    if (user) {
      if (!user.currentRole) {
        user.currentRole = Array.isArray(user.roles) && user.roles.length > 0 ? user.roles[0] : "freelancer";
      }
      req.user = user;
    }
  } catch (_) {
    // Token invalid/expired — continue as unauthenticated
  }
  next();
}

module.exports = { auth, adminAuth, optionalAuth };
