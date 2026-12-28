import React, { Suspense, lazy, useState, useEffect } from "react";
import { useAppDispatch, useAppSelector, useAuth } from "../store/hooks";
import { setLanguage } from "../store/languageSlice";
import { useNavigate } from "react-router-dom";
import HomeNavbar from "../components/HomeNavbar";
import { useTranslation } from "../hooks/useTranslation";
import { getActiveRole } from "../utils/activeRole";
import { HomeSEO } from "../components/SEO";
import { MagneticButton } from "../components/ui/MagneticButton";
import { HeroSearchBar } from "../components/home/HeroSearchBar";
import { Briefcase, Rocket, Lock, MessageCircle } from "lucide-react";

// Hero Images
import heroBackground from "../Images/Herobg.webp";
import heroBackgroundMobile from "../Images/Herobg-mobile.webp";

const FloatingChatBot = lazy(() => import("../components/FloatingChatBot"));
const HomeBelowFold = lazy(() => import("../components/home/HomeBelowFold"));

const HERO_CATEGORIES = [
  { title: "Technology & Software", count: "Developer, IT Support, DevOps" },
  { title: "Artificial Intelligence & Data Science", count: "AI Engineer, Data Analyst" },
  { title: "Design & Creative", count: "Graphic Designer, UI/UX Designer" },
  { title: "Marketing & Advertising", count: "Digital Marketer, SEO Specialist" },
  { title: "Sales & Business Development", count: "Sales Agent, Account Manager" },
  { title: "Accounting & Finance", count: "Accountant, Auditor, Banker" },
  { title: "Business & Management", count: "Manager, Business Analyst" },
  { title: "Human Resources & Recruitment", count: "HR Officer, Recruiter" },
  { title: "Administration & Office Support", count: "Receptionist, Secretary" },
  { title: "Customer Service & Support", count: "Call Center Agent, Support Rep" },
  { title: "Healthcare & Medical", count: "Doctor, Nurse, Pharmacist" },
  { title: "Education & Training", count: "Teacher, Tutor, Lecturer" },
  { title: "Engineering", count: "Civil, Mechanical, Electrical" },
  { title: "Construction & Architecture", count: "Architect, Contractor, Mason" },
  { title: "Legal & Compliance", count: "Lawyer, Legal Advisor" },
  { title: "Media & Entertainment", count: "Photographer, Actor, Video Editor" },
  { title: "Writing & Translation", count: "Copywriter, Translator, Editor" },
  { title: "Hospitality & Tourism", count: "Hotel Staff, Tour Guide" },
  { title: "Food & Beverage", count: "Chef, Waiter, Barista" },
  { title: "Transportation & Logistics", count: "Driver, Courier, Dispatcher" },
  { title: "Manufacturing & Production", count: "Machine Operator, Factory Worker" },
  { title: "Agriculture & Livestock", count: "Farmer, Agronomist, Vet" },
  { title: "Retail & E-commerce", count: "Cashier, Store Manager" },
  { title: "Skilled Trades & Maintenance", count: "Electrician, Plumber, Mechanic" },
  { title: "Domestic & Personal Services", count: "Cleaner, Babysitter, Housekeeper" },
  { title: "Beauty, Fashion & Wellness", count: "Barber, Makeup Artist, Tailor" },
  { title: "Security & Safety", count: "Security Guard, Safety Officer" },
  { title: "NGO & Humanitarian Services", count: "Project Officer, Social Worker" },
  { title: "Government & Public Services", count: "Civil Servant, Policy Officer" },
  { title: "Sports & Fitness", count: "Coach, Personal Trainer" },
];

