const express = require("express");
const router = express.Router();
const { auth } = require("../middleware/auth");
const PushSubscription = require("../models/PushSubscription");
const { getVapidPublicKey, invalidatePushCache } = require("../services/push");
const { sendMail, isEmailConfigured, buildFormalEmail } = require("../services/mail");

router.get("/vapid-public-key", (req, res) => {
  const publicKey = getVapidPublicKey();
  if (!publicKey) {
    return res.status(503).json({
      message: "Web Push is not configured on this server",
      configured: false,
    });
  }
  res.json({ publicKey, configured: true });
});

router.post("/subscribe", auth, async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const { endpoint, keys } = req.body || {};

    if (!endpoint || !keys?.p256dh || !keys?.auth) {
      return res.status(400).json({
        message: "Invalid push subscription payload (endpoint and keys required)",
      });
    }

    await PushSubscription.findOneAndUpdate(
      { endpoint },
      {
        userId,
        endpoint,
        keys: {
          p256dh: keys.p256dh,
          auth: keys.auth,
        },
        userAgent: req.get("user-agent") || "",
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    await invalidatePushCache(userId);

    res.status(200).json({ message: "Subscribed to push notifications" });
  } catch (error) {
    console.error("Error saving push subscription:", error);
    res.status(500).json({ message: "Failed to save push subscription" });
  }
});

router.post("/unsubscribe", auth, async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const { endpoint } = req.body || {};

    if (!endpoint) {
      return res.status(400).json({ message: "Endpoint is required" });
    }

    await PushSubscription.deleteOne({ userId, endpoint });
    await invalidatePushCache(userId);
    res.status(200).json({ message: "Unsubscribed from push notifications" });
  } catch (error) {
    console.error("Error removing push subscription:", error);
    res.status(500).json({ message: "Failed to remove push subscription" });
  }
});

router.post("/email", async (req, res) => {
  const { to, subject, body, html } = req.body;

  if (!to || !subject || !body) {
    return res
      .status(400)
      .json({ message: "Missing required fields: to, subject, body" });
  }

  if (!isEmailConfigured()) {
    return res.status(200).json({
      message: "Email service not configured. Notification skipped.",
      skipped: true,
    });
  }

  try {
    const emailPayload = html
      ? { text: body, html }
      : buildFormalEmail({
          subtitle: "Platform Notification",
          title: subject,
          greeting: "Dear HustleX User,",
          paragraphs: [body],
          signature: "The HustleX Team",
          recipientEmail: to,
        });

    const result = await sendMail({
      to,
      subject,
      ...emailPayload,
    });
    res.status(200).json({
      message: result.queued ? "Email queued successfully" : "Email sent successfully",
      ...result,
    });
  } catch (error) {
    console.error("❌ Error sending email:", error.message);
    res.status(200).json({
      message: "Email notification failed but application status was updated",
      error: error.message,
      warning: true,
    });
  }
});

module.exports = router;
