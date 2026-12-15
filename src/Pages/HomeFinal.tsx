import React, { useState, useEffect } from "react";
import { useAppSelector, useAuth } from "../store/hooks";
import {
  motion,
  AnimatePresence,
  MotionConfig,
} from "framer-motion";
import { useNavigate, Link } from "react-router-dom";
import FloatingChatBot from "../components/FloatingChatBot";
import HomeNavbar from "../components/HomeNavbar";
import { useTranslation } from "../hooks/useTranslation";
import { getActiveRole } from "../utils/activeRole";
import { HomeSEO } from "../components/SEO";
import { SpotlightCard } from "../components/ui/SpotlightCard";
import { AnimatedCounter } from "../components/ui/AnimatedCounter";
import { MagneticButton } from "../components/ui/MagneticButton";
import { HeroSearchBar } from "../components/home/HeroSearchBar";
import TextLoop from "../components/TextLoop";
import FoldText from "../components/FoldText";
import { AchievementBadge } from "../components/AchievementBadge";
import StarRating from "../components/StarRating";
import apiService from "../services/api";

// Images
import heroBackground from "../Images/Herobg.png";
import avatar2 from "../Images/Freelancers/Samuel.png";
import avatar3 from "../Images/Freelancers/messie.png";
import avatar4 from "../Images/Teams/Dagi.jpg";
import beuLogo from "../assets/logos/beu.png";

// Crisp Lucide UI Icons
import {
  Search,
  ArrowRight,
  Zap,
  CheckCircle2,
  Star,
  Users,
  Briefcase,
  TrendingUp,
  Award,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Code2,
  PenTool,
  Megaphone,
  Smartphone,
  FileText,
  Languages,
  Building2,
  UserCheck,
  Globe2,
  Layers,
  Bot,
  Video,
  ShoppingCart,
  Headphones,
  HeartPulse,
  Scale,
  Compass,
  Shield,
  GraduationCap,
  Camera,
  Wallet,
  FileCheck2,
  MessageSquare,
  Heart,
  Rocket,
  Quote,
  Lock,
  MapPin,
  X,
  Calculator,
  HardHat,
  Hotel,
  Utensils,
  Truck,
  Factory,
  Sprout,
  Wrench,
  Sparkles,
  Scissors,
  HandHeart,
  Landmark,
  Dumbbell,
} from "lucide-react";

// Brand social icons
import {
  FaFacebook,
  FaLinkedin,
  FaInstagram,
  FaYoutube,
  FaTelegramPlane,
} from "react-icons/fa";
import { FaXTwitter, FaTiktok } from "react-icons/fa6";

