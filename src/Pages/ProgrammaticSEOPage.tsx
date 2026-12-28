import React, { useEffect, useState } from "react";
import { useParams, useLocation, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useAppSelector } from "../store/hooks";
import { useTranslation } from "../hooks/useTranslation";
import {
  Sparkles,
  Search,
  ArrowRight,
  TrendingUp,
  Clock,
  HelpCircle,
  Link2,
  AlertCircle,
  Briefcase,
  Users,
  DollarSign,
  ChevronRight,
  CheckCircle,
} from "lucide-react";
import apiService from "../services/api";
import SEO from "../components/SEO";

interface ProgrammaticData {
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  headline: string;
  introduction: string;
  isEmpty?: boolean;
  stats: {
    count: number;
    avgRate: string;
  };
  listHeadline: string;
  items: Array<{
    title: string;
    subtitle: string;
    snippet: string;
    url: string;
  }>;
  faqs: Array<{
    question: string;
    answer: string;
  }>;
  breadcrumbsName: string;
  relatedLinks: Array<{
    name: string;
    url: string;
  }>;
}

const ETHIOPIAN_KEYWORD_SLUGS = new Set([
  "jobs-in-ethiopia",
  "jobs-in-addis-ababa",
  "latest-jobs-in-ethiopia",
  "freelance-jobs-in-ethiopia",
  "remote-jobs-in-ethiopia",
  "ngo-jobs-in-ethiopia",
  "it-jobs-in-ethiopia",
  "engineering-jobs-in-ethiopia",
  "accounting-jobs-in-ethiopia",
  "healthcare-jobs-in-ethiopia",
  "fresh-graduate-jobs-in-ethiopia",
  "internship-opportunities-in-ethiopia",
  "part-time-jobs-in-ethiopia",
  "software-developer-jobs-in-ethiopia",
]);

