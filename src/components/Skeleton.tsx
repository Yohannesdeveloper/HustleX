import React from "react";

interface SkeletonProps {
  className?: string;
  darkMode?: boolean;
}

/**
 * Base shimmer skeleton block with a left-to-right gradient sweep.
 */
export const Skeleton: React.FC<SkeletonProps> = ({
  className = "",
  darkMode,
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
 * Reusable grid/list of card skeletons for applications, freelancers, jobs, etc.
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

interface ProfilePageSkeletonProps {
  darkMode?: boolean;
}

/**
 * Full-page shimmer skeleton for freelancer, client, and company profiles.
 */
export const ProfilePageSkeleton: React.FC<ProfilePageSkeletonProps> = ({
  darkMode,
}) => {
  return (
    <div
      className={`min-h-screen px-4 sm:px-6 lg:px-8 py-10 ${
        darkMode ? "bg-gray-950" : "bg-gray-50"
      }`}
    >
      <div className="max-w-5xl mx-auto space-y-6">
        <div
          className={`rounded-3xl border p-6 sm:p-8 ${
            darkMode
              ? "bg-slate-900/40 border-slate-800/80"
              : "bg-white border-slate-200"
          }`}
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <Skeleton
              darkMode={darkMode}
              className="w-24 h-24 rounded-full shrink-0"
            />
            <div className="flex-1 w-full space-y-3">
              <Skeleton darkMode={darkMode} className="h-7 w-56 max-w-full" />
              <Skeleton darkMode={darkMode} className="h-4 w-40 max-w-full" />
              <div className="flex flex-wrap gap-2 pt-1">
                <Skeleton darkMode={darkMode} className="h-6 w-24 rounded-full" />
                <Skeleton darkMode={darkMode} className="h-6 w-28 rounded-full" />
                <Skeleton darkMode={darkMode} className="h-6 w-20 rounded-full" />
              </div>
            </div>
            <Skeleton darkMode={darkMode} className="h-10 w-32 rounded-xl shrink-0" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div
              className={`rounded-3xl border p-6 space-y-3 ${
                darkMode
                  ? "bg-slate-900/40 border-slate-800/80"
                  : "bg-white border-slate-200"
              }`}
            >
              <Skeleton darkMode={darkMode} className="h-5 w-40" />
              <Skeleton darkMode={darkMode} className="h-3.5 w-full" />
              <Skeleton darkMode={darkMode} className="h-3.5 w-11/12" />
              <Skeleton darkMode={darkMode} className="h-3.5 w-3/4" />
            </div>
            <div
              className={`rounded-3xl border p-6 space-y-4 ${
                darkMode
                  ? "bg-slate-900/40 border-slate-800/80"
                  : "bg-white border-slate-200"
              }`}
            >
              <Skeleton darkMode={darkMode} className="h-5 w-48" />
              <Skeleton darkMode={darkMode} className="h-20 w-full rounded-2xl" />
              <Skeleton darkMode={darkMode} className="h-20 w-full rounded-2xl" />
            </div>
          </div>

          <div
            className={`rounded-3xl border p-6 space-y-4 h-fit ${
              darkMode
                ? "bg-slate-900/40 border-slate-800/80"
                : "bg-white border-slate-200"
            }`}
          >
            <Skeleton darkMode={darkMode} className="h-5 w-32" />
            <Skeleton darkMode={darkMode} className="h-12 w-full rounded-xl" />
            <Skeleton darkMode={darkMode} className="h-12 w-full rounded-xl" />
            <Skeleton darkMode={darkMode} className="h-12 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
};

interface TableSkeletonProps {
  rows?: number;
  darkMode?: boolean;
}

/**
 * Shimmer skeleton for admin / management table views.
 */
export const TableSkeleton: React.FC<TableSkeletonProps> = ({
  rows = 6,
  darkMode,
}) => {
  return (
    <div className="space-y-3 p-4">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className={`flex items-center justify-between gap-4 p-4 rounded-xl border ${
            darkMode
              ? "bg-white/[0.02] border-white/10"
              : "bg-gray-50/70 border-gray-200/70"
          }`}
        >
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <Skeleton
              darkMode={darkMode}
              className="w-10 h-10 rounded-full shrink-0"
            />
            <div className="flex-1 space-y-2">
              <Skeleton darkMode={darkMode} className="h-4 w-48 max-w-full" />
              <Skeleton darkMode={darkMode} className="h-3 w-32 max-w-full" />
            </div>
          </div>
          <Skeleton darkMode={darkMode} className="h-6 w-20 rounded-full hidden sm:block" />
          <Skeleton darkMode={darkMode} className="h-8 w-24 rounded-lg shrink-0" />
        </div>
      ))}
    </div>
  );
};
