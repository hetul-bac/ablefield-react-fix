/**
 * Permission System
 * Centralized permission management and utilities
 *
 * USAGE:
 * 1. Import permission codes: import { PERMISSION_CODES } from '../lib/permissions';
 * 2. Use in components: const { hasPermission } = usePermissions();
 * 3. Conditional render: <PermissionGate permission="dashboard_view">...</PermissionGate>
 *
 * VIEW vs EDIT:
 * - view permission: show content (read-only / display)
 * - edit permission: make actionable (buttons, forms, create/update/delete)
 *
 * PERMISSION HIERARCHY:
 * 1. Platform Super Admin (is_platform_super_admin: true) - ALL permissions
 * 2. Company Admin (is_company_admin: true) - ALL permissions (even if not in projects)
 * 3. Project Members - Only permissions from permission_codes array
 */

import { UserInfo } from "../types/api";

// =================== PERMISSION CONSTANTS ===================
// All permission codes from /api/auth/me/ permission_codes array
export const PERMISSION_CODES = {
  // Audit logs
  AUDIT_LOGS_VIEW: "audit_logs_view",
  AUDIT_LOGS_EDIT: "audit_logs_edit",

  // Billing
  BILLING_INFO_VIEW: "billing_info_view",
  BILLING_INFO_EDIT: "billing_info_edit",
  BILLING_INVOICES_VIEW: "billing_invoices_view",
  BILLING_INVOICES_EDIT: "billing_invoices_edit",
  BILLING_PAYMENT_VIEW: "billing_payment_view",
  BILLING_PAYMENT_EDIT: "billing_payment_edit",
  BILLING_SUBSCRIPTION_VIEW: "billing_subscription_view",
  BILLING_SUBSCRIPTION_EDIT: "billing_subscription_edit",

  // Compliance
  COMPLIANCE_FINANCIAL_VIEW: "compliance_financial_view",
  COMPLIANCE_FINANCIAL_EDIT: "compliance_financial_edit",
  COMPLIANCE_HEALTHCARE_VIEW: "compliance_healthcare_view",
  COMPLIANCE_HEALTHCARE_EDIT: "compliance_healthcare_edit",
  COMPLIANCE_UPDATE_VIEW: "compliance_update_view",
  COMPLIANCE_UPDATE_EDIT: "compliance_update_edit",
  COMPLIANCE_WORKFORCE_VIEW: "compliance_workforce_view",
  COMPLIANCE_WORKFORCE_EDIT: "compliance_workforce_edit",

  // Connectors
  CONNECTORS_ADD_VIEW: "connectors_add_view",
  CONNECTORS_ADD_EDIT: "connectors_add_edit",
  CONNECTORS_CONFIGURE_VIEW: "connectors_configure_view",
  CONNECTORS_CONFIGURE_EDIT: "connectors_configure_edit",
  CONNECTORS_LIST_VIEW: "connectors_list_view",
  CONNECTORS_LIST_EDIT: "connectors_list_edit",
  CONNECTORS_TEST_VIEW: "connectors_test_view",
  CONNECTORS_TEST_EDIT: "connectors_test_edit",

  // Dashboard
  DASHBOARD_VIEW: "dashboard_view",
  DASHBOARD_EDIT: "dashboard_edit",
  DASHBOARD_EXPORT_VIEW: "dashboard_export_view",
  DASHBOARD_EXPORT_EDIT: "dashboard_export_edit",

  // Docs
  DOCS_VIEW: "docs_view",
  DOCS_EDIT: "docs_edit",

  // Manual check
  MANUAL_CHECK_VIEW: "manual_check_view",
  MANUAL_CHECK_EDIT: "manual_check_edit",

  // PDF check
  PDF_CHECK_VIEW: "pdf_check_view",
  PDF_CHECK_EDIT: "pdf_check_edit",

  // Profile (own)
  PROFILE_OWN_VIEW: "profile_own_view",
  PROFILE_OWN_EDIT: "profile_own_edit",

  // Reports
  REPORTS_DOWNLOAD_VIEW: "reports_download_view",
  REPORTS_DOWNLOAD_EDIT: "reports_download_edit",
  REPORTS_GENERATE_VIEW: "reports_generate_view",
  REPORTS_GENERATE_EDIT: "reports_generate_edit",
  REPORTS_HISTORICAL_VIEW: "reports_historical_view",
  REPORTS_HISTORICAL_EDIT: "reports_historical_edit",
  REPORTS_SHARE_VIEW: "reports_share_view",
  REPORTS_SHARE_EDIT: "reports_share_edit",

  // Team & roles
  TEAM_MEMBERS_VIEW: "team_members_view",
  TEAM_MEMBERS_EDIT: "team_members_edit",
  USER_ROLES_VIEW: "user_roles_view",
  USER_ROLES_EDIT: "user_roles_edit",

  // Website check
  WEBSITE_CHECK_VIEW: "website_check_view",
  WEBSITE_CHECK_EDIT: "website_check_edit",

  // Legacy aliases for backward compatibility (same as primary permission)
  BILLING_VIEW: "billing_info_view",
  BILLING_EDIT: "billing_info_edit",
  REPORTS_VIEW: "reports_historical_view",
  REPORTS_EDIT: "reports_historical_edit",
  COMPLIANCE_VIEW: "compliance_financial_view",
  COMPLIANCE_EDIT: "compliance_financial_edit",
  CONNECTORS_VIEW: "connectors_list_view",
  CONNECTORS_EDIT: "connectors_list_edit",
  PROFILE_SETTINGS_VIEW: "profile_own_view",
  PROFILE_SETTINGS_EDIT: "profile_own_edit",
} as const;

