export interface SavedJobSummary {
  id: string;
  title: string;
  company?: string;
  budget?: string;
  viewedAt?: string;
}

export interface SavedSearchEntry {
  id: string;
  query: string;
  filters?: Record<string, string>;
  createdAt: string;
}

const BOOKMARKS_KEY = "hustlex_bookmarked_jobs";
const RECENT_KEY = "hustlex_recently_viewed_jobs";
const SAVED_SEARCHES_KEY = "hustlex_saved_searches";

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function getBookmarkedJobs(): SavedJobSummary[] {
  return readJson<SavedJobSummary[]>(BOOKMARKS_KEY, []);
}

export function isJobBookmarked(jobId: string): boolean {
  return getBookmarkedJobs().some((j) => j.id === jobId);
}

export function toggleBookmarkedJob(job: SavedJobSummary): boolean {
  const list = getBookmarkedJobs();
  const exists = list.some((j) => j.id === job.id);
  const next = exists ? list.filter((j) => j.id !== job.id) : [job, ...list].slice(0, 50);
  writeJson(BOOKMARKS_KEY, next);
  return !exists;
}

export function getRecentlyViewedJobs(): SavedJobSummary[] {
  return readJson<SavedJobSummary[]>(RECENT_KEY, []);
}

export function recordViewedJob(job: SavedJobSummary): void {
  if (!job.id) return;
  const list = getRecentlyViewedJobs().filter((j) => j.id !== job.id);
  const next = [{ ...job, viewedAt: new Date().toISOString() }, ...list].slice(0, 8);
  writeJson(RECENT_KEY, next);
}

export function getSavedSearches(): SavedSearchEntry[] {
  return readJson<SavedSearchEntry[]>(SAVED_SEARCHES_KEY, []);
}

export function saveJobSearch(query: string, filters?: Record<string, string>): SavedSearchEntry[] {
  const trimmed = query.trim();
  const list = getSavedSearches().filter((s) => s.query.toLowerCase() !== trimmed.toLowerCase());
  const entry: SavedSearchEntry = {
    id: `${Date.now()}`,
    query: trimmed,
    filters,
    createdAt: new Date().toISOString(),
  };
  const next = [entry, ...list].slice(0, 15);
  writeJson(SAVED_SEARCHES_KEY, next);
  return next;
}

export function removeSavedSearch(id: string): SavedSearchEntry[] {
  const next = getSavedSearches().filter((s) => s.id !== id);
  writeJson(SAVED_SEARCHES_KEY, next);
  return next;
}
