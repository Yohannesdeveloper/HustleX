
const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const User = require("../models/User");
const Company = require("../models/Company");
const Project = require("../models/Project");
const Application = require("../models/Application");
const JobInvite = require("../models/JobInvite");
const { auth, optionalAuth } = require("../middleware/auth");
const { requireRole } = require("../middleware/rbac");
const { parsePagination } = require("../lib/pagination");
const { cacheMiddleware, invalidatePattern } = require("../middleware/cache");
const {
  isAdminUser,
  isCreatorUser,
  getOpenClientJobs,
  getClientJobAccess,
  getRelationshipBetweenUsers,
  canViewFreelancerContact,
} = require("../lib/clientAccess");

function attachCompanies(users, companyByUser) {
  return users.map((client) => {
    const company = companyByUser.get(String(client._id));
    if (!company) return client;
    return {
      ...client,
      avatar: company.logo,
      companyProfile: {
        companyName: company.companyName,
        logo: company.logo,
        description: company.description,
        industry: company.industry,
      },
    };
  });
}

// GET /api/users/client-access
// Check whether the authenticated client has an approved open job (or pending review)
router.get("/client-access", auth, async (req, res) => {
  try {
    const access = await getClientJobAccess(req.user);
    res.json(access);
  } catch (error) {
    console.error("Error checking client job access:", error);
    res.status(500).json({ message: "Failed to check client access" });
  }
});

