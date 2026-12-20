import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../store/hooks";
import { getActiveRole, dashboardPathForRole } from "../utils/activeRole";
import { isAdminAccount } from "../utils/admin";

/**
 * Keeps users on the dashboard that matches their active role.
 * Redirects authenticated users with no roles to /select-role.
 * Never calls switchRole — only redirects when route and currentRole disagree.
 */
const RoleRouteGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  console.log('[RoleRouteGuard] render - pathname:', location.pathname, 'isAuthenticated:', isAuthenticated, 'loading:', loading, 'user:', !!user, 'user.currentRole:', user?.currentRole);

  if (loading || !isAuthenticated || !user) {
    return <>{children}</>;
  }

  const currentPath = location.pathname;

  // Pages where incomplete-profile users are allowed to stay
  const isSetupPage =
    currentPath.startsWith("/ApplyRedirect") ||
    currentPath === "/select-role" ||
    currentPath === "/signup" ||
    currentPath === "/login" ||
    currentPath === "/forgot-password" ||
    currentPath === "/register" ||
    currentPath === "/Register" ||
    currentPath === "/profile-setup" ||
    currentPath === "/freelancer-profile-setup" ||
    currentPath === "/company-profile" ||
    currentPath === "/" ||
    currentPath === "/home" ||
    currentPath === "/homefinal" ||
    currentPath === "/about-us" ||
    currentPath === "/about" ||
    currentPath === "/contact-us" ||
    currentPath === "/faq" ||
    currentPath === "/help-center" ||
    currentPath === "/pricing" ||
    currentPath === "/payment-wizard" ||
    currentPath.startsWith("/payment-wizard") ||
    currentPath === "/how-it-works" ||
    currentPath === "/HowItWorks" ||
    currentPath === "/blog" ||
    currentPath.startsWith("/blog/") ||
    currentPath === "/job-listings" ||
    currentPath.startsWith("/job-details/");

  // If user has no roles assigned, redirect to role selection
  // (unless already on a setup/auth page to avoid loops)
  if ((!user.roles || user.roles.length === 0) && !isSetupPage) {
    console.log('[RoleRouteGuard] REDIRECT no roles → /select-role, path:', currentPath);
    return <Navigate to="/select-role" replace state={{ redirectPath: currentPath }} />;
  }

  // ── Role-dashboard alignment guard ────────────────────────────────────
  const activeRole = getActiveRole(user);
  if (!activeRole) {
    return <>{children}</>;
  }

  const isAdmin = isAdminAccount(user);
  const path = location.pathname;
  const onHiringDashboard = path === "/dashboard/hiring" || path.startsWith("/dashboard/hiring/");
  const onFreelancerDashboard =
    path === "/dashboard/freelancer" || path.startsWith("/dashboard/freelancer/");

  if (!isAdmin && onHiringDashboard && activeRole !== "client") {
    const target = dashboardPathForRole(activeRole);
    if (target) {
      console.log('[RoleRouteGuard] REDIRECT dashboard mismatch →', target);
      return <Navigate to={target} replace state={{ roleGuard: true }} />;
    }
  }

  if (!isAdmin && onFreelancerDashboard && activeRole !== "freelancer") {
    const target = dashboardPathForRole(activeRole);
    if (target) {
      console.log('[RoleRouteGuard] REDIRECT dashboard mismatch →', target);
      return <Navigate to={target} replace state={{ roleGuard: true }} />;
    }
  }

  return <>{children}</>;
};

export default RoleRouteGuard;
