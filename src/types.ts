// src/types.ts

export interface FreelancerFeedback {
  _id?: string;
  applicationId?: string;
  jobId?: string;
  jobTitle?: string;
  clientId?: string;
  clientName?: string;
  companyName?: string;
  comment: string;
  rating?: number | null;
  createdAt?: string;
  updatedAt?: string;
}

// Standard user object
export interface User {
  _id: string; // MongoDB ID
  email: string;
  roles: string[]; // Array of roles
  currentRole: string; // Current active role
  role: string; // For backward compatibility
  hasCompanyProfile?: boolean; // For client profile completion check
  completedWorks?: number; // Number of achieved/delivered works (for achievement badges)
  profile?: {
    // Basic Information
    firstName?: string;
    lastName?: string;
    dateOfBirth?: string;
    gender?: string;
    country?: string;
    city?: string;
    phone?: string;
    location?: string;
    bio?: string;

    // Skills & Expertise
    category?: string;
    skills?: string[];
    primarySkill?: string;
    experienceLevel?: string;

    // Experience & Portfolio
    yearsOfExperience?: string;
    portfolioUrl?: string;
    certifications?: string[];
    cvUrl?: string;
    cvText?: string;
    workExperience?: string;

    // Availability & Rates
    availability?: string;
    monthlyRate?: string;
    currency?: string;
    preferredJobTypes?: string[];
    workLocation?: string;

    // Social Links
    linkedinUrl?: string;
    githubUrl?: string;
    websiteUrl?: string;

    // Legacy fields for backward compatibility
    linkedin?: string;
    github?: string;
    portfolio?: string;
    website?: string;
    experience?: string;
    education?: string;
    avatar?: string;

    // Profile completion tracking
    isProfileComplete?: boolean;
    profileCompletedAt?: string;
    completedWorks?: number;
    specialBadge?: "green" | "yellow" | "red" | "blue" | "pink" | "black" | null;
    feedbacks?: FreelancerFeedback[];
    averageRating?: number; // Computed average rating from feedbacks
  };
  id?: string; // Optional alias for frontend convenience
}

// Freelancer with status information
export interface FreelancerWithStatus extends User {
  status?: "online" | "offline" | "available" | "busy";
  lastActive?: string;
  isActive?: boolean;
  engagementStatus?: "engaged" | "invited" | "none";
  contactUnlocked?: boolean;
  portfolio?: {
    url: string;
    projects?: PortfolioProject[];
  };
}

// Portfolio project information
export interface PortfolioProject {
  title: string;
  description: string;
  imageUrl?: string;
  link?: string;
  technologies?: string[];
}

// Translated job fields
export interface JobTranslatedFields {
  title?: string;
  description?: string;
  category?: string;
  requirements?: string[];
  benefits?: string[];
}

export interface JobTranslations {
  am?: JobTranslatedFields;
  om?: JobTranslatedFields;
  ti?: JobTranslatedFields;
}

// Job entity
export interface Job {
  _id: string;
  title: string;
  company?: string;
  companyVerified?: boolean;
  description: string;
  budget: string | number;
  duration?: string;
  category: string;
  jobType?: string;
  workLocation?: string;
  experience?: string;
  education?: string;
  gender?: string;
  vacancies?: number;
  skills?: string[];
  requirements?: string[];
  benefits?: string[];
  contactEmail?: string;
  contactPhone?: string;
  companyWebsite?: string;
  deadline?: string;
  visibility?: string;
  jobLink?: string;
  address?: string;
  country?: string;
  city?: string;
  approved?: boolean;
  status?: string;
  applicants?: number;
  views?: number;
  postedBy: string | User;
  isActive?: boolean;
  applicationCount?: number;
  createdAt?: string;
  updatedAt?: string;
  jobSite?: string;
  jobSector?: string;
  compensationType?: string;
  translations?: JobTranslations;
}

// Application entity
export interface Application {
  _id: string;
  job: string | Partial<Job>;
  jobId: string;
  userId: string;
  jobTitle: string;
  company?: string;
  applicant: User;
  applicantEmail: string;
  coverLetter: string;
  cvUrl: string;
  portfolioUrl?: string;
  appliedAt: string;
  createdAt?: string;
  updatedAt?: string;
  status: "pending" | "in_review" | "hired" | "rejected";
  notes?: string;
}

// Email payload
export interface EmailData {
  to: string;
  subject: string;
  body: string;
  isHtml?: boolean;
  message?: string;
}

// Optional JobType entity
export interface JobType {
  id: string;

  title: string;
  description: string;
  category: string;
  budget: number;
  deadline?: string;
  duration?: string;
  createdAt?: { seconds: number };
  userId: string;
  jobType?: string;
  workLocation?: string;
  experience?: string;
  education?: string;
  gender?: string;
  company?: string;
  companyVerified?: boolean;
  vacancies?: number;
  address?: string;
  city?: string;
  country?: string;
  skills?: string[];
  jobLink?: string | null;
  visibility?: string;
  compensationAmount?: string;
  currency?: string;

  website?: string;
  jobId: string;
  jobSite?: string;
  jobSector?: string;
  compensationType?: string;
  translations?: JobTranslations;
}

// Response for checking if user has applied
export type ApplicationResponse = {
  hasApplied: boolean;
};

// Updated to match apiService.uploadCV
export type UploadResponse = {
  fileUrl: string;
};