// Type for permission codes
export type PermissionCode =
  (typeof PERMISSION_CODES)[keyof typeof PERMISSION_CODES];

/** Unique list of all permission code values (no legacy duplicates) */
export const ALL_PERMISSION_CODE_VALUES: string[] = Array.from(
  new Set(Object.values(PERMISSION_CODES))
);

// =================== FEATURE CONFIGURATION ===================
// Map features to required permissions (view = show, edit = actionable)
export interface FeatureConfig {
  key: string;
  label: string;
  path?: string;
  requiredPermissions: {
    view?: PermissionCode | string;
    edit?: PermissionCode | string;
  };
  requiresCompanyAdmin?: boolean;
  requiresPlatformAdmin?: boolean;
}

export const FEATURES: Record<string, FeatureConfig> = {
  // Dashboard
  DASHBOARD: {
    key: "dashboard",
    label: "Dashboard",
    path: "/",
    requiredPermissions: {
      view: PERMISSION_CODES.DASHBOARD_VIEW,
      edit: PERMISSION_CODES.DASHBOARD_EDIT,
    },
  },
  DASHBOARD_EXPORT: {
    key: "dashboard_export",
    label: "Dashboard Export",
    path: "/",
    requiredPermissions: {
      view: PERMISSION_CODES.DASHBOARD_EXPORT_VIEW,
      edit: PERMISSION_CODES.DASHBOARD_EXPORT_EDIT,
    },
  },

  // Audit logs
  AUDIT_LOGS: {
    key: "audit_logs",
    label: "Audit Logs",
    path: "/audit-logs",
    requiredPermissions: {
      view: PERMISSION_CODES.AUDIT_LOGS_VIEW,
      edit: PERMISSION_CODES.AUDIT_LOGS_EDIT,
    },
  },

  // Billing (granular)
  BILLING_INFO: {
    key: "billing_info",
    label: "Billing Info",
    path: "/settings/billing",
    requiredPermissions: {
      view: PERMISSION_CODES.BILLING_INFO_VIEW,
      edit: PERMISSION_CODES.BILLING_INFO_EDIT,
    },
  },
  BILLING_INVOICES: {
    key: "billing_invoices",
    label: "Billing Invoices",
    path: "/settings/billing",
    requiredPermissions: {
      view: PERMISSION_CODES.BILLING_INVOICES_VIEW,
      edit: PERMISSION_CODES.BILLING_INVOICES_EDIT,
    },
  },
  BILLING_PAYMENT: {
    key: "billing_payment",
    label: "Billing Payment",
    path: "/settings/billing",
    requiredPermissions: {
      view: PERMISSION_CODES.BILLING_PAYMENT_VIEW,
      edit: PERMISSION_CODES.BILLING_PAYMENT_EDIT,
    },
  },
  BILLING_SUBSCRIPTION: {
    key: "billing_subscription",
    label: "Billing Subscription",
    path: "/settings/billing",
    requiredPermissions: {
      view: PERMISSION_CODES.BILLING_SUBSCRIPTION_VIEW,
      edit: PERMISSION_CODES.BILLING_SUBSCRIPTION_EDIT,
    },
  },
  BILLING: {
    key: "billing",
    label: "Billing",
    path: "/settings/billing",
    requiredPermissions: {
      view: PERMISSION_CODES.BILLING_INFO_VIEW,
      edit: PERMISSION_CODES.BILLING_INFO_EDIT,
    },
  },

  // Compliance (granular)
  COMPLIANCE_FINANCIAL: {
    key: "compliance_financial",
    label: "Compliance Financial",
    path: "/compliance/financials",
    requiredPermissions: {
      view: PERMISSION_CODES.COMPLIANCE_FINANCIAL_VIEW,
      edit: PERMISSION_CODES.COMPLIANCE_FINANCIAL_EDIT,
    },
  },
  COMPLIANCE_HEALTHCARE: {
    key: "compliance_healthcare",
    label: "Compliance Healthcare",
    path: "/compliance/healthcare",
    requiredPermissions: {
      view: PERMISSION_CODES.COMPLIANCE_HEALTHCARE_VIEW,
      edit: PERMISSION_CODES.COMPLIANCE_HEALTHCARE_EDIT,
    },
  },
  COMPLIANCE_UPDATE: {
    key: "compliance_update",
    label: "Compliance Update",
    requiredPermissions: {
      view: PERMISSION_CODES.COMPLIANCE_UPDATE_VIEW,
      edit: PERMISSION_CODES.COMPLIANCE_UPDATE_EDIT,
    },
  },
  COMPLIANCE_WORKFORCE: {
    key: "compliance_workforce",
    label: "Compliance Workforce",
    path: "/compliance/workforce",
    requiredPermissions: {
      view: PERMISSION_CODES.COMPLIANCE_WORKFORCE_VIEW,
      edit: PERMISSION_CODES.COMPLIANCE_WORKFORCE_EDIT,
    },
  },
  COMPLIANCE: {
    key: "compliance",
    label: "Compliance",
    path: "/compliance",
    requiredPermissions: {
      view: PERMISSION_CODES.COMPLIANCE_FINANCIAL_VIEW,
      edit: PERMISSION_CODES.COMPLIANCE_FINANCIAL_EDIT,
    },
  },

  // Connectors (granular)
  CONNECTORS_LIST: {
    key: "connectors_list",
    label: "Connectors List",
    path: "/connectors",
    requiredPermissions: {
      view: PERMISSION_CODES.CONNECTORS_LIST_VIEW,
      edit: PERMISSION_CODES.CONNECTORS_LIST_EDIT,
    },
  },
  CONNECTORS_ADD: {
    key: "connectors_add",
    label: "Connectors Add",
    path: "/connectors",
    requiredPermissions: {
      view: PERMISSION_CODES.CONNECTORS_ADD_VIEW,
      edit: PERMISSION_CODES.CONNECTORS_ADD_EDIT,
    },
  },
  CONNECTORS_CONFIGURE: {
    key: "connectors_configure",
    label: "Connectors Configure",
    path: "/connectors",
    requiredPermissions: {
      view: PERMISSION_CODES.CONNECTORS_CONFIGURE_VIEW,
      edit: PERMISSION_CODES.CONNECTORS_CONFIGURE_EDIT,
    },
  },
  CONNECTORS_TEST: {
    key: "connectors_test",
    label: "Connectors Test",
    path: "/connectors",
    requiredPermissions: {
      view: PERMISSION_CODES.CONNECTORS_TEST_VIEW,
      edit: PERMISSION_CODES.CONNECTORS_TEST_EDIT,
    },
  },
  CONNECTORS: {
    key: "connectors",
    label: "Connectors",
    path: "/connectors",
    requiredPermissions: {
      view: PERMISSION_CODES.CONNECTORS_LIST_VIEW,
      edit: PERMISSION_CODES.CONNECTORS_LIST_EDIT,
    },
  },

  // Docs
  DOCS: {
    key: "docs",
    label: "Documentation",
    path: "/docs",
    requiredPermissions: {
      view: PERMISSION_CODES.DOCS_VIEW,
      edit: PERMISSION_CODES.DOCS_EDIT,
    },
  },

  // Tools
  WEBSITE_CHECK: {
    key: "website_check",
    label: "Website Check",
    path: "/tools/website-checker",
    requiredPermissions: {
      view: PERMISSION_CODES.WEBSITE_CHECK_VIEW,
      edit: PERMISSION_CODES.WEBSITE_CHECK_EDIT,
    },
  },
  MANUAL_CHECK: {
    key: "manual_check",
    label: "Manual Check",
    path: "/tools/manual-testing",
    requiredPermissions: {
      view: PERMISSION_CODES.MANUAL_CHECK_VIEW,
      edit: PERMISSION_CODES.MANUAL_CHECK_EDIT,
    },
  },
  PDF_CHECK: {
    key: "pdf_check",
    label: "PDF Check",
    path: "/tools/pdf-checker",
    requiredPermissions: {
      view: PERMISSION_CODES.PDF_CHECK_VIEW,
      edit: PERMISSION_CODES.PDF_CHECK_EDIT,
    },
  },

  // Profile
  PROFILE_OWN: {
    key: "profile_own",
    label: "Own Profile",
    path: "/settings/profile",
    requiredPermissions: {
      view: PERMISSION_CODES.PROFILE_OWN_VIEW,
      edit: PERMISSION_CODES.PROFILE_OWN_EDIT,
    },
  },
  PROFILE_SETTINGS: {
    key: "profile_settings",
    label: "Profile Settings",
    path: "/settings/profile",
    requiredPermissions: {
      view: PERMISSION_CODES.PROFILE_OWN_VIEW,
      edit: PERMISSION_CODES.PROFILE_OWN_EDIT,
    },
  },

  // Reports (granular)
  REPORTS_HISTORICAL: {
    key: "reports_historical",
    label: "Historical Reports",
    path: "/reports",
    requiredPermissions: {
      view: PERMISSION_CODES.REPORTS_HISTORICAL_VIEW,
      edit: PERMISSION_CODES.REPORTS_HISTORICAL_EDIT,
    },
  },
  REPORTS_GENERATE: {
    key: "reports_generate",
    label: "Generate Reports",
    path: "/reports",
    requiredPermissions: {
      view: PERMISSION_CODES.REPORTS_GENERATE_VIEW,
      edit: PERMISSION_CODES.REPORTS_GENERATE_EDIT,
    },
  },
  REPORTS_DOWNLOAD: {
    key: "reports_download",
    label: "Download Reports",
    path: "/reports",
    requiredPermissions: {
      view: PERMISSION_CODES.REPORTS_DOWNLOAD_VIEW,
      edit: PERMISSION_CODES.REPORTS_DOWNLOAD_EDIT,
    },
  },
  REPORTS_SHARE: {
    key: "reports_share",
    label: "Share Reports",
    path: "/reports",
    requiredPermissions: {
      view: PERMISSION_CODES.REPORTS_SHARE_VIEW,
      edit: PERMISSION_CODES.REPORTS_SHARE_EDIT,
    },
  },
  REPORTS: {
    key: "reports",
    label: "Reports",
    path: "/reports",
    requiredPermissions: {
      view: PERMISSION_CODES.REPORTS_HISTORICAL_VIEW,
      edit: PERMISSION_CODES.REPORTS_HISTORICAL_EDIT,
    },
  },

  // Team & roles
  TEAM_MEMBERS: {
    key: "team_members",
    label: "Team Members",
    path: "/user-management",
    requiredPermissions: {
      view: PERMISSION_CODES.TEAM_MEMBERS_VIEW,
      edit: PERMISSION_CODES.TEAM_MEMBERS_EDIT,
    },
  },
  USER_ROLES: {
    key: "user_roles",
    label: "User Roles",
    path: "/role-access",
    requiredPermissions: {
      view: PERMISSION_CODES.USER_ROLES_VIEW,
      edit: PERMISSION_CODES.USER_ROLES_EDIT,
    },
  },

  WORKSPACE_SETTINGS: {
    key: "workspace_settings",
    label: "Workspace Settings",
    path: "/workspace-settings",
    requiredPermissions: {},
    requiresCompanyAdmin: true,
  },
};

