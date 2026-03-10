// Role-based permission matrix
export type UserRole = "orgAdmin" | "billingAdmin" | "teamLead" | "teamMember" | "compliance" | "auditor" | "dev";
export type AccessLevel = "full" | "view" | "limited" | "approval" | "no";

interface RoutePermission {
  path: string;
  access: Record<UserRole, AccessLevel>;
}

// Define route permissions based on our permission matrix
export const routePermissions: RoutePermission[] = [
  // Dashboard Routes
  { path: "/", access: { orgAdmin: "full", billingAdmin: "view", teamLead: "full", teamMember: "view", compliance: "full", auditor: "view", dev: "view" } },
  { path: "/dashboard/operational", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "full", teamMember: "view", compliance: "full", auditor: "view", dev: "full" } },
  
  // Compliance Routes (auditor: view only – can view and generate policy, no create/delete/edit)
  { path: "/compliance/financials", access: { orgAdmin: "full", billingAdmin: "view", teamLead: "full", teamMember: "view", compliance: "full", auditor: "view", dev: "no" } },
  { path: "/compliance/healthcare", access: { orgAdmin: "full", billingAdmin: "view", teamLead: "full", teamMember: "view", compliance: "full", auditor: "view", dev: "no" } },
  { path: "/compliance/workforce", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "full", teamMember: "view", compliance: "full", auditor: "view", dev: "no" } },
  { path: "/accessibility/ci-cd", access: { orgAdmin: "full", billingAdmin: "view", teamLead: "full", teamMember: "view", compliance: "full", auditor: "view", dev: "no" } },
  { path: "/compliance/validation", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "full", teamMember: "view", compliance: "full", auditor: "view", dev: "no" } },
  
  // Landing Pages
  { path: "/accessibility", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "full", teamMember: "full", compliance: "full", auditor: "view", dev: "full" } },
  { path: "/compliance", access: { orgAdmin: "full", billingAdmin: "view", teamLead: "full", teamMember: "view", compliance: "full", auditor: "view", dev: "no" } },
  
  // Tool Routes
  { path: "/tools/website-checker", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "full", teamMember: "full", compliance: "full", auditor: "view", dev: "full" } },
  { path: "/tools/manual-testing", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "full", teamMember: "full", compliance: "full", auditor: "no", dev: "full" } },
  { path: "/tools/pdf-checker", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "full", teamMember: "full", compliance: "full", auditor: "view", dev: "full" } },
  { path: "/tools/accessibility-audit", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "full", teamMember: "full", compliance: "full", auditor: "view", dev: "full" } },
  
  // Reports (auditor: view only – no create/delete)
  { path: "/reports", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "full", teamMember: "view", compliance: "full", auditor: "view", dev: "no" } },
  { path: "/scan-results", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "full", teamMember: "view", compliance: "full", auditor: "view", dev: "view" } },
  
  // Connectors
  { path: "/connectors", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "view", teamMember: "no", compliance: "view", auditor: "no", dev: "full" } },
  
  // Billing
  { path: "/settings/billing", access: { orgAdmin: "full", billingAdmin: "full", teamLead: "no", teamMember: "no", compliance: "no", auditor: "no", dev: "no" } },
  
  // Admin Pages
  { path: "/user-management", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "no", teamMember: "no", compliance: "no", auditor: "no", dev: "no" } },
  { path: "/permissions", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "view", teamMember: "no", compliance: "view", auditor: "view", dev: "view" } },
  { path: "/sitemap", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "view", teamMember: "no", compliance: "view", auditor: "view", dev: "view" } },
  { path: "/role-access", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "view", teamMember: "no", compliance: "view", auditor: "view", dev: "view" } },
  
  // Documentation (Everyone has access)
  { path: "/docs", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "full", teamMember: "full", compliance: "full", auditor: "full", dev: "full" } },
  
  // Profile Settings (Everyone has access)
  { path: "/settings/profile", access: { orgAdmin: "full", billingAdmin: "full", teamLead: "full", teamMember: "full", compliance: "full", auditor: "full", dev: "full" } },
];

