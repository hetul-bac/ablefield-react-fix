/**
 * Billing API client.
 *
 * Optional query param for all billing endpoints (when user has a company):
 * **company_id** — only platform super admin can pass this to act on another company.
 * Regular users are scoped to their single company.
 *
 * Never hardcode plan names or prices in the UI. Load from GET /api/billing/plans
 * or from plans[] in addons/available when onboarding_required.
 *
 * | Purpose              | Method | Endpoint                    | Company required? |
 * | List plans           | GET    | /api/billing/plans          | No                |
 * | Billing overview     | GET    | /api/billing/overview      | Yes (or no-company response) |
 * | Billing capabilities | GET    | /api/billing/capabilities  | No (any auth user; for connector/compliance purchase checks) |
 * | My subscriptions     | GET    | /api/billing/subscriptions | Yes (or no-company response) |
 * | Add-ons catalog      | GET    | /api/billing/addons/available | No (no company → onboarding_required + plans[]; with company → add-ons catalog) |
 * | Auto-renew get/update| GET/POST | /api/billing/auto-renew  | Yes (or no-company response) |
 * | Checkout (plan/add-on) | POST | /api/billing/checkout    | Yes               |
 * | First-time checkout  | POST   | /api/billing/first-time-checkout | No (user must have no company) |
 */

import { api2 } from "../api";

/** Plan as returned by billing APIs (plans list, addons/available when onboarding). */
/** Entitlement row from plans API (e.g. monthly_scan_volume, ai_credits_included_yearly, max_users). */
export interface BillingPlanEntitlement {
  key: string;
  label: string;
  value: string | number;
  display: string;
}

export interface BillingPlan {
  id: string;
  name: string;
  code?: string;
  display_name?: string;
  amount?: number;
  price_amount?: string | number;
  currency?: string;
  interval?: "month" | "year" | "monthly" | "annual";
  description?: string;
  features?: string[];
  entitlements?: BillingPlanEntitlement[];
  [key: string]: unknown;
}

/** Plan block from GET /api/billing/overview */
export interface BillingOverviewPlan {
  tier: string;
  monthly_cost: number;
  renewal_date: string; // ISO date
  status: string;
  interval: "monthly" | "annual";
  features: string[];
}

/** Usage block from GET /api/billing/overview */
export interface BillingOverviewUsageScans {
  used: number;
  limit: number;
  balance?: number;
  credits_purchased?: number;
  period_end: string;
}

export interface BillingOverviewUsageAiCredits {
  used: number;
  limit: number;
  balance?: number;
  credits_purchased?: number;
  period_end: string;
}

export interface BillingOverviewUsage {
  scans: BillingOverviewUsageScans;
  ai_credits: BillingOverviewUsageAiCredits;
}

/** Credit addon purchase entry (addon packs: scan credits, AI credits). */
export interface BillingCreditAddonPurchase {
  addon: {
    id: string;
    name: string;
    code: string;
    category: string;
    interval: string;
  };
  credit_key: string;
  purchases_count: number;
  total_purchased: number;
  left: number;
}

/** Seats block from GET /api/billing/overview */
export interface BillingOverviewSeats {
  used: number;
  limit: number | "unlimited";
}

/** Purchased compliance module from overview (compliance_modules) */
export interface BillingOverviewComplianceModule {
  code: string;
  display_name?: string;
  source?: string;
  [key: string]: unknown;
}

/** Purchased support package from overview (support_packages) */
export interface BillingOverviewSupportPackage {
  code: string;
  display_name?: string;
  source?: string;
  [key: string]: unknown;
}

/** Payment method object from API (when not a plain string) */
export interface BillingPaymentMethodObject {
  brand?: string;
  last4?: string;
  exp_month?: number;
  exp_year?: number;
}

/** Billing block from GET /api/billing/overview */
export interface BillingOverviewBilling {
  payment_method?: string | BillingPaymentMethodObject | null;
}

