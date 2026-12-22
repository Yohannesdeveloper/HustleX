import React from "react";
import { Link } from "react-router-dom";
import { useAppSelector } from "../store/hooks";
import { NoIndexSEO } from "../components/SEO";

const NotFound: React.FC = () => {
  const darkMode = useAppSelector((s) => s.theme.darkMode);

  return (
    <>
      <NoIndexSEO
        title="Page Not Found | HustleX"
        description="The page you are looking for could not be found on HustleX."
      />
      <main
        className={`min-h-[75vh] flex items-center justify-center px-4 py-16 ${
          darkMode ? "bg-black text-white" : "bg-slate-50 text-slate-900"
        }`}
      >
        <div
          className={`max-w-lg w-full text-center rounded-3xl border p-8 sm:p-10 space-y-5 ${
            darkMode
              ? "bg-white/[0.03] border-white/10"
              : "bg-white border-slate-200 shadow-sm"
          }`}
        >
          <p className="text-sm font-bold uppercase tracking-widest text-cyan-500">
            404 Error
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Page Not Found
          </h1>
          <p className={`text-sm sm:text-base ${darkMode ? "text-gray-400" : "text-slate-600"}`}>
            The page you requested does not exist or may have been moved. Explore our main pages below.
          </p>
          <nav
            aria-label="Helpful links"
            className="flex flex-wrap items-center justify-center gap-3 pt-2"
          >
            <Link
              to="/"
              className="px-5 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-400 hover:to-blue-500 transition-all"
            >
              Go Home
            </Link>
            <Link
              to="/job-listings"
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold border transition-all ${
                darkMode
                  ? "border-white/20 text-gray-200 hover:bg-white/10"
                  : "border-slate-300 text-slate-700 hover:bg-slate-100"
              }`}
            >
              Job Listings
            </Link>
            <Link
              to="/how-it-works"
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold border transition-all ${
                darkMode
                  ? "border-white/20 text-gray-200 hover:bg-white/10"
                  : "border-slate-300 text-slate-700 hover:bg-slate-100"
              }`}
            >
              How It Works
            </Link>
          </nav>
        </div>
      </main>
    </>
  );
};

export default NotFound;
