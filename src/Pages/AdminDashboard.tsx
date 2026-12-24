import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Users,
  UserCheck,
  Briefcase,
  FileText,
  Crown,
  SearchCheck,
  BookOpen,
  Home,
  Info,
  Sun,
  Moon,
  LogOut,
  ArrowRight,
  Activity,
} from "lucide-react";
import { useAppDispatch, useAppSelector, useAuth } from "../store/hooks";
import { useTranslation } from "../hooks/useTranslation";
import { toggleTheme } from "../store/themeSlice";
import { getBackendApiUrlSync } from "../utils/portDetector";

interface StatCard {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  sublabel: string;
}

interface AdminSection {
  title: string;
  description: string;
  icon: React.ReactNode;
  path: string;
  badge: string;
}

const AdminDashboard: React.FC = () => {
  const darkMode = useAppSelector((s) => s.theme.darkMode);
  const t = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [stats, setStats] = useState<{
    clients: string | number;
    freelancers: string | number;
    jobs: string | number;
    blogs: string | number;
    subscriptions: string | number;
  }>({
    clients: "—",
    freelancers: "—",
    jobs: "—",
    blogs: "—",
    subscriptions: "—",
  });
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setLoadingStats(true);
      try {
        const apiUrl = getBackendApiUrlSync();
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        const token = localStorage.getItem("token");
        if (token) headers["Authorization"] = `Bearer ${token}`;

        const [statsRes, clientsRes, freelancersRes, jobsRes, blogsRes] = await Promise.allSettled([
          fetch(`${apiUrl}/statistics`, { headers }),
          fetch(`${apiUrl}/users/clients?limit=1`, { headers }),
          fetch(`${apiUrl}/users/freelancers?limit=1`, { headers }),
          fetch(`${apiUrl}/jobs?limit=1`, { headers }),
          fetch(`${apiUrl}/blogs?limit=1`, { headers }),
        ]);

        const parseJson = async (res: PromiseSettledResult<Response>) => {
          if (res.status === "fulfilled" && res.value.ok) {
            try {
              return await res.value.json();
            } catch {
              return null;
            }
          }
          return null;
        };

        const [platformStats, clientsData, freelancersData, jobsData, blogsData] = await Promise.all([
          parseJson(statsRes),
          parseJson(clientsRes),
          parseJson(freelancersRes),
          parseJson(jobsRes),
          parseJson(blogsRes),
        ]);

        const extractCount = (data: any, fallbackKey?: string) => {
          if (!data) return "—";
          if (typeof data.total === "number") return data.total;
          if (typeof data.count === "number") return data.count;
          if (typeof data.pagination?.total === "number") return data.pagination.total;
          if (fallbackKey && Array.isArray(data[fallbackKey])) return data[fallbackKey].length;
          if (Array.isArray(data)) return data.length;
          return "—";
        };

        setStats({
          clients:
            platformStats?.totalClients ??
            extractCount(clientsData, "clients"),
          freelancers:
            platformStats?.totalFreelancers ??
            extractCount(freelancersData, "freelancers"),
          jobs:
            platformStats?.activeJobs ??
            platformStats?.totalJobs ??
            extractCount(jobsData, "jobs"),
          blogs: extractCount(blogsData, "blogs"),
          subscriptions:
            platformStats?.activeSubscriptions ??
            platformStats?.subscriptions ??
            "—",
        });
      } catch {
        // decorative stats
      } finally {
        setLoadingStats(false);
      }
    };

    fetchStats();
  }, []);

  const statCards: StatCard[] = [
    {
      label: "Clients",
      value: loadingStats ? "…" : stats.clients,
      icon: <UserCheck className="w-5 h-5" />,
      sublabel: "Hiring Accounts",
    },
    {
      label: "Freelancers",
      value: loadingStats ? "…" : stats.freelancers,
      icon: <Users className="w-5 h-5" />,
      sublabel: "Talent Accounts",
    },
    {
      label: "Active Jobs",
      value: loadingStats ? "…" : stats.jobs,
      icon: <Briefcase className="w-5 h-5" />,
      sublabel: "Marketplace Listings",
    },
    {
      label: "Blog Posts",
      value: loadingStats ? "…" : stats.blogs,
      icon: <FileText className="w-5 h-5" />,
      sublabel: "Published Articles",
    },
    {
      label: "Subscriptions",
      value: loadingStats ? "…" : stats.subscriptions,
      icon: <Crown className="w-5 h-5" />,
      sublabel: "Active Plans",
    },
  ];

  const adminSections: AdminSection[] = [
    {
      title: "SEO & Growth Analytics",
      description: "Monitor keyword cannibalization, thin content, indexing APIs, and marketplace growth.",
      icon: <Activity className="w-5 h-5" />,
      path: "/admin/seo-growth",
      badge: "SEO",
    },
    {
      title: "Blog Management",
      description: "Create, edit, and publish blog posts. Manage editorial content and categories.",
      icon: <FileText className="w-5 h-5" />,
      path: "/admin/blog",
      badge: "Content",
    },
    {
      title: "Job Moderation",
      description: "Review, approve, or reject job postings to keep marketplace quality high.",
      icon: <SearchCheck className="w-5 h-5" />,
      path: "/admin/job",
      badge: "Moderation",
    },
    {
      title: "Subscription Admin",
      description: "Manage user subscriptions, plan tiers, renewals, and payment statuses.",
      icon: <Crown className="w-5 h-5" />,
      path: "/admin/subscriptions",
      badge: "Billing",
    },
    {
      title: "Freelancer Management",
      description: "Browse registered freelancer accounts and delete accounts when needed.",
      icon: <Users className="w-5 h-5" />,
      path: "/admin/freelancers",
      badge: "Users",
    },
    {
      title: "View All Blogs",
      description: "Browse and inspect all live blog posts as visitors see them.",
      icon: <BookOpen className="w-5 h-5" />,
      path: "/blog",
      badge: "Public",
    },
    {
      title: "Job Listings",
      description: "Browse all active job listings and monitor platform hiring activity.",
      icon: <Briefcase className="w-5 h-5" />,
      path: "/job-listings",
      badge: "Marketplace",
    },
    {
      title: "Platform Home",
      description: "Return to the main HustleX homepage and preview the live experience.",
      icon: <Home className="w-5 h-5" />,
      path: "/",
      badge: "General",
    },
  ];

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-300 relative overflow-hidden ${
        darkMode ? "bg-[#05070a] text-white" : "bg-slate-50 text-slate-900"
      }`}
    >
      {/* Subtle cyan ambient glow */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div
          className={`absolute w-[560px] h-[560px] rounded-full blur-[120px] -top-40 -left-32 ${
            darkMode ? "bg-cyan-500/12" : "bg-cyan-300/25"
          }`}
        />
        <div
          className={`absolute w-[440px] h-[440px] rounded-full blur-[120px] -bottom-32 -right-24 ${
            darkMode ? "bg-cyan-400/10" : "bg-cyan-200/30"
          }`}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Top Bar / Header */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-2xl border p-5 sm:p-6 mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 backdrop-blur-xl ${
            darkMode
              ? "bg-black/70 border-cyan-500/25 shadow-[0_0_40px_rgba(6,182,212,0.08)]"
              : "bg-white/90 border-cyan-200/80 shadow-sm"
          }`}
        >
          <div className="flex items-center gap-4">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${
                darkMode
                  ? "bg-cyan-500/15 border-cyan-500/40 text-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.2)]"
                  : "bg-cyan-50 border-cyan-200 text-cyan-600"
              }`}
            >
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1
                  className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${
                    darkMode
                      ? "bg-gradient-to-r from-white via-cyan-200 to-cyan-400 bg-clip-text text-transparent"
                      : "text-slate-900"
                  }`}
                >
                  Admin Control Center
                </h1>
                <span
                  className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                    darkMode
                      ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-300"
                      : "bg-cyan-50 border-cyan-200 text-cyan-700"
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                  Live
                </span>
              </div>
              <p className={`text-xs sm:text-sm mt-1 ${darkMode ? "text-gray-400" : "text-slate-600"}`}>
                Signed in as{" "}
                <span className={`font-semibold ${darkMode ? "text-cyan-400" : "text-cyan-700"}`}>
                  {user?.profile?.firstName || user?.email || "Admin"}
                </span>{" "}
                · HustleX Platform Management
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-end sm:self-auto">
            {/* Dark / Light Mode Toggle */}
            <button
              type="button"
              onClick={() => dispatch(toggleTheme())}
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all hover:scale-[1.03] active:scale-[0.98] ${
                darkMode
                  ? "bg-white/[0.04] border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/15 hover:border-cyan-400"
                  : "bg-slate-100 border-slate-200 text-slate-800 hover:bg-cyan-50 hover:border-cyan-300 hover:text-cyan-800"
              }`}
            >
              {darkMode ? <Sun className="w-4 h-4 text-cyan-400" /> : <Moon className="w-4 h-4 text-cyan-600" />}
              <span>{darkMode ? "Light Mode" : "Dark Mode"}</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all hover:scale-[1.03] active:scale-[0.98] ${
                darkMode
                  ? "bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20"
                  : "bg-red-50 border-red-200 text-red-600 hover:bg-red-100"
              }`}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t.adminPages?.signOut || "Sign Out"}</span>
            </button>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-9">
          {statCards.map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={`rounded-2xl border p-5 transition-all ${
                darkMode
                  ? "bg-white/[0.03] border-cyan-500/20 hover:border-cyan-400/50 backdrop-blur-md"
                  : "bg-white border-slate-200 hover:border-cyan-300 shadow-sm"
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div
                  className={`p-2.5 rounded-xl border ${
                    darkMode
                      ? "bg-cyan-500/10 border-cyan-500/25 text-cyan-400"
                      : "bg-cyan-50 border-cyan-200/80 text-cyan-600"
                  }`}
                >
                  {stat.icon}
                </div>
                <span
                  className={`text-2xl sm:text-3xl font-extrabold tabular-nums ${
                    darkMode ? "text-cyan-400" : "text-slate-900"
                  }`}
                >
                  {stat.value}
                </span>
              </div>
              <p className={`text-sm font-bold ${darkMode ? "text-white" : "text-slate-900"}`}>
                {stat.label}
              </p>
              <p className={`text-xs mt-0.5 ${darkMode ? "text-gray-400" : "text-slate-500"}`}>
                {stat.sublabel}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Section Divider */}
        <div className="flex items-center gap-3 mb-6">
          <Activity className={`w-4 h-4 ${darkMode ? "text-cyan-400" : "text-cyan-600"}`} />
          <span
            className={`text-xs font-bold uppercase tracking-widest ${
              darkMode ? "text-cyan-300" : "text-cyan-700"
            }`}
          >
            Management Modules
          </span>
          <div className={`flex-1 h-px ${darkMode ? "bg-cyan-500/20" : "bg-slate-200"}`} />
        </div>

        {/* Admin Section Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
          {adminSections.map((section, idx) => (
            <motion.button
              key={section.path}
              type="button"
              onClick={() => navigate(section.path)}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + idx * 0.04 }}
              whileHover={{ y: -3 }}
              className={`group relative text-left rounded-2xl border overflow-hidden transition-all duration-200 ${
                darkMode
                  ? "bg-white/[0.03] border-cyan-500/20 hover:border-cyan-400/60 hover:bg-white/[0.05] hover:shadow-[0_12px_36px_rgba(6,182,212,0.12)]"
                  : "bg-white border-slate-200 hover:border-cyan-400 shadow-sm hover:shadow-md"
              }`}
            >
              {/* Cyan accent bar */}
              <div className="h-1 w-full bg-gradient-to-r from-cyan-500 via-cyan-400 to-sky-500 opacity-80 group-hover:opacity-100 transition-opacity" />

              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center border transition-colors ${
                      darkMode
                        ? "bg-cyan-500/15 border-cyan-500/30 text-cyan-400 group-hover:bg-cyan-500 group-hover:text-black"
                        : "bg-cyan-50 border-cyan-200 text-cyan-600 group-hover:bg-cyan-600 group-hover:text-white"
                    }`}
                  >
                    {section.icon}
                  </div>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                      darkMode
                        ? "bg-cyan-500/10 border-cyan-500/25 text-cyan-300"
                        : "bg-slate-100 border-slate-200 text-slate-600"
                    }`}
                  >
                    {section.badge}
                  </span>
                </div>

                <h3 className={`text-base font-bold mb-1.5 ${darkMode ? "text-white" : "text-slate-900"}`}>
                  {section.title}
                </h3>
                <p className={`text-sm leading-relaxed ${darkMode ? "text-gray-400" : "text-slate-600"}`}>
                  {section.description}
                </p>

                <div
                  className={`mt-5 inline-flex items-center gap-1.5 text-xs font-bold transition-all group-hover:gap-2.5 ${
                    darkMode ? "text-cyan-400" : "text-cyan-600"
                  }`}
                >
                  <span>{t.adminPages?.openModule || "Open module"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </motion.button>
          ))}
        </div>

        {/* Footer Info */}
        <div
          className={`rounded-2xl border p-4 flex items-center gap-3 ${
            darkMode
              ? "bg-white/[0.02] border-cyan-500/20 text-gray-400"
              : "bg-white border-slate-200 text-slate-600 shadow-sm"
          }`}
        >
          <Info className={`w-4 h-4 flex-shrink-0 ${darkMode ? "text-cyan-400" : "text-cyan-600"}`} />
          <p className="text-xs sm:text-sm">
            Logged in as{" "}
            <span className={`font-semibold ${darkMode ? "text-cyan-400" : "text-cyan-700"}`}>
              Administrator
            </span>
            . Changes made in moderation, blog, or subscription panels apply platform-wide.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
