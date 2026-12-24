const express = require("express");
const crypto = require("crypto");
const mongoose = require("mongoose");
const { body, validationResult } = require("express-validator");
const Job = require("../models/Job");
const Application = require("../models/Application");
const JobInvite = require("../models/JobInvite");
const Company = require("../models/Company");
const { auth, adminAuth } = require("../middleware/auth");
const { checkSubscriptionForJobPosting, getUserJobPostingStatus } = require("../middleware/subscription");
const { cacheMiddleware, invalidatePattern, setCache, getCache } = require("../middleware/cache");
const User = require("../models/User");
const { sendMail, sendMailAsync, buildFormalEmail } = require("../services/mail");
const postJobToTelegram = require("../postToTelegram");
const {
  INVITES_PER_VACANCY,
  validateJobDeadline,
  isJobExpired,
  isJobOpenForRecruiting,
  getOpenClientJobs,
  isAdminUser,
} = require("../lib/clientAccess");
const {
  generateEmbedding,
  buildJobEmbeddingInput,
} = require("../services/embeddings");
const {
  translateJobFields,
  hasCompleteTranslations,
} = require("../services/translation");
const { notifyJobIndexingLifecycle } = require("../services/indexingCoordinator");

const router = express.Router();

const isCompanyVerified = (company) =>
  Boolean(
    company &&
      (company.verificationStatus === "verified" ||
        (typeof company.tradeLicense === "string" && company.tradeLicense.trim()) ||
        (typeof company.taxId === "string" && company.taxId.trim()) ||
        (typeof company.businessRegistrationNo === "string" &&
          company.businessRegistrationNo.trim()))
  );

// ================================
// @route   GET /api/jobs/posting-status
// @desc    Get user's job posting status and limits
// @access  Private
// ================================
router.get("/posting-status", auth, getUserJobPostingStatus);

