import React, { Suspense, lazy, useEffect, useRef, useState } from "react";
import { Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom";
import ReactGA from "react-ga4";
import { WebSocketProvider } from "./context/WebSocketContext";
import PresenceBootstrap from "./components/PresenceBootstrap";
import { CyanCursorGlow } from "./components/ui/CyanCursorGlow";
import { useAppDispatch, useAppSelector } from "./store/hooks";
import { checkAuth } from "./store/authSlice";
import { resolveApplyFlowPath, setPendingJobRedirect } from "./utils/activeRole";
import { initTelegramMiniApp, storeTelegramUserFromInitData } from "./utils/telegramMiniApp";
import HomeFinal from "./Pages/HomeFinal";
import PageLayout from "./components/PageLayout";

const Signup = lazy(() => import("./components/Signup"));
const RegistrationPage = lazy(() => import("./Pages/Registration"));
const ApplyRedirect = lazy(() => import("./Pages/ApplyRedirect"));

const PostJob = lazy(() => import("./Pages/PostJob"));
const PreviewJob = lazy(() => import("./Pages/PreviewJob"));
const JobListings = lazy(() => import("./Pages/Joblistings"));
const JobDetailsMongo = lazy(() => import("./Pages/JobDetailsMongo"));
const Hiringdashboard = lazy(() => import("./Pages/Hiringdashboard"));
const FreelancingDashboard = lazy(() => import("./Pages/FreelancingDashboard"));
const EditJobMongo = lazy(() => import("./Pages/EditJobMongo"));

const BlogPost = lazy(() => import("./Pages/BlogPost"));
const BlogPostView = lazy(() => import("./Pages/BlogPostView").then((m) => ({ default: m.BlogPostView })));
const BlogAdmin = lazy(() => import("./Pages/BlogAdmin"));
const Blog = lazy(() => import("./Pages/Blog"));
const EditBlog = lazy(() => import("./Pages/EditBlog"));
const HowItWorks = lazy(() => import("./Pages/HowItWorks"));
const AboutUs = lazy(() => import("./Pages/AboutUs"));
const ContactUs = lazy(() => import("./Pages/ContactUs"));
const FAQ = lazy(() => import("./Pages/FAQ"));
const HelpCenter = lazy(() => import("./Pages/HelpCenter"));
const Pricing = lazy(() => import("./Pages/Pricing"));

const PaymentWizard = lazy(() => import("./Pages/PaymentWizard"));
const API = lazy(() => import("./Pages/API"));
const JobAdmin = lazy(() => import("./Pages/JobAdmin"));
const SubscriptionAdmin = lazy(() => import("./Pages/SubscriptionAdmin"));
const JobModeration = lazy(() => import("./Pages/JobModeration"));
const AdminDashboard = lazy(() => import("./Pages/AdminDashboard"));
const SeoGrowthAdmin = lazy(() => import("./Pages/SeoGrowthAdmin"));
const FreelancerAdmin = lazy(() => import("./Pages/FreelancerAdmin"));

const FreelancerProfileWizard = lazy(() => import("./components/FreelancerProfileWizard"));
const ClientProfileWizard = lazy(() => import("./components/ClientProfileWizard"));
const ProfileSetupRouter = lazy(() => import("./components/ProfileSetupRouter"));
import ProtectedRoute from "./components/ProtectedRoute";
import RoleRouteGuard from "./components/RoleRouteGuard";
const RoleSelection = lazy(() => import("./Pages/RoleSelection"));
const AccountSettings = lazy(() => import("./Pages/AccountSettings"));
const CompanyProfile = lazy(() => import("./Pages/CompanyProfile"));
const FreelancerProfilePage = lazy(() => import("./Pages/FreelancerProfilePage"));
const ClientProfilePage = lazy(() => import("./Pages/ClientProfilePage"));
const ProgrammaticSEOPage = lazy(() => import("./Pages/ProgrammaticSEOPage"));
const TrustAndEditorialPage = lazy(() => import("./Pages/TrustAndEditorialPage"));
const LegalPage = lazy(() => import("./Pages/LegalPage"));
const EthiopianSalaryCalculator = lazy(() => import("./Pages/EthiopianSalaryCalculator"));
const FreeCvBuilder = lazy(() => import("./Pages/FreeCvBuilder"));
const FreelancerApplicationsManagement = lazy(() => import("./Pages/FreelancerApplicationsManagement"));
const NotFound = lazy(() => import("./Pages/NotFound"));

const ApplicationsManagementMongo = lazy(() => import("./Pages/ApplicationsManagementMongo"));
const ForgotPasswordOtp = lazy(() => import("./components/ForgotPasswordOtp"));
const ChatInterface = lazy(() => import("./components/ChatInterface"));

function isLikelyTelegramLaunch(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.location.hash.includes("tgWebAppData") ||
    window.location.search.includes("tgWebAppStartParam") ||
    /Telegram/i.test(navigator.userAgent) ||
    !!window.Telegram?.WebApp?.initData
  );
}