// GET /api/users/freelancers
router.get("/freelancers", auth, cacheMiddleware(60), async (req, res) => {
  try {
    const adminRequester = isAdminUser(req.user);
    const creatorRequester = isCreatorUser(req.user);
    const canAccessAllFreelancers = adminRequester || creatorRequester;
    const canBrowseFreelancers =
      canAccessAllFreelancers ||
      (Array.isArray(req.user.roles) &&
        req.user.roles.some((role) => role === "client")) ||
      req.user.currentRole === "client";

    if (!canBrowseFreelancers) {
      return res.status(403).json({
        message:
          "Only clients can browse freelancers. Switch to your client account or add a client role.",
        userRoles: req.user.roles,
        currentRole: req.user.currentRole,
      });
    }

    if (!canAccessAllFreelancers) {
      const access = await getClientJobAccess(req.user);
      if (!access.unlocked) {
        return res.status(403).json({
          message: access.hasPendingJob
            ? "Your job posting is awaiting admin approval. Find Freelancers will unlock once approved."
            : "Please post a job first before browsing freelancers.",
          code: "JOB_REQUIRED",
          hasApprovedJob: false,
          hasPendingJob: access.hasPendingJob,
        });
      }
    }

    const { page, limit, skip, meta } = parsePagination(req.query, {
      defaultLimit: 50,
      maxLimit: 100,
    });

    const filter = {
      roles: { $in: ["freelancer"] },
      isActive: { $ne: false },
    };

    if (req.query.search) {
      const s = String(req.query.search).trim().slice(0, 100);
      if (s) {
        const regex = new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
        filter.$or = [
          { "profile.firstName": regex },
          { "profile.lastName": regex },
          { "profile.primarySkill": regex },
          { "profile.location": regex },
        ];
      }
    }

    const [freelancers, total] = await Promise.all([
      User.find(filter)
        .select("email profile roles currentRole createdAt isActive")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    const freelancerIds = freelancers.map((f) => f._id);
    const openJobs = !adminRequester ? await getOpenClientJobs(req.user._id) : [];
    const openJobIds = openJobs.map((j) => j._id);

    const [hiredCounts, activeApps, pendingInvites] = await Promise.all([
      freelancerIds.length
        ? Application.aggregate([
            { $match: { applicant: { $in: freelancerIds }, status: "hired" } },
            { $group: { _id: "$applicant", count: { $sum: 1 } } },
          ])
        : [],
      !adminRequester && freelancerIds.length && openJobIds.length
        ? Application.find({
            job: { $in: openJobIds },
            applicant: { $in: freelancerIds },
            status: { $ne: "rejected" },
          })
            .select("applicant")
            .lean()
        : [],
      !adminRequester && freelancerIds.length && openJobIds.length
        ? JobInvite.find({
            job: { $in: openJobIds },
            freelancer: { $in: freelancerIds },
            status: "pending",
          })
            .select("freelancer")
            .lean()
        : [],
    ]);

    const hiredCountMap = new Map(hiredCounts.map((row) => [String(row._id), row.count]));
    const engagedIds = new Set(activeApps.map((a) => String(a.applicant)));
    const invitedIds = new Set(pendingInvites.map((inv) => String(inv.freelancer)));

    // Also keep freelancers hired on client's filled jobs as engaged
    if (!canAccessAllFreelancers && freelancerIds.length) {
      const Job = require("../models/Job");
      const clientJobs = await Job.find({ postedBy: req.user._id }).select("_id").lean();
      if (clientJobs.length > 0) {
        const hiredApps = await Application.find({
          job: { $in: clientJobs.map((j) => j._id) },
          applicant: { $in: freelancerIds },
          status: "hired",
        })
          .select("applicant")
          .lean();
        for (const a of hiredApps) engagedIds.add(String(a.applicant));
      }
    }

    const freelancersWithBadges = freelancers.map((f) => {
      const idStr = String(f._id);
      const hiredCount = hiredCountMap.get(idStr) || 0;
      const storedCount = Number(f.profile?.completedWorks || 0);
      const isEngaged = canAccessAllFreelancers || engagedIds.has(idStr);
      const engagementStatus = isEngaged
        ? "engaged"
        : invitedIds.has(idStr)
          ? "invited"
          : "none";

      const safeProfile = f.profile ? { ...f.profile } : {};
      if (!isEngaged) {
        delete safeProfile.phone;
        delete safeProfile.portfolioUrl;
        delete safeProfile.cvUrl;
        delete safeProfile.linkedinUrl;
        delete safeProfile.githubUrl;
        delete safeProfile.websiteUrl;
      }

      return {
        ...f,
        ...(isEngaged ? {} : { email: undefined }),
        profile: safeProfile,
        engagementStatus,
        contactUnlocked: isEngaged,
        completedWorks: Math.max(hiredCount, Number.isFinite(storedCount) ? storedCount : 0),
      };
    });

    res.json({
      freelancers: freelancersWithBadges,
      pagination: meta(total),
    });
  } catch (error) {
    console.error("Error listing freelancers:", error);
    res.status(500).json({ message: "Failed to fetch freelancers", error: error.message });
  }
});

// GET /api/users/clients
router.get("/clients", auth, requireRole(["admin", "freelancer"], false), cacheMiddleware(60), async (req, res) => {
  try {
    const requesterId = req.user._id;
    const { page, limit, skip, meta } = parsePagination(req.query, {
      defaultLimit: 50,
      maxLimit: 100,
    });

    const filter = {
      roles: { $in: ["client"] },
      isActive: true,
      _id: { $ne: requesterId },
    };

    if (req.query.search) {
      const s = String(req.query.search).trim().slice(0, 100);
      if (s) {
        const regex = new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
        filter.$or = [
          { "profile.firstName": regex },
          { "profile.lastName": regex },
          { email: regex },
        ];
      }
    }

    const [clients, total] = await Promise.all([
      User.find(filter)
        .select("email profile roles currentRole createdAt")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    const userIds = clients.map((c) => c._id);
    const companies = await Company.find({ userId: { $in: userIds } })
      .select("userId companyName logo description industry")
      .lean();

    const companyByUser = new Map(companies.map((c) => [String(c.userId), c]));
    const enhancedClients = attachCompanies(clients, companyByUser);

    res.json({
      clients: enhancedClients,
      pagination: meta(total),
    });
  } catch (error) {
    console.error("Error listing clients:", error);
    res.status(500).json({ message: "Failed to fetch clients", error: error.message });
  }
});

// DELETE /api/users/freelancers/:id (Admin only)
router.delete("/freelancers/:id", requireRole("admin"), async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid freelancer ID" });
    }

    const freelancer = await User.findById(id);
    if (!freelancer) {
      return res.status(404).json({ message: "Freelancer not found" });
    }

    if (Array.isArray(freelancer.roles) && freelancer.roles.includes("admin")) {
      return res.status(403).json({ message: "Cannot delete an admin account" });
    }

    if (!Array.isArray(freelancer.roles) || !freelancer.roles.includes("freelancer")) {
      return res.status(400).json({ message: "User is not a freelancer" });
    }

    await User.findByIdAndDelete(id);
    await Promise.all([
      Project.deleteMany({ freelancer: freelancer._id }),
      Application.deleteMany({ applicant: freelancer._id }),
    ]);

    await Promise.all([
      invalidatePattern("cache:/api/users/freelancers*"),
      invalidatePattern("cache:/api/users/clients*"),
      invalidatePattern("cache:/api/statistics*"),
    ]);

    res.json({ message: "Freelancer deleted successfully", freelancer: freelancer._id });
  } catch (error) {
    console.error("Error deleting freelancer:", error);
    res.status(500).json({ message: "Failed to delete freelancer", error: error.message });
  }
});

const CATEGORY_KEYWORDS = [
  { match: /^technology\s*&\s*software$/i, keywords: ["developer", "development", "software", "full stack", "fullstack", "frontend", "front-end", "backend", "back-end", "web", "mobile", "android", "ios", "flutter", "react native", "react", "next", "node", "python", "javascript", "typescript", "java", "php", "laravel", "django", "wordpress", "kotlin", "swift", "devops", "it support", "sysadmin", "system administrator", "network engineer", "cloud engineer", "aws", "azure", "linux", "cybersecurity", "programming", "coder", "coding", "mern", "mean", "qa", "tester"] },
  { match: /^artificial intelligence\s*&\s*data science$/i, keywords: ["ai engineer", "artificial intelligence", "machine learning", "data science", "data scientist", "data analyst", "analytics", "deep learning", "nlp", "llm", "power bi", "tableau", "sql", "tensorflow", "pytorch", "computer vision", "ml engineer", "big data"] },
  { match: /^design\s*&\s*creative$/i, keywords: ["graphic designer", "ui/ux", "ui designer", "ux designer", "web designer", "product designer", "figma", "photoshop", "illustrator", "branding", "logo", "canva", "indesign", "creative director", "motion graphics", "3d artist", "illustration"] },
  { match: /^marketing\s*&\s*advertising$/i, keywords: ["digital marketer", "marketing", "marketer", "seo", "sem", "social media", "smm", "advertising", "google ads", "facebook ads", "growth", "brand manager", "email marketing", "content strategy", "media buyer"] },
  { match: /^sales\s*&\s*business development$/i, keywords: ["sales", "sales agent", "account manager", "business development", "bdm", "lead generation", "telesales", "closing", "crm", "b2b", "b2c", "merchandiser"] },
  { match: /^accounting\s*&\s*finance$/i, keywords: ["accountant", "accounting", "auditor", "audit", "banker", "banking", "finance", "financial", "bookkeeper", "bookkeeping", "tax", "quickbooks", "peachtree", "cpa", "treasury", "payroll", "credit officer"] },
  { match: /^business\s*&\s*management$/i, keywords: ["manager", "business analyst", "operations", "project manager", "product manager", "strategy", "consultant", "consulting", "general manager", "supervisor", "coordinator", "entrepreneur", "scrum master"] },
  { match: /^human resources\s*&\s*recruitment$/i, keywords: ["hr", "human resources", "recruiter", "recruitment", "talent acquisition", "hr officer", "hr manager", "people ops", "staffing", "headhunter"] },
  { match: /^administration\s*&\s*office support$/i, keywords: ["receptionist", "secretary", "admin", "administrative", "office assistant", "office manager", "virtual assistant", "data entry", "executive assistant", "clerk", "front desk", "archivist"] },
  { match: /^customer service\s*&\s*support$/i, keywords: ["call center", "customer service", "customer support", "support representative", "helpdesk", "help desk", "zendesk", "chat support", "client service", "customer care"] },
  { match: /^healthcare\s*&\s*medical$/i, keywords: ["doctor", "nurse", "pharmacist", "pharmacy", "medical", "healthcare", "physician", "dentist", "surgeon", "midwife", "lab technician", "clinician", "therapist", "physiotherapist", "health officer", "public health"] },
  { match: /^education\s*&\s*training$/i, keywords: ["teacher", "tutor", "tutoring", "lecturer", "instructor", "trainer", "education", "professor", "curriculum", "academic", "e-learning", "mentor", "school"] },
  { match: /^engineering$/i, keywords: ["civil engineer", "mechanical engineer", "electrical engineer", "industrial engineer", "chemical engineer", "biomedical engineer", "engineer", "structural engineer", "mechatronics", "engineering", "cad", "solidworks", "matlab"] },
  { match: /^construction\s*&\s*architecture$/i, keywords: ["architect", "architecture", "contractor", "mason", "construction", "quantity surveyor", "site engineer", "autocad", "revit", "bim", "foreman", "interior designer", "draftsman", "surveyor"] },
  { match: /^legal\s*&\s*compliance$/i, keywords: ["lawyer", "legal advisor", "attorney", "advocate", "legal", "compliance", "law", "paralegal", "contract", "notary", "corporate counsel"] },
  { match: /^media\s*&\s*entertainment$/i, keywords: ["photographer", "photography", "actor", "actress", "video editor", "videographer", "videography", "cinematographer", "film", "director", "producer", "journalist", "reporter", "voice over", "voiceover", "podcast", "audio", "sound engineer", "premiere", "after effects", "davinci", "capcut", "musician", "dj", "mc", "animator"] },
  { match: /^writing\s*&\s*translation$/i, keywords: ["copywriter", "copywriting", "translator", "translation", "editor", "editing", "writer", "writing", "content writer", "blog", "proofreading", "transcriber", "transcription", "interpreter", "localization", "amharic", "oromo", "tigrigna", "tigrinya", "technical writer", "ghostwriter"] },
  { match: /^hospitality\s*&\s*tourism$/i, keywords: ["hotel", "tour guide", "tourism", "hospitality", "travel agent", "concierge", "housekeeping supervisor", "front office", "event planner", "flight attendant", "resort"] },
  { match: /^food\s*&\s*beverage$/i, keywords: ["chef", "waiter", "waitress", "barista", "cook", "baker", "pastry", "catering", "bartender", "kitchen", "restaurant", "food safety", "steward"] },
  { match: /^transportation\s*&\s*logistics$/i, keywords: ["driver", "courier", "dispatcher", "logistics", "supply chain", "delivery", "chauffeur", "truck driver", "fleet", "warehouse", "storekeeper", "customs", "freight", "shipping", "procurement"] },
  { match: /^manufacturing\s*&\s*production$/i, keywords: ["machine operator", "factory worker", "manufacturing", "production", "assembly", "quality control", "qc", "packaging", "plant operator", "textile", "garment", "cnc"] },
  { match: /^agriculture\s*&\s*livestock$/i, keywords: ["farmer", "agronomist", "veterinarian", "vet", "agriculture", "agricultural", "livestock", "horticulture", "dairy", "poultry", "irrigation", "forestry", "agribusiness"] },
  { match: /^retail\s*&\s*e-?commerce$/i, keywords: ["cashier", "store manager", "retail", "shopkeeper", "ecommerce", "e-commerce", "shopify", "woocommerce", "amazon", "dropshipping", "merchandiser", "inventory", "pos", "salesperson"] },
  { match: /^skilled trades\s*&\s*maintenance$/i, keywords: ["electrician", "plumber", "mechanic", "technician", "welder", "carpenter", "hvac", "painter", "handyman", "maintenance", "auto mechanic", "generator", "refrigeration", "metalwork"] },
  { match: /^domestic\s*&\s*personal services$/i, keywords: ["cleaner", "babysitter", "nanny", "housekeeper", "maid", "caretaker", "caregiver", "gardener", "laundry", "domestic", "elderly care"] },
  { match: /^beauty,\s*fashion\s*&\s*wellness$/i, keywords: ["barber", "makeup artist", "tailor", "fashion", "stylist", "hairdresser", "salon", "spa", "beautician", "manicure", "pedicure", "cosmetologist", "massage", "wellness", "dressmaker", "designer"] },
  { match: /^security\s*&\s*safety$/i, keywords: ["security guard", "safety officer", "security", "guard", "bouncer", "cctv", "hse", "ehs", "fire safety", "surveillance", "bodyguard", "watchman"] },
  { match: /^ngo\s*&\s*humanitarian services$/i, keywords: ["project officer", "social worker", "ngo", "humanitarian", "field officer", "monitoring and evaluation", "m&e", "community", "relief", "development officer", "grant", "donor", "program officer"] },
  { match: /^government\s*&\s*public services$/i, keywords: ["civil servant", "policy officer", "government", "public sector", "public administration", "diplomat", "municipal", "inspector", "urban planner", "registry", "policy analyst"] },
  { match: /^sports\s*&\s*fitness$/i, keywords: ["coach", "personal trainer", "fitness", "gym", "yoga", "athlete", "referee", "sports", "strength", "conditioning", "nutritionist", "aerobics"] },
];

function getCategoryRegex(search) {
  const s = String(search || "").trim();
  const matched = CATEGORY_KEYWORDS.find((entry) => entry.match.test(s));
  const terms = matched ? matched.keywords : [s];
  const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return new RegExp(escaped.join("|"), "i");
}

// GET /api/users/public/freelancers
// @desc    Public safe list of freelancers for homepage category browsing (no email/phone)
// @access  Public
router.get("/public/freelancers", cacheMiddleware(60), async (req, res) => {
  try {
    const rawLimit = parseInt(req.query.limit, 10);
    const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 30) : 12;

    const filter = {
      roles: { $in: ["freelancer"] },
      isActive: { $ne: false },
    };

    if (req.query.search) {
      const s = String(req.query.search).trim().slice(0, 100);
      if (s) {
        const exactEscaped = s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        // Strictly match only freelancers who explicitly selected this category
        filter["profile.category"] = new RegExp(`^${exactEscaped}$`, "i");
      }
    } else {
      // Exclude freelancers who haven't chosen a category yet
      filter["profile.category"] = { $exists: true, $nin: [null, ""] };
    }

    const freelancers = await User.find(filter)
      .select(
        "slug profile.firstName profile.lastName profile.category profile.primarySkill profile.skills profile.location profile.avatar profile.experienceLevel profile.completedWorks profile.specialBadge profile.feedbacks profile.isProfileComplete createdAt"
      )
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    res.json({ freelancers });
  } catch (error) {
    console.error("Error listing public freelancers:", error);
    res.status(500).json({ message: "Failed to fetch freelancers" });
  }
});

