import React from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useAppSelector } from "../store/hooks";
import SEO from "../components/SEO";

const PAGE_CONTENT: Record<
  string,
  {
    title: string;
    metaTitle: string;
    metaDescription: string;
    intro: string;
    sections: { heading: string; body: string }[];
  }
> = {
  "/editorial-policy": {
    title: "Editorial Policy",
    metaTitle: "Editorial Policy | HustleX Ethiopia",
    metaDescription: "How HustleX reviews and updates job listings.",
    intro: "We keep job listings honest, clear, and up to date.",
    sections: [
      {
        heading: "Job Reviews",
        body: "Every new job goes through a quick check before going live. Duplicate posts are blocked, and expired jobs are closed automatically.",
      },
      {
        heading: "Clear Sources",
        body: "When a job comes from a partner or third party, we show who posted it and how to apply.",
      },
      {
        heading: "Reporting",
        body: "If you spot a misleading or expired job, you can report it directly on the job page.",
      },
    ],
  },
  "/trust-and-safety": {
    title: "Trust & Safety",
    metaTitle: "Trust & Safety | HustleX",
    metaDescription: "How HustleX keeps hiring and freelancing safe.",
    intro: "Simple rules that keep both job seekers and employers safe on HustleX.",
    sections: [
      {
        heading: "No Upfront Fees",
        body: "Employers are never allowed to ask applicants for money to apply or interview.",
      },
      {
        heading: "Verified Accounts",
        body: "We check company and freelancer details and show verified badges on trusted profiles.",
      },
      {
        heading: "Need Help?",
        body: "Email hustlexet@gmail.com anytime if something looks off.",
      },
    ],
  },
  "/salary-report-ethiopia": {
    title: "Ethiopia Market Overview",
    metaTitle: "Ethiopia Job & Freelance Market Overview | HustleX",
    metaDescription: "In-demand skills and hiring trends across Ethiopia on HustleX.",
    intro: "What employers in Ethiopia are hiring for right now.",
    sections: [
      {
        heading: "Popular Tech & Digital Skills",
        body: "React, Node.js, Python, Flutter, UI/UX design, and digital marketing are among the most requested skills in Addis Ababa and for remote work.",
      },
      {
        heading: "Pay & Contracts",
        body: "Listings on HustleX use ETB or USD depending on whether the role is local full-time, part-time, or remote contract work.",
      },
    ],
  },
};

const ETHIOPIAN_LINKS = [
  { label: "Jobs in Ethiopia", to: "/jobs-in-ethiopia" },
  { label: "Jobs in Addis Ababa", to: "/jobs-in-addis-ababa" },
  { label: "Remote Jobs in Ethiopia", to: "/remote-jobs-in-ethiopia" },
  { label: "Freelance Jobs in Ethiopia", to: "/freelance-jobs-in-ethiopia" },
  { label: "Software Developer Jobs in Ethiopia", to: "/software-developer-jobs-in-ethiopia" },
  { label: "NGO Jobs in Ethiopia", to: "/ngo-jobs-in-ethiopia" },
];

const TrustAndEditorialPage: React.FC = () => {
  const { pathname } = useLocation();
  const darkMode = useAppSelector((s) => s.theme.darkMode);
  const content = PAGE_CONTENT[pathname] || PAGE_CONTENT["/editorial-policy"];
  const canonicalUrl = `https://hustlexet.com${pathname}`;

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: content.title,
      description: content.metaDescription,
      url: canonicalUrl,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://hustlexet.com/" },
        { "@type": "ListItem", position: 2, name: content.title, item: canonicalUrl },
      ],
    },
  ];

  return (
    <main className={`min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 ${darkMode ? "bg-black text-white" : "bg-slate-50 text-slate-900"}`}>
      <SEO
        title={content.metaTitle}
        description={content.metaDescription}
        canonical={canonicalUrl}
        structuredData={schema}
      />
      <div className="max-w-4xl mx-auto">
        <nav aria-label="Breadcrumb" className="text-sm mb-6 text-slate-500">
          <Link to="/" className="hover:text-cyan-500">Home</Link>
          <span className="mx-2">/</span>
          <span>{content.title}</span>
        </nav>

        <h1 className="text-3xl sm:text-4xl font-extrabold mb-4">{content.title}</h1>
        <p className={`text-lg mb-10 leading-relaxed ${darkMode ? "text-slate-300" : "text-slate-600"}`}>
          {content.intro}
        </p>

        <div className="space-y-6 mb-12">
          {content.sections.map((sec) => (
            <section
              key={sec.heading}
              className={`p-6 rounded-2xl border ${darkMode ? "bg-white/[0.03] border-white/10" : "bg-white border-slate-200"}`}
            >
              <h2 className="text-xl font-bold mb-2">{sec.heading}</h2>
              <p className={`leading-relaxed ${darkMode ? "text-slate-300" : "text-slate-600"}`}>{sec.body}</p>
            </section>
          ))}
        </div>

        <section className={`p-6 rounded-2xl border ${darkMode ? "bg-white/[0.02] border-white/10" : "bg-white border-slate-200"}`}>
          <h2 className="text-lg font-bold mb-4">Explore Ethiopian Job Categories</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {ETHIOPIAN_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-center justify-between px-4 py-3 rounded-xl border border-cyan-500/20 hover:border-cyan-500 text-cyan-500 font-medium transition-colors"
              >
                <span>{item.label}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
};

export default TrustAndEditorialPage;
