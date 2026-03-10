/**
 * User Context Provider
 * Provides user information and company/project data throughout the app
 */

import React, { createContext, useContext, ReactNode } from "react";
import { useCurrentUser } from "../hooks/useAuth";
import { UserInfo, CompanyMembership, ProjectMembership } from "../types/api";
import {
  hasPermission as checkPermission,
  hasAllPermissions as checkAllPermissions,
  hasAnyPermission as checkAnyPermission,
  canAccessFeature as checkFeatureAccess,
  getUserPermissionCodes,
  getUserPrimaryRole,
  getUserRoles,
  isCompanyAdmin as checkIsCompanyAdmin,
  isPlatformSuperAdmin as checkIsPlatformSuperAdmin,
  getProjectPermissions,
} from "./permissions";

interface UserContextType {
  user: UserInfo | undefined;
  isLoading: boolean;
  error: Error | null;
  // User Info Helper Methods
  userId: string | null;
  userEmail: string | null;
  userName: string | null;
  organizationId: string | null;
  organizationName: string | null;
  // Company & Project Data
  getCompany: () => CompanyMembership | undefined;
  getProjects: () => ProjectMembership[];
  // Role Checks
  isPlatformSuperAdmin: () => boolean;
  isCompanyAdmin: () => boolean;
  primaryRole: string | null;
  allRoles: Array<{ roleName: string; projectName: string; projectId: string }>;
  // Permission Checks
  hasPermission: (permissionCode: string, projectId?: string) => boolean;
  hasAllPermissions: (permissionCodes: string[], projectId?: string) => boolean;
  hasAnyPermission: (permissionCodes: string[], projectId?: string) => boolean;
  canAccessFeature: (featureKey: string, action?: "view" | "edit") => boolean;
  // Permission Data
  allPermissions: string[];
  getProjectPermissions: (projectId: string) => string[];
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const { data: user, isLoading, error } = useCurrentUser();

  // =================== USER INFO ===================
  const userId = user?.id || null;
  const userEmail = user?.email || null;
  const userName = user?.full_name || null;
  const organizationId = user?.company_memberships[0]?.id || null;
  const organizationName = user?.company_memberships[0]?.company_name || null;

  // =================== COMPANY & PROJECT DATA ===================
  // Get user's company (user belongs to only ONE company)
  const getCompany = (): CompanyMembership | undefined => {
    return user?.company_memberships[0];
  };

  // Get user's projects
  const getProjects = (): ProjectMembership[] => {
    return user?.project_memberships || [];
  };

  // =================== ROLE CHECKS ===================
  const isPlatformSuperAdmin = (): boolean => {
    return checkIsPlatformSuperAdmin(user);
  };

  const isCompanyAdmin = (): boolean => {
    return checkIsCompanyAdmin(user);
  };

  const primaryRole = getUserPrimaryRole(user);
  const allRoles = getUserRoles(user);

  // =================== PERMISSION CHECKS ===================
  const hasPermission = (
    permissionCode: string,
    projectId?: string
  ): boolean => {
    return checkPermission(user, permissionCode, projectId);
  };

  const hasAllPermissions = (
    permissionCodes: string[],
    projectId?: string
  ): boolean => {
    return checkAllPermissions(user, permissionCodes, projectId);
  };

  const hasAnyPermission = (
    permissionCodes: string[],
    projectId?: string
  ): boolean => {
    return checkAnyPermission(user, permissionCodes, projectId);
  };

  const canAccessFeature = (
    featureKey: string,
    action: "view" | "edit" = "view"
  ): boolean => {
    return checkFeatureAccess(user, featureKey, action);
  };

  // =================== PERMISSION DATA ===================
  const allPermissions = getUserPermissionCodes(user);

  const getProjectPermissionsWrapper = (projectId: string): string[] => {
    return getProjectPermissions(user, projectId);
  };

  const value: UserContextType = {
    user,
    isLoading,
    error: error || null,
    // User Info
    userId,
    userEmail,
    userName,
    organizationId,
    organizationName,
    // Company & Project Data
    getCompany,
    getProjects,
    // Role Checks
    isPlatformSuperAdmin,
    isCompanyAdmin,
    primaryRole,
    allRoles,
    // Permission Checks
    hasPermission,
    hasAllPermissions,
    hasAnyPermission,
    canAccessFeature,
    // Permission Data
    allPermissions,
    getProjectPermissions: getProjectPermissionsWrapper,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

/**
 * Hook to use user context
 */
export const useUser = (): UserContextType => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
};
