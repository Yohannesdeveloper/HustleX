const express = require("express");
const router = express.Router();
const { sendMail, isEmailConfigured, buildFormalEmail } = require("../services/mail");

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
