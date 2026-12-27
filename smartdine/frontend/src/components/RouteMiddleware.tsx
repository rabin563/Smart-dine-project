import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { hasRouteAccess, getRedirectForPath, UserRole } from '../middleware';

/**
 * GuestGuard: Only allows unauthenticated users.
 * Redirects authenticated users to /admin if they try to visit /login.
 */
export const GuestGuard: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) return <LoadingScreen />;

  if (user) {
    // If it's a regular customer, they don't belong in admin pages
    const target = user.role === 'customer' ? '/' : '/admin';
    return <Navigate to={target} replace />;
  }

  return <Outlet />;
};

/**
 * RoleGuard: Enforces role-based access control using middleware.ts config.
 * - Unauthenticated users → redirected to /login
 * - Authenticated but unauthorized role → redirected per middleware config
 */
export const RoleGuard: React.FC<{ allowedRoles: string[] }> = ({ allowedRoles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingScreen />;

  if (!user) {
    // Preserve the attempted URL so we can redirect back after login
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  // Check using centralized middleware config if possible
  const hasAccess = hasRouteAccess(location.pathname, user.role as UserRole)
    // Fallback to prop-based allowedRoles passed directly to the guard
    || allowedRoles.includes(user.role);

  if (!hasAccess) {
    const redirectTo = getRedirectForPath(location.pathname);
    // Safety: ensure we don't redirect to the same path we're already on
    if (redirectTo === location.pathname) {
      return <Navigate to="/" replace />;
    }
    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
};

/**
 * Full-screen loading spinner shown while auth state is being resolved.
 */
const LoadingScreen = () => (
  <div className="h-screen flex items-center justify-center bg-[#0f172a]">
    <div className="flex flex-col items-center gap-4">
      <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
      <p className="text-slate-500 text-xs font-bold uppercase tracking-widest animate-pulse">
        Verifying Access...
      </p>
    </div>
  </div>
);
