// Billing Permissions Utility Functions

export type UserRole =
  | "orgAdmin"
  | "projectOwner"
  | "projectEditor"
  | "projectViewer"
  | "teamMember"
  | "billingAdmin"
  | "compliance"
  | "superAdmin";

export interface BillingPermissions {
  canViewBillingHistory: boolean;
  canManageSubscriptions: boolean;
  canViewAllClientData: boolean;
  canConfigureAutoRenewal: boolean;
  canDownloadInvoices: boolean;
  canViewExpirationReports: boolean;
  canModifyPaymentMethods: boolean;
}

/**
 * Get billing permissions for a given user role
 */
export function getBillingPermissions(role: UserRole): BillingPermissions {
  switch (role) {
    case "billingAdmin":
      return {
        canViewBillingHistory: true,
        canManageSubscriptions: true,
        canViewAllClientData: true,
        canConfigureAutoRenewal: true,
        canDownloadInvoices: true,
        canViewExpirationReports: true,
        canModifyPaymentMethods: true,
      };

    case "superAdmin":
      return {
        canViewBillingHistory: true,
        canManageSubscriptions: true,
        canViewAllClientData: true,
        canConfigureAutoRenewal: true,
        canDownloadInvoices: true,
        canViewExpirationReports: true,
        canModifyPaymentMethods: true,
      };

    case "orgAdmin":
      return {
        canViewBillingHistory: false,
        canManageSubscriptions: false,
        canViewAllClientData: false,
        canConfigureAutoRenewal: false,
        canDownloadInvoices: false,
        canViewExpirationReports: false,
        canModifyPaymentMethods: false,
      };

    default:
      // All other roles have no billing access
      return {
        canViewBillingHistory: false,
        canManageSubscriptions: false,
        canViewAllClientData: false,
        canConfigureAutoRenewal: false,
        canDownloadInvoices: false,
        canViewExpirationReports: false,
        canModifyPaymentMethods: false,
      };
  }
}

/**
 * Check if user can access billing history
 */
export function canAccessBillingHistory(role: UserRole): boolean {
  return getBillingPermissions(role).canViewBillingHistory;
}

/**
 * Check if user can manage subscriptions
 */
export function canManageSubscriptions(role: UserRole): boolean {
  return getBillingPermissions(role).canManageSubscriptions;
}

/**
 * Check if user can configure auto-renewal
 */
export function canConfigureAutoRenewal(role: UserRole): boolean {
  return getBillingPermissions(role).canConfigureAutoRenewal;
}

/**
 * Check if user can view expiration reports
 */
export function canViewExpirationReports(role: UserRole): boolean {
  return getBillingPermissions(role).canViewExpirationReports;
}

/**
 * Filter billing history by client ID
 */
export function filterBillingHistoryByClientId<T extends { clientId: string }>(
  items: T[],
  userClientId: string
): T[] {
  return items.filter((item) => item.clientId === userClientId);
}

/**
 * Validate client ID format
 */
export function isValidClientId(clientId: string): boolean {
  // Client ID format: CLIENT-XXXXX (e.g., CLIENT-12345)
  const clientIdRegex = /^CLIENT-\d{5}$/;
  return clientIdRegex.test(clientId);
}

/**
 * Get client ID from user context (mock implementation)
 * In production, this would come from authentication/session
 */
export function getUserClientId(username: string): string {
  // Mock implementation - in production, this would fetch from database
  // For now, return a mock client ID based on username
  return "CLIENT-12345";
}

/**
 * Check if user has access to specific billing feature
 */
export function hasAccessToBillingFeature(
  role: UserRole,
  feature: keyof BillingPermissions
): boolean {
  const permissions = getBillingPermissions(role);
  return permissions[feature];
}

/**
 * Get user-friendly role name for billing context
 */
export function getBillingRoleName(role: UserRole): string {
  switch (role) {
    case "billingAdmin":
      return "Billing Administrator";
    case "superAdmin":
      return "Super Administrator";
    case "orgAdmin":
      return "Organization Administrator";
    case "projectOwner":
      return "Project Owner";
    case "projectEditor":
      return "Project Editor";
    case "projectViewer":
      return "Project Viewer";
    case "teamMember":
      return "Team Member";
    case "compliance":
      return "Compliance Officer";
    default:
      return "User";
  }
}

/**
 * Calculate days until expiration
 */
export function getDaysUntilExpiration(expirationDate: string): number {
  const expDate = new Date(expirationDate);
  const today = new Date();
  const diffTime = expDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

/**
 * Get expiration status based on days until expiration
 */
export function getExpirationStatus(
  daysUntilExpiration: number
): "active" | "expiring-soon" | "expired" {
  if (daysUntilExpiration < 0) {
    return "expired";
  } else if (daysUntilExpiration <= 30) {
    return "expiring-soon";
  } else {
    return "active";
  }
}

/**
 * Format subscription renewal reminder message
 */
export function getRenewalReminderMessage(
  planName: string,
  daysUntilExpiration: number,
  autoRenewalEnabled: boolean
): string {
  if (autoRenewalEnabled) {
    return `Your ${planName} will automatically renew in ${daysUntilExpiration} days.`;
  } else {
    return `Your ${planName} expires in ${daysUntilExpiration} days. Enable auto-renewal or renew manually to avoid service interruption.`;
  }
}

/**
 * Check if subscription needs action
 */
export function needsRenewalAction(
  daysUntilExpiration: number,
  autoRenewalEnabled: boolean
): boolean {
  // Needs action if expiring within 30 days and auto-renewal is disabled
  return daysUntilExpiration <= 30 && !autoRenewalEnabled;
}
