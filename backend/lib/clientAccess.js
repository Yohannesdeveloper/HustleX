const mongoose = require("mongoose");
const Job = require("../models/Job");
const Application = require("../models/Application");
const JobInvite = require("../models/JobInvite");
const User = require("../models/User");
const { invalidatePattern } = require("../middleware/cache");

const MAX_DEADLINE_DAYS = 30;
const INVITES_PER_VACANCY = 15;
const CLOSED_JOB_STATUSES = ["filled", "closed", "declined", "expired"];

/**
 * Check whether the given user has admin privileges.
 */
function isAdminUser(user) {
  if (!user) return false;
  const adminEmail = (process.env.ADMIN_EMAIL || "hustlexet@gmail.com").toLowerCase().trim();
  const userEmail = String(user.email || "").toLowerCase().trim();
  const isEnvAdminId =
    Boolean(process.env.ADMIN_ID) && String(user._id) === String(process.env.ADMIN_ID);
  return (
    (Array.isArray(user.roles) && user.roles.includes("admin")) ||
    user.currentRole === "admin" ||
    Boolean(userEmail && userEmail === adminEmail) ||
    isEnvAdminId
  );
}

/**
 * Check whether the given user is the platform Creator ("black" specialBadge
 * or assigned creator account name).
 */
function isCreatorUser(user) {
  if (!user) return false;
  if (user.profile?.specialBadge === "black" || user.specialBadge === "black") {
    return true;
  }
  const fullName = `${user.profile?.firstName || ""} ${user.profile?.lastName || ""}`
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
  return (
    (fullName.includes("yohannes") && fullName.includes("fikre")) ||
    fullName.includes("yohannesfikre")
  );
}

/**
 * Parse a deadline string into an end-of-day UTC Date.
 */
function parseDeadlineEndOfDay(deadline) {
  if (!deadline) return null;
  const raw = String(deadline).trim();
  if (!raw) return null;

  const ymd = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  if (ymd) {
    const year = Number(ymd[1]);
    const month = Number(ymd[2]) - 1;
    const day = Number(ymd[3]);
    const date = new Date(Date.UTC(year, month, day, 23, 59, 59, 999));
    return Number.isNaN(date.getTime()) ? null : date;
  }

  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return null;
  parsed.setUTCHours(23, 59, 59, 999);
  return parsed;
}

/**
 * Validate a submitted job deadline (required, not in past, within MAX_DEADLINE_DAYS).
 */
function validateJobDeadline(deadline, now = new Date()) {
  if (!deadline || !String(deadline).trim()) {
    return { valid: false, message: "Job deadline is required" };
  }

  const end = parseDeadlineEndOfDay(deadline);
  if (!end) {
    return { valid: false, message: "Invalid job deadline date" };
  }

  // Earliest current calendar date anywhere on Earth (UTC-12)
  const earliestNow = new Date(now.getTime() - 12 * 60 * 60 * 1000);
  const earliestAllowedMs = Date.UTC(
    earliestNow.getUTCFullYear(),
    earliestNow.getUTCMonth(),
    earliestNow.getUTCDate(),
    0,
    0,
    0,
    0
  );
  if (end.getTime() < earliestAllowedMs) {
    return { valid: false, message: "Job deadline cannot be in the past" };
  }

  const maxEndMs =
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 23, 59, 59, 999) +
    (MAX_DEADLINE_DAYS + 1) * 24 * 60 * 60 * 1000;
  if (end.getTime() > maxEndMs) {
    return {
      valid: false,
      message: `Job deadline cannot be more than ${MAX_DEADLINE_DAYS} days from today`,
    };
  }

  return { valid: true, endDate: end };
}

/**
 * Check whether a job has passed its deadline (or legacy 30-day fallback window).
 */
