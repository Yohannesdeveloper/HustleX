import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../store/hooks';
import { useAppSelector } from '../store/hooks';
import { getActiveRole, dashboardPathForRole } from '../utils/activeRole';
import { isAdminAccount } from '../utils/admin';
import { useTranslation } from '../hooks/useTranslation';
import { CardListSkeleton, Skeleton } from './Skeleton';

interface ProtectedRouteProps {
    children: React.ReactNode;
    requireRole?: 'freelancer' | 'client' | 'admin';
    requireProfileComplete?: boolean;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
    children,
    requireRole,
    requireProfileComplete = false
}) => {
    const { isAuthenticated, user, loading } = useAuth();
    const darkMode = useAppSelector((s) => s.theme.darkMode);
    const t = useTranslation();
    const location = useLocation();
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
        if (!loading) {
            setIsChecking(false);
        }
    }, [loading]);

    // Show loading while checking authentication
    if (loading || isChecking) {
        return (
            <div className={`min-h-screen px-4 sm:px-6 lg:px-8 py-8 ${darkMode ? 'bg-black text-white' : 'bg-gray-50 text-gray-900'}`}>
                <div className="max-w-7xl mx-auto space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-2">
                            <Skeleton darkMode={darkMode} className="h-8 w-56" />
                            <Skeleton darkMode={darkMode} className="h-4 w-40" />
                        </div>
                        <Skeleton darkMode={darkMode} className="h-10 w-44 rounded-xl" />
                    </div>
                    <CardListSkeleton count={6} darkMode={darkMode} columns="grid-cols-1 md:grid-cols-2 lg:grid-cols-3" />
                </div>
            </div>
        );
    }

    // Redirect to signup if not authenticated
    if (!isAuthenticated || !user) {
        return <Navigate to="/signup" state={{ from: location }} replace />;
    }

    const activeRole = getActiveRole(user);
    const isAdmin = isAdminAccount(user);

    // Enforce active role — never auto-switch; redirect to the correct dashboard
    if (!isAdmin && requireRole && requireRole !== 'admin' && activeRole && activeRole !== requireRole) {
        const target = dashboardPathForRole(activeRole);
        if (target) {
            return <Navigate to={target} replace />;
        }
    }

    // Admin-only routes: check if user has admin role
    if (requireRole === 'admin' && !isAdmin) {
        // Redirect non-admin users to their dashboard
        if (user.roles?.includes('freelancer')) {
            return <Navigate to="/dashboard/freelancer" replace />;
        } else if (user.roles?.includes('client')) {
            return <Navigate to="/dashboard/hiring" replace />;
        } else {
            return <Navigate to="/signup" replace />;
        }
    }

    // Check if user has the required role in their account
    if (!isAdmin && requireRole && requireRole !== 'admin' && !user.roles?.includes(requireRole)) {
        // User doesn't have required role, redirect to appropriate page
        if (user.roles?.includes('freelancer')) {
            return <Navigate to="/dashboard/freelancer" replace />;
        } else if (user.roles?.includes('client')) {
            return <Navigate to="/dashboard/hiring" replace />;
        } else {
            return <Navigate to="/signup" replace />;
        }
    }

    // Check if profile completion is required
    if (!isAdmin && requireProfileComplete && requireRole) {
        const hasFreelancerProfile = user.profile?.freelancerProfileCompleted ||
            user.profile?.isProfileComplete ||
            (user.profile?.skills && user.profile?.skills.length > 0);

        const hasClientProfile = user.hasCompanyProfile;

        if (requireRole === 'freelancer' && !hasFreelancerProfile) {
            // Redirect to freelancer profile setup
            return <Navigate to="/profile-setup?role=freelancer" replace />;
        }

        if (requireRole === 'client' && !hasClientProfile) {
            // Redirect to client profile setup
            return <Navigate to="/profile-setup?role=client" replace />;
        }
    }

    return <>{children}</>;
};

export default ProtectedRoute;