// GET /api/users/public/profile/:idOrSlug
// @desc    Get public profile of user (freelancer or client) by ID or slug without authentication
// @access  Public (contact details hidden unless engaged on an active/hired job)
router.get("/public/profile/:idOrSlug", optionalAuth, async (req, res) => {
  try {
    const { idOrSlug } = req.params;
    let query = { slug: idOrSlug };

    if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
      query = { $or: [{ _id: idOrSlug }, { slug: idOrSlug }] };
    }

    const user = await User.findOne(query)
      .select("email profile roles currentRole createdAt slug seo")
      .lean();

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const contactAccess = await canViewFreelancerContact(req.user, user);
    const contactAllowed = contactAccess.allowed;
    const isSelf = Boolean(req.user && String(req.user._id) === String(user._id));
    const canLeaveFeedback = Boolean(
      req.user &&
        !isSelf &&
        (isAdminUser(req.user) ||
          contactAllowed ||
          contactAccess.hasPastRelationship)
    );

    let rawFeedbacks = Array.isArray(user.profile?.feedbacks)
      ? user.profile.feedbacks
      : [];
    if (rawFeedbacks.some((fb) => !fb._id)) {
      const normalized = rawFeedbacks.map((fb) =>
        fb._id ? fb : { ...fb, _id: new mongoose.Types.ObjectId() }
      );
      await User.updateOne(
        { _id: user._id },
        { $set: { "profile.feedbacks": normalized } }
      );
      rawFeedbacks = normalized;
    }

    // Expose only safe data (hide direct contact details unless engaged)
    const publicProfile = {
      _id: user._id,
      slug: user.slug,
      roles: user.roles,
      currentRole: user.currentRole,
      createdAt: user.createdAt,
      seo: user.seo,
      contactUnlocked: contactAllowed,
      canInvite: Boolean(contactAccess.canInvite),
      contactPendingJob: Boolean(contactAccess.hasPendingJob),
      hasPastRelationship: Boolean(contactAccess.hasPastRelationship),
      canLeaveFeedback,
      ...(contactAllowed ? { email: user.email } : {}),
      profile: {
        firstName: user.profile?.firstName,
        lastName: user.profile?.lastName,
        location: user.profile?.location,
        bio: user.profile?.bio,
        skills: user.profile?.skills,
        primarySkill: user.profile?.primarySkill,
        experienceLevel: user.profile?.experienceLevel,
        yearsOfExperience: user.profile?.yearsOfExperience,
        certifications: user.profile?.certifications,
        availability: user.profile?.availability,
        monthlyRate: user.profile?.monthlyRate,
        currency: user.profile?.currency,
        preferredJobTypes: user.profile?.preferredJobTypes,
        workLocation: user.profile?.workLocation,
        avatar: user.profile?.avatar,
        completedWorks: user.profile?.completedWorks,
        specialBadge: user.profile?.specialBadge,
        feedbacks: [...rawFeedbacks].sort(
          (a, b) =>
            new Date(b.updatedAt || b.createdAt || 0).getTime() -
            new Date(a.updatedAt || a.createdAt || 0).getTime()
        ),
        ...(contactAllowed
          ? {
              phone: user.profile?.phone,
              portfolioUrl: user.profile?.portfolioUrl,
              cvUrl: user.profile?.cvUrl,
              linkedinUrl: user.profile?.linkedinUrl,
              githubUrl: user.profile?.githubUrl,
              websiteUrl: user.profile?.websiteUrl,
            }
          : {}),
      },
    };

    if (user.roles?.includes("client")) {
      const Job = require("../models/Job");
      const [company, jobs] = await Promise.all([
        Company.findOne({ userId: user._id })
          .select("companyName logo description industry website location")
          .lean(),
        Job.find({ postedBy: user._id, isActive: true, approved: true })
          .select("title budget category jobType workLocation deadline createdAt")
          .lean()
      ]);
      if (company) {
        publicProfile.companyProfile = company;
      }
      publicProfile.jobs = jobs;
    }

    // Fetch freelancer's projects, completed works & similar freelancers if they are a freelancer
    if (user.roles?.includes("freelancer")) {
      const [projects, hiredCount, similarFreelancers] = await Promise.all([
        Project.find({ freelancer: user._id }).lean(),
        Application.countDocuments({ applicant: user._id, status: "hired" }),
        User.find({
          "profile.primarySkill": user.profile?.primarySkill,
          slug: { $ne: user.slug },
          roles: { $in: ["freelancer"] },
          isActive: { $ne: false }
        })
          .limit(5)
          .select("slug profile.firstName profile.lastName profile.primarySkill createdAt")
          .lean()
      ]);
      const storedCount = Number(user.profile?.completedWorks || 0);
      publicProfile.completedWorks = Math.max(
        hiredCount,
        Number.isFinite(storedCount) ? storedCount : 0
      );
      publicProfile.projects = projects;
      publicProfile.similarFreelancers = similarFreelancers;
    }

    res.json({ user: publicProfile });
  } catch (error) {
    console.error("Error fetching public user profile:", error);
    res.status(500).json({ message: "Failed to fetch profile", error: error.message });
  }
});