/** All billing view permission codes (any = show billing nav/section) */
export const BILLING_VIEW_PERMISSIONS = [
  PERMISSION_CODES.BILLING_INFO_VIEW,
  PERMISSION_CODES.BILLING_INVOICES_VIEW,
  PERMISSION_CODES.BILLING_PAYMENT_VIEW,
  PERMISSION_CODES.BILLING_SUBSCRIPTION_VIEW,
] as const;

/** All billing edit permission codes (any = can change billing) */
export const BILLING_EDIT_PERMISSIONS = [
  PERMISSION_CODES.BILLING_INFO_EDIT,
  PERMISSION_CODES.BILLING_INVOICES_EDIT,
  PERMISSION_CODES.BILLING_PAYMENT_EDIT,
  PERMISSION_CODES.BILLING_SUBSCRIPTION_EDIT,
] as const;

/** All compliance view permission codes */
export const COMPLIANCE_VIEW_PERMISSIONS = [
  PERMISSION_CODES.COMPLIANCE_FINANCIAL_VIEW,
  PERMISSION_CODES.COMPLIANCE_HEALTHCARE_VIEW,
  PERMISSION_CODES.COMPLIANCE_UPDATE_VIEW,
  PERMISSION_CODES.COMPLIANCE_WORKFORCE_VIEW,
] as const;

