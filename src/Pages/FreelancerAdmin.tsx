import React, { useCallback, useEffect, useState } from "react";
import {
  Users,
  Search,
  Trash2,
  AlertTriangle,
  ExternalLink,
  Loader2,
  CheckCircle2,
  XCircle,
  MapPin,
  Briefcase,
  Mail,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";
import { useAppSelector } from "../store/hooks";
import { useTranslation } from "../hooks/useTranslation";
import AdminLayout from "../components/AdminLayout";
import apiService from "../services/api";
import { getBackendApiUrlSync } from "../utils/portDetector";

interface FreelancerItem {
  _id: string;
  email: string;
  roles?: string[];
  createdAt?: string;
  completedWorks?: number;
  profile?: {
    firstName?: string;
    lastName?: string;
    avatar?: string;
    primarySkill?: string;
    location?: string;
    experienceLevel?: string;
  };
}

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
  hasNext?: boolean;
  hasPrev?: boolean;
}

const FreelancerAdmin: React.FC = () => {
  const darkMode = useAppSelector((s) => s.theme.darkMode);
  const t = useTranslation();
  const [freelancers, setFreelancers] = useState<FreelancerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [searchInput, setSearchInput] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 20,
    total: 0,
    pages: 1,
  });

  const [targetToDelete, setTargetToDelete] = useState<FreelancerItem | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchFreelancers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const apiUrl = getBackendApiUrlSync();
      const token = localStorage.getItem("token");
      const params = new URLSearchParams({
        page: String(page),
        limit: "20",
      });
      if (activeSearch.trim()) {
        params.set("search", activeSearch.trim());
      }

      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`${apiUrl}/users/freelancers?${params.toString()}`, { headers });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data?.message || "Failed to load freelancers");
      }

      const list: FreelancerItem[] = Array.isArray(data?.freelancers) ? data.freelancers : [];
      setFreelancers(list);

      const meta = data?.pagination;
      if (meta) {
        setPagination({
          page: meta.page ?? page,
          limit: meta.limit ?? 20,
          total: meta.total ?? list.length,
          pages: meta.pages ?? meta.totalPages ?? Math.max(1, Math.ceil((meta.total ?? list.length) / 20)),
          hasNext: meta.hasNext,
          hasPrev: meta.hasPrev,
        });
      } else {
        setPagination({
          page,
          limit: 20,
          total: list.length,
          pages: 1,
        });
      }
    } catch (err: any) {
      setError(err?.message || "Failed to fetch freelancers");
    } finally {
      setLoading(false);
    }
  }, [page, activeSearch]);

  useEffect(() => {
    fetchFreelancers();
  }, [fetchFreelancers]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setActiveSearch(searchInput);
  };

  const handleClearSearch = () => {
    setSearchInput("");
    setActiveSearch("");
    setPage(1);
  };

  const getFullName = (f: FreelancerItem) => {
    const first = f.profile?.firstName || "";
    const last = f.profile?.lastName || "";
    const name = `${first} ${last}`.trim();
    return name || f.email || "Unnamed Freelancer";
  };

  const getInitials = (f: FreelancerItem) => {
    const name = getFullName(f);
    return name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "F";
  };

  const handleConfirmDelete = async () => {
    if (!targetToDelete) return;
    const id = targetToDelete._id;
    const name = getFullName(targetToDelete);

    setDeletingId(id);
    setFeedback(null);
    try {
      await apiService.deleteFreelancer(id);
      setFreelancers((prev) => prev.filter((item) => item._id !== id));
      setPagination((prev) => ({
        ...prev,
        total: Math.max(0, prev.total - 1),
      }));
      setTargetToDelete(null);
      setFeedback({ type: "success", text: `Deleted freelancer "${name}" successfully.` });
    } catch (err: any) {
      const message =
        err?.response?.data?.message || err?.message || "Failed to delete freelancer.";
      setFeedback({ type: "error", text: message });
    } finally {
      setDeletingId(null);
    }
  };

  const totalPages = Math.max(1, pagination.pages || 1);

  return (
    <AdminLayout
      title="Freelancer Management"
      subtitle="Browse registered freelancer accounts and remove accounts that violate platform guidelines."
      icon={<Users className="w-6 h-6" />}
    >
      {/* Feedback banner */}
      {feedback && (
        <div
          className={`mb-6 flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm font-medium ${
            feedback.type === "success"
              ? darkMode
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                : "bg-emerald-50 border-emerald-200 text-emerald-700"
              : darkMode
              ? "bg-red-500/10 border-red-500/30 text-red-300"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            ) : (
              <XCircle className="w-4 h-4 flex-shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs underline opacity-80 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Search & Controls */}
      <div
        className={`rounded-2xl border p-4 sm:p-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
          darkMode
            ? "bg-white/[0.03] border-cyan-500/20 backdrop-blur-md"
            : "bg-white border-slate-200 shadow-sm"
        }`}
      >
        <form onSubmit={handleSearchSubmit} className="flex-1 flex items-center gap-2">
          <div className="relative flex-1 max-w-md">
            <Search
              className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${
                darkMode ? "text-gray-400" : "text-slate-400"
              }`}
            />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by name, email, skill, or location..."
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm transition-all focus:outline-none focus:ring-2 focus:ring-cyan-500/30 ${
                darkMode
                  ? "bg-black/60 text-white border-cyan-500/25 placeholder-gray-500 focus:border-cyan-400"
                  : "bg-slate-50 text-slate-900 border-slate-200 placeholder-slate-400 focus:border-cyan-500 focus:bg-white"
              }`}
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-cyan-500 hover:bg-cyan-400 text-black transition-colors"
          >
            Search
          </button>
          {activeSearch && (
            <button
              type="button"
              onClick={handleClearSearch}
              className={`px-3 py-2.5 rounded-xl text-sm font-medium border transition-colors ${
                darkMode
                  ? "border-white/15 text-gray-300 hover:bg-white/10"
                  : "border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              Clear
            </button>
          )}
        </form>

        <div className="flex items-center gap-3 self-end sm:self-auto">
          <span
            className={`text-xs font-semibold px-3 py-1.5 rounded-full border ${
              darkMode
                ? "bg-cyan-500/10 border-cyan-500/25 text-cyan-300"
                : "bg-cyan-50 border-cyan-200 text-cyan-700"
            }`}
          >
            {pagination.total} freelancer{pagination.total === 1 ? "" : "s"}
          </span>
          <button
            type="button"
            onClick={fetchFreelancers}
            disabled={loading}
            aria-label="Refresh freelancers"
            className={`p-2 rounded-xl border transition-colors disabled:opacity-50 ${
              darkMode
                ? "border-cyan-500/25 text-cyan-300 hover:bg-cyan-500/15"
                : "border-slate-200 text-slate-700 hover:bg-slate-100"
            }`}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div
        className={`rounded-2xl border overflow-hidden ${
          darkMode
            ? "bg-white/[0.03] border-cyan-500/20 backdrop-blur-md"
            : "bg-white border-slate-200 shadow-sm"
        }`}
      >
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3">
            <Loader2 className={`w-7 h-7 animate-spin ${darkMode ? "text-cyan-400" : "text-cyan-600"}`} />
            <p className={`text-sm ${darkMode ? "text-gray-400" : "text-slate-500"}`}>
              Loading freelancers...
            </p>
          </div>
        ) : error ? (
          <div className="py-14 px-6 text-center">
            <XCircle className="w-8 h-8 text-red-500 mx-auto mb-3" />
            <p className="text-sm font-semibold text-red-500 mb-3">{error}</p>
            <button
              type="button"
              onClick={fetchFreelancers}
              className="px-4 py-2 rounded-xl text-sm font-semibold bg-cyan-500 hover:bg-cyan-400 text-black"
            >
              Retry
            </button>
          </div>
        ) : freelancers.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <Users className={`w-10 h-10 mx-auto mb-3 opacity-40 ${darkMode ? "text-cyan-400" : "text-slate-400"}`} />
            <p className={`text-sm font-medium ${darkMode ? "text-gray-300" : "text-slate-700"}`}>
              No freelancers found{activeSearch ? ` matching "${activeSearch}"` : ""}.
            </p>
          </div>
        ) : (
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
                  <th className="py-3.5 px-5">{t.adminPages?.freelancer || "Freelancer"}</th>
                  <th className="py-3.5 px-5">{t.adminPages?.primarySkill || "Primary Skill"}</th>
                  <th className="py-3.5 px-5">{t.adminPages?.location || "Location"}</th>
                  <th className="py-3.5 px-5">{t.adminPages?.completed || "Completed"}</th>
                  <th className="py-3.5 px-5">{t.adminPages?.joined || "Joined"}</th>
                  <th className="py-3.5 px-5 text-right">{t.adminPages?.actions || "Actions"}</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${darkMode ? "divide-white/10" : "divide-slate-100"}`}>
                {freelancers.map((freelancer) => {
                  const fullName = getFullName(freelancer);
                  const isAdminAccount =
                    Array.isArray(freelancer.roles) && freelancer.roles.includes("admin");
                  const joinedDate = freelancer.createdAt
                    ? new Date(freelancer.createdAt).toLocaleDateString()
                    : "—";

                  return (
                    <tr
                      key={freelancer._id}
                      className={`transition-colors ${
                        darkMode ? "hover:bg-white/[0.03]" : "hover:bg-slate-50/80"
                      }`}
                    >
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          {freelancer.profile?.avatar ? (
                            <img
                              src={freelancer.profile.avatar}
                              alt={fullName}
                              className="w-10 h-10 rounded-full object-cover border border-cyan-500/30 flex-shrink-0"
                            />
                          ) : (
                            <div
                              className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold border flex-shrink-0 ${
                                darkMode
                                  ? "bg-cyan-500/15 border-cyan-500/30 text-cyan-300"
                                  : "bg-cyan-50 border-cyan-200 text-cyan-700"
                              }`}
                            >
                              {getInitials(freelancer)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className={`text-sm font-bold truncate ${darkMode ? "text-white" : "text-slate-900"}`}>
                                {fullName}
                              </p>
                              {isAdminAccount && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30">
                                  Admin
                                </span>
                              )}
                            </div>
                            <p className={`text-xs flex items-center gap-1 truncate ${darkMode ? "text-gray-400" : "text-slate-500"}`}>
                              <Mail className="w-3 h-3 flex-shrink-0" />
                              <span className="truncate">{freelancer.email}</span>
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-5 text-sm">
                        <span className={`inline-flex items-center gap-1.5 ${darkMode ? "text-gray-300" : "text-slate-700"}`}>
                          <Briefcase className="w-3.5 h-3.5 opacity-60" />
                          {freelancer.profile?.primarySkill || "—"}
                        </span>
                      </td>

                      <td className="py-4 px-5 text-sm">
                        <span className={`inline-flex items-center gap-1.5 ${darkMode ? "text-gray-300" : "text-slate-700"}`}>
                          <MapPin className="w-3.5 h-3.5 opacity-60" />
                          {freelancer.profile?.location || "—"}
                        </span>
                      </td>

                      <td className="py-4 px-5 text-sm font-semibold tabular-nums">
                        {freelancer.completedWorks ?? 0}
                      </td>

                      <td className={`py-4 px-5 text-xs ${darkMode ? "text-gray-400" : "text-slate-500"}`}>
                        {joinedDate}
                      </td>

                      <td className="py-4 px-5">
                        <div className="flex items-center justify-end gap-2">
                          <a
                            href={`/freelancers/${freelancer._id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="View public profile"
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                              darkMode
                                ? "border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/15"
                                : "border-slate-200 text-slate-700 hover:bg-slate-100"
                            }`}
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>View</span>
                          </a>

                          <button
                            type="button"
                            disabled={isAdminAccount || deletingId === freelancer._id}
                            onClick={() => setTargetToDelete(freelancer)}
                            title={
                              isAdminAccount
                                ? "Admin accounts cannot be deleted here"
                                : `Delete ${fullName}`
                            }
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                              darkMode
                                ? "bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20"
                                : "bg-red-50 border-red-200 text-red-600 hover:bg-red-100"
                            }`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && !error && totalPages > 1 && (
          <div
            className={`flex items-center justify-between px-5 py-3.5 border-t text-xs ${
              darkMode ? "border-white/10 text-gray-400" : "border-slate-100 text-slate-600"
            }`}
          >
            <span>
              Page <strong className={darkMode ? "text-white" : "text-slate-900"}>{page}</strong> of{" "}
              <strong className={darkMode ? "text-white" : "text-slate-900"}>{totalPages}</strong>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border font-medium disabled:opacity-40 ${
                  darkMode
                    ? "border-cyan-500/25 text-cyan-300 hover:bg-cyan-500/15"
                    : "border-slate-200 text-slate-700 hover:bg-slate-100"
                }`}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Prev
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border font-medium disabled:opacity-40 ${
                  darkMode
                    ? "border-cyan-500/25 text-cyan-300 hover:bg-cyan-500/15"
                    : "border-slate-200 text-slate-700 hover:bg-slate-100"
                }`}
              >
                Next
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {targetToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-freelancer-title"
        >
          <div
            className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${
              darkMode
                ? "bg-[#0b1017] border-red-500/30 text-white"
                : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            <div className="flex items-start gap-3.5 mb-4">
              <div className="p-2.5 rounded-xl bg-red-500/15 border border-red-500/30 text-red-500 flex-shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h2 id="delete-freelancer-title" className="text-lg font-bold">
                  Delete Freelancer?
                </h2>
                <p className={`text-sm mt-1 ${darkMode ? "text-gray-400" : "text-slate-600"}`}>
                  Are you sure you want to permanently delete{" "}
                  <strong className={darkMode ? "text-white" : "text-slate-900"}>
                    {getFullName(targetToDelete)}
                  </strong>{" "}
                  ({targetToDelete.email})?
                </p>
              </div>
            </div>

            <p
              className={`text-xs rounded-xl border px-3.5 py-2.5 mb-6 ${
                darkMode
                  ? "bg-red-500/10 border-red-500/25 text-red-300"
                  : "bg-red-50 border-red-200 text-red-700"
              }`}
            >
              This action cannot be undone. Their freelancer account, portfolio projects, and job
              applications will be permanently removed.
            </p>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={deletingId !== null}
                onClick={() => setTargetToDelete(null)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-colors disabled:opacity-50 ${
                  darkMode
                    ? "border-white/15 text-gray-300 hover:bg-white/10"
                    : "border-slate-200 text-slate-700 hover:bg-slate-100"
                }`}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingId !== null}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-red-600 hover:bg-red-500 text-white transition-colors disabled:opacity-60"
              >
                {deletingId !== null ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    Delete Freelancer
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default FreelancerAdmin;
