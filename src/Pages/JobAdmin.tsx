import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { SearchCheck, KeyRound, ArrowRight } from "lucide-react";
import { useAppSelector } from "../store/hooks";
import { useTranslation } from "../hooks/useTranslation";
import AdminLayout from "../components/AdminLayout";

const SECRET_ID = (import.meta as any).env?.VITE_JOB_ADMIN_CODE || "JobPost123";

const JobAdmin: React.FC = () => {
  const darkMode = useAppSelector((s) => s.theme.darkMode);
  const t = useTranslation();
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (code === SECRET_ID) {
      localStorage.setItem("jobAdminAccess", "true");
      localStorage.setItem("adminCode", code);
      setError("");
      navigate("/jobs/moderation");
      return;
    }
    setError("Invalid ID. Please try again.");
  };

  return (
    <AdminLayout
      title="Job Moderation"
      subtitle="Verify your Admin Job ID to review, approve, or reject marketplace listings"
      icon={<SearchCheck className="w-6 h-6" />}
    >
      <div className="max-w-md mx-auto pt-8">
        <div
          className={`rounded-2xl border p-6 sm:p-8 backdrop-blur-xl ${
            darkMode
              ? "bg-white/[0.03] border-cyan-500/25 shadow-[0_0_40px_rgba(6,182,212,0.08)]"
              : "bg-white border-slate-200 shadow-sm"
          }`}
        >
          <div className="flex items-center gap-3 mb-5">
            <div
              className={`p-2.5 rounded-xl border ${
                darkMode
                  ? "bg-cyan-500/15 border-cyan-500/30 text-cyan-400"
                  : "bg-cyan-50 border-cyan-200 text-cyan-600"
              }`}
            >
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h2 className={`text-lg font-bold ${darkMode ? "text-white" : "text-slate-900"}`}>
                Admin Job Access
              </h2>
              <p className={`text-xs ${darkMode ? "text-gray-400" : "text-slate-500"}`}>
                Protected moderation queue
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="password"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Enter Admin Job ID"
              autoFocus
              className={`w-full px-4 py-3 rounded-xl border text-sm transition-all focus:outline-none focus:ring-2 focus:ring-cyan-500/30 ${
                darkMode
                  ? "bg-black/60 text-white border-cyan-500/30 placeholder-gray-500 focus:border-cyan-400"
                  : "bg-slate-50 text-slate-900 border-slate-200 placeholder-slate-400 focus:border-cyan-500 focus:bg-white"
              }`}
            />
            {error && (
              <div className="text-xs font-semibold text-red-500 bg-red-500/10 border border-red-500/20 px-3 py-2 rounded-xl">
                {error}
              </div>
            )}
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-500 hover:from-cyan-400 hover:to-sky-400 text-black font-bold text-sm transition-all shadow-lg shadow-cyan-500/20"
            >
              <span>{t.adminPages?.enterJobModeration || "Enter Job Moderation"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
};

export default JobAdmin;