function formatSlugTitle(slug: string): string {
  return slug
    .split("-")
    .map((word) => {
      if (word === "ngo" || word === "it") return word.toUpperCase();
      if (word === "in") return "in";
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ");
}

function buildEthiopianFallbackData(slug: string): ProgrammaticData {
  const title = formatSlugTitle(slug);
  const related = Array.from(ETHIOPIAN_KEYWORD_SLUGS)
    .filter((s) => s !== slug)
    .slice(0, 6)
    .map((s) => ({ name: formatSlugTitle(s), url: `/${s}` }));

  return {
    metaTitle: `${title} | HustleX Ethiopia`,
    metaDescription: `Browse verified ${title.toLowerCase()} from local employers, NGOs, and remote teams on HustleX Ethiopia.`,
    keywords: [title.toLowerCase(), "hustlex ethiopia", "ethiopian jobs"],
    headline: title,
    introduction: `Explore current ${title.toLowerCase()} posted by employers and businesses on HustleX Ethiopia.`,
    isEmpty: true,
    stats: { count: 0, avgRate: "Verified Budgets" },
    listHeadline: `Open ${title}`,
    items: [],
    faqs: [
      {
        question: `How do I apply for ${title.toLowerCase()} on HustleX?`,
        answer: "Create a free HustleX account, complete your profile, and submit an application directly on any open listing.",
      },
      {
        question: "Are job listings on HustleX reviewed?",
        answer: "Yes. New listings are checked before going live, upfront application fees are prohibited, and users can report suspicious posts.",
      },
    ],
    breadcrumbsName: title,
    relatedLinks: related,
  };
}

const ProgrammaticSEOPage: React.FC = () => {
  const { skill, locationOrSkill, jobTitle } = useParams<any>();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const darkMode = useAppSelector((s) => s.theme.darkMode);
  const t = useTranslation();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ProgrammaticData | null>(null);

  useEffect(() => {
    const fetchProgrammaticData = async () => {
      setLoading(true);
      setError(null);

      const cleanPathSlug = pathname.replace(/^\/+|\/+$/g, "").toLowerCase();
      if (ETHIOPIAN_KEYWORD_SLUGS.has(cleanPathSlug)) {
        try {
          const res = await apiService.getEthiopianLandingPageData(cleanPathSlug);
          if (res && typeof res === "object" && res.headline) {
            setData(res);
          } else {
            setData(buildEthiopianFallbackData(cleanPathSlug));
          }
        } catch {
          setData(buildEthiopianFallbackData(cleanPathSlug));
        } finally {
          setLoading(false);
        }
        return;
      }

      let type = "";
      let slug = "";

      // Determine page type and slug based on route URL structure
      if (pathname.startsWith("/hire-") && pathname.endsWith("-developers")) {
        type = "hire-developers";
        slug = pathname.replace("/hire-", "").replace("-developers", "");
      } else if (pathname.startsWith("/freelancers/") && locationOrSkill) {
        slug = locationOrSkill;
        // Try fetching freelancers-skill first, if it fails fallback to freelancers-location
        try {
          const res = await apiService.getProgrammaticSEOData("freelancers-skill", slug);
          if (res) {
            setData(res);
            setLoading(false);
            return;
          }
        } catch (e) {
          // Fallback to location search
          type = "freelancers-location";
        }
      } else if (pathname.startsWith("/jobs/") && jobTitle) {
        type = "jobs-title";
        slug = jobTitle;
      } else if (pathname.startsWith("/skills/") && skill) {
        type = "skills-page";
        slug = skill;
      }

      if (!type && !data) {
        setError("Invalid URL parameters for landing page");
        setLoading(false);
        return;
      }

      try {
        const res = await apiService.getProgrammaticSEOData(type, slug);
        if (res) {
          setData(res);
        } else {
          setError("Landing page data not available for this keyword");
        }
      } catch (err: any) {
        console.error("Programmatic page data fetch failed:", err);
        setError(err.response?.data?.message || "Failed to load custom landing page.");
      } finally {
        setLoading(false);
      }
    };

    fetchProgrammaticData();
  }, [pathname, skill, locationOrSkill, jobTitle]);

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${darkMode ? "bg-black text-white" : "bg-slate-50 text-slate-900"}`}>
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-slate-400">{t.secondaryPages?.loadingDirectory || "Loading listings..."}</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center p-6 ${darkMode ? "bg-black text-white" : "bg-slate-50 text-slate-900"}`}>
        <div className={`text-center max-w-md p-8 rounded-2xl border ${darkMode ? "bg-white/[0.03] border-white/10" : "bg-white border-slate-200"} shadow-sm`}>
          <h1 className="text-xl font-bold mb-2">{t.secondaryPages?.directoryLandingPage || "Job Directory"}</h1>
          <p className={`text-sm mb-6 ${darkMode ? "text-slate-400" : "text-slate-600"}`}>
            {error || "No listings are available for this category right now."}
          </p>
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => navigate("/job-listings")}
              className="w-full py-2.5 rounded-xl font-semibold text-sm bg-cyan-600 hover:bg-cyan-500 text-white transition-colors"
            >
              Browse All Jobs
            </button>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className={`w-full py-2.5 rounded-xl font-semibold text-sm border transition-colors ${
                darkMode ? "border-white/15 text-slate-300 hover:bg-white/5" : "border-slate-300 text-slate-700 hover:bg-slate-50"
              }`}
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  // FAQ Schema Structured Data
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": data.faqs.map((faq) => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer,
      },
    })),
  };

  const breadcrumbsSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://hustlexet.com",
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": data.breadcrumbsName,
        "item": `https://hustlexet.com${pathname}`,
      },
    ],
  };

  const isFreelancerList = pathname.includes("freelancers") || pathname.includes("hire-") || pathname.includes("skills");

  const collectionPageSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": data.headline,
    "description": data.metaDescription,
    "url": `https://hustlexet.com${pathname}`,
    "mainEntity": {
      "@type": "ItemList",
      "numberOfItems": data.items.length,
      "itemListElement": data.items.map((item, idx) => ({
        "@type": "ListItem",
        "position": idx + 1,
        "name": item.title,
        "url": item.url.startsWith("http") ? item.url : `https://hustlexet.com${item.url}`,
      })),
    },
  };

  return (
    <main className={`min-h-screen pb-20 ${darkMode ? "bg-black text-white" : "bg-slate-50 text-slate-900"}`}>
      <SEO
        title={data.metaTitle}
        description={data.metaDescription}
        keywords={data.keywords}
        canonical={`https://hustlexet.com${pathname}`}
        noindex={Boolean(data.isEmpty || data.items.length === 0)}
        ogTitle={data.headline}
        ogDescription={data.metaDescription}
        ogImage="https://hustlexet.com/Logo.png"
        structuredData={[collectionPageSchema, faqSchema, breadcrumbsSchema]}
      />

      {/* Formal Header */}
      <section className={`pt-28 pb-10 border-b ${darkMode ? "border-white/10 bg-white/[0.02]" : "border-slate-200 bg-white"}`}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <nav aria-label="Breadcrumb" className="text-xs font-medium mb-4 text-slate-500">
            <Link to="/" className="hover:text-cyan-500">Home</Link>
            <span className="mx-2">/</span>
            <span className={darkMode ? "text-slate-300" : "text-slate-700"}>{data.breadcrumbsName}</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                {data.headline}
              </h1>
              <p className={`text-sm sm:text-base mt-3 leading-relaxed ${darkMode ? "text-slate-300" : "text-slate-600"}`}>
                {data.introduction}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => navigate("/job-listings")}
                className="px-5 py-2.5 rounded-xl font-semibold bg-cyan-600 hover:bg-cyan-500 text-white transition-colors inline-flex items-center gap-2 text-sm"
              >
                Browse All Jobs <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate("/signup?role=client")}
                className={`px-5 py-2.5 rounded-xl font-semibold border transition-colors text-sm ${
                  darkMode ? "border-white/15 hover:bg-white/5 text-white" : "border-slate-300 hover:bg-slate-50 text-slate-700"
                }`}
              >
                Post a Job
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            <div className="flex items-center justify-between border-b pb-3 border-white/10">
              <h2 className="text-lg font-bold">{data.listHeadline}</h2>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${darkMode ? "bg-white/5 text-slate-300" : "bg-slate-200/70 text-slate-700"}`}>
                {data.items.length} {data.items.length === 1 ? "listing" : "listings"}
              </span>
            </div>

            {data.items.length === 0 ? (
              <div className={`p-8 rounded-2xl border text-center ${darkMode ? "bg-white/[0.02] border-white/10" : "bg-white border-slate-200"}`}>
                <p className={`text-sm mb-4 ${darkMode ? "text-slate-300" : "text-slate-600"}`}>
                  No open positions in this category right now.
                </p>
                <Link
                  to="/job-listings"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-semibold"
                >
                  See All Open Jobs <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {data.items.map((item, index) => (
                  <Link
                    key={index}
                    to={item.url}
                    className={`block p-5 rounded-2xl border transition-colors group ${
                      darkMode ? "bg-white/[0.03] border-white/10 hover:border-cyan-500/40" : "bg-white border-slate-200 hover:border-cyan-500"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h3 className="font-bold text-base sm:text-lg group-hover:text-cyan-500 transition-colors">
                          {item.title}
                        </h3>
                        <p className={`text-xs mt-1 font-medium ${darkMode ? "text-cyan-400" : "text-cyan-700"}`}>
                          {item.subtitle}
                        </p>
                        <p className={`text-sm mt-2 line-clamp-2 ${darkMode ? "text-slate-400" : "text-slate-600"}`}>
                          {item.snippet}
                        </p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-cyan-500 shrink-0 mt-1" />
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {data.faqs.length > 0 && (
              <section className="pt-4 space-y-2.5">
                <h2 className="text-lg font-bold mb-3">Frequently Asked Questions</h2>
                {data.faqs.map((faq, idx) => (
                  <details
                    key={idx}
                    className={`p-4 rounded-xl border ${
                      darkMode ? "bg-white/[0.02] border-white/10" : "bg-white border-slate-200"
                    }`}
                  >
                    <summary className="cursor-pointer font-semibold text-sm">{faq.question}</summary>
                    <p className={`text-sm mt-2.5 leading-relaxed ${darkMode ? "text-slate-400" : "text-slate-600"}`}>{faq.answer}</p>
                  </details>
                ))}
              </section>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className={`rounded-2xl border p-5 ${darkMode ? "bg-white/[0.02] border-white/10" : "bg-white border-slate-200"}`}>
              <h2 className="font-bold text-sm uppercase tracking-wider text-slate-400 mb-3">Related Categories</h2>
              <div className={`divide-y ${darkMode ? "divide-white/5" : "divide-slate-100"}`}>
                {data.relatedLinks.map((link, idx) => (
                  <Link
                    key={idx}
                    to={link.url}
                    className={`text-sm py-2.5 hover:text-cyan-500 transition-colors flex items-center justify-between ${
                      darkMode ? "text-slate-300" : "text-slate-700"
                    }`}
                  >
                    <span>{link.name}</span>
                    <ChevronRight className="w-4 h-4 opacity-50" />
                  </Link>
                ))}
              </div>
            </div>

            <div className={`rounded-2xl border p-5 ${darkMode ? "bg-white/[0.02] border-white/10" : "bg-white border-slate-200"}`}>
              <h2 className="font-bold text-sm uppercase tracking-wider text-slate-400 mb-3">Career Tools</h2>
              <div className={`divide-y ${darkMode ? "divide-white/5" : "divide-slate-100"}`}>
                <Link
                  to="/free-cv-builder"
                  className={`text-sm py-2.5 hover:text-cyan-500 transition-colors flex items-center justify-between ${
                    darkMode ? "text-slate-300" : "text-slate-700"
                  }`}
                >
                  <span>Free CV Builder</span>
                  <ChevronRight className="w-4 h-4 opacity-50" />
                </Link>
                <Link
                  to="/ethiopian-salary-calculator"
                  className={`text-sm py-2.5 hover:text-cyan-500 transition-colors flex items-center justify-between ${
                    darkMode ? "text-slate-300" : "text-slate-700"
                  }`}
                >
                  <span>Ethiopian Salary Calculator</span>
                  <ChevronRight className="w-4 h-4 opacity-50" />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
};

export default ProgrammaticSEOPage;