// GET /api/users/:id
router.get("/:id", auth, async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id)
      .select("email profile roles currentRole createdAt")
      .lean();

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const contactAccess = await canViewFreelancerContact(req.user, user);
    user.contactUnlocked = contactAccess.allowed;
    user.canInvite = Boolean(contactAccess.canInvite);
    user.contactPendingJob = Boolean(contactAccess.hasPendingJob);

    if (!contactAccess.allowed) {
      delete user.email;
      if (user.profile) {
        delete user.profile.phone;
        delete user.profile.portfolioUrl;
        delete user.profile.cvUrl;
        delete user.profile.linkedinUrl;
        delete user.profile.githubUrl;
        delete user.profile.websiteUrl;
      }
    }

    if (user.roles?.includes("client")) {
      const company = await Company.findOne({ userId: user._id })
        .select("companyName logo description industry website location")
        .lean();
      if (company) {
        user.companyProfile = company;
      }
    }

    if (user.roles?.includes("freelancer")) {
      const hiredCount = await Application.countDocuments({
        applicant: user._id,
        status: "hired",
      });
      const storedCount = Number(user.profile?.completedWorks || 0);
      user.completedWorks = Math.max(
        hiredCount,
        Number.isFinite(storedCount) ? storedCount : 0
      );
    }

    res.json({ user });
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(500).json({ message: "Failed to fetch user", error: error.message });
  }
});

