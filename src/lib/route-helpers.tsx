/**
 * Route Helper Functions
 * Utilities for working with permission-based routes
 */

import React from "react";
import { RouteConfig, getRouteConfigForPath } from "../routes";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { hasPermission, canAccessFeature, isCompanyAdmin, isPlatformSuperAdmin } from "./permissions";
import { UserInfo } from "../types/api";

/**
 * Wraps children with ProtectedRoute based on the route config for the given path.
 * Use for permission-based route protection (e.g. /reports/scan/1/2 uses /reports config).
 */
export function ProtectedRouteByPath({
  path,
  children,
  redirectTo = "/",
}: {
  path: string;
  children: React.ReactNode;
  redirectTo?: string;
}): React.ReactNode {
  const routeConfig = getRouteConfigForPath(path);
  if (!routeConfig) return <>{children}</>;
  const hasProtection =
    routeConfig.permission ||
    routeConfig.anyPermissions?.length ||
    routeConfig.allPermissions?.length ||
    routeConfig.featureKey ||
    routeConfig.requiresCompanyAdmin ||
    routeConfig.requiresPlatformAdmin;
  if (!hasProtection) return <>{children}</>;
  return (
    <ProtectedRoute
      permission={routeConfig.permission}
      anyPermissions={routeConfig.anyPermissions}
      allPermissions={routeConfig.allPermissions}
      feature={routeConfig.featureKey}
      action={routeConfig.featureAction}
      requiresCompanyAdmin={routeConfig.requiresCompanyAdmin}
      requiresPlatformAdmin={routeConfig.requiresPlatformAdmin}
      redirectTo={redirectTo}
    >
      {children}
    </ProtectedRoute>
  );
}

/**
 * Wrap a route component with ProtectedRoute based on RouteConfig
 */
export function wrapWithProtection(
  routeConfig: RouteConfig,
  component: React.ReactNode
): React.ReactNode {
  // If no permission requirements, return component as-is
  if (
    !routeConfig.permission &&
    !routeConfig.anyPermissions &&
    !routeConfig.allPermissions &&
    !routeConfig.featureKey &&
    !routeConfig.requiresCompanyAdmin &&
    !routeConfig.requiresPlatformAdmin
  ) {
    return component;
  }

  // Wrap with ProtectedRoute
  return (
    <ProtectedRoute
      permission={routeConfig.permission}
      anyPermissions={routeConfig.anyPermissions}
      allPermissions={routeConfig.allPermissions}
      feature={routeConfig.featureKey}
      action={routeConfig.featureAction}
      requiresCompanyAdmin={routeConfig.requiresCompanyAdmin}
      requiresPlatformAdmin={routeConfig.requiresPlatformAdmin}
      redirectTo="/"
    >
      {component}
    </ProtectedRoute>
  );
}

/**
 * Check if user can access a route based on its permission requirements
 */
export function canAccessRoute(
  user: UserInfo | undefined,
  routeConfig: RouteConfig
): boolean {
  if (!user) return false;

  // Platform super admins can access everything
  if (isPlatformSuperAdmin(user)) return true;

  // Check platform admin requirement
  if (routeConfig.requiresPlatformAdmin) {
    return false; // Already checked above
  }

  // Check company admin requirement
  if (routeConfig.requiresCompanyAdmin) {
    return isCompanyAdmin(user);
  }

  // Check feature-based access
  if (routeConfig.featureKey) {
    return canAccessFeature(user, routeConfig.featureKey, routeConfig.featureAction);
  }

  // Check all permissions required
  if (routeConfig.allPermissions && routeConfig.allPermissions.length > 0) {
    return routeConfig.allPermissions.every((code) =>
      hasPermission(user, code)
    );
  }

  // Check any permission required
  if (routeConfig.anyPermissions && routeConfig.anyPermissions.length > 0) {
    return routeConfig.anyPermissions.some((code) =>
      hasPermission(user, code)
    );
  }

  // Check single permission
  if (routeConfig.permission) {
    return hasPermission(user, routeConfig.permission);
  }

  // No permission requirements = allow access
  return true;
}

/**
 * Filter routes based on user permissions
 */
export function filterAccessibleRoutes(
  user: UserInfo | undefined,
  routes: RouteConfig[]
): RouteConfig[] {
  if (!user) return [];

  return routes.filter((route) => canAccessRoute(user, route));
}

/**
 * Filter routes for header navigation
 */
export function getHeaderRoutes(
  user: UserInfo | undefined,
  routes: RouteConfig[]
): RouteConfig[] {
  return filterAccessibleRoutes(user, routes).filter(
    (route) => route.showInHeader === true
  );
}

/**
 * Get routes by category that user can access
 */
export function getAccessibleRoutesByCategory(
  user: UserInfo | undefined,
  routes: RouteConfig[],
  category: string
): RouteConfig[] {
  return filterAccessibleRoutes(user, routes).filter(
    (route) => route.headerCategory === category && route.showInHeader
  );
}

/**
 * Get user's default/home route based on their permissions
 */
export function getDefaultRoute(user: UserInfo | undefined): string {
  if (!user) return "/";

  // Platform super admin and company admin go to dashboard
  if (isPlatformSuperAdmin(user) || isCompanyAdmin(user)) {
    return "/";
  }

  // Check for dashboard access
  if (hasPermission(user, "dashboard_view")) {
    return "/";
  }

  // Check for other common starting points
  if (hasPermission(user, "website_check_view")) {
    return "/tools/website-checker";
  }

  if (hasPermission(user, "manual_check_view")) {
    return "/tools/manual-testing";
  }

  if (hasPermission(user, "connectors_list_view")) {
    return "/connectors";
  }

  // Fallback to dashboard
  return "/";
}