function isJobExpired(job, now = new Date()) {
  if (!job) return true;
  if (job.deadline) {
    const end = parseDeadlineEndOfDay(job.deadline);
    if (end) return now.getTime() > end.getTime();
  }
  if (job.createdAt) {
    const createdMs = new Date(job.createdAt).getTime();
    if (!Number.isNaN(createdMs)) {
      return now.getTime() > createdMs + MAX_DEADLINE_DAYS * 24 * 60 * 60 * 1000;
    }
  }
  return true;
}

/**
 * Check whether a job is currently open, approved, unfilled, and unexpired.
 */
function isJobOpenForRecruiting(job, now = new Date()) {
  if (!job) return false;
  if (job.isActive === false || job.approved !== true) return false;
  if (CLOSED_JOB_STATUSES.includes(job.status)) return false;
  return !isJobExpired(job, now);
}

/**
 * Return all currently open, approved, unexpired jobs posted by a client,
 * lazily closing any approved jobs whose deadline has passed.
 */
async function getOpenClientJobs(userId) {
  if (!userId || !mongoose.Types.ObjectId.isValid(String(userId))) {
    return [];
  }

  const candidates = await Job.find({
    postedBy: userId,
    isActive: true,
    approved: true,
    status: { $nin: CLOSED_JOB_STATUSES },
  })
    .sort({ createdAt: -1 })
    .lean();

  const now = new Date();
  const openJobs = [];
  const expiredIds = [];

  for (const job of candidates) {
    if (isJobExpired(job, now)) {
      expiredIds.push(job._id);
    } else {
      openJobs.push(job);
    }
  }

  if (expiredIds.length > 0) {
    Job.updateMany(
      { _id: { $in: expiredIds } },
      { $set: { isActive: false, status: "expired" } }
    )
      .then(() => invalidatePattern("cache:/api/jobs*"))
      .catch((err) => console.error("Failed to mark expired jobs:", err.message));
  }

  return openJobs;
}

/**
 * Determine whether a client currently has at least one open, approved, unexpired job
 * (or has an unexpired job awaiting admin review).
 */
async function getClientJobAccess(userOrId) {
  if (
    userOrId &&
    typeof userOrId === "object" &&
    (isAdminUser(userOrId) || isCreatorUser(userOrId))
  ) {
    return {
      unlocked: true,
      isAdmin: isAdminUser(userOrId),
      isCreator: isCreatorUser(userOrId),
      hasApprovedJob: true,
      hasPendingJob: false,
      openJobCount: 0,
    };
  }

  const rawId =
    userOrId && typeof userOrId === "object" && userOrId._id
      ? userOrId._id
      : userOrId;

  if (!rawId || !mongoose.Types.ObjectId.isValid(String(rawId))) {
    return {
      unlocked: false,
      isAdmin: false,
      hasApprovedJob: false,
      hasPendingJob: false,
      openJobCount: 0,
    };
  }

  const userId = new mongoose.Types.ObjectId(String(rawId));
  const now = new Date();

  const [openJobs, pendingCandidates] = await Promise.all([
    getOpenClientJobs(userId),
    Job.find({
      postedBy: userId,
      isActive: true,
      approved: false,
      status: { $nin: CLOSED_JOB_STATUSES },
    })
      .select("deadline createdAt")
      .lean(),
  ]);

  const hasPending = pendingCandidates.some((job) => !isJobExpired(job, now));

  return {
    unlocked: openJobs.length > 0,
    isAdmin: false,
    hasApprovedJob: openJobs.length > 0,
    hasPendingJob: hasPending,
    openJobCount: openJobs.length,
  };
}

/**
 * Inspect applications and accepted invites between two users to distinguish:
 * - active: linked via an open approved job OR an active hired application
 * - hasPastRelationship: linked only via closed/filled/expired jobs
 */