/** All connectors view permission codes */
export const CONNECTORS_VIEW_PERMISSIONS = [
  PERMISSION_CODES.CONNECTORS_LIST_VIEW,
  PERMISSION_CODES.CONNECTORS_ADD_VIEW,
  PERMISSION_CODES.CONNECTORS_CONFIGURE_VIEW,
  PERMISSION_CODES.CONNECTORS_TEST_VIEW,
] as const;

/** All reports view permission codes */
export const REPORTS_VIEW_PERMISSIONS = [
  PERMISSION_CODES.REPORTS_HISTORICAL_VIEW,
  PERMISSION_CODES.REPORTS_GENERATE_VIEW,
  PERMISSION_CODES.REPORTS_DOWNLOAD_VIEW,
  PERMISSION_CODES.REPORTS_SHARE_VIEW,
] as const;

/** All billing-related permission codes (view + edit) */
export const BILLING_ALL_PERMISSIONS: string[] = [
  ...BILLING_VIEW_PERMISSIONS,
  ...BILLING_EDIT_PERMISSIONS,
];

// =================== PERMISSION MANIFEST ===================
// Flat list of each permission with feature and action (view = show, edit = actionable)
export interface PermissionManifestItem {
  code: string;
  label: string;
  action: "view" | "edit";
  feature: string;
}

