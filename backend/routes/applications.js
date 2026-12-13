const express = require("express");
const mongoose = require("mongoose");
const { body, validationResult } = require("express-validator");
const Application = require("../models/Application");
const Job = require("../models/Job");
const User = require("../models/User");
const Company = require("../models/Company");
const { auth, optionalAuth } = require("../middleware/auth");
const axios = require("axios");
const { sendMailAsync, buildFormalEmail } = require("../services/mail");
const { invalidatePattern } = require("../middleware/cache");
const { isJobOpenForRecruiting, isAdminUser } = require("../lib/clientAccess");

const router = express.Router();

const APPLICANT_CARD_FIELDS =
  "email profile.firstName profile.lastName profile.phone profile.skills profile.experience profile.experienceLevel profile.education profile.avatar profile.primarySkill profile.feedbacks";

// @route   POST /api/applications
// @desc    Submit a job application (supports both authenticated and anonymous users)
// @access  Public (with optional auth for duplicate detection)
router.post(
  "/",
  optionalAuth,
  [
    body("jobId").custom((value) => {
      if (!value) {
        throw new Error("Job ID is required");
      }
      // Check if it's a valid MongoDB ObjectId format
      const objectIdRegex = /^[0-9a-fA-F]{24}$/;
      if (!objectIdRegex.test(value)) {
        throw new Error("Invalid Job ID format");
      }
      return true;
    }),
    body("coverLetter").optional().isLength({ max: 2000 }),
    body("cvUrl").optional(),
    body("portfolioUrl").optional(),
  ],
  async (req, res) => {
    try {
      console.log("Received application data:", req.body);
      console.log("Request headers:", req.headers);
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        console.log("Validation errors:", errors.array());
        console.log("Error details:", JSON.stringify(errors.array(), null, 2));
        return res.status(400).json({
          message: "Validation failed",
          errors: errors.array()
        });
      }

      const { jobId, coverLetter, cvUrl, portfolioUrl: rawPortfolioUrl, applicantEmail } = req.body;

      // Process portfolio URL to ensure it has proper protocol
      let portfolioUrl = rawPortfolioUrl;
      if (portfolioUrl && portfolioUrl.trim()) {
        portfolioUrl = portfolioUrl.trim();
        if (!portfolioUrl.startsWith('http://') && !portfolioUrl.startsWith('https://')) {
          portfolioUrl = 'https://' + portfolioUrl;
        }
      }

      // Check if job exists and is open for applications
      const job = await Job.findById(jobId);
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      if (!isJobOpenForRecruiting(job)) {
        return res.status(400).json({
          message: "This job is no longer accepting applications (filled, closed, or past deadline).",
        });
      }

      // For authenticated users, check if they're applying to their own job
      if (req.user && job.postedBy.toString() === req.user._id.toString()) {
        return res
          .status(400)
          .json({ message: "You cannot apply to your own job" });
      }

      // For authenticated users, check if they've already applied
      if (req.user) {
        const existingApplication = await Application.findOne({
          job: jobId,
          applicant: req.user._id,
        });

        if (existingApplication) {
          // Allow re-application if status is rejected
          if (existingApplication.status === "rejected") {
            existingApplication.coverLetter = coverLetter;
            existingApplication.cvUrl = cvUrl;
            existingApplication.portfolioUrl = portfolioUrl;
            existingApplication.status = "pending";
            existingApplication.appliedAt = new Date();
            await existingApplication.save();

            return res.json({
              message: "Application resubmitted successfully",
              application: existingApplication,
            });
          } else {
            return res
              .status(400)
              .json({ message: "You have already applied to this job" });
          }
        }
      }

      // Create new application
      const application = new Application({
        job: jobId,
        jobTitle: job.title,
        applicant: req.user ? req.user._id : null, // null for anonymous users
        applicantEmail: req.user ? req.user.email : applicantEmail || 'anonymous@example.com',
        coverLetter,
        cvUrl,
        portfolioUrl,
      });

      await application.save();

      // Update job application count
      await Job.findByIdAndUpdate(jobId, { $inc: { applicationCount: 1 } });

      // Notify HustleX admin and job poster via email
      const populatedJob = await Job.findById(jobId).populate("postedBy", "email profile");
      const adminEmail = process.env.ADMIN_EMAIL || process.env.EMAIL_USER || "hustlexet@gmail.com";
      const applicantDisplay = application.applicantEmail || "Anonymous applicant";

      const adminAppPayload = buildFormalEmail({
        subtitle: "Hiring Activity Notification",
        title: "New Job Application Received",
        greeting: "Hello HustleX Admin Team,",
        paragraphs: [
          "A new job application has been submitted on HustleX. Please see the summary details below.",
        ],
        details: [
          { label: "Job Title", value: job.title },
          { label: "Applicant Email", value: applicantDisplay },
          ...(cvUrl ? [{ label: "CV", value: cvUrl, isLink: true }] : []),
          ...(portfolioUrl ? [{ label: "Portfolio", value: portfolioUrl, isLink: true }] : []),
          ...(coverLetter ? [{ label: "Cover Letter", value: String(coverLetter).slice(0, 400) }] : []),
        ],
        signature: "HustleX Automated Notification System",
        recipientEmail: adminEmail,
      });

      sendMailAsync({
        to: adminEmail,
        subject: `HustleX Admin — New Application Received: ${job.title}`,
        ...adminAppPayload,
      });

      if (populatedJob?.postedBy?.email && populatedJob.postedBy.email !== adminEmail) {
        const posterName = [populatedJob.postedBy.profile?.firstName, populatedJob.postedBy.profile?.lastName]
          .filter(Boolean)
          .join(" ")
          .trim();
        const posterAppPayload = buildFormalEmail({
          subtitle: "Hiring Process Notification",
          title: "New Applicant for Your Job Posting",
          greeting: `Dear ${posterName || "Hiring Manager"},`,
          paragraphs: [
            `You have received a new application for your job posting "${job.title}" on HustleX.`,
            "Please log in to your HustleX Hiring Dashboard to review the candidate's profile, cover letter, and attachments.",
          ],
          details: [
            { label: "Job Title", value: job.title },
            { label: "Applicant Email", value: applicantDisplay },
          ],
          signature: "The HustleX Hiring Team",
          recipientEmail: populatedJob.postedBy.email,
        });

        sendMailAsync({
          to: populatedJob.postedBy.email,
          subject: `HustleX — New Applicant for "${job.title}"`,
          ...posterAppPayload,
        });
      }

      // Emit real-time event for application submission (only for authenticated users)
      const io = req.app.get('io');
      if (io && req.user) {
        // Emit to the job poster (company/client)
        if (populatedJob && populatedJob.postedBy) {
          io.to(`user_${populatedJob.postedBy._id}`).emit('new_application', {
            application: {
              _id: application._id,
              jobId: jobId,
              jobTitle: populatedJob.title,
              applicant: req.user._id,
              applicantEmail: req.user.email,
              appliedAt: application.appliedAt,
              status: application.status
            },
            message: 'New application received!'
          });
        }

        // Emit confirmation to the applicant
        io.to(`user_${req.user._id}`).emit('application_submitted', {
          application: {
            _id: application._id,
            jobId: jobId,
            jobTitle: job.title,
            status: 'pending'
          },
          message: 'Application submitted successfully!'
        });
      }

      res.status(201).json({
        message: "Application submitted successfully",
        application,
      });
    } catch (error) {
      console.error("Application submission error:", error);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// @route   GET /api/applications/my-applications
// @desc    Get user's applications
// @access  Private
router.get("/my-applications", auth, async (req, res) => {
  try {
    const applications = await Application.find({ applicant: req.user._id })
      .populate("job", "title company budget category workLocation")
      .sort({ appliedAt: -1 })
      .lean();

    res.json(applications);
  } catch (error) {
    console.error("Get applications error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/applications/job/:jobId
// @desc    Get applications for a specific job (for job owners)
// @access  Private
router.get("/job/:jobId", auth, async (req, res) => {
  try {
    const { jobId } = req.params;

    // Check if job exists and user owns it
    const job = await Job.findOne({ _id: jobId, postedBy: req.user._id })
      .select("_id")
      .lean();
    if (!job) {
      return res
        .status(404)
        .json({ message: "Job not found or access denied" });
    }

    const applications = await Application.find({ job: jobId })
      .populate("applicant", APPLICANT_CARD_FIELDS)
      .sort({ appliedAt: -1 })
      .lean();

    res.json(applications);
  } catch (error) {
    console.error("Get job applications error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   PUT /api/applications/:id/status
// @desc    Update application status (for job owners) and send email notification
// @access  Private
router.put(
  "/:id/status",
  auth,
  [body("status").isIn(["pending", "in_review", "hired", "rejected"])],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { id } = req.params;
      const { status, notes } = req.body;

      const application = await Application.findById(id).populate("job");
      if (!application) {
        return res.status(404).json({ message: "Application not found" });
      }

      // Check if user owns the job
      if (application.job.postedBy.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: "Access denied" });
      }

      // Update application status and notes
      application.status = status;
      if (notes) application.notes = notes;
      await application.save();

      // Auto-close the job once hired count fills all vacancies
      let jobAutoFilled = false;
      if (status === "hired" && application.job) {
        const hiredCount = await Application.countDocuments({
          job: application.job._id,
          status: "hired",
        });
        const vacancies = Math.max(1, Number(application.job.vacancies) || 1);
        if (hiredCount >= vacancies) {
          await Job.findByIdAndUpdate(application.job._id, {
            isActive: false,
            status: "filled",
          });
          await invalidatePattern("cache:/api/jobs*");
          jobAutoFilled = true;
        }
      }

      // Send formal hiring process email notification
      const jobTitle = application.jobTitle || application.job?.title || "the position";
      const statusEmailConfig = {
        pending: {
          subject: `HustleX — Application Received for ${jobTitle}`,
          title: "Application Status: Pending Review",
          statusLabel: "Pending Review",
          paragraphs: [
            `Thank you for applying for "${jobTitle}" on HustleX.`,
            "Your application is currently in our queue and awaiting review by the hiring team. We appreciate your patience and will notify you as soon as there is an update.",
          ],
        },
        in_review: {
          subject: `HustleX — Your Application for ${jobTitle} Is Under Review`,
          title: "Application Status: Under Review",
          statusLabel: "In Review",
          paragraphs: [
            `We are pleased to inform you that your application for "${jobTitle}" is currently under active review by the hiring team.`,
            "We will keep you informed as the selection process progresses. Thank you for your interest and patience.",
          ],
        },
        hired: {
          subject: `HustleX — Congratulations! Application Accepted for ${jobTitle}`,
          title: "Congratulations — You Have Been Selected",
          statusLabel: "Hired",
          paragraphs: [
            `We are delighted to inform you that you have been selected for "${jobTitle}" on HustleX.`,
            "The hiring client will reach out with next steps, onboarding details, and project expectations. Congratulations on your new opportunity!",
          ],
        },
        rejected: {
          subject: `HustleX — Application Update for ${jobTitle}`,
          title: "Update on Your Job Application",
          statusLabel: "Not Selected",
          paragraphs: [
            `Thank you for taking the time to apply for "${jobTitle}" on HustleX.`,
            "After careful consideration of all applications, the hiring team has decided to move forward with other candidates for this role.",
            "We truly appreciate your interest and encourage you to continue exploring other opportunities on HustleX that match your skills.",
          ],
        },
      };

      const cfg = statusEmailConfig[status];
      if (cfg && application.applicantEmail) {
        const statusPayload = buildFormalEmail({
          subtitle: "Hiring Process Notification",
          title: cfg.title,
          greeting: "Dear Applicant,",
          paragraphs: cfg.paragraphs,
          details: [
            { label: "Position", value: jobTitle },
            { label: "Application Status", value: cfg.statusLabel },
            ...(notes ? [{ label: "Reviewer Notes", value: notes }] : []),
          ],
          signature: "The HustleX Hiring Team",
          recipientEmail: application.applicantEmail,
        });

        sendMailAsync({
          to: application.applicantEmail,
          subject: cfg.subject,
          ...statusPayload,
        });
      }

      res.json({
        message: "Application status updated successfully",
        application,
        jobAutoFilled,
      });
    } catch (error) {
      console.error("Update application status error:", error);
      res.status(500).json({ message: "Server error" });
    }
  }
);

function syncApplicationClientFeedback(application, feedbacks) {
  const appFeedbacks = (Array.isArray(feedbacks) ? feedbacks : [])
    .filter((item) => String(item.applicationId) === String(application._id))
    .sort(
      (a, b) =>
        new Date(b.updatedAt || b.createdAt || 0).getTime() -
        new Date(a.updatedAt || a.createdAt || 0).getTime()
    );

  if (appFeedbacks.length > 0) {
    const latest = appFeedbacks[0];
    application.clientFeedback = {
      comment: latest.comment,
      rating: latest.rating || undefined,
      submittedAt: latest.createdAt || application.clientFeedback?.submittedAt || new Date(),
      updatedAt: latest.updatedAt || new Date(),
    };
  } else {
    application.clientFeedback = undefined;
  }
}

function sortFeedbacksDesc(feedbacks) {
  return [...(Array.isArray(feedbacks) ? feedbacks : [])].sort(
    (a, b) =>
      new Date(b.updatedAt || b.createdAt || 0).getTime() -
      new Date(a.updatedAt || a.createdAt || 0).getTime()
  );
}

// @route   POST /api/applications/:id/feedback
// @desc    Add a new client feedback entry (or edit an existing one when feedbackId is provided)
// @access  Private (job owner or admin)
router.post(
  "/:id/feedback",
  auth,
  [
    body("comment")
      .trim()
      .notEmpty()
      .withMessage("Feedback comment is required")
      .isLength({ max: 2000 })
      .withMessage("Feedback must be 2000 characters or fewer"),
    body("rating").optional({ nullable: true }).isInt({ min: 1, max: 5 }),
    body("feedbackId").optional({ nullable: true }).isString(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: errors.array()[0]?.msg || "Validation failed",
          errors: errors.array(),
        });
      }

      const { id } = req.params;
      const comment = String(req.body.comment).trim();
      const rawRating = req.body.rating;
      const rating =
        rawRating !== undefined && rawRating !== null && rawRating !== ""
          ? Number(rawRating)
          : null;
      const feedbackId = req.body.feedbackId ? String(req.body.feedbackId).trim() : null;

      const application = await Application.findById(id).populate("job");
      if (!application || !application.job) {
        return res.status(404).json({ message: "Application not found" });
      }

      const isJobOwner = String(application.job.postedBy) === String(req.user._id);
      if (!isJobOwner && !isAdminUser(req.user)) {
        return res.status(403).json({ message: "Access denied" });
      }

      if (!application.applicant) {
        return res.status(400).json({
          message: "Cannot attach profile feedback to an anonymous application",
        });
      }

      const [freelancer, company] = await Promise.all([
        User.findById(application.applicant),
        Company.findOne({ userId: req.user._id }).select("companyName").lean(),
      ]);

      if (!freelancer) {
        return res.status(404).json({ message: "Freelancer account not found" });
      }

      const clientName =
        [req.user.profile?.firstName, req.user.profile?.lastName]
          .filter(Boolean)
          .join(" ")
          .trim() ||
        company?.companyName ||
        "Client";
      const companyName = company?.companyName || application.job.company || "";
      const now = new Date();

      if (!freelancer.profile) freelancer.profile = {};
      const list = Array.isArray(freelancer.profile.feedbacks)
        ? [...freelancer.profile.feedbacks]
        : [];

      let feedbackEntry;
      let isEdit = false;

      if (feedbackId) {
        const existingIdx = list.findIndex(
          (item) => String(item._id) === feedbackId
        );
        if (existingIdx === -1) {
          return res.status(404).json({ message: "Feedback entry not found" });
        }
        const existing = list[existingIdx];
        const canEdit =
          isJobOwner ||
          isAdminUser(req.user) ||
          String(existing.clientId) === String(req.user._id);
        if (!canEdit) {
          return res.status(403).json({ message: "Access denied" });
        }
        isEdit = true;
        feedbackEntry = {
          ...(existing.toObject ? existing.toObject() : existing),
          comment,
          rating,
          updatedAt: now,
        };
        list[existingIdx] = feedbackEntry;
      } else {
        feedbackEntry = {
          _id: new mongoose.Types.ObjectId(),
          applicationId: application._id,
          jobId: application.job._id,
          jobTitle: application.jobTitle || application.job.title,
          clientId: req.user._id,
          clientName,
          companyName,
          comment,
          rating,
          createdAt: now,
          updatedAt: now,
        };
        list.unshift(feedbackEntry);
      }

      freelancer.profile.feedbacks = list;
      freelancer.markModified("profile.feedbacks");
      await freelancer.save();

      syncApplicationClientFeedback(application, list);
      await application.save();

      await invalidatePattern("cache:/api/users/freelancers*");

      if (!isEdit && freelancer.email) {
        const freelancerName =
          [freelancer.profile?.firstName, freelancer.profile?.lastName]
            .filter(Boolean)
            .join(" ")
            .trim() || "Freelancer";
        const emailPayload = buildFormalEmail({
          subtitle: "New Client Feedback",
          title: `Feedback Received for ${application.jobTitle || application.job.title}`,
          greeting: `Dear ${freelancerName},`,
          paragraphs: [
            `${clientName}${companyName ? ` (${companyName})` : ""} left feedback on your HustleX profile for "${application.jobTitle || application.job.title}".`,
            `"${comment}"`,
          ],
          details: [
            { label: "Job Title", value: application.jobTitle || application.job.title },
            ...(rating ? [{ label: "Rating", value: `${rating} / 5` }] : []),
          ],
          signature: "The HustleX Team",
          recipientEmail: freelancer.email,
        });
        sendMailAsync({
          to: freelancer.email,
          subject: `HustleX — New Client Feedback on Your Profile`,
          ...emailPayload,
        });
      }

      const sortedFeedbacks = sortFeedbacksDesc(freelancer.profile.feedbacks);
      res.json({
        message: isEdit
          ? "Feedback updated successfully"
          : "Feedback saved to freelancer profile",
        feedback: feedbackEntry,
        feedbacks: sortedFeedbacks,
        application,
      });
    } catch (error) {
      console.error("Save application feedback error:", error);
      res.status(500).json({ message: "Failed to save feedback" });
    }
  }
);

// @route   PUT /api/applications/:id/feedback/:feedbackId
// @desc    Edit a specific client feedback entry
// @access  Private (job owner, feedback author, or admin)
router.put(
  "/:id/feedback/:feedbackId",
  auth,
  [
    body("comment")
      .trim()
      .notEmpty()
      .withMessage("Feedback comment is required")
      .isLength({ max: 2000 })
      .withMessage("Feedback must be 2000 characters or fewer"),
    body("rating").optional({ nullable: true }).isInt({ min: 1, max: 5 }),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: errors.array()[0]?.msg || "Validation failed",
          errors: errors.array(),
        });
      }

      const { id, feedbackId } = req.params;
      const comment = String(req.body.comment).trim();
      const rawRating = req.body.rating;
      const rating =
        rawRating !== undefined && rawRating !== null && rawRating !== ""
          ? Number(rawRating)
          : null;

      const application = await Application.findById(id).populate("job");
      if (!application || !application.job) {
        return res.status(404).json({ message: "Application not found" });
      }
      if (!application.applicant) {
        return res.status(400).json({ message: "Anonymous application has no profile feedback" });
      }

      const freelancer = await User.findById(application.applicant);
      if (!freelancer) {
        return res.status(404).json({ message: "Freelancer account not found" });
      }

      const list = Array.isArray(freelancer.profile?.feedbacks)
        ? [...freelancer.profile.feedbacks]
        : [];
      const existingIdx =
        feedbackId === "legacy"
          ? list.findIndex((item) => String(item.applicationId) === String(application._id))
          : list.findIndex((item) => String(item._id) === String(feedbackId));

      const isJobOwner = String(application.job.postedBy) === String(req.user._id);
      if (existingIdx === -1) {
        if (feedbackId === "legacy" && (isJobOwner || isAdminUser(req.user))) {
          const company = await Company.findOne({ userId: req.user._id })
            .select("companyName")
            .lean();
          const clientName =
            [req.user.profile?.firstName, req.user.profile?.lastName]
              .filter(Boolean)
              .join(" ")
              .trim() ||
            company?.companyName ||
            "Client";
          const now = new Date();
          const createdEntry = {
            _id: new mongoose.Types.ObjectId(),
            applicationId: application._id,
            jobId: application.job._id,
            jobTitle: application.jobTitle || application.job.title,
            clientId: req.user._id,
            clientName,
            companyName: company?.companyName || application.job.company || "",
            comment,
            rating,
            createdAt: application.clientFeedback?.submittedAt || now,
            updatedAt: now,
          };
          list.unshift(createdEntry);
          freelancer.profile.feedbacks = list;
          freelancer.markModified("profile.feedbacks");
          await freelancer.save();
          syncApplicationClientFeedback(application, list);
          await application.save();
          await invalidatePattern("cache:/api/users/freelancers*");
          return res.json({
            message: "Feedback updated successfully",
            feedback: createdEntry,
            feedbacks: sortFeedbacksDesc(freelancer.profile.feedbacks),
            application,
          });
        }
        return res.status(404).json({ message: "Feedback entry not found" });
      }

      const existing = list[existingIdx];
      const isAuthor = String(existing.clientId) === String(req.user._id);
      if (!isJobOwner && !isAuthor && !isAdminUser(req.user)) {
        return res.status(403).json({ message: "Access denied" });
      }

      const updatedEntry = {
        ...(existing.toObject ? existing.toObject() : existing),
        _id: existing._id || new mongoose.Types.ObjectId(),
        comment,
        rating,
        updatedAt: new Date(),
      };
      list[existingIdx] = updatedEntry;

      freelancer.profile.feedbacks = list;
      freelancer.markModified("profile.feedbacks");
      await freelancer.save();

      syncApplicationClientFeedback(application, list);
      await application.save();

      await invalidatePattern("cache:/api/users/freelancers*");

      res.json({
        message: "Feedback updated successfully",
        feedback: updatedEntry,
        feedbacks: sortFeedbacksDesc(freelancer.profile.feedbacks),
        application,
      });
    } catch (error) {
      console.error("Update application feedback error:", error);
      res.status(500).json({ message: "Failed to update feedback" });
    }
  }
);