async function getRelationshipBetweenUsers(userIdA, userIdB) {
  if (
    !mongoose.Types.ObjectId.isValid(String(userIdA)) ||
    !mongoose.Types.ObjectId.isValid(String(userIdB))
  ) {
    return { active: false, hasPastRelationship: false, activeJobIds: [] };
  }

  const [jobsByA, jobsByB] = await Promise.all([
    Job.find({ postedBy: userIdA })
      .select("_id isActive approved status deadline createdAt")
      .lean(),
    Job.find({ postedBy: userIdB })
      .select("_id isActive approved status deadline createdAt")
      .lean(),
  ]);

  const jobMap = new Map();
  for (const j of jobsByA) jobMap.set(String(j._id), j);
  for (const j of jobsByB) jobMap.set(String(j._id), j);

  const idsA = jobsByA.map((j) => j._id);
  const idsB = jobsByB.map((j) => j._id);

  const appQueries = [];
  const inviteQueries = [];

  if (idsA.length > 0) {
    appQueries.push(
      Application.find({ job: { $in: idsA }, applicant: userIdB })
        .select("job status")
        .lean()
    );
    inviteQueries.push(
      JobInvite.find({ job: { $in: idsA }, freelancer: userIdB, status: "accepted" })
        .select("job status")
        .lean()
    );
  }
  if (idsB.length > 0) {
    appQueries.push(
      Application.find({ job: { $in: idsB }, applicant: userIdA })
        .select("job status")
        .lean()
    );
    inviteQueries.push(
      JobInvite.find({ job: { $in: idsB }, freelancer: userIdA, status: "accepted" })
        .select("job status")
        .lean()
    );
  }

  const [appLists, inviteLists] = await Promise.all([
    Promise.all(appQueries),
    Promise.all(inviteQueries),
  ]);

  const apps = appLists.flat();
  const acceptedInvites = inviteLists.flat();

  const now = new Date();
  let active = false;
  let hasPastRelationship = false;
  const activeJobIds = [];

  for (const app of apps) {
    hasPastRelationship = true;
    const job = jobMap.get(String(app.job));
    if (!job || job.status === "declined") continue;

    // Hired freelancers keep an active thread to deliver the project;
    // other applicants keep an active thread while the job remains open.
    if (app.status === "hired" || (app.status !== "rejected" && isJobOpenForRecruiting(job, now))) {
      active = true;
      activeJobIds.push(String(job._id));
    }
  }

  for (const invite of acceptedInvites) {
    hasPastRelationship = true;
    const job = jobMap.get(String(invite.job));
    if (job && isJobOpenForRecruiting(job, now)) {
      active = true;
      activeJobIds.push(String(job._id));
    }
  }

  return { active, hasPastRelationship, activeJobIds };
}

async function hasActiveJobRelationship(userIdA, userIdB) {
  const rel = await getRelationshipBetweenUsers(userIdA, userIdB);
  return rel.active;
}

/**
 * Determine whether the requester can view direct contact details and message
 * a freelancer from profile endpoints. Only engaged relationships (applied or
 * accepted invite on an active/hired job) unlock contact info & direct messaging.
 */
async function canViewFreelancerContact(requester, targetUser) {
  const targetRoles = Array.isArray(targetUser?.roles) ? targetUser.roles : [];
  if (!targetRoles.includes("freelancer")) {
    return {
      allowed: true,
      canInvite: false,
      hasPendingJob: false,
      engaged: true,
    };
  }

  if (!requester) {
    return {
      allowed: false,
      canInvite: false,
      hasPendingJob: false,
      engaged: false,
    };
  }

  if (
    isAdminUser(requester) ||
    isCreatorUser(requester) ||
    String(requester._id) === String(targetUser._id)
  ) {
    return {
      allowed: true,
      canInvite: false,
      hasPendingJob: false,
      engaged: true,
    };
  }

  const [rel, access] = await Promise.all([
    getRelationshipBetweenUsers(requester._id, targetUser._id),
    getClientJobAccess(requester),
  ]);

  if (rel.active) {
    return {
      allowed: true,
      canInvite: access.unlocked,
      hasPendingJob: access.hasPendingJob,
      engaged: true,
    };
  }

  return {
    allowed: false,
    canInvite: access.unlocked,
    hasPendingJob: access.hasPendingJob,
    engaged: false,
    hasPastRelationship: rel.hasPastRelationship,
  };
}

