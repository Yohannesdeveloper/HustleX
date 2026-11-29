const express = require("express");
const { body, validationResult } = require("express-validator");
const Application = require("../models/Application");
const Job = require("../models/Job");
const User = require("../models/User");
const { auth, optionalAuth } = require("../middleware/auth");
const axios = require("axios");
const { sendMailAsync, buildFormalEmail } = require("../services/mail");

const router = express.Router();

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

      // Check if job exists
      const job = await Job.findById(jobId);
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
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
      .populate("job", "title company budget category")
      .sort({ appliedAt: -1 });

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
    const job = await Job.findOne({ _id: jobId, postedBy: req.user._id });
    if (!job) {
      return res
        .status(404)
        .json({ message: "Job not found or access denied" });
    }

    const applications = await Application.find({ job: jobId })
      .populate("applicant", "email profile")
      .sort({ appliedAt: -1 });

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
      });
    } catch (error) {
      console.error("Update application status error:", error);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// @route   GET /api/applications/my-jobs-applications
// @desc    Get all applications for user's jobs (optimized single query)
// @access  Private
router.get("/my-jobs-applications", auth, async (req, res) => {
  try {
    // Get all jobs posted by the user
    const userJobs = await Job.find({ postedBy: req.user._id }).select(
      "_id title company"
    );

    if (userJobs.length === 0) {
      return res.json([]);
    }

    // Get all applications for user's jobs in a single query
    const applications = await Application.find({
      job: { $in: userJobs.map((job) => job._id) },
    })
      .populate("applicant", "email profile")
      .sort({ appliedAt: -1 })
      .lean(); // Use lean() for better performance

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