export const PERMISSION_MANIFEST: PermissionManifestItem[] = [
  { code: PERMISSION_CODES.AUDIT_LOGS_VIEW, label: "View audit logs", action: "view", feature: "Audit logs" },
  { code: PERMISSION_CODES.AUDIT_LOGS_EDIT, label: "Edit audit logs", action: "edit", feature: "Audit logs" },
  { code: PERMISSION_CODES.BILLING_INFO_VIEW, label: "View billing info", action: "view", feature: "Billing info" },
  { code: PERMISSION_CODES.BILLING_INFO_EDIT, label: "Edit billing info", action: "edit", feature: "Billing info" },
  { code: PERMISSION_CODES.BILLING_INVOICES_VIEW, label: "View invoices", action: "view", feature: "Billing invoices" },
  { code: PERMISSION_CODES.BILLING_INVOICES_EDIT, label: "Edit invoices", action: "edit", feature: "Billing invoices" },
  { code: PERMISSION_CODES.BILLING_PAYMENT_VIEW, label: "View payment", action: "view", feature: "Billing payment" },
  { code: PERMISSION_CODES.BILLING_PAYMENT_EDIT, label: "Edit payment", action: "edit", feature: "Billing payment" },
  { code: PERMISSION_CODES.BILLING_SUBSCRIPTION_VIEW, label: "View subscription", action: "view", feature: "Billing subscription" },
  { code: PERMISSION_CODES.BILLING_SUBSCRIPTION_EDIT, label: "Edit subscription", action: "edit", feature: "Billing subscription" },
  { code: PERMISSION_CODES.COMPLIANCE_FINANCIAL_VIEW, label: "View financial compliance", action: "view", feature: "Compliance financial" },
  { code: PERMISSION_CODES.COMPLIANCE_FINANCIAL_EDIT, label: "Edit financial compliance", action: "edit", feature: "Compliance financial" },
  { code: PERMISSION_CODES.COMPLIANCE_HEALTHCARE_VIEW, label: "View healthcare compliance", action: "view", feature: "Compliance healthcare" },
  { code: PERMISSION_CODES.COMPLIANCE_HEALTHCARE_EDIT, label: "Edit healthcare compliance", action: "edit", feature: "Compliance healthcare" },
  { code: PERMISSION_CODES.COMPLIANCE_UPDATE_VIEW, label: "View compliance updates", action: "view", feature: "Compliance update" },
  { code: PERMISSION_CODES.COMPLIANCE_UPDATE_EDIT, label: "Edit compliance updates", action: "edit", feature: "Compliance update" },
  { code: PERMISSION_CODES.COMPLIANCE_WORKFORCE_VIEW, label: "View workforce compliance", action: "view", feature: "Compliance workforce" },
  { code: PERMISSION_CODES.COMPLIANCE_WORKFORCE_EDIT, label: "Edit workforce compliance", action: "edit", feature: "Compliance workforce" },
  { code: PERMISSION_CODES.CONNECTORS_ADD_VIEW, label: "View add connectors", action: "view", feature: "Connectors add" },
  { code: PERMISSION_CODES.CONNECTORS_ADD_EDIT, label: "Add connectors", action: "edit", feature: "Connectors add" },
  { code: PERMISSION_CODES.CONNECTORS_CONFIGURE_VIEW, label: "View connector config", action: "view", feature: "Connectors configure" },
  { code: PERMISSION_CODES.CONNECTORS_CONFIGURE_EDIT, label: "Configure connectors", action: "edit", feature: "Connectors configure" },
  { code: PERMISSION_CODES.CONNECTORS_LIST_VIEW, label: "View connectors list", action: "view", feature: "Connectors list" },
  { code: PERMISSION_CODES.CONNECTORS_LIST_EDIT, label: "Edit connectors list", action: "edit", feature: "Connectors list" },
  { code: PERMISSION_CODES.CONNECTORS_TEST_VIEW, label: "View connector test", action: "view", feature: "Connectors test" },
  { code: PERMISSION_CODES.CONNECTORS_TEST_EDIT, label: "Test connectors", action: "edit", feature: "Connectors test" },
  { code: PERMISSION_CODES.DASHBOARD_VIEW, label: "View dashboard", action: "view", feature: "Dashboard" },
  { code: PERMISSION_CODES.DASHBOARD_EDIT, label: "Edit dashboard", action: "edit", feature: "Dashboard" },
  { code: PERMISSION_CODES.DASHBOARD_EXPORT_VIEW, label: "View dashboard export", action: "view", feature: "Dashboard export" },
  { code: PERMISSION_CODES.DASHBOARD_EXPORT_EDIT, label: "Export dashboard", action: "edit", feature: "Dashboard export" },
  { code: PERMISSION_CODES.DOCS_VIEW, label: "View docs", action: "view", feature: "Docs" },
  { code: PERMISSION_CODES.DOCS_EDIT, label: "Edit docs", action: "edit", feature: "Docs" },
  { code: PERMISSION_CODES.MANUAL_CHECK_VIEW, label: "View manual check", action: "view", feature: "Manual check" },
  { code: PERMISSION_CODES.MANUAL_CHECK_EDIT, label: "Run manual check", action: "edit", feature: "Manual check" },
  { code: PERMISSION_CODES.PDF_CHECK_VIEW, label: "View PDF check", action: "view", feature: "PDF check" },
  { code: PERMISSION_CODES.PDF_CHECK_EDIT, label: "Run PDF check", action: "edit", feature: "PDF check" },
  { code: PERMISSION_CODES.PROFILE_OWN_VIEW, label: "View own profile", action: "view", feature: "Profile" },
  { code: PERMISSION_CODES.PROFILE_OWN_EDIT, label: "Edit own profile", action: "edit", feature: "Profile" },
  { code: PERMISSION_CODES.REPORTS_DOWNLOAD_VIEW, label: "View report download", action: "view", feature: "Reports download" },
  { code: PERMISSION_CODES.REPORTS_DOWNLOAD_EDIT, label: "Download reports", action: "edit", feature: "Reports download" },
  { code: PERMISSION_CODES.REPORTS_GENERATE_VIEW, label: "View report generate", action: "view", feature: "Reports generate" },
  { code: PERMISSION_CODES.REPORTS_GENERATE_EDIT, label: "Generate reports", action: "edit", feature: "Reports generate" },
  { code: PERMISSION_CODES.REPORTS_HISTORICAL_VIEW, label: "View historical reports", action: "view", feature: "Reports historical" },
  { code: PERMISSION_CODES.REPORTS_HISTORICAL_EDIT, label: "Edit historical reports", action: "edit", feature: "Reports historical" },
  { code: PERMISSION_CODES.REPORTS_SHARE_VIEW, label: "View report share", action: "view", feature: "Reports share" },
  { code: PERMISSION_CODES.REPORTS_SHARE_EDIT, label: "Share reports", action: "edit", feature: "Reports share" },
  { code: PERMISSION_CODES.TEAM_MEMBERS_VIEW, label: "View team members", action: "view", feature: "Team members" },
  { code: PERMISSION_CODES.TEAM_MEMBERS_EDIT, label: "Manage team members", action: "edit", feature: "Team members" },
  { code: PERMISSION_CODES.USER_ROLES_VIEW, label: "View user roles", action: "view", feature: "User roles" },
  { code: PERMISSION_CODES.USER_ROLES_EDIT, label: "Assign user roles", action: "edit", feature: "User roles" },
  { code: PERMISSION_CODES.WEBSITE_CHECK_VIEW, label: "View website check", action: "view", feature: "Website check" },
  { code: PERMISSION_CODES.WEBSITE_CHECK_EDIT, label: "Run website check", action: "edit", feature: "Website check" },
];