/** Add-on item in overview (active_addons / available_addons) */
export interface BillingOverviewAddon {
  id: string;
  name: string;
  code: string;
  category: string;
  price_amount: string;
  currency: string;
  interval: string;
  features?: string[];
}

/** Add-on item in GET /api/billing/capabilities active_addons. Use addon.code + addon.category for compliance/connector purchase checks. */
export interface BillingCapabilitiesAddonItem {
  id: string;
  addon: {
    id: string;
    name: string;
    code: string;
    category: string;
    interval: string;
  };
  quantity?: number;
  status?: string;
  source?: string;
  auto_renew?: boolean;
  current_period_start?: string;
  current_period_end?: string;
}

/**
 * GET /api/billing/capabilities — for connector/compliance/add-on purchase checks; no billing permission required.
 * Use active_addons[].addon.code + addon.category to determine:
 * - Connector purchased: category === "connector" (e.g. connector_aws, connector_peoplesoft, connector_aws_hipaa, connector_github).
 * - Compliance purchased: category === "compliance" (e.g. compliance_dcaa, compliance_hipaa, compliance_sox_itgc).
 */
export interface BillingCapabilitiesResponse {
  onboarding_required?: boolean;
  has_company?: boolean;
  has_subscription?: boolean;
  active_addons?: BillingCapabilitiesAddonItem[];
}

/** Billing overview: plan, usage, seats, payment method, active/available add-ons, credit addon purchases. */
export interface BillingOverviewResponse {
  onboarding_required?: boolean;
  plans?: BillingPlan[];
  plan?: BillingOverviewPlan;
  usage?: BillingOverviewUsage;
  seats?: BillingOverviewSeats;
  billing?: BillingOverviewBilling;
  active_addons?: BillingOverviewAddon[];
  available_addons?: BillingOverviewAddon[];
  /** Purchased compliance modules (from plan or addon purchase). */
  compliance_modules?: BillingOverviewComplianceModule[];
  /** Purchased support packages (from plan or addon purchase). */
  support_packages?: BillingOverviewSupportPackage[];
  /** Credit addon purchases (scan packs, AI credit packs) — addon-only; do not expire with plan. */
  credit_addon_purchases?: BillingCreditAddonPurchase[];
  [key: string]: unknown;
}

/** Plan block inside a subscription (GET /api/billing/subscriptions). */
export interface BillingSubscriptionPlan {
  id: string;
  name: string;
  code: string;
  price_amount: string;
  currency: string;
  interval: string;
}

/** Single subscription entry (accessibility object or item in compliance[] / addons[]). */
export interface BillingSubscriptionEntry {
  id: string;
  plan: BillingSubscriptionPlan;
  status: string;
  auto_renew: boolean;
  current_period_start: string;
  current_period_end: string;
  [key: string]: unknown;
}

/** Addon subscription entry with addon property instead of plan. */
export interface BillingAddonEntry {
  id: string;
  addon: BillingSubscriptionPlan;
  quantity?: number;
  status: string;
  auto_renew: boolean;
  current_period_start: string;
  current_period_end: string;
  [key: string]: unknown;
}

/** My subscriptions API response: accessibility (single), compliance[], addons[]. */
export interface BillingSubscriptionsResponse {
  onboarding_required?: boolean;
  /** Base accessibility plan subscription (one per company) - old API. */
  accessibility?: BillingSubscriptionEntry | null;
  /** Base subscription (one per company) - new API. */
  base_subscription?: BillingSubscriptionEntry | null;
  /** Compliance module subscriptions. */
  compliance?: BillingSubscriptionEntry[];
  /** Add-on subscriptions (connectors, credits, support). */
  addons?: (BillingSubscriptionEntry | BillingAddonEntry)[];
  /** Notification settings for auto-renewal. */
  notifications?: {
    days_before_renewal?: number[];
    send_to_roles?: string[];
  };
  [key: string]: unknown;
}

/** No company: onboarding_required + plans[] for first-time plan picker. With company: add-ons catalog. */
export interface BillingAddonsAvailableResponse {
  onboarding_required?: boolean;
  plans?: BillingPlan[];
  addons?: unknown[];
  [key: string]: unknown;
}

