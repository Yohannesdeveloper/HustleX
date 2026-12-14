import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppSelector } from "../store/hooks";
import { useAuth } from "../store/hooks";
import { useNavigate } from "react-router-dom";
import { Search, Filter, X, MapPin, Briefcase, Clock, MessageCircle, Sparkles, Star, TrendingUp, Zap, Users, Eye, Lock, RefreshCw, Send, CheckCircle } from "lucide-react";
import apiService from "../services/api";
import { FreelancerWithStatus } from "../types";
import StatusIndicator from "./StatusIndicator";
import { useWebSocket } from "../context/WebSocketContext";
import FreelancerProfileModal from "./FreelancerProfileModal";
import InviteToJobModal from "./InviteToJobModal";
import { AchievementBadge } from "./AchievementBadge";
import Pagination from "./Pagination";
import { searchSkillsByAcronym } from "../constants/skills";

const CACHE_KEY = "freelancers_cache";
const CACHE_TIMEOUT = 5 * 60 * 1000; // 5 minutes

// How many visible cards we track live presence for, and how often the state is
// re-verified (a missed socket transition must never stick forever)
const PRESENCE_PAGE_CAP = 120;
const PRESENCE_REFRESH_MS = 30000;
const FREELANCERS_PER_PAGE = 20;

