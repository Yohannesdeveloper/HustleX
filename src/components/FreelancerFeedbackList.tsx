import React, { useState } from "react";
import {
  MessageSquareQuote,
  Star,
  Briefcase,
  Building2,
  Pencil,
  Trash2,
  Check,
  X,
  Loader2,
  Plus,
} from "lucide-react";
import { FreelancerFeedback } from "../types";
import { useTranslation } from "../hooks/useTranslation";

interface FreelancerFeedbackListProps {
  feedbacks?: FreelancerFeedback[] | null;
  darkMode?: boolean;
  emptyMessage?: string;
  className?: string;
  currentUserId?: string;
  isAdmin?: boolean;
  canAddFeedback?: boolean;
  onAddFeedback?: (
    comment: string,
    rating: number | null,
    jobTitle?: string
  ) => Promise<void> | void;
  onEditFeedback?: (
    feedback: FreelancerFeedback,
    comment: string,
    rating: number | null
  ) => Promise<void> | void;
  onDeleteFeedback?: (feedback: FreelancerFeedback) => Promise<void> | void;
}

/**
 * Displays client feedback entries saved to a freelancer's profile,
 * with optional add, inline edit, and delete actions.
 */
const FreelancerFeedbackList: React.FC<FreelancerFeedbackListProps> = ({
  feedbacks = [],
  darkMode = true,
  emptyMessage = "No client feedback yet.",
  className = "",
  currentUserId,
  isAdmin = false,
  canAddFeedback = false,
  onAddFeedback,
  onEditFeedback,
  onDeleteFeedback,
}) => {
  const t = useTranslation();
  const items = Array.isArray(feedbacks) ? feedbacks : [];
  const rated = items.filter((f) => typeof f.rating === "number" && f.rating >= 1 && f.rating <= 5);
  const avgRating =
    rated.length > 0
      ? (rated.reduce((sum, f) => sum + Number(f.rating || 0), 0) / rated.length).toFixed(1)
      : null;

  const [showAddForm, setShowAddForm] = useState(false);
  const [addComment, setAddComment] = useState("");
  const [addJobTitle, setAddJobTitle] = useState("");
  const [addRating, setAddRating] = useState<number | null>(null);
  const [addError, setAddError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editComment, setEditComment] = useState("");
  const [editRating, setEditRating] = useState<number | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const canModify = (fb: FreelancerFeedback) => {
    if (!fb._id) return false;
    if (isAdmin) return true;
    return Boolean(currentUserId && fb.clientId && String(fb.clientId) === String(currentUserId));
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddFeedback) return;
    const trimmed = addComment.trim();
    if (!trimmed) {
      setAddError("Please write feedback before submitting.");
      return;
    }
    setAdding(true);
    setAddError(null);
    try {
      await onAddFeedback(trimmed, addRating, addJobTitle.trim() || undefined);
      setAddComment("");
      setAddJobTitle("");
      setAddRating(null);
      setShowAddForm(false);
    } catch (err: any) {
      setAddError(err?.response?.data?.message || err?.message || "Failed to submit feedback.");
    } finally {
      setAdding(false);
    }
  };

  const startEdit = (fb: FreelancerFeedback) => {
    if (!fb._id) return;
    setEditingId(fb._id);
    setEditComment(fb.comment || "");
    setEditRating(typeof fb.rating === "number" ? fb.rating : null);
    setEditError(null);
    setActionError(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditComment("");
    setEditRating(null);
    setEditError(null);
  };

  const handleSave = async (fb: FreelancerFeedback) => {
    if (!fb._id || !onEditFeedback) return;
    const trimmed = editComment.trim();
    if (!trimmed) {
      setEditError("Feedback comment cannot be empty.");
      return;
    }
    setSavingId(fb._id);
    setEditError(null);
    try {
      await onEditFeedback(fb, trimmed, editRating);
      cancelEdit();
    } catch (err: any) {
      setEditError(err?.response?.data?.message || err?.message || "Failed to update feedback.");
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (fb: FreelancerFeedback) => {
    if (!fb._id || !onDeleteFeedback) return;
    const confirmed = window.confirm("Delete this feedback entry? This cannot be undone.");
    if (!confirmed) return;
    setDeletingId(fb._id);
    setActionError(null);
    try {
      await onDeleteFeedback(fb);
      if (editingId === fb._id) cancelEdit();
    } catch (err: any) {
      setActionError(err?.response?.data?.message || err?.message || "Failed to delete feedback.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div
      className={`rounded-3xl border p-6 sm:p-8 text-left ${
        darkMode
          ? "bg-slate-900/40 border-slate-800/80 text-slate-100"
          : "bg-white border-slate-200 text-slate-900 shadow-sm"
      } ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <h2 className="text-xl font-extrabold flex items-center gap-2.5 tracking-tight">
          <MessageSquareQuote className="w-5 h-5 text-cyan-400" />
          <span>{t.components?.clientFeedback || "Client Feedback"}</span>
          <span
            className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
              darkMode
                ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-300"
                : "bg-cyan-50 border-cyan-200 text-cyan-700"
            }`}
          >
            {items.length}
          </span>
        </h2>

        <div className="flex items-center gap-2.5">
          {avgRating && (
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold ${
                darkMode
                  ? "bg-amber-500/15 border-amber-500/30 text-amber-300"
                  : "bg-amber-50 border-amber-200 text-amber-700"
              }`}
            >
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{avgRating} / 5</span>
            </div>
          )}

          {canAddFeedback && onAddFeedback && (
            <button
              type="button"
              onClick={() => {
                setShowAddForm((prev) => !prev);
                setAddError(null);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white shadow-sm transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{showAddForm ? "Close" : "Write Feedback"}</span>
            </button>
          )}
        </div>
      </div>

      {showAddForm && canAddFeedback && onAddFeedback && (
        <form
          onSubmit={handleAddSubmit}
          className={`mb-5 rounded-2xl border p-4 space-y-3 ${
            darkMode
              ? "bg-slate-800/40 border-amber-500/30"
              : "bg-amber-50/60 border-amber-200"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
              Add Feedback
            </span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setAddRating(addRating === star ? null : star)}
                  className="p-0.5 rounded hover:scale-110 transition-transform"
                  title={`Rate ${star} out of 5`}
                >
                  <Star
                    className={`w-5 h-5 ${
                      addRating && star <= addRating
                        ? "fill-amber-400 text-amber-400"
                        : darkMode
                          ? "text-slate-600"
                          : "text-slate-300"
                    }`}
                  />
                </button>
              ))}
              {addRating && (
                <span className={`ml-1.5 text-xs font-semibold ${darkMode ? "text-amber-300" : "text-amber-700"}`}>
                  {addRating} / 5
                </span>
              )}
            </div>
          </div>

          <input
            type="text"
            maxLength={140}
            value={addJobTitle}
            onChange={(e) => setAddJobTitle(e.target.value)}
            placeholder="Project / Job Title (optional)"
            className={`w-full rounded-xl border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30 ${
              darkMode
                ? "bg-slate-900/70 border-slate-700 text-white placeholder-slate-500"
                : "bg-white border-slate-300 text-slate-900 placeholder-slate-400"
            }`}
          />

          <textarea
            rows={3}
            maxLength={2000}
            value={addComment}
            onChange={(e) => setAddComment(e.target.value)}
            placeholder="Write your feedback on this freelancer's work..."
            className={`w-full rounded-xl border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30 ${
              darkMode
                ? "bg-slate-900/70 border-slate-700 text-white placeholder-slate-500"
                : "bg-white border-slate-300 text-slate-900 placeholder-slate-400"
            }`}
          />

          {addError && <p className="text-xs text-red-500 font-medium">{addError}</p>}

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              disabled={adding}
              onClick={() => setShowAddForm(false)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                darkMode
                  ? "border-slate-700 text-slate-300 hover:bg-slate-700/60"
                  : "border-slate-200 text-slate-700 hover:bg-slate-100"
              }`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={adding}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white disabled:opacity-50"
            >
              {adding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
              <span>{adding ? "Posting..." : "Post Feedback"}</span>
            </button>
          </div>
        </form>
      )}

      {actionError && (
        <p className="mb-4 text-xs text-red-500 font-medium">{actionError}</p>
      )}

      {items.length === 0 ? (
        <p className={`text-sm ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
          {emptyMessage}
        </p>
      ) : (
        <div className="space-y-4">
          {items.map((fb, idx) => {
            const dateStr = fb.updatedAt || fb.createdAt;
            const formattedDate = dateStr
              ? new Date(dateStr).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })
              : "";
            const isEditing = Boolean(fb._id && editingId === fb._id);
            const showActions =
              canModify(fb) && (Boolean(onEditFeedback) || Boolean(onDeleteFeedback));
            const isDeleting = Boolean(fb._id && deletingId === fb._id);
            const isSaving = Boolean(fb._id && savingId === fb._id);

            return (
              <div
                key={fb._id || fb.applicationId || `${fb.jobTitle}-${idx}`}
                className={`rounded-2xl border p-4 sm:p-5 transition-colors ${
                  darkMode
                    ? "bg-slate-800/30 border-slate-700/70"
                    : "bg-slate-50 border-slate-200/80"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2 mb-2.5">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold">
                        {fb.clientName || "Client"}
                      </span>
                      {fb.companyName && (
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-medium ${
                            darkMode ? "text-slate-400" : "text-slate-600"
                          }`}
                        >
                          <Building2 className="w-3 h-3" />
                          {fb.companyName}
                        </span>
                      )}
                    </div>
                    {fb.jobTitle && (
                      <p
                        className={`text-xs font-semibold flex items-center gap-1 mt-0.5 ${
                          darkMode ? "text-cyan-400" : "text-cyan-700"
                        }`}
                      >
                        <Briefcase className="w-3 h-3" />
                        <span>{fb.jobTitle}</span>
                      </p>
                    )}
                  </div>

                  <div className="flex items-center flex-wrap gap-2">
                    {!isEditing && typeof fb.rating === "number" && fb.rating >= 1 && (
                      <div className="flex items-center gap-0.5" title={`${fb.rating} / 5`}>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            className={`w-3.5 h-3.5 ${
                              n <= Number(fb.rating)
                                ? "fill-amber-400 text-amber-400"
                                : darkMode
                                  ? "text-slate-600"
                                  : "text-slate-300"
                            }`}
                          />
                        ))}
                      </div>
                    )}
                    {formattedDate && (
                      <span className={`text-[11px] ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
                        {formattedDate}
                      </span>
                    )}
                    {showActions && !isEditing && (
                      <div className="flex items-center gap-1.5 ml-1">
                        {onEditFeedback && (
                          <button
                            type="button"
                            onClick={() => startEdit(fb)}
                            disabled={isDeleting}
                            title="Edit feedback"
                            aria-label="Edit feedback"
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-semibold transition-colors disabled:opacity-50 ${
                              darkMode
                                ? "border-slate-700 text-amber-300 hover:bg-amber-500/15 hover:border-amber-500/40"
                                : "border-slate-200 text-amber-700 hover:bg-amber-50 hover:border-amber-300"
                            }`}
                          >
                            <Pencil className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                        )}
                        {onDeleteFeedback && (
                          <button
                            type="button"
                            onClick={() => handleDelete(fb)}
                            disabled={isDeleting}
                            title="Delete feedback"
                            aria-label="Delete feedback"
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-semibold transition-colors disabled:opacity-50 ${
                              darkMode
                                ? "border-slate-700 text-red-400 hover:bg-red-500/15 hover:border-red-500/40"
                                : "border-slate-200 text-red-600 hover:bg-red-50 hover:border-red-300"
                            }`}
                          >
                            {isDeleting ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <Trash2 className="w-3 h-3" />
                            )}
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {isEditing ? (
                  <div className="space-y-3 mt-2">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setEditRating(editRating === star ? null : star)}
                          className="p-0.5 rounded hover:scale-110 transition-transform"
                          title={`Rate ${star} out of 5`}
                        >
                          <Star
                            className={`w-5 h-5 ${
                              editRating && star <= editRating
                                ? "fill-amber-400 text-amber-400"
                                : darkMode
                                  ? "text-slate-600"
                                  : "text-slate-300"
                            }`}
                          />
                        </button>
                      ))}
                      {editRating && (
                        <span className={`ml-1.5 text-xs font-semibold ${darkMode ? "text-amber-300" : "text-amber-700"}`}>
                          {editRating} / 5
                        </span>
                      )}
                    </div>
                    <textarea
                      rows={3}
                      maxLength={2000}
                      value={editComment}
                      onChange={(e) => setEditComment(e.target.value)}
                      className={`w-full rounded-xl border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30 ${
                        darkMode
                          ? "bg-slate-900/70 border-slate-700 text-white placeholder-slate-500"
                          : "bg-white border-slate-300 text-slate-900 placeholder-slate-400"
                      }`}
                    />
                    {editError && <p className="text-xs text-red-500 font-medium">{editError}</p>}
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={cancelEdit}
                        disabled={isSaving}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                          darkMode
                            ? "border-slate-700 text-slate-300 hover:bg-slate-700/60"
                            : "border-slate-200 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <X className="w-3.5 h-3.5" />
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSave(fb)}
                        disabled={isSaving}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white disabled:opacity-50"
                      >
                        {isSaving ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Check className="w-3.5 h-3.5" />
                        )}
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <p
                    className={`text-sm leading-relaxed whitespace-pre-wrap ${
                      darkMode ? "text-slate-200" : "text-slate-700"
                    }`}
                  >
                    {fb.comment}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default FreelancerFeedbackList;
