const Job = require("../models/Job");
const Blog = require("../models/Blog");
const User = require("../models/User");
const Application = require("../models/Application");
const { getGoogleIndexingLogs } = require("./googleIndexingService");
const { isJobExpired } = require("../lib/clientAccess");

async function runSeoAndGrowthAudit() {
  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const [
    allJobs,
    allBlogs,
    totalUsers,
    newUsers7d,
    newUsers30d,
    totalApplications,
    applications30d,
  ] = await Promise.all([
    Job.find({})
      .select("title description category status approved isActive deadline slug seo reportCount views applicationCount createdAt updatedAt")
      .lean(),
    Blog.find({}).select("title slug content isPublished createdAt updatedAt").lean(),
    User.countDocuments({}),
    User.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
    User.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
    Application.countDocuments({}),
    Application.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
  ]);

  let activeJobsCount = 0;
  let expiredJobsCount = 0;
  let pendingJobsCount = 0;
  let reportedJobsCount = 0;
  let thinJobsCount = 0;
  let missingSlugJobs = 0;
  let totalJobViews = 0;
  const titleMap = new Map();
  const categoryStats = new Map();

  for (const job of allJobs) {
    totalJobViews += Number(job.views || 0);
    if (Number(job.reportCount || 0) > 0) reportedJobsCount++;
    if (!job.slug) missingSlugJobs++;

    const expired =
      job.status === "expired" ||
      job.status === "filled" ||
      job.isActive === false ||
      isJobExpired(job.deadline);

    if (!job.approved && job.status !== "declined") {
      pendingJobsCount++;
    } else if (expired) {
      expiredJobsCount++;
    } else if (job.approved && job.isActive) {
      activeJobsCount++;
      const plainDesc = String(job.description || "").replace(/<[^>]*>/g, "").trim();
      if (plainDesc.length < 100) thinJobsCount++;

      const normTitle = String(job.title || "").toLowerCase().trim();
      if (normTitle) {
        const list = titleMap.get(normTitle) || [];
        list.push(String(job._id));
        titleMap.set(normTitle, list);
      }

      const cat = String(job.category || "Uncategorized").trim();
      const prev = categoryStats.get(cat) || { category: cat, activeJobs: 0, applications: 0 };
      prev.activeJobs += 1;
      prev.applications += Number(job.applicationCount || 0);
      categoryStats.set(cat, prev);
    }
  }

  const duplicateJobTitles = Array.from(titleMap.entries())
    .filter(([, ids]) => ids.length > 1)
    .map(([title, ids]) => ({ title, count: ids.length, jobIds: ids.slice(0, 5) }))
    .slice(0, 15);

  const publishedBlogs = allBlogs.filter((b) => b.isPublished);
  const thinBlogs = publishedBlogs
    .filter((b) => String(b.content || "").replace(/<[^>]*>/g, "").trim().length < 300)
    .map((b) => ({ id: String(b._id), title: b.title, slug: b.slug }));

  const topCategories = Array.from(categoryStats.values())
    .sort((a, b) => b.activeJobs - a.activeJobs)
    .slice(0, 10);

  const indexingLogs = getGoogleIndexingLogs();

  return {
    generatedAt: now.toISOString(),
    seoHealth: {
      activeIndexableJobs: activeJobsCount,
      expiredJobs: expiredJobsCount,
      pendingModerationJobs: pendingJobsCount,
      reportedJobs: reportedJobsCount,
      thinContentJobs: thinJobsCount,
      missingSlugJobs,
      duplicateJobTitles,
      publishedBlogs: publishedBlogs.length,
      thinBlogs,
    },
    growthMetrics: {
      measured: true,
      totalUsers,
      newUsers7d,
      newUsers30d,
      totalApplications,
      applications30d,
      totalJobViews,
      applicationPerActiveJob:
        activeJobsCount > 0 ? Number((totalApplications / activeJobsCount).toFixed(2)) : 0,
      topCategories,
      note: "Organic search impressions/clicks and DAU/MAU should be viewed in Google Search Console, GA4, and Microsoft Clarity.",
    },
    indexing: {
      indexNowConfigured: Boolean((process.env.INDEXNOW_KEY || "").trim()),
      googleIndexingConfigured: Boolean(
        (process.env.GOOGLE_INDEXING_CLIENT_EMAIL && process.env.GOOGLE_INDEXING_PRIVATE_KEY) ||
          process.env.GOOGLE_INDEXING_CREDENTIALS_JSON ||
          process.env.GOOGLE_APPLICATION_CREDENTIALS
      ),
      recentGoogleLogs: indexingLogs.slice(0, 20),
    },
  };
}

module.exports = { runSeoAndGrowthAudit };
