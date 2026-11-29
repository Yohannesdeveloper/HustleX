const express = require("express");
const { body, validationResult } = require("express-validator");
const Job = require("../models/Job");
const { auth, adminAuth } = require("../middleware/auth");
const { checkSubscriptionForJobPosting, getUserJobPostingStatus } = require("../middleware/subscription");
const { cacheMiddleware, invalidatePattern, setCache, getCache } = require("../middleware/cache");
const User = require("../models/User");
const { sendMail, sendMailAsync, buildFormalEmail } = require("../services/mail");
const postJobToTelegram = require("../postToTelegram");
const {
  generateEmbedding,
  buildJobEmbeddingInput,
} = require("../services/embeddings");
const {
  translateJobFields,
  hasCompleteTranslations,
} = require("../services/translation");

const router = express.Router();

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

    const jobs = await Job.find(filter)
      .select("-embedding -embeddingVersion")
      .populate("postedBy", "email profile")
      .sort(sort)
      .skip(skip)
      .limit(limit);

    const total = await Job.countDocuments(filter);

    res.json({
      jobs,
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

    res.json({
      ...job.toObject(),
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
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty())
        return res.status(400).json({ errors: errors.array() });

      // Normalize array fields that middleware (xss-clean, etc.) may mangle
      const normalizeArray = (val) => {
        if (Array.isArray(val)) return val.filter(Boolean);
        if (typeof val === 'string') {
          try { return JSON.parse(val); } catch { return val.split(',').map(s => s.trim()).filter(Boolean); }
        }
        if (val && typeof val === 'object') return Object.values(val).filter(v => typeof v === 'string');
        return [];
      };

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
      await postJobToTelegram(job);
      telegramResult = { ok: true };
      console.log("✅ Telegram post succeeded for job", job._id);
    } catch (err) {
      const detail = err?.response?.data || err?.message || err;
      console.error("❌ Telegram post failed for job", job._id, ":", detail);
      telegramResult = { ok: false, error: String(detail) };
    }

    // Invalidate cache after approval
    await invalidatePattern("cache:/api/jobs*");
    console.log("🗑️  Invalidated job listing cache after job approval");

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

    res.json({ message: "Job deleted successfully" });
  } catch (error) {
    console.error("Delete job error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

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
