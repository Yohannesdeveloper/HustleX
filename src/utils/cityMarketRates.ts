export interface CityLocationStat {
  location: string;
  opportunities: number;
  avgSalary: number;
}

interface CityBenchmark {
  name: string;
  aliases: string[];
  /** Baseline monthly/project ETB rate reflecting local market & urban cost-of-living tier */
  baseRate: number;
}

const ETHIOPIAN_CITY_BENCHMARKS: CityBenchmark[] = [
  { name: "Addis Ababa", aliases: ["addis ababa", "addis", "a.a"], baseRate: 55000 },
  { name: "Adama", aliases: ["adama", "nazret", "nazareth"], baseRate: 40000 },
  { name: "Dire Dawa", aliases: ["dire dawa", "diredawa"], baseRate: 38000 },
  { name: "Hawassa", aliases: ["hawassa", "awasa"], baseRate: 34000 },
  { name: "Bahir Dar", aliases: ["bahir dar", "bahirdar"], baseRate: 32000 },
  { name: "Mekelle", aliases: ["mekelle", "mekele"], baseRate: 31000 },
  { name: "Jimma", aliases: ["jimma"], baseRate: 29000 },
  { name: "Gondar", aliases: ["gondar"], baseRate: 28000 },
];

const parseJobBudget = (job: any): number => {
  const raw = job?.budget ?? job?.salary ?? job?.minBudget ?? job?.maxBudget;
  if (typeof raw === "number" && Number.isFinite(raw) && raw > 0) return raw;
  if (typeof raw === "string") {
    const matches = raw.replace(/,/g, "").match(/\d+(\.\d+)?/g);
    if (matches && matches.length > 0) {
      const nums = matches.map(Number).filter((n) => Number.isFinite(n) && n > 0);
      if (nums.length >= 2) return Math.round((nums[0] + nums[1]) / 2);
      if (nums.length === 1) return Math.round(nums[0]);
    }
  }
  return 0;
};

const matchCity = (rawLocation: string): CityBenchmark | undefined => {
  const normalized = rawLocation.trim().toLowerCase();
  if (!normalized) return undefined;
  return ETHIOPIAN_CITY_BENCHMARKS.find((city) =>
    city.aliases.some((alias) => normalized.includes(alias))
  );
};

/**
 * Computes active opportunities and average ETB market rate per Ethiopian city
 * from real job listings, falling back to city-tier benchmarks when a city has
 * no priced listings yet.
 */
export function computeCityLocationStats(jobs: any[], limit = 6): CityLocationStat[] {
  const accumulators = new Map<string, { opportunities: number; totalBudget: number; validBudgets: number }>();
  for (const city of ETHIOPIAN_CITY_BENCHMARKS) {
    accumulators.set(city.name, { opportunities: 0, totalBudget: 0, validBudgets: 0 });
  }

  for (const job of jobs || []) {
    const rawLoc = String(job?.workLocation || job?.location || job?.city || "");
    const matched = matchCity(rawLoc);
    if (!matched) continue;
    const entry = accumulators.get(matched.name)!;
    entry.opportunities += 1;
    const budget = parseJobBudget(job);
    if (budget > 0) {
      entry.totalBudget += budget;
      entry.validBudgets += 1;
    }
  }

  return ETHIOPIAN_CITY_BENCHMARKS.map((city) => {
    const stats = accumulators.get(city.name)!;
    const avgSalary =
      stats.validBudgets > 0
        ? Math.round(stats.totalBudget / stats.validBudgets)
        : city.baseRate;
    return {
      location: city.name,
      opportunities: stats.opportunities,
      avgSalary,
    };
  })
    .sort((a, b) => b.opportunities - a.opportunities || b.avgSalary - a.avgSalary)
    .slice(0, limit);
}
