/**
 * usePermissions Hook
 * Convenient hook for checking permissions in components
 */

import { useUser } from "../lib/user-context";
import { PERMISSION_CODES, FEATURES } from "../lib/permissions";

export const usePermissions = () => {
  const {
    hasPermission,
    hasAllPermissions,
    hasAnyPermission,
    canAccessFeature,
    allPermissions,
    isPlatformSuperAdmin,
    isCompanyAdmin,
    primaryRole,
    allRoles,
    getProjectPermissions,
  } = useUser();

  return {
    // Permission Check Functions
    hasPermission,
    hasAllPermissions,
    hasAnyPermission,
    canAccessFeature,

    // Permission Data
    allPermissions,
    permissionCodes: PERMISSION_CODES,
    features: FEATURES,

    // Role Checks
    isPlatformSuperAdmin: isPlatformSuperAdmin(),
    isCompanyAdmin: isCompanyAdmin(),
    primaryRole,
    allRoles,

    // Utility
    getProjectPermissions,
  };
};

/**
 * Hook for checking if user can view/edit a specific feature
 * Returns boolean flags for view and edit access
 */
export const useFeatureAccess = (featureKey: string) => {
  const { canAccessFeature } = useUser();

  return {
    canView: canAccessFeature(featureKey, "view"),
    canEdit: canAccessFeature(featureKey, "edit"),
    hasAccess: canAccessFeature(featureKey, "view"),
  };
};

/**
 * Hook for checking multiple permissions at once
 * Useful for components that need to check several permissions
 */
export const useMultiplePermissions = (permissionCodes: string[]) => {
  const { hasPermission, hasAllPermissions, hasAnyPermission } = useUser();

  const permissions = permissionCodes.reduce((acc, code) => {
    acc[code] = hasPermission(code);
    return acc;
  }, {} as Record<string, boolean>);

  return {
    permissions,
    hasAll: hasAllPermissions(permissionCodes),
    hasAny: hasAnyPermission(permissionCodes),
  };
};