/** Single subscription auto-renew state (GET /api/billing/auto-renew). */
export interface BillingAutoRenewSubscription {
  subscription_id: string;
  plan_name?: string;
  type?: "accessibility" | "compliance" | "addon";
  auto_renew: boolean;
  next_renewal_date?: string;
  amount?: number;
  [key: string]: unknown;
}

/** Notification preferences (GET/POST /api/billing/auto-renew). */
export interface BillingAutoRenewNotifications {
  email_days_before?: number[];
  recipients?: string[];
  [key: string]: unknown;
}

/** GET /api/billing/auto-renew response. */
export interface BillingAutoRenewResponse {
  onboarding_required?: boolean;
  /** Per-subscription auto-renew flags (or use subscriptions API for list + auto_renew). */
  subscriptions?: BillingAutoRenewSubscription[];
  notifications?: BillingAutoRenewNotifications;
  [key: string]: unknown;
}

/** POST /api/billing/auto-renew — base subscription toggle. */
export interface BillingAutoRenewSubscriptionPayload {
  target_type: "subscription";
  auto_renew: boolean;
}

/** POST /api/billing/auto-renew — add-on subscription toggle. */
export interface BillingAutoRenewAddonPayload {
  target_type: "addon";
  target_id: string;
  auto_renew: boolean;
}

/** POST /api/billing/auto-renew — notification preferences. */
export interface BillingAutoRenewNotificationsPayload {
  target_type: "notifications";
  days_before_renewal: number[];
  send_to_roles: string[];
}

/** POST /api/billing/auto-renew body (one of the above). Permission: billing_edit. */
export type BillingAutoRenewUpdatePayload =
  | BillingAutoRenewSubscriptionPayload
  | BillingAutoRenewAddonPayload
  | BillingAutoRenewNotificationsPayload;

/** POST /api/billing/auto-renew success response. */
export interface BillingAutoRenewUpdateResponse {
  success: boolean;
  [key: string]: unknown;
}

/**
 * GET /api/billing/plans
 * Company not required. Single source for plan list + prices. Use for plan picker (first-time or change-plan).
 * API returns either an array of plans or { plans: BillingPlan[] }; this function always returns BillingPlan[].
 */
export async function getBillingPlans(): Promise<BillingPlan[]> {
  const { data } = await api2.get<BillingPlan[] | { plans: BillingPlan[] }>(
    "/api/billing/plans/"
  );
  return Array.isArray(data) ? data : data?.plans ?? [];
}

/**
 * GET /api/billing/overview
 * Company required (or no-company response). Dashboard: plan, usage, seats, payment method, active/available add-ons.
 */
export async function getBillingOverview(
  companyId?: string | null
): Promise<BillingOverviewResponse> {
  const params = companyId ? { company_id: companyId } : {};
  const { data } = await api2.get<BillingOverviewResponse>(
    "/api/billing/overview/",
    {
      params,
    }
  );
  return data;
}

/**
 * GET /api/billing/capabilities
 * No billing permission required. Any authenticated user with a company can call it.
 * Use for connector/compliance/add-on purchase checks (replacement for overview when overview is restricted by role).
 * Optional ?company_id=<uuid> for platform super admin only.
 * Uses api2 (VITE_API_BASE_URL_2) for the request.
 */
export async function getBillingCapabilities(
  companyId?: string | null
): Promise<BillingCapabilitiesResponse> {
  const baseURL = api2.defaults.baseURL ?? "";
  const path = "/api/billing/capabilities/";
  const url = baseURL ? `${baseURL.replace(/\/$/, "")}${path}` : path;
  const params = companyId ? { company_id: companyId } : {};
  const { data } = await api2.get<BillingCapabilitiesResponse>(url, {
    params,
  });
  return data;
}

/**
 * GET /api/billing/subscriptions
 * Company required (or no-company response). "My Subscriptions" tabs (accessibility, compliance, add-ons).
 */
