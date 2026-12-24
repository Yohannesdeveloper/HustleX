const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";

function getIndexNowConfig() {
  const key = (process.env.INDEXNOW_KEY || "").trim();
  const rawFrontend = (process.env.FRONTEND_URL || "https://hustlexet.com").trim().replace(/\/+$/, "");
  let host = (process.env.INDEXNOW_HOST || "").trim();
  if (!host) {
    try {
      host = new URL(rawFrontend).host;
    } catch {
      host = "hustlexet.com";
    }
  }
  const origin = rawFrontend.startsWith("http") ? rawFrontend : `https://${host}`;
  return {
    key,
    host,
    origin,
    keyLocation: `${origin}/${key}.txt`,
  };
}

/**
 * Submits one or more URLs to the IndexNow API (Bing / Yandex / participating engines).
 * Never throws; logs warnings on failure so caller routes stay resilient.
 * @param {string | string[]} urls
 * @returns {Promise<{ ok: boolean, status?: number, submittedCount?: number, skipped?: boolean, error?: string }>}
 */
async function submitUrlsToIndexNow(urls) {
  const { key, host, origin, keyLocation } = getIndexNowConfig();
  if (!key) {
    console.warn("⚠️  INDEXNOW_KEY not set — skipping IndexNow submission");
    return { ok: false, skipped: true, error: "INDEXNOW_KEY not configured" };
  }

  const inputList = Array.isArray(urls) ? urls : [urls];
  const urlList = Array.from(
    new Set(
      inputList
        .filter((u) => typeof u === "string" && u.trim().length > 0)
        .map((u) => (u.startsWith("http") ? u.trim() : `${origin}${u.startsWith("/") ? "" : "/"}${u.trim()}`))
    )
  );

  if (urlList.length === 0) {
    return { ok: false, skipped: true, error: "No valid URLs to submit" };
  }

  try {
    const res = await fetch(INDEXNOW_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host,
        key,
        keyLocation,
        urlList,
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      console.warn(`⚠️  IndexNow returned ${res.status}: ${body || res.statusText}`);
      return { ok: false, status: res.status, error: body || res.statusText };
    }

    console.log(`🔔 IndexNow notified (${res.status}) for ${urlList.length} URL(s):`, urlList.join(", "));
    return { ok: true, status: res.status, submittedCount: urlList.length };
  } catch (err) {
    console.warn("⚠️  IndexNow submission failed:", err?.message || err);
    return { ok: false, error: err?.message || String(err) };
  }
}

/**
 * Fire-and-forget notification for a job detail page and the main job-listings page.
 * @param {string | import("mongoose").Types.ObjectId} jobId
 */
function notifyJobIndexNow(jobId) {
  if (!jobId) return Promise.resolve({ ok: false, skipped: true });
  return submitUrlsToIndexNow([`/job-details/${String(jobId)}`, "/job-listings"]).catch((err) => {
    console.warn("⚠️  notifyJobIndexNow error:", err?.message || err);
    return { ok: false, error: err?.message || String(err) };
  });
}

module.exports = {
  submitUrlsToIndexNow,
  notifyJobIndexNow,
};
