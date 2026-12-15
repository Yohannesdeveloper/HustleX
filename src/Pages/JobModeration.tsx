import React, { useEffect, useState } from "react";
import { useAppSelector } from "../store/hooks";
import { useTranslation } from "../hooks/useTranslation";
import { motion, AnimatePresence } from "framer-motion";
import { SearchCheck, CheckCircle2, XCircle, ChevronDown, ChevronUp } from "lucide-react";
import api from "../services/api";
import { Job } from "../types";
import AdminLayout from "../components/AdminLayout";

const JobModeration: React.FC = () => {
  const darkMode = useAppSelector((s) => s.theme.darkMode);
  const t = useTranslation();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [reason, setReason] = useState<Record<string, string>>({});
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const showSuccess = (msg: string) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(null), 2000);
  };

  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.getPendingJobs();
      setJobs(res.jobs || []);
    } catch (e: any) {
      const status = e?.response?.status;
      if (status === 401) setError("Unauthorized. Please log in as an admin user.");
      else if (status === 403) setError("Forbidden. Admin access required to view pending jobs.");
      else setError(e?.response?.data?.message || e?.message || "Failed to load jobs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const approve = async (id: string) => {
    try {
      const res = await api.approveJob(id);
      // Optimistically remove from list
      setJobs((prev) => prev.filter((j) => j._id !== id));
      setReason((r) => { const { [id]: _, ...rest } = r; return rest; });
      const tele = res?.telegram;
      if (tele?.ok === false) {
        showSuccess(`Job approved but Telegram post failed: ${tele.error}`);
      } else {
        showSuccess("Job approved successfully");
      }
    } catch (e: any) {
      const status = e?.response?.status;
      if (status === 401) setError("Unauthorized. Please log in as an admin user.");
      else if (status === 403) setError("Forbidden. Admin access required.");
      else setError(e?.response?.data?.message || e?.message || "Failed to approve job");
    }
  };

  const decline = async (id: string) => {
    try {
      await api.declineJob(id, reason[id]);
      // Optimistically remove from list
      setJobs((prev) => prev.filter((j) => j._id !== id));
      setReason((r) => { const { [id]: _, ...rest } = r; return rest; });
      showSuccess("Job declined successfully");
    } catch (e: any) {
      const status = e?.response?.status;
      if (status === 401) setError("Unauthorized. Please log in as an admin user.");
      else if (status === 403) setError("Forbidden. Admin access required.");
      else setError(e?.response?.data?.message || e?.message || "Failed to decline job");
    }
  };

  const toggleDetails = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const label = (text?: string) => (
    <span className={`inline-block text-[11px] font-bold uppercase tracking-wider mr-2 ${darkMode ? "text-cyan-400" : "text-cyan-700"}`}>{text}</span>
  );

  return (
    <AdminLayout
      title="Job Moderation"
      subtitle="Review, approve, or decline pending job listings"
      icon={<SearchCheck className="w-6 h-6" />}
    >
      {success && (
        <div className={`mb-5 rounded-xl border px-4 py-3 text-sm font-medium ${darkMode ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300" : "bg-emerald-50 border-emerald-200 text-emerald-800"}`}>
          {success}
        </div>
      )}

      {loading ? (
        <div className={`rounded-2xl border p-12 text-center ${darkMode ? "bg-white/[0.03] border-cyan-500/20 text-gray-300" : "bg-white border-slate-200 text-slate-600 shadow-sm"}`}>
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-cyan-500 border-t-transparent mb-3" />
          <p className="text-sm">Loading pending jobs...</p>
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 px-4 py-3 text-sm font-medium mb-4">{error}</div>
      ) : jobs.length === 0 ? (
        <div className={`rounded-2xl border p-12 text-center ${darkMode ? "bg-white/[0.03] border-cyan-500/20 text-gray-400" : "bg-white border-slate-200 text-slate-500 shadow-sm"}`}>
          No pending jobs to moderate.
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <motion.div
              key={job._id}
              className={`p-5 rounded-2xl border backdrop-blur-xl transition-all ${
                darkMode
                  ? "bg-white/[0.03] border-cyan-500/20 hover:border-cyan-400/40"
                  : "bg-white border-slate-200 hover:border-cyan-300 shadow-sm"
              }`}
            >
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                <div className="min-w-0 flex-1">
                  <h2 className={`font-bold text-lg truncate ${darkMode ? "text-white" : "text-slate-900"}`}>{job.title}</h2>
                  <div className={`text-xs sm:text-sm flex flex-wrap gap-x-3 gap-y-1 mt-1 ${darkMode ? "text-cyan-300/80" : "text-cyan-700"}`}>
                    <span>{job.category}</span>
                    {job.jobType && <span>• {job.jobType}</span>}
                    {job.workLocation && <span>• {job.workLocation}</span>}
                    {job.country && <span>• {job.country}</span>}
                    <span>• Budget: {String(job.budget)}</span>
                  </div>
                  {job.description && (
                    <p className={`text-sm mt-2 line-clamp-2 break-words [overflow-wrap:anywhere] ${darkMode ? "text-gray-400" : "text-slate-600"}`}>
                      {job.description.length > 150 ? `${job.description.substring(0, 150)}...` : job.description}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleDetails(job._id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                      darkMode
                        ? "bg-white/5 border-cyan-500/25 text-cyan-300 hover:bg-cyan-500/15"
                        : "bg-slate-100 border-slate-200 text-slate-700 hover:bg-cyan-50 hover:text-cyan-700"
                    }`}
                  >
                    {expanded[job._id] ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    <span>{expanded[job._id] ? "Hide details" : "View details"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => approve(job._id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-500/90 hover:bg-emerald-500 text-white transition-colors"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{t.adminPages?.approve || "Approve"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => decline(job._id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-red-500/90 hover:bg-red-500 text-white transition-colors"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>{t.adminPages?.decline || "Decline"}</span>
                  </button>
                </div>
              </div>

              <AnimatePresence initial={false}>
                {expanded[job._id] && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25 }}
                    className={`mt-3 rounded-lg ${darkMode ? "bg-white/5" : "bg-black/5"} p-3`}
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                      {/* Job Details */}
                      <div className="md:col-span-2 lg:col-span-3 min-w-0 overflow-hidden">
                        {label("Description")}
                        <p className={`whitespace-pre-line break-words [overflow-wrap:anywhere] ${darkMode ? "text-white/90" : "text-black/80"}`}>{job.description || "-"}</p>
                      </div>

                      <div>
                        {label("Company")}
                        <p>{job.company || "-"}</p>
                      </div>

                      <div>
                        {label("Duration")}
                        <p>{job.duration || "-"}</p>
                      </div>

                      <div>
                        {label("Vacancies")}
                        <p>{job.vacancies || "-"}</p>
                      </div>

                      <div>
                        {label("Gender Preference")}
                        <p>{job.gender || "-"}</p>
                      </div>

                      <div>
                        {label("Visibility")}
                        <p>{job.visibility || "-"}</p>
                      </div>

                      <div>
                        {label("Status")}
                        <p>{job.status || "-"}</p>
                      </div>

                      <div>
                        {label("Active")}
                        <p>{job.isActive !== undefined ? (job.isActive ? "Yes" : "No") : "-"}</p>
                      </div>

                      {/* Location */}
                      <div className="md:col-span-2 lg:col-span-3">
                        {label("Location")}
                        <p>{[job.address, job.city, job.country].filter(Boolean).join(", ") || "-"}</p>
                      </div>

                      {/* Experience & Education */}
                      <div>
                        {label("Experience")}
                        <p>{job.experience || "-"}</p>
                      </div>

                      <div>
                        {label("Education")}
                        <p>{job.education || "-"}</p>
                      </div>

                      {/* Contact Information */}
                      <div>
                        {label("Contact Email")}
                        <p>{job.contactEmail || "-"}</p>
                      </div>

                      <div>
                        {label("Contact Phone")}
                        <p>{job.contactPhone || "-"}</p>
                      </div>

                      <div>
                        {label("Company Website")}
                        <p>{job.companyWebsite ? <a href={job.companyWebsite} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">{job.companyWebsite}</a> : "-"}</p>
                      </div>

                      {/* Links */}
                      <div className="md:col-span-2 lg:col-span-3">
                        {label("Job Link")}
                        <p>{job.jobLink ? <a href={job.jobLink} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">{job.jobLink}</a> : "-"}</p>
                      </div>

                      {/* Dates */}
                      <div>
                        {label("Deadline")}
                        <p>{job.deadline ? new Date(job.deadline).toLocaleDateString() : "-"}</p>
                      </div>

                      <div>
                        {label("Posted")}
                        <p>{job.createdAt ? new Date(job.createdAt).toLocaleString() : "-"}</p>
                      </div>

                      <div>
                        {label("Last Updated")}
                        <p>{job.updatedAt ? new Date(job.updatedAt).toLocaleString() : "-"}</p>
                      </div>

                      {/* Posted By */}
                      <div className="md:col-span-2 lg:col-span-3">
                        {label("Posted By")}
                        {typeof job.postedBy === 'object' && job.postedBy ? (
                          <div className="mt-1">
                            <p><strong>{t.adminPages?.emailLabel || "Email:"}</strong> {(job.postedBy as any).email || "-"}</p>
                            <p><strong>{t.adminPages?.nameLabel || "Name:"}</strong> {[(job.postedBy as any).profile?.firstName, (job.postedBy as any).profile?.lastName].filter(Boolean).join(" ") || "-"}</p>
                            <p><strong>{t.adminPages?.phoneLabel || "Phone:"}</strong> {(job.postedBy as any).profile?.phone || "-"}</p>
                            <p><strong>{t.adminPages?.roleLabel || "Role:"}</strong> {(job.postedBy as any).currentRole || (job.postedBy as any).roles?.[0] || "-"}</p>
                          </div>
                        ) : (
                          <p>{typeof job.postedBy === 'string' ? job.postedBy : "-"}</p>
                        )}
                      </div>

                      {/* Statistics */}
                      <div>
                        {label("Views")}
                        <p>{job.views || 0}</p>
                      </div>

                      <div>
                        {label("Applicants")}
                        <p>{job.applicants || 0}</p>
                      </div>

                      <div>
                        {label("Application Count")}
                        <p>{job.applicationCount || 0}</p>
                      </div>

                      {/* Skills */}
                      <div className="md:col-span-2 lg:col-span-3">
                        {label("Skills")}
                        <div className="flex flex-wrap gap-2 mt-1">
                          {Array.isArray(job.skills) && job.skills.length > 0 ? (
                            job.skills.map((s, i) => (
                              <span key={i} className={`px-2 py-1 rounded-full text-xs ${darkMode ? "bg-white/10" : "bg-black/10"}`}>{s}</span>
                            ))
                          ) : (
                            <span className="opacity-60">-</span>
                          )}
                        </div>
                      </div>

                      {/* Requirements */}
                      <div className="md:col-span-2 lg:col-span-3">
                        {label("Requirements")}
                        <ul className="list-disc ml-5 mt-1 space-y-1">
                          {Array.isArray(job.requirements) && job.requirements.length > 0 ? (
                            job.requirements.map((r, i) => (
                              <li key={i} className={darkMode ? "text-white/90" : "text-black/80"}>{r}</li>
                            ))
                          ) : (
                            <li className="opacity-60">-</li>
                          )}
                        </ul>
                      </div>

                      {/* Benefits */}
                      <div className="md:col-span-2 lg:col-span-3">
                        {label("Benefits")}
                        <ul className="list-disc ml-5 mt-1 space-y-1">
                          {Array.isArray(job.benefits) && job.benefits.length > 0 ? (
                            job.benefits.map((b, i) => (
                              <li key={i} className={darkMode ? "text-white/90" : "text-black/80"}>{b}</li>
                            ))
                          ) : (
                            <li className="opacity-60">-</li>
                          )}
                        </ul>
                      </div>
                    </div>

                    <div className="mt-4">
                      <textarea
                        className={`w-full p-3 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/30 ${darkMode ? "bg-black/60 border-cyan-500/30 text-white placeholder-gray-500" : "bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400"}`}
                        rows={2}
                        placeholder="Optional reason for decline"
                        value={reason[job._id] || ""}
                        onChange={(e) => setReason((r) => ({ ...r, [job._id]: e.target.value }))}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
};

export default JobModeration;