// GET /api/users/by-telegram/:telegramId
// @desc    Get user by Telegram ID (for bot-to-web sync)
// @access  Public (used by Telegram bot with server-side auth)
router.get("/by-telegram/:telegramId", async (req, res) => {
  try {
    const telegramId = parseInt(req.params.telegramId, 10);
    if (isNaN(telegramId)) {
      return res.status(400).json({ message: "Invalid Telegram ID" });
    }

    const user = await User.findOne({ "telegram.id": telegramId })
      .select("email profile roles currentRole createdAt telegram slug")
      .lean();

    if (!user) {
      return res.status(404).json({ message: "User not found for this Telegram ID" });
    }

    if (user.roles?.includes("freelancer")) {
      const hiredCount = await Application.countDocuments({
        applicant: user._id,
        status: "hired",
      });
      const storedCount = Number(user.profile?.completedWorks || 0);
      user.completedWorks = Math.max(
        hiredCount,
        Number.isFinite(storedCount) ? storedCount : 0
      );
    }

    res.json({ user });
  } catch (error) {
    console.error("Error fetching user by Telegram ID:", error);
    res.status(500).json({ message: "Failed to fetch user", error: error.message });
  }
});

function sortFeedbacksDesc(feedbacks) {
  return [...(Array.isArray(feedbacks) ? feedbacks : [])].sort(
    (a, b) =>
      new Date(b.updatedAt || b.createdAt || 0).getTime() -
      new Date(a.updatedAt || a.createdAt || 0).getTime()
  );
}

