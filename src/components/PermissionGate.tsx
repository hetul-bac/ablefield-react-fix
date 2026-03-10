/**
 * PermissionGate Component
 * Conditionally renders children based on user permissions
 */

import React from "react";
import { useUser } from "../lib/user-context";

interface PermissionGateProps {
  children: React.ReactNode;
  /** Single permission code required */
  permission?: string;
  /** Multiple permissions (all required) */
  allPermissions?: string[];
  /** Multiple permissions (any required) */
  anyPermissions?: string[];
  /** Feature key from FEATURES config */
  feature?: string;
  /** Action type for feature access */
  action?: "view" | "edit";
  /** Require company admin role */
  requiresCompanyAdmin?: boolean;
  /** Require platform super admin role */
  requiresPlatformAdmin?: boolean;
  /** Specific project ID to check permissions against */
  projectId?: string;
  /** Fallback component to render when permission is denied */
  fallback?: React.ReactNode;
  /** Invert the permission check */
  not?: boolean;
}

/**
 * PermissionGate - Conditionally render content based on permissions
 * 
 * @example
 * // Check single permission
 * <PermissionGate permission="dashboard_view">
 *   <DashboardContent />
 * </PermissionGate>
 * 
 * @example
 * // Check feature access
 * <PermissionGate feature="CONNECTORS" action="edit">
 *   <EditConnectorButton />
 * </PermissionGate>
 * 
 * @example
 * // Require company admin
 * <PermissionGate requiresCompanyAdmin>
 *   <AdminPanel />
 * </PermissionGate>
 * 
 * @example
 * // Check any of multiple permissions
 * <PermissionGate anyPermissions={["dashboard_view", "dashboard_edit"]}>
 *   <Dashboard />
 * </PermissionGate>
 */
export const PermissionGate: React.FC<PermissionGateProps> = ({
  children,
  permission,
  allPermissions,
  anyPermissions,
  feature,
  action = "view",
  requiresCompanyAdmin,
  requiresPlatformAdmin,
  projectId,
  fallback = null,
  not = false,
}) => {
  const {
    hasPermission,
    hasAllPermissions: checkAllPermissions,
    hasAnyPermission: checkAnyPermissions,
    canAccessFeature,
    isPlatformSuperAdmin,
    isCompanyAdmin,
    isLoading: isUserLoading,
  } = useUser();

  // While user/permissions are loading, show loading state instead of redirecting,
  // so the app preserves the current URL (e.g. /billing) on refresh.
  if (isUserLoading) {
    return (
      <div className="flex min-h-[200px] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-blue border-t-transparent" />
      </div>
    );
  }

  let hasAccess = false;

  // Check platform admin requirement
  if (requiresPlatformAdmin) {
    hasAccess = isPlatformSuperAdmin();
  }
  // Check company admin requirement
  else if (requiresCompanyAdmin) {
    hasAccess = isCompanyAdmin();
  }
  // Check feature access
  else if (feature) {
    hasAccess = canAccessFeature(feature, action);
  }
  // Check all permissions
  else if (allPermissions && allPermissions.length > 0) {
    hasAccess = checkAllPermissions(allPermissions, projectId);
  }
  // Check any permissions
  else if (anyPermissions && anyPermissions.length > 0) {
    hasAccess = checkAnyPermissions(anyPermissions, projectId);
  }
  // Check single permission
  else if (permission) {
    hasAccess = hasPermission(permission, projectId);
  }
  // If no permission specified, allow access
  else {
    hasAccess = true;
  }

  // Invert logic if 'not' is true
  if (not) {
    hasAccess = !hasAccess;
  }

  return <>{hasAccess ? children : fallback}</>;
};

/**
 * PermissionGuard - Higher-order component version of PermissionGate
 * Wraps a component and only renders if permissions match
 */
export function withPermission<P extends object>(
  Component: React.ComponentType<P>,
  permissionConfig: Omit<PermissionGateProps, "children" | "fallback">
) {
  return (props: P) => (
    <PermissionGate {...permissionConfig}>
      <Component {...props} />
    </PermissionGate>
  );
}

/**
 * Hook version for conditional logic in components
 */
export const usePermissionCheck = (
  config: Omit<PermissionGateProps, "children" | "fallback">
) => {
  const {
    hasPermission,
    hasAllPermissions: checkAllPermissions,
    hasAnyPermission: checkAnyPermissions,
    canAccessFeature,
    isPlatformSuperAdmin,
    isCompanyAdmin,
  } = useUser();

  const {
    permission,
    allPermissions,
    anyPermissions,
    feature,
    action = "view",
    requiresCompanyAdmin,
    requiresPlatformAdmin,
    projectId,
    not = false,
  } = config;

  let hasAccess = false;

  if (requiresPlatformAdmin) {
    hasAccess = isPlatformSuperAdmin();
  } else if (requiresCompanyAdmin) {
    hasAccess = isCompanyAdmin();
  } else if (feature) {
    hasAccess = canAccessFeature(feature, action);
  } else if (allPermissions && allPermissions.length > 0) {
    hasAccess = checkAllPermissions(allPermissions, projectId);
  } else if (anyPermissions && anyPermissions.length > 0) {
    hasAccess = checkAnyPermissions(anyPermissions, projectId);
  } else if (permission) {
    hasAccess = hasPermission(permission, projectId);
  } else {
    hasAccess = true;
  }

  if (not) {
    hasAccess = !hasAccess;
  }

  return hasAccess;
};
