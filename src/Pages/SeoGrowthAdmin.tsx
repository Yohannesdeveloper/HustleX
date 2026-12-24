import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  FileSearch,
  RefreshCw,
  TrendingUp,
} from "lucide-react";
import { useAppSelector } from "../store/hooks";
import { getBackendApiUrlSync } from "../utils/portDetector";
import { NoIndexSEO } from "../components/SEO";

interface AuditReport {
  generatedAt: string;
  seoHealth: {
    activeIndexableJobs: number;
    expiredJobs: number;
    pendingModerationJobs: number;
    reportedJobs: number;
    thinContentJobs: number;
    missingSlugJobs: number;
    duplicateJobTitles: Array<{ title: string; count: number }>;
    publishedBlogs: number;
    thinBlogs: Array<{ id: string; title: string; slug: string }>;
  };
  growthMetrics: {
    totalUsers: number;
    newUsers7d: number;
    newUsers30d: number;
    totalApplications: number;
    applications30d: number;
    totalJobViews: number;
    applicationPerActiveJob: number;
    topCategories: Array<{ category: string; activeJobs: number; applications: number }>;
    note: string;
  };
  indexing: {
    indexNowConfigured: boolean;
    googleIndexingConfigured: boolean;
    recentGoogleLogs: Array<{ engine: string; url: string; type: string; status?: number; ok: boolean; timestamp: string }>;
  };
}

const SeoGrowthAdmin: React.FC = () => {
  const darkMode = useAppSelector((s) => s.theme.darkMode);
  const navigate = useNavigate();
  const [report, setReport] = useState<AuditReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAudit = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${getBackendApiUrlSync()}/seo/admin/audit`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setReport(await res.json());
    } catch (err: any) {
      setError(err?.message || "Failed to load SEO audit");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAudit();
  }, []);

  return (
    <main className={`min-h-screen py-10 px-4 sm:px-6 lg:px-8 ${darkMode ? "bg-[#05070a] text-white" : "bg-slate-50 text-slate-900"}`}>
      <NoIndexSEO title="SEO & Growth Intelligence | HustleX Admin" description="Internal SEO and growth analytics dashboard." />
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate("/admin/dashboard")}
              className={`p-2 rounded-xl border ${darkMode ? "border-white/10 hover:bg-white/10" : "border-slate-200 hover:bg-white"}`}
              aria-label="Back to Admin Dashboard"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-2">
                <FileSearch className="w-7 h-7 text-cyan-500" />
                SEO &amp; Growth Dashboard
              </h1>
              <p className={`text-sm ${darkMode ? "text-slate-400" : "text-slate-600"}`}>
                Track live job listings, duplicate titles, Google/Bing indexing, and signups
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={loadAudit}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-sm disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Refresh Audit
          </button>
        </div>

        {error && (
          <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 text-sm">
            {error}
          </div>
        )}

        {report && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Indexable Jobs", value: report.seoHealth.activeIndexableJobs },
                { label: "Expired Jobs", value: report.seoHealth.expiredJobs },
                { label: "Total Users (7d)", value: `${report.growthMetrics.totalUsers} (+${report.growthMetrics.newUsers7d})` },
                { label: "Applications (30d)", value: `${report.growthMetrics.totalApplications} (+${report.growthMetrics.applications30d})` },
              ].map((kpi) => (
                <div key={kpi.label} className={`p-5 rounded-2xl border ${darkMode ? "bg-white/[0.03] border-white/10" : "bg-white border-slate-200"}`}>
                  <div className={`text-xs font-semibold uppercase ${darkMode ? "text-slate-400" : "text-slate-500"}`}>{kpi.label}</div>
                  <div className="text-2xl font-extrabold mt-1 text-cyan-500">{kpi.value}</div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <section className={`p-6 rounded-2xl border ${darkMode ? "bg-white/[0.03] border-white/10" : "bg-white border-slate-200"}`}>
                <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-400" />
                  SEO Health &amp; Quality Checks
                </h2>
                <ul className="space-y-2.5 text-sm">
                  <li className="flex justify-between"><span>Pending Moderation Jobs</span><strong>{report.seoHealth.pendingModerationJobs}</strong></li>
                  <li className="flex justify-between"><span>Reported Jobs</span><strong>{report.seoHealth.reportedJobs}</strong></li>
                  <li className="flex justify-between"><span>Thin Content Jobs (&lt;100 chars)</span><strong>{report.seoHealth.thinContentJobs}</strong></li>
                  <li className="flex justify-between"><span>Jobs Missing Slug</span><strong>{report.seoHealth.missingSlugJobs}</strong></li>
                  <li className="flex justify-between"><span>Duplicate Job Titles</span><strong>{report.seoHealth.duplicateJobTitles.length}</strong></li>
                  <li className="flex justify-between"><span>Published Blogs / Thin Blogs</span><strong>{report.seoHealth.publishedBlogs} / {report.seoHealth.thinBlogs.length}</strong></li>
                </ul>
              </section>

              <section className={`p-6 rounded-2xl border ${darkMode ? "bg-white/[0.03] border-white/10" : "bg-white border-slate-200"}`}>
                <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-cyan-500" />
                  Search Engine Indexing Status
                </h2>
                <div className="space-y-3 text-sm mb-4">
                  <div className="flex items-center justify-between">
                    <span>Bing IndexNow</span>
                    <span className={`inline-flex items-center gap-1 font-semibold ${report.indexing.indexNowConfigured ? "text-emerald-400" : "text-amber-400"}`}>
                      <CheckCircle2 className="w-4 h-4" />
                      {report.indexing.indexNowConfigured ? "Configured" : "Missing INDEXNOW_KEY"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Google Indexing API</span>
                    <span className={`inline-flex items-center gap-1 font-semibold ${report.indexing.googleIndexingConfigured ? "text-emerald-400" : "text-amber-400"}`}>
                      <CheckCircle2 className="w-4 h-4" />
                      {report.indexing.googleIndexingConfigured ? "Configured" : "Credentials Pending"}
                    </span>
                  </div>
                </div>
                <p className={`text-xs ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
                  {report.growthMetrics.note}
                </p>
              </section>
            </div>

            {report.growthMetrics.topCategories.length > 0 && (
              <section className={`p-6 rounded-2xl border ${darkMode ? "bg-white/[0.03] border-white/10" : "bg-white border-slate-200"}`}>
                <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-cyan-500" />
                  Top Active Job Categories
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                  {report.growthMetrics.topCategories.map((cat) => (
                    <div key={cat.category} className={`p-3 rounded-xl border ${darkMode ? "border-white/10 bg-black/30" : "border-slate-200 bg-slate-50"}`}>
                      <div className="font-semibold truncate">{cat.category}</div>
                      <div className={`text-xs mt-1 ${darkMode ? "text-slate-400" : "text-slate-600"}`}>
                        {cat.activeJobs} active jobs • {cat.applications} applications
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
};

export default SeoGrowthAdmin;
