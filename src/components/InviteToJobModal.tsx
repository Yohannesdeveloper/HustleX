import React, { useEffect, useState } from "react";
import { X, Send, Briefcase, Loader2, CheckCircle2, AlertCircle, Calendar } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAppSelector } from "../store/hooks";
import apiService from "../services/api";
import { Skeleton } from "./Skeleton";

interface OpenJobQuota {
  _id: string;
  title: string;
  category?: string;
  budget?: string;
  deadline?: string;
  vacancies: number;
  hiredCount: number;
  invitesSent: number;
  inviteLimit: number;
  remainingInvites: number;
}

interface InviteToJobModalProps {
  freelancerId: string;
  freelancerName: string;
  onClose: () => void;
  onInvited?: (freelancerId: string, jobId: string) => void;
}

const InviteToJobModal: React.FC<InviteToJobModalProps> = ({
  freelancerId,
  freelancerName,
  onClose,
  onInvited,
}) => {
  const darkMode = useAppSelector((s) => s.theme.darkMode);
  const navigate = useNavigate();

  const [jobs, setJobs] = useState<OpenJobQuota[]>([]);
  const [selectedJobId, setSelectedJobId] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await apiService.getOpenJobsForInvite();
        if (cancelled) return;
        const list = Array.isArray(res?.jobs) ? res.jobs : [];
        setJobs(list);
        const firstAvailable = list.find((j) => j.remainingInvites > 0) || list[0];
        if (firstAvailable) {
          setSelectedJobId(firstAvailable._id);
        }
      } catch (err: any) {
        if (!cancelled) {
          setError(err?.response?.data?.message || "Failed to load your open jobs.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const selectedJob = jobs.find((j) => j._id === selectedJobId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJobId) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiService.sendJobInvite(selectedJobId, freelancerId, note.trim() || undefined);
      setSuccessMsg(
        res?.message || `Invitation sent to ${freelancerName}. Messaging unlocks once they accept.`
      );
      setJobs((prev) =>
        prev.map((j) =>
          j._id === selectedJobId
            ? {
                ...j,
                invitesSent: j.invitesSent + 1,
                remainingInvites: res?.remainingInvites ?? Math.max(0, j.remainingInvites - 1),
              }
            : j
        )
      );
      onInvited?.(freelancerId, selectedJobId);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Could not send invitation.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="invite-job-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-lg rounded-2xl border p-6 shadow-2xl ${
          darkMode
            ? "bg-[#0b1017] border-cyan-500/30 text-white"
            : "bg-white border-slate-200 text-slate-900"
        }`}
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h2 id="invite-job-title" className="text-lg font-bold flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-cyan-400" />
              <span>Invite {freelancerName}</span>
            </h2>
            <p className={`text-xs mt-1 ${darkMode ? "text-gray-400" : "text-slate-600"}`}>
              Select an open approved job. Direct chat and contact details unlock once the freelancer accepts.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`p-1.5 rounded-lg border transition-colors ${
              darkMode
                ? "border-white/15 text-gray-400 hover:bg-white/10"
                : "border-slate-200 text-slate-500 hover:bg-slate-100"
            }`}
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {loading ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <Skeleton darkMode={darkMode} className="h-3 w-20" />
              <div className="space-y-2">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <div
                    key={idx}
                    className={`flex items-start justify-between gap-3 p-3 rounded-xl border ${
                      darkMode ? "bg-white/[0.03] border-white/10" : "bg-slate-50 border-slate-200"
                    }`}
                  >
                    <div className="flex items-start gap-2.5 flex-1 min-w-0">
                      <Skeleton darkMode={darkMode} className="w-4 h-4 rounded-full mt-0.5 shrink-0" />
                      <div className="flex-1 space-y-1.5 min-w-0">
                        <Skeleton darkMode={darkMode} className="h-4 w-3/4" />
                        <Skeleton darkMode={darkMode} className="h-3 w-1/2" />
                      </div>
                    </div>
                    <Skeleton darkMode={darkMode} className="h-5 w-14 rounded-full shrink-0" />
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Skeleton darkMode={darkMode} className="h-3 w-28" />
              <Skeleton darkMode={darkMode} className="h-24 w-full rounded-xl" />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <Skeleton darkMode={darkMode} className="h-10 w-20 rounded-xl" />
              <Skeleton darkMode={darkMode} className="h-10 w-36 rounded-xl" />
            </div>
          </div>
        ) : successMsg ? (
          <div className="space-y-4 py-2">
            <div
              className={`rounded-xl border p-4 flex items-start gap-3 ${
                darkMode
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                  : "bg-emerald-50 border-emerald-200 text-emerald-800"
              }`}
            >
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="text-sm leading-relaxed">{successMsg}</div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-r from-cyan-500 to-blue-600 text-white"
              >
                Done
              </button>
            </div>
          </div>
        ) : jobs.length === 0 ? (
          <div className="space-y-4 py-3 text-center">
            <p className={`text-sm ${darkMode ? "text-gray-300" : "text-slate-600"}`}>
              You have no open, approved jobs with active deadlines right now.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate("/post-job");
                }}
                className="px-5 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-r from-cyan-500 to-blue-600 text-white"
              >
                Post a Job
              </button>
              <button
                type="button"
                onClick={onClose}
                className={`px-4 py-2.5 rounded-xl text-sm font-semibold border ${
                  darkMode ? "border-white/15 text-gray-300" : "border-slate-200 text-slate-700"
                }`}
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className={`block text-xs font-bold uppercase tracking-wider mb-2 ${darkMode ? "text-gray-300" : "text-slate-700"}`}>
                Select Job
              </label>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {jobs.map((job) => {
                  const exhausted = job.remainingInvites <= 0;
                  const isSelected = selectedJobId === job._id;
                  return (
                    <label
                      key={job._id}
                      className={`flex items-start justify-between gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                        exhausted
                          ? "opacity-50 cursor-not-allowed"
                          : isSelected
                            ? darkMode
                              ? "bg-cyan-500/15 border-cyan-400"
                              : "bg-cyan-50 border-cyan-500"
                            : darkMode
                              ? "bg-white/[0.03] border-white/10 hover:border-cyan-500/40"
                              : "bg-slate-50 border-slate-200 hover:border-cyan-400"
                      }`}
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <input
                          type="radio"
                          name="inviteJob"
                          value={job._id}
                          disabled={exhausted}
                          checked={isSelected}
                          onChange={() => setSelectedJobId(job._id)}
                          className="mt-1 accent-cyan-500"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-bold truncate">{job.title}</p>
                          <p className={`text-xs flex items-center gap-2 mt-0.5 ${darkMode ? "text-gray-400" : "text-slate-500"}`}>
                            <span>{job.budget || "Negotiable"}</span>
                            {job.deadline && (
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {job.deadline}
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                          exhausted
                            ? "bg-red-500/15 text-red-400"
                            : darkMode
                              ? "bg-cyan-500/15 text-cyan-300"
                              : "bg-cyan-100 text-cyan-700"
                        }`}
                      >
                        {job.remainingInvites}/{job.inviteLimit} left
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div>
              <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${darkMode ? "text-gray-300" : "text-slate-700"}`}>
                Personal Note (Optional)
              </label>
              <textarea
                rows={3}
                maxLength={1000}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={`Hi ${freelancerName}, I'd love to invite you to apply for this role...`}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/30 ${
                  darkMode
                    ? "bg-black/60 border-cyan-500/25 text-white placeholder-gray-500"
                    : "bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400"
                }`}
              />
            </div>

            {error && (
              <div
                className={`rounded-xl border px-3.5 py-2.5 text-xs flex items-center gap-2 ${
                  darkMode
                    ? "bg-red-500/10 border-red-500/30 text-red-300"
                    : "bg-red-50 border-red-200 text-red-700"
                }`}
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className={`px-4 py-2 rounded-xl text-sm font-semibold border ${
                  darkMode
                    ? "border-white/15 text-gray-300 hover:bg-white/10"
                    : "border-slate-200 text-slate-700 hover:bg-slate-100"
                }`}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || !selectedJob || selectedJob.remainingInvites <= 0}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Send Invite
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default InviteToJobModal;