async function syncApplicationFeedbackById(applicationId, feedbacks) {
  if (!applicationId) return;
  const application = await Application.findById(applicationId);
  if (!application) return;
  const remaining = (Array.isArray(feedbacks) ? feedbacks : [])
    .filter((item) => String(item.applicationId) === String(application._id))
    .sort(
      (a, b) =>
        new Date(b.updatedAt || b.createdAt || 0).getTime() -
        new Date(a.updatedAt || a.createdAt || 0).getTime()
    );

  if (remaining.length > 0) {
    const latest = remaining[0];
    application.clientFeedback = {
      comment: latest.comment,
      rating: latest.rating || undefined,
      submittedAt: latest.createdAt || application.clientFeedback?.submittedAt || new Date(),
      updatedAt: latest.updatedAt || new Date(),
    };
  } else {
    application.clientFeedback = undefined;
  }
  await application.save();
}

// @route   POST /api/users/:userId/feedbacks
// @desc    Add a new client feedback entry directly on a freelancer's profile
// @access  Private (engaged/past client or admin)
router.post("/:userId/feedbacks", auth, async (req, res) => {
  try {
    const { userId } = req.params;
    if (String(userId) === String(req.user._id)) {
      return res.status(400).json({ message: "You cannot leave feedback on your own profile" });
    }

    const comment = typeof req.body.comment === "string" ? req.body.comment.trim() : "";
    if (!comment) {
      return res.status(400).json({ message: "Feedback comment is required" });
    }
    if (comment.length > 2000) {
      return res.status(400).json({ message: "Feedback must be 2000 characters or fewer" });
    }

    const rawRating = req.body.rating;
    let rating = null;
    if (rawRating !== undefined && rawRating !== null && rawRating !== "") {
      const parsed = Number(rawRating);
      if (!Number.isInteger(parsed) || parsed < 1 || parsed > 5) {
        return res.status(400).json({ message: "Rating must be an integer between 1 and 5" });
      }
      rating = parsed;
    }

    const jobTitle =
      typeof req.body.jobTitle === "string" ? req.body.jobTitle.trim().slice(0, 140) : "";

    const freelancer = await User.findById(userId);
    if (!freelancer) {
      return res.status(404).json({ message: "User not found" });
    }

    const contactAccess = await canViewFreelancerContact(req.user, freelancer);
    const allowed =
      isAdminUser(req.user) ||
      contactAccess.allowed ||
      contactAccess.hasPastRelationship;

    if (!allowed) {
      return res.status(403).json({
        message: "You can only leave feedback for freelancers you have engaged with",
      });
    }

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
    const companyName = company?.companyName || "";
    const now = new Date();

    if (!freelancer.profile) freelancer.profile = {};
    const list = Array.isArray(freelancer.profile.feedbacks)
      ? [...freelancer.profile.feedbacks]
      : [];

    const feedbackEntry = {
      _id: new mongoose.Types.ObjectId(),
      ...(jobTitle ? { jobTitle } : {}),
      clientId: req.user._id,
      clientName,
      companyName,
      comment,
      rating,
      createdAt: now,
      updatedAt: now,
    };

    list.unshift(feedbackEntry);
    freelancer.profile.feedbacks = list;
    freelancer.markModified("profile.feedbacks");
    await freelancer.save();

    await invalidatePattern("cache:/api/users/freelancers*");

    res.json({
      message: "Feedback added to freelancer profile",
      feedback: feedbackEntry,
      feedbacks: sortFeedbacksDesc(freelancer.profile.feedbacks),
    });
  } catch (error) {
    console.error("Add profile feedback error:", error);
    res.status(500).json({ message: "Failed to add feedback" });
  }
});

