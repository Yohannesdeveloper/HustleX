import React from "react";

interface SkeletonProps {
  className?: string;
  darkMode?: boolean;
  style?: React.CSSProperties;
}

/**
 * Base shimmer skeleton block with a left-to-right gradient sweep.
 */
export const Skeleton: React.FC<SkeletonProps> = ({
  className = "",
  darkMode,
  style,
}) => {
  const tone =
    darkMode === true
      ? "bg-white/[0.08] skeleton-shimmer-dark"
      : darkMode === false
        ? "bg-gray-200/80"
        : "bg-gray-200/80 dark:bg-white/[0.08]";

  return (
    <div
      aria-hidden="true"
      style={style}
      className={`skeleton-shimmer rounded-lg ${tone} ${className}`}
    />
  );
};

interface CardListSkeletonProps {
  count?: number;
  darkMode?: boolean;
  columns?: string;
  showAvatar?: boolean;
  showFooter?: boolean;
}

/**
 * Reusable grid/list of card skeletons for generic card lists.
 */
export const CardListSkeleton: React.FC<CardListSkeletonProps> = ({
  count = 6,
  darkMode,
  columns = "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
  showAvatar = true,
  showFooter = true,
}) => {
  return (
    <div className={`grid ${columns} gap-5`}>
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className={`rounded-2xl border p-5 space-y-4 ${
            darkMode
              ? "bg-white/[0.03] border-white/10"
              : "bg-white border-gray-200/80 shadow-sm"
          }`}
        >
          <div className="flex items-start gap-3.5">
            {showAvatar && (
              <Skeleton
                darkMode={darkMode}
                className="w-12 h-12 rounded-full shrink-0"
              />
            )}
            <div className="flex-1 min-w-0 space-y-2">
              <Skeleton darkMode={darkMode} className="h-4 w-3/4" />
              <Skeleton darkMode={darkMode} className="h-3 w-1/2" />
            </div>
            <Skeleton darkMode={darkMode} className="h-6 w-16 rounded-full shrink-0" />
          </div>

          <div className="space-y-2">
            <Skeleton darkMode={darkMode} className="h-3 w-full" />
            <Skeleton darkMode={darkMode} className="h-3 w-5/6" />
          </div>

          <div className="flex flex-wrap gap-2">
            <Skeleton darkMode={darkMode} className="h-6 w-16 rounded-full" />
            <Skeleton darkMode={darkMode} className="h-6 w-20 rounded-full" />
            <Skeleton darkMode={darkMode} className="h-6 w-14 rounded-full" />
          </div>

          {showFooter && (
            <div
              className={`pt-3 border-t flex items-center justify-between gap-3 ${
                darkMode ? "border-white/10" : "border-gray-100"
              }`}
            >
              <Skeleton darkMode={darkMode} className="h-4 w-24" />
              <Skeleton darkMode={darkMode} className="h-9 w-28 rounded-xl" />
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

interface FreelancerCardGridSkeletonProps {
  count?: number;
  darkMode?: boolean;
  columns?: string;
  compact?: boolean;
}

/**
 * Centered vertical freelancer card skeleton matching FindFreelancersTab and HomeFinal category cards.
 */
export const FreelancerCardGridSkeleton: React.FC<FreelancerCardGridSkeletonProps> = ({
  count = 6,
  darkMode,
  columns = "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
  compact = false,
}) => {
  return (
    <div className={`grid ${columns} ${compact ? "gap-3.5" : "gap-4 sm:gap-5"}`}>
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className={`relative rounded-2xl border ${compact ? "p-3.5" : "p-5"} flex flex-col items-center text-center ${
            darkMode
              ? "bg-white/[0.03] border-white/10"
              : "bg-white border-gray-200/80 shadow-sm"
          }`}
        >
          {compact && (
            <Skeleton
              darkMode={darkMode}
              className="absolute top-2 right-2 w-7 h-7 rounded-full"
            />
          )}
          <Skeleton
            darkMode={darkMode}
            className={`${compact ? "w-12 h-12 md:w-14 md:h-14 rounded-xl mb-2" : "w-16 h-16 rounded-2xl mb-3"}`}
          />
          {!compact && (
            <Skeleton darkMode={darkMode} className="h-5 w-24 rounded-full mb-3" />
          )}
          <Skeleton darkMode={darkMode} className="h-4 w-32 mb-1.5" />
          <Skeleton darkMode={darkMode} className="h-3 w-24 mb-1.5" />
          {!compact && (
            <div className="flex items-center justify-center gap-1 mt-1 mb-2">
              {Array.from({ length: 5 }).map((_, starIdx) => (
                <Skeleton key={starIdx} darkMode={darkMode} className="w-3 h-3 rounded-sm" />
              ))}
            </div>
          )}
          <Skeleton darkMode={darkMode} className="h-3 w-28 mb-2.5" />

          <div className="flex flex-wrap justify-center gap-1.5 mb-3">
            <Skeleton darkMode={darkMode} className="h-5 w-14 rounded-full" />
            <Skeleton darkMode={darkMode} className="h-5 w-16 rounded-full" />
            <Skeleton darkMode={darkMode} className="h-5 w-12 rounded-full" />
          </div>

          {compact ? (
            <>
              <Skeleton darkMode={darkMode} className="h-4 w-16 mb-2.5" />
              <div
                className={`pt-2 border-t w-full flex items-center justify-center gap-2 ${
                  darkMode ? "border-cyan-500/10" : "border-gray-100"
                }`}
              >
                <Skeleton darkMode={darkMode} className="h-7 w-20 rounded-lg" />
                <Skeleton darkMode={darkMode} className="h-7 w-24 rounded-lg" />
              </div>
            </>
          ) : (
            <Skeleton darkMode={darkMode} className="h-9 w-full rounded-xl mt-auto" />
          )}
        </div>
      ))}
    </div>
  );
};

interface JobRowSkeletonProps {
  count?: number;
  darkMode?: boolean;
  showActions?: number;
}

/**
 * Horizontal single-column job/application row skeleton matching Joblistings, Hiringdashboard,
 * FreelancingDashboard, and JobModeration.
 */
export const JobRowSkeleton: React.FC<JobRowSkeletonProps> = ({
  count = 4,
  darkMode,
  showActions = 2,
}) => {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className={`rounded-2xl border p-5 ${
            darkMode
              ? "bg-white/[0.03] border-white/10"
              : "bg-white border-gray-200/80 shadow-sm"
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex-1 min-w-0 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <Skeleton darkMode={darkMode} className="h-5 w-2/5 min-w-[160px]" />
                <Skeleton darkMode={darkMode} className="h-5 w-16 rounded-full shrink-0" />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Skeleton darkMode={darkMode} className="h-3.5 w-24" />
                <Skeleton darkMode={darkMode} className="h-3.5 w-28" />
                <Skeleton darkMode={darkMode} className="h-3.5 w-20" />
                <Skeleton darkMode={darkMode} className="h-3.5 w-24" />
              </div>
              <div className="space-y-1.5">
                <Skeleton darkMode={darkMode} className="h-3 w-full" />
                <Skeleton darkMode={darkMode} className="h-3 w-4/5" />
              </div>
            </div>
            {showActions > 0 && (
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
                {Array.from({ length: showActions }).map((_, btnIdx) => (
                  <Skeleton
                    key={btnIdx}
                    darkMode={darkMode}
                    className="h-9 w-24 rounded-xl"
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

interface ProfilePageSkeletonProps {
  darkMode?: boolean;
  variant?: "freelancer" | "client" | "company";
}

/**
 * Full-page shimmer skeleton matching FreelancerProfilePage, ClientProfilePage, or CompanyProfile.
 */
export const ProfilePageSkeleton: React.FC<ProfilePageSkeletonProps> = ({
  darkMode,
  variant = "freelancer",
}) => {
  if (variant === "company") {
    return (
      <div className={`min-h-screen ${darkMode ? "bg-black" : "bg-slate-50"}`}>
        {/* Sticky Header */}
        <div
          className={`border-b ${
            darkMode ? "bg-black/80 border-cyan-500/20" : "bg-white/80 border-slate-200/60"
          }`}
        >
          <div className="max-w-4xl mx-auto px-6 py-4 flex items-center gap-4">
            <Skeleton darkMode={darkMode} className="w-9 h-9 rounded-xl" />
            <Skeleton darkMode={darkMode} className="h-7 w-48" />
          </div>
        </div>

        {/* Form Cards */}
        <div className="max-w-4xl mx-auto px-6 py-8 space-y-8">
          {/* Logo Card */}
          <div
            className={`rounded-2xl border p-6 space-y-6 ${
              darkMode ? "bg-black/50 border-cyan-500/20" : "bg-white border-slate-200"
            }`}
          >
            <Skeleton darkMode={darkMode} className="h-6 w-40" />
            <div className="flex items-center gap-6">
              <Skeleton darkMode={darkMode} className="w-24 h-24 rounded-xl shrink-0" />
              <div className="flex-1 space-y-3">
                <Skeleton darkMode={darkMode} className="h-4 w-44" />
                <Skeleton darkMode={darkMode} className="h-3.5 w-72 max-w-full" />
                <Skeleton darkMode={darkMode} className="h-9 w-32 rounded-xl" />
              </div>
            </div>
          </div>

          {/* Company Information Form Card */}
          <div
            className={`rounded-2xl border p-6 space-y-6 ${
              darkMode ? "bg-black/50 border-cyan-500/20" : "bg-white border-slate-200"
            }`}
          >
            <Skeleton darkMode={darkMode} className="h-6 w-52" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2 space-y-2">
                <Skeleton darkMode={darkMode} className="h-4 w-40" />
                <Skeleton darkMode={darkMode} className="h-12 w-full rounded-xl" />
              </div>
              <div className="space-y-2">
                <Skeleton darkMode={darkMode} className="h-4 w-24" />
                <Skeleton darkMode={darkMode} className="h-12 w-full rounded-xl" />
              </div>
              <div className="space-y-2">
                <Skeleton darkMode={darkMode} className="h-4 w-24" />
                <Skeleton darkMode={darkMode} className="h-12 w-full rounded-xl" />
              </div>
              <div className="md:col-span-2 space-y-2">
                <Skeleton darkMode={darkMode} className="h-4 w-32" />
                <Skeleton darkMode={darkMode} className="h-28 w-full rounded-xl" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isClient = variant === "client";

  return (
    <div
      className={`min-h-screen pb-20 ${
        darkMode ? (isClient ? "bg-gray-950" : "bg-[#090f1e]") : isClient ? "bg-gray-50" : "bg-slate-50"
      }`}
    >
      {/* Top Hero Banner */}
      <div
        className={`w-full relative ${
          isClient ? "h-48 md:h-64" : "h-64 md:h-80"
        } ${darkMode ? "bg-slate-900/90" : "bg-slate-200/80"}`}
      >
        <div className="max-w-7xl mx-auto px-6 h-full flex items-start pt-6">
          <Skeleton darkMode={darkMode} className="h-10 w-28 rounded-full" />
        </div>
      </div>

      {/* Main 3-Column Grid overlapping banner */}
      <div className={`max-w-7xl mx-auto px-6 relative z-10 ${isClient ? "-mt-20" : "-mt-24 md:-mt-32"}`}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Sticky Profile Sidebar Card */}
          <div className="lg:col-span-1 space-y-6">
            <div
              className={`rounded-3xl border p-6 sm:p-8 ${
                darkMode
                  ? "bg-slate-900/70 border-slate-800/80"
                  : "bg-white border-slate-200 shadow-sm"
              }`}
            >
              <div
                className={`flex flex-col items-center text-center pb-6 border-b ${
                  darkMode ? "border-slate-800" : "border-slate-200"
                }`}
              >
                <Skeleton
                  darkMode={darkMode}
                  className={
                    isClient
                      ? "w-28 h-28 rounded-3xl mb-4"
                      : "w-32 h-32 rounded-[2rem] mb-4"
                  }
                />
                {!isClient && (
                  <Skeleton darkMode={darkMode} className="h-6 w-24 rounded-full mb-4" />
                )}
                <Skeleton darkMode={darkMode} className="h-7 w-48 mb-2" />
                <Skeleton darkMode={darkMode} className="h-6 w-36 rounded-full mb-3" />
                <Skeleton darkMode={darkMode} className="h-4 w-28" />
                {!isClient && (
                  <Skeleton darkMode={darkMode} className="h-12 w-full rounded-2xl mt-6" />
                )}
              </div>

              <div className="pt-6 space-y-4">
                <div className="flex justify-between">
                  <Skeleton darkMode={darkMode} className="h-4 w-24" />
                  <Skeleton darkMode={darkMode} className="h-4 w-20" />
                </div>
                <div className="flex justify-between">
                  <Skeleton darkMode={darkMode} className="h-4 w-28" />
                  <Skeleton darkMode={darkMode} className="h-4 w-16" />
                </div>
                <div className="flex justify-between">
                  <Skeleton darkMode={darkMode} className="h-4 w-24" />
                  <Skeleton darkMode={darkMode} className="h-4 w-24" />
                </div>
              </div>
            </div>
          </div>

          {/* Right Main Content Column (2/3) */}
          <div className="lg:col-span-2 space-y-6">
            <div
              className={`rounded-3xl border p-6 sm:p-8 space-y-4 ${
                darkMode
                  ? "bg-slate-900/70 border-slate-800/80"
                  : "bg-white border-slate-200 shadow-sm"
              }`}
            >
              <Skeleton darkMode={darkMode} className="h-6 w-44" />
              <Skeleton darkMode={darkMode} className="h-4 w-full" />
              <Skeleton darkMode={darkMode} className="h-4 w-11/12" />
              <Skeleton darkMode={darkMode} className="h-4 w-4/5" />
            </div>

            <div
              className={`rounded-3xl border p-6 sm:p-8 space-y-4 ${
                darkMode
                  ? "bg-slate-900/70 border-slate-800/80"
                  : "bg-white border-slate-200 shadow-sm"
              }`}
            >
              <Skeleton darkMode={darkMode} className="h-6 w-48" />
              {isClient ? (
                <div className="space-y-3">
                  <Skeleton darkMode={darkMode} className="h-24 w-full rounded-2xl" />
                  <Skeleton darkMode={darkMode} className="h-24 w-full rounded-2xl" />
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <Skeleton darkMode={darkMode} className="h-8 w-24 rounded-full" />
                  <Skeleton darkMode={darkMode} className="h-8 w-28 rounded-full" />
                  <Skeleton darkMode={darkMode} className="h-8 w-20 rounded-full" />
                  <Skeleton darkMode={darkMode} className="h-8 w-32 rounded-full" />
                  <Skeleton darkMode={darkMode} className="h-8 w-24 rounded-full" />
                </div>
              )}
            </div>

            {!isClient && (
              <div
                className={`rounded-3xl border p-6 sm:p-8 space-y-4 ${
                  darkMode
                    ? "bg-slate-900/70 border-slate-800/80"
                    : "bg-white border-slate-200 shadow-sm"
                }`}
              >
                <Skeleton darkMode={darkMode} className="h-6 w-40" />
                <Skeleton darkMode={darkMode} className="h-20 w-full rounded-2xl" />
                <Skeleton darkMode={darkMode} className="h-20 w-full rounded-2xl" />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

interface TableSkeletonProps {
  rows?: number;
  darkMode?: boolean;
  headers?: string[];
  variant?: "freelancers" | "subscriptions" | "default";
}

/**
 * Shimmer skeleton matching real admin <table> layouts.
 */
export const TableSkeleton: React.FC<TableSkeletonProps> = ({
  rows = 6,
  darkMode,
  headers,
  variant = "default",
}) => {
  const defaultHeaders =
    variant === "freelancers"
      ? ["Freelancer", "Primary Skill", "Location", "Completed", "Joined", "Actions"]
      : variant === "subscriptions"
        ? ["User", "Plan", "Price", "Requested At", "Receipt", "Actions"]
        : ["Name", "Status", "Details", "Date", "Actions"];

  const cols = headers && headers.length > 0 ? headers : defaultHeaders;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr
            className={`text-[11px] font-bold uppercase tracking-wider border-b ${
              darkMode
                ? "bg-white/[0.03] border-cyan-500/20 text-cyan-300"
                : "bg-slate-50 border-slate-200 text-slate-600"
            }`}
          >
            {cols.map((h, i) => (
              <th
                key={h}
                className={`py-3.5 px-5 ${
                  i === cols.length - 1 && variant === "freelancers" ? "text-right" : ""
                }`}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className={`divide-y ${darkMode ? "divide-white/10" : "divide-slate-100"}`}>
          {Array.from({ length: rows }).map((_, idx) => (
            <tr key={idx}>
              <td className="py-4 px-5">
                <div className="flex items-center gap-3">
                  {variant !== "subscriptions" && (
                    <Skeleton darkMode={darkMode} className="w-10 h-10 rounded-full shrink-0" />
                  )}
                  <div className="space-y-2 min-w-0">
                    <Skeleton darkMode={darkMode} className="h-4 w-32" />
                    <Skeleton darkMode={darkMode} className="h-3 w-44" />
                  </div>
                </div>
              </td>
              <td className="py-4 px-5">
                <Skeleton darkMode={darkMode} className="h-6 w-24 rounded-full" />
              </td>
              <td className="py-4 px-5">
                <Skeleton darkMode={darkMode} className="h-4 w-24" />
              </td>
              <td className="py-4 px-5">
                <Skeleton darkMode={darkMode} className="h-4 w-16" />
              </td>
              {cols.length >= 6 && (
                <td className="py-4 px-5">
                  {variant === "subscriptions" ? (
                    <div className="flex items-center gap-2">
                      <Skeleton darkMode={darkMode} className="w-11 h-11 rounded-lg shrink-0" />
                      <Skeleton darkMode={darkMode} className="h-4 w-12" />
                    </div>
                  ) : (
                    <Skeleton darkMode={darkMode} className="h-4 w-20" />
                  )}
                </td>
              )}
              <td className="py-4 px-5">
                <div className={`flex items-center gap-2 ${variant === "freelancers" ? "justify-end" : ""}`}>
                  <Skeleton darkMode={darkMode} className="h-8 w-20 rounded-lg" />
                  {variant === "subscriptions" && (
                    <Skeleton darkMode={darkMode} className="h-8 w-20 rounded-lg" />
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