// ================================
// @route   GET /api/jobs/user/my-jobs
// @desc    Get user's posted jobs
// @access  Private
// ================================
router.get("/user/my-jobs", auth, async (req, res) => {
  try {
    const jobs = await Job.find({ postedBy: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(jobs);
  } catch (error) {
    console.error("Get user jobs error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// ================================
// @route   GET /api/jobs
// @desc    Get all jobs with pagination and filters
// @access  Public
// ================================
router.get("/", cacheMiddleware(300), async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    let limit = parseInt(req.query.limit, 10) || 10;
    if (limit > 50) limit = 50;
    const skip = (page - 1) * limit;

    const filter = { isActive: true, approved: true };

    if (req.query.category) filter.category = req.query.category;
    if (req.query.search) filter.$text = { $search: req.query.search };
    if (req.query.jobType) filter.jobType = req.query.jobType;
    if (req.query.workLocation) filter.workLocation = req.query.workLocation;

    let sort = { createdAt: -1 };
    if (req.query.sortBy === "budget") sort = { budget: 1 };

    const rawJobs = await Job.find(filter)
      .select("-embedding -embeddingVersion")
      .populate("postedBy", "email profile")
      .sort(sort)
      .skip(skip)
      .limit(limit);

    const now = new Date();
    const expiredIds = [];
    const jobs = rawJobs.filter((job) => {
      if (isJobExpired(job, now)) {
        expiredIds.push(job._id);
        return false;
      }
      return true;
    });

    if (expiredIds.length > 0) {
      Job.updateMany(
        { _id: { $in: expiredIds } },
        { $set: { isActive: false, status: "expired" } }
      )
        .then(() => invalidatePattern("cache:/api/jobs*"))
        .catch(() => {});
    }

    // Fetch company verification status for all jobs (verified or legal docs submitted)
    const companyIds = jobs.map((job) => job.postedBy?._id).filter(Boolean);
    const companies = await Company.find({ userId: { $in: companyIds } })
      .select("userId verificationStatus tradeLicense taxId businessRegistrationNo")
      .lean();
    const companyVerificationMap = new Map(
      companies.map((c) => [String(c.userId), isCompanyVerified(c)])
    );

    // Add verification status to each job
    const jobsWithVerification = jobs.map((job) => ({
      ...job.toObject(),
      companyVerified: companyVerificationMap.get(String(job.postedBy?._id)) || false,
    }));

    const total = Math.max(0, (await Job.countDocuments(filter)) - expiredIds.length);

    res.json({
      jobs: jobsWithVerification,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
      },
    });
  } catch (error) {
    console.error("Get jobs error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// ================================
// @route   GET /api/jobs/open-for-invite
// @desc    Get client's open, approved, unexpired jobs with invite quota metadata
// @access  Private
// ================================
router.get("/open-for-invite", auth, async (req, res) => {
  try {
    const openJobs = await getOpenClientJobs(req.user._id);
    const jobIds = openJobs.map((j) => j._id);

    const [inviteCounts, hiredCounts] = jobIds.length
      ? await Promise.all([
          JobInvite.aggregate([
            { $match: { job: { $in: jobIds } } },
            { $group: { _id: "$job", count: { $sum: 1 } } },
          ]),
          Application.aggregate([
            { $match: { job: { $in: jobIds }, status: "hired" } },
            { $group: { _id: "$job", count: { $sum: 1 } } },
          ]),
        ])
      : [[], []];

    const inviteMap = new Map(inviteCounts.map((r) => [String(r._id), r.count]));
    const hiredMap = new Map(hiredCounts.map((r) => [String(r._id), r.count]));

    const jobsWithQuota = openJobs.map((job) => {
      const vacancies = Math.max(1, Number(job.vacancies) || 1);
      const inviteLimit = vacancies * INVITES_PER_VACANCY;
      const invitesSent = inviteMap.get(String(job._id)) || 0;
      const hiredCount = hiredMap.get(String(job._id)) || 0;
      return {
        _id: job._id,
        title: job.title,
        category: job.category,
        budget: job.budget,
        deadline: job.deadline,
        vacancies,
        hiredCount,
        invitesSent,
        inviteLimit,
        remainingInvites: Math.max(0, inviteLimit - invitesSent),
      };
    });

    res.json({ jobs: jobsWithQuota, invitesPerVacancy: INVITES_PER_VACANCY });
  } catch (error) {
    console.error("Open jobs for invite error:", error);
    res.status(500).json({ message: "Failed to load open jobs" });
  }
});

// ================================
// @route   GET /api/jobs/invitations/mine
// @desc    Get incoming job invitations for the logged-in freelancer
// @access  Private
// ================================
router.get("/invitations/mine", auth, async (req, res) => {
  try {
    const invites = await JobInvite.find({ freelancer: req.user._id })
      .populate(
        "job",
        "title budget category jobType workLocation deadline vacancies isActive approved status company slug createdAt"
      )
      .populate("client", "email profile.firstName profile.lastName profile.avatar")
      .sort({ createdAt: -1 })
      .lean();

    const now = new Date();
    const enriched = invites.map((inv) => {
      const job = inv.job;
      const isJobStillOpen = Boolean(job && isJobOpenForRecruiting(job, now));
      return {
        ...inv,
        isJobStillOpen,
      };
    });

    res.json({ invitations: enriched });
  } catch (error) {
    console.error("Get my invitations error:", error);
    res.status(500).json({ message: "Failed to fetch invitations" });
  }
});

// ================================
// @route   PUT /api/jobs/invitations/:inviteId/respond
// @desc    Freelancer accepts (creates Application & unlocks chat) or declines an invite
// @access  Private
// ================================
router.put("/invitations/:inviteId/respond", auth, async (req, res) => {
  try {
    const { inviteId } = req.params;
    const { action, coverLetter } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(inviteId)) {
      return res.status(400).json({ message: "Invalid invitation ID" });
    }
    if (!["accept", "decline"].includes(action)) {
      return res.status(400).json({ message: "Action must be 'accept' or 'decline'" });
    }

    const invite = await JobInvite.findById(inviteId);
    if (!invite) {
      return res.status(404).json({ message: "Invitation not found" });
    }
    if (String(invite.freelancer) !== String(req.user._id)) {
      return res.status(403).json({ message: "Access denied" });
    }
    if (invite.status !== "pending") {
      return res.status(400).json({ message: `Invitation already ${invite.status}` });
    }

    if (action === "decline") {
      invite.status = "declined";
      invite.respondedAt = new Date();
      await invite.save();
      return res.json({ message: "Invitation declined", invite });
    }

    const job = await Job.findById(invite.job);
    if (!job || !isJobOpenForRecruiting(job)) {
      return res.status(400).json({
        message: "This job is already filled, closed, or past its deadline.",
      });
    }

    let application = await Application.findOne({
      job: job._id,
      applicant: req.user._id,
    });

    if (application) {
      if (application.status === "rejected") {
        application.status = "pending";
        application.notes = "Accepted client invitation";
        if (coverLetter) application.coverLetter = coverLetter;
        application.appliedAt = new Date();
        await application.save();
      }
    } else {
      application = new Application({
        job: job._id,
        jobTitle: job.title,
        applicant: req.user._id,
        applicantEmail: req.user.email || "invited@hustlex.local",
        coverLetter:
          (coverLetter && String(coverLetter).trim()) ||
          "Accepted client invitation to apply for this position.",
        cvUrl: req.user.profile?.cvUrl,
        portfolioUrl: req.user.profile?.portfolioUrl,
        notes: "Accepted client invitation",
      });
      await application.save();
      await Job.findByIdAndUpdate(job._id, { $inc: { applicationCount: 1 } });
    }

    invite.status = "accepted";
    invite.respondedAt = new Date();
    await invite.save();

    const clientUser = await User.findById(invite.client).select("email profile").lean();
    if (clientUser?.email) {
      const freelancerName =
        [req.user.profile?.firstName, req.user.profile?.lastName].filter(Boolean).join(" ").trim() ||
        req.user.email ||
        "A freelancer";
      const clientName =
        [clientUser.profile?.firstName, clientUser.profile?.lastName].filter(Boolean).join(" ").trim() ||
        "Client";
      const payload = buildFormalEmail({
        subtitle: "Invitation Accepted",
        title: `${freelancerName} Accepted Your Job Invitation`,
        greeting: `Dear ${clientName},`,
        paragraphs: [
          `${freelancerName} has accepted your invitation for "${job.title}" and submitted an application.`,
          "Direct messaging and full contact details are now unlocked for this candidate in your dashboard and chat.",
        ],
        details: [
          { label: "Job Title", value: job.title },
          { label: "Freelancer", value: freelancerName },
        ],
        signature: "The HustleX Team",
        recipientEmail: clientUser.email,
      });
      sendMailAsync({
        to: clientUser.email,
        subject: `HustleX — ${freelancerName} accepted your invite for ${job.title}`,
        ...payload,
      });
    }

    res.json({
      message: "Invitation accepted! Direct messaging with the client is now unlocked.",
      invite,
      application,
      clientId: invite.client,
      jobId: job._id,
    });
  } catch (error) {
    console.error("Respond to invitation error:", error);
    res.status(500).json({ message: "Failed to respond to invitation" });
  }
});

// ================================
// @route   POST /api/jobs/:jobId/invite
// @desc    Invite a freelancer to apply to one of the client's open approved jobs
// @access  Private
// ================================
router.post("/:jobId/invite", auth, async (req, res) => {
  try {
    const { jobId } = req.params;
    const { freelancerId, note } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(jobId) || !mongoose.Types.ObjectId.isValid(String(freelancerId))) {
      return res.status(400).json({ message: "Valid jobId and freelancerId are required" });
    }
    if (String(freelancerId) === String(req.user._id)) {
      return res.status(400).json({ message: "You cannot invite yourself" });
    }

    const [job, freelancer] = await Promise.all([
      Job.findById(jobId),
      User.findById(freelancerId).select("email profile roles isActive"),
    ]);

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }
    if (String(job.postedBy) !== String(req.user._id) && !isAdminUser(req.user)) {
      return res.status(403).json({ message: "You can only invite freelancers to your own jobs" });
    }
    if (!isJobOpenForRecruiting(job)) {
      return res.status(400).json({
        message: "Only open, approved, unexpired jobs can send freelancer invitations.",
      });
    }

    if (!freelancer || freelancer.isActive === false || !freelancer.roles?.includes("freelancer")) {
      return res.status(404).json({ message: "Freelancer not found" });
    }

    const [existingApp, existingInvite, inviteCount] = await Promise.all([
      Application.exists({ job: job._id, applicant: freelancer._id, status: { $ne: "rejected" } }),
      JobInvite.findOne({ job: job._id, freelancer: freelancer._id }).lean(),
      JobInvite.countDocuments({ job: job._id }),
    ]);

    if (existingApp) {
      return res.status(400).json({
        message: "This freelancer has already applied to this job. You can message them directly.",
      });
    }
    if (existingInvite) {
      return res.status(400).json({
        message: `You have already invited this freelancer to "${job.title}" (${existingInvite.status}).`,
      });
    }

    const vacancies = Math.max(1, Number(job.vacancies) || 1);
    const inviteLimit = vacancies * INVITES_PER_VACANCY;
    if (inviteCount >= inviteLimit) {
      return res.status(403).json({
        message: `Invite limit reached (${inviteLimit} invites max for ${vacancies} ${vacancies === 1 ? "vacancy" : "vacancies"}).`,
        code: "INVITE_LIMIT_REACHED",
        inviteLimit,
      });
    }

    const cleanNote = note ? String(note).trim().slice(0, 1000) : undefined;
    const invite = await JobInvite.create({
      job: job._id,
      client: req.user._id,
      freelancer: freelancer._id,
      note: cleanNote,
      status: "pending",
    });

    if (freelancer.email) {
      const freelancerName =
        [freelancer.profile?.firstName, freelancer.profile?.lastName].filter(Boolean).join(" ").trim() ||
        "Freelancer";
      const clientName =
        [req.user.profile?.firstName, req.user.profile?.lastName].filter(Boolean).join(" ").trim() ||
        req.user.email ||
        "A client";
      const emailPayload = buildFormalEmail({
        subtitle: "New Job Invitation",
        title: `You Were Invited to Apply: ${job.title}`,
        greeting: `Dear ${freelancerName},`,
        paragraphs: [
          `${clientName} invited you to apply for "${job.title}" on HustleX.`,
          ...(cleanNote ? [`Message from client: "${cleanNote}"`] : []),
          "Open your My Applications page on HustleX to accept and start chatting, or decline this invitation.",
        ],
        details: [
          { label: "Job Title", value: job.title },
          { label: "Budget", value: job.budget || "Negotiable" },
          { label: "Deadline", value: job.deadline || "See listing" },
        ],
        signature: "The HustleX Team",
        recipientEmail: freelancer.email,
      });
      sendMailAsync({
        to: freelancer.email,
        subject: `HustleX — Job Invitation: ${job.title}`,
        ...emailPayload,
      });
    }

    res.status(201).json({
      message: "Invitation sent successfully",
      invite,
      remainingInvites: Math.max(0, inviteLimit - (inviteCount + 1)),
    });
  } catch (error) {
    console.error("Send job invite error:", error);
    res.status(500).json({ message: "Failed to send job invitation" });
  }
});

// ================================
// @route   GET /api/jobs/:id
// @desc    Get a single job by ID
// @access  Public
// ================================
router.get("/:id", async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .select("-embedding -embeddingVersion")
      .populate(
        "postedBy",
        "email profile"
      );
    if (!job) return res.status(404).json({ message: "Job not found" });

    // Ensure job has formal Amharic, Afaan Oromo, and Tigrigna translations
    if (!hasCompleteTranslations(job)) {
      const translations = await translateJobFields({
        title: job.title,
        description: job.description,
        category: job.category,
        requirements: job.requirements,
        benefits: job.benefits,
      });
      if (translations) {
        job.translations = translations;
        await Job.updateOne({ _id: job._id }, { $set: { translations } });
        await invalidatePattern("cache:/api/jobs*");
      }
    }

    // Fetch similar jobs for internal linking
    const similarJobs = await Job.find({
      category: job.category,
      _id: { $ne: job._id },
      isActive: true,
      approved: true
    })
      .limit(5)
      .select("title budget category jobType workLocation deadline createdAt")
      .lean();

    // Fetch company verification status (verified or legal docs submitted)
    const company = job.postedBy?._id
      ? await Company.findOne({ userId: job.postedBy._id })
          .select("verificationStatus tradeLicense taxId businessRegistrationNo")
          .lean()
      : null;
    const companyVerified = isCompanyVerified(company);

    res.json({
      ...job.toObject(),
      companyVerified,
      similarJobs
    });
  } catch (error) {
    console.error("Get job error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// ================================
// @route   POST /api/jobs
// @desc    Create a new job
// @access  Private
// ================================
router.post(
  "/",
  auth,
  checkSubscriptionForJobPosting,
  [
    body("title").notEmpty().withMessage("Title is required").trim(),
    body("description").notEmpty().withMessage("Description is required"),
    // Budget may be empty when compensation type is e.g. "Negotiable" – fall back in the handler
    body("budget").optional({ values: "falsy" }).trim(),
    body("category").notEmpty().withMessage("Category is required"),
    body("deadline").notEmpty().withMessage("Job deadline is required"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty())
        return res.status(400).json({ errors: errors.array() });

      const deadlineCheck = validateJobDeadline(req.body.deadline);
      if (!deadlineCheck.valid) {
        return res.status(400).json({ message: deadlineCheck.message });
      }

      // Normalize array fields that middleware (xss-clean, etc.) may mangle
      const normalizeArray = (val) => {
        if (Array.isArray(val)) return val.filter(Boolean);
        if (typeof val === 'string') {
          try { return JSON.parse(val); } catch { return val.split(',').map(s => s.trim()).filter(Boolean); }
        }
        if (val && typeof val === 'object') return Object.values(val).filter(v => typeof v === 'string');
        return [];
      };

      const normalizedContent = [
        String(req.body.title || "").toLowerCase().trim(),
        String(req.body.company || "").toLowerCase().trim(),
        String(req.body.description || "").replace(/<[^>]*>/g, "").toLowerCase().replace(/\s+/g, " ").trim(),
      ].join("|");
      const contentHash = crypto.createHash("sha256").update(normalizedContent).digest("hex");

      const duplicateJob = await Job.findOne({
        postedBy: req.user._id,
        contentHash,
        isActive: true,
        status: { $nin: ["declined", "expired"] },
      }).select("_id title");
      if (duplicateJob) {
        return res.status(409).json({
          message: "A duplicate active job posting already exists. Please update the existing listing instead.",
          duplicateJobId: duplicateJob._id,
        });
      }

      const jobData = {
        title: req.body.title,
        description: req.body.description,
        budget:
          String(req.body.budget || "").trim() ||
          String(req.body.compensationType || "").trim() ||
          "Negotiable",
        category: req.body.category,
        jobSector: req.body.jobSector ?? undefined,
        jobSite: req.body.jobSite ?? undefined,
        compensationType: req.body.compensationType ?? undefined,
        company: req.body.company ?? undefined,
        jobType: req.body.jobType ?? undefined,
        workLocation: req.body.workLocation ?? undefined,
        experience: req.body.experience ?? undefined,
        education: req.body.education ?? undefined,
        gender: req.body.gender ?? undefined,
        vacancies: req.body.vacancies ? parseInt(String(req.body.vacancies)) : 1,
        skills: normalizeArray(req.body.skills),
        requirements: normalizeArray(req.body.requirements),
        benefits: normalizeArray(req.body.benefits),
        contactEmail: req.body.contactEmail ?? undefined,
        contactPhone: req.body.contactPhone ?? undefined,
        companyWebsite: req.body.companyWebsite ?? undefined,
        deadline: req.body.deadline ?? undefined,
        visibility: req.body.visibility ?? "public",
        jobLink: req.body.jobLink ?? undefined,
        address: req.body.address ?? undefined,
        country: req.body.country ?? undefined,
        city: req.body.city ?? undefined,
        status: req.body.status ?? "active",
        applicants: 0,
        views: 0,
        postedBy: req.user._id,
        isActive: true,
        applicationCount: 0,
        contentHash,
        applicationInstructions: req.body.applicationInstructions ? String(req.body.applicationInstructions).trim() : undefined,
        sourceAttribution: req.body.sourceAttribution ? String(req.body.sourceAttribution).trim() : undefined,
        sourceUrl: req.body.sourceUrl ? String(req.body.sourceUrl).trim() : undefined,
        isThirdParty: Boolean(req.body.isThirdParty),
        employerVerified: Boolean(req.user?.verified || req.user?.isVerified),
      };

      const translations = await translateJobFields(jobData);
      if (translations) {
        jobData.translations = translations;
      }

      const job = new Job(jobData);
      await job.save();

      // Generate job embedding in background for semantic recommendations
      (async () => {
        try {
          const input = buildJobEmbeddingInput(job);
          if (!input) return;
          const vector = await generateEmbedding(input);
          if (vector) {
            await Job.updateOne(
              { _id: job._id },
              { $set: { embedding: vector, embeddingVersion: 1 } }
            );
          }
        } catch (err) {
          console.error("Job embedding generation failed:", err.message);
        }
      })();

      // Invalidate job listing cache
      await invalidatePattern("cache:/api/jobs*");
      console.log("🗑️  Invalidated job listing cache after new job creation");

      const adminEmail = process.env.ADMIN_EMAIL || process.env.EMAIL_USER;
      const adminJobPayload = buildFormalEmail({
        subtitle: "Admin Moderation Alert",
        title: "New Job Posting Pending Review",
        greeting: "Hello HustleX Admin Team,",
        paragraphs: [
          "A new job posting has been submitted on HustleX and requires moderation approval before it becomes visible to freelancers.",
        ],
        details: [
          { label: "Job Title", value: job.title },
          { label: "Category", value: job.category },
          { label: "Budget", value: job.budget },
          { label: "Posted By", value: req.user.email },
        ],
        notice: {
          title: "Action Required",
          body: "Please visit the HustleX Admin Panel to review, approve, or decline this job posting.",
        },
        signature: "HustleX Automated Moderation System",
        recipientEmail: adminEmail,
      });
      sendMailAsync({
        to: adminEmail,
        subject: `HustleX Admin — New Job Pending Approval: ${job.title}`,
        ...adminJobPayload,
      });
      if (req.user?.email) {
        const posterName = [req.user.profile?.firstName, req.user.profile?.lastName].filter(Boolean).join(" ").trim();
        const posterPayload = buildFormalEmail({
          subtitle: "Job Posting Confirmation",
          title: "Your Job Posting Is Pending Approval",
          greeting: `Dear ${posterName || "Valued Client"},`,
          paragraphs: [
            `Thank you for posting a new opportunity on HustleX. Your job listing "${job.title}" has been received and is currently pending moderation review.`,
            "Our team reviews new postings promptly to ensure quality and compliance. You will receive a follow-up email as soon as your listing is approved and published to freelancers.",
          ],
          details: [
            { label: "Job Title", value: job.title },
            { label: "Category", value: job.category },
            { label: "Budget", value: job.budget },
            { label: "Status", value: "Pending Approval" },
          ],
          signature: "The HustleX Moderation Team",
          recipientEmail: req.user.email,
        });
        sendMailAsync({
          to: req.user.email,
          subject: `HustleX — Job Posting Pending Approval: ${job.title}`,
          ...posterPayload,
        });
      }

      if (job.approved) {
        notifyJobIndexingLifecycle(job._id, "published");
      }

      res.status(201).json({ message: "Job created successfully", job });
    } catch (error) {
      console.error("Create job error:", error);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// ================================
// @route   GET /api/jobs/pending
// @desc    List pending jobs for approval
// @access  Admin
// ================================
router.get("/pending/list", adminAuth, async (req, res) => {
  try {
    const jobs = await Job.find({ approved: false, status: { $ne: "declined" } })
      .populate("postedBy", "email profile")
      .sort({ createdAt: -1 });
    res.json({ jobs });
  } catch (error) {
    console.error("List pending jobs error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// ================================
// @route   PUT /api/jobs/:id/approve
// @desc    Approve a job
// @access  Admin
// ================================
router.put("/:id/approve", adminAuth, async (req, res) => {
  try {
    console.log("📥 Approving job:", req.params.id);
    const job = await Job.findByIdAndUpdate(
      req.params.id,
      { approved: true, status: "approved" },
      { new: true }
    );
    if (!job) {
      console.log("❌ Job not found:", req.params.id);
      return res.status(404).json({ message: "Job not found" });
    }

    console.log("✅ Job updated and approved:", job._id);

    const owner = await User.findById(job.postedBy).select("email profile");
    if (owner?.email) {
      const ownerName = [owner.profile?.firstName, owner.profile?.lastName].filter(Boolean).join(" ").trim();
      const approvePayload = buildFormalEmail({
        subtitle: "Job Posting Update",
        title: "Your Job Posting Has Been Approved",
        greeting: `Dear ${ownerName || "Valued Client"},`,
        paragraphs: [
          `We are pleased to inform you that your job posting "${job.title}" has been reviewed and approved.`,
          "Your listing is now live on HustleX and visible to qualified freelancers. You will be notified as candidates submit their applications.",
        ],
        details: [
          { label: "Job Title", value: job.title },
          { label: "Status", value: "Approved & Live" },
        ],
        signature: "The HustleX Moderation Team",
        recipientEmail: owner.email,
      });
      sendMailAsync({
        to: owner.email,
        subject: `HustleX — Job Approved: ${job.title}`,
        ...approvePayload,
      });
    }

    // Post to Telegram — include result in response so admins see failures
    let telegramResult;
    console.log("📤 Sending job to Telegram...");
    try {
      const result = await postJobToTelegram(job);
      telegramResult = result || { ok: true };
      if (telegramResult.ok) {
        console.log("✅ Telegram post succeeded for job", job._id);
      } else {
        console.warn("⚠️  Telegram post skipped for job", job._id, ":", telegramResult.error);
      }
    } catch (err) {
      const detail = err?.response?.data || err?.message || err;
      console.error("❌ Telegram post failed for job", job._id, ":", detail);
      telegramResult = { ok: false, error: String(detail) };
    }

    // Invalidate cache after approval
    await invalidatePattern("cache:/api/jobs*");
    console.log("🗑️  Invalidated job listing cache after job approval");

    notifyJobIndexingLifecycle(job._id, "published");

    res.json({ message: "Job approved", job, telegram: telegramResult });
  } catch (error) {
    console.error("Approve job error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// ================================
// @route   PUT /api/jobs/:id/decline
// @desc    Decline a job
// @access  Admin
// ================================
router.put("/:id/decline", adminAuth, async (req, res) => {
  try {
    const { reason } = req.body || {};
    const job = await Job.findByIdAndUpdate(
      req.params.id,
      { approved: false, status: "declined", declineReason: reason },
      { new: true }
    );
    if (!job) return res.status(404).json({ message: "Job not found" });

    const ownerDecline = await User.findById(job.postedBy).select("email profile");
    if (ownerDecline?.email) {
      const ownerDeclineName = [ownerDecline.profile?.firstName, ownerDecline.profile?.lastName].filter(Boolean).join(" ").trim();
      const declinePayload = buildFormalEmail({
        subtitle: "Job Posting Update",
        title: "Update Regarding Your Job Posting",
        greeting: `Dear ${ownerDeclineName || "Valued Client"},`,
        paragraphs: [
          `Thank you for submitting your job posting "${job.title}" on HustleX. After careful review, we are unable to approve the listing at this time.`,
          "Please review the details below, update your posting to meet our platform guidelines, and resubmit when ready.",
        ],
        details: [
          { label: "Job Title", value: job.title },
          { label: "Status", value: "Declined" },
          ...(reason ? [{ label: "Reason", value: reason }] : []),
        ],
        signature: "The HustleX Moderation Team",
        recipientEmail: ownerDecline.email,
      });
      sendMailAsync({
        to: ownerDecline.email,
        subject: `HustleX — Job Posting Declined: ${job.title}`,
        ...declinePayload,
      });
    }
    res.json({ message: "Job declined", job });
  } catch (error) {
    console.error("Decline job error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// ================================
// @route   PUT /api/jobs/:id
// @desc    Update a job
// @access  Private
// ================================
router.put("/:id", auth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });

    if (job.postedBy.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Access denied" });

    if (req.body.deadline !== undefined) {
      const deadlineCheck = validateJobDeadline(req.body.deadline);
      if (!deadlineCheck.valid) {
        return res.status(400).json({ message: deadlineCheck.message });
      }
    }

    if (job.status === "filled" || job.status === "expired") {
      if (req.body.isActive === true || (req.body.status && req.body.status !== job.status)) {
        return res.status(400).json({
          message: `Cannot reopen a ${job.status} job. Please post a new job instead.`,
        });
      }
    }

    const updatePayload = { ...req.body };
    const translatableChanged =
      req.body.title !== undefined ||
      req.body.description !== undefined ||
      req.body.category !== undefined ||
      req.body.requirements !== undefined ||
      req.body.benefits !== undefined ||
      !hasCompleteTranslations(job);

    if (translatableChanged) {
      const translations = await translateJobFields({
        title: req.body.title ?? job.title,
        description: req.body.description ?? job.description,
        category: req.body.category ?? job.category,
        requirements: req.body.requirements ?? job.requirements,
        benefits: req.body.benefits ?? job.benefits,
      });
      if (translations) {
        updatePayload.translations = translations;
      }
    }

    const updatedJob = await Job.findByIdAndUpdate(req.params.id, updatePayload, {
      new: true,
      runValidators: true,
    });

    // Invalidate cache
    await invalidatePattern("cache:/api/jobs*");
    console.log("🗑️  Invalidated job listing cache after job update");

    if (updatedJob?.approved) {
      const isNowExpiredOrClosed = updatedJob.status === "expired" || updatedJob.status === "filled" || updatedJob.isActive === false;
      notifyJobIndexingLifecycle(updatedJob._id, isNowExpiredOrClosed ? "expired" : "updated");
    }

    res.json({ message: "Job updated successfully", job: updatedJob });
  } catch (error) {
    console.error("Update job error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// ================================
// @route   DELETE /api/jobs/:id
// @desc    Delete a job (owner or admin)
// @access  Private
// ================================
router.delete("/:id", auth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });

    const isOwner = job.postedBy.toString() === req.user._id.toString();
    const isAdmin = req.user.roles && req.user.roles.includes("admin");

    if (!isOwner && !isAdmin)
      return res.status(403).json({ message: "Access denied" });

    await Job.findByIdAndDelete(req.params.id);

    // Invalidate cache
    await invalidatePattern("cache:/api/jobs*");
    console.log(`🗑️  Job deleted by ${isAdmin ? 'admin' : 'owner'}: ${req.user.email}`);

    notifyJobIndexingLifecycle(req.params.id, "deleted");

    res.json({ message: "Job deleted successfully" });
  } catch (error) {
    console.error("Delete job error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// ================================
// @route   POST /api/jobs/:id/report
// @desc    Report a misleading, expired, or fraudulent job listing
// @access  Private
// ================================
router.post(
  "/:id/report",
  auth,
  [
    body("reason").notEmpty().withMessage("Report reason is required").trim(),
    body("details").optional().isString().trim(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const job = await Job.findById(req.params.id);
      if (!job) return res.status(404).json({ message: "Job not found" });

      const alreadyReported = (job.reports || []).some(
        (r) => r.reportedBy && r.reportedBy.toString() === req.user._id.toString()
      );
      if (alreadyReported) {
        return res.status(409).json({ message: "You have already reported this job." });
      }

      job.reports = job.reports || [];
      job.reports.push({
        reportedBy: req.user._id,
        reason: req.body.reason,
        details: req.body.details || "",
      });
      job.reportCount = job.reports.length;
      await job.save();

      res.json({ message: "Job report submitted. Thank you for helping keep HustleX safe." });
    } catch (error) {
      console.error("Report job error:", error);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// ================================
// @route   DELETE /api/jobs/user/clear-all
// @desc    Delete all jobs posted by the current user
// @access  Private
// ================================
router.delete("/user/clear-all", auth, async (req, res) => {
  try {
    const result = await Job.deleteMany({ postedBy: req.user._id });

    res.json({
      message: `${result.deletedCount} jobs deleted successfully`,
      deletedCount: result.deletedCount
    });
  } catch (error) {
    console.error("Clear all jobs error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
