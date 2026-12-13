export type BadgeId = "green" | "yellow" | "red" | "blue" | "pink" | "black";

export interface AchievementBadgeTier {
  id: BadgeId;
  name: string;
  colorLabel: string;
  minWorks: number;
  maxWorks: number | null;
  image: string;
  description: string;
  accentClass: string;
  pillDarkClass: string;
  pillLightClass: string;
  glowColor: string;
}

export const ACHIEVEMENT_BADGES: AchievementBadgeTier[] = [
  {
    id: "green",
    name: "Beginner",
    colorLabel: "Green Star",
    minWorks: 3,
    maxWorks: 6,
    image: "/badges/star-green.png",
    description: "Achieved and delivered 3+ works",
    accentClass: "text-emerald-500",
    pillDarkClass: "bg-emerald-500/15 border-emerald-500/35 text-emerald-300",
    pillLightClass: "bg-emerald-50 border-emerald-200 text-emerald-700",
    glowColor: "rgba(16, 185, 129, 0.35)",
  },
  {
    id: "yellow",
    name: "Intermediate",
    colorLabel: "Yellow Star",
    minWorks: 7,
    maxWorks: 10,
    image: "/badges/star-yellow.png",
    description: "Achieved and delivered 7+ works",
    accentClass: "text-amber-500",
    pillDarkClass: "bg-amber-500/15 border-amber-500/35 text-amber-300",
    pillLightClass: "bg-amber-50 border-amber-200 text-amber-700",
    glowColor: "rgba(245, 158, 11, 0.35)",
  },
  {
    id: "red",
    name: "Advanced",
    colorLabel: "Red Star",
    minWorks: 11,
    maxWorks: 14,
    image: "/badges/star-red.png",
    description: "Achieved and delivered 11+ works",
    accentClass: "text-red-500",
    pillDarkClass: "bg-red-500/15 border-red-500/35 text-red-300",
    pillLightClass: "bg-red-50 border-red-200 text-red-700",
    glowColor: "rgba(239, 68, 68, 0.4)",
  },
  {
    id: "blue",
    name: "Expert",
    colorLabel: "Blue Star",
    minWorks: 15,
    maxWorks: 20,
    image: "/badges/star-blue.png",
    description: "Achieved and delivered 15+ works",
    accentClass: "text-blue-500",
    pillDarkClass: "bg-blue-500/15 border-blue-500/35 text-blue-300",
    pillLightClass: "bg-blue-50 border-blue-200 text-blue-700",
    glowColor: "rgba(59, 130, 246, 0.35)",
  },
  {
    id: "pink",
    name: "Master",
    colorLabel: "Pink Star",
    minWorks: 21,
    maxWorks: null,
    image: "/badges/star-pink.png",
    description: "Achieved and delivered 21+ works",
    accentClass: "text-pink-500",
    pillDarkClass: "bg-pink-500/15 border-pink-500/35 text-pink-300",
    pillLightClass: "bg-pink-50 border-pink-200 text-pink-700",
    glowColor: "rgba(236, 72, 153, 0.35)",
  },
];

export const BLACK_CROWN_BADGE: AchievementBadgeTier = {
  id: "black",
  name: "The Creator 👑",
  colorLabel: "Black Star",
  minWorks: 0,
  maxWorks: null,
  image: "/badges/star-black.png",
  description: "Exclusive Black Star badge — The Creator 👑",
  accentClass: "text-amber-400",
  pillDarkClass: "bg-zinc-900/90 border-amber-400/50 text-amber-300",
  pillLightClass: "bg-zinc-900 border-amber-500/60 text-amber-300",
  glowColor: "rgba(245, 197, 66, 0.55)",
};

export function getBadgeById(id?: string | null): AchievementBadgeTier | null {
  if (!id) return null;
  if (id === "black") return BLACK_CROWN_BADGE;
  return ACHIEVEMENT_BADGES.find((b) => b.id === id) || null;
}

/**
 * Named special badge assignments requested by the platform owner.
 * Explicit `specialBadge` on the user's DB profile takes precedence.
 */
function getAssignedBadgeForName(fullName?: string): BadgeId | null {
  if (!fullName) return null;
  const normalized = fullName.toLowerCase().replace(/\s+/g, " ").trim();
  if (
    (normalized.includes("yohannes") && normalized.includes("fikre")) ||
    normalized.includes("yohannesfikre")
  ) {
    return "black";
  }
  if (
    (normalized.includes("sofonias") || normalized.includes("sofonials")) &&
    normalized.includes("habteab")
  ) {
    return "green";
  }
  return null;
}

/**
 * Returns the highest achievement star badge earned for the given number of
 * completed/delivered works, or null if fewer than 3 works are completed.
 */
export function getAchievementBadge(
  completedWorks: number,
  options?: { specialBadge?: string | null; fullName?: string }
): AchievementBadgeTier | null {
  const explicit = getBadgeById(options?.specialBadge);
  if (explicit) return explicit;

  const assignedId = getAssignedBadgeForName(options?.fullName);
  const count = Math.max(0, Math.floor(Number(completedWorks) || 0));

  let earned: AchievementBadgeTier | null = null;
  for (let i = ACHIEVEMENT_BADGES.length - 1; i >= 0; i--) {
    if (count >= ACHIEVEMENT_BADGES[i].minWorks) {
      earned = ACHIEVEMENT_BADGES[i];
      break;
    }
  }

  if (assignedId === "black") return BLACK_CROWN_BADGE;
  if (assignedId) {
    return earned || getBadgeById(assignedId);
  }
  return earned;
}

/**
 * Returns the next badge tier a freelancer can unlock, or null if they already
 * reached the highest tier (Pink Star — Master, 21+).
 */
export function getNextAchievementBadge(completedWorks: number): AchievementBadgeTier | null {
  const count = Math.max(0, Math.floor(Number(completedWorks) || 0));
  for (const tier of ACHIEVEMENT_BADGES) {
    if (count < tier.minWorks) {
      return tier;
    }
  }
  return null;
}