// =================== PERMISSION UTILITY FUNCTIONS ===================

/**
 * Get all unique permission codes from user's project memberships
 */
export const getUserPermissionCodes = (
  user: UserInfo | undefined
): string[] => {
  if (!user) return [];

  if (user.is_platform_super_admin) {
    return ALL_PERMISSION_CODE_VALUES;
  }

  const companyMembership = user.company_memberships[0];
  if (companyMembership?.is_company_admin) {
    return ALL_PERMISSION_CODE_VALUES;
  }

  const allPermissions = new Set<string>();
  user.project_memberships.forEach((membership) => {
    membership.permission_codes.forEach((code) => allPermissions.add(code));
  });
  return Array.from(allPermissions);
};

/**
 * Check if user has a specific permission code
 */
export const hasPermission = (
  user: UserInfo | undefined,
  permissionCode: string,
  projectId?: string
): boolean => {
  if (!user) return false;
  if (user.is_platform_super_admin) return true;

  const companyMembership = user.company_memberships[0];
  if (companyMembership?.is_company_admin) return true;

  if (projectId) {
    const membership = user.project_memberships.find(
      (pm) => pm.project_id === projectId
    );
    return membership?.permission_codes.includes(permissionCode) || false;
  }

  return user.project_memberships.some((pm) =>
    pm.permission_codes.includes(permissionCode)
  );
};