/**
 * Enforce job-scoped messaging rules:
 * - Admins always allowed
 * - Active job relationship (applied/accepted invite on an open job, or hired) -> allowed
 * - Closed/filled/expired past job with no active job -> blocked with JOB_CLOSED
 * - Client messaging freelancer cold without an accepted invite/application -> blocked
 */
async function canSendDirectMessage(senderId, receiverId, conversationId) {
  if (
    !mongoose.Types.ObjectId.isValid(String(senderId)) ||
    !mongoose.Types.ObjectId.isValid(String(receiverId))
  ) {
    return {
      allowed: false,
      status: 400,
      code: "INVALID_USER",
      message: "Invalid sender or recipient ID.",
    };
  }

  const [sender, receiver] = await Promise.all([
    User.findById(senderId)
      .select("email roles currentRole profile.firstName profile.lastName profile.specialBadge")
      .lean(),
    User.findById(receiverId)
      .select("email roles currentRole profile.firstName profile.lastName profile.specialBadge")
      .lean(),
  ]);

  if (!sender || !receiver) {
    return {
      allowed: false,
      status: 404,
      code: "USER_NOT_FOUND",
      message: "Recipient not found.",
    };
  }

  if (
    isAdminUser(sender) ||
    isAdminUser(receiver) ||
    isCreatorUser(sender) ||
    isCreatorUser(receiver)
  ) {
    return { allowed: true };
  }

  const [rel] = await Promise.all([
    getRelationshipBetweenUsers(senderId, receiverId),
  ]);

  if (rel.active) {
    return { allowed: true };
  }

  // If they previously engaged on a job that is now filled, expired, declined, or rejected,
  // lock the thread so Job #2+ requires a new posted job.
  if (rel.hasPastRelationship) {
    return {
      allowed: false,
      status: 403,
      code: "JOB_CLOSED",
      message:
        "This job has been filled or closed. Post a new job to start a new collaboration.",
    };
  }

  const receiverRoles = Array.isArray(receiver.roles) ? receiver.roles : [];
  const senderRoles = Array.isArray(sender.roles) ? sender.roles : [];
  const receiverIsFreelancer = receiverRoles.includes("freelancer");
  const receiverIsClient =
    receiverRoles.includes("client") || receiver.currentRole === "client";
  const senderActingAsClient =
    sender.currentRole === "client" ||
    (senderRoles.includes("client") && !senderRoles.includes("freelancer"));

  const requiresJobEngagement =
    receiverIsFreelancer && (senderActingAsClient || !receiverIsClient);

  if (!requiresJobEngagement) {
    return { allowed: true };
  }

  const access = await getClientJobAccess(sender);
  if (access.unlocked) {
    return {
      allowed: false,
      status: 403,
      code: "INVITE_REQUIRED",
      message:
        "Send a job invitation first. Direct chat unlocks once the freelancer accepts or applies to your open job.",
    };
  }

  return {
    allowed: false,
    status: 403,
    code: "JOB_REQUIRED",
    hasPendingJob: access.hasPendingJob,
    message: access.hasPendingJob
      ? "Your job posting is awaiting admin approval. You can invite freelancers once approved."
      : "Please post a job first before contacting freelancers.",
  };
}

module.exports = {
  MAX_DEADLINE_DAYS,
  INVITES_PER_VACANCY,
  CLOSED_JOB_STATUSES,
  isAdminUser,
  isCreatorUser,
  parseDeadlineEndOfDay,
  validateJobDeadline,
  isJobExpired,
  isJobOpenForRecruiting,
  getOpenClientJobs,
  getClientJobAccess,
  getRelationshipBetweenUsers,
  hasActiveJobRelationship,
  canViewFreelancerContact,
  canSendDirectMessage,
};