export async function getBillingSubscriptions(
  companyId?: string | null
): Promise<BillingSubscriptionsResponse> {
  const params = companyId ? { company_id: companyId } : {};
  const { data } = await api2.get<BillingSubscriptionsResponse>(
    "/api/billing/subscriptions/",
    { params }
  );
  return data;
}

/**
 * GET /api/billing/addons/available
 * Company not required. No company → onboarding_required: true + plans[] for first-time plan picker.
 * With company → add-ons catalog.
 */
export async function getBillingAddonsAvailable(
  companyId?: string | null
): Promise<BillingAddonsAvailableResponse> {
  const params = companyId ? { company_id: companyId } : {};
  const { data } = await api2.get<BillingAddonsAvailableResponse>(
    "/api/billing/addons/available/",
    { params }
  );
  return data;
}

/**
 * GET /api/billing/auto-renew
 * Company required (or no-company response). Get base + add-on auto-renew and notification preferences.
 */
export async function getBillingAutoRenew(
  companyId?: string | null
): Promise<BillingAutoRenewResponse> {
  const params = companyId ? { company_id: companyId } : {};
  const { data } = await api2.get<BillingAutoRenewResponse>(
    "/api/billing/auto-renew/",
    { params }
  );
  return data;
}

/**
 * POST /api/billing/auto-renew
 * Update base subscription auto_renew, add-on auto_renew, or notification preferences.
 * Body: { target_type: "subscription", auto_renew } | { target_type: "addon", target_id, auto_renew } | { target_type: "notifications", days_before_renewal, send_to_roles }.
 * Success: { success: true, … }. Permission: billing_edit.
 */
export async function updateBillingAutoRenew(
  payload: BillingAutoRenewUpdatePayload,
  companyId?: string | null
): Promise<BillingAutoRenewUpdateResponse> {
  const params = companyId ? { company_id: companyId } : {};
  const { data } = await api2.post<BillingAutoRenewUpdateResponse>(
    "/api/billing/auto-renew/",
    payload,
    { params }
  );
  return data;
}

/** Payload for POST /api/billing/checkout (change plan or buy add-on). */
export interface BillingCheckoutPayload {
  company_id?: string;
  type: "plan" | "addon";
  item_id: string;
  success_url: string;
  cancel_url: string;
  [key: string]: unknown;
}

/** Success response from POST /api/billing/checkout. */
export interface BillingCheckoutResponse {
  checkout_url: string;
}

/**
 * POST /api/billing/checkout
 * User has a company; change plan or purchase an add-on.
 * Body: company_id (optional for single-company; required for super admin acting for another company), type, item_id, success_url, cancel_url.
 * Returns checkout_url; redirect user to it. After payment they land on success_url — refetch GET /api/auth/me and GET /api/billing/overview (and subscriptions).
 */
export async function postBillingCheckout(
  payload: BillingCheckoutPayload
): Promise<BillingCheckoutResponse> {
  const { data } = await api2.post<BillingCheckoutResponse>(
    "/api/billing/checkout/",
    payload
  );
  return data;
}

/** Payload for POST /api/billing/first-time-checkout. User must have no company. */
export interface BillingFirstTimeCheckoutPayload {
  plan_id: string;
  company_name: string;
  company_domain?: string;
  success_url?: string;
  cancel_url?: string;
  [key: string]: unknown;
}

/** Response from POST /api/billing/first-time-checkout. */
export interface BillingFirstTimeCheckoutResponse {
  checkout_url: string;
}

/**
 * POST /api/billing/first-time-checkout
 * Company not required; user must have no company. Select plan, enter company name → Stripe → webhook creates company + subscription.
 * Returns checkout_url; redirect user to it. After payment they land on success_url — refetch GET /api/auth/me.
 */
export async function postBillingFirstTimeCheckout(
  payload: BillingFirstTimeCheckoutPayload
): Promise<BillingFirstTimeCheckoutResponse> {
  const { data } = await api2.post<BillingFirstTimeCheckoutResponse>(
    "/api/billing/first-time-checkout/",
    payload
  );
  return data;
}