// Check if user has access to a specific route
export function hasRouteAccess(path: string, role: UserRole): boolean {
  const access = getRouteAccess(path, role);
  return access !== "no";
}

// Get access level for a route
export function getRouteAccess(path: string, role: UserRole): AccessLevel {
  // Find all matching routes
  const matches = routePermissions.filter(p => path.startsWith(p.path));
  
  // If no matches, deny access by default (more secure)
  if (matches.length === 0) return "no";
  
  // Find the most specific match (longest path)
  const permission = matches.reduce((best, current) => 
    current.path.length > best.path.length ? current : best
  );
  
  return permission.access[role];
}

// Get all accessible routes for a role
export function getAccessibleRoutes(role: UserRole): string[] {
  return routePermissions
    .filter(p => p.access[role] !== "no")
    .map(p => p.path);
}

// Check if route should be shown in header based on role
export function shouldShowInHeader(path: string, role: UserRole): boolean {
  const access = getRouteAccess(path, role);
  return access !== "no";
}

/**
 * Show Billing nav/section when user is org admin, Platform Super Admin, company admin,
 * or has billing permission (billing_view / billing_edit from /me API).
 */
export function shouldShowBillingNav(options: {
  role?: UserRole | string;
  initialRole?: string;
  isCompanyAdmin?: boolean;
  isPlatformSuperAdmin?: boolean;
  /** Pass true when user has billing_view or billing_edit from /me permission_codes */
  hasBillingPermission?: boolean;
}): boolean {
  const {
    role,
    initialRole,
    isCompanyAdmin = false,
    isPlatformSuperAdmin = false,
    hasBillingPermission = false,
  } = options;
  return (
    hasBillingPermission === true ||
    role === "orgAdmin" ||
    role === "billingAdmin" ||
    initialRole === "Platform Super Admin" ||
    initialRole === "Billing Admin" ||
    isCompanyAdmin === true ||
    isPlatformSuperAdmin === true
  );
}

// Role-specific dashboard redirects
export function getDefaultDashboard(role: UserRole): string {
  switch (role) {
    case "billingAdmin":
      return "/"; // Executive Dashboard (Dashboard A)
    case "auditor":
      return "/reports";
    case "dev":
      return "/dashboard/operational";
    default:
      return "/";
  }
}

// Page-level permission utilities
export interface PagePermissions {
  canView: boolean;
  canEdit: boolean;
  canCreate: boolean;
  canDelete: boolean;
  canExport: boolean;
  /** Auditor can generate policy on compliance pages even with view-only access */
  canGeneratePolicy: boolean;
  isReadOnly: boolean;
  accessLevel: AccessLevel;
}

/** Map API role display name to UserRole key for getPagePermissions / getRouteAccess */
export function primaryRoleDisplayToUserRole(displayName: string | null): UserRole | null {
  if (!displayName || typeof displayName !== "string") return null;
  const normalized = displayName.trim().toLowerCase();
  const map: Record<string, UserRole> = {
    "platform super admin": "orgAdmin",
    "super admin": "orgAdmin",
    "company admin": "orgAdmin",
    "billing admin": "billingAdmin",
    "team lead": "teamLead",
    "team member": "teamMember",
    "compliance officer": "compliance",
    "auditor": "auditor",
    "developer": "dev",
    "dev": "dev",
  };
  return map[normalized] ?? null;
}

export function getPagePermissions(path: string, role: UserRole): PagePermissions {
  const accessLevel = getRouteAccess(path, role);
  const isCompliancePath =
    path.includes("/compliance") || path.includes("/accessibility/ci-cd");
  const canGeneratePolicy =
    accessLevel === "full" ||
    (accessLevel === "view" && isCompliancePath);

  return {
    canView: accessLevel !== "no",
    canEdit: accessLevel === "full" || accessLevel === "limited",
    canCreate: accessLevel === "full",
    canDelete: accessLevel === "full",
    canExport: accessLevel === "full" || (accessLevel === "limited" && path.includes("dashboard")),
    canGeneratePolicy,
    isReadOnly: accessLevel === "view",
    accessLevel,
  };
}