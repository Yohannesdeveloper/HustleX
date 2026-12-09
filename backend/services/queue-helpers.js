const {
  emailQueue,
  notificationQueue,
  jobQueue,
  analyticsQueue,
  messageQueue,
} = require("./queues");
const { isQueueEnabled } = require("../lib/redis-config");
const { persistChatMessage } = require("./message-persist");

/**
 * Check if the Bull queue's underlying Redis client is actually connected.
 * Returns false when QUEUE_ENABLED=true but Redis isn't reachable.
 */
function isMessageQueueConnected() {
  try {
    // Bull v4 exposes clients as a Set of ioredis instances
    if (messageQueue.clients && messageQueue.clients.size > 0) {
      const clientsArr = Array.from(messageQueue.clients);
      return clientsArr.some(c => c.status === 'ready' || c.status === 'connecting');
    }
    // Fallback: try direct client access
    if (messageQueue.client) {
      return ['ready', 'connecting'].includes(messageQueue.client.status);
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Queue Helper Functions
 * Easy-to-use functions for adding jobs to queues
 */

// ================================
// Email Queue Helpers
// ================================
async function sendEmail({ to, subject, html, text, priority = "normal" }) {
  const job = await emailQueue.add(
    { to, subject, html, text },
    {
      priority: priority === "high" ? 10 : 5,
      delay: priority === "low" ? 60000 : 0, // Low priority: delay 1 minute
    }
  );

  console.log(`📧 Email job queued: ${job.id} -> ${to}`);
  return job;
}

async function sendBulkEmails(emails) {
  const jobs = await emailQueue.addBulk(
    emails.map(({ to, subject, html, text }) => ({
      name: "bulk-email",
      data: { to, subject, html, text },
    }))
  );

  console.log(`📧 Bulk email jobs queued: ${jobs.length} emails`);
  return jobs;
}

// ================================
// Notification Queue Helpers
// ================================
async function sendNotification({ userId, type, title, message, data }) {
  const job = await notificationQueue.add({
    userId,
    type,
    title,
    message,
    data,
  });

  console.log(`🔔 Notification queued for user ${userId}: ${type}`);
  return job;
}

/**
 * Queue (or directly send if Redis queue is disabled) a Web Push notification
 * for a newly persisted chat message.
 */
async function enqueueMessagePushNotification(messageData) {
  if (!messageData) return null;

  const receiverId = String(
    messageData.receiverId?._id || messageData.receiverId || ""
  );
  const senderId = String(
    messageData.senderId?._id || messageData.senderId || ""
  );
  if (!receiverId || receiverId === senderId) return null;

  const senderProfile = messageData.sender?.profile || messageData.senderId?.profile;
  const senderName =
    [senderProfile?.firstName, senderProfile?.lastName]
      .filter(Boolean)
      .join(" ")
      .trim() ||
    messageData.sender?.email ||
    "New Message";

  let body = (messageData.message || "").trim();
  if (!body) {
    if (messageData.messageType === "voice") {
      body = "Sent a voice message";
    } else if (Array.isArray(messageData.files) && messageData.files.length > 0) {
      body = "Sent an attachment";
    } else {
      body = "Sent you a message";
    }
  } else if (body.length > 120) {
    body = `${body.slice(0, 117)}...`;
  }

  const chatUrl = senderId ? `/chat?userId=${senderId}` : "/chat";

  const payload = {
    userId: receiverId,
    type: "new_message",
    title: senderName,
    message: body,
    data: {
      conversationId: messageData.conversationId,
      senderId,
      url: chatUrl,
    },
  };

  if (isQueueEnabled() && isMessageQueueConnected()) {
    return sendNotification(payload);
  }

  const { sendPushToUser } = require("./push");
  return sendPushToUser(receiverId, {
    title: senderName,
    body,
    url: chatUrl,
    tag: `msg-${messageData.conversationId || senderId}`,
    data: payload.data,
  });
}

async function broadcastNotification({ type, message, data, userIds }) {
  const jobs = await notificationQueue.addBulk(
    userIds.map(userId => ({
      name: "broadcast",
      data: { userId, type, message, data },
    }))
  );

  console.log(`🔔 Broadcast notification to ${jobs.length} users`);
  return jobs;
}

// ================================
// Job Queue Helpers
// ================================
async function postJobToTelegramQueue(jobId) {
  const job = await jobQueue.add({
    action: "post-to-telegram",
    jobId,
  });

  console.log(`💼 Telegram posting queued for job ${jobId}`);
  return job;
}

async function scheduleJobExpirationNotification(jobId, expirationDate) {
  const delay = expirationDate.getTime() - Date.now();
  
  const job = await jobQueue.add(
    {
      action: "send-job-expired-notification",
      jobId,
    },
    { delay: Math.max(0, delay) }
  );

  console.log(`💼 Job expiration notification scheduled for job ${jobId}`);
  return job;
}

// ================================
// Message Queue Helpers
// ================================
async function enqueueChatMessage(messageData) {
  const job = await messageQueue.add(messageData, { priority: 2 });
  return job;
}

/** Non-blocking: worker persists and emits newMessage to both users. */
function enqueueChatMessageAsync(messageData) {
  return enqueueChatMessage(messageData).catch((err) => {
    console.error("❌ Failed to enqueue chat message:", err.message);
    throw err;
  });
}

function isMessageAsyncEnabled() {
  return isQueueEnabled() && process.env.MESSAGE_ASYNC !== "false";
}

/**
 * Sync persist (inline) or blocking queue wait when MESSAGE_ASYNC=false.
 * Skips the queue entirely when Redis isn't actually connected to avoid 8s hangs.
 */
async function persistChatMessageQueued(messageData) {
  if (!isQueueEnabled() || !isMessageQueueConnected()) {
    return persistChatMessage(messageData);
  }

  if (isMessageAsyncEnabled()) {
    await enqueueChatMessageAsync(messageData);
    return null;
  }

  const job = await enqueueChatMessage(messageData);
  const timeoutMs = parseInt(process.env.MESSAGE_QUEUE_TIMEOUT_MS, 10) || 3000;

  return Promise.race([
    job.finished(),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Message queue timeout")), timeoutMs)
    ),
  ]);
}

// ================================
// Analytics Queue Helpers
// ================================
async function trackEvent({ event, data, userId }) {
  const job = await analyticsQueue.add(
    { event, data, userId },
    {
      priority: 1, // Low priority
      removeOnComplete: true, // Don't keep analytics jobs
    }
  );

  return job;
}

// ================================
// Queue Management
// ================================
async function getQueueStatus() {
  const stats = {
    email: {
      counts: await emailQueue.getJobCounts(),
      paused: await emailQueue.isPaused(),
    },
    notifications: {
      counts: await notificationQueue.getJobCounts(),
      paused: await notificationQueue.isPaused(),
    },
    jobs: {
      counts: await jobQueue.getJobCounts(),
      paused: await jobQueue.isPaused(),
    },
    analytics: {
      counts: await analyticsQueue.getJobCounts(),
      paused: await analyticsQueue.isPaused(),
    },
    messages: {
      counts: await messageQueue.getJobCounts(),
      paused: await messageQueue.isPaused(),
    },
  };

  return stats;
}

async function pauseQueue(queueName) {
  const queue = getQueueByName(queueName);
  if (queue) {
    await queue.pause();
    console.log(`⏸️  Queue paused: ${queueName}`);
  }
}

async function resumeQueue(queueName) {
  const queue = getQueueByName(queueName);
  if (queue) {
    await queue.resume();
    console.log(`▶️  Queue resumed: ${queueName}`);
  }
}

async function cleanQueue(queueName, gracePeriod = 3600000) {
  const queue = getQueueByName(queueName);
  if (queue) {
    await queue.clean(gracePeriod);
    console.log(`🧹 Queue cleaned: ${queueName}`);
  }
}

function getQueueByName(queueName) {
  const queues = {
    email: emailQueue,
    notifications: notificationQueue,
    jobs: jobQueue,
    analytics: analyticsQueue,
    messages: messageQueue,
  };
  return queues[queueName];
}

module.exports = {
  sendEmail,
  sendBulkEmails,
  sendNotification,
  broadcastNotification,
  postJobToTelegramQueue,
  scheduleJobExpirationNotification,
  enqueueChatMessage,
  enqueueChatMessageAsync,
  isMessageAsyncEnabled,
  persistChatMessageQueued,
  enqueueMessagePushNotification,
  trackEvent,
  getQueueStatus,
  pauseQueue,
  resumeQueue,
  cleanQueue,
};
