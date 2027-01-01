import React from "react";
import { useTranslation } from "../hooks/useTranslation";
import {
  ACHIEVEMENT_BADGES,
  BLACK_CROWN_BADGE,
  getAchievementBadge,
  getNextAchievementBadge,
} from "../utils/achievementBadges";

interface AchievementBadgeProps {
  completedWorks?: number | null;
  specialBadge?: string | null;
  fullName?: string;
  darkMode?: boolean;
  size?: "xs" | "sm" | "md" | "lg";
  showLabel?: boolean;
  className?: string;
}

const sizeClasses: Record<NonNullable<AchievementBadgeProps["size"]>, string> = {
  xs: "w-4 h-4",
  sm: "w-5 h-5",
  md: "w-6 h-6",
  lg: "w-8 h-8",
};

const pillIconSizeClasses: Record<NonNullable<AchievementBadgeProps["size"]>, string> = {
  xs: "w-3 h-3",
  sm: "w-3.5 h-3.5",
  md: "w-4 h-4",
  lg: "w-5 h-5",
};

const pillSizeClasses: Record<NonNullable<AchievementBadgeProps["size"]>, string> = {
  xs: "px-1.5 py-0.5 text-[10px] gap-1",
  sm: "px-2 py-0.5 text-[11px] gap-1",
  md: "px-2.5 py-0.5 text-[11px] gap-1.5",
  lg: "px-2.5 py-1 text-xs gap-1.5",
};

/**
 * Displays the freelancer's earned star achievement badge based on delivered
 * works or assigned special badge. Renders nothing if none applies.
 */
export const AchievementBadge: React.FC<AchievementBadgeProps> = ({
  completedWorks = 0,
  specialBadge,
  fullName,
  darkMode = true,
  size = "sm",
  showLabel = true,
  className = "",
}) => {
  const count = Math.max(0, Math.floor(Number(completedWorks) || 0));
  const badge = getAchievementBadge(count, { specialBadge, fullName });
  if (!badge) return null;

  const tooltip =
    badge.id === "black"
      ? `${badge.name} (${badge.colorLabel}) • ${badge.description}`
      : `${badge.name} (${badge.colorLabel}) • ${count} works delivered`;

  if (!showLabel) {
    return (
      <span
        title={tooltip}
        aria-label={tooltip}
        className={`inline-flex items-center justify-center shrink-0 ${className}`}
      >
        <img
          src={badge.image}
          alt={`${badge.colorLabel} - ${badge.name}`}
          className={`${sizeClasses[size]} object-contain select-none`}
          style={{ filter: `drop-shadow(0 0 6px ${badge.glowColor})` }}
          loading="lazy"
        />
      </span>
    );
  }

  return (
    <span
      title={tooltip}
      aria-label={tooltip}
      className={`inline-flex items-center rounded-full border font-semibold whitespace-nowrap ${
        pillSizeClasses[size]
      } ${darkMode ? badge.pillDarkClass : badge.pillLightClass} ${className}`}
    >
      <img
        src={badge.image}
        alt={`${badge.colorLabel} - ${badge.name}`}
        className={`${pillIconSizeClasses[size]} object-contain shrink-0 select-none`}
        style={{ filter: `drop-shadow(0 0 5px ${badge.glowColor})` }}
        loading="lazy"
      />
      <span>{badge.name}</span>
      {badge.id !== "black" && count > 0 && (
        <span className="opacity-75">({count})</span>
      )}
    </span>
  );
};

interface AchievementBadgesCardProps {
  completedWorks?: number | null;
  specialBadge?: string | null;
  fullName?: string;
  darkMode?: boolean;
  className?: string;
}

const ALL_BADGE_TIERS = [...ACHIEVEMENT_BADGES, BLACK_CROWN_BADGE];

const formatTierRequirement = (tier: (typeof ALL_BADGE_TIERS)[number]) => {
  if (tier.id === "black") return "exclusive";
  if (tier.maxWorks !== null) return `${tier.minWorks}–${tier.maxWorks}`;
  return `${tier.minWorks}+`;
};

/**
 * Full achievement showcase card displaying all 5 star tiers plus the
 * exclusive Black Star tier, with tier names and requirements beside each badge.
 */