/** Turn a lastSeen ISO date into a compact "last seen" label. */
const formatLastSeen = (value?: string | null): string => {
  if (!value) return "Offline";
  const date = new Date(value);
  if (isNaN(date.getTime())) return "Offline";
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60) return "Last seen just now";
  if (diffSec < 3600) return `Last seen ${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `Last seen ${Math.floor(diffSec / 3600)}h ago`;
  return `Last seen ${Math.floor(diffSec / 86400)}d ago`;
};

interface FindFreelancersTabProps {
  sharedFreelancers?: FreelancerWithStatus[];
  setSharedFreelancers?: (freelancers: FreelancerWithStatus[]) => void;
  onGoToJobs?: () => void;
}

const FindFreelancersTab: React.FC<FindFreelancersTabProps> = ({
  sharedFreelancers,
  setSharedFreelancers,
  onGoToJobs,
}) => {
  const resetFindFreelancers = false;
  const shouldClearCacheOnMount = false;
  const darkMode = useAppSelector((s) => s.theme.darkMode);
  const { user, addRole: addRoleToAccount } = useAuth();
  const navigate = useNavigate();
  const [localFreelancers, setLocalFreelancers] = useState<FreelancerWithStatus[]>(() => {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed?.data) && Date.now() - (parsed.timestamp || 0) < CACHE_TIMEOUT) {
        return parsed.data;
      }
    } catch {
      /* ignore cache read errors */
    }
    return [];
  });
  const freelancers = sharedFreelancers && sharedFreelancers.length > 0 ? sharedFreelancers : localFreelancers;
  const [currentPage, setCurrentPage] = useState(1);
  const listContainerRef = useRef<HTMLDivElement>(null);

  const setFreelancers = (newFreelancers: FreelancerWithStatus[]) => {
    if (setSharedFreelancers) {
      setSharedFreelancers(newFreelancers);
    }
    setLocalFreelancers(newFreelancers);
  };
  const [loading, setLoading] = useState(() => freelancers.length === 0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isRoleError, setIsRoleError] = useState(false);
  const [jobGate, setJobGate] = useState<{
    locked: boolean;
    hasPendingJob: boolean;
    message?: string;
  }>({ locked: false, hasPendingJob: false });
  const [addingRole, setAddingRole] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFreelancer, setSelectedFreelancer] = useState<FreelancerWithStatus | null>(null);
  const [inviteTarget, setInviteTarget] = useState<{ id: string; name: string } | null>(null);
  const [filters, setFilters] = useState({
    skills: [] as string[],
    location: "",
    status: "" as "" | "online" | "offline" | "available" | "busy",
    experienceLevel: "",
  });
  const [showFilters, setShowFilters] = useState(false);
  const hasFetchedRef = useRef(false);
  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const { onPresence, offPresence, requestPresence, unwatchPresence } = useWebSocket();
  // Live presence pushed by the socket server: userId -> { online, lastSeen }
  const [presence, setPresence] = useState<Record<string, { online: boolean; lastSeen?: string | null }>>({});

  // Load freelancers on mount after verifying backend access (no unverified cache hydration)
  useEffect(() => {
    if (shouldClearCacheOnMount) {
      try {
        localStorage.removeItem(CACHE_KEY);
      } catch (error) {
        console.error("Failed to clear freelancers cache:", error);
      }
    }

    if (!hasFetchedRef.current) {
      fetchFreelancers(3, freelancers.length > 0);
      hasFetchedRef.current = true;
    }
  }, []);

  // Save to cache when freelancers change
  useEffect(() => {
    if (freelancers.length > 0) {
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({
          data: freelancers,
          timestamp: Date.now(),
        }));
      } catch (error) {
        console.error("Failed to cache freelancers:", error);
      }
    }
  }, [freelancers]);

  const handleAddClientRole = async () => {
    setAddingRole(true);
    try {
      await addRoleToAccount("client");
      setIsRoleError(false);
      setLoadError(
        "Client role added. Open the menu (⋮) and choose “Switch to Client” to browse freelancers."
      );
    } catch (err: any) {
      const message = err?.response?.data?.message || err?.message || "Could not add client role";
      setLoadError(message);
    } finally {
      setAddingRole(false);
    }
  };

  const fetchFreelancers = async (retries = 3, silentRefresh = false) => {
    try {
      if (!silentRefresh && freelancers.length === 0) {
        setLoading(true);
      }
      setLoadError(null);
      setIsRoleError(false);
      setJobGate({ locked: false, hasPendingJob: false });
      const data = await apiService.getFreelancersWithStatus();
      console.log("Fetched freelancers data:", data);
      console.log("Number of freelancers:", Array.isArray(data) ? data.length : 0);
      // Only update if we got valid data
      if (Array.isArray(data)) {
        const activeFreelancers = data.filter((freelancer) => freelancer.isActive !== false);
        console.log("Setting freelancers:", data.length);
        setFreelancers(activeFreelancers);
        // Clear any retry timeout on success
        if (retryTimeoutRef.current) {
          clearTimeout(retryTimeoutRef.current);
          retryTimeoutRef.current = null;
        }
      } else {
        console.warn("Invalid freelancers data received:", data);
        // Keep existing freelancers if API returns invalid data
      }
    } catch (error: any) {
      console.error("Error fetching freelancers:", error);

      const status = error?.response?.status;
      const errData = error?.response?.data;
      const apiMessage = errData?.message;
      if (status === 403 && errData?.code === "JOB_REQUIRED") {
        try {
          localStorage.removeItem(CACHE_KEY);
        } catch {
          // ignore storage errors
        }
        setFreelancers([]);
        setJobGate({
          locked: true,
          hasPendingJob: Boolean(errData?.hasPendingJob),
          message: apiMessage,
        });
        return;
      }
      if (status === 403) {
        setIsRoleError(true);
        setLoadError(
          apiMessage ||
            "You need a client account to browse freelancers."
        );
      } else if (status === 401) {
        setLoadError("Please sign in again to view freelancers.");
      } else if (apiMessage) {
        setLoadError(apiMessage);
      }

      // Check if it's a network error (backend not running)
      const isNetworkError = error?.code === 'ERR_NETWORK' ||
        error?.code === 'ECONNREFUSED' ||
        error?.message?.includes('Network Error') ||
        error?.message?.includes('CONNECTION_REFUSED');

      if (isNetworkError) {
        console.warn("Backend server appears to be offline. Please ensure the backend server is running on port 5000.");

        // Retry logic for network errors
        if (retries > 0) {
          console.log(`Retrying in 2 seconds... (${retries} attempts remaining)`);
          retryTimeoutRef.current = setTimeout(() => {
            fetchFreelancers(retries - 1);
          }, 2000);
        } else {
          // Final failure - keep existing freelancers if we have any
          if (freelancers.length === 0) {
            // Try to load from cache as last resort
            try {
              const cached = localStorage.getItem(CACHE_KEY);
              if (cached) {
                const { data } = JSON.parse(cached);
                if (Array.isArray(data) && data.length > 0) {
                  setFreelancers(data);
                }
              }
            } catch (e) {
              console.error("Failed to load from cache:", e);
            }
          }
        }
      } else {
        // For other errors, only clear if we have no freelancers yet
        if (freelancers.length === 0) {
          setFreelancers([]);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  // Cleanup retry timeout on unmount
  useEffect(() => {
    return () => {
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
    };
  }, []);

  // Get unique skills and locations from freelancers
  const allSkills = useMemo(() => {
    const skillsSet = new Set<string>();
    freelancers.forEach((f) => {
      f.profile?.skills?.forEach((skill) => skillsSet.add(skill));
    });
    return Array.from(skillsSet).sort();
  }, [freelancers]);

  const allLocations = useMemo(() => {
    const locationsSet = new Set<string>();
    freelancers.forEach((f) => {
      if (f.profile?.location) {
        locationsSet.add(f.profile.location);
      }
    });
    return Array.from(locationsSet).sort();
  }, [freelancers]);

  // Realtime presence is authoritative for the dot. Until the first reply for a
  // card arrives we fall back to whatever the directory returned ("offline").
  const liveStatus = useCallback(
    (freelancer: FreelancerWithStatus): "online" | "offline" | "available" | "busy" => {
      const entry = presence[String(freelancer._id)];
      if (entry) return entry.online ? "online" : "offline";
      return freelancer.status || "offline";
    },
    [presence]
  );

  const liveStatusLabel = useCallback(
    (freelancer: FreelancerWithStatus): string => {
      const entry = presence[String(freelancer._id)];
      if (!entry) return freelancer.lastActive || "Offline";
      return entry.online
        ? "Online"
        : formatLastSeen(entry.lastSeen ?? freelancer.lastActive);
    },
    [presence]
  );

  // Filter freelancers based on search and filters
  const filteredFreelancers = useMemo(() => {
    console.log("Filtering freelancers. Total:", freelancers.length);
    const filtered = freelancers.filter((freelancer) => {
      // Filter out the current user to prevent self-messaging
      // Commented out to allow freelancers to see their own profile in list
      // if (user?._id && freelancer._id === user._id) {
      //   return false;
      // }

      const profile = freelancer.profile || {};
      const fullName = `${profile.firstName || ""} ${profile.lastName || ""}`.trim().toLowerCase();
      const email = (freelancer.email || "").toLowerCase();
      const skills = profile.skills || [];
      const location = profile.location || "";

      // Search filter - now supports acronym/abbreviation search for skills
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        
        // Check name, email, and phone
        const matchesBasic = 
          fullName.includes(searchLower) ||
          email.includes(searchLower) ||
          (profile.phone && profile.phone.includes(searchTerm)); // Phone should use original case
        
        // Check skills with acronym support
        const matchingSkills = searchSkillsByAcronym(searchTerm, skills);
        const matchesSkills = matchingSkills.length > 0;
        
        // Check primary skill
        const matchesPrimary = profile.primarySkill?.toLowerCase().includes(searchLower);
        
        if (!matchesBasic && !matchesSkills && !matchesPrimary) {
          return false;
        }
      }

      // Skills filter
      if (filters.skills.length > 0) {
        if (!filters.skills.some((skill) => skills.includes(skill))) {
          return false;
        }
      }

      // Location filter
      if (filters.location && location !== filters.location) {
        return false;
      }

      // Status filter — live presence for online/offline, profile availability
      // for the intent states ("Available"/"Busy") the freelancer picked
      if (filters.status) {
        const live = liveStatus(freelancer);
        const availability = String(profile.availability || "").toLowerCase();
        const matchesPresence = live === filters.status;
        const matchesAvailability =
          (filters.status === "available" || filters.status === "busy") &&
          availability === filters.status;
        if (!matchesPresence && !matchesAvailability) {
          return false;
        }
      }

      // Experience level filter
      if (
        filters.experienceLevel &&
        profile.experienceLevel !== filters.experienceLevel
      ) {
        return false;
      }

      return true;
    });
    console.log("Filtered freelancers count:", filtered.length);
    return filtered;
  }, [freelancers, searchTerm, filters, user?._id, liveStatus]);

  // Reset to page 1 when search or filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filters]);

  const totalPages = Math.max(1, Math.ceil(filteredFreelancers.length / FREELANCERS_PER_PAGE));

  const paginatedFreelancers = useMemo(
    () =>
      filteredFreelancers.slice(
        (currentPage - 1) * FREELANCERS_PER_PAGE,
        currentPage * FREELANCERS_PER_PAGE
      ),
    [filteredFreelancers, currentPage]
  );

  // Watch live presence for the cards currently on screen
  const presenceIds = useMemo(
    () => paginatedFreelancers.slice(0, PRESENCE_PAGE_CAP).map((f) => String(f._id)),
    [paginatedFreelancers]
  );
  const presenceIdsRef = useRef<string[]>([]);
  presenceIdsRef.current = presenceIds;
  const presenceKey = presenceIds.join(",");

  useEffect(() => {
    const handlePresence = (data: { userId: string; online: boolean; lastSeen?: string | null }) => {
      if (!data?.userId) return;
      const id = String(data.userId);
      setPresence((prev) => ({
        ...prev,
        [id]: { online: !!data.online, lastSeen: data.lastSeen ?? prev[id]?.lastSeen ?? null },
      }));
    };
    onPresence(handlePresence);
    return () => offPresence(handlePresence);
  }, [onPresence, offPresence]);

  useEffect(() => {
    const ids = presenceIdsRef.current;
    if (!ids.length) return;
    // Ask for the current state immediately, then keep verifying on a heartbeat
    requestPresence(ids);
    const heartbeat = setInterval(() => {
      const current = presenceIdsRef.current;
      if (current.length) requestPresence(current);
    }, PRESENCE_REFRESH_MS);
    return () => {
      clearInterval(heartbeat);
      unwatchPresence(ids);
    };
  }, [presenceKey, requestPresence, unwatchPresence]);

  const toggleSkillFilter = (skill: string) => {
    setFilters((prev) => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter((s) => s !== skill)
        : [...prev.skills, skill],
    }));
  };

  const clearFilters = () => {
    setFilters({
      skills: [],
      location: "",
      status: "",
      experienceLevel: "",
    });
    setSearchTerm("");
  };

  const handleViewProfile = (freelancer: FreelancerWithStatus) => {
    navigate(`/freelancers/${(freelancer as any).slug || freelancer._id}`);
  };

  const handleMessage = (freelancer: FreelancerWithStatus) => {
    // Navigate to chat interface with freelancer ID
    navigate("/chat", {
      state: {
        freelancerId: freelancer._id,
        freelancer: freelancer,
      },
    });
  };

  return (
    <div className="h-full flex flex-col relative overflow-hidden">
      {/* Animated Background Gradient */}
      <div className="absolute inset-0 -z-10">
        <div className={`absolute inset-0 ${darkMode
          ? "bg-gradient-to-br from-gray-900 via-black to-gray-900"
          : "bg-gradient-to-br from-cyan-50 via-white to-blue-50"
          }`} />
        <motion.div
          className={`absolute top-0 right-0 w-96 h-96 rounded-full blur-3xl opacity-20 ${darkMode ? "bg-cyan-500" : "bg-cyan-400"
            }`}
          animate={{
            x: [0, 100, 0],
            y: [0, 50, 0],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className={`absolute bottom-0 left-0 w-96 h-96 rounded-full blur-3xl opacity-20 ${darkMode ? "bg-blue-500" : "bg-blue-400"
            }`}
          animate={{
            x: [0, -100, 0],
            y: [0, -50, 0],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>

      {/* Search and Filter Bar */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className={`px-5 py-3 backdrop-blur-xl border-b ${darkMode
          ? "bg-black/40 border-cyan-500/10"
          : "bg-white/60 border-cyan-400/20"
          }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          {/* Header */}
          <div className="flex items-center gap-2.5 min-w-0">
            <motion.div
              className={`p-2 rounded-xl shrink-0 ${darkMode
                ? "bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/30"
                : "bg-gradient-to-br from-cyan-100 to-blue-100 border border-cyan-200"
                }`}
              whileHover={{ scale: 1.05, rotate: 5 }}
              transition={{ type: "spring", stiffness: 400 }}
            >
              <Sparkles className={`w-4 h-4 ${darkMode ? "text-cyan-400" : "text-cyan-600"
                }`} />
            </motion.div>
            <div className="min-w-0">
              <h2 className="text-lg md:text-xl font-bold font-display tracking-tight leading-tight">
                <span className="cyan-gradient-text animate-shimmer">Find Elite Freelancers</span>
                <Sparkles className="inline-block w-4 h-4 ml-1.5 text-cyan-400 animate-float" />
              </h2>
              <p className={`text-xs font-body ${darkMode ? "text-gray-400" : "text-gray-500"
                }`}>
                Discover top talent ready to work
              </p>
            </div>
          </div>

          {/* Search Bar */}
          {!jobGate.locked && (
          <motion.div
            className="relative w-full sm:w-72 md:w-80 lg:w-96 shrink-0"
            whileFocus={{ scale: 1.01 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <Search
              className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${darkMode ? "text-cyan-400" : "text-cyan-600"
                }`}
            />
            <input
              type="text"
              placeholder="Search by name, skill, or expertise..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full pl-9 pr-3 py-2 text-sm rounded-xl border transition-all backdrop-blur-xl font-body ${darkMode
                ? "glass-card text-white placeholder-gray-500 focus:border-cyan-400 focus:shadow-[0_0_30px_rgba(6,242,242,0.15)]"
                : "bg-white/80 border-cyan-400/20 text-black placeholder-gray-500 focus:border-cyan-400 focus:bg-white focus:shadow-[0_0_30px_rgba(6,242,242,0.1)]"
                } focus:outline-none focus:ring-2 focus:ring-cyan-400/20`}
            />
          </motion.div>
          )}
        </div>
      </motion.div>

      {/* Freelancers Grid */}
      <div ref={listContainerRef} className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <motion.div
              className="text-center"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <div className="relative">
                <div className={`w-16 h-16 border-2 rounded-full mx-auto mb-6 ${darkMode
                  ? "border-cyan-500/30 border-t-cyan-400"
                  : "border-cyan-200 border-t-cyan-500"
                  } animate-spin`} />
                <div className={`w-16 h-16 border-2 rounded-full mx-auto mb-6 absolute inset-0 ${darkMode
                  ? "border-blue-500/20 border-b-blue-400"
                  : "border-blue-200 border-b-blue-400"
                  } animate-spin`} style={{ animationDirection: "reverse", animationDuration: "0.8s" }} />
              </div>
              <motion.p
                className={`text-lg font-semibold font-display ${darkMode ? "text-cyan-400" : "text-cyan-600"
                  }`}
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                Discovering Elite Talent...
              </motion.p>
            </motion.div>
          </div>
        ) : jobGate.locked ? (
          <motion.div
            className="flex items-center justify-center h-full px-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className={`text-center max-w-lg p-8 rounded-2xl border glass-card ${darkMode ? "border-cyan-500/25" : "bg-white/90 border-cyan-200 shadow-lg"}`}>
              <div
                className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5 border ${
                  jobGate.hasPendingJob
                    ? "bg-amber-500/15 border-amber-500/30 text-amber-400"
                    : "bg-cyan-500/15 border-cyan-500/30 text-cyan-400"
                }`}
              >
                {jobGate.hasPendingJob ? <Clock className="w-8 h-8" /> : <Lock className="w-8 h-8" />}
              </div>
              <h3 className={`text-xl font-bold mb-2.5 font-display ${darkMode ? "text-white" : "text-slate-900"}`}>
                {jobGate.hasPendingJob
                  ? "Your Job Is Awaiting Approval"
                  : "Post a Job to Unlock Find Freelancers"}
              </h3>
              <p className={`text-sm mb-6 leading-relaxed font-body ${darkMode ? "text-gray-300" : "text-slate-600"}`}>
                {jobGate.hasPendingJob
                  ? "Thank you for submitting your job posting! Once an admin approves your job, Find Freelancers and direct messaging will unlock automatically."
                  : "Clients must post an approved job before browsing freelancers or sending direct messages. Post your job first so qualified talent can apply to your project."}
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                {jobGate.hasPendingJob ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (onGoToJobs) {
                        onGoToJobs();
                      } else {
                        navigate("/hiring-dashboard", { state: { tab: "jobs" } });
                      }
                    }}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-lg shadow-cyan-500/20 transition-all"
                  >
                    <Briefcase className="w-4 h-4" />
                    <span>View My Jobs</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => navigate("/post-job")}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-lg shadow-cyan-500/20 transition-all"
                  >
                    <Briefcase className="w-4 h-4" />
                    <span>Post a Job</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => fetchFreelancers()}
                  className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm border transition-all ${
                    darkMode
                      ? "border-white/20 text-gray-200 hover:bg-white/10"
                      : "border-slate-300 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Check Status</span>
                </button>
              </div>
            </div>
          </motion.div>
        ) : loadError ? (
          <motion.div
            className="flex items-center justify-center h-full px-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className={`text-center max-w-md p-8 rounded-2xl glass-card ${darkMode ? "" : "bg-white/70 border-cyan-400/20"}`}>
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 ${
                isRoleError
                  ? "bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30"
                  : "bg-gradient-to-br from-red-500/20 to-rose-500/20 border border-red-500/30"
              }`}>
                <span className="text-3xl">{isRoleError ? "🔑" : "⚠️"}</span>
              </div>
              <p className={`text-xl font-bold mb-2 font-display ${darkMode ? "text-white" : "text-gray-900"}`}>
                {isRoleError ? "Client Access Required" : "Cannot load freelancers"}
              </p>
              <p className={`text-sm mb-6 font-body ${darkMode ? "text-gray-400" : "text-gray-500"}`}>
                {isRoleError
                  ? "Your account needs client access to browse freelancers. Add the client role below, then switch to Client mode from the menu (⋮)."
                  : loadError}
              </p>
              <div className="flex flex-col gap-3">
                {isRoleError && (
                  <button
                    type="button"
                    onClick={handleAddClientRole}
                    disabled={addingRole}
                    className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                      darkMode
                        ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-400 hover:to-blue-400 shadow-lg shadow-cyan-500/20"
                        : "bg-gradient-to-r from-cyan-600 to-blue-600 text-white hover:from-cyan-500 hover:to-blue-500"
                    } disabled:opacity-60`}
                  >
                    {addingRole ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin inline-block" />
                        Adding client role...
                      </span>
                    ) : (
                      "Add Client Role"
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => fetchFreelancers()}
                  className={`px-4 py-2 rounded-xl font-medium transition-all border ${
                    darkMode
                      ? "border-white/20 text-gray-300 hover:bg-white/10"
                      : "border-gray-300 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  Retry
                </button>
              </div>
            </div>
          </motion.div>
        ) : filteredFreelancers.length === 0 && !loading ? (
          <motion.div
            className="flex items-center justify-center h-full"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="text-center">
              <motion.div
                className={`w-24 h-24 rounded-full mx-auto mb-6 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border-2 ${darkMode ? "border-cyan-500/30" : "border-cyan-400/30"} flex items-center justify-center`}
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Search className={`w-12 h-12 ${darkMode ? "text-cyan-400/50" : "text-cyan-500/50"}`} />
              </motion.div>
              <p className={`text-xl font-bold mb-2 font-display ${darkMode ? "text-gray-300" : "text-gray-700"}`}>
                No freelancers found
              </p>
              <p className={`text-sm font-body ${darkMode ? "text-gray-500" : "text-gray-500"}`}>
                {searchTerm || filters.skills.length > 0 || filters.location || filters.status || filters.experienceLevel
                  ? "Try adjusting your search or filters"
                  : "No freelancers have registered yet, or complete freelancer profile setup on another account to test messaging."}
              </p>
            </div>
          </motion.div>
        ) : filteredFreelancers.length > 0 ? (
          <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {paginatedFreelancers.map((freelancer, index) => {
              const profile = freelancer.profile || {};
              const fullName = `${profile.firstName || ""} ${profile.lastName || ""}`.trim() || freelancer.email;
              const primarySkill = profile.primarySkill || profile.skills?.[0] || "Freelancer";
              const location = profile.location || "Not specified";
              const avatarUrl = profile.avatar ? apiService.getFileUrl(profile.avatar) : null;
              const skills = profile.skills || [];
              const hourlyRate = profile.hourlyRate;

              return (
                <motion.div
                  key={freelancer._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: index * 0.04,
                    type: "spring",
                    stiffness: 120,
                    damping: 20
                  }}
                  whileHover={{
                    scale: 1.02,
                    y: -4,
                    transition: { duration: 0.2 }
                  }}
                  className={`group relative rounded-2xl p-3.5 transition-all duration-300 overflow-hidden glass-card hover:animate-glow-pulse flex flex-col ${darkMode ? "" : "bg-white/70 border-cyan-400/20 hover:border-cyan-400/40"}`}
                >
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
                  
                  {/* Achievement Badge - Top Right, Detached */}
                  <div className="absolute top-2 right-2 z-20">
                    <AchievementBadge
                      completedWorks={Number(freelancer.completedWorks ?? profile.completedWorks ?? 0)}
                      specialBadge={profile.specialBadge}
                      fullName={fullName}
                      darkMode={darkMode}
                      size="md"
                    />
                  </div>
                  
                  <div className="relative z-10 flex flex-col items-center text-center h-full">
                    {/* Avatar */}
                    <div className="relative mb-2">
                      {avatarUrl ? (
                        <img
                          src={avatarUrl}
                          alt={fullName}
                          className={`w-12 h-12 md:w-14 md:h-14 rounded-xl object-cover ${darkMode ? "border-2 border-cyan-500/30" : "border-2 border-cyan-200"}`}
                        />
                      ) : (
                        <div
                          className={`w-12 h-12 md:w-14 md:h-14 rounded-xl ${darkMode
                            ? "bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border-2 border-cyan-500/30"
                            : "bg-gradient-to-br from-cyan-100 to-blue-100 border-2 border-cyan-200"
                            } flex items-center justify-center text-lg md:text-xl font-bold`}
                        >
                          {fullName.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div
                        className="absolute -bottom-1 right-0"
                        title={liveStatusLabel(freelancer)}
                      >
                        <StatusIndicator status={liveStatus(freelancer)} size="sm" />
                      </div>
                    </div>

                    {/* Name & Badge */}
                    <div className="flex items-center justify-center gap-1.5 mb-0.5">
                      <h3 className={`font-bold text-sm md:text-base truncate max-w-[200px] font-display ${darkMode ? "text-white group-hover:text-cyan-300" : "text-gray-900 group-hover:text-cyan-700"} transition-colors duration-200`}>
                        {fullName}
                      </h3>
                      {index < 3 && !searchTerm && (
                        <span className={`shrink-0 px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider font-body ${darkMode ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/20" : "bg-cyan-100 text-cyan-700 border border-cyan-200"}`}>
                          ★ Top
                        </span>
                      )}
                    </div>

                    {/* Primary Skill */}
                    <p className={`text-xs font-semibold mb-0.5 font-body ${darkMode ? "text-cyan-400" : "text-cyan-600"}`}>
                      {primarySkill}
                    </p>

                    {/* Location */}
                    <div className="flex items-center justify-center gap-1 mb-2">
                      <MapPin className={`w-3 h-3 ${darkMode ? "text-gray-500" : "text-gray-400"}`} />
                      <span className={`text-[11px] font-body ${darkMode ? "text-gray-400" : "text-gray-500"}`}>
                        {location}
                      </span>
                    </div>

                    {/* Skills Pills */}
                    {skills.length > 0 && (
                      <div className="flex flex-wrap justify-center gap-1 mb-2">
                        {skills.slice(0, 3).map((skill) => (
                          <span key={skill} className={`px-2 py-0.5 rounded-full text-[10px] font-medium font-body ${darkMode ? "bg-cyan-500/10 text-cyan-300 border border-cyan-500/20" : "bg-cyan-50 text-cyan-700 border border-cyan-200"}`}>
                            {skill}
                          </span>
                        ))}
                        {skills.length > 3 && (
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium font-body ${darkMode ? "bg-gray-500/10 text-gray-400 border border-gray-500/20" : "bg-gray-50 text-gray-500 border border-gray-200"}`}>
                            +{skills.length - 3}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Rate */}
                    {hourlyRate && (
                      <p className={`text-xs md:text-sm font-bold font-display mb-2 ${darkMode ? "text-emerald-400" : "text-emerald-600"}`}>
                        ${hourlyRate}/hr
                      </p>
                    )}

                    {/* Actions */}
                    <div className="flex items-center gap-2 mt-auto pt-2 border-t border-cyan-500/10 w-full justify-center">
                      {freelancer.engagementStatus === "engaged" ? (
                        <motion.button
                          onClick={(e: React.MouseEvent) => {
                            e.stopPropagation();
                            handleMessage(freelancer);
                          }}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all border inline-flex items-center gap-1.5 ${darkMode
                            ? "bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border-emerald-500/30"
                            : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200"
                            }`}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          title="Send Message"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Message</span>
                        </motion.button>
                      ) : (
                        <motion.button
                          onClick={(e: React.MouseEvent) => {
                            e.stopPropagation();
                            setInviteTarget({ id: freelancer._id, name: fullName });
                          }}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all border inline-flex items-center gap-1.5 ${
                            freelancer.engagementStatus === "invited"
                              ? darkMode
                                ? "bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border-amber-500/30"
                                : "bg-amber-50 hover:bg-amber-100 text-amber-700 border-amber-200"
                              : darkMode
                                ? "bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border-cyan-500/25"
                                : "bg-cyan-50 hover:bg-cyan-100 text-cyan-700 border-cyan-200"
                          }`}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          title="Invite to Job"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>{freelancer.engagementStatus === "invited" ? "Invited" : "Invite"}</span>
                        </motion.button>
                      )}
                      <motion.button
                        onClick={(e: React.MouseEvent) => {
                          e.stopPropagation();
                          handleViewProfile(freelancer);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold font-body transition-all bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-lg shadow-cyan-500/20`}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        View Profile
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredFreelancers.length}
            itemsPerPage={FREELANCERS_PER_PAGE}
            onPageChange={(newPage) => {
              setCurrentPage(newPage);
              listContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
            }}
            darkMode={darkMode}
            itemLabel="freelancers"
          />
          </>
        ) : null}
      </div>

      {/* Profile Modal */}
      {selectedFreelancer && (
        <FreelancerProfileModal
          freelancer={{
            ...selectedFreelancer,
            status: liveStatus(selectedFreelancer),
            lastActive: liveStatusLabel(selectedFreelancer),
          }}
          onClose={() => setSelectedFreelancer(null)}
          onMessage={
            selectedFreelancer.engagementStatus === "engaged"
              ? () => {
                  const freelancerToMessage = selectedFreelancer;
                  setSelectedFreelancer(null);
                  handleMessage(freelancerToMessage);
                }
              : undefined
          }
          onInvite={
            selectedFreelancer.engagementStatus !== "engaged"
              ? () => {
                  const p = selectedFreelancer.profile || {};
                  const name =
                    `${p.firstName || ""} ${p.lastName || ""}`.trim() ||
                    selectedFreelancer.email ||
                    "Freelancer";
                  const id = selectedFreelancer._id;
                  setSelectedFreelancer(null);
                  setInviteTarget({ id, name });
                }
              : undefined
          }
        />
      )}

      {/* Invite to Job Modal */}
      {inviteTarget && (
        <InviteToJobModal
          freelancerId={inviteTarget.id}
          freelancerName={inviteTarget.name}
          onClose={() => setInviteTarget(null)}
          onInvited={(invitedFreelancerId) => {
            setFreelancers(
              freelancers.map((f) =>
                f._id === invitedFreelancerId && f.engagementStatus !== "engaged"
                  ? { ...f, engagementStatus: "invited" }
                  : f
              )
            );
          }}
        />
      )}
    </div>
  );
};

export default FindFreelancersTab;
