const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { generateUniqueSlug } = require("../utils/slugify");

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: false, // Optional for Telegram users,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: false, // Optional for Telegram users
      minlength: 6,
    },
    telegram: {
      id: { type: Number, unique: true, sparse: true },
      username: String,
      firstName: String,
      lastName: String,
      photoUrl: String,
    },
    roles: {
      type: [String],
      enum: ["freelancer", "client", "admin"],
      default: ["freelancer"],
      validate: {
        validator: function (roles) {
          return roles && roles.length > 0;
        },
        message: 'At least one role is required'
      }
    },
    currentRole: {
      type: String,
      enum: ["freelancer", "client", "admin"],
      default: "freelancer",
    },
    profile: {
      // Basic Information
      firstName: String,
      lastName: String,
      email: String,
      dateOfBirth: String,
      gender: String,
      country: String,
      city: String,
      phone: {
        type: String,
        sparse: true,
        trim: true
      },
      location: String,
      bio: String,

      // Skills & Expertise
      category: {
        type: String,
        trim: true
      },
      skills: [String],
      primarySkill: String,
      experienceLevel: String,

      // Experience & Portfolio
      yearsOfExperience: String,
      portfolioUrl: String,
      certifications: [String],
      certificationFiles: [
        {
          title: { type: String, trim: true },
          fileUrl: { type: String, trim: true },
          fileName: { type: String, trim: true },
          fileType: { type: String, trim: true },
        },
      ],
      cvUrl: String,
      cvText: String,
      cvEmbedding: [Number],
      cvTextExtractedAt: Date,

      // Availability & Rates
      availability: String,
      monthlyRate: String,
      currency: String,
      preferredJobTypes: [String],
      workLocation: String,

      // Social Links
      linkedinUrl: String,
      githubUrl: String,
      websiteUrl: String,

      // Legacy fields for backward compatibility
      linkedin: String,
      github: String,
      portfolio: String,
      experience: String,
      education: String,
      educationList: [
        {
          school: { type: String, trim: true },
          degree: { type: String, trim: true },
          field: { type: String, trim: true },
          cgpa: { type: String, trim: true },
          startDate: { type: String, trim: true },
          endDate: { type: String, trim: true },
          current: { type: Boolean, default: false },
          description: { type: String, trim: true },
        },
      ],
      workExperienceList: [
        {
          title: { type: String, trim: true },
          company: { type: String, trim: true },
          startDate: { type: String, trim: true },
          endDate: { type: String, trim: true },
          current: { type: Boolean, default: false },
          description: { type: String, trim: true },
        },
      ],
      avatar: String,

      // Profile completion tracking
      isProfileComplete: { type: Boolean, default: false },
      profileCompletedAt: Date,
      completedWorks: { type: Number, default: 0 },
      specialBadge: { type: String, enum: ["green", "yellow", "red", "blue", "pink", "black", null], default: null },
      feedbacks: {
        type: [
          {
            applicationId: { type: mongoose.Schema.Types.ObjectId, ref: "Application" },
            jobId: { type: mongoose.Schema.Types.ObjectId, ref: "Job" },
            jobTitle: { type: String, trim: true },
            clientId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
            clientName: { type: String, trim: true },
            companyName: { type: String, trim: true },
            comment: { type: String, required: true, trim: true, maxlength: 2000 },
            rating: { type: Number, min: 1, max: 5, default: null },
            createdAt: { type: Date, default: Date.now },
            updatedAt: { type: Date, default: Date.now },
          },
        ],
        default: [],
      },
    },
    profileDraft: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    // Real-time presence support: updated whenever the user's socket disconnects
    lastSeen: {
      type: Date,
      default: null,
    },
    otp: String,
    otpExpires: Date,
    subscription: {
      planId: {
        type: String,
        enum: ["free", "starter", "business", "enterprise", "basic", "premium"],
        default: "free",
      },
      planName: String,
      billingCycle: {
        type: String,
        enum: ["monthly", "yearly"],
        default: "monthly",
      },
      jobCredits: {
        type: Number,
        default: 3,
      },
      price: Number,
      currency: {
        type: String,
        default: "ETB",
      },
      subscribedAt: Date,
      expiresAt: Date, // Calculated as +1 month or +1 year from subscribedAt
      cancelledAt: Date,
      paymentMethod: String,
      paymentReceipt: String,
      transactionId: String,
      paymentChannel: String,
      status: {
        type: String,
        enum: ["active", "cancelled", "expired", "pending_approval"],
        default: "active",
      },
    },
    slug: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },
    seo: {
      metaTitle: String,
      metaDescription: String,
      keywords: [String],
      canonicalUrl: String,
      structuredData: mongoose.Schema.Types.Mixed,
      ogImage: String,
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  // Only hash password if it exists and is a string
  if (!this.password || typeof this.password !== 'string') {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Generate unique slug and default SEO fields before saving
userSchema.pre("save", async function (next) {
  if (
    (this.isModified("profile.firstName") || this.isModified("profile.lastName") || !this.slug) &&
    this.profile && (this.profile.firstName || this.profile.lastName)
  ) {
    try {
      const name = `${this.profile.firstName || ""} ${this.profile.lastName || ""}`.trim();
      console.log("Generating slug for user:", this._id, "name:", name);
      if (name) {
        this.slug = await generateUniqueSlug(this.constructor, name, "slug", this._id);
        console.log("Generated slug:", this.slug);
      }

      // Establish defaults for SEO fields
      if (!this.seo) this.seo = {};
      if (!this.seo.metaTitle) {
        this.seo.metaTitle = `${name || "User"} | Elite Freelancer on HustleX`;
      }
      if (!this.seo.metaDescription) {
        this.seo.metaDescription = this.profile.bio
          ? this.profile.bio.substring(0, 150)
          : `Hire ${name || "a professional freelancer"} on HustleX. Review portfolio, hourly rates, and certifications.`;
      }
      if (!this.seo.canonicalUrl && this.slug) {
        this.seo.canonicalUrl = `https://hustlexet.com/freelancers/${this.slug}`;
      }
    } catch (err) {
      console.error("⚠️  Slug generation failed:", {
        message: err.message,
        stack: err.stack,
        user: this._id
      });
      // Don't fail the save because of slug issues
    }
  }
  next();
});

// Virtual for backward compatibility - returns currentRole as role
userSchema.virtual('role').get(function () {
  return this.currentRole;
}).set(function (value) {
  this.currentRole = value;
  // Ensure the role is in the roles array
  if (!this.roles.includes(value)) {
    this.roles.push(value);
  }
});

// Ensure virtual fields are serialized
userSchema.set('toJSON', { virtuals: true });
userSchema.set('toObject', { virtuals: true });

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  if (!this.password) {
    return false;
  }
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