export const AchievementBadgesCard: React.FC<AchievementBadgesCardProps> = ({
  completedWorks = 0,
  specialBadge,
  fullName,
  darkMode = true,
  className = "",
}) => {
  const t = useTranslation();
  const count = Math.max(0, Math.floor(Number(completedWorks) || 0));
  const current = getAchievementBadge(count, { specialBadge, fullName });
  const next = current?.id === "black" ? null : getNextAchievementBadge(count);

  const progressPercent =
    current?.id === "black"
      ? 100
      : next
        ? Math.min(100, Math.round((count / next.minWorks) * 100))
        : 100;

  return (
    <div
      className={`rounded-2xl border p-5 ${
        darkMode
          ? "bg-slate-900/60 border-slate-800 text-slate-100"
          : "bg-white border-slate-200 text-slate-900"
      } ${className}`}
    >
      <div className="flex items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-sm font-bold tracking-tight">{t.components?.achievementBadges || "Achievement Badges"}</h3>
          <p className={`text-xs ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
            {current?.id === "black"
              ? "The Creator 👑"
              : `${count} delivered ${count === 1 ? "work" : "works"}${
                  current ? ` • Current: ${current.name} (${current.colorLabel})` : " • Deliver 3 works for Green Star"
                }`}
          </p>
        </div>
        {current && (
          <img
            src={current.image}
            alt={current.colorLabel}
            className="w-8 h-8 object-contain shrink-0"
            style={{ filter: `drop-shadow(0 0 8px ${current.glowColor})` }}
          />
        )}
      </div>

      {/* Progress to next milestone */}
      <div className="mb-4">
        <div className={`flex justify-between text-[11px] font-medium mb-1.5 ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
          <span>
            {current?.id === "black"
              ? "Highest exclusive badge"
              : next
                ? `Next: ${next.name} (${next.colorLabel} • ${next.minWorks}+)`
                : "All 5 badges unlocked!"}
          </span>
          <span>
            {current?.id === "black" ? "★" : next ? `${count}/${next.minWorks}` : `${count}/21+`}
          </span>
        </div>
        <div className={`w-full h-2 rounded-full overflow-hidden ${darkMode ? "bg-slate-800" : "bg-slate-200"}`}>
          <div
            className={
              current?.id === "black"
                ? "h-full rounded-full bg-gradient-to-r from-zinc-700 via-amber-400 to-amber-300 transition-all duration-500"
                : "h-full rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 via-red-500 via-blue-500 to-pink-500 transition-all duration-500"
            }
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* All star tiers listed with badge icon and name side-by-side */}
      <div className="flex flex-col gap-2">
        {ALL_BADGE_TIERS.map((tier) => {
          const unlocked =
            tier.id === "black"
              ? current?.id === "black"
              : current?.id === "black" || count >= tier.minWorks || current?.id === tier.id;
          const isCurrent = current?.id === tier.id;
          const requirement = formatTierRequirement(tier);

          return (
            <div
              key={tier.id}
              title={
                tier.id === "black"
                  ? `${tier.colorLabel} — ${tier.name} (exclusive)`
                  : `${tier.colorLabel} — ${tier.name} (${requirement} delivered works)`
              }
              className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border transition-all ${
                isCurrent
                  ? darkMode
                    ? tier.pillDarkClass
                    : tier.pillLightClass
                  : unlocked
                    ? darkMode
                      ? "bg-slate-800/60 border-slate-700/80 text-slate-100"
                      : "bg-slate-50 border-slate-200 text-slate-900"
                    : darkMode
                      ? "bg-slate-900/40 border-slate-800/60 text-slate-400 opacity-55 grayscale"
                      : "bg-slate-50/70 border-slate-200/70 text-slate-500 opacity-55 grayscale"
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={tier.image}
                  alt={`${tier.colorLabel} - ${tier.name}`}
                  className="w-5 h-5 object-contain shrink-0 select-none"
                  style={unlocked ? { filter: `drop-shadow(0 0 5px ${tier.glowColor})` } : undefined}
                />
                <div className="min-w-0 text-left">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-bold leading-tight truncate">
                      {tier.name}
                    </span>
                    {isCurrent && (
                      <span
                        className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full border ${
                          darkMode
                            ? "border-current/30 bg-white/10"
                            : "border-current/25 bg-black/5"
                        }`}
                      >
                        Current
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] opacity-75 leading-tight block">
                    {tier.colorLabel}
                  </span>
                </div>
              </div>

              <span className="text-[11px] font-semibold opacity-80 shrink-0 tabular-nums">
                ({requirement})
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AchievementBadge;