function AppContent() {
  const dispatch = useAppDispatch();
  const language = useAppSelector((s) => s.language.language);
  const location = useLocation();

  useEffect(() => {
    if (typeof document !== "undefined" && language) {
      document.documentElement.lang = language;
    }
  }, [language]);
  const startParamHandled = useRef(false);
  const redirectHandled = useRef(false);

  const [appReady, setAppReady] = useState(() => !isLikelyTelegramLaunch());
  const [telegramRedirect, setTelegramRedirect] = useState<string | null>(null);

  // Wait for Telegram WebApp to be available (loads async from CDN),
  // then check for start_param — prevents homepage flicker on channel apply.
  useEffect(() => {
    let cancelled = false;
    let interval: ReturnType<typeof setInterval>;
    let fallbackTimer: ReturnType<typeof setTimeout>;

    const processStartParam = () => {
      initTelegramMiniApp();
      const tg = window.Telegram?.WebApp;
      const startParam = tg?.initDataUnsafe?.start_param;

      if (!startParam?.startsWith("apply_")) {
        if (!cancelled) setAppReady(true);
        return;
      }

      const jobId = startParam.replace("apply_", "");
      if (!jobId) {
        if (!cancelled) setAppReady(true);
        return;
      }

      startParamHandled.current = true;
      const redirect = `/job-details/${jobId}`;
      setPendingJobRedirect(redirect);
      storeTelegramUserFromInitData();

      (async () => {
        const result = await dispatch(checkAuth());
        if (cancelled) return;

        const authUser = checkAuth.fulfilled.match(result) ? result.payload : null;

        let dest;
        if (!authUser) {
          const hasToken = !!localStorage.getItem("token");
          dest = hasToken ? redirect : resolveApplyFlowPath(false, null, redirect);
        } else {
          dest = resolveApplyFlowPath(true, authUser, redirect);
        }

        if (!cancelled) {
          setTelegramRedirect(dest);
          setAppReady(true);
        }
      })();
    };

    const tryInit = () => {
      if (window.Telegram?.WebApp) {
        processStartParam();
        return true;
      }
      return false;
    };

    if (!tryInit()) {
      interval = setInterval(() => {
        if (tryInit()) clearInterval(interval);
      }, 30);
      fallbackTimer = setTimeout(() => {
        clearInterval(interval);
        if (!cancelled) setAppReady(true);
      }, 5000);
    }

    return () => {
      cancelled = true;
      if (interval) clearInterval(interval);
      if (fallbackTimer) clearTimeout(fallbackTimer);
    };
  }, [dispatch]);

  // Clear telegramRedirect once location changes away from the redirect target
  // to prevent infinite <Navigate> loops
  useEffect(() => {
    if (telegramRedirect && location.pathname !== '/' && location.pathname !== telegramRedirect) {
      setTelegramRedirect(null);
    }
  }, [location, telegramRedirect]);

  useEffect(() => {
    if (!appReady) return;
    if (location.pathname.includes("ApplyRedirect")) return;
    if (location.pathname.startsWith("/job-details/")) return;
    if (location.pathname === "/Register" || location.pathname === "/register") return;
    if (!localStorage.getItem("token")) return;
    dispatch(checkAuth());
  }, [dispatch, location.pathname, appReady]);

  // Track page views on every route change & ensure full stylesheet is loaded off homepage
  useEffect(() => {
    if (location.pathname !== "/" && location.pathname !== "/index.html") {
      const fullCss = (window as Window & { __FULL_CSS_URL__?: string }).__FULL_CSS_URL__;
      if (
        fullCss &&
        !document.querySelector(`link[href="${fullCss}"]`) &&
        !document.querySelector(`style[data-inlined="${fullCss}"]`)
      ) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = fullCss;
        document.head.appendChild(link);
      }
    }

    if (!ReactGA.isInitialized) return;
    const path = location.pathname + location.search;
    ReactGA.send({ hitType: "pageview", page: path });
  }, [location]);

  // Instant SPA navigation when clicking a Web Push notification
  const navigate = useNavigate();
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const onSwMessage = (event: MessageEvent) => {
      if (event.data?.type === "NAVIGATE_TO" && event.data?.url) {
        navigate(event.data.url);
      }
    };
    navigator.serviceWorker.addEventListener("message", onSwMessage);
    return () => navigator.serviceWorker.removeEventListener("message", onSwMessage);
  }, [navigate]);

  // Block render until we've determined the correct initial route
  if (!appReady) {
    return (
      <WebSocketProvider>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh',
          background: '#0a0a0a',
          color: '#fff'
        }}>
          <div>Loading...</div>
        </div>
      </WebSocketProvider>
    );
  }

  // Use declarative Navigate to prevent homepage flash —
  // the redirect happens during React reconciliation, before the first paint
  if (telegramRedirect && !redirectHandled.current) {
    redirectHandled.current = true;
    return <Navigate to={telegramRedirect} replace />;
  }

  console.log("[App] Rendering routes");
  return (
    <WebSocketProvider>
      <PresenceBootstrap />
      <CyanCursorGlow />
      <Suspense fallback={<div className="min-h-screen bg-black" />}>
      <Routes>
        <Route path="*" element={
          <RoleRouteGuard>
            <Routes>
          <Route path="/forgot-password" element={<PageLayout><ForgotPasswordOtp /></PageLayout>} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/login" element={<Signup />} />
          <Route path="/select-role" element={<RoleSelection />} />
          <Route path="/register" element={<RegistrationPage />} />
          <Route path="/Register" element={<RegistrationPage />} />
          <Route path="/ApplyRedirect" element={<ApplyRedirect />} />
          <Route path="/" element={<HomeFinal />} />
          <Route path="/am" element={<HomeFinal initialLanguage="am" />} />
          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="/homefinal" element={<Navigate to="/" replace />} />
          <Route path="/post-job" element={<PageLayout><PostJob /></PageLayout>} />
          <Route path="/preview-job" element={<PageLayout><PreviewJob /></PageLayout>} />
          <Route path="/job-details/:jobId" element={<PageLayout><JobDetailsMongo /></PageLayout>} />
          <Route
            path="/dashboard/hiring"
            element={
              <ProtectedRoute requireRole="client">
                <Hiringdashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/freelancer"
            element={
              <ProtectedRoute requireRole="freelancer">
                <FreelancingDashboard />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="overview" replace />} />
            <Route path="overview" element={null} />
            <Route path="browse-jobs" element={null} />
            <Route path="my-applications" element={null} />
            <Route path="messages" element={null} />
          </Route>
          <Route path="/job-listings" element={<PageLayout><JobListings /></PageLayout>} />
          <Route path="/edit-job/:id" element={<PageLayout><EditJobMongo /></PageLayout>} />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute requireRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/seo-growth"
            element={
              <ProtectedRoute requireRole="admin">
                <SeoGrowthAdmin />
              </ProtectedRoute>
            }
          />
          <Route path="/admin/blog" element={<BlogAdmin />} />
          <Route path="/admin/job" element={<JobAdmin />} />
          <Route path="/admin/subscriptions" element={<SubscriptionAdmin />} />
          <Route
            path="/admin/freelancers"
            element={
              <ProtectedRoute requireRole="admin">
                <FreelancerAdmin />
              </ProtectedRoute>
            }
          />
          <Route path="/jobs/moderation" element={<JobModeration />} />
          <Route path="/blog/post" element={
            <ProtectedRoute requireRole="admin">
              <BlogPost />
            </ProtectedRoute>
          } />
          <Route path="/blog" element={<PageLayout><Blog /></PageLayout>} />
          <Route path="/blog/edit/:id" element={<PageLayout><EditBlog /></PageLayout>} />
          <Route path="/blog/:id" element={<PageLayout><BlogPostView /></PageLayout>} />
          <Route path="/how-it-works" element={<PageLayout><HowItWorks /></PageLayout>} />
          <Route path="/HowItWorks" element={<Navigate to="/how-it-works" replace />} />
          <Route path="/howitworks" element={<Navigate to="/how-it-works" replace />} />
          <Route path="/about" element={<Navigate to="/about-us" replace />} />
          <Route path="/about-us" element={<PageLayout><AboutUs /></PageLayout>} />
          <Route path="/contact-us" element={<PageLayout><ContactUs /></PageLayout>} />
          <Route path="/faq" element={<PageLayout><FAQ /></PageLayout>} />
          <Route path="/help-center" element={<PageLayout><HelpCenter /></PageLayout>} />
          <Route path="/pricing" element={<PageLayout><Pricing /></PageLayout>} />

          <Route path="/payment-wizard" element={<PaymentWizard />} />
          <Route
            path="/api"
            element={
              <ProtectedRoute>
                <PageLayout>
                  <API />
                </PageLayout>
              </ProtectedRoute>
            }
          />
          <Route path="/freelancer-profile-setup" element={<FreelancerProfileWizard />} />
          <Route path="/profile-setup" element={<ProfileSetupRouter />} />
          <Route path="/company-profile" element={<PageLayout><CompanyProfile /></PageLayout>} />

          {/* Public SEO Profile, Authority & Ethiopian Keyword Landing Routes */}
          <Route path="/ethiopian-salary-calculator" element={<PageLayout><EthiopianSalaryCalculator /></PageLayout>} />
          <Route path="/ethiopian-tax-calculator" element={<PageLayout><EthiopianSalaryCalculator /></PageLayout>} />
          <Route path="/freelance-rate-calculator" element={<PageLayout><EthiopianSalaryCalculator /></PageLayout>} />
          <Route path="/free-cv-builder" element={<PageLayout><FreeCvBuilder /></PageLayout>} />
          <Route path="/ats-cv-checker" element={<PageLayout><FreeCvBuilder /></PageLayout>} />
          <Route path="/editorial-policy" element={<PageLayout><TrustAndEditorialPage /></PageLayout>} />
          <Route path="/trust-and-safety" element={<PageLayout><TrustAndEditorialPage /></PageLayout>} />
          <Route path="/salary-report-ethiopia" element={<PageLayout><TrustAndEditorialPage /></PageLayout>} />
          <Route path="/privacy-policy" element={<PageLayout><LegalPage /></PageLayout>} />
          <Route path="/terms-of-service" element={<PageLayout><LegalPage /></PageLayout>} />
          <Route path="/terms" element={<PageLayout><LegalPage /></PageLayout>} />
          <Route path="/jobs-in-ethiopia" element={<PageLayout><ProgrammaticSEOPage /></PageLayout>} />
          <Route path="/jobs-in-addis-ababa" element={<PageLayout><ProgrammaticSEOPage /></PageLayout>} />
          <Route path="/latest-jobs-in-ethiopia" element={<PageLayout><ProgrammaticSEOPage /></PageLayout>} />
          <Route path="/freelance-jobs-in-ethiopia" element={<PageLayout><ProgrammaticSEOPage /></PageLayout>} />
          <Route path="/remote-jobs-in-ethiopia" element={<PageLayout><ProgrammaticSEOPage /></PageLayout>} />
          <Route path="/ngo-jobs-in-ethiopia" element={<PageLayout><ProgrammaticSEOPage /></PageLayout>} />
          <Route path="/it-jobs-in-ethiopia" element={<PageLayout><ProgrammaticSEOPage /></PageLayout>} />
          <Route path="/engineering-jobs-in-ethiopia" element={<PageLayout><ProgrammaticSEOPage /></PageLayout>} />
          <Route path="/accounting-jobs-in-ethiopia" element={<PageLayout><ProgrammaticSEOPage /></PageLayout>} />
          <Route path="/healthcare-jobs-in-ethiopia" element={<PageLayout><ProgrammaticSEOPage /></PageLayout>} />
          <Route path="/fresh-graduate-jobs-in-ethiopia" element={<PageLayout><ProgrammaticSEOPage /></PageLayout>} />
          <Route path="/internship-opportunities-in-ethiopia" element={<PageLayout><ProgrammaticSEOPage /></PageLayout>} />
          <Route path="/part-time-jobs-in-ethiopia" element={<PageLayout><ProgrammaticSEOPage /></PageLayout>} />
          <Route path="/software-developer-jobs-in-ethiopia" element={<PageLayout><ProgrammaticSEOPage /></PageLayout>} />
          <Route path="/freelancers/:slug" element={<PageLayout><FreelancerProfilePage /></PageLayout>} />
          <Route path="/clients/:slug" element={<PageLayout><ClientProfilePage /></PageLayout>} />
          <Route path="/hire-:skill-developers" element={<PageLayout><ProgrammaticSEOPage /></PageLayout>} />
          <Route path="/freelancers/:locationOrSkill" element={<PageLayout><ProgrammaticSEOPage /></PageLayout>} />
          <Route path="/jobs/:jobTitle" element={<PageLayout><ProgrammaticSEOPage /></PageLayout>} />
          <Route path="/skills/:skill" element={<PageLayout><ProgrammaticSEOPage /></PageLayout>} />

          <Route path="/applications-management" element={<PageLayout><ApplicationsManagementMongo /></PageLayout>} />
          <Route path="/my-applications" element={<FreelancerApplicationsManagement />} />
          <Route path="/chat" element={<ChatInterface />} />
          <Route path="/messages" element={<Navigate to="/chat" replace />} />
          <Route path="*" element={<PageLayout><NotFound /></PageLayout>} />
            </Routes>
          </RoleRouteGuard>
        } />
      </Routes>
      </Suspense>
    </WebSocketProvider>
  );
}

function App() {
  return <AppContent />;
}

export default App;
