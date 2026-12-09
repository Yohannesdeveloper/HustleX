import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MagneticButton } from "../ui/MagneticButton";
import {
  Search,
  ArrowRight,
  Lock,
  Sparkles,
  Clock,
  X,
  Briefcase,
  Users,
} from "lucide-react";
import { useTranslation } from "../../hooks/useTranslation";

export interface SearchCategoryItem {
  title: string;
  count: string;
}

interface HeroSearchBarProps {
  darkMode: boolean;
  isAuthenticated: boolean;
  categories: SearchCategoryItem[];
  onNavigatePublic: (path: string) => void;
  onNavigateAuth: (targetPath: string) => void;
}

const RECENT_STORAGE_KEY = "hx_recent_searches";

const POPULAR_SKILLS = [
  "React & Next.js",
  "UI/UX Design",
  "Mobile Apps",
  "AI & Data",
  "Video Editing",
  "Laravel & PHP",
  "Telebirr Integration",
  "Graphic Design",
];

type SearchMode = "jobs" | "talent";

export const HeroSearchBar: React.FC<HeroSearchBarProps> = ({
  darkMode,
  isAuthenticated,
  categories,
  onNavigatePublic,
  onNavigateAuth,
}) => {
  const t = useTranslation();
  const [query, setQuery] = useState("");
  const [mode] = useState<SearchMode>("jobs");
  const [isOpen, setIsOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(RECENT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setRecentSearches(parsed.slice(0, 4));
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Press "/" to focus search bar
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      } else if (e.key === "Escape") {
        setIsOpen(false);
        inputRef.current?.blur();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const saveRecentSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    const updated = [clean, ...recentSearches.filter((s) => s.toLowerCase() !== clean.toLowerCase())].slice(0, 4);
    setRecentSearches(updated);
    try {
      localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage errors
    }
  };

  const clearRecentSearches = (e: React.MouseEvent) => {
    e.stopPropagation();
    setRecentSearches([]);
    try {
      localStorage.removeItem(RECENT_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const executeSearch = (customQuery?: string, overrideMode?: SearchMode) => {
    const activeMode = overrideMode || mode;
    const term = (customQuery ?? query).trim();
    if (term) saveRecentSearch(term);
    setIsOpen(false);

    if (activeMode === "talent") {
      // Hiring / browsing talent dashboard requires authentication
      const target = term
        ? `/dashboard/hiring?search=${encodeURIComponent(term)}`
        : "/dashboard/hiring";
      onNavigateAuth(target);
      return;
    }

    const params = new URLSearchParams();
    if (term) params.set("search", term);
    const qs = params.toString();
    onNavigatePublic(qs ? `/job-listings?${qs}` : "/job-listings");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeSearch();
  };

  const filteredSuggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return POPULAR_SKILLS.slice(0, 5);
    }
    const matchedCats = categories
      .filter((c) => c.title.toLowerCase().includes(q))
      .map((c) => c.title);
    const matchedSkills = POPULAR_SKILLS.filter((s) => s.toLowerCase().includes(q));
    return Array.from(new Set([...matchedCats, ...matchedSkills])).slice(0, 6);
  }, [query, categories]);

  return (
    <div ref={containerRef} className="relative max-w-2xl mb-6 z-30">
      {/* Main Search Input Bar */}
      <form
        onSubmit={handleSubmit}
        className={`flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2 rounded-2xl border backdrop-blur-xl transition-all duration-200 ${
          darkMode
            ? "bg-slate-900/85 border-white/15 focus-within:border-cyan-400/70 shadow-[0_12px_40px_rgba(0,0,0,0.55)]"
            : "bg-white/95 border-slate-200 focus-within:border-cyan-500 shadow-[0_12px_40px_rgba(6,182,212,0.12)]"
        }`}
      >
        <div className="flex items-center flex-1 gap-3 px-3 py-2">
          <Search className="w-5 h-5 text-cyan-500 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onFocus={() => setIsOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            placeholder={
              mode === "talent"
                ? t.hero.searchPlaceholderTalent
                : t.hero.searchPlaceholderJobs
            }
            aria-label="Search freelance jobs or talent"
            className={`w-full bg-transparent text-sm sm:text-base outline-none ${
              darkMode
                ? "text-white placeholder:text-slate-400"
                : "text-slate-900 placeholder:text-slate-400"
            }`}
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className={`cursor-pointer p-1 rounded-full transition-colors ${
                darkMode
                  ? "text-slate-400 hover:text-white hover:bg-white/10"
                  : "text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <MagneticButton className="shrink-0">
          <button
            type="submit"
            className="w-full sm:w-auto cursor-pointer inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-600 hover:from-cyan-400 hover:to-sky-500 px-6 py-3 text-sm sm:text-base font-semibold text-white shadow-lg shadow-cyan-500/25 transition-all duration-200 shrink-0"
          >
            {mode === "talent" && !isAuthenticated && <Lock className="w-4 h-4" />}
            <span>
              {mode === "talent"
                ? isAuthenticated
                  ? t.hero.findTalent
                  : t.hero.signInToHire
                : t.hero.exploreJobs}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </MagneticButton>
      </form>

      {/* Autocomplete & Quick Actions Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.16 }}
            className={`absolute left-0 right-0 mt-2 rounded-2xl border p-3 backdrop-blur-2xl shadow-2xl ${
              darkMode
                ? "bg-slate-950/95 border-white/15 text-white"
                : "bg-white/98 border-slate-200 text-slate-900"
            }`}
          >
            {/* Recent Searches */}
            {recentSearches.length > 0 && !query.trim() && (
              <div className="mb-3 pb-3 border-b border-slate-200/70 dark:border-white/10">
                <div className="flex items-center justify-between px-2 mb-1.5">
                  <span
                    className={`text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 ${
                      darkMode ? "text-slate-400" : "text-slate-500"
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5 text-cyan-500" /> {t.hero.recentSearches}
                  </span>
                  <button
                    type="button"
                    onClick={clearRecentSearches}
                    className="cursor-pointer text-xs text-cyan-500 hover:underline"
                  >
                    {t.hero.clear}
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 px-1">
                  {recentSearches.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => executeSearch(item)}
                      className={`cursor-pointer inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                        darkMode
                          ? "border-white/10 bg-white/5 text-slate-200 hover:border-cyan-400/50"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:border-cyan-500/50"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Matching Skills & Categories */}
            <div className="mb-2">
              <div className="px-2 mb-1.5">
                <span
                  className={`text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 ${
                    darkMode ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-cyan-500" />
                  {query.trim() ? t.hero.matchingSuggestions : t.hero.trendingSkills}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                {filteredSuggestions.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => executeSearch(item)}
                    className={`cursor-pointer flex items-center justify-between px-3 py-2 rounded-xl text-sm text-left transition-colors ${
                      darkMode
                        ? "hover:bg-cyan-500/10 text-slate-200"
                        : "hover:bg-cyan-50 text-slate-700"
                    }`}
                  >
                    <span className="truncate">{item}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-cyan-500 shrink-0 opacity-70" />
                  </button>
                ))}
              </div>
            </div>

            {/* Auth-Gated Quick Actions */}
            <div className="pt-2.5 mt-2 border-t border-slate-200/70 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 px-1">
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onNavigateAuth("/post-job");
                }}
                className={`cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  darkMode
                    ? "bg-white/5 hover:bg-cyan-500/15 text-cyan-300"
                    : "bg-cyan-50 hover:bg-cyan-100 text-cyan-700"
                }`}
              >
                {!isAuthenticated && <Lock className="w-3 h-3" />}
                <span>{t.hero.postAJob}</span>
                {!isAuthenticated && (
                  <span className="opacity-75 font-normal">• {t.hero.signInRequired}</span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onNavigateAuth("/dashboard/freelancer");
                }}
                className={`cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  darkMode
                    ? "bg-white/5 hover:bg-cyan-500/15 text-slate-300"
                    : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                }`}
              >
                {!isAuthenticated && <Lock className="w-3 h-3 text-cyan-500" />}
                <span>{t.hero.myDashboard}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