const Home: React.FC<{ initialLanguage?: "en" | "am" }> = ({ initialLanguage }) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const darkMode = useAppSelector((s) => s.theme.darkMode);
  const language = useAppSelector((s) => s.language.language);
  const t = useTranslation();
  const { isAuthenticated, user } = useAuth();
  const [mountBelowFold, setMountBelowFold] = useState(false);
  const [chatBotLoaded, setChatBotLoaded] = useState(false);

  useEffect(() => {
    if (initialLanguage === "am" && language !== "am") {
      dispatch(setLanguage("am"));
    }
  }, [initialLanguage, language, dispatch]);

  // Mount below-the-fold sections on first user interaction or idle so initial TBT & LCP stay minimal
  useEffect(() => {
    let mounted = false;
    let timerId: number | undefined;
    let idleId: number | undefined;

    const triggerMount = () => {
      if (mounted) return;
      mounted = true;
      setMountBelowFold(true);
      cleanup();
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    const events = ["scroll", "pointerdown", "keydown", "touchstart", "wheel"] as const;
    const cleanup = () => {
      events.forEach((ev) => window.removeEventListener(ev, triggerMount));
      if (timerId !== undefined) window.clearTimeout(timerId);
      if (idleId !== undefined && typeof win.cancelIdleCallback === "function") {
        win.cancelIdleCallback(idleId);
      }
    };

    events.forEach((ev) => window.addEventListener(ev, triggerMount, { passive: true, once: true }));

    if (typeof win.requestIdleCallback === "function") {
      idleId = win.requestIdleCallback(triggerMount, { timeout: 2200 });
    } else {
      timerId = window.setTimeout(triggerMount, 1800);
    }

    return cleanup;
  }, []);

  // Strict authentication guard for protected actions
  const navigateWithAuth = (targetPath: string) => {
    if (isAuthenticated && user) {
      navigate(targetPath);
    } else {
      navigate(`/signup?redirect=${encodeURIComponent(targetPath)}`);
    }
  };

  const handleGetStarted = () => {
    if (isAuthenticated && user) {
      const role = getActiveRole(user);
      if (role === "client") {
        navigate("/dashboard/hiring");
      } else if (role === "freelancer") {
        navigate("/dashboard/freelancer");
      } else {
        navigate("/job-listings");
      }
    } else {
      navigate("/signup?redirect=/job-listings");
    }
  };

  return (
    <>
      <HomeSEO lang={initialLanguage} />
      <div
        className={`relative min-h-screen overflow-x-hidden transition-colors duration-300 ${darkMode ? "bg-[#000000] text-white" : "bg-slate-50 text-slate-900"
          }`}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-cyan-600 focus:text-white focus:font-semibold focus:shadow-lg"
        >
          Skip to main content
        </a>
        {/* Subtle Global Background Grid */}
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed inset-0 z-0 ${darkMode
            ? "bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:28px_28px] opacity-30"
            : "bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:28px_28px] opacity-45"
            }`}
        />

        <HomeNavbar />

        <main id="main-content">
          {/* ================= HERO SECTION ================= */}
          <section
            className="relative z-20 min-h-[92vh] flex items-center pt-24 pb-16 sm:pt-28 sm:pb-20 overflow-visible"
          >
            {/* Ambient Subtle Orbs */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute -top-24 -left-24 h-[440px] w-[440px] rounded-full blur-[120px] ${darkMode ? "bg-white/[0.03]" : "bg-slate-300/25"
                }`}
            />
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-0 right-0 h-[420px] w-[420px] rounded-full blur-[130px] ${darkMode ? "bg-cyan-500/[0.06]" : "bg-cyan-400/10"
                }`}
            />

            {/* Hero Background Artwork */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
            >
              {/* Locked hero artwork position — do not modify */}
              <img
                src={heroBackground}
                alt=""
                width={1344}
                height={756}
                fetchPriority="high"
                decoding="sync"
                className={`hidden md:block absolute inset-0 w-full h-full object-contain brightness-105 contrast-105 ${darkMode ? "opacity-65 lg:opacity-75" : "opacity-95"
                  }`}
                style={{ objectPosition: "100% 100%", transform: "translate(7%, 14%)" }}
              />
              <div
                className={`absolute inset-y-0 left-0 w-full lg:w-[42%] ${darkMode
                  ? "bg-gradient-to-r from-[#000000]/80 via-[#000000]/40 to-transparent"
                  : "hidden lg:block bg-gradient-to-r from-slate-50/70 via-slate-50/20 to-transparent"
                  }`}
              />
            </div>

            <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
                {/* Left Column: Kinetic Copy + Enhanced Search CTA */}
                <div className="lg:col-span-7 text-left">
                  {/* Headline */}
                  <h1
                    className={`text-4xl sm:text-5xl lg:text-6xl xl:text-[4.25rem] font-extrabold tracking-tight leading-[1.08] mb-6 ${darkMode ? "text-white" : "text-slate-900"
                      }`}
                  >
                    <span className="sr-only">
                      HustleX (Hustle X) — Ethiopia&apos;s #1 Freelance Marketplace —{" "}
                    </span>
                    <span>{t.hero.title}</span>{" "}
                    <span className="bg-gradient-to-r from-cyan-400 via-cyan-500 to-sky-500 bg-clip-text text-transparent">
                      {t.hero.titleHighlight}
                    </span>
                  </h1>

                  {/* Subtitle */}
                  <p
                    className={`text-base sm:text-lg lg:text-xl leading-relaxed max-w-2xl mb-8 ${darkMode ? "text-slate-300" : "text-slate-600"
                      }`}
                  >
                    {t.hero.subtitle}{" "}
                    <span
                      className={`font-semibold ${darkMode ? "text-white" : "text-slate-900"
                        }`}
                    >
                      {t.hero.subtitleHighlight}
                    </span>
                  </p>

                  {/* Enhanced Interactive Search Bar with Mode, Filters, Autocomplete & Auth Guards */}
                  <div>
                    <HeroSearchBar
                      darkMode={darkMode}
                      isAuthenticated={isAuthenticated}
                      categories={HERO_CATEGORIES}
                      onNavigatePublic={(path) => navigate(path)}
                      onNavigateAuth={navigateWithAuth}
                    />
                  </div>

                  {/* Primary & Auth-Gated Secondary CTAs */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                    <MagneticButton className="w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={handleGetStarted}
                        className="w-full sm:w-auto cursor-pointer inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-cyan-500 via-cyan-600 to-sky-600 hover:from-cyan-400 hover:to-sky-500 px-8 py-4 text-base sm:text-lg font-bold text-white shadow-xl shadow-cyan-500/30 transition-all duration-200"
                      >
                        <Rocket className="w-5 h-5" />
                        <span>{t.hero.getStarted}</span>
                      </button>
                    </MagneticButton>

                    <MagneticButton className="w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={() => navigateWithAuth("/post-job")}
                        className={`w-full sm:w-auto cursor-pointer inline-flex items-center justify-center gap-2 rounded-full border px-7 py-4 text-base font-semibold transition-all duration-200 ${darkMode
                          ? "border-white/15 bg-white/5 text-white hover:border-cyan-400/50 hover:bg-cyan-500/10"
                          : "border-slate-300 bg-white/90 text-slate-800 hover:border-cyan-500 hover:text-cyan-700 shadow-sm"
                          }`}
                      >
                        <Briefcase className="w-4 h-4 text-cyan-500" />
                        <span>{t.postJob?.postAJob || "Post a Job"}</span>
                        {!isAuthenticated && (
                          <Lock
                            className="w-3.5 h-3.5 text-slate-400"
                            aria-label="Sign in required"
                          />
                        )}
                      </button>
                    </MagneticButton>
                  </div>

                  {/* Responsive Mobile Hero Artwork */}
                  <div className="mt-8 md:hidden flex justify-center">
                    <img
                      src={heroBackgroundMobile}
                      alt="HustleX freelance marketplace illustration"
                      width={640}
                      height={360}
                      fetchPriority="high"
                      decoding="sync"
                      className={`w-full max-w-sm h-auto object-contain brightness-105 contrast-105 ${darkMode ? "opacity-90" : "opacity-100"
                        }`}
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {mountBelowFold ? (
            <Suspense fallback={<div className="min-h-[60vh]" />}>
              <HomeBelowFold
                darkMode={darkMode}
                language={language}
                isAuthenticated={isAuthenticated}
                navigate={navigate}
                navigateWithAuth={navigateWithAuth}
                handleGetStarted={handleGetStarted}
              />
            </Suspense>
          ) : (
            <footer className={`relative z-10 border-t py-8 px-4 sm:px-6 lg:px-8 text-xs ${darkMode ? "border-white/10 text-slate-400 bg-black" : "border-slate-200 text-slate-600 bg-slate-50"}`}>
              <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex flex-wrap items-center justify-center gap-4">
                  <a href="/privacy-policy" className="hover:text-cyan-500">Privacy Policy</a>
                  <a href="/terms-of-service" className="hover:text-cyan-500">Terms of Service</a>
                  <a href="/trust-and-safety" className="hover:text-cyan-500">Trust &amp; Safety</a>
                  <a href="/sitemap.html" className="hover:text-cyan-500">Site Map</a>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-4">
                  <a href="tel:+251942927999" className="hover:text-cyan-500">+251 942 927 999</a>
                  <a href="mailto:hustlexet@gmail.com" className="hover:text-cyan-500">hustlexet@gmail.com</a>
                </div>
              </div>
            </footer>
          )}
        </main>

        {/* Floating Chat Bot: lightweight launcher until clicked to keep TBT near 0ms */}
        {!chatBotLoaded ? (
          <button
            type="button"
            aria-label="Open HustleX AI Assistant"
            title="HustleX AI Assistant"
            onClick={() => setChatBotLoaded(true)}
            className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full shadow-2xl flex items-center justify-center bg-gradient-to-br from-cyan-500 to-blue-500 text-white hover:scale-110 active:scale-95 transition-transform duration-150 cursor-pointer"
          >
            <MessageCircle className="w-6 h-6" />
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white" />
          </button>
        ) : (
          <Suspense fallback={null}>
            <FloatingChatBot defaultOpen />
          </Suspense>
        )}
      </div>
    </>
  );
};

export default Home;
