/**
 * middleware.ts — Route Permission Configuration
 *
 * This is the single source of truth for route access control.
 * The RoleGuard component reads from ROUTE_PERMISSIONS to enforce role-based
 * access on a per-route basis. Add new routes here to automatically have
 * them protected.
 *
 * Roles: "admin" | "staff" | "customer"
 */

export type UserRole = "admin" | "staff" | "customer";

export interface RoutePermission {
  /** The URL path to protect */
  path: string;
  /** Roles allowed to access this route */
  allowedRoles: UserRole[];
  /** Where to redirect if unauthorized (defaults to "/") */
  redirectTo?: string;
}

/**
 * Admin panel route permissions.
 * All routes under /admin are covered here.
 */
export const ADMIN_ROUTE_PERMISSIONS: RoutePermission[] = [
  {
    path: "/admin",
    allowedRoles: ["admin", "staff"],
    redirectTo: "/login",
  },
  {
    path: "/admin/menu",
    allowedRoles: ["admin"],
    redirectTo: "/",
  },
  {
    path: "/admin/reservations",
    allowedRoles: ["admin", "staff"],
    redirectTo: "/",
  },
  {
    path: "/admin/inventory",
    allowedRoles: ["admin"],
    redirectTo: "/",
  },
  {
    path: "/admin/staff",
    allowedRoles: ["admin", "staff"],
    redirectTo: "/",
  },
  {
    path: "/admin/orders",
    allowedRoles: ["admin"],
    redirectTo: "/",
  },
];

/**
 * Guest-only routes — redirect to /admin if user is already authenticated.
 */
export const GUEST_ROUTES: string[] = ["/login", "/register"];

/**
 * Fully public routes — always accessible, no auth check needed.
 */
export const PUBLIC_ROUTES: string[] = ["/"];

/**
 * Helper: Check if a given role has access to a specific path.
 */
export const hasRouteAccess = (path: string, role: UserRole | null): boolean => {
  if (!role) return false;
  const permission = ADMIN_ROUTE_PERMISSIONS.find(p => path.startsWith(p.path));
  if (!permission) return true; // not a controlled route
  return permission.allowedRoles.includes(role);
};

/**
 * Helper: Get the redirect target for an unauthorized access attempt.
 */
export const getRedirectForPath = (path: string): string => {
  const permission = ADMIN_ROUTE_PERMISSIONS.find(p => path.startsWith(p.path));
  return permission?.redirectTo ?? "/";
};
