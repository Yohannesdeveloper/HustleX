import React, { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../store/hooks";
import { getActiveRole, dashboardPathForRole, isFreelancerProfileComplete, getPendingJobRedirect, setPendingJobRedirect, freelancerProfileSetupPath, needsFreelancerProfileSetup } from "../utils/activeRole";
import { isAdminAccount } from "../utils/admin";

/**
 * Keeps users on the dashboard that matches their active role.
 * Redirects authenticated users with no roles to /select-role.
 * Logs out authenticated users who leave profile setup without completing it.
 * Never calls switchRole — only redirects when route and currentRole disagree.
 */
const RoleRouteGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, user, loading, logout } = useAuth();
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

  // ── Profile-completion guard ──────────────────────────────────────────
  // If the user is authenticated but their profile isn't complete for their
  // current role, and they navigated away from setup pages (e.g. browser
  // back button), log them out so they don't stay in a half-registered state.
  if (!isSetupPage && user.roles && user.roles.length > 0) {
    const hasFreelancerRole = user.roles.includes("freelancer");
    const hasClientRole = user.roles.includes("client");
    const isAdmin = user.roles.includes("admin");

    const hasFreelancerProfile = isFreelancerProfileComplete(user);

    const hasClientProfile = user.hasCompanyProfile;

    // Skip this check for admin users — they don't need a profile
    if (!isAdmin) {
      // Check if the user's current role has a completed profile
      const currentRole = user.currentRole;
      let profileIncomplete = false;

      if (currentRole === "freelancer" && hasFreelancerRole && !hasFreelancerProfile) {
        profileIncomplete = true;
      } else if (currentRole === "client" && hasClientRole && !hasClientProfile) {
        profileIncomplete = true;
      } else if (!currentRole) {
        // No current role set — profile is definitely not done
        profileIncomplete = true;
      }

      if (profileIncomplete) {
        console.log('[RoleRouteGuard] REDIRECT profile incomplete → setup, path:', currentPath);
        const redirectTarget = getPendingJobRedirect(currentPath, location.search);
        const mustCompleteFreelancerProfile =
          needsFreelancerProfileSetup(user) ||
          (hasFreelancerRole && !hasFreelancerProfile && !!redirectTarget);

        if (mustCompleteFreelancerProfile) {
          if (redirectTarget) setPendingJobRedirect(redirectTarget);
          return <Navigate to={freelancerProfileSetupPath(redirectTarget)} replace />;
        }

        const baseSetup =
          currentRole === "client" ? "/profile-setup?role=client" : "/freelancer-profile-setup";
        return <Navigate to={baseSetup} replace />;
      }
    }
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