// @route   DELETE /api/applications/:id/feedback/:feedbackId
// @desc    Delete a specific client feedback entry
// @access  Private (job owner, feedback author, or admin)
router.delete("/:id/feedback/:feedbackId", auth, async (req, res) => {
  try {
    const { id, feedbackId } = req.params;

    const application = await Application.findById(id).populate("job");
    if (!application || !application.job) {
      return res.status(404).json({ message: "Application not found" });
    }
    if (!application.applicant) {
      return res.status(400).json({ message: "Anonymous application has no profile feedback" });
    }

    const freelancer = await User.findById(application.applicant);
    if (!freelancer) {
      return res.status(404).json({ message: "Freelancer account not found" });
    }

    const list = Array.isArray(freelancer.profile?.feedbacks)
      ? [...freelancer.profile.feedbacks]
      : [];
    const existingIdx =
      feedbackId === "legacy"
        ? list.findIndex((item) => String(item.applicationId) === String(application._id))
        : list.findIndex((item) => String(item._id) === String(feedbackId));

    const isJobOwner = String(application.job.postedBy) === String(req.user._id);
    if (existingIdx === -1) {
      if (feedbackId === "legacy" && (isJobOwner || isAdminUser(req.user))) {
        application.clientFeedback = undefined;
        await application.save();
        await invalidatePattern("cache:/api/users/freelancers*");
        return res.json({
          message: "Feedback deleted successfully",
          deletedId: feedbackId,
          feedbacks: sortFeedbacksDesc(freelancer.profile?.feedbacks),
          application,
        });
      }
      return res.status(404).json({ message: "Feedback entry not found" });
    }

    const existing = list[existingIdx];
    const isAuthor = String(existing.clientId) === String(req.user._id);
    if (!isJobOwner && !isAuthor && !isAdminUser(req.user)) {
      return res.status(403).json({ message: "Access denied" });
    }

    list.splice(existingIdx, 1);
    freelancer.profile.feedbacks = list;
    freelancer.markModified("profile.feedbacks");
    await freelancer.save();

    syncApplicationClientFeedback(application, list);
    await application.save();

    await invalidatePattern("cache:/api/users/freelancers*");

    res.json({
      message: "Feedback deleted successfully",
      deletedId: feedbackId,
      feedbacks: sortFeedbacksDesc(freelancer.profile.feedbacks),
      application,
    });
  } catch (error) {
    console.error("Delete application feedback error:", error);
    res.status(500).json({ message: "Failed to delete feedback" });
  }
});

