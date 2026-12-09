const webpush = require("web-push");
const PushSubscription = require("../models/PushSubscription");
const { getCache, setCache, deleteCache } = require("../middleware/cache");

const PUSH_CACHE_TTL = 600; // 10 minutes
const pushCacheKey = (userId) => `push_subs:${String(userId)}`;

async function invalidatePushCache(userId) {
  if (!userId) return;
  await deleteCache(pushCacheKey(userId)).catch(() => {});
}

async function getUserSubscriptions(userId) {
  const key = pushCacheKey(userId);
  const cached = await getCache(key).catch(() => null);
  if (Array.isArray(cached)) {
    return cached;
  }

  const subscriptions = await PushSubscription.find({ userId })
    .select("_id endpoint keys")
    .lean();
  await setCache(key, subscriptions, PUSH_CACHE_TTL).catch(() => {});
  return subscriptions;
}

let vapidConfigured = false;

function ensureVapidConfigured() {
  if (vapidConfigured) return true;

  const publicKey = process.env.VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT || "mailto:support@hustlex.com";

  if (!publicKey || !privateKey) {
    return false;
  }

  webpush.setVapidDetails(subject, publicKey, privateKey);
  vapidConfigured = true;
  return true;
}

function getVapidPublicKey() {
  return process.env.VAPID_PUBLIC_KEY || null;
}

/**
 * Send a Web Push notification to all registered devices for a user.
 * Automatically removes expired/revoked subscriptions (404 / 410).
 */
async function sendPushToUser(userId, payload) {
  if (!ensureVapidConfigured()) {
    return { sent: 0, skipped: true, reason: "VAPID keys not configured" };
  }

  if (!userId) {
    return { sent: 0, skipped: true, reason: "Missing userId" };
  }

  const subscriptions = await getUserSubscriptions(userId);
  if (!subscriptions.length) {
    return { sent: 0, skipped: true, reason: "No subscriptions" };
  }

  const serializedPayload = JSON.stringify({
    title: payload.title || "HustleX",
    body: payload.body || "You have a new notification",
    icon: payload.icon || "/favicon-192x192.png",
    badge: payload.badge || "/favicon-96x96.png",
    tag: payload.tag || "hustlex-message",
    url: payload.url || "/chat",
    data: payload.data || {},
  });

  let sent = 0;
  let removed = 0;

  await Promise.all(
    subscriptions.map(async (sub) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: sub.keys,
          },
          serializedPayload
        );
        sent += 1;
      } catch (err) {
        const statusCode = err?.statusCode;
        if (statusCode === 404 || statusCode === 410) {
          await PushSubscription.deleteOne({ _id: sub._id }).catch(() => {});
          removed += 1;
        } else {
          console.error(
            `❌ Web Push failed for user ${userId} (${statusCode || "err"}):`,
            err.message
          );
        }
      }
    })
  );

  if (removed > 0) {
    await invalidatePushCache(userId);
  }

  return { sent, removed };
}

module.exports = {
  ensureVapidConfigured,
  getVapidPublicKey,
  sendPushToUser,
  invalidatePushCache,
};