// @route   PUT /api/users/:userId/feedbacks/:feedbackId
// @desc    Edit a feedback entry on a freelancer's profile
// @access  Private (feedback author or admin)
router.put("/:userId/feedbacks/:feedbackId", auth, async (req, res) => {
  try {
    const { userId, feedbackId } = req.params;
    const comment = typeof req.body.comment === "string" ? req.body.comment.trim() : "";
    if (!comment) {
      return res.status(400).json({ message: "Feedback comment is required" });
    }
    if (comment.length > 2000) {
      return res.status(400).json({ message: "Feedback must be 2000 characters or fewer" });
    }

    const rawRating = req.body.rating;
    let rating = null;
    if (rawRating !== undefined && rawRating !== null && rawRating !== "") {
      const parsed = Number(rawRating);
      if (!Number.isInteger(parsed) || parsed < 1 || parsed > 5) {
        return res.status(400).json({ message: "Rating must be an integer between 1 and 5" });
      }
      rating = parsed;
    }

    const freelancer = await User.findById(userId);
    if (!freelancer) {
      return res.status(404).json({ message: "User not found" });
    }

    const list = Array.isArray(freelancer.profile?.feedbacks)
      ? [...freelancer.profile.feedbacks]
      : [];
    const idx = list.findIndex((item) => String(item._id) === String(feedbackId));
    if (idx === -1) {
      return res.status(404).json({ message: "Feedback entry not found" });
    }

    const existing = list[idx];
    const isAuthor = String(existing.clientId) === String(req.user._id);
    if (!isAuthor && !isAdminUser(req.user)) {
      return res.status(403).json({ message: "Access denied" });
    }

    const updatedEntry = {
      ...(existing.toObject ? existing.toObject() : existing),
      comment,
      rating,
      updatedAt: new Date(),
    };
    list[idx] = updatedEntry;

    freelancer.profile.feedbacks = list;
    freelancer.markModified("profile.feedbacks");
    await freelancer.save();

    await syncApplicationFeedbackById(existing.applicationId, list);
    await invalidatePattern("cache:/api/users/freelancers*");

    res.json({
      message: "Feedback updated successfully",
      feedback: updatedEntry,
      feedbacks: sortFeedbacksDesc(freelancer.profile.feedbacks),
    });
  } catch (error) {
    console.error("Update profile feedback error:", error);
    res.status(500).json({ message: "Failed to update feedback" });
  }
});

