import axios from "axios";
import {
  User,
  Job,
  Application,
  EmailData,
  ApplicationResponse,
  FreelancerWithStatus,
} from "../types";
import { getBackendApiUrlSync, getBackendApiUrl } from "../utils/portDetector";

declare const window: any;

class ApiService {
  private baseUrl: string;
  private token: string | null = null;
  private requestQueue: Map<string, Promise<any>> = new Map();
  private lastRequestTime: number = 0;
  private minRequestInterval: number = 200;
  private requestCache: Map<string, { promise: any; timestamp: number }> = new Map();
  private cacheTimeout: number = 30000; // Cache requests for 30 seconds to prevent poll storms
  private portDetectionPromise: Promise<void> | null = null;
  private inflightRequests: Map<string, Promise<any>> = new Map();
  private dataCache: Map<string, { data: any; timestamp: number }> = new Map();

  constructor() {
    // Initialize with sync version (uses cache or default)
    if (window.location.hostname.includes("devtunnels")) {
      this.baseUrl = `https://${window.location.hostname}/api`;
    } else {
      this.baseUrl = getBackendApiUrlSync();
    }

    // Detect port asynchronously and update baseUrl
    this.detectAndUpdatePort();

    this.token = localStorage.getItem("token");
    if (this.token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${this.token}`;
    }

    // Set default timeout for all requests
    axios.defaults.timeout = 30000; // 30 seconds

    axios.interceptors.request.use((config) => {
      const latestToken = localStorage.getItem("token");
      if (latestToken && config.headers) {
        config.headers.Authorization = `Bearer ${latestToken}`;
      }
      const adminCode = localStorage.getItem("adminCode");
      if (adminCode && config.headers) {
        config.headers['x-admin-code'] = adminCode;
      }
      return config;
    }, (error) => {
      return Promise.reject(error);
    });

    // Auto-clear token on 401 to avoid stuck sessions
    axios.interceptors.response.use(
      (res) => res,
      async (error) => {
        if (error?.response?.status === 401) {
          this.clearToken();
        }

        // Retry idempotent GET requests once on transient 503 (e.g. backend/DB reconnecting)
        const config = error?.config;
        if (
          error?.response?.status === 503 &&
          config &&
          String(config.method || "").toLowerCase() === "get" &&
          !config._retried503
        ) {
          config._retried503 = true;
          await new Promise((resolve) => setTimeout(resolve, 1000));
          return axios(config);
        }

        // Handle 429 (Too Many Requests) with bounded backoff
        if (error?.response?.status === 429) {
          const retryAfter = error.response.headers['retry-after'] || 1;
          const delay = Math.min(parseInt(retryAfter) * 1000, 3000); // Cap retry wait so UI doesn't freeze

          console.warn(`Rate limited. Retrying after ${delay}ms...`);
          await new Promise(resolve => setTimeout(resolve, delay));

          // Retry the original request
          const config = error.config;
          if (config && !config._retry) {
            config._retry = true;
            return axios(config);
          }
        }

        return Promise.reject(error);
      }
    );
  }

  /**
   * Detect backend port and update baseUrl
   */
  private async detectAndUpdatePort(): Promise<void> {
    if (this.portDetectionPromise) {
      return this.portDetectionPromise;
    }

    this.portDetectionPromise = (async () => {
      try {
        if (!window.location.hostname.includes("devtunnels")) {
          const detectedUrl = await getBackendApiUrl();
          this.baseUrl = detectedUrl;
          console.log(`✅ Detected backend API URL: ${detectedUrl}`);
        }
      } catch (error) {
        console.warn("Failed to detect backend port, using default:", error);
      }
    })();

    return this.portDetectionPromise;
  }

  private async withPortRetry<T>(fn: (baseUrl: string) => Promise<T>): Promise<T> {
    try {
      return await fn(this.baseUrl);
    } catch (error: any) {
      const isNetwork = !error?.response;
      if (isNetwork) {
        await this.detectAndUpdatePort();
        return await fn(this.baseUrl);
      }
      throw error;
    }
  }

  async login(email: string, password: string): Promise<{ token: string }> {
    return this.withPortRetry(async (base) => {
      const response = await axios.post(`${base}/auth/login`, {
        email,
        password,
      });
      const data = response.data as { token: string };
      if (data.token) this.setToken(data.token);
      return data;
    });
  }

  async setPassword(email: string, password: string): Promise<void> {
    return this.withPortRetry(async (base) => {
      await axios.post(`${base}/auth/set-password`, {
        email,
        password,
      });
    });
  }

  async telegramLogin(telegramData: any): Promise<
    | { token: string; user: any }
    | { loginRequestId: string; status: string }
    | { needsRegistration: true; telegramUser?: any }
  > {
    return this.withPortRetry(async (base) => {
      const payload = typeof telegramData?.initData === 'string'
        ? { initData: telegramData.initData }
        : { telegramData };
      const response = await axios.post(`${base}/auth/telegram-login`, payload);
      const result = response.data as {
        token?: string;
        user?: any;
        loginRequestId?: string;
        status?: string;
        needsRegistration?: boolean;
        telegramUser?: any;
      };
      if (result.token) this.setToken(result.token);
      if (result.needsRegistration) {
        return { needsRegistration: true, telegramUser: result.telegramUser };
      }
      return result as { token: string; user: any } | { loginRequestId: string; status: string };
    });
  }

  async telegramLoginStatus(requestId: string): Promise<{ status: string; token?: string; user?: any; message?: string }> {
    return this.withPortRetry(async (base) => {
      const response = await axios.get(`${base}/auth/telegram-login-status/${requestId}`);
      const data = response.data as { status: string; token?: string; user?: any; message?: string };
      if (data.token) this.setToken(data.token);
      return data;
    });
  }

  async getTelegramConfig(): Promise<{ botUsername: string | null; configured: boolean }> {
    return this.withPortRetry(async (base) => {
      const response = await axios.get(`${base}/auth/telegram-config`);
      return response.data as { botUsername: string | null; configured: boolean };
    });
  }

  async register(userData: {
    email: string;
    password?: string;
    role?: "freelancer" | "client";
    firstName?: string;
    lastName?: string;
    dateOfBirth?: string;
    gender?: string;
    country?: string;
    city?: string;
    telegram?: {
      id: number;
      username?: string;
      firstName?: string;
      lastName?: string;
      photoUrl?: string;
    };
  }): Promise<{ token: string }> {
    return this.withPortRetry(async (base) => {
      const response = await axios.post(
        `${base}/auth/register`,
        userData
      );
      const data = response.data as { token: string };
      if (data.token) this.setToken(data.token);
      return data;
    });
  }

  clearUserCache(): void {
    this.requestCache.delete("getCurrentUser");
  }

  async getCurrentUser(): Promise<User> {
    const cacheKey = 'getCurrentUser';
    const now = Date.now();

    const cached = this.requestCache.get(cacheKey);
    if (cached && (now - cached.timestamp) < this.cacheTimeout) {
      return cached.promise;
    }

    const inflight = this.inflightRequests.get(cacheKey);
    if (inflight) return inflight;

    const promise = (axios.get(`${this.baseUrl}/auth/me`).then(response => {
      return (response.data as { user: User }).user;
    })) as unknown as Promise<User>;

    this.inflightRequests.set(cacheKey, promise);
    this.requestCache.set(cacheKey, { promise, timestamp: now });

    promise.finally(() => {
      this.inflightRequests.delete(cacheKey);
    });

    setTimeout(() => {
      this.requestCache.delete(cacheKey);
    }, this.cacheTimeout);

    return promise;
  }

  async switchRole(role: "freelancer" | "client"): Promise<User> {
    const response = await axios.post(`${this.baseUrl}/auth/switch-role`, { role });
    this.clearUserCache();
    return (response.data as { user: User }).user;
  }

  async addRole(role: "freelancer" | "client"): Promise<User> {
    const response = await axios.post(`${this.baseUrl}/auth/add-role`, { role });
    this.clearUserCache();
    return (response.data as { user: User }).user;
  }

  async selectRole(role: "freelancer" | "client" | "admin"): Promise<{ user: User }> {
    const response = await axios.post(`${this.baseUrl}/auth/select-role`, { role });
    this.clearUserCache();
    return response.data as { user: User };
  }

  async savePhone(phone: string): Promise<{ message: string; user: User }> {
    const response = await axios.post(`${this.baseUrl}/auth/save-phone`, { phone });
    this.clearUserCache();
    return response.data as { message: string; user: User };
  }

  async checkUserByPhone(phone: string): Promise<{ user: User }> {
    const response = await axios.get(`${this.baseUrl}/auth/check-user-by-phone`, { params: { phone } });
    return response.data as { user: User };
  }

  async updateMyProfile(profile: {
    firstName?: string;
    lastName?: string;
    phone?: string;
    location?: string;
    linkedin?: string;
    github?: string;
    portfolio?: string;
    skills?: string[];
    experience?: string;
    education?: string;
    bio?: string;
    avatar?: string;
  }): Promise<User> {
    const response = await axios.put(`${this.baseUrl}/auth/profile`, { profile });
    return (response.data as { user: User }).user;
  }

  async saveFreelancerProfile(profileData: {
    firstName: string;
    lastName: string;
    email?: string;
    phone?: string;
    location?: string;
    bio?: string;
    skills?: string[];
    primarySkill?: string;
    experienceLevel?: string;
    yearsOfExperience?: string;
    portfolioUrl?: string;
    certifications?: string[];
    certificationFiles?: Array<{
      title: string;
      fileUrl: string;
      fileName?: string;
      fileType?: string;
    }>;
    availability?: string;
    monthlyRate?: string;
    currency?: string;
    preferredJobTypes?: string[];
    workLocation?: string;
    linkedinUrl?: string;
    githubUrl?: string;
    websiteUrl?: string;
    cvUrl?: string;
    avatar?: string;
  }): Promise<{ message: string; user: User }> {
    if (this.token) {
      const response = await axios.post(`${this.baseUrl}/auth/profile/freelancer`, profileData);
      return response.data as { message: string; user: User };
    }
    const response = await axios.post(`${this.baseUrl}/auth/freelancer-profile`, { profile: profileData });
    return response.data as { message: string; user: User };
  }

  /** Fetch the authenticated user's freelancer profile */
  async getFreelancerProfile(): Promise<any> {
    if (!this.token) return null;
    const response = await axios.get(`${this.baseUrl}/auth/profile/freelancer`);
    return (response.data as { profile: any }).profile;
  }

  async saveFreelancerProfileDraft(draftData: any): Promise<void> {
    await axios.put(`${this.baseUrl}/auth/profile-draft`, { draft: draftData });
  }

  async getFreelancerProfileDraft(): Promise<any> {
    const response = await axios.get(`${this.baseUrl}/auth/profile-draft`);
    return (response.data as { draft: any }).draft;
  }

  logout(): void {
    this.clearUserCache();
    this.clearToken();
  }

  isAuthenticated(): boolean {
    return !!(this.token || localStorage.getItem("token"));
  }

  setToken(token: string) {
    if (this.token !== token) {
      this.dataCache.clear();
      this.inflightRequests.clear();
    }
    this.token = token;
    localStorage.setItem("token", token);
    axios.defaults.headers.common["Authorization"] = `Bearer ${this.token}`;
  }

  clearToken() {
    this.token = null;
    this.dataCache.clear();
    this.inflightRequests.clear();
    localStorage.removeItem("token");
    delete axios.defaults.headers.common["Authorization"];
  }

  async refreshToken(): Promise<{ token: string }> {
    const response = await axios.post(`${this.baseUrl}/auth/refresh`);
    const data = response.data as { token: string };
    if (data.token) this.setToken(data.token);
    return data;
  }

  async getJobs(params?: {
    page?: number;
    limit?: number;
    category?: string;
    search?: string;
    jobType?: string;
    workLocation?: string;
    sortBy?: string;
  }): Promise<{
    jobs: Job[];
    pagination: { current: number; pages: number; total: number };
  }> {
    // Jobs endpoint is public, don't require authentication
    const response = await axios.get(`${this.baseUrl}/jobs`, {
      params,
      headers: this.token ? { Authorization: `Bearer ${this.token}` } : {}
    });
    return response.data as {
      jobs: Job[];
      pagination: { current: number; pages: number; total: number };
    };
  }

  async getRecommendations(limit?: number, refresh?: boolean): Promise<{
    recommendations: Array<{
      job: Job;
      score: number;
      matchScore?: number;
      semanticSimilarity: number;
      skillSimilarity: number;
      matchedSkills: string[];
      missingSkills?: string[];
    }>;
    total: number;
    profileVectorized?: boolean;
    hasCv?: boolean;
  }> {
    const response = await axios.get(`${this.baseUrl}/recommendations/jobs`, {
      params: {
        ...(limit ? { limit } : {}),
        ...(refresh ? { refresh: "true" } : {})
      },
      headers: this.token ? { Authorization: `Bearer ${this.token}` } : {}
    });
    return response.data as {
      recommendations: Array<{
        job: Job;
        score: number;
        matchScore?: number;
        semanticSimilarity: number;
        skillSimilarity: number;
        matchedSkills: string[];
        missingSkills?: string[];
      }>;
      total: number;
      profileVectorized?: boolean;
      hasCv?: boolean;
    };
  }

  async getJobMatch(jobId: string): Promise<{
    jobId: string;
    matchScore: number;
    semanticSimilarity: number;
    skillSimilarity: number;
    matchedSkills: string[];
    missingSkills: string[];
    recommendation: string;
    hasCV: boolean;
    hasSkills: boolean;
    skillsCount: number;
  }> {
    const response = await axios.get<{
      jobId: string;
      matchScore: number;
      semanticSimilarity: number;
      skillSimilarity: number;
      matchedSkills: string[];
      missingSkills: string[];
      recommendation: string;
      hasCV: boolean;
      hasSkills: boolean;
      skillsCount: number;
    }>(
      `${this.baseUrl}/recommendations/match/${jobId}`,
      { headers: this.token ? { Authorization: `Bearer ${this.token}` } : {} }
    );
    return response.data;
  }

  async getRecommendationProfileStrength(): Promise<{
    hasCV: boolean;
    hasSkills: boolean;
    hasEmbedding: boolean;
    readyForRecommendations: boolean;
    message: string;
    strengthScore?: number;
    skillsCount?: number;
  }> {
    const response = await axios.get(
      `${this.baseUrl}/recommendations/profile-strength`,
      { headers: this.token ? { Authorization: `Bearer ${this.token}` } : {} }
    );
    return response.data as {
      hasCV: boolean;
      hasSkills: boolean;
      hasEmbedding: boolean;
      readyForRecommendations: boolean;
      message: string;
      strengthScore?: number;
      skillsCount?: number;
    };
  }

  async getJob(jobId: string): Promise<Job> {
    const cacheKey = `getJob_${jobId}`;
    const now = Date.now();

    const cached = this.requestCache.get(cacheKey);
    if (cached && (now - cached.timestamp) < this.cacheTimeout) {
      return cached.promise;
    }

    const inflight = this.inflightRequests.get(cacheKey);
    if (inflight) return inflight;

    const promise = (axios.get(`${this.baseUrl}/jobs/${jobId}`, {
      headers: this.token ? { Authorization: `Bearer ${this.token}` } : {}
    }).then(response => response.data as Job)) as unknown as Promise<Job>;

    this.inflightRequests.set(cacheKey, promise);
    this.requestCache.set(cacheKey, { promise, timestamp: now });

    promise.finally(() => {
      this.inflightRequests.delete(cacheKey);
    });

    setTimeout(() => {
      this.requestCache.delete(cacheKey);
    }, this.cacheTimeout);

    return promise;
  }

  async getMyJobs(): Promise<Job[]> {
    const response = await axios.get(`${this.baseUrl}/jobs/user/my-jobs`);
    return response.data as Job[];
  }

  async getJobPostingStatus() {
    try {
      const response = await axios.get(`${this.baseUrl}/jobs/posting-status`);
      return response.data;
    } catch (error: any) {
      console.error("Get job posting status error:", error);
      throw error;
    }
  }

  async createJob(jobData: {
    title: string;
    description: string;
    company?: string;
    budget: string;
    category: string;
    jobType: string;
    workLocation: string;
    deadline?: string;
    experience?: string;
    education?: string | null;
    gender?: string;
    vacancies?: number;
    skills?: string[];
    requirements?: string[];
    benefits?: string[];
    contactEmail?: string;
    contactPhone?: string;
    companyWebsite?: string;
    visibility?: string;
    jobLink?: string | null;
    address?: string | null;
    country?: string;
    city?: string | null;
    status?: string;
    applicants?: number;
    views?: number;
    jobId: string;
    coverLetter?: string;
    cvUrl?: string;
    postedBy: string;
    isActive?: boolean;
    applicationCount?: number;
  }): Promise<{ message: string; job: Job }> {
    const token = localStorage.getItem("token") || this.token;
    const response = await axios.post(`${this.baseUrl}/jobs`, jobData, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    return response.data as { message: string; job: Job };
  }

  // Admin moderation
  async getPendingJobs(): Promise<{ jobs: Job[] }> {
    const response = await axios.get(`${this.baseUrl}/jobs/pending/list`);
    return response.data as { jobs: Job[] };
  }

  async approveJob(jobId: string): Promise<{ message: string; job: Job }> {
    const response = await axios.put(`${this.baseUrl}/jobs/${jobId}/approve`);
    return response.data as { message: string; job: Job };
  }

  async declineJob(jobId: string, reason?: string): Promise<{ message: string; job: Job }> {
    const response = await axios.put(`${this.baseUrl}/jobs/${jobId}/decline`, { reason });
    return response.data as { message: string; job: Job };
  }

  async updateJob(jobId: string, jobData: any): Promise<{ job: Job }> {
    const response = await axios.put(`${this.baseUrl}/jobs/${jobId}`, jobData);
    return response.data as { job: Job };
  }

  async deleteJob(jobId: string): Promise<void> {
    await axios.delete(`${this.baseUrl}/jobs/${jobId}`);
  }

  async clearAllJobs(): Promise<{ message: string; deletedCount: number }> {
    const response = await axios.delete(`${this.baseUrl}/jobs/user/clear-all`);
    return response.data as { message: string; deletedCount: number };
  }

  async getJobApplications(jobId: string): Promise<Application[]> {
    const response = await axios.get(
      `${this.baseUrl}/applications/job/${jobId}`
    );
    return response.data as Application[];
  }

  peekMyJobsApplications(): Application[] | null {
    const entry = this.dataCache.get("myJobsApplications");
    if (!entry) return null;
    if (Date.now() - entry.timestamp > 5 * 60 * 1000) return null;
    return entry.data as Application[];
  }

  peekMyApplications(): Application[] | null {
    const entry = this.dataCache.get("myApplications");
    if (!entry) return null;
    if (Date.now() - entry.timestamp > 5 * 60 * 1000) return null;
    return entry.data as Application[];
  }

  peekMyJobInvitations(): any[] | null {
    const entry = this.dataCache.get("myJobInvitations");
    if (!entry) return null;
    if (Date.now() - entry.timestamp > 5 * 60 * 1000) return null;
    return entry.data as any[];
  }

  invalidateApplicationsCache(): void {
    this.dataCache.delete("myJobsApplications");
    this.dataCache.delete("myApplications");
    this.dataCache.delete("myJobInvitations");
  }

  async getMyJobsApplications(forceRefresh = false): Promise<Application[]> {
    const cacheKey = "myJobsApplications";
    if (!forceRefresh) {
      const cached = this.dataCache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < 15000) {
        return cached.data as Application[];
      }
    }

    const existing = this.inflightRequests.get(cacheKey);
    if (existing) return existing;

    const req = this.withPortRetry(async (base) => {
      const response = await axios.get(
        `${base}/applications/my-jobs-applications`
      );
      const data = response.data as Application[];
      this.dataCache.set(cacheKey, { data, timestamp: Date.now() });
      return data;
    }).finally(() => {
      this.inflightRequests.delete(cacheKey);
    });

    this.inflightRequests.set(cacheKey, req);
    return req;
  }

  async getMyApplications(forceRefresh = false): Promise<Application[]> {
    const cacheKey = "myApplications";
    if (!forceRefresh) {
      const cached = this.dataCache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < 15000) {
        return cached.data as Application[];
      }
    }

    const existing = this.inflightRequests.get(cacheKey);
    if (existing) return existing;

    const req = this.withPortRetry(async (base) => {
      const response = await axios.get(`${base}/applications/my-applications`);
      const data = response.data as Application[];
      this.dataCache.set(cacheKey, { data, timestamp: Date.now() });
      return data;
    }).finally(() => {
      this.inflightRequests.delete(cacheKey);
    });

    this.inflightRequests.set(cacheKey, req);
    return req;
  }

  async submitApplication(data: {
    jobId: string;
    coverLetter?: string;
    cvUrl?: string;
    portfolioUrl?: string;
  }): Promise<Application> {
    // Application submission no longer requires authentication
    const token = localStorage.getItem("token") || this.token;
    const response = await axios.post(`${this.baseUrl}/applications`, data, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    const payload = response.data as {
      message: string;
      application: Application;
    };
    this.invalidateApplicationsCache();
    return payload.application;
  }

  async updateApplicationStatus(
    applicationId: string,
    status: Application["status"],
    notes?: string
  ): Promise<void> {
    await axios.put(`${this.baseUrl}/applications/${applicationId}/status`, {
      status,
      notes,
    });
    this.invalidateApplicationsCache();
  }

  async checkApplication(jobId: string): Promise<ApplicationResponse> {
    if (!this.token) {
      return { hasApplied: false };
    }
    const cacheKey = `checkApplication_${jobId}`;
    const now = Date.now();

    const cached = this.requestCache.get(cacheKey);
    if (cached && (now - cached.timestamp) < this.cacheTimeout) {
      return cached.promise;
    }

    const inflight = this.inflightRequests.get(cacheKey);
    if (inflight) return inflight;

    const promise = (axios.get(`${this.baseUrl}/applications/check/${jobId}`)
      .then(response => {
        const data = response.data as {
          hasApplied: boolean;
          application: Application | null;
        };
        return { hasApplied: !!data.hasApplied };
      })) as unknown as Promise<{ hasApplied: boolean }>;

    this.inflightRequests.set(cacheKey, promise);
    this.requestCache.set(cacheKey, { promise, timestamp: now });

    promise.finally(() => {
      this.inflightRequests.delete(cacheKey);
    });

    setTimeout(() => {
      this.requestCache.delete(cacheKey);
    }, this.cacheTimeout);

    return promise;
  }

  async sendNotificationEmail(data: EmailData): Promise<void> {
    await axios.post(`${this.baseUrl}/notifications/email`, data);
  }

  async uploadCV(file: File): Promise<{ fileUrl: string }> {
    const formData = new FormData();
    formData.append("cv", file);
    const response = await this.withPortRetry(async (base) =>
      axios.post(`${base}/upload/cv`, formData)
    );
    return response.data as { fileUrl: string };
  }

  async uploadAvatar(file: File): Promise<{ fileUrl: string }> {
    const formData = new FormData();
    formData.append("avatar", file);
    const response = await this.withPortRetry(async (base) =>
      axios.post(`${base}/upload/avatar`, formData)
    );
    return response.data as { fileUrl: string };
  }

  getBackendOrigin(): string {
    const cleaned = this.baseUrl.replace(/\/api\/?$/, "");
    if (/^https?:\/\//i.test(cleaned)) {
      return cleaned;
    }
    return typeof window !== "undefined" ? window.location.origin : "";
  }

  getFileUrl(filePath: string): string {
    if (!filePath) return "";

    // Normalize Windows backslashes
    const normalized = filePath.replace(/\\/g, "/").trim();

    // Immediately return data URIs and blob URIs as-is
    if (normalized.startsWith("data:") || normalized.startsWith("blob:")) {
      return normalized;
    }

    // If it's already an absolute URL
    if (/^https?:\/\//i.test(normalized)) {
      try {
        const parsed = new URL(normalized);
        // Only rewrite localhost/127.0.0.1 URLs (dev artifacts stored with wrong origin)
        const isLocalhost =
          parsed.hostname === "localhost" ||
          parsed.hostname === "127.0.0.1";
        const isSameFrontendHost =
          typeof window !== "undefined" &&
          parsed.hostname === window.location.hostname;
        if ((isLocalhost || isSameFrontendHost) && parsed.pathname.startsWith("/uploads/")) {
          const backendOrigin = this.baseUrl.replace(/\/api\/?$/, "");
          if (backendOrigin && /^https?:\/\//i.test(backendOrigin)) {
            return `${backendOrigin}${parsed.pathname}`;
          }
          if (typeof window !== "undefined") {
            return `${window.location.origin}${parsed.pathname}`;
          }
        }
      } catch {
        // fall through
      }
      // All other absolute URLs (Railway, S3, CDN, etc.) returned as-is
      return normalized;
    }

    // Relative path:
    // - Use backend origin (strips trailing /api) when available so /uploads/*
    //   loads directly from the API server even if the dev proxy drops a request
    // - In production, falls back cleanly to window.location.origin
    const backendOrigin = this.baseUrl.replace(/\/api\/?$/, "");
    const origin =
      backendOrigin && /^https?:\/\//i.test(backendOrigin)
        ? backendOrigin
        : typeof window !== "undefined"
          ? window.location.origin
          : "";
    const urlPath = normalized.startsWith("/") ? normalized : `/${normalized}`;
    return origin ? `${origin}${urlPath}` : urlPath;
  }

  // ✅ Updated sendPasswordResetOTP to send OTP via email
  async sendPasswordResetOTP(email: string): Promise<void> {
    try {
      // Generate a 6-digit OTP
      const otp = Math.floor(100000 + Math.random() * 900000).toString();

      // Store OTP temporarily in localStorage (optional)
      localStorage.setItem(`otp-${email}`, otp);

      // Send OTP to backend to email the user
      await axios.post(`${this.baseUrl}/auth/send-otp`, { email, otp });
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message
          ? error.response.data.message
          : "Failed to send OTP"
      );
    }
  }

  async verifyPasswordResetOTP(email: string, otp: string): Promise<void> {
    try {
      await axios.post(`${this.baseUrl}/auth/verify-otp`, { email, otp });
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message
          ? error.response.data.message
          : "Invalid OTP"
      );
    }
  }

  async resetPassword(
    email: string,
    otp: string,
    newPassword: string
  ): Promise<void> {
    try {
      await axios.post(`${this.baseUrl}/auth/reset-password`, {
        email,
        otp,
        newPassword,
      });
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message
          ? error.response.data.message
          : "Failed to reset password"
      );
    }
  }

  // Company Profile Methods
  async getCompanyProfile(): Promise<any> {
    const response = await axios.get(`${this.baseUrl}/companies/profile`);
    return response.data;
  }

  async updateCompanyProfile(profileData: any): Promise<any> {
    const response = await axios.post(`${this.baseUrl}/companies/profile`, profileData);
    return response.data;
  }

  async submitVerificationRequest(data: { representative: string }): Promise<any> {
    const response = await axios.post(`${this.baseUrl}/companies/verify`, data);
    return response.data;
  }

  async uploadLogo(file: File): Promise<{ fileUrl: string }> {
    const formData = new FormData();
    formData.append("logo", file);
    const response = await this.withPortRetry(async (base) =>
      axios.post(`${base}/upload/logo`, formData)
    );
    return response.data as { fileUrl: string };
  }

  async uploadTradeLicense(file: File): Promise<{ fileUrl: string }> {
    const formData = new FormData();
    formData.append("tradeLicense", file);
    const response = await this.withPortRetry(async (base) =>
      axios.post(`${base}/upload/trade-license`, formData)
    );
    return response.data as { fileUrl: string };
  }

  async uploadCertification(file: File): Promise<{ fileUrl: string; filename?: string; mimetype?: string }> {
    const formData = new FormData();
    formData.append("certification", file);
    const response = await this.withPortRetry(async (base) =>
      axios.post(`${base}/upload/certification`, formData)
    );
    return response.data as { fileUrl: string; filename?: string; mimetype?: string };
  }

  async uploadPortfolio(file: File): Promise<{ fileUrl: string }> {
    const formData = new FormData();
    formData.append("portfolio", file);
    const response = await this.withPortRetry(async (base) =>
      axios.post(`${base}/upload/portfolio`, formData)
    );
    return response.data as { fileUrl: string };
  }

  async uploadBlogImage(file: File): Promise<{ fileUrl: string }> {
    const formData = new FormData();
    formData.append("blogImage", file);
    const response = await this.withPortRetry(async (base) =>
      axios.post(`${base}/upload/blog-image`, formData)
    );
    return response.data as { fileUrl: string };
  }

  async addJobAlternative(data: { title: string; category: string; skills: string[] }): Promise<any> {
    const response = await axios.post(`${this.baseUrl}/companies/job-alternatives`, data);
    return response.data;
  }

  async updateJobAlternative(id: string, data: any): Promise<any> {
    const response = await axios.put(`${this.baseUrl}/companies/job-alternatives/${id}`, data);
    return response.data;
  }

  async deleteJobAlternative(id: string): Promise<any> {
    const response = await axios.delete(`${this.baseUrl}/companies/job-alternatives/${id}`);
    return response.data;
  }

  // Blog Methods
  async getBlogs(params?: {
    page?: number;
    limit?: number;
    category?: string;
    search?: string;
  }): Promise<{
    blogs: any[];
    pagination: { currentPage: number; totalPages: number; totalBlogs: number; hasNext: boolean; hasPrev: boolean };
  }> {
    // Blogs GET endpoint is public, don't require authentication
    const response = await axios.get(`${this.baseUrl}/blogs`, {
      params,
      headers: this.token ? { Authorization: `Bearer ${this.token}` } : {}
    });
    return response.data as {
      blogs: any[];
      pagination: { currentPage: number; totalPages: number; totalBlogs: number; hasNext: boolean; hasPrev: boolean };
    };
  }

  async getBlog(blogId: string): Promise<any> {
    // Blog details GET endpoint is public, don't require authentication
    const response = await axios.get(`${this.baseUrl}/blogs/${blogId}`, {
      headers: this.token ? { Authorization: `Bearer ${this.token}` } : {}
    });
    return response.data;
  }

  async createBlog(blogData: {
    title: string;
    content: string;
    category: string;
    readTime: string;
    imageUrl?: string;
  }): Promise<any> {
    const response = await axios.post(`${this.baseUrl}/blogs`, blogData);
    return response.data;
  }

  async updateBlog(blogId: string, blogData: {
    title?: string;
    content?: string;
    category?: string;
    readTime?: string;
    imageUrl?: string;
  }): Promise<any> {
    const response = await axios.put(`${this.baseUrl}/blogs/${blogId}`, blogData);
    return response.data;
  }

  async deleteBlog(blogId: string): Promise<void> {
    await axios.delete(`${this.baseUrl}/blogs/${blogId}`);
  }

  async likeBlog(blogId: string): Promise<{ likes: number }> {
    const response = await axios.post(`${this.baseUrl}/blogs/${blogId}/like`);
    return response.data as { likes: number };
  }

  async unlikeBlog(blogId: string): Promise<{ likes: number }> {
    const response = await axios.post(`${this.baseUrl}/blogs/${blogId}/unlike`);
    return response.data as { likes: number };
  }

  async getBlogCategories(): Promise<string[]> {
    const response = await axios.get(`${this.baseUrl}/blogs/meta/categories`);
    return response.data as string[];
  }

  async getBlogStats(): Promise<{
    totalBlogs: number;
    categories: Record<string, number>;
    totalViews: number;
    totalLikes: number;
  }> {
    const response = await axios.get(`${this.baseUrl}/blogs/meta/stats`);
    return response.data as {
      totalBlogs: number;
      categories: Record<string, number>;
      totalViews: number;
      totalLikes: number;
    };
  }

  // Messaging Methods have been removed

  // Get freelancers with created profiles
  async getFreelancers(): Promise<Array<{
    _id: string;
    email: string;
    profile?: any;
    roles: string[];
    currentRole: string;
    createdAt: string;
  }>> {
    const token = localStorage.getItem("token") || this.token;
    if (!token) {
      throw new Error("Authentication required");
    }
    const response = await axios.get(`${this.baseUrl}/users/freelancers`, {
      params: { page: 1, limit: 100 },
    });
    const data = response.data as any;
    return (data.freelancers || []) as Array<{
      _id: string;
      email: string;
      profile?: any;
      roles: string[];
      currentRole: string;
      createdAt: string;
    }>;
  }

  // Get clients with created profiles
  async getClients(): Promise<Array<{
    _id: string;
    email: string;
    profile?: any;
    roles: string[];
    currentRole: string;
    createdAt: string;
    avatar?: string;
    companyProfile?: {
      companyName: string;
      logo: string;
      description: string;
      industry: string;
    };
  }>> {
    const token = localStorage.getItem("token") || this.token;
    if (!token) {
      throw new Error("Authentication required");
    }
    const response = await axios.get(`${this.baseUrl}/users/clients`);
    const data = response.data as any;
    return (data.clients || []) as Array<{
      _id: string;
      email: string;
      profile?: any;
      roles: string[];
      currentRole: string;
      createdAt: string;
      avatar?: string;
      companyProfile?: {
        companyName: string;
        logo: string;
        description: string;
        industry: string;
      };
    }>;
  }

  // Get a specific user's profile by ID
  async getUserProfile(userId: string): Promise<{
    _id: string;
    email: string;
    profile?: any;
    roles: string[];
    currentRole: string;
    createdAt: string;
    companyProfile?: any;
  }> {
    if (!this.token) {
      throw new Error("Authentication required");
    }
    const response = await axios.get(`${this.baseUrl}/users/${userId}`);
    const data = response.data as any;
    return data.user as {
      _id: string;
      email: string;
      profile?: any;
      roles: string[];
      currentRole: string;
      createdAt: string;
      companyProfile?: any;
    };
  }

  /** Paginated freelancer directory (fetches first page of 100, then remaining pages in parallel). */
  async getFreelancersWithStatus(options?: {
    search?: string;
    maxPages?: number;
  }): Promise<FreelancerWithStatus[]> {
    const maxPages = options?.maxPages ?? 5;
    const search = options?.search?.trim();
    const inflightKey = `freelancers:${maxPages}:${search || ""}`;

    const existing = this.inflightRequests.get(inflightKey);
    if (existing) {
      return existing;
    }

    const promise = (async () => {
      try {
        const firstResp = await axios.get(`${this.baseUrl}/users/freelancers`, {
          params: { page: 1, limit: 100, ...(search ? { search } : {}) },
        });
        const firstData = firstResp.data as {
          freelancers?: FreelancerWithStatus[];
          pagination?: { hasNext?: boolean; totalPages?: number; pages?: number };
        };
        const all: FreelancerWithStatus[] = [...(firstData.freelancers || [])];
        const totalPages = Math.min(
          maxPages,
          firstData.pagination?.totalPages ?? firstData.pagination?.pages ?? (firstData.pagination?.hasNext ? 2 : 1)
        );

        if (totalPages > 1) {
          const restResponses = await Promise.all(
            Array.from({ length: totalPages - 1 }, (_, i) =>
              axios.get(`${this.baseUrl}/users/freelancers`, {
                params: { page: i + 2, limit: 100, ...(search ? { search } : {}) },
              })
            )
          );
          for (const resp of restResponses) {
            const data = resp.data as { freelancers?: FreelancerWithStatus[] };
            if (data.freelancers?.length) {
              all.push(...data.freelancers);
            }
          }
        }

        return all.map((freelancer) => ({
          ...freelancer,
          status: (freelancer as FreelancerWithStatus).status || ("offline" as const),
          lastActive: (freelancer as FreelancerWithStatus).lastActive,
          portfolio: freelancer.profile?.portfolioUrl
            ? { url: freelancer.profile.portfolioUrl }
            : undefined,
        }));
      } catch (error: unknown) {
        console.error("Error fetching freelancers with status:", error);
        throw error;
      } finally {
        this.inflightRequests.delete(inflightKey);
      }
    })();

    this.inflightRequests.set(inflightKey, promise);
    return promise;
  }

  // Get freelancer portfolio details
  async getFreelancerPortfolio(freelancerId: string): Promise<{
    url: string;
    projects?: any[];
  }> {
    try {
      const response = await axios.get(`${this.baseUrl}/users/freelancers/${freelancerId}`);
      const data = response.data as any;
      const freelancer = data.freelancer as any;

      return {
        url: freelancer.profile?.portfolioUrl || freelancer.profile?.portfolio || "",
        projects: [],
      };
    } catch (error: any) {
      console.error("Error fetching freelancer portfolio:", error);
      throw error;
    }
  }

  // Get all conversations for current user from backend
  async getConversations(): Promise<any[]> {
    try {
      const response = await axios.get(`${this.baseUrl}/messages/conversations`);
      const data = response.data as { conversations?: any[] };
      return data?.conversations || [];
    } catch (error: any) {
      console.warn("Error fetching conversations:", error);
      return [];
    }
  }

  // Get conversation messages (paginated; fetches latest page by default for fast load)
  async getConversationMessages(
    conversationId: string,
    maxPages = 1
  ): Promise<any[]> {
    try {
      const messages: any[] = [];
      let page = 1;
      let hasNext = true;

      while (hasNext && page <= maxPages) {
        const response = await axios.get(
          `${this.baseUrl}/messages/conversation/${conversationId}`,
          { params: { page, limit: 100 } }
        );
        const data = response.data as { messages?: any[]; pagination?: { hasNext?: boolean } };
        if (Array.isArray(data)) {
          return data as any[];
        }
        messages.push(...(data.messages || []));
        hasNext = Boolean(data.pagination?.hasNext);
        page += 1;
        if (!data.messages?.length) break;
      }

      return messages;
    } catch (error: unknown) {
      console.error("Error fetching conversation messages:", error);
      throw error;
    }
  }

  // Edit a message
  async editMessage(messageId: string, message: string): Promise<any> {
    const token = localStorage.getItem("token") || this.token;
    if (!token) {
      throw new Error("Authentication required");
    }
    try {
      const response = await axios.put(`${this.baseUrl}/messages/${messageId}`, { message });
      return response.data;
    } catch (error: any) {
      console.error("Error editing message:", error);
      throw error;
    }
  }

  // Delete a single message
  async deleteMessage(messageId: string, forEveryone = false): Promise<any> {
    const token = localStorage.getItem("token") || this.token;
    if (!token) {
      throw new Error("Authentication required");
    }
    try {
      const response = await axios.delete(
        `${this.baseUrl}/messages/${messageId}?forEveryone=${forEveryone}`
      );
      return response.data;
    } catch (error: any) {
      console.error("Error deleting message:", error);
      throw error;
    }
  }

  // Clear (bulk-delete) every message in a conversation
  async clearConversationMessages(conversationId: string, forEveryone = false): Promise<any> {
    const token = localStorage.getItem("token") || this.token;
    if (!token) {
      throw new Error("Authentication required");
    }
    try {
      const response = await axios.delete(
        `${this.baseUrl}/messages/conversation/${conversationId}/all?forEveryone=${forEveryone}`
      );
      return response.data;
    } catch (error: any) {
      console.error("Error clearing conversation:", error);
      throw error;
    }
  }

  async getLinkPreview(url: string): Promise<{
    url: string;
    siteName: string;
    title: string;
    description: string;
    image?: string;
  } | null> {
    const token = localStorage.getItem("token") || this.token;
    if (!token) return null;
    try {
      const response = await axios.get<{
        url: string;
        siteName: string;
        title: string;
        description: string;
        image?: string;
      }>(`${this.baseUrl}/messages/link-preview?url=${encodeURIComponent(url)}`);
      return response.data;
    } catch {
      return null;
    }
  }

  // Send payment request to phone number via Santim Pay
  async sendPaymentRequest(phoneNumber: string, planId: string, amount: number, currency: string): Promise<any> {
    const token = localStorage.getItem("token") || this.token;
    if (!token) {
      throw new Error("Authentication required");
    }
    try {
      const response = await axios.post(`${this.baseUrl}/pricing/send-payment-request`, {
        phoneNumber,
        planId,
        amount,
        currency,
      });
      return response.data;
    } catch (error: any) {
      console.error("Send payment request error:", error);
      throw error;
    }
  }

  // Subscribe to a pricing plan
  async subscribeToPlan(
    planId: string,
    paymentMethod: string,
    paymentReceipt?: string,
    billingCycle: "monthly" | "yearly" = "monthly"
  ): Promise<any> {
    const token = localStorage.getItem("token") || this.token;
    if (!token) {
      throw new Error("Authentication required");
    }
    try {
      const response = await axios.post(`${this.baseUrl}/pricing/subscribe`, {
        planId,
        paymentMethod,
        paymentReceipt,
        billingCycle,
      });
      return response.data;
    } catch (error: any) {
      console.error("Subscribe to plan error:", error);
      throw error;
    }
  }

  // Upload payment receipt
  async uploadReceipt(file: File): Promise<{ fileUrl: string }> {
    const formData = new FormData();
    formData.append("receipt", file);
    const response = await this.withPortRetry(async (base) =>
      axios.post(`${base}/upload/receipt`, formData)
    );
    return response.data as { fileUrl: string };
  }

  // Get Chapa public configuration
  async getChapaConfig(): Promise<{
    publicKey: string;
    mode: string;
    gateway: string;
    supportedChannels: string[];
  }> {
    const response = await this.withPortRetry(async (base) =>
      axios.get(`${base}/pricing/chapa/config`)
    );
    return response.data as {
      publicKey: string;
      mode: string;
      gateway: string;
      supportedChannels: string[];
    };
  }

  // Initialize Chapa payment session
  async initializeChapaPayment(
    planId: string,
    channel: string = "telebirr",
    customerPhone?: string,
    customerEmail?: string,
    billingCycle: "monthly" | "yearly" = "monthly"
  ): Promise<any> {
    const token = localStorage.getItem("token") || this.token;
    const headers: Record<string, string> = {};
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    const response = await this.withPortRetry(async (base) =>
      axios.post(
        `${base}/pricing/chapa/initialize`,
        { planId, channel, customerPhone, customerEmail, billingCycle },
        { headers }
      )
    );
    return response.data;
  }

  // Verify Chapa payment and activate subscription
  async verifyChapaPayment(
    transactionRef: string,
    planId: string,
    paymentChannel?: string,
    billingCycle: "monthly" | "yearly" = "monthly"
  ): Promise<any> {
    const token = localStorage.getItem("token") || this.token;
    const headers: Record<string, string> = {};
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    const response = await this.withPortRetry(async (base) =>
      axios.post(
        `${base}/pricing/chapa/verify`,
        { transactionRef, planId, paymentChannel, billingCycle },
        { headers }
      )
    );
    return response.data;
  }

  // Get MelaPays public configuration
  async getMelapaysConfig(): Promise<{
    publicKey: string;
    mode: string;
    gateway: string;
    supportedChannels: string[];
  }> {
    const response = await this.withPortRetry(async (base) =>
      axios.get(`${base}/pricing/melapays/config`)
    );
    return response.data as {
      publicKey: string;
      mode: string;
      gateway: string;
      supportedChannels: string[];
    };
  }

  // Initialize MelaPays payment session
  async initializeMelapaysPayment(
    planId: string,
    channel: string = "telebirr",
    customerPhone?: string,
    customerEmail?: string,
    billingCycle: "monthly" | "yearly" = "monthly"
  ): Promise<any> {
    const token = localStorage.getItem("token") || this.token;
    const headers: Record<string, string> = {};
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    const response = await this.withPortRetry(async (base) =>
      axios.post(
        `${base}/pricing/melapays/initialize`,
        { planId, channel, customerPhone, customerEmail, billingCycle },
        { headers }
      )
    );
    return response.data;
  }

  // Verify MelaPays payment and activate subscription
  async verifyMelapaysPayment(
    transactionRef: string,
    planId: string,
    paymentChannel?: string,
    billingCycle: "monthly" | "yearly" = "monthly"
  ): Promise<any> {
    const token = localStorage.getItem("token") || this.token;
    const headers: Record<string, string> = {};
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    const response = await this.withPortRetry(async (base) =>
      axios.post(
        `${base}/pricing/melapays/verify`,
        { transactionRef, planId, paymentChannel, billingCycle },
        { headers }
      )
    );
    return response.data;
  }


  // Delete a freelancer (admin only)
  async deleteFreelancer(freelancerId: string): Promise<{
    message: string;
    freelancer: string;
  }> {
    const token = localStorage.getItem("token") || this.token;
    if (!token) {
      throw new Error("Authentication required");
    }
    const headers: Record<string, string> = {
      Authorization: `Bearer ${token}`,
    };
    const response = await this.withPortRetry(async (base) =>
      axios.delete(`${base}/users/freelancers/${freelancerId}`, { headers })
    );
    return response.data as {
      message: string;
      freelancer: string;
    };
  }

  // Get public list of freelancers (safe fields only, for homepage browsing)
  async getPublicFreelancers(search?: string, limit = 12): Promise<any> {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    params.set("limit", String(limit));
    const response = await this.withPortRetry(async (base) =>
      axios.get(`${base}/users/public/freelancers?${params.toString()}`)
    );
    return response.data;
  }

  // Check whether the current client has an approved posted job (or pending review)
  async getClientAccess(): Promise<{
    unlocked: boolean;
    isAdmin: boolean;
    hasApprovedJob: boolean;
    hasPendingJob: boolean;
    openJobCount?: number;
  }> {
    const token = localStorage.getItem("token") || this.token;
    const headers: Record<string, string> = {};
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    const response = await this.withPortRetry(async (base) =>
      axios.get(`${base}/users/client-access`, { headers })
    );
    return response.data as {
      unlocked: boolean;
      isAdmin: boolean;
      hasApprovedJob: boolean;
      hasPendingJob: boolean;
      openJobCount?: number;
    };
  }

  // Get client's open approved jobs with invite limits
  async getOpenJobsForInvite(): Promise<{
    jobs: Array<{
      _id: string;
      title: string;
      category?: string;
      budget?: string;
      deadline?: string;
      vacancies: number;
      hiredCount: number;
      invitesSent: number;
      inviteLimit: number;
      remainingInvites: number;
    }>;
    invitesPerVacancy: number;
  }> {
    const token = localStorage.getItem("token") || this.token;
    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;
    const response = await this.withPortRetry(async (base) =>
      axios.get(`${base}/jobs/open-for-invite`, { headers })
    );
    return response.data as any;
  }

  // Invite a freelancer to apply to one of the client's open jobs
  async sendJobInvite(
    jobId: string,
    freelancerId: string,
    note?: string
  ): Promise<{ message: string; invite: any; remainingInvites: number }> {
    const token = localStorage.getItem("token") || this.token;
    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;
    const response = await this.withPortRetry(async (base) =>
      axios.post(`${base}/jobs/${jobId}/invite`, { freelancerId, note }, { headers })
    );
    return response.data as any;
  }

  // Get incoming job invitations for the logged-in freelancer
  async getMyJobInvitations(forceRefresh = false): Promise<any[]> {
    const cacheKey = "myJobInvitations";
    if (!forceRefresh) {
      const cached = this.dataCache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < 15000) {
        return cached.data as any[];
      }
    }

    const existing = this.inflightRequests.get(cacheKey);
    if (existing) return existing;

    const token = localStorage.getItem("token") || this.token;
    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;
    const req = this.withPortRetry(async (base) =>
      axios.get(`${base}/jobs/invitations/mine`, { headers })
    )
      .then((response) => {
        const list = (response.data as { invitations?: any[] })?.invitations || [];
        this.dataCache.set(cacheKey, { data: list, timestamp: Date.now() });
        return list;
      })
      .finally(() => {
        this.inflightRequests.delete(cacheKey);
      });

    this.inflightRequests.set(cacheKey, req);
    return req;
  }

  // Freelancer accepts or declines a job invitation
  async respondToJobInvite(
    inviteId: string,
    action: "accept" | "decline",
    coverLetter?: string
  ): Promise<{
    message: string;
    invite: any;
    application?: any;
    clientId?: string;
    jobId?: string;
  }> {
    const token = localStorage.getItem("token") || this.token;
    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;
    const response = await this.withPortRetry(async (base) =>
      axios.put(
        `${base}/jobs/invitations/${inviteId}/respond`,
        { action, coverLetter },
        { headers }
      )
    );
    this.invalidateApplicationsCache();
    return response.data as any;
  }

  // Add a new client feedback entry for an applicant (or edit an existing one when feedbackId is provided)
  async submitApplicationFeedback(
    applicationId: string,
    comment: string,
    rating?: number | null,
    feedbackId?: string | null
  ): Promise<{ message: string; feedback: any; feedbacks?: any[]; application: any }> {
    const token = localStorage.getItem("token") || this.token;
    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;
    const response = await this.withPortRetry(async (base) =>
      axios.post(
        `${base}/applications/${applicationId}/feedback`,
        {
          comment,
          rating: rating ?? null,
          ...(feedbackId ? { feedbackId } : {}),
        },
        { headers }
      )
    );
    this.invalidateApplicationsCache();
    return response.data as any;
  }

  // Edit a specific feedback entry linked to an application
  async updateApplicationFeedback(
    applicationId: string,
    feedbackId: string,
    comment: string,
    rating?: number | null
  ): Promise<{ message: string; feedback: any; feedbacks: any[]; application: any }> {
    const token = localStorage.getItem("token") || this.token;
    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;
    const response = await this.withPortRetry(async (base) =>
      axios.put(
        `${base}/applications/${applicationId}/feedback/${feedbackId}`,
        { comment, rating: rating ?? null },
        { headers }
      )
    );
    this.invalidateApplicationsCache();
    return response.data as any;
  }

  // Delete a specific feedback entry linked to an application
  async deleteApplicationFeedback(
    applicationId: string,
    feedbackId: string
  ): Promise<{ message: string; deletedId: string; feedbacks: any[]; application: any }> {
    const token = localStorage.getItem("token") || this.token;
    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;
    const response = await this.withPortRetry(async (base) =>
      axios.delete(
        `${base}/applications/${applicationId}/feedback/${feedbackId}`,
        { headers }
      )
    );
    this.invalidateApplicationsCache();
    return response.data as any;
  }

  // Add a feedback entry directly on a freelancer's profile
  async addProfileFeedback(
    freelancerId: string,
    comment: string,
    rating?: number | null,
    jobTitle?: string
  ): Promise<{ message: string; feedback: any; feedbacks: any[] }> {
    const token = localStorage.getItem("token") || this.token;
    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;
    const response = await this.withPortRetry(async (base) =>
      axios.post(
        `${base}/users/${freelancerId}/feedbacks`,
        {
          comment,
          rating: rating ?? null,
          ...(jobTitle?.trim() ? { jobTitle: jobTitle.trim() } : {}),
        },
        { headers }
      )
    );
    this.invalidateApplicationsCache();
    return response.data as any;
  }

  // Edit a feedback entry directly on a freelancer's profile
  async updateProfileFeedback(
    freelancerId: string,
    feedbackId: string,
    comment: string,
    rating?: number | null
  ): Promise<{ message: string; feedback: any; feedbacks: any[] }> {
    const token = localStorage.getItem("token") || this.token;
    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;
    const response = await this.withPortRetry(async (base) =>
      axios.put(
        `${base}/users/${freelancerId}/feedbacks/${feedbackId}`,
        { comment, rating: rating ?? null },
        { headers }
      )
    );
    this.invalidateApplicationsCache();
    return response.data as any;
  }

  // Delete a feedback entry directly from a freelancer's profile
  async deleteProfileFeedback(
    freelancerId: string,
    feedbackId: string
  ): Promise<{ message: string; deletedId: string; feedbacks: any[] }> {
    const token = localStorage.getItem("token") || this.token;
    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;
    const response = await this.withPortRetry(async (base) =>
      axios.delete(
        `${base}/users/${freelancerId}/feedbacks/${feedbackId}`,
        { headers }
      )
    );
    this.invalidateApplicationsCache();
    return response.data as any;
  }

  // Check whether current user is allowed to send messages to a peer
  async getCanSendMessage(peerId: string): Promise<{
    allowed: boolean;
    code?: string;
    message?: string;
    hasPendingJob?: boolean;
  }> {
    const token = localStorage.getItem("token") || this.token;
    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;
    const response = await this.withPortRetry(async (base) =>
      axios.get(`${base}/messages/can-send/${peerId}`, { headers })
    );
    return response.data as any;
  }

  // Get public profile of user (freelancer or client) by ID or slug (public endpoint)
  async getPublicProfile(idOrSlug: string): Promise<any> {
    const token = localStorage.getItem("token") || this.token;
    const response = await axios.get(`${this.baseUrl}/users/public/profile/${idOrSlug}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    return response.data;
  }

  // Get programmatic SEO landing page data (public endpoint)
  async getProgrammaticSEOData(type: string, slug: string): Promise<any> {
    const response = await axios.get(`${this.baseUrl}/seo/programmatic/${type}/${slug}`, {
      headers: this.token ? { Authorization: `Bearer ${this.token}` } : {}
    });
    return response.data;
  }

  // Get Ethiopian keyword SEO landing page data (public endpoint)
  async getEthiopianLandingPageData(slug: string): Promise<any> {
    const response = await axios.get(`${this.baseUrl}/seo/ethiopia/${slug}`);
    return response.data;
  }

  // Report a job listing (requires auth)
  async reportJob(jobId: string, reason: string, details?: string): Promise<any> {
    const token = localStorage.getItem("token");
    const response = await axios.post(
      `${this.baseUrl}/jobs/${jobId}/report`,
      { reason, details },
      { headers: token ? { Authorization: `Bearer ${token}` } : {} }
    );
    return response.data;
  }

  // API Key Management
  async getApiKeys(): Promise<{ keys: any[] }> {
    const token = localStorage.getItem("token");
    const response = await axios.get<{ keys: any[] }>(`${this.baseUrl}/api-keys`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    return response.data;
  }

  async createApiKey(label?: string): Promise<{ key: any }> {
    const token = localStorage.getItem("token");
    const response = await axios.post<{ key: any }>(
      `${this.baseUrl}/api-keys`,
      { label },
      { headers: token ? { Authorization: `Bearer ${token}` } : {} }
    );
    return response.data;
  }

  async revokeApiKey(id: string): Promise<{ message: string; id: string }> {
    const token = localStorage.getItem("token");
    const response = await axios.delete<{ message: string; id: string }>(`${this.baseUrl}/api-keys/${id}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    return response.data;
  }
}

// Use a Proxy for lazy initialization to prevent Vite/Rollup TDZ issues
// with class singletons in production builds.
let _apiInstance: ApiService | null = null;
const _apiHandler: ProxyHandler<ApiService> = {
  get(_target, prop: string | symbol, receiver) {
    if (!_apiInstance) _apiInstance = new ApiService();
    return Reflect.get(_apiInstance, prop, _apiInstance);
  }
};
export default new Proxy<ApiService>({} as ApiService, _apiHandler);
