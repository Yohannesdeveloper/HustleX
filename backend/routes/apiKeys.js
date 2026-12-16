const express = require("express");
const crypto = require("crypto");
const router = express.Router();
const { auth } = require("../middleware/auth");
const ApiKey = require("../models/ApiKey");
const Job = require("../models/Job");
const User = require("../models/User");

const hashApiKey = (rawKey) =>
  crypto.createHash("sha256").update(rawKey).digest("hex");

// GET /api/api-keys — list active API keys for the authenticated user
router.get("/", auth, async (req, res) => {
  try {
    const keys = await ApiKey.find({ user: req.user._id, isActive: true })
      .sort({ createdAt: -1 })
      .select("_id label prefix lastFour lastUsedAt createdAt");

    res.json({
      keys: keys.map((k) => ({
        id: k._id.toString(),
        label: k.label,
        prefix: k.prefix,
        lastFour: k.lastFour,
        maskedKey: `${k.prefix}${"*".repeat(32)}${k.lastFour}`,
        lastUsedAt: k.lastUsedAt,
        createdAt: k.createdAt,
      })),
    });
  } catch (error) {
    console.error("List API keys error:", error);
    res.status(500).json({ message: "Failed to load API keys" });
  }
});

// POST /api/api-keys — generate and store a new unique API key
router.post("/", auth, async (req, res) => {
  try {
    const activeCount = await ApiKey.countDocuments({
      user: req.user._id,
      isActive: true,
    });
    if (activeCount >= 10) {
      return res
        .status(400)
        .json({ message: "Maximum of 10 active API keys reached. Revoke an existing key first." });
    }

    const rawLabel = typeof req.body?.label === "string" ? req.body.label.trim() : "";
    const label = rawLabel.slice(0, 80) || `API Key #${activeCount + 1}`;
    const rawKey = `hx_live_${crypto.randomBytes(24).toString("hex")}`;
    const keyHash = hashApiKey(rawKey);
    const prefix = rawKey.slice(0, 12);
    const lastFour = rawKey.slice(-4);

    const created = await ApiKey.create({
      user: req.user._id,
      label,
      keyHash,
      prefix,
      lastFour,
    });

    res.status(201).json({
      key: {
        id: created._id.toString(),
        label: created.label,
        key: rawKey,
        maskedKey: `${prefix}${"*".repeat(32)}${lastFour}`,
        createdAt: created.createdAt,
        lastUsedAt: created.lastUsedAt,
      },
    });
  } catch (error) {
    console.error("Create API key error:", error);
    res.status(500).json({ message: "Failed to generate API key" });
  }
});

// DELETE /api/api-keys/:id — revoke an API key owned by the user
router.delete("/:id", auth, async (req, res) => {
  try {
    const updated = await ApiKey.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id, isActive: true },
      { isActive: false },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "API key not found" });
    }

    res.json({ message: "API key revoked", id: req.params.id });
  } catch (error) {
    console.error("Revoke API key error:", error);
    res.status(500).json({ message: "Failed to revoke API key" });
  }
});

// GET /api/api-keys/platform-info — structured HustleX platform overview & live stats (authenticated via JWT or hx_live_ API key)
router.get("/platform-info", auth, async (req, res) => {
  try {
    const [activeJobsCount, freelancersCount, clientsCount] = await Promise.all([
      Job.countDocuments({ status: { $ne: "closed" } }),
      User.countDocuments({ roles: "freelancer" }),
      User.countDocuments({ roles: "client" }),
    ]);

    res.json({
      platform: {
        name: "HustleX",
        founded: 2026,
        country: "Ethiopia",
        website: "https://hustlexet.com",
        supportEmail: "support@hustlexet.com",
        description:
          "Ethiopian freelance marketplace connecting local professionals with businesses locally and worldwide across 200+ skills.",
      },
      liveMetrics: {
        activeJobs: activeJobsCount,
        registeredFreelancers: freelancersCount,
        registeredClients: clientsCount,
      },
      pricingPlans: [
        {
          id: "free",
          name: "Free Trial",
          priceETB: 0,
          billing: "forever",
          jobLimit: "Up to 3 jobs (lifetime)",
        },
        {
          id: "basic",
          name: "Basic Plan",
          priceETB: 999,
          billing: "monthly",
          jobLimit: "Up to 10 jobs per month",
        },
        {
          id: "premium",
          name: "Premium Plan",
          priceETB: 9999,
          billing: "monthly",
          jobLimit: "Unlimited job posts",
        },
      ],
      paymentMethods: ["Telebirr", "CBE Birr", "Awash Bank"],
      availableEndpoints: [
        { method: "GET", path: "/api/api-keys/platform-info", description: "HustleX overview, pricing, payment methods, and live metrics" },
        { method: "GET", path: "/api/jobs", description: "List active job postings" },
        { method: "POST", path: "/api/jobs", description: "Create a new job posting" },
        { method: "GET", path: "/api/applications", description: "Retrieve authorized applications" },
        { method: "GET", path: "/api/users/freelancers", description: "Browse freelancer profiles" },
        { method: "GET", path: "/api/statistics", description: "Platform statistics" },
      ],
    });
  } catch (error) {
    console.error("Platform info API error:", error);
    res.status(500).json({ message: "Failed to retrieve HustleX platform info" });
  }
});

module.exports = router;
