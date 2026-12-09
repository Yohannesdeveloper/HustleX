#!/usr/bin/env node
/**
 * Background worker — run separately from API pods at scale.
 *   npm run worker
 *
 * Processes: email, notifications, Telegram posts, analytics.
 */
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });

const connectDB = require("../config/database");
const { initializeRedis } = require("../middleware/cache");
connectDB();
initializeRedis();

const {
  emailQueue,
  notificationQueue,
  jobQueue,
  analyticsQueue,
  messageQueue,
} = require("../services/queues");
const { persistChatMessage } = require("../services/message-persist");
const { enqueueMessagePushNotification } = require("../services/queue-helpers");
const { sendPushToUser } = require("../services/push");
const { deliverMail, isEmailConfigured } = require("../services/mail");
const { emitToRooms, closeRealtimeClients } = require("../services/realtime");

console.log("🚀 HustleX queue worker starting...");

emailQueue.process(async (job) => {
  const { to, subject, html, text } = job.data;
  if (!isEmailConfigured()) {
    throw new Error("Email not configured");
  }
  await deliverMail({ to, subject, html, text });
  console.log(`✅ Email sent to ${to}`);
  return { success: true, to };
});

notificationQueue.process(async (job) => {
  const { userId, type, title, message, data } = job.data;
  await emitToRooms(`user:${userId}`, "notification", {
    type,
    title,
    message,
    data,
    timestamp: new Date().toISOString(),
  });

  const pushResult = await sendPushToUser(userId, {
    title: title || "HustleX",
    body: message,
    url: data?.url || "/chat",
    tag: data?.conversationId ? `msg-${data.conversationId}` : `notif-${type || "general"}`,
    data,
  });

  return { success: true, userId, pushResult };
});

jobQueue.process(async (job) => {
  const { action, jobId, data } = job.data;
  switch (action) {
    case "post-to-telegram": {
      const postJobToTelegram = require("../postToTelegram");
      const Job = require("../models/Job");
      const doc = await Job.findById(jobId);
      if (doc) await postJobToTelegram(doc);
      break;
    }
    default:
      console.warn(`Unknown job action: ${action}`);
  }
  return { success: true, action, jobId };
});

analyticsQueue.process(async (job) => {
  const { event, userId } = job.data;
  if (process.env.NODE_ENV !== "production") {
    console.log(`📊 ${event}`, userId || "anonymous");
  }
  return { success: true };
});

messageQueue.process(20, async (job) => {
  const { clientMessageId, ...payload } = job.data;
  const messageData = await persistChatMessage(payload);
  const enriched = { ...messageData, clientMessageId: clientMessageId || null };
  const receiverId = String(payload.receiverId);
  const senderId = String(payload.senderId);
  await emitToRooms([`user:${receiverId}`, `user:${senderId}`], "newMessage", enriched);
  await enqueueMessagePushNotification(messageData).catch((err) => {
    console.warn("Push notification enqueue failed:", err.message);
  });
  return messageData;
});

[emailQueue, notificationQueue, jobQueue, analyticsQueue, messageQueue].forEach((q) => {
  q.on("failed", (job, err) => {
    console.error(`❌ ${q.name} job ${job?.id} failed:`, err.message);
  });
});

async function shutdown() {
  console.log("🛑 Shutting down queue worker...");
  await Promise.all([
    emailQueue.close(),
    notificationQueue.close(),
    jobQueue.close(),
    analyticsQueue.close(),
    messageQueue.close(),
    closeRealtimeClients(),
  ]);
  process.exit(0);
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

console.log("✅ Queue worker ready (email, notifications, jobs, messages, analytics)");
