import React, { useEffect, useRef, useState } from "react";
import { Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom";
import ReactGA from "react-ga4";
import { WebSocketProvider } from "./context/WebSocketContext";
import PresenceBootstrap from "./components/PresenceBootstrap";
import { CyanCursorGlow } from "./components/ui/CyanCursorGlow";
import { useAppDispatch } from "./store/hooks";
import { checkAuth } from "./store/authSlice";
import { resolveApplyFlowPath, setPendingJobRedirect } from "./utils/activeRole";
import { initTelegramMiniApp, storeTelegramUserFromInitData } from "./utils/telegramMiniApp";
import HomeFinal from "./Pages/HomeFinal";
import PageLayout from "./components/PageLayout";

import Signup from "./components/Signup";
import RegistrationPage from "./Pages/Registration";
import ApplyRedirect from "./Pages/ApplyRedirect";

import PostJob from "./Pages/PostJob";
import PreviewJob from "./Pages/PreviewJob";
import JobListings from "./Pages/Joblistings";
import JobDetailsMongo from "./Pages/JobDetailsMongo";
import Hiringdashboard from "./Pages/Hiringdashboard";
import FreelancingDashboard from "./Pages/FreelancingDashboard";
import EditJobMongo from "./Pages/EditJobMongo";

import BlogPost from "./Pages/BlogPost";
import { BlogPostView } from "./Pages/BlogPostView";
import BlogAdmin from "./Pages/BlogAdmin";
import Blog from "./Pages/Blog";
import EditBlog from "./Pages/EditBlog";
import HowItWorks from "./Pages/HowItWorks";
import AboutUs from "./Pages/AboutUs";
import ContactUs from "./Pages/ContactUs";
import FAQ from "./Pages/FAQ";
import HelpCenter from "./Pages/HelpCenter";
import Pricing from "./Pages/Pricing";

import PaymentWizard from "./Pages/PaymentWizard";
import API from "./Pages/API";
import JobAdmin from "./Pages/JobAdmin";
import SubscriptionAdmin from "./Pages/SubscriptionAdmin";
import JobModeration from "./Pages/JobModeration";
import AdminDashboard from "./Pages/AdminDashboard";
import FreelancerAdmin from "./Pages/FreelancerAdmin";

import FreelancerProfileWizard from "./components/FreelancerProfileWizard";
import ClientProfileWizard from "./components/ClientProfileWizard";
import ProfileSetupRouter from "./components/ProfileSetupRouter";
import ProtectedRoute from "./components/ProtectedRoute";
import RoleRouteGuard from "./components/RoleRouteGuard";
import RoleSelection from "./Pages/RoleSelection";
import AccountSettings from "./Pages/AccountSettings";
import CompanyProfile from "./Pages/CompanyProfile";
import FreelancerProfilePage from "./Pages/FreelancerProfilePage";
import ClientProfilePage from "./Pages/ClientProfilePage";
import ProgrammaticSEOPage from "./Pages/ProgrammaticSEOPage";
import FreelancerApplicationsManagement from "./Pages/FreelancerApplicationsManagement";


import ApplicationsManagementMongo from "./Pages/ApplicationsManagementMongo";
import ForgotPasswordOtp from "./components/ForgotPasswordOtp";
import ChatInterface from "./components/ChatInterface";
import FloatingChatBot from "./components/FloatingChatBot";

function AppContent() {
  const dispatch = useAppDispatch();
  const location = useLocation();
  const startParamHandled = useRef(false);
  const redirectHandled = useRef(false);

  const [appReady, setAppReady] = useState(false);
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
    dispatch(checkAuth());
  }, [dispatch, location.pathname, appReady]);

  // Track page views on every route change
  useEffect(() => {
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
          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="/homefinal" element={<Navigate to="/" replace />} />
          <Route path="/post-job" element={<PageLayout><PostJob /></PageLayout>} />
          <Route path="/preview-job" element={<PageLayout><PreviewJob /></PageLayout>} />
          <Route path="/job-details/:jobId" element={<PageLayout><JobDetailsMongo /></PageLayout>} />
          <Route
            path="/dashboard/hiring"
            element={
              <ProtectedRoute requireRole="client" requireProfileComplete={true}>
                <Hiringdashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/freelancer"
            element={
              <ProtectedRoute requireRole="freelancer" requireProfileComplete={true}>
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

          {/* Public SEO Profile & Landing Page Routes */}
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
            </Routes>
          </RoleRouteGuard>
        } />
      </Routes>
    </WebSocketProvider>
  );
}

function App() {
  return <AppContent />;
}

export default App;