// @route   DELETE /api/users/:userId/feedbacks/:feedbackId
// @desc    Delete a feedback entry from a freelancer's profile
// @access  Private (feedback author or admin)
router.delete("/:userId/feedbacks/:feedbackId", auth, async (req, res) => {
  try {
    const { userId, feedbackId } = req.params;

    const freelancer = await User.findById(userId);
    if (!freelancer) {
      return res.status(404).json({ message: "User not found" });
    }

    const list = Array.isArray(freelancer.profile?.feedbacks)
      ? [...freelancer.profile.feedbacks]
      : [];
    const idx = list.findIndex((item) => String(item._id) === String(feedbackId));
    if (idx === -1) {
      return res.status(404).json({ message: "Feedback entry not found" });
    }

    const existing = list[idx];
    const isAuthor = String(existing.clientId) === String(req.user._id);
    if (!isAuthor && !isAdminUser(req.user)) {
      return res.status(403).json({ message: "Access denied" });
    }

    list.splice(idx, 1);
    freelancer.profile.feedbacks = list;
    freelancer.markModified("profile.feedbacks");
    await freelancer.save();

    await syncApplicationFeedbackById(existing.applicationId, list);
    await invalidatePattern("cache:/api/users/freelancers*");

    res.json({
      message: "Feedback deleted successfully",
      deletedId: feedbackId,
      feedbacks: sortFeedbacksDesc(freelancer.profile.feedbacks),
    });
  } catch (error) {
    console.error("Delete profile feedback error:", error);
    res.status(500).json({ message: "Failed to delete feedback" });
  }
});

module.exports = router;