/**
 * Check if user has multiple permissions (AND logic)
 */
export const hasAllPermissions = (
  user: UserInfo | undefined,
  permissionCodes: string[],
  projectId?: string
): boolean => {
  if (!user) return false;
  if (user.is_platform_super_admin) return true;
  const companyMembership = user.company_memberships[0];
  if (companyMembership?.is_company_admin) return true;
  return permissionCodes.every((code) => hasPermission(user, code, projectId));
};

/**
 * Check if user has any of the permissions (OR logic)
 */
export const hasAnyPermission = (
  user: UserInfo | undefined,
  permissionCodes: string[],
  projectId?: string
): boolean => {
  if (!user) return false;
  if (user.is_platform_super_admin) return true;
  const companyMembership = user.company_memberships[0];
  if (companyMembership?.is_company_admin) return true;
  return permissionCodes.some((code) => hasPermission(user, code, projectId));
};

/**
 * Check if user can access a feature
 * view = show content; edit = make actionable
 */
export const canAccessFeature = (
  user: UserInfo | undefined,
  featureKey: string,
  action: "view" | "edit" = "view"
): boolean => {
  if (!user) return false;

  const feature = FEATURES[featureKey];
  if (!feature) return false;
  if (user.is_platform_super_admin) return true;
  if (feature.requiresCompanyAdmin) {
    const companyMembership = user.company_memberships[0];
    return companyMembership?.is_company_admin || false;
  }
  if (feature.requiresPlatformAdmin) return user.is_platform_super_admin;

  const requiredPermission = feature.requiredPermissions[action];
  if (!requiredPermission) return true;
  return hasPermission(user, requiredPermission);
};

