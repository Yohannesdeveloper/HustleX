const Job = require("../models/Job");
const { isJobExpired } = require("../lib/clientAccess");
const { notifyJobIndexingLifecycle } = require("./indexingCoordinator");
const { invalidatePattern } = require("../middleware/cache");

async function expireOutdatedJobs() {
  try {
    const activeJobs = await Job.find({
      isActive: true,
      status: { $nin: ["expired", "filled", "declined"] },
      deadline: { $exists: true, $ne: null, $ne: "" },
    })
      .select("_id deadline status isActive approved")
      .lean();

    const expiredIds = activeJobs
      .filter((job) => isJobExpired(job.deadline))
      .map((job) => job._id);

    if (expiredIds.length === 0) return { expiredCount: 0 };

    await Job.updateMany(
      { _id: { $in: expiredIds } },
      { $set: { status: "expired", isActive: false, expiredAt: new Date() } }
    );

    await invalidatePattern("cache:/api/jobs*");

    for (const jobId of expiredIds) {
      notifyJobIndexingLifecycle(jobId, "expired");
    }

    console.log(`⏰ Marked ${expiredIds.length} expired job(s) inactive and notified search engines`);
    return { expiredCount: expiredIds.length };
  } catch (err) {
    console.warn("⚠️  expireOutdatedJobs failed:", err?.message || err);
    return { expiredCount: 0, error: err?.message || String(err) };
  }
}

module.exports = { expireOutdatedJobs };