const Home = () => {
  const navigate = useNavigate();
  const darkMode = useAppSelector((s) => s.theme.darkMode);
  const t = useTranslation();
  const { isAuthenticated, user } = useAuth();
  const [isLoaded, setIsLoaded] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [categoryFreelancersCache, setCategoryFreelancersCache] = useState<Record<string, any[]>>({});
  const [categoryLoading, setCategoryLoading] = useState(false);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [categorySearch, setCategorySearch] = useState("");
  const [showAllCategories, setShowAllCategories] = useState(false);

  const handleToggleCategory = async (categoryTitle: string) => {
    if (activeCategory === categoryTitle) {
      setActiveCategory(null);
      setCategorySearch("");
      return;
    }

    setActiveCategory(categoryTitle);
    setCategoryError(null);
    setCategorySearch("");

    if (categoryFreelancersCache[categoryTitle]) {
      return;
    }

    try {
      setCategoryLoading(true);
      const data = await apiService.getPublicFreelancers(categoryTitle, 30);
      const list = Array.isArray(data?.freelancers) ? data.freelancers : [];
      setCategoryFreelancersCache((prev) => ({
        ...prev,
        [categoryTitle]: list,
      }));
    } catch (err) {
      console.error(`Error loading ${categoryTitle} freelancers:`, err);
      setCategoryError("Unable to load freelancers right now. Please try again.");
    } finally {
      setCategoryLoading(false);
    }
  };

  const activeFreelancers = activeCategory ? categoryFreelancersCache[activeCategory] || [] : [];
  const filteredCategoryFreelancers = activeFreelancers.filter((freelancer) => {
    const q = categorySearch.trim().toLowerCase();
    if (!q) return true;
    const profile = freelancer.profile || {};
    const fullName = `${profile.firstName || ""} ${profile.lastName || ""}`.toLowerCase();
    const primarySkill = String(profile.primarySkill || "").toLowerCase();
    const location = String(profile.location || "").toLowerCase();
    const skills = Array.isArray(profile.skills) ? profile.skills.join(" ").toLowerCase() : "";
    return (
      fullName.includes(q) ||
      primarySkill.includes(q) ||
      location.includes(q) ||
      skills.includes(q)
    );
  });
  const [openFaqIndices, setOpenFaqIndices] = useState<number[]>([0]);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const toggleFaq = (index: number) => {
    setOpenFaqIndices((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const homeFaqs = [
    { question: t.faq.whatIsHustleX, answer: t.faq.whatIsHustleXAnswer },
    {
      question: t.faq.howDoIGetStartedAsFreelancer,
      answer: t.faq.howDoIGetStartedAsFreelancerAnswer,
    },
    {
      question: t.faq.howDoIPostJobAsClient,
      answer: t.faq.howDoIPostJobAsClientAnswer,
    },
    { question: t.faq.whatAreTheFees, answer: t.faq.whatAreTheFeesAnswer },
    {
      question: t.faq.howDoICommunicate,
      answer: t.faq.howDoICommunicateAnswer,
    },
    {
      question: t.faq.isCustomerSupportAvailable,
      answer: t.faq.isCustomerSupportAvailableAnswer,
    },
  ];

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

  const logos: { src: string; alt: string }[] = [
    { src: "/logos/Airlines.png", alt: "Ethiopian Airlines" },
    { src: "/logos/etc.png", alt: "Ethio Telecom" },
    { src: "/logos/cbe.png", alt: "Commercial Bank of Ethiopia" },
    { src: "/logos/telebirr.jpg", alt: "Telebirr" },
    { src: "/logos/Awash.png", alt: "Awash Bank" },
    { src: "/logos/chapa.svg", alt: "Chapa" },
    { src: "/logos/CBE-Birr-01.jpg", alt: "CBE Birr" },
    { src: "/logos/AAU.png", alt: "Addis Ababa University" },
    { src: beuLogo, alt: "BeU Delivery" },
    { src: "/logos/gift.png", alt: "Gift Real Estate" },
    { src: "/logos/dashen-bank.png", alt: "Dashen Bank" },
    { src: "/logos/bank-of-abyssinia.png", alt: "Bank of Abyssinia" },
    { src: "/logos/safaricom-ethiopia.svg", alt: "Safaricom Ethiopia" },
    { src: "/logos/ride-ethiopia.svg", alt: "RIDE" },
    { src: "/logos/hibret-bank.svg", alt: "Hibret Bank" },
    { src: "/logos/zemen-bank.png", alt: "Zemen Bank" },
    { src: "/logos/coop-bank-oromia.svg", alt: "Cooperative Bank of Oromia" },
    { src: "/logos/nib-bank.png", alt: "Nib International Bank" },
    { src: "/logos/wegagen-bank.png", alt: "Wegagen Bank" },
    { src: "/logos/bunna-bank.png", alt: "Bunna Bank" },
    { src: "/logos/enat-bank.png", alt: "Enat Bank" },
    { src: "/logos/amhara-bank.svg", alt: "Amhara Bank" },
    { src: "/logos/ethiopian-insurance.png", alt: "Ethiopian Insurance Corporation" },
  ];

  const categories = [
    { icon: Code2, title: "Technology & Software", count: "Developer, IT Support, DevOps", accent: "from-cyan-500 to-blue-600" },
    { icon: Bot, title: "Artificial Intelligence & Data Science", count: "AI Engineer, Data Analyst", accent: "from-cyan-400 to-blue-600" },
    { icon: PenTool, title: "Design & Creative", count: "Graphic Designer, UI/UX Designer", accent: "from-sky-500 to-indigo-600" },
    { icon: Megaphone, title: "Marketing & Advertising", count: "Digital Marketer, SEO Specialist", accent: "from-cyan-400 to-teal-600" },
    { icon: TrendingUp, title: "Sales & Business Development", count: "Sales Agent, Account Manager", accent: "from-emerald-500 to-cyan-600" },
    { icon: Calculator, title: "Accounting & Finance", count: "Accountant, Auditor, Banker", accent: "from-slate-500 to-blue-600" },
    { icon: Building2, title: "Business & Management", count: "Manager, Business Analyst", accent: "from-slate-500 to-cyan-600" },
    { icon: Users, title: "Human Resources & Recruitment", count: "HR Officer, Recruiter", accent: "from-indigo-500 to-cyan-500" },
    { icon: Layers, title: "Administration & Office Support", count: "Receptionist, Secretary", accent: "from-sky-500 to-blue-600" },
    { icon: Headphones, title: "Customer Service & Support", count: "Call Center Agent, Support Rep", accent: "from-teal-500 to-emerald-600" },
    { icon: HeartPulse, title: "Healthcare & Medical", count: "Doctor, Nurse, Pharmacist", accent: "from-cyan-500 to-rose-500" },
    { icon: GraduationCap, title: "Education & Training", count: "Teacher, Tutor, Lecturer", accent: "from-indigo-500 to-blue-600" },
    { icon: Compass, title: "Engineering", count: "Civil, Mechanical, Electrical", accent: "from-sky-600 to-cyan-600" },
    { icon: HardHat, title: "Construction & Architecture", count: "Architect, Contractor, Mason", accent: "from-amber-500 to-orange-600" },
    { icon: Scale, title: "Legal & Compliance", count: "Lawyer, Legal Advisor", accent: "from-slate-600 to-blue-700" },
    { icon: Video, title: "Media & Entertainment", count: "Photographer, Actor, Video Editor", accent: "from-blue-500 to-indigo-600" },
    { icon: Languages, title: "Writing & Translation", count: "Copywriter, Translator, Editor", accent: "from-blue-500 to-cyan-500" },
    { icon: Hotel, title: "Hospitality & Tourism", count: "Hotel Staff, Tour Guide", accent: "from-teal-500 to-cyan-600" },
    { icon: Utensils, title: "Food & Beverage", count: "Chef, Waiter, Barista", accent: "from-orange-500 to-amber-500" },
    { icon: Truck, title: "Transportation & Logistics", count: "Driver, Courier, Dispatcher", accent: "from-cyan-600 to-slate-600" },
    { icon: Factory, title: "Manufacturing & Production", count: "Machine Operator, Factory Worker", accent: "from-slate-500 to-cyan-700" },
    { icon: Sprout, title: "Agriculture & Livestock", count: "Farmer, Agronomist, Vet", accent: "from-emerald-500 to-green-600" },
    { icon: ShoppingCart, title: "Retail & E-commerce", count: "Cashier, Store Manager", accent: "from-cyan-500 to-emerald-500" },
    { icon: Wrench, title: "Skilled Trades & Maintenance", count: "Electrician, Plumber, Mechanic", accent: "from-amber-600 to-cyan-600" },
    { icon: Sparkles, title: "Domestic & Personal Services", count: "Cleaner, Babysitter, Housekeeper", accent: "from-sky-400 to-indigo-500" },
    { icon: Scissors, title: "Beauty, Fashion & Wellness", count: "Barber, Makeup Artist, Tailor", accent: "from-pink-500 to-purple-500" },
    { icon: Shield, title: "Security & Safety", count: "Security Guard, Safety Officer", accent: "from-cyan-600 to-slate-700" },
    { icon: HandHeart, title: "NGO & Humanitarian Services", count: "Project Officer, Social Worker", accent: "from-teal-500 to-emerald-500" },
    { icon: Landmark, title: "Government & Public Services", count: "Civil Servant, Policy Officer", accent: "from-blue-600 to-slate-600" },
    { icon: Dumbbell, title: "Sports & Fitness", count: "Coach, Personal Trainer", accent: "from-emerald-500 to-cyan-500" },
  ];

  const popularChips = [
    { query: "React & Next.js", label: t.hero.popularChips.reactNext },
    { query: "UI/UX Design", label: t.hero.popularChips.uiUxDesign },
    { query: "Mobile Apps", label: t.hero.popularChips.mobileApps },
    { query: "AI & Data", label: t.hero.popularChips.aiData },
    { query: "Video Editing", label: t.hero.popularChips.videoEditing },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <HomeSEO />
      <div
        className={`relative min-h-screen overflow-x-hidden transition-colors duration-300 ${darkMode ? "bg-[#09090b] text-white" : "bg-slate-50 text-slate-900"
          }`}
      >
        {/* Subtle Global Background Grid */}
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed inset-0 z-0 ${darkMode
            ? "bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:28px_28px] opacity-30"
            : "bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:28px_28px] opacity-45"
            }`}
        />

        <AnimatePresence>
          {isLoaded && (
            <>
              <HomeNavbar />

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
                    className={`hidden md:block absolute inset-0 w-full h-full object-contain brightness-105 contrast-105 transition-opacity duration-500 ${darkMode ? "opacity-65 lg:opacity-75" : "opacity-95"
                      }`}
                    style={{ objectPosition: "100% 100%", transform: "translate(7%, 14%)" }}
                  />
                  <div
                    className={`absolute inset-y-0 left-0 w-full lg:w-[42%] ${darkMode
                      ? "bg-gradient-to-r from-[#09090b]/80 via-[#09090b]/40 to-transparent"
                      : "hidden lg:block bg-gradient-to-r from-slate-50/70 via-slate-50/20 to-transparent"
                      }`}
                  />
                </div>

                <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
                    {/* Left Column: Kinetic Copy + Enhanced Search CTA */}
                    <div className="lg:col-span-7 text-left">
                      {/* Kinetic Headline */}
                      <h1
                        className={`text-4xl sm:text-5xl lg:text-6xl xl:text-[4.25rem] font-extrabold tracking-tight leading-[1.08] mb-6 ${darkMode ? "text-white" : "text-slate-900"
                          }`}
                      >
                        <span className="sr-only">
                          HustleX (Hustle X) — Ethiopia&apos;s #1 Freelance Marketplace —{" "}
                        </span>
                        <FoldText
                          text={t.hero.title}
                          splitBy="char"
                          trigger="mount"
                          duration={0.48}
                          stagger={0.018}
                          foldAngle={100}
                          creaseShading={0.65}
                          hoverRefold={true}
                          refoldRadius={80}
                          refoldAngle={30}
                          fontSize="inherit"
                          fontWeight="inherit"
                          style={{ lineHeight: "inherit", letterSpacing: "inherit" }}
                        />{" "}
                        <FoldText
                          text={t.hero.titleHighlight}
                          splitBy="char"
                          trigger="mount"
                          duration={0.48}
                          stagger={0.018}
                          foldAngle={100}
                          creaseShading={0.65}
                          hoverRefold={true}
                          refoldRadius={80}
                          refoldAngle={30}
                          fontSize="inherit"
                          fontWeight="inherit"
                          className="fold-text-cyan-gradient"
                          style={{ lineHeight: "inherit", letterSpacing: "inherit" }}
                        />
                      </h1>

                      {/* Subtitle */}
                      <motion.p
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.55, delay: 0.16 }}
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
                      </motion.p>

                      {/* Enhanced Interactive Search Bar with Mode, Filters, Autocomplete & Auth Guards */}
                      <motion.div
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.55, delay: 0.24 }}
                      >
                        <HeroSearchBar
                          darkMode={darkMode}
                          isAuthenticated={isAuthenticated}
                          categories={categories.map((c) => ({
                            title: c.title,
                            count: c.count,
                          }))}
                          onNavigatePublic={(path) => navigate(path)}
                          onNavigateAuth={navigateWithAuth}
                        />
                      </motion.div>

                      {/* Primary & Auth-Gated Secondary CTAs */}
                      <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.55, delay: 0.35 }}
                        className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4"
                      >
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
                      </motion.div>

                      {/* Responsive Mobile Hero Artwork */}
                      <div className="mt-8 md:hidden flex justify-center">
                        <img
                          src={heroBackground}
                          alt="HustleX freelance marketplace illustration"
                          className={`w-full max-w-sm h-auto object-contain brightness-105 contrast-105 ${darkMode ? "opacity-90" : "opacity-100"
                            }`}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* ================= TRUSTED COMPANIES MARQUEE ================= */}
              <section
                className={`relative z-10 py-12 sm:py-16 overflow-hidden ${darkMode
                  ? "bg-[#09090b]"
                  : "bg-slate-50"
                  }`}
              >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="flex items-center justify-center gap-2.5 mb-8 text-center">
                    <Award className={`w-5 h-5 shrink-0 ${darkMode ? "text-zinc-400" : "text-slate-500"}`} />
                    <h2 className="text-lg sm:text-2xl font-bold tracking-tight">
                      <FoldText
                        text={t.companies.trustedBy}
                        splitBy="char"
                        trigger="scroll"
                        duration={0.45}
                        stagger={0.016}
                        foldAngle={100}
                        creaseShading={0.65}
                        hoverRefold={true}
                        refoldRadius={80}
                        refoldAngle={30}
                        fontSize="inherit"
                        fontWeight="inherit"
                        className={darkMode ? "text-white" : "text-slate-900"}
                        style={{ lineHeight: "inherit", letterSpacing: "inherit" }}
                      />{" "}
                      <FoldText
                        text={t.companies.companies}
                        splitBy="char"
                        trigger="scroll"
                        duration={0.45}
                        stagger={0.016}
                        foldAngle={100}
                        creaseShading={0.65}
                        hoverRefold={true}
                        refoldRadius={80}
                        refoldAngle={30}
                        fontSize="inherit"
                        fontWeight="inherit"
                        className="fold-text-cyan-gradient"
                        style={{ lineHeight: "inherit", letterSpacing: "inherit" }}
                      />
                    </h2>
                  </div>

                  <div className="space-y-6 overflow-hidden select-none [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
                    {/* Marquee 1: Right to Left */}
                    <div className="flex w-max company-marquee-track hover:[animation-play-state:paused]">
                      {[0, 1].map((copy) => (
                        <div
                          key={`logo-track-rtl-${copy}`}
                          className="flex shrink-0 items-center gap-12 sm:gap-16 pr-12 sm:pr-16"
                          aria-hidden={copy === 1}
                        >
                          {logos.map((logo, i) => (
                            <img
                              key={`logo-rtl-${copy}-${i}`}
                              src={logo.src}
                              alt={copy === 0 ? logo.alt : ""}
                              className="h-11 sm:h-14 w-auto max-w-[8.5rem] shrink-0 object-contain opacity-70 hover:opacity-100 transition-opacity duration-200"
                            />
                          ))}
                        </div>
                      ))}
                    </div>

                    {/* Marquee 2: Left to Right */}
                    <div className="flex w-max company-marquee-track-reverse hover:[animation-play-state:paused]">
                      {[0, 1].map((copy) => (
                        <div
                          key={`logo-track-ltr-${copy}`}
                          className="flex shrink-0 items-center gap-12 sm:gap-16 pr-12 sm:pr-16"
                          aria-hidden={copy === 1}
                        >
                          {[...logos].reverse().map((logo, i) => (
                            <img
                              key={`logo-ltr-${copy}-${i}`}
                              src={logo.src}
                              alt={copy === 0 ? logo.alt : ""}
                              className="h-11 sm:h-14 w-auto max-w-[8.5rem] shrink-0 object-contain opacity-70 hover:opacity-100 transition-opacity duration-200"
                            />
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              {/* ================= HOW IT WORKS (CONNECTED BENTO STEPPER) ================= */}
              <section
                className={`relative z-10 py-20 sm:py-24 overflow-hidden ${darkMode ? "bg-[#09090b]" : "bg-slate-50"
                  }`}
              >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                  <div className="text-center max-w-3xl mx-auto mb-14 sm:mb-16">
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mb-4">
                      <FoldText
                        text={t.howItWorks.title.split(" ")[0]}
                        splitBy="char"
                        trigger="scroll"
                        duration={0.45}
                        stagger={0.018}
                        foldAngle={100}
                        creaseShading={0.65}
                        hoverRefold={true}
                        refoldRadius={80}
                        refoldAngle={30}
                        fontSize="inherit"
                        fontWeight="inherit"
                        className={darkMode ? "text-white" : "text-slate-900"}
                        style={{ lineHeight: "inherit", letterSpacing: "inherit" }}
                      />{" "}
                      <FoldText
                        text={t.howItWorks.title.split(" ").slice(1).join(" ")}
                        splitBy="char"
                        trigger="scroll"
                        duration={0.45}
                        stagger={0.018}
                        foldAngle={100}
                        creaseShading={0.65}
                        hoverRefold={true}
                        refoldRadius={80}
                        refoldAngle={30}
                        fontSize="inherit"
                        fontWeight="inherit"
                        className="fold-text-cyan-gradient"
                        style={{ lineHeight: "inherit", letterSpacing: "inherit" }}
                      />
                    </h2>
                    <p
                      className={`text-base sm:text-lg leading-relaxed ${darkMode ? "text-slate-300" : "text-slate-600"
                        }`}
                    >
                      {t.howItWorks.subtitle.split(t.howItWorks.videoSubtitle)[0]}
                      <span className={`font-bold ${darkMode ? "text-white" : "text-slate-900"}`}>
                        {t.howItWorks.videoSubtitle}
                      </span>
                      {t.howItWorks.subtitle.split(t.howItWorks.videoSubtitle)[1]}
                    </p>
                  </div>

                  {/* Connected Stepper */}
                  <div className="relative">
                    <div
                      aria-hidden="true"
                      className={`hidden lg:block absolute top-12 left-[12%] right-[12%] h-px ${darkMode
                        ? "bg-gradient-to-r from-transparent via-white/15 to-transparent"
                        : "bg-gradient-to-r from-transparent via-slate-300 to-transparent"
                        }`}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                      {[
                        {
                          step: "01",
                          title: t.howItWorks.steps.step1.title,
                          description: t.howItWorks.steps.step1.desc,
                          Icon: Search,
                        },
                        {
                          step: "02",
                          title: t.howItWorks.steps.step2.title,
                          description: t.howItWorks.steps.step2.desc,
                          Icon: FileCheck2,
                        },
                        {
                          step: "03",
                          title: t.howItWorks.steps.step3.title,
                          description: t.howItWorks.steps.step3.desc,
                          Icon: MessageSquare,
                        },
                        {
                          step: "04",
                          title: t.howItWorks.steps.step4.title,
                          description: t.howItWorks.steps.step4.desc,
                          Icon: Wallet,
                        },
                      ].map((item, idx) => {
                        const StepIcon = item.Icon;
                        return (
                          <motion.div
                            key={item.step}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{ duration: 0.45, delay: idx * 0.08 }}
                          >
                            <SpotlightCard darkMode={darkMode} className="p-6 sm:p-7 h-full">
                              <div className="flex items-center justify-between mb-6">
                                <div className={`flex h-12 w-12 items-center justify-center rounded-xl border ${darkMode
                                  ? "bg-white/10 border-white/15 text-white"
                                  : "bg-slate-900 border-slate-800 text-white"
                                  }`}>
                                  <StepIcon className="w-5 h-5" />
                                </div>
                                <span
                                  className={`font-mono text-sm font-bold px-3 py-1 rounded-full border ${darkMode
                                    ? "border-white/15 bg-white/5 text-zinc-300"
                                    : "border-slate-200 bg-slate-100 text-slate-700"
                                    }`}
                                >
                                  Step {item.step}
                                </span>
                              </div>
                              <h3
                                className={`text-lg sm:text-xl font-bold mb-2.5 ${darkMode ? "text-white" : "text-slate-900"
                                  }`}
                              >
                                {item.title}
                              </h3>
                              <p
                                className={`text-sm leading-relaxed ${darkMode ? "text-slate-300" : "text-slate-600"
                                  }`}
                              >
                                {item.description}
                              </p>
                            </SpotlightCard>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Section CTA */}
                  <div className="text-center mt-12">
                    <MagneticButton>
                      <button
                        type="button"
                        onClick={handleGetStarted}
                        className="cursor-pointer inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-sky-600 hover:from-cyan-400 hover:to-sky-500 px-8 py-4 text-base sm:text-lg font-bold text-white shadow-xl shadow-cyan-500/25 transition-all duration-200"
                      >
                        <span>{t.hero.getStarted}</span>
                        <ArrowRight className="w-5 h-5" />
                      </button>
                    </MagneticButton>
                    <p
                      className={`mt-4 text-sm sm:text-base ${darkMode ? "text-slate-400" : "text-slate-600"
                        }`}
                    >
                      {t.testimonials.subtitle}
                    </p>
                  </div>
                </div>
              </section>

              {/* ================= LIVE IMPACT STATS ================= */}
              <section
                className={`relative z-10 py-16 sm:py-20 ${darkMode
                  ? "bg-[#09090b]"
                  : "bg-slate-50"
                  }`}
              >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                    {[
                      {
                        number: "500+",
                        label: t.categories.eliteFreelancers,
                        Icon: Users,
                      },
                      {
                        number: "150+",
                        label: t.stats.happyClients,
                        Icon: Briefcase,
                      },
                      {
                        number: "350+",
                        label: t.stats.successProjects,
                        Icon: CheckCircle2,
                      },
                      {
                        number: "94%",
                        label: t.stats.successRate,
                        Icon: TrendingUp,
                      },
                    ].map((stat, idx) => {
                      const StatIcon = stat.Icon;
                      return (
                        <SpotlightCard
                          key={idx}
                          darkMode={darkMode}
                          className="p-5 sm:p-7 text-center"
                        >
                          <div className={`mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${darkMode ? "bg-white/10 text-zinc-200" : "bg-slate-100 text-slate-700"
                            }`}>
                            <StatIcon className="w-5 h-5" />
                          </div>
                          <div className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mb-1.5 ${darkMode ? "text-white" : "text-slate-900"
                            }`}>
                            <AnimatedCounter value={stat.number} />
                          </div>
                          <p
                            className={`text-xs sm:text-sm md:text-base font-semibold ${darkMode ? "text-slate-300" : "text-slate-600"
                              }`}
                          >
                            {stat.label}
                          </p>
                        </SpotlightCard>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* ================= POPULAR CATEGORIES ================= */}
              <section
                className={`relative z-10 py-20 sm:py-24 ${darkMode ? "bg-[#09090b]" : "bg-slate-50"
                  }`}
              >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-14">
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mb-4">
                      <FoldText
                        text={`${t.categories.popularCategories.split(" ")[0]} ${t.categories.popularCategories.split(" ")[1]}`}
                        splitBy="char"
                        trigger="scroll"
                        duration={0.45}
                        stagger={0.018}
                        foldAngle={100}
                        creaseShading={0.65}
                        hoverRefold={true}
                        refoldRadius={80}
                        refoldAngle={30}
                        fontSize="inherit"
                        fontWeight="inherit"
                        className={darkMode ? "text-white" : "text-slate-900"}
                        style={{ lineHeight: "inherit", letterSpacing: "inherit" }}
                      />{" "}
                      <FoldText
                        text={t.categories.popularCategories.split(" ").slice(2).join(" ")}
                        splitBy="char"
                        trigger="scroll"
                        duration={0.45}
                        stagger={0.018}
                        foldAngle={100}
                        creaseShading={0.65}
                        hoverRefold={true}
                        refoldRadius={80}
                        refoldAngle={30}
                        fontSize="inherit"
                        fontWeight="inherit"
                        className="fold-text-cyan-gradient"
                        style={{ lineHeight: "inherit", letterSpacing: "inherit" }}
                      />
                    </h2>
                    <p
                      className={`text-sm sm:text-base ${darkMode ? "text-slate-400" : "text-slate-600"
                        }`}
                    >
                      {t.categories.exploreSubtitle}
                    </p>
                  </div>

                  <div className="grid gap-4 sm:gap-5 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                    {(showAllCategories ? categories : categories.slice(0, 15)).map((category, idx) => {
                      const CatIcon = category.icon;
                      const isActive = activeCategory === category.title;
                      return (
                        <SpotlightCard
                          key={idx}
                          darkMode={darkMode}
                          onClick={() => handleToggleCategory(category.title)}
                          className={`p-5 flex flex-col justify-between ${isActive
                            ? darkMode
                              ? "ring-2 ring-cyan-400/70"
                              : "ring-2 ring-cyan-500/70"
                            : ""
                            }`}
                        >
                          <div>
                            <div
                              className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl transition-colors duration-200 ${darkMode
                                ? "bg-white/5 text-zinc-200 group-hover:bg-white/15 group-hover:text-white"
                                : "bg-slate-100 text-slate-700 group-hover:bg-slate-900 group-hover:text-white"
                                }`}
                            >
                              <CatIcon className="w-5 h-5" />
                            </div>
                            <h3
                              className={`font-bold text-sm sm:text-base mb-1.5 leading-snug ${darkMode ? "text-white" : "text-slate-900"
                                }`}
                            >
                              {category.title}
                            </h3>
                          </div>
                          <p
                            className={`text-xs font-medium ${darkMode ? "text-zinc-400" : "text-slate-500"
                              }`}
                          >
                            {category.count}
                          </p>
                        </SpotlightCard>
                      );
                    })}
                  </div>

                  {categories.length > 15 && (
                    <div className="mt-8 text-center">
                      <MagneticButton>
                        <button
                          type="button"
                          onClick={() => setShowAllCategories((prev) => !prev)}
                          className={`cursor-pointer inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold border transition-all duration-200 ${darkMode
                            ? "border-white/15 bg-white/5 text-white hover:bg-white/10 hover:border-white/25"
                            : "border-slate-300 bg-white text-slate-800 hover:bg-slate-100 hover:border-slate-400"
                            }`}
                        >
                          <span>{showAllCategories ? t.categories.showLess : t.categories.viewMore}</span>
                          {showAllCategories ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                      </MagneticButton>
                    </div>
                  )}

                  {/* Inline Category Freelancers Panel */}
                  <AnimatePresence>
                    {activeCategory && (
                      <motion.div
                        key={activeCategory}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -12 }}
                        transition={{ duration: 0.25 }}
                        className={`mt-8 rounded-3xl border p-6 sm:p-8 ${darkMode
                          ? "bg-[#111114]/85 border-cyan-500/25"
                          : "bg-white border-cyan-200 shadow-lg shadow-cyan-500/5"
                          }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                          <div>
                            <h3 className={`text-xl sm:text-2xl font-bold ${darkMode ? "text-white" : "text-slate-900"}`}>
                              {activeCategory} {t.categories.freelancersSuffix}
                            </h3>
                            <p className={`text-sm mt-0.5 ${darkMode ? "text-slate-400" : "text-slate-600"}`}>
                              {isAuthenticated
                                ? t.categories.clickViewProfile
                                : t.categories.signInToViewFull}
                            </p>
                          </div>
                          <div className="flex items-center gap-2.5 w-full sm:w-auto">
                            <div className="relative flex-1 sm:w-64">
                              <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${darkMode ? "text-cyan-400" : "text-cyan-600"}`} />
                              <input
                                type="text"
                                placeholder={t.categories.searchFreelancersPlaceholder}
                                value={categorySearch}
                                onChange={(e) => setCategorySearch(e.target.value)}
                                className={`w-full pl-9 pr-3 py-2 rounded-xl border text-sm backdrop-blur-xl transition-all ${darkMode
                                  ? "bg-white/[0.04] border-cyan-500/30 text-white placeholder-slate-500 focus:border-cyan-400 focus:bg-white/[0.08]"
                                  : "bg-white border-cyan-200 text-slate-900 placeholder-slate-400 focus:border-cyan-400"
                                  } focus:outline-none focus:ring-2 focus:ring-cyan-500/20`}
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setActiveCategory(null);
                                setCategorySearch("");
                              }}
                              aria-label="Close freelancers list"
                              className={`p-2 rounded-xl border transition-colors shrink-0 ${darkMode
                                ? "border-white/10 text-slate-300 hover:bg-white/10"
                                : "border-slate-200 text-slate-600 hover:bg-slate-100"
                                }`}
                            >
                              <X className="w-5 h-5" />
                            </button>
                          </div>
                        </div>

                        {categoryLoading ? (
                          <div className="flex items-center justify-center py-12">
                            <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
                          </div>
                        ) : categoryError ? (
                          <p className="text-center py-10 text-sm text-red-400">{categoryError}</p>
                        ) : activeFreelancers.length === 0 ? (
                          <p className={`text-center py-10 text-sm ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
                            {t.categories.noFreelancersIn.replace("{category}", activeCategory)}
                          </p>
                        ) : filteredCategoryFreelancers.length === 0 ? (
                          <p className={`text-center py-10 text-sm ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
                            {t.categories.noFreelancersMatching
                              .replace("{query}", categorySearch)
                              .replace("{category}", activeCategory)}
                          </p>
                        ) : (
                          <div className="grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                            {filteredCategoryFreelancers.map((freelancer) => {
                              const profile = freelancer.profile || {};
                              const fullName =
                                `${profile.firstName || ""} ${profile.lastName || ""}`.trim() ||
                                "Freelancer";
                              const avatarUrl = profile.avatar
                                ? apiService.getFileUrl(profile.avatar)
                                : null;
                              const primarySkill = profile.primarySkill || "Developer";
                              const location = profile.location || "Ethiopia";
                              const skills: string[] = Array.isArray(profile.skills)
                                ? profile.skills
                                : [];
                              const profilePath = `/freelancers/${freelancer.slug || freelancer._id}`;

                              // Compute average rating from feedbacks - only count those with numeric ratings
                              const feedbacks = Array.isArray(profile.feedbacks) ? profile.feedbacks : [];
                              const ratedFeedbacks = feedbacks.filter((f: any) => typeof f.rating === 'number' && f.rating > 0);
                              const averageRating = profile.averageRating ||
                                (ratedFeedbacks.length > 0
                                  ? ratedFeedbacks.reduce((sum: number, f: any) => sum + f.rating, 0) / ratedFeedbacks.length
                                  : 5); // Default to 5 stars for new freelancers without ratings

                              return (
                                <div
                                  key={freelancer._id}
                                  className={`rounded-2xl border p-5 flex flex-col items-center text-center transition-all ${darkMode
                                    ? "bg-[#09090b]/80 border-white/10"
                                    : "bg-slate-50/80 border-slate-200"
                                    }`}
                                >
                                  <div className="flex flex-col items-center gap-1.5 mb-3">
                                    {avatarUrl ? (
                                      <img
                                        src={avatarUrl}
                                        alt={fullName}
                                        className="w-16 h-16 rounded-2xl object-cover border-2 border-cyan-500/30"
                                      />
                                    ) : (
                                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border-2 border-cyan-500/30 flex items-center justify-center text-2xl font-bold text-cyan-400">
                                        {fullName.charAt(0).toUpperCase()}
                                      </div>
                                    )}
                                    <AchievementBadge
                                      completedWorks={Number(profile.completedWorks || 0)}
                                      specialBadge={profile.specialBadge}
                                      fullName={fullName}
                                      darkMode={darkMode}
                                      size="md"
                                    />
                                  </div>

                                  <div className="flex items-center justify-center gap-1.5">
                                    <h4 className={`font-bold text-base truncate max-w-full ${darkMode ? "text-white" : "text-slate-900"}`}>
                                      {fullName}
                                    </h4>
                                  </div>
                                  <p className={`text-xs font-semibold mt-0.5 ${darkMode ? "text-cyan-400" : "text-cyan-600"}`}>
                                    {primarySkill}
                                  </p>
                                  <div className="mt-1 mb-2">
                                    <StarRating
                                      rating={averageRating}
                                      size={12}
                                    />
                                  </div>
                                  <p className={`text-xs flex items-center gap-1 mt-1 mb-3 ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
                                    <MapPin className="w-3 h-3" />
                                    <span className="truncate">{location}</span>
                                  </p>

                                  {skills.length > 0 && (
                                    <div className="flex flex-wrap justify-center gap-1 mb-4">
                                      {skills.slice(0, 3).map((skill) => (
                                        <span
                                          key={skill}
                                          className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${darkMode
                                            ? "bg-cyan-500/10 text-cyan-300 border-cyan-500/20"
                                            : "bg-cyan-50 text-cyan-700 border-cyan-200"
                                            }`}
                                        >
                                          {skill}
                                        </span>
                                      ))}
                                    </div>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() => navigateWithAuth(profilePath)}
                                    className="mt-auto w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-md shadow-cyan-500/20 transition-all"
                                  >
                                    {!isAuthenticated && <Lock className="w-3.5 h-3.5" />}
                                    <span>{isAuthenticated ? t.categories.viewProfile : t.categories.signInToViewProfile}</span>
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </section>

              {/* ================= ELITE FREELANCERS (AUTH-GATED HIRING) ================= */}
              <section
                className={`relative z-10 py-20 sm:py-24 ${darkMode
                  ? "bg-[#09090b]"
                  : "bg-slate-50"
                  }`}
              >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-14">
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mb-4">
                      <FoldText
                        text={t.categories.eliteFreelancers.split(" ")[0]}
                        splitBy="char"
                        trigger="scroll"
                        duration={0.45}
                        stagger={0.018}
                        foldAngle={100}
                        creaseShading={0.65}
                        hoverRefold={true}
                        refoldRadius={80}
                        refoldAngle={30}
                        fontSize="inherit"
                        fontWeight="inherit"
                        className={darkMode ? "text-white" : "text-slate-900"}
                        style={{ lineHeight: "inherit", letterSpacing: "inherit" }}
                      />{" "}
                      <FoldText
                        text={t.categories.eliteFreelancers.split(" ").slice(1).join(" ")}
                        splitBy="char"
                        trigger="scroll"
                        duration={0.45}
                        stagger={0.018}
                        foldAngle={100}
                        creaseShading={0.65}
                        hoverRefold={true}
                        refoldRadius={80}
                        refoldAngle={30}
                        fontSize="inherit"
                        fontWeight="inherit"
                        className="fold-text-cyan-gradient"
                        style={{ lineHeight: "inherit", letterSpacing: "inherit" }}
                      />
                    </h2>
                  </div>

                  <div className="grid gap-6 sm:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                    {[
                      {
                        name: "Samuel T.",
                        title: "Full-Stack Software Engineer",
                        skills: ["React", "Laravel", "TypeScript"],
                        image: avatar2,
                        rating: "5.0",
                      },
                      {
                        name: "Messie A.",
                        title: "Frontend & UI Developer",
                        skills: ["React", "HTML5", "CSS3", "JavaScript"],
                        image: avatar3,
                        rating: "4.9",
                      },
                      {
                        name: "Dagim D.",
                        title: "Frontend Specialist",
                        skills: ["React", "JavaScript", "Tailwind CSS"],
                        image: avatar4,
                        rating: "4.9",
                      },
                    ].map((freelancer, idx) => (
                      <SpotlightCard
                        key={idx}
                        darkMode={darkMode}
                        onClick={() => navigateWithAuth("/dashboard/hiring")}
                        className="p-6 sm:p-8 flex flex-col items-center text-center"
                      >
                        <div className="relative mb-5">
                          <img
                            src={freelancer.image}
                            alt={freelancer.name}
                            className={`w-24 h-24 rounded-full object-cover ring-4 shadow-xl ${darkMode ? "ring-white/15" : "ring-slate-200"
                              }`}
                          />
                          <span
                            title="Verified Top Rated"
                            className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-cyan-600 text-white shadow-md ring-2 ring-white dark:ring-[#09090b]"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </span>
                        </div>

                        <div className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-3 py-0.5 text-xs font-semibold text-amber-500 mb-3">
                          <Star className="w-3.5 h-3.5 fill-amber-500" />
                          <span>{freelancer.rating} {t.categories.topRated}</span>
                        </div>

                        <h3
                          className={`text-xl font-bold mb-1 ${darkMode ? "text-white" : "text-slate-900"
                            }`}
                        >
                          {freelancer.name}
                        </h3>
                        <p
                          className={`text-sm font-medium mb-5 ${darkMode ? "text-slate-300" : "text-slate-600"
                            }`}
                        >
                          {freelancer.title}
                        </p>

                        <div className="flex flex-wrap justify-center gap-2 mb-5">
                          {freelancer.skills.map((skill, i) => (
                            <span
                              key={i}
                              className={`px-3 py-1 text-xs rounded-full font-semibold border ${darkMode
                                ? "bg-white/5 text-zinc-300 border-white/10"
                                : "bg-slate-100 text-slate-700 border-slate-200"
                                }`}
                            >
                              {skill}
                            </span>
                          ))}
                        </div>

                        <span
                          className={`mt-auto inline-flex items-center gap-1.5 text-xs font-semibold ${darkMode ? "text-zinc-300" : "text-slate-700"
                            }`}
                        >
                          {!isAuthenticated && <Lock className="w-3.5 h-3.5" />}
                          <span>
                            {isAuthenticated ? t.categories.viewAndHireTalent : t.categories.signInToHire}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </SpotlightCard>
                    ))}
                  </div>
                </div>
              </section>

              {/* ================= TESTIMONIALS MARQUEE ================= */}
              <section
                className={`relative z-10 py-20 sm:py-24 overflow-hidden ${darkMode ? "bg-[#09090b]" : "bg-slate-50"
                  }`}
              >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mb-12 sm:mb-14 text-center">
                    {(() => {
                      const words = t.testimonials.title.trim().split(/\s+/);
                      const splitAt = words.length > 2 ? 2 : 1;
                      const firstPart = words.slice(0, splitAt).join(" ");
                      const secondPart = words.slice(splitAt).join(" ");
                      return (
                        <>
                          <FoldText
                            text={firstPart}
                            splitBy="char"
                            trigger="scroll"
                            duration={0.45}
                            stagger={0.018}
                            foldAngle={100}
                            creaseShading={0.65}
                            hoverRefold={true}
                            refoldRadius={80}
                            refoldAngle={30}
                            fontSize="inherit"
                            fontWeight="inherit"
                            className={darkMode ? "text-white" : "text-slate-900"}
                            style={{ lineHeight: "inherit", letterSpacing: "inherit" }}
                          />
                          {secondPart && (
                            <>
                              {" "}
                              <FoldText
                                text={secondPart}
                                splitBy="char"
                                trigger="scroll"
                                duration={0.45}
                                stagger={0.018}
                                foldAngle={100}
                                creaseShading={0.65}
                                hoverRefold={true}
                                refoldRadius={80}
                                refoldAngle={30}
                                fontSize="inherit"
                                fontWeight="inherit"
                                className="fold-text-cyan-gradient"
                                style={{ lineHeight: "inherit", letterSpacing: "inherit" }}
                              />
                            </>
                          )}
                        </>
                      );
                    })()}
                  </h2>

                  {(() => {
                    const testimonialsList = [
                      ...[
                        t.testimonials.user1,
                        t.testimonials.user2,
                        t.testimonials.user3,
                      ]
                        .filter((item): item is NonNullable<typeof item> =>
                          Boolean(item)
                        )
                        .map((item, idx) => ({
                          name: item.name,
                          role: item.role,
                          quote: item.quote,
                          rating: [5, 4.5, 4][idx] ?? 4.5,
                          bg: [
                            "linear-gradient(135deg, #06b6d4, #2563eb)",
                            "linear-gradient(135deg, #0891b2, #0284c7)",
                            "linear-gradient(135deg, #10b981, #0d9488)",
                          ][idx],
                        })),
                      {
                        name: "Bereket Tadesse",
                        role: "Full-Stack Developer, Addis Ababa",
                        quote:
                          "HustleX connected me with three long-term Ethiopian fintech clients in my first month. Fast payouts via Telebirr make all the difference.",
                        rating: 5,
                        bg: "linear-gradient(135deg, #06b6d4, #0284c7)",
                      },
                      {
                        name: "Selamawit Bekele",
                        role: "Product Manager, FinTech Startup",
                        quote:
                          "We hired two senior UI/UX designers on HustleX within 48 hours. The quality of local talent here is unmatched.",
                        rating: 4.5,
                        bg: "linear-gradient(135deg, #0ea5e9, #4f46e5)",
                      },
                      {
                        name: "Dawit Mekonnen",
                        role: "Mobile App Engineer",
                        quote:
                          "Having a platform built specifically for Ethiopia means transparent ETB pricing, local payment gateways, and serious clients.",
                        rating: 3.5,
                        bg: "linear-gradient(135deg, #0891b2, #0284c7)",
                      },
                      {
                        name: "Rahel Girma",
                        role: "Brand & Graphic Designer",
                        quote:
                          "My portfolio on HustleX brings steady inquiries every week. Clients appreciate clear milestones and verified profiles.",
                        rating: 4.5,
                        bg: "linear-gradient(135deg, #06b6d4, #0d9488)",
                      },
                      {
                        name: "Abel Kebede",
                        role: "HR Lead, Tech Consultancy",
                        quote:
                          "Posting roles and reviewing matched freelancers saves our recruiting team days of screening every single week.",
                        rating: 5,
                        bg: "linear-gradient(135deg, #059669, #0891b2)",
                      },
                      {
                        name: "Hanna Tesfaye",
                        role: "Digital Marketing Specialist",
                        quote:
                          "From social media campaigns to SEO audits, HustleX helped me turn freelance gigs into recurring monthly retainers.",
                        rating: 4,
                        bg: "linear-gradient(135deg, #0284c7, #2563eb)",
                      },
                      {
                        name: "Robel Kebede",
                        role: "Data & BI Analyst",
                        quote:
                          "The AI job matching surfaces projects that actually fit my stack. No more sifting through irrelevant listings.",
                        rating: 4.5,
                        bg: "linear-gradient(135deg, #6366f1, #06b6d4)",
                      },
                      {
                        name: "Tigist Haile",
                        role: "Operations Director, E-Commerce",
                        quote:
                          "We scaled our customer support and content team through HustleX without overhead. Reliable and easy to manage.",
                        rating: 3.5,
                        bg: "linear-gradient(135deg, #14b8a6, #0891b2)",
                      },
                      {
                        name: "Yonas Desta",
                        role: "Video Editor & Motion Designer",
                        quote:
                          "Clients on HustleX value creative work and pay on time. Best freelance marketplace I have used in East Africa.",
                        rating: 5,
                        bg: "linear-gradient(135deg, #0ea5e9, #2563eb)",
                      },
                    ].slice(0, 12);

                    const getInitials = (name: string) =>
                      name
                        .split(" ")
                        .map((part) => part[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase();

                    return (
                      <div className="overflow-hidden select-none [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
                        <div className="flex w-max testimonial-marquee-track hover:[animation-play-state:paused]">
                          {[0, 1].map((copy) => (
                            <div
                              key={`testimonial-track-${copy}`}
                              className="flex shrink-0 items-stretch gap-6 pr-6"
                              aria-hidden={copy === 1}
                            >
                              {testimonialsList.map((testimonial, idx) => (
                                <SpotlightCard
                                  key={`testimonial-${copy}-${idx}`}
                                  darkMode={darkMode}
                                  className="w-[300px] sm:w-[350px] md:w-[380px] shrink-0 p-6 sm:p-7 flex flex-col justify-between"
                                >
                                  <div>
                                    <div className="flex items-center justify-between mb-4">
                                      <div
                                        className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-md"
                                        style={{ background: testimonial.bg }}
                                      >
                                        <Quote className="w-4 h-4" />
                                      </div>
                                      <div className="flex items-center gap-0.5 text-amber-400" aria-label={`${testimonial.rating} out of 5 stars`}>
                                        {Array.from({ length: 5 }).map((_, s) => {
                                          if (s + 1 <= testimonial.rating) {
                                            return (
                                              <Star
                                                key={s}
                                                className="w-3.5 h-3.5 fill-amber-400 text-amber-400"
                                              />
                                            );
                                          }
                                          if (s < testimonial.rating) {
                                            return (
                                              <span key={s} className="relative inline-block w-3.5 h-3.5">
                                                <Star className="w-3.5 h-3.5 text-amber-400/30" />
                                                <span className="absolute inset-y-0 left-0 w-1/2 overflow-hidden">
                                                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                                                </span>
                                              </span>
                                            );
                                          }
                                          return (
                                            <Star
                                              key={s}
                                              className="w-3.5 h-3.5 text-amber-400/30"
                                            />
                                          );
                                        })}
                                      </div>
                                    </div>
                                    <p
                                      className={`mb-6 text-sm sm:text-base leading-relaxed ${darkMode ? "text-slate-300" : "text-slate-600"
                                        }`}
                                    >
                                      &ldquo;{testimonial.quote}&rdquo;
                                    </p>
                                  </div>

                                  <div className="flex items-center gap-3.5 pt-4 border-t border-slate-200/60 dark:border-white/10">
                                    <div
                                      className="w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md shrink-0"
                                      style={{ background: testimonial.bg }}
                                    >
                                      {getInitials(testimonial.name)}
                                    </div>
                                    <div className="min-w-0">
                                      <div
                                        className={`font-bold text-sm sm:text-base truncate ${darkMode ? "text-white" : "text-slate-900"
                                          }`}
                                      >
                                        {testimonial.name}
                                      </div>
                                      <div
                                        className={`text-xs sm:text-sm truncate ${darkMode ? "text-slate-400" : "text-slate-500"
                                          }`}
                                      >
                                        {testimonial.role}
                                      </div>
                                    </div>
                                  </div>
                                </SpotlightCard>
                              ))}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </section>

              {/* ================= FAQ SECTION ================= */}
              <section
                id="faq"
                className={`relative z-10 py-20 sm:py-24 ${darkMode
                  ? "bg-[#09090b]"
                  : "bg-slate-50"
                  }`}
              >
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="text-center mb-12">
                    <div
                      className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-xs sm:text-sm font-semibold mb-4 ${darkMode
                        ? "bg-white/5 border-white/15 text-zinc-300"
                        : "bg-slate-100 border-slate-200 text-slate-700"
                        }`}
                    >
                      <HelpCircle className={`w-4 h-4 ${darkMode ? "text-zinc-400" : "text-slate-500"}`} />
                      <span>FAQ</span>
                    </div>
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mb-4">
                      {(() => {
                        const qIdx = t.aboutUs.gotQuestions.indexOf("?");
                        const firstPart =
                          qIdx !== -1
                            ? t.aboutUs.gotQuestions.slice(0, qIdx + 1)
                            : t.aboutUs.gotQuestions;
                        const secondPart =
                          qIdx !== -1
                            ? t.aboutUs.gotQuestions.slice(qIdx + 1).trim()
                            : "";
                        return (
                          <>
                            <FoldText
                              text={firstPart}
                              splitBy="char"
                              trigger="scroll"
                              duration={0.45}
                              stagger={0.018}
                              foldAngle={100}
                              creaseShading={0.65}
                              hoverRefold={true}
                              refoldRadius={80}
                              refoldAngle={30}
                              fontSize="inherit"
                              fontWeight="inherit"
                              className={darkMode ? "text-white" : "text-slate-900"}
                              style={{ lineHeight: "inherit", letterSpacing: "inherit" }}
                            />
                            {secondPart && (
                              <>
                                {" "}
                                <FoldText
                                  text={secondPart}
                                  splitBy="char"
                                  trigger="scroll"
                                  duration={0.45}
                                  stagger={0.018}
                                  foldAngle={100}
                                  creaseShading={0.65}
                                  hoverRefold={true}
                                  refoldRadius={80}
                                  refoldAngle={30}
                                  fontSize="inherit"
                                  fontWeight="inherit"
                                  className="fold-text-cyan-gradient"
                                  style={{ lineHeight: "inherit", letterSpacing: "inherit" }}
                                />
                              </>
                            )}
                          </>
                        );
                      })()}
                    </h2>
                    <p
                      className={`text-sm sm:text-base md:text-lg max-w-2xl mx-auto ${darkMode ? "text-slate-300" : "text-slate-600"
                        }`}
                    >
                      {t.aboutUs.gotQuestionsDesc}
                    </p>
                  </div>

                  <div className="space-y-3.5">
                    {homeFaqs.map((item, idx) => {
                      const isOpen = openFaqIndices.includes(idx);
                      return (
                        <div
                          key={idx}
                          className={`rounded-2xl border transition-all duration-200 overflow-hidden ${darkMode
                            ? isOpen
                              ? "bg-[#111114]/95 border-white/25"
                              : "bg-white/[0.03] border-white/10 hover:border-white/20"
                            : isOpen
                              ? "bg-white border-slate-300 shadow-md shadow-slate-900/5"
                              : "bg-slate-50/70 border-slate-200 hover:border-slate-300"
                            }`}
                        >
                          <button
                            type="button"
                            onClick={() => toggleFaq(idx)}
                            className="cursor-pointer w-full px-5 sm:px-6 py-4 sm:py-5 text-left flex items-center justify-between gap-4"
                            aria-expanded={isOpen}
                          >
                            <span
                              className={`text-sm sm:text-base md:text-lg font-semibold ${darkMode ? "text-white" : "text-slate-900"
                                }`}
                            >
                              {item.question}
                            </span>
                            <span className={`shrink-0 ${darkMode ? "text-zinc-400" : "text-slate-600"}`}>
                              {isOpen ? (
                                <ChevronUp className="w-5 h-5" />
                              ) : (
                                <ChevronDown className="w-5 h-5" />
                              )}
                            </span>
                          </button>

                          <AnimatePresence initial={false}>
                            {isOpen && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.22 }}
                                className="overflow-hidden"
                              >
                                <div
                                  className={`px-5 sm:px-6 pb-5 pt-2 text-xs sm:text-sm md:text-base leading-relaxed border-t ${darkMode
                                    ? "text-slate-300 border-white/10"
                                    : "text-slate-600 border-slate-200/80"
                                    }`}
                                >
                                  {item.answer}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-9 text-center">
                    <MagneticButton>
                      <Link
                        to="/faq"
                        className="cursor-pointer inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold border border-cyan-500 text-cyan-500 hover:bg-cyan-500 hover:text-white transition-all duration-200"
                      >
                        <span>{t.faq.viewAllFaqs}</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </MagneticButton>
                  </div>
                </div>
              </section>

              {/* ================= FINAL CTA BANNER ================= */}
              <section className="relative z-10 py-16 sm:py-24 px-4 sm:px-6 lg:px-8">
                <div
                  className={`max-w-6xl mx-auto rounded-3xl border p-8 sm:p-14 text-center relative overflow-hidden ${darkMode
                    ? "bg-gradient-to-br from-[#111114] via-[#0c0c0f] to-[#09090b] border-white/15 shadow-[0_20px_70px_rgba(0,0,0,0.5)]"
                    : "bg-gradient-to-br from-slate-100 via-white to-slate-50 border-slate-200 shadow-[0_20px_70px_rgba(15,23,42,0.08)]"
                    }`}
                >
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-64 w-96 rounded-full blur-[100px] ${darkMode ? "bg-white/[0.04]" : "bg-slate-300/25"
                      }`}
                  />

                  <div className="relative z-10">
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mb-5">
                      <FoldText
                        text={t.cta.title}
                        splitBy="char"
                        trigger="scroll"
                        duration={0.45}
                        stagger={0.018}
                        foldAngle={100}
                        creaseShading={0.65}
                        hoverRefold={true}
                        refoldRadius={80}
                        refoldAngle={30}
                        fontSize="inherit"
                        fontWeight="inherit"
                        className="fold-text-cyan-gradient"
                        style={{ lineHeight: "inherit", letterSpacing: "inherit" }}
                      />
                    </h2>
                    <p
                      className={`mb-9 text-base sm:text-lg md:text-xl leading-relaxed max-w-3xl mx-auto ${darkMode ? "text-slate-300" : "text-slate-600"
                        }`}
                    >
                      {t.cta.subtitle}{" "}
                      <span
                        className={`font-bold ${darkMode ? "text-cyan-400" : "text-cyan-600"
                          }`}
                      >
                        {t.cta.subtitleHighlight}
                      </span>
                    </p>

                    <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
                      <MagneticButton className="w-full sm:w-auto">
                        <button
                          type="button"
                          onClick={handleGetStarted}
                          className="cursor-pointer inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full bg-gradient-to-r from-cyan-500 to-sky-600 hover:from-cyan-400 hover:to-sky-500 text-white font-bold text-base sm:text-lg shadow-xl shadow-cyan-500/25 transition-all duration-200 w-full sm:w-auto"
                        >
                          <Rocket className="w-5 h-5" />
                          <span>{t.hero.getStarted}</span>
                        </button>
                      </MagneticButton>

                      <MagneticButton className="w-full sm:w-auto">
                        <a
                          href="https://t.me/HustleXeth"
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`cursor-pointer inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full border-2 font-bold text-base sm:text-lg transition-all duration-200 w-full sm:w-auto ${darkMode
                            ? "border-cyan-400/60 text-cyan-300 hover:bg-cyan-500 hover:text-white hover:border-cyan-500"
                            : "border-cyan-600 text-cyan-700 hover:bg-cyan-600 hover:text-white"
                            }`}
                        >
                          <Search className="w-5 h-5" />
                          <span>{t.cta.findDreamWork}</span>
                        </a>
                      </MagneticButton>
                    </div>
                  </div>
                </div>
              </section>

              {/* ================= WAVE TEXT LOOP ================= */}
              <section
                className={`relative z-10 py-6 sm:py-8 overflow-hidden ${darkMode ? "bg-[#09090b]" : "bg-slate-50"
                  }`}
              >
                <TextLoop
                  text="HustleX ✦ Freelance Marketplace"
                  shape="wave"
                  speed={90}
                  direction="forward"
                  separator="✦"
                  curviness={90}
                  tilt={0}
                  fontSize={46}
                  fontWeight={800}
                  letterSpacing={2}
                  uppercase
                  ribbon
                  ribbonColor={darkMode ? "#111114" : "#ffffff"}
                  ribbonWidth={86}
                  textColor={darkMode ? "#22d3ee" : "#0891b2"}
                  edgeFade={0}
                  cross={false}
                  crossAngle={16}
                  draggable={false}
                  scrollBoost={0}
                  outline={false}
                  pauseOnHover
                />
              </section>

              {/* ================= FOOTER ================= */}
              <footer
                className={`relative z-10 pt-16 sm:pt-20 pb-20 lg:pb-10 rounded-t-3xl overflow-hidden ${darkMode
                  ? "bg-[#050507] text-white"
                  : "bg-[#09090b] text-white"
                  }`}
              >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12 sm:mb-16">
                    {[
                      {
                        title: t.footer.forClients,
                        links: [
                          { text: t.footer.howToHire, href: "/how-it-works" },
                          {
                            text: t.postJob.postAJob,
                            href: "/post-job",
                            requireAuth: true,
                          },
                        ],
                      },
                      {
                        title: t.footer.forFreelancers,
                        links: [
                          { text: t.footer.howToFindWork, href: "/how-it-works" },
                          { text: t.footer.freelanceJobs, href: "/job-listings" },
                        ],
                      },
                      {
                        title: t.footer.company,
                        links: [
                          { text: t.footer.aboutUs, href: "/about-us" },
                          { text: t.footer.contactUs, href: "/contact-us" },
                          { text: t.nav.pricing, href: "/pricing" },
                          { text: t.nav.faq, href: "/faq" },
                        ],
                      },
                      {
                        title: t.footer.resources,
                        links: [
                          { text: t.footer.helpCenter, href: "/help-center" },
                          { text: t.footer.blog, href: "/blog" },
                          { text: t.footer.siteMap || "Site map", href: "/sitemap.html" },
                          {
                            text: t.footer.community,
                            href: "https://t.me/HustleXeth",
                          },
                        ],
                      },
                    ].map((section) => (
                      <div key={section.title}>
                        <h3 className="text-lg font-semibold mb-4 text-white">
                          {section.title}
                        </h3>
                        <ul className="space-y-2.5">
                          {section.links.map((link, linkIdx) => (
                            <li key={linkIdx}>
                              {(link as { requireAuth?: boolean }).requireAuth ? (
                                <button
                                  type="button"
                                  onClick={() => navigateWithAuth(link.href)}
                                  className="cursor-pointer text-slate-400 hover:text-cyan-300 transition-colors duration-200 inline-flex items-center gap-1.5 text-sm sm:text-base"
                                >
                                  <span>{link.text}</span>
                                  {!isAuthenticated && (
                                    <Lock className="w-3 h-3 opacity-75" />
                                  )}
                                </button>
                              ) : (
                                <a
                                  href={link.href}
                                  className="text-slate-400 hover:text-cyan-300 transition-colors duration-200 inline-block text-sm sm:text-base"
                                >
                                  {link.text}
                                </a>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>

                  {/* Google Preferred Sources button */}
                  <div className="flex justify-center mb-8 sm:mb-10">
                    <div google-add-preferred-source-btn="" data-theme="dark" />
                  </div>

                  <div className="border-t border-slate-800 pt-8 flex flex-col lg:flex-row justify-between items-center gap-6">
                    <div className="text-slate-400 order-2 lg:order-1 text-center lg:text-left">
                      <p className="mb-1 text-sm sm:text-base">
                        © {new Date().getFullYear()} HustleX. {t.footer.allRightsReserved}
                      </p>
                      <p className="text-xs sm:text-sm flex items-center justify-center lg:justify-start gap-1">
                        <span>{t.footer.madeWith}</span>
                        <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 mx-0.5" />
                        <span>{t.footer.inEthiopia}</span>
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 order-1 lg:order-2 lg:pr-20">
                      <span className="text-slate-400 text-sm sm:text-base">
                        {t.footer.followUs}:
                      </span>
                      <div className="flex gap-3">
                        {[
                          {
                            icon: <FaFacebook />,
                            color: "hover:text-blue-400",
                            label: "Facebook",
                            href: "https://www.facebook.com/share/14YUagDZDNE/",
                          },
                          {
                            icon: <FaXTwitter />,
                            color: "hover:text-cyan-400",
                            label: "X",
                            href: "https://x.com/HustleX123",
                          },
                          {
                            icon: <FaLinkedin />,
                            color: "hover:text-blue-500",
                            label: "LinkedIn",
                          },
                          {
                            icon: <FaInstagram />,
                            color: "hover:text-pink-400",
                            label: "Instagram",
                            href: "https://www.instagram.com/hustlex123?igsh=cWdiYm8wbzF4ZTFk",
                          },
                          {
                            icon: <FaYoutube />,
                            color: "hover:text-red-400",
                            label: "YouTube",
                            href: "https://youtube.com/@HustleXet",
                          },
                          {
                            icon: <FaTelegramPlane />,
                            color: "hover:text-sky-400",
                            label: "Telegram",
                            href: "https://t.me/HustleXeth",
                          },
                          {
                            icon: <FaTiktok />,
                            color: "hover:text-pink-500",
                            label: "TikTok",
                            href: "https://www.tiktok.com/@hustlex90",
                          },
                        ].map((social) => (
                          <a
                            key={social.label}
                            href={social.href || "#"}
                            target={social.href ? "_blank" : undefined}
                            rel={social.href ? "noopener noreferrer" : undefined}
                            className={`text-slate-400 ${social.color} transition-colors duration-200 p-2 rounded-full hover:bg-white/5 text-lg`}
                            aria-label={social.label}
                          >
                            {social.icon}
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </footer>
            </>
          )}
        </AnimatePresence>

        {/* Floating Chat Bot */}
        <FloatingChatBot />
      </div>
    </MotionConfig>
  );
};

export default Home;