/**
 * Get all accessible features for a user
 */
export const getAccessibleFeatures = (
  user: UserInfo | undefined
): FeatureConfig[] => {
  if (!user) return [];
  return Object.entries(FEATURES).filter(([key]) =>
    canAccessFeature(user, key, "view")
  ).map(([, feature]) => feature);
};

/**
 * Get user's primary role name (from first project membership)
 */
export const getUserPrimaryRole = (
  user: UserInfo | undefined
): string | null => {
  if (!user) return null;
  if (user.is_platform_super_admin) return "Platform Super Admin";
  const companyMembership = user.company_memberships[0];
  if (companyMembership?.is_company_admin) return "Company Admin";
  if (user.project_memberships && Array.isArray(user.project_memberships)) {
    const firstProjectMembership = user.project_memberships[0];
    if (firstProjectMembership?.role?.name)
      return firstProjectMembership.role.name;
    return null;
  }
  return "Member";
};

/**
 * Get all roles for a user (from all project memberships)
 */
export const getUserRoles = (
  user: UserInfo | undefined
): Array<{
  roleName: string;
  projectName: string;
  projectId: string;
}> => {
  if (!user) return [];
  return user.project_memberships.map((pm) => ({
    roleName: pm.role.name,
    projectName: pm.project_name,
    projectId: pm.project_id,
  }));
};

export const isCompanyAdmin = (user: UserInfo | undefined): boolean => {
  if (!user) return false;
  const companyMembership = user.company_memberships[0];
  return companyMembership?.is_company_admin || false;
};

export const isPlatformSuperAdmin = (user: UserInfo | undefined): boolean => {
  return user?.is_platform_super_admin ?? false;
};

/**
 * Get permissions for a specific project
 */
export const getProjectPermissions = (
  user: UserInfo | undefined,
  projectId: string
): string[] => {
  if (!user) return [];
  if (user.is_platform_super_admin) return ALL_PERMISSION_CODE_VALUES;
  const companyMembership = user.company_memberships[0];
  if (companyMembership?.is_company_admin) {
    return ALL_PERMISSION_CODE_VALUES;
  }
  const membership = user.project_memberships.find(
    (pm) => pm.project_id === projectId
  );
  return membership?.permission_codes || [];
};

/**
 * Filter items based on user permissions
 */
export const filterByPermission = <T extends { requiredPermission?: string }>(
  items: T[],
  user: UserInfo | undefined
): T[] => {
  if (!user) return [];
  return items.filter((item) => {
    if (!item.requiredPermission) return true;
    return hasPermission(user, item.requiredPermission);
  });
};
