const { notifyJobIndexNow } = require("./indexNowService");
const { publishGoogleIndexing } = require("./googleIndexingService");
const { invalidatePattern } = require("../middleware/cache");

function getJobCanonicalUrl(jobId) {
  const rawFrontend = (process.env.FRONTEND_URL || "https://hustlexet.com").trim().replace(/\/+$/, "");
  const origin = rawFrontend.startsWith("http") ? rawFrontend : `https://${rawFrontend}`;
  return `${origin}/job-details/${String(jobId)}`;
}

async function invalidateSitemapCache() {
  try {
    await invalidatePattern("seo:sitemap");
  } catch (err) {
    console.warn("⚠️  Failed to invalidate sitemap cache:", err?.message || err);
  }
}

/**
 * Notify Google Indexing API + IndexNow and refresh sitemap cache for job lifecycle events.
 * @param {string | import("mongoose").Types.ObjectId} jobId
 * @param {"published" | "updated" | "expired" | "deleted"} eventType
 */
async function notifyJobIndexingLifecycle(jobId, eventType) {
  if (!jobId) return;
  const jobUrl = getJobCanonicalUrl(jobId);
  const googleType = eventType === "expired" || eventType === "deleted" ? "URL_DELETED" : "URL_UPDATED";

  await invalidateSitemapCache();

  const results = await Promise.allSettled([
    notifyJobIndexNow(jobId),
    publishGoogleIndexing(jobUrl, googleType),
  ]);

  return results;
}

module.exports = {
  notifyJobIndexingLifecycle,
  invalidateSitemapCache,
};