// @route   GET /api/applications/my-jobs-applications
// @desc    Get all applications for user's jobs (optimized single query)
// @access  Private
router.get("/my-jobs-applications", auth, async (req, res) => {
  try {
    // Get all jobs posted by the user
    const userJobs = await Job.find({ postedBy: req.user._id })
      .select("_id title company")
      .lean();

    if (userJobs.length === 0) {
      return res.json([]);
    }

    // Get all applications for user's jobs in a single query (exclude heavy cvText/cvEmbedding)
    const applications = await Application.find({
      job: { $in: userJobs.map((job) => job._id) },
    })
      .populate("applicant", APPLICANT_CARD_FIELDS)
      .sort({ appliedAt: -1 })
      .lean();

    // Add company info to each application
    const applicationsWithCompany = applications.map((app) => {
      const job = userJobs.find((j) => j._id.toString() === app.job.toString());
      return {
        ...app,
        company: job?.company || "Unknown Company",
      };
    });

    res.json(applicationsWithCompany);
  } catch (error) {
    console.error("Get my jobs applications error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/applications/check/:jobId
// @desc    Check if user has applied to a job
// @access  Private
router.get("/check/:jobId", auth, async (req, res) => {
  try {
    const { jobId } = req.params;

    const application = await Application.findOne({
      job: jobId,
      applicant: req.user._id,
    });

    res.json({
      hasApplied: !!application,
      application: application || null,
    });
  } catch (error) {
    console.error("Check application error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/applications/check-phone/:phone
// @desc    Check if a phone number is registered
// @access  Public
router.get("/check-phone/:phone", async (req, res) => {
  try {
    const { phone } = req.params;
    
    if (!phone) {
      return res.status(400).json({ message: "Phone number is required" });
    }

    // Normalize phone number (remove +, spaces, dashes, etc.)
    const normalizedPhone = phone.replace(/[\s\-\+\(\)]/g, '');

    // Check if a user with this phone number exists in profile.phone (try both normalized and original)
    const user = await User.findOne({
      $or: [
        { "profile.phone": phone },
        { "profile.phone": normalizedPhone },
        { "profile.phone": `+${normalizedPhone}` },
      ]
    });
    
    console.log(`Checking phone: ${phone}, normalized: ${normalizedPhone}, user found: ${!!user}`);
    
    res.json({
      isRegistered: !!user,
      userId: user ? user._id : null,
      isProfileComplete: user ? !!(user.profile && user.profile.isProfileComplete) : false,
    });
  } catch (error) {
    console.error("Check phone error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
