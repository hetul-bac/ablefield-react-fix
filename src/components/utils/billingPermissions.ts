export type UserRole = 
  | "superAdmin"
  | "orgAdmin" 
  | "billingAdmin"
  | "complianceOfficer"
  | "accessibilityManager"
  | "developer"
  | "viewer";

export const canViewBillingHistory = (role: UserRole): boolean => {
  return ["superAdmin", "orgAdmin", "billingAdmin"].includes(role);
};

export const canConfigureAutoRenewal = (role: UserRole): boolean => {
  return ["superAdmin", "orgAdmin", "billingAdmin"].includes(role);
};

export const canChangePlan = (role: UserRole): boolean => {
  return ["superAdmin", "orgAdmin", "billingAdmin"].includes(role);
};

export const canPurchaseAddons = (role: UserRole): boolean => {
  return ["superAdmin", "orgAdmin", "billingAdmin"].includes(role);
};

export const canViewPaymentMethods = (role: UserRole): boolean => {
  return ["superAdmin", "orgAdmin", "billingAdmin"].includes(role);
};

export const canCancelSubscription = (role: UserRole): boolean => {
  return ["superAdmin", "orgAdmin", "billingAdmin"].includes(role);
};
