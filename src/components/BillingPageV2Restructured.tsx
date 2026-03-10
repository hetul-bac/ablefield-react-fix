/**
 * Billing dashboard and subscription management.
 *
 * - Use GET /api/auth/me (onboarding_required, company_memberships) and billing APIs
 *   to decide: show plan picker vs billing dashboard. When billing overview/subscriptions
 *   return onboarding_required: true, show plan picker (or first-time checkout).
 * - Never hardcode plan names or prices. Load plans and prices from:
 *   getBillingOverview(), getBillingSubscriptions(), getBillingAddonsAvailable(), or
 *   getBillingPlans() in lib/api/billing.ts.
 */
import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  CreditCard,
  Plus,
  CheckCircle2,
  Download,
  AlertCircle,
  TrendingUp,
  Clock,
  Zap,
  Plug,
  Shield,
  Settings as SettingsIcon,
  DollarSign,
  Calendar,
  Package,
  Calculator,
  Check,
  Activity,
  FileText,
  Headphones,
  GraduationCap,
  Code,
  UserCog,
  ShoppingBag,
  History,
  Loader2,
  RefreshCw,
  Minus,
  TrendingDown,
  Sparkles,
  Lock,
} from "lucide-react";
import { Progress } from "./ui/progress";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "./ui/tabs";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Switch } from "./ui/switch";
import { toast } from "sonner";
import { TrustBadges } from "./TrustBadges";
import { PaymentDialog } from "./PaymentDialog";
import { CancelSubscriptionDialog } from "./CancelSubscriptionDialog";
import { UpdatePaymentMethodDialog } from "./UpdatePaymentMethodDialog";
import { AutoRenewalConfirmDialog } from "./AutoRenewalConfirmDialog";
import { PurchaseFeaturesDialog } from "./PurchaseFeaturesDialog";
import { PricingCalculator } from "./PricingCalculator";
import { ChangePlanDialog } from "./ChangePlanDialog";
import { ContactRequestDialog } from "./ContactRequestDialog";
import { AutoRenewalSettings } from "./AutoRenewalSettings";
import { PurchaseAICreditsDialog } from "./PurchaseAICreditsDialog";
import { PurchaseScanCreditsDialog } from "./PurchaseScanCreditsDialog";
import { ComplianceSalesDialog } from "./ComplianceSalesDialog";
import { EnterpriseSalesDialog } from "./EnterpriseSalesDialog";
import { PurchaseConnectorDialog } from "./PurchaseConnectorDialog";
import { PageHeader } from "./PageHeader";
import { Skeleton } from "./ui/skeleton";
import { cn } from "./ui/utils";
import type { UserRole } from "./utils/billingPermissions";
import { canViewBillingHistory } from "./utils/billingPermissions";
import { useCurrentUser } from "../hooks/useAuth";
import { hasRouteAccess } from "../lib/role-permissions";
import { BILLING_EDIT_PERMISSIONS } from "../lib/permissions";
import {
  getBillingOverview,
  getBillingSubscriptions,
  getBillingAddonsAvailable,
  getBillingPlans,
  postBillingCheckout,
  updateBillingAutoRenew,
  type BillingOverviewResponse,
  type BillingOverviewAddon,
  type BillingSubscriptionsResponse,
} from "../lib/api/billing";
import type { BillingPlan } from "../lib/api/billing";
import { formatUsd } from "../utils/formatCurrency";
import { useAppDispatch } from "../store/hooks";
import { fetchUserInfo } from "../store/slices/userSlice";
import { queryClient } from "../lib/react-query";

const AI_CREDITS_USED_COLOR = "#9333ea";
const AI_CREDITS_AVAILABLE_COLOR = "#e5e7eb";

function AiCreditsDonutChart({
  used,
  total,
  percentUsed,
}: {
  used: number;
  total: number;
  percentUsed: number;
}) {
  // Handle NaN and invalid values
  const safeUsed = isNaN(used) ? 0 : used;
  const safeTotal = isNaN(total) || total <= 0 ? 0 : total;
  const safePercentUsed = isNaN(percentUsed) ? 0 : percentUsed;

  const available = Math.max(0, safeTotal - safeUsed);
  const chartData = [
    { name: "Used", value: safeUsed, color: AI_CREDITS_USED_COLOR },
    { name: "Available", value: available, color: AI_CREDITS_AVAILABLE_COLOR },
  ].filter((d) => d.value > 0);
  const hasData = chartData.length > 0 && safeTotal > 0;

  return (
    <div className='relative h-32 w-32 flex-shrink-0'>
      <ResponsiveContainer width='100%' height='100%'>
        <PieChart>
          <Pie
            data={
              hasData
                ? chartData
                : [
                    {
                      name: "Empty",
                      value: 1,
                      color: AI_CREDITS_AVAILABLE_COLOR,
                    },
                  ]
            }
            cx='50%'
            cy='50%'
            innerRadius='60%'
            outerRadius='95%'
            paddingAngle={0}
            dataKey='value'
            strokeWidth={0}
          >
            {(hasData
              ? chartData
              : [{ name: "Empty", value: 1, color: AI_CREDITS_AVAILABLE_COLOR }]
            ).map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className='absolute inset-0 flex items-center justify-center pointer-events-none'>
        <span className='text-lg font-semibold text-brand-blue dark:text-white tabular-nums'>
          {safeTotal > 0 ? `${safePercentUsed.toFixed(0)}%` : "0%"}
        </span>
      </div>
    </div>
  );
}

interface BillingPageV2Props {
  userRole?: UserRole;
  clientId?: string;
}

export function BillingPageV2({
  userRole = "orgAdmin",
  clientId = "CLIENT-12345",
}: BillingPageV2Props) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const dispatch = useAppDispatch();
  const { data: userInfo, isLoading: isUserLoading } = useCurrentUser();
  const companyId =
    userInfo?.company_memberships?.[0]?.id ??
    userInfo?.company_memberships?.[0]?.company_id ??
    null;
  const onboardingRequiredFromMe = userInfo?.onboarding_required === true;
  const hasSubscriptionFromMe =
    userInfo?.company_memberships?.[0]?.has_subscription;

  // Can user purchase? (admin or any billing edit permission) — else show "Contact your admin" on buy buttons
  const canPurchase =
    (userInfo?.company_memberships?.[0]?.is_company_admin ?? false) ||
    (userInfo?.is_platform_super_admin ?? false) ||
    (userInfo?.project_memberships?.some((pm) =>
      pm.permission_codes?.some((code) => BILLING_EDIT_PERMISSIONS.includes(code))
    ) ?? false);
  const buyButtonLabel = canPurchase ? undefined : "Contact your admin";
  // Approved admin (onboarding_required false) with company but no subscription → show plans so they can purchase (e.g. enterprise)
  const showPlansNoSubscription =
    !onboardingRequiredFromMe && hasSubscriptionFromMe !== true;
  const [billingOnboardingRequired, setBillingOnboardingRequired] = useState<
    boolean | null
  >(null);
  const [overviewData, setOverviewData] =
    useState<BillingOverviewResponse | null>(null);
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [subscriptionsData, setSubscriptionsData] =
    useState<BillingSubscriptionsResponse | null>(null);
  const [subscriptionsLoading, setSubscriptionsLoading] = useState(false);
  const [addonsCatalog, setAddonsCatalog] = useState<
    BillingOverviewAddon[] | null
  >(null);
  const [plansForPicker, setPlansForPicker] = useState<BillingPlan[]>([]);
  const [plansLoading, setPlansLoading] = useState(false);
  const [checkoutPlanId, setCheckoutPlanId] = useState<string | null>(null);

  // When user has company but no subscription, load plans for picker
  useEffect(() => {
    if (!showPlansNoSubscription) return;
    let cancelled = false;
    setPlansLoading(true);
    getBillingPlans()
      .then((fetched) => {
        if (cancelled) return;
        const sorted = [...fetched].sort((a, b) => {
          const aEx =
            a.name?.toLowerCase().includes("enterprise") ||
            a.code?.toLowerCase().includes("enterprise");
          const bEx =
            b.name?.toLowerCase().includes("enterprise") ||
            b.code?.toLowerCase().includes("enterprise");
          if (aEx === bEx) return 0;
          return aEx ? 1 : -1;
        });
        setPlansForPicker(sorted);
      })
      .catch(() => {
        if (!cancelled) setPlansForPicker([]);
      })
      .finally(() => {
        if (!cancelled) setPlansLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [showPlansNoSubscription]);

  // Fetch billing overview: drive onboarding vs dashboard and populate overview UI
  useEffect(() => {
    let cancelled = false;
    setOverviewLoading(true);

    // Check if user has billing access (same condition as billing navigation)
    const hasBillingAccess = hasRouteAccess(
      "/settings/billing",
      userRole as any
    );

    if (!hasBillingAccess) {
      // User doesn't have billing access, skip API call
      if (!cancelled) {
        setBillingOnboardingRequired(false);
        setOverviewData(null);
        setOverviewLoading(false);
      }
      return;
    }

    getBillingOverview(companyId)
      .then((res) => {
        if (!cancelled) {
          setBillingOnboardingRequired(res.onboarding_required ?? false);
          setOverviewData(res);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setBillingOnboardingRequired(false);
          setOverviewData(null);
        }
      })
      .finally(() => {
        if (!cancelled) setOverviewLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [companyId, userRole]);

  // Checkout success/failed dialogs are shown by GlobalCheckoutHandler (single place) to avoid duplicate dialogs.

  // Refetch billing data after a purchase (e.g. from PurchaseFeaturesDialog) so the page shows updated state.
  const refetchBillingData = useCallback(async () => {
    queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
    await dispatch(fetchUserInfo()).unwrap().catch(() => {});
    const hasBillingAccess = hasRouteAccess("/settings/billing", userRole as any);
    if (companyId && hasBillingAccess) {
      const [overview, subscriptions, addonsRes] = await Promise.all([
        getBillingOverview(companyId).catch(() => null),
        getBillingSubscriptions(companyId).catch(() => null),
        getBillingAddonsAvailable(companyId).catch(() => null),
      ]);
      if (overview != null) setOverviewData(overview);
      if (subscriptions != null) setSubscriptionsData(subscriptions);
      if (addonsRes != null) {
        const raw = (addonsRes as { addons?: BillingOverviewAddon[] }).addons;
        const list = Array.isArray(raw)
          ? raw.map((a: any) => ({
              id: a.id ?? a.addon_id ?? "",
              name: a.name ?? "",
              code: a.code ?? "",
              category: a.category ?? "addon",
              price_amount: String(a.price_amount ?? a.amount ?? "0"),
              currency: a.currency ?? "USD",
              interval: a.interval ?? "monthly",
            }))
          : [];
        setAddonsCatalog(list);
      }
    }
  }, [dispatch, companyId, userRole]);

  // Fetch My Subscriptions when company is available (used in My Subscriptions view)
  useEffect(() => {
    if (!companyId) return;
    let cancelled = false;
    setSubscriptionsLoading(true);
    getBillingSubscriptions(companyId)
      .then((res) => {
        if (!cancelled) setSubscriptionsData(res);
      })
      .catch(() => {
        if (!cancelled) setSubscriptionsData(null);
      })
      .finally(() => {
        if (!cancelled) setSubscriptionsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [companyId]);

  // Fetch add-ons catalog for Purchase Connector dialog (connectors user can buy)
  useEffect(() => {
    if (!companyId) return;
    let cancelled = false;
    getBillingAddonsAvailable(companyId)
      .then((res) => {
        if (cancelled) return;
        const raw = (res as { addons?: BillingOverviewAddon[] }).addons;
        const list = Array.isArray(raw)
          ? raw.map((a: any) => ({
              id: a.id ?? a.addon_id ?? "",
              name: a.name ?? "",
              code: a.code ?? "",
              category: a.category ?? "addon",
              price_amount: String(a.price_amount ?? a.amount ?? "0"),
              currency: a.currency ?? "USD",
              interval: a.interval ?? "monthly",
            }))
          : [];
        setAddonsCatalog(list);
      })
      .catch(() => {
        if (!cancelled) setAddonsCatalog(null);
      });
    return () => {
      cancelled = true;
    };
  }, [companyId]);

  useEffect(() => {
    const plan = overviewData?.plan;
    const usage = overviewData?.usage;
    if (!plan || !usage) return;
    const formatDate = (iso: string) => {
      try {
        const d = new Date(iso);
        return d.toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        });
      } catch {
        return iso;
      }
    };
    const scansLimit: number | string = usage.scans?.limit;
    const scansBalance = usage.scans?.balance ?? 0;
    // If scansLimit is unlimited (>= 999999), keep it as unlimited, don't add balance
    const scansTotal =
      scansLimit.toString() === "unlimited"
        ? "unlimited"
        : scansLimit + scansBalance;
    const aiLimit = usage.ai_credits?.limit ?? 0;
    const aiBalance = usage.ai_credits?.balance ?? 0;
    const aiCreditsTotal = aiLimit + aiBalance;
    setCurrentPlanState({
      name: plan.tier,
      planId: plan.tier.toLowerCase().replace(/\s+/g, "-"),
      price: plan.monthly_cost,
      period: plan.interval === "annual" ? "year" : "month",
      scansUsed: usage.scans?.used ?? 0,
      scansTotal,
      scansFromPlan: scansLimit,
      scansFromAddon: scansBalance,
      aiCreditsUsed: usage.ai_credits?.used ?? 0,
      aiCreditsTotal:
        aiCreditsTotal > 0 ? aiCreditsTotal : aiLimit || aiBalance,
      aiFromPlan: aiLimit,
      aiFromAddon: aiBalance,
      expiresOn: formatDate(plan.renewal_date),
      autoRenewal: true,
      nextChargeDate: formatDate(plan.renewal_date),
      nextChargeAmount: plan.monthly_cost,
    });
  }, [overviewData]);

  const [activeView, setActiveView] = useState("overview");
  const [activeSubscriptionTab, setActiveSubscriptionTab] =
    useState("accessibility");
  const [isChangePlanDialogOpen, setChangePlanDialogOpen] = useState(false);
  const [isPaymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [isCancelSubscriptionDialogOpen, setCancelSubscriptionDialogOpen] =
    useState(false);
  const [isUpdatePaymentMethodDialogOpen, setUpdatePaymentMethodDialogOpen] =
    useState(false);
  const [isAutoRenewalConfirmDialogOpen, setAutoRenewalConfirmDialogOpen] =
    useState(false);
  const [isPurchaseFeaturesDialogOpen, setPurchaseFeaturesDialogOpen] =
    useState(false);
  const [selectedServiceType, setSelectedServiceType] = useState<string>(
    "professional-services"
  );
  const [isContactRequestDialogOpen, setContactRequestDialogOpen] =
    useState(false);
  const [selectedPlanForPurchase, setSelectedPlanForPurchase] =
    useState<string>("advanced");

  // Compliance Sales Dialog state (for enterprise/custom pricing if needed)
  const [isComplianceSalesDialogOpen, setComplianceSalesDialogOpen] =
    useState(false);
  const [selectedComplianceModule, setSelectedComplianceModule] = useState<{
    name: string;
    priceRange: string;
  } | null>(null);

  // Enterprise Sales Dialog state
  const [isEnterpriseSalesDialogOpen, setEnterpriseSalesDialogOpen] =
    useState(false);
  const [selectedEnterprisePlan, setSelectedEnterprisePlan] = useState<{
    name: string;
    description?: string;
  } | null>(null);

  // AI Credits state
  const [aiCreditsQuantity, setAiCreditsQuantity] = useState(1000);
  const [aiCreditsInputValue, setAiCreditsInputValue] = useState("1000");
  const [isAiCreditsPaymentDialogOpen, setAiCreditsPaymentDialogOpen] =
    useState(false);

  // Scan Credits state
  const [scanCreditsQuantity, setScanCreditsQuantity] = useState(100);
  const [scanCreditsInputValue, setScanCreditsInputValue] = useState("100");
  const [isScanCreditsPaymentDialogOpen, setScanCreditsPaymentDialogOpen] =
    useState(false);

  // Purchase Connector Dialog state
  const [isPurchaseConnectorDialogOpen, setPurchaseConnectorDialogOpen] =
    useState(false);

  // Calculator states
  const [estimatedScans, setEstimatedScans] = useState(250);
  const [selectedCompliance, setSelectedCompliance] = useState<string[]>([]);
  const [connectorCount, setConnectorCount] = useState(0);

  const DEFAULT_PLAN_STATE = {
    name: "—",
    planId: "",
    price: 0,
    period: "month",
    scansUsed: 0,
    scansTotal: 0 as number | string,
    scansFromPlan: 0,
    scansFromAddon: 0,
    aiCreditsUsed: 0,
    aiCreditsTotal: 0,
    aiFromPlan: 0,
    aiFromAddon: 0,
    expiresOn: "—",
    autoRenewal: true,
    nextChargeDate: "—",
    nextChargeAmount: 0,
  };

  const [currentPlanState, setCurrentPlanState] = useState(DEFAULT_PLAN_STATE);

  const activeAddons: Array<{ name: string; price: number; type: string }> =
    useMemo(() => {
      const addons = overviewData?.active_addons ?? [];
      return addons.map((item: any) => {
        const addon = item.addon || item;
        return {
          name: addon.name,
          price: parseFloat(addon.price_amount) || 0,
          type: addon.category || "addon",
        };
      });
    }, [overviewData]);

  // Purchased connectors: from overview active_addons + subscriptions addons (for Purchase Connector dialog)
  const activeConnectorsForDialog: BillingOverviewAddon[] = useMemo(() => {
    const fromOverview =
      overviewData?.active_addons
        ?.map((item: any) => item.addon || item)
        .filter((a: any) => a.category === "connector") ?? [];
    const fromSubs =
      subscriptionsData?.addons?.map((sub: any) => {
        const a = sub.addon || sub.plan || sub;
        return {
          id: a.id ?? "",
          name: a.name ?? "",
          code: a.code ?? "",
          category: "connector",
          price_amount: String(a.price_amount ?? "0"),
          currency: a.currency ?? "USD",
          interval: a.interval ?? "monthly",
        };
      }) ?? [];
    const byId = new Map<string, BillingOverviewAddon>();
    [...fromOverview, ...fromSubs].forEach((a) => {
      if (a?.id) byId.set(a.id, a as BillingOverviewAddon);
      if (a?.code) byId.set(a.code, a as BillingOverviewAddon);
    });
    return Array.from(byId.values());
  }, [overviewData, subscriptionsData]);

  // Available connectors for Purchase dialog: prefer overview available_addons so empty addons catalog does not hide them
  const availableConnectorsForDialog: BillingOverviewAddon[] = useMemo(() => {
    const fromOverview =
      overviewData?.available_addons?.filter(
        (addon) => addon.category === "connector"
      ) ?? [];
    const fromCatalog =
      addonsCatalog?.filter((a) => a.category === "connector") ?? [];
    return fromOverview.length > 0 ? fromOverview : fromCatalog;
  }, [overviewData, addonsCatalog]);

  // Purchased compliance from active_addons (category: "compliance")
  const purchasedCompliance = useMemo(() => {
    const addons = (overviewData?.active_addons ?? []) as Array<{
      addon?: { code?: string; name?: string; category?: string; price_amount?: string; interval?: string };
      code?: string;
      name?: string;
      category?: string;
      price_amount?: string;
      interval?: string;
      current_period_end?: string;
      source?: string;
    }>;
    return addons
      .filter((item) => {
        const cat = item.addon?.category ?? item.category ?? "";
        return cat === "compliance";
      })
      .map((item) => {
        const addon = item.addon ?? item;
        return {
          code: addon.code ?? "",
          display_name: addon.name ?? addon.code ?? "",
          source: item.source ?? "addon",
          price_amount: addon.price_amount ?? "",
          interval: addon.interval ?? "",
          current_period_end: item.current_period_end ?? "",
        };
      });
  }, [overviewData]);

  // Available compliance addons to purchase (exclude already in active_addons)
  const availableComplianceAddons: BillingOverviewAddon[] = useMemo(() => {
    const all =
      overviewData?.available_addons?.filter(
        (a) => a.category === "compliance"
      ) ?? [];
    const purchasedCodes = new Set<string>();
    (overviewData?.active_addons ?? []).forEach((item: any) => {
      const a = item.addon ?? item;
      if ((a.category ?? item.category) === "compliance") {
        const code = a.code ?? item.code ?? "";
        if (code) purchasedCodes.add(code);
      }
    });
    return all.filter((a) => !purchasedCodes.has(a.code));
  }, [overviewData]);

  // Purchased support from active_addons (category: "support")
  const purchasedSupport = useMemo(() => {
    const addons = (overviewData?.active_addons ?? []) as Array<{
      addon?: { code?: string; name?: string; category?: string; price_amount?: string; interval?: string };
      code?: string;
      name?: string;
      category?: string;
      price_amount?: string;
      interval?: string;
      current_period_end?: string;
      source?: string;
    }>;
    return addons
      .filter((item) => {
        const cat = item.addon?.category ?? item.category ?? "";
        return cat === "support";
      })
      .map((item) => {
        const addon = item.addon ?? item;
        return {
          code: addon.code ?? "",
          display_name: addon.name ?? addon.code ?? "",
          source: item.source ?? "addon",
          price_amount: addon.price_amount ?? "",
          interval: addon.interval ?? "",
          current_period_end: item.current_period_end ?? "",
        };
      });
  }, [overviewData]);

  // Available support addons to purchase (exclude already in active_addons)
  const availableSupportAddons: BillingOverviewAddon[] = useMemo(() => {
    const all =
      overviewData?.available_addons?.filter(
        (a) => a.category === "support"
      ) ?? [];
    const purchasedCodes = new Set<string>();
    (overviewData?.active_addons ?? []).forEach((item: any) => {
      const a = item.addon ?? item;
      if ((a.category ?? item.category) === "support") {
        const code = a.code ?? item.code ?? "";
        if (code) purchasedCodes.add(code);
      }
    });
    return all.filter((a) => !purchasedCodes.has(a.code));
  }, [overviewData]);

  const formatSubscriptionDate = (iso?: string) => {
    if (!iso) return "—";
    try {
      return new Date(iso).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return iso;
    }
  };

  const scanUsagePercent =
    typeof currentPlanState.scansTotal === 'number' && currentPlanState.scansTotal > 0
      ? (currentPlanState.scansUsed / currentPlanState.scansTotal) * 100
      : 0;
  const aiCreditsPercent =
    currentPlanState.aiCreditsTotal > 0
      ? (currentPlanState.aiCreditsUsed / currentPlanState.aiCreditsTotal) * 100
      : 0;
  // For display: used vs total; cap at total so we never show "32,330 / 32,000 used"
  const aiCreditsUsedDisplay = Math.min(
    currentPlanState.aiCreditsUsed,
    currentPlanState.aiCreditsTotal
  );
  const aiCreditsPercentUsed = Math.min(100, aiCreditsPercent);

  // AI Credits Pricing Calculation
  const calculateAiCreditsPricing = (quantity: number) => {
    let pricePerCredit = 0.049;
    let savings = 0;

    if (quantity >= 25000) {
      pricePerCredit = 0.03;
      savings = 39;
    } else if (quantity >= 10000) {
      pricePerCredit = 0.035;
      savings = 29;
    } else if (quantity >= 5000) {
      pricePerCredit = 0.04;
      savings = 18;
    }

    const totalPrice = Math.round(quantity * pricePerCredit);

    return { pricePerCredit, totalPrice, savings };
  };

  // Scan Credits Pricing Calculation
  const calculateScanCreditsPricing = (quantity: number) => {
    let pricePerScan = 0.99;
    let savings = 0;

    if (quantity >= 2500) {
      pricePerScan = 0.8;
      savings = 19;
    } else if (quantity >= 1000) {
      pricePerScan = 0.85;
      savings = 14;
    } else if (quantity >= 500) {
      pricePerScan = 0.9;
      savings = 9;
    }

    const totalPrice = Math.round(quantity * pricePerScan);

    return { pricePerScan, totalPrice, savings };
  };

  const aiCreditsPricing = calculateAiCreditsPricing(aiCreditsQuantity);
  const scanCreditsPricing = calculateScanCreditsPricing(scanCreditsQuantity);

  const handlePurchaseConnector = () => {
    setPurchaseConnectorDialogOpen(true);
  };

  const handlePlanChange = (newPlanId: string) => {
    const planNames: Record<string, string> = {
      starter: "Starter",
      expansion: "Expansion",
      advanced: "Advanced",
      enterprise: "Enterprise",
      "enterprise-plus": "Enterprise Plus",
    };
    setCurrentPlanState({
      ...currentPlanState,
      planId: newPlanId,
      name: planNames[newPlanId] || "Advanced",
    });
  };

  const handlePurchaseAddon = async (addon: BillingOverviewAddon) => {
    const baseUrl =
      window.location.origin.includes("localhost") ||
      window.location.origin.includes("127.0.0.1")
        ? "https://test.ablefield.io"
        : window.location.origin;
    const successUrl = `${baseUrl}/settings/billing?checkout=success`;
    const cancelUrl = `${baseUrl}/settings/billing?checkout=cancel`;
    try {
      const payload = {
        type: "addon" as const,
        item_id: addon.id,
        success_url: successUrl,
        cancel_url: cancelUrl,
        ...(companyId && { company_id: companyId }),
      };
      const res = await postBillingCheckout(payload);
      if (res?.checkout_url) {
        window.location.href = res.checkout_url;
      } else {
        toast.error("No checkout URL received.");
      }
    } catch (err) {
      console.error("Addon checkout failed:", err);
      toast.error("Failed to start checkout. Please try again.");
    }
  };

  const handleCancelSubscription = () => {
    setCancelSubscriptionDialogOpen(true);
  };

  const handleDownloadInvoice = () => {
    toast.success("Invoice downloaded successfully");
  };

  const handleToggleAutoRenewal = () => {
    setAutoRenewalConfirmDialogOpen(true);
  };

  const handleAutoRenewalConfirm = async () => {
    const accessibility = subscriptionsData?.accessibility;
    const newAutoRenew = !(
      accessibility?.auto_renew ?? currentPlanState.autoRenewal
    );

    if (companyId) {
      try {
        await updateBillingAutoRenew(
          { target_type: "subscription", auto_renew: newAutoRenew },
          companyId
        );
        const updated = await getBillingSubscriptions(companyId);
        setSubscriptionsData(updated);
        setAutoRenewalConfirmDialogOpen(false);
        toast.success(
          newAutoRenew
            ? "Auto-renewal enabled. Your subscription will renew automatically."
            : "Auto-renewal disabled. Your subscription will not renew automatically."
        );
      } catch (err) {
        console.error("Failed to update auto-renew:", err);
        toast.error("Failed to update auto-renewal. Please try again.");
      }
    } else {
      setCurrentPlanState((prev) => ({ ...prev, autoRenewal: newAutoRenew }));
      setAutoRenewalConfirmDialogOpen(false);
      toast.success(
        newAutoRenew
          ? `Auto-renewal enabled. Your subscription will renew on ${currentPlanState.nextChargeDate}`
          : `Auto-renewal disabled. Your subscription will end on ${currentPlanState.expiresOn}`
      );
    }
  };

  const handleCancelConfirm = () => {
    toast.success(
      `Subscription cancelled. You'll have access until ${currentPlanState.expiresOn}`
    );
  };

  const handlePaymentComplete = () => {
    toast.success("Plan updated successfully!");
  };

  const handleUpdatePaymentComplete = () => {
    toast.success("Payment method updated successfully!");
  };

  // AI Credits Handlers
  const handleAiCreditsIncrement = () => {
    const newQuantity = aiCreditsQuantity + 1000;
    setAiCreditsQuantity(newQuantity);
    setAiCreditsInputValue(newQuantity.toString());
  };

  const handleAiCreditsDecrement = () => {
    const newQuantity = Math.max(1000, aiCreditsQuantity - 1000);
    setAiCreditsQuantity(newQuantity);
    setAiCreditsInputValue(newQuantity.toString());
  };

  const handleAiCreditsInputChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = e.target.value;
    setAiCreditsInputValue(value);
    const numValue = parseInt(value.replace(/,/g, ""));
    if (!isNaN(numValue) && numValue >= 1000) {
      setAiCreditsQuantity(numValue);
    }
  };

  const handleAiCreditsInputBlur = () => {
    const roundedValue = Math.max(
      1000,
      Math.round(aiCreditsQuantity / 1000) * 1000
    );
    setAiCreditsQuantity(roundedValue);
    setAiCreditsInputValue(roundedValue.toString());
  };

  const handleAiCreditsPurchase = () => {
    setAiCreditsPaymentDialogOpen(true);
  };

  const handleAiCreditsPaymentComplete = () => {
    setAiCreditsPaymentDialogOpen(false);
    toast.success("AI Credits Purchased!", {
      description: `${aiCreditsQuantity.toLocaleString()} AI credits have been added to your account.`,
    });
  };

  // Scan Credits Handlers
  const handleScanCreditsIncrement = () => {
    const newQuantity = scanCreditsQuantity + 100;
    setScanCreditsQuantity(newQuantity);
    setScanCreditsInputValue(newQuantity.toString());
  };

  const handleScanCreditsDecrement = () => {
    const newQuantity = Math.max(100, scanCreditsQuantity - 100);
    setScanCreditsQuantity(newQuantity);
    setScanCreditsInputValue(newQuantity.toString());
  };

  const handleScanCreditsInputChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = e.target.value;
    setScanCreditsInputValue(value);
    const numValue = parseInt(value.replace(/,/g, ""));
    if (!isNaN(numValue) && numValue >= 100) {
      setScanCreditsQuantity(numValue);
    }
  };

  const handleScanCreditsInputBlur = () => {
    const roundedValue = Math.max(
      100,
      Math.round(scanCreditsQuantity / 100) * 100
    );
    setScanCreditsQuantity(roundedValue);
    setScanCreditsInputValue(roundedValue.toString());
  };

  const handleScanCreditsPurchase = () => {
    setScanCreditsPaymentDialogOpen(true);
  };

  const handleScanCreditsPaymentComplete = () => {
    setScanCreditsPaymentDialogOpen(false);
    toast.success("Scan Credits Purchased!", {
      description: `${scanCreditsQuantity.toLocaleString()} scan credits have been added to your account.`,
    });
  };

  const navigationItems = [
    { id: "overview", label: "Overview", icon: Activity },
    { id: "subscriptions", label: "My Subscriptions", icon: Package },
    { id: "calculator", label: "Price Calculator", icon: Calculator },
    { id: "autorenewal", label: "Auto-Renewal", icon: RefreshCw },
    ...(canViewBillingHistory(userRole)
      ? [{ id: "history", label: "History", icon: History }]
      : []),
  ];

  // Only show plan picker after we've loaded user + overview (avoid flash on refresh). Show main layout with skeleton until then.
  const canDecidePlanPicker = !isUserLoading && !overviewLoading;
  const showPlanPicker =
    canDecidePlanPicker &&
    (billingOnboardingRequired === true || showPlansNoSubscription);

  if (showPlanPicker && billingOnboardingRequired === true) {
    return (
      <div className='min-h-screen bg-gray-50 dark:bg-gray-900 p-6'>
        <PageHeader title='Billing & Subscriptions' />
        <div className='max-w-lg mx-auto mt-8'>
          <Card>
            <CardHeader>
              <CardTitle>Choose a plan</CardTitle>
              <CardDescription>
                You need to select a plan to continue. Use first-time checkout
                to get started.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() => navigate("/pricing-selection")}
                className='w-full'
              >
                Go to plan selection
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (showPlanPicker && showPlansNoSubscription) {
    const handleBuyPlan = async (plan: BillingPlan) => {
      const baseUrl =
        window.location.origin.includes("localhost") ||
        window.location.origin.includes("127.0.0.1")
          ? "https://test.ablefield.io"
          : window.location.origin;
      const successUrl = `${baseUrl}/settings/billing?checkout=success`;
      const cancelUrl = `${baseUrl}/settings/billing?checkout=cancel`;
      setCheckoutPlanId(plan.id);
      try {
        const payload = {
          type: "plan" as const,
          item_id: plan.id,
          success_url: successUrl,
          cancel_url: cancelUrl,
          ...(companyId && { company_id: companyId }),
        };
        const res = await postBillingCheckout(payload);
        if (res?.checkout_url) {
          window.location.href = res.checkout_url;
          return;
        }
        toast.error("No checkout URL received.");
      } catch (err) {
        console.error("Checkout failed:", err);
        toast.error("Failed to start checkout. Please try again.");
      } finally {
        setCheckoutPlanId(null);
      }
    };

    return (
      <div className='min-h-screen bg-gray-50 dark:bg-gray-900 p-6'>
        <PageHeader
          title='Billing & Subscriptions'
          description='Choose a plan to get started. You can purchase an enterprise plan below.'
        />
        <div className='max-w-6xl mx-auto mt-8 space-y-6'>
          <div className='text-center'>
            <h2 className='text-xl font-semibold'>Choose your plan</h2>
            <p className='text-muted-foreground mt-1'>
              Select a plan to subscribe. Enterprise plans include a Buy button.
            </p>
          </div>
          {plansLoading ? (
            <div className='flex justify-center py-12'>
              <Loader2 className='h-8 w-8 animate-spin text-brand-blue' />
            </div>
          ) : plansForPicker.length === 0 ? (
            <Card>
              <CardContent className='py-12 text-center'>
                <p className='text-muted-foreground'>No plans available.</p>
              </CardContent>
            </Card>
          ) : (
            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
              {plansForPicker.map((plan) => {
                const price =
                  typeof plan.price_amount === "string"
                    ? parseFloat(plan.price_amount)
                    : Number(plan.price_amount ?? plan.amount ?? 0);
                const interval =
                  plan.interval === "annual" || plan.interval === "year"
                    ? "year"
                    : "month";
                const isEnterprise =
                  plan.name?.toLowerCase().includes("enterprise") ||
                  plan.code?.toLowerCase().includes("enterprise");
                // Enterprise plans should always show custom pricing
                const isCustomPricing =
                  isEnterprise || !Number.isFinite(price) || price === 0;

                return (
                  <Card
                    key={plan.id}
                    className='flex flex-col border-border hover:border-brand-blue/50 transition-colors'
                  >
                    <CardHeader>
                      <CardTitle className='text-xl'>
                        {plan.display_name || plan.name}
                      </CardTitle>
                      <div className='mb-2'>
                        {isCustomPricing ? (
                          <>
                            <span className='text-2xl font-bold text-brand-blue'>
                              Custom
                            </span>
                            <p className='text-xs text-muted-foreground mt-1'>
                              Custom pricing
                            </p>
                          </>
                        ) : (
                          <>
                            <div className='flex items-baseline gap-1'>
                              <span className='text-3xl font-bold text-brand-blue'>
                                ${formatUsd(price)}
                              </span>
                              <span className='text-muted-foreground'>
                                {" "}/ {interval}
                              </span>
                            </div>
                          </>
                        )}
                      </div>
                      {plan.description && (
                        <CardDescription>{plan.description}</CardDescription>
                      )}
                    </CardHeader>
                    <CardContent className='mt-auto pt-4'>
                      <Button
                        className='w-full bg-brand-blue hover:bg-brand-blue/90'
                        onClick={() => {
                          // When onboarding_required is false, all plans (including Enterprise) are purchasable
                          handleBuyPlan(plan);
                        }}
                        disabled={checkoutPlanId !== null}
                      >
                        {checkoutPlanId === plan.id ? (
                          <>
                            <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                            Processing...
                          </>
                        ) : (
                          "Get started"
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <>
      <div className='min-h-screen bg-gray-50 dark:bg-gray-900'>
        {/* Page Header */}
        <PageHeader
          title='Billing & Subscriptions'
          description='Manage your plans, usage, and payment settings'
        />

        {/* Main Content */}
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8'>
          {/* Two Column Layout: Sidebar + Content */}
          <div className='grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6'>
            {/* LEFT SIDEBAR */}
            <div className='lg:col-span-3 space-y-4'>
              {/* Navigation Menu */}
              <Card className='bg-white dark:bg-[oklch(0.205_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)]'>
                <CardContent className='p-3'>
                  <nav className='space-y-1'>
                    {navigationItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          onClick={() => setActiveView(item.id)}
                          className={cn(
                            "w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-left",
                            activeView === item.id
                              ? "bg-brand-blue text-white"
                              : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                          )}
                        >
                          <Icon className='w-4 h-4 flex-shrink-0' />
                          <span className='text-sm'>{item.label}</span>
                        </button>
                      );
                    })}
                  </nav>
                </CardContent>
              </Card>

              {/* Quick Actions - Buy Add-ons */}
              <Card className='bg-white dark:bg-[oklch(0.205_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)]'>
                <CardHeader className='pb-0'>
                  <CardTitle className='text-sm'>Buy Add-ons</CardTitle>
                </CardHeader>
                <CardContent className='space-y-1'>
                  <Button
                    variant='outline'
                    size='sm'
                    className='w-full justify-start text-xs h-9 px-3.5'
                    onClick={canPurchase ? handlePurchaseConnector : undefined}
                  >
                    <Plug className='w-4 h-4 mr-2' />
                    {buyButtonLabel ?? "Buy Connectors"}
                  </Button>
                  <Button
                    variant='outline'
                    size='sm'
                    className='w-full justify-start text-xs h-9 px-3.5'
                    onClick={canPurchase ? () => { setActiveView("subscriptions"); setActiveSubscriptionTab("compliances"); } : undefined}
                  >
                    <Shield className='w-4 h-4 mr-2' />
                    {buyButtonLabel ?? "Buy Compliance"}
                  </Button>
                  <Button
                    variant='outline'
                    size='sm'
                    className='w-full justify-start text-xs h-9 px-3.5'
                    onClick={canPurchase ? () => setScanCreditsPaymentDialogOpen(true) : undefined}
                  >
                    <Zap className='w-4 h-4 mr-2' />
                    {buyButtonLabel ?? "Buy Scan Credits"}
                  </Button>
                  <Button
                    variant='outline'
                    size='sm'
                    className='w-full justify-start text-xs h-9 px-3.5'
                    onClick={canPurchase ? () => setAiCreditsPaymentDialogOpen(true) : undefined}
                  >
                    <Activity className='w-4 h-4 mr-2' />
                    {buyButtonLabel ?? "Buy AI Credits"}
                  </Button>
                  <Button
                    variant='outline'
                    size='sm'
                    className='w-full justify-start text-xs h-9 px-3.5'
                    onClick={canPurchase ? () => { setPurchaseFeaturesDialogOpen(true); setSelectedServiceType("priority-support"); } : undefined}
                  >
                    <Headphones className='w-4 h-4 mr-2' />
                    {buyButtonLabel ?? "Buy Support"}
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* RIGHT CONTENT AREA */}
            <div className='lg:col-span-9'>
              {/* OVERVIEW */}
              {activeView === "overview" && (
                <div className='space-y-6'>
                  {overviewLoading ? (
                    <div className='space-y-6'>
                      {/* Subscription Details skeleton */}
                      <Card className='border-brand-blue/30 bg-white dark:bg-[oklch(0.205_0_0)]'>
                        <CardHeader>
                          <div className='flex items-start justify-between'>
                            <div className='space-y-2'>
                              <Skeleton className='h-6 w-48' />
                              <Skeleton className='h-4 w-64' />
                            </div>
                            <Skeleton className='h-6 w-16 rounded-full' />
                          </div>
                        </CardHeader>
                        <CardContent className='space-y-4'>
                          <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4'>
                            {[1, 2, 3].map((i) => (
                              <div
                                key={i}
                                className='p-4 rounded-lg border bg-gray-50 dark:bg-gray-800'
                              >
                                <Skeleton className='h-4 w-20 mb-2' />
                                <Skeleton className='h-7 w-24' />
                              </div>
                            ))}
                          </div>
                          <div className='rounded-lg border bg-gray-50 dark:bg-gray-800 p-3 space-y-2'>
                            <Skeleton className='h-4 w-28' />
                            <div className='flex flex-wrap gap-2'>
                              <Skeleton className='h-5 w-32 rounded' />
                              <Skeleton className='h-5 w-40 rounded' />
                              <Skeleton className='h-5 w-24 rounded' />
                            </div>
                          </div>
                          <Skeleton className='h-10 w-32' />
                        </CardContent>
                      </Card>
                      {/* Usage metrics skeleton */}
                      <div className='grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6'>
                        <Card className='bg-white dark:bg-[oklch(0.205_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)]'>
                          <CardHeader>
                            <Skeleton className='h-5 w-28 mb-2' />
                            <Skeleton className='h-4 w-full max-w-xs' />
                          </CardHeader>
                          <CardContent className='space-y-3'>
                            <div className='flex items-baseline gap-2'>
                              <Skeleton className='h-9 w-20' />
                              <Skeleton className='h-6 w-16 mb-1' />
                            </div>
                            <Skeleton className='h-2 w-full rounded-full' />
                            <div className='flex justify-between'>
                              <Skeleton className='h-4 w-16' />
                              <Skeleton className='h-4 w-16' />
                            </div>
                            <Skeleton className='h-3 w-40' />
                          </CardContent>
                        </Card>
                        <Card className='bg-white dark:bg-[oklch(0.205_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)]'>
                          <CardHeader>
                            <Skeleton className='h-5 w-24 mb-2' />
                            <Skeleton className='h-4 w-full max-w-xs' />
                          </CardHeader>
                          <CardContent className='space-y-4'>
                            <div className='flex items-center gap-6'>
                              <Skeleton className='h-28 w-28 rounded-full flex-shrink-0' />
                              <div className='flex-1 space-y-2'>
                                <div className='flex items-baseline gap-2'>
                                  <Skeleton className='h-9 w-20' />
                                  <Skeleton className='h-5 w-24' />
                                </div>
                                <Skeleton className='h-4 w-16' />
                                <Skeleton className='h-3 w-36' />
                              </div>
                            </div>
                            <Skeleton className='h-3 w-44 pt-2 border-t border-gray-100 dark:border-gray-800' />
                          </CardContent>
                        </Card>
                      </div>
                      {/* Active Add-ons skeleton */}
                      <Card className='bg-white dark:bg-[oklch(0.205_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)]'>
                        <CardHeader>
                          <Skeleton className='h-5 w-32 mb-2' />
                          <Skeleton className='h-4 w-40' />
                        </CardHeader>
                        <CardContent className='space-y-3'>
                          {[1, 2, 3].map((i) => (
                            <div
                              key={i}
                              className='flex items-center justify-between p-2 rounded-lg border bg-gray-50 dark:bg-gray-800'
                            >
                              <div className='flex items-center gap-2'>
                                <Skeleton className='h-2 w-2 rounded-full' />
                                <Skeleton className='h-4 w-32' />
                              </div>
                              <Skeleton className='h-4 w-14' />
                            </div>
                          ))}
                          <Skeleton className='h-9 w-full mt-2' />
                        </CardContent>
                      </Card>
                    </div>
                  ) : (
                    <>
                      {/* Current Plan Details (from GET /api/billing/overview) */}
                      <Card className='border-brand-blue/30 bg-white dark:bg-[oklch(0.205_0_0)]'>
                        <CardHeader>
                          <div className='flex items-start justify-between'>
                            <div>
                              <CardTitle className='flex items-center gap-2'>
                                <Package className='w-5 h-5 text-brand-blue' />
                                Subscription Details
                              </CardTitle>
                              <CardDescription className='mt-1'>
                                Your active subscription plan
                              </CardDescription>
                            </div>
                            {overviewData?.plan?.status && (
                              <Badge className='bg-brand-teal text-white'>
                                {overviewData.plan.status}
                              </Badge>
                            )}
                          </div>
                        </CardHeader>
                        <CardContent className='space-y-4'>
                          <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4'>
                            <div className='p-4 rounded-lg border bg-gray-50 dark:bg-gray-800'>
                              <p className='text-sm text-muted-foreground mb-1'>
                                Plan Tier
                              </p>
                              <p className='text-xl text-brand-blue dark:text-white'>
                                {currentPlanState.name}
                              </p>
                            </div>
                            <div className='p-4 rounded-lg border bg-gray-50 dark:bg-gray-800'>
                              <p className='text-sm text-muted-foreground mb-1'>
                                {overviewData?.plan?.interval === "annual"
                                  ? "Annual Cost"
                                  : "Monthly Cost"}
                              </p>
                              <p className='text-xl text-brand-blue dark:text-white'>
                                $
                                {typeof currentPlanState.price === "number"
                                  ? overviewData?.plan?.interval === "annual"
                                    ? formatUsd(currentPlanState.price * 12)
                                    : formatUsd(currentPlanState.price)
                                  : formatUsd(Number(currentPlanState.price) || 0)}
                                <span className='text-sm text-muted-foreground'>
                                  {overviewData?.plan?.interval === "annual"
                                    ? " / year"
                                    : " / month"}
                                </span>
                              </p>
                            </div>
                            <div className='p-4 rounded-lg border bg-gray-50 dark:bg-gray-800'>
                              <p className='text-sm text-muted-foreground mb-1'>
                                Renewal Date
                              </p>
                              <p className='text-xl text-brand-blue dark:text-white'>
                                {currentPlanState.expiresOn}
                              </p>
                            </div>
                            {overviewData?.seats != null && (
                              <>
                                <div className='p-4 rounded-lg border bg-gray-50 dark:bg-gray-800'>
                                  <p className='text-sm text-muted-foreground mb-1'>
                                    Users
                                  </p>
                                  <p className='text-xl text-brand-blue dark:text-white'>
                                    {overviewData.seats.used} /{" "}
                                    {overviewData.seats.limit}
                                  </p>
                                </div>
                                <div className='p-4 rounded-lg border bg-gray-50 dark:bg-gray-800'>
                                  <p className='text-sm text-muted-foreground mb-1'>
                                    Payment method
                                  </p>
                                  <p className='text-xl text-brand-blue dark:text-white'>
                                    {typeof overviewData?.billing
                                      ?.payment_method === "object" &&
                                    overviewData?.billing?.payment_method !==
                                      null
                                      ? `${
                                          (
                                            overviewData.billing
                                              .payment_method as any
                                          ).brand || "Card"
                                        } •••• ${
                                          (
                                            overviewData.billing
                                              .payment_method as any
                                          ).last4 || ""
                                        }`
                                      : overviewData?.billing?.payment_method ||
                                        "None on file"}
                                  </p>
                                </div>
                              </>
                            )}
                          </div>
                          {overviewData?.plan?.features?.length ? (
                            <div className='rounded-lg border bg-gray-50 dark:bg-gray-800 p-3'>
                              <p className='text-sm text-muted-foreground mb-2'>
                                Plan features
                              </p>
                              <ul className='flex flex-wrap gap-2'>
                                {overviewData.plan.features.map((f, i) => (
                                  <li
                                    key={i}
                                    className='inline-flex items-center gap-1 text-sm'
                                  >
                                    <Check className='w-4 h-4 text-brand-teal' />
                                    {f}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ) : null}
                          <div className='flex gap-3'>
                            <Button
                              onClick={() => setChangePlanDialogOpen(true)}
                              className='bg-brand-blue hover:bg-brand-blue/90 text-white'
                            >
                              Change Plan
                            </Button>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Usage Metrics — combined plan + addon, with breakdown */}
                      <div className='grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6'>
                        {/* Scans Usage */}
                        <Card className='bg-white dark:bg-[oklch(0.205_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)]'>
                          <CardHeader>
                            <CardTitle className='flex items-center gap-2'>
                              <TrendingUp className='w-5 h-5 text-brand-teal' />
                              Scan Usage
                            </CardTitle>
                            <CardDescription>
                              Combined from plan and add-on packs this period.
                              Scans apply to both PDF and website scans.
                            </CardDescription>
                          </CardHeader>
                          <CardContent className='space-y-3'>
                            <div className='flex items-end gap-2'>
                              <span className='text-3xl text-brand-blue dark:text-white'>
                                {currentPlanState.scansUsed.toLocaleString()}
                              </span>
                              <span className='text-muted-foreground mb-1'>
                                /{" "}
                                {currentPlanState.scansTotal === "unlimited"
                                  ? "unlimited"
                                  : typeof currentPlanState.scansTotal === 'number'
                                  ? currentPlanState.scansTotal.toLocaleString()
                                  : "0"}
                              </span>
                            </div>
                            <Progress
                              value={Math.min(100, scanUsagePercent)}
                              className='h-2'
                            />
                            <div className='flex flex-wrap items-center justify-between gap-2 text-sm'>
                              <span className='text-muted-foreground'>
                                {Math.min(100, scanUsagePercent).toFixed(0)}%
                                used
                              </span>
                              <Button
                                size='sm'
                                variant='link'
                                className='text-brand-teal h-auto p-0'
                                onClick={canPurchase ? () => {
                                  setActiveView("subscriptions");
                                  setActiveSubscriptionTab("addons");
                                } : undefined}
                              >
                                {buyButtonLabel ?? "Buy More"}
                              </Button>
                            </div>
                            {(currentPlanState.scansFromPlan ?? 0) > 0 ||
                            (currentPlanState.scansFromAddon ?? 0) > 0 ? (
                              <p className='text-xs text-muted-foreground'>
                                From plan:{" "}
                                {currentPlanState.scansFromPlan >= 999999
                                  ? "unlimited"
                                  : (
                                      currentPlanState.scansFromPlan ?? 0
                                    ).toLocaleString()}
                                {(currentPlanState.scansFromAddon ?? 0) > 0 &&
                                  currentPlanState.scansFromPlan < 999999 && (
                                    <>
                                      {" "}
                                      · From add-on:{" "}
                                      {(
                                        currentPlanState.scansFromAddon ?? 0
                                      ).toLocaleString()}
                                    </>
                                  )}
                              </p>
                            ) : null}
                            {scanUsagePercent > 80 && (
                              <div className='flex items-start gap-2 p-3 bg-orange-50 dark:bg-orange-950/20 rounded-lg'>
                                <AlertCircle className='w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0' />
                                <p className='text-sm text-orange-900 dark:text-orange-200'>
                                  You've used over 80% of your scans. Consider
                                  upgrading.
                                </p>
                              </div>
                            )}
                          </CardContent>
                        </Card>

                        {/* AI Credits Usage — shown as used with donut chart */}
                        <Card className='bg-white dark:bg-[oklch(0.205_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)]'>
                          <CardHeader>
                            <CardTitle className='flex items-center gap-2'>
                              <Zap className='w-5 h-5 text-purple-600' />
                              AI Credits
                            </CardTitle>
                            <CardDescription>
                              Combined from plan and add-on packs
                            </CardDescription>
                          </CardHeader>
                          <CardContent className='space-y-4'>
                            <div className='flex items-center gap-6'>
                              <div className='flex-shrink-0'>
                                <AiCreditsDonutChart
                                  used={aiCreditsUsedDisplay}
                                  total={currentPlanState.aiCreditsTotal}
                                  percentUsed={aiCreditsPercentUsed}
                                />
                              </div>
                              <div className='flex-1 min-w-0'>
                                <div className='flex items-baseline gap-2'>
                                  <span className='text-3xl text-brand-blue dark:text-white'>
                                    {isNaN(aiCreditsUsedDisplay)
                                      ? 0
                                      : aiCreditsUsedDisplay.toLocaleString()}
                                  </span>
                                  <span className='text-muted-foreground'>
                                    /{" "}
                                    {currentPlanState.aiCreditsTotal > 0
                                      ? currentPlanState.aiCreditsTotal.toLocaleString()
                                      : "unlimited"}{" "}
                                    used
                                  </span>
                                </div>
                                <p className='text-sm text-muted-foreground mt-1'>
                                  {currentPlanState.aiCreditsTotal > 0 &&
                                  !isNaN(aiCreditsPercentUsed)
                                    ? `${aiCreditsPercentUsed.toFixed(0)}% used`
                                    : "0% used"}
                                </p>
                                <p className='text-xs text-muted-foreground mt-0.5'>
                                  Plan resets {currentPlanState.expiresOn}
                                </p>
                              </div>
                            </div>
                            {(currentPlanState.aiFromPlan ?? 0) > 0 ||
                            (currentPlanState.aiFromAddon ?? 0) > 0 ? (
                              <p className='text-xs text-muted-foreground pt-2 border-t border-gray-100 dark:border-gray-800'>
                                From plan:{" "}
                                {(
                                  currentPlanState.aiFromPlan ?? 0
                                ).toLocaleString()}
                                {(currentPlanState.aiFromAddon ?? 0) > 0 && (
                                  <>
                                    {" "}
                                    · From add-on:{" "}
                                    {(
                                      currentPlanState.aiFromAddon ?? 0
                                    ).toLocaleString()}
                                  </>
                                )}
                              </p>
                            ) : null}
                          </CardContent>
                        </Card>
                      </div>

                      {/* Active Add-ons */}
                      <Card className='bg-white dark:bg-[oklch(0.205_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)]'>
                        <CardHeader>
                          <CardTitle className='flex items-center gap-2'>
                            <Plug className='w-5 h-5 text-brand-blue' />
                            Active Add-ons
                          </CardTitle>
                          <CardDescription>
                            {activeAddons.length} active integration
                            {activeAddons.length !== 1 ? "s" : ""}
                          </CardDescription>
                        </CardHeader>
                        <CardContent className='space-y-3'>
                          {activeAddons.slice(0, 3).map((addon, index) => (
                            <div
                              key={index}
                              className='flex items-center justify-between p-2 rounded-lg border bg-gray-50 dark:bg-gray-800'
                            >
                              <div className='flex items-center gap-2'>
                                <div className='w-2 h-2 rounded-full bg-green-500' />
                                <span className='text-sm'>{addon.name}</span>
                              </div>
                              <span className='text-sm text-muted-foreground'>
                                ${formatUsd(Number(addon.price))} / mo
                              </span>
                            </div>
                          ))}
                          <Button
                            variant='outline'
                            size='sm'
                            className='w-full mt-2'
                            onClick={() => {
                              setActiveView("subscriptions");
                              setActiveSubscriptionTab("addons");
                            }}
                          >
                            <Plus className='w-4 h-4 mr-2' />
                            Manage Add-ons
                          </Button>
                        </CardContent>
                      </Card>
                    </>
                  )}
                </div>
              )}

              {/* MY SUBSCRIPTIONS - data from GET /api/billing/subscriptions */}
              {activeView === "subscriptions" && (
                <>
                  {subscriptionsLoading ? (
                    <div className='space-y-6'>
                      <div className='flex gap-2'>
                        <Skeleton className='h-10 w-28' />
                        <Skeleton className='h-10 w-24' />
                        <Skeleton className='h-10 w-20' />
                      </div>
                      <Card className='bg-white dark:bg-[oklch(0.205_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)]'>
                        <CardHeader>
                          <div className='flex items-start justify-between'>
                            <div className='space-y-2'>
                              <Skeleton className='h-6 w-56' />
                              <Skeleton className='h-4 w-72' />
                            </div>
                            <Skeleton className='h-6 w-20 rounded-full' />
                          </div>
                        </CardHeader>
                        <CardContent className='space-y-4'>
                          <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4'>
                            {[1, 2, 3, 4, 5, 6].map((i) => (
                              <div key={i} className='space-y-2'>
                                <Skeleton className='h-4 w-24' />
                                <Skeleton className='h-6 w-32' />
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  ) : (
                    <Tabs
                      value={activeSubscriptionTab}
                      onValueChange={setActiveSubscriptionTab}
                      className='w-full'
                    >
                      <TabsList>
                        <TabsTrigger value='accessibility'>
                          Accessibility
                        </TabsTrigger>
                        <TabsTrigger value='compliances'>
                          Compliances
                        </TabsTrigger>
                        <TabsTrigger value='support'>
                          Support
                        </TabsTrigger>
                        <TabsTrigger value='addons'>Add-ons</TabsTrigger>
                      </TabsList>

                      {/* TAB 1: ACCESSIBILITY (from GET /api/billing/subscriptions .accessibility) */}
                      <TabsContent
                        value='accessibility'
                        className='space-y-6 mt-6'
                      >
                        <Card className='bg-white dark:bg-[oklch(0.205_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)]'>
                          <CardHeader>
                            <div className='flex items-center justify-between'>
                              <div>
                                <CardTitle>
                                  Accessibility Subscription
                                </CardTitle>
                                <CardDescription>
                                  Your base accessibility scanning plan
                                </CardDescription>
                              </div>
                              {subscriptionsData?.accessibility && (
                                <div className='flex items-center gap-2'>
                                  <span className='text-sm text-muted-foreground'>
                                    Auto Renew
                                  </span>
                                  <Switch
                                    checked={
                                      subscriptionsData.accessibility.auto_renew
                                    }
                                    onCheckedChange={handleToggleAutoRenewal}
                                  />
                                </div>
                              )}
                            </div>
                          </CardHeader>
                          <CardContent className='space-y-4'>
                            {subscriptionsData?.accessibility ? (
                              <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4'>
                                <div>
                                  <p className='text-sm text-muted-foreground mb-1'>
                                    Plan Name
                                  </p>
                                  <p className='text-brand-blue dark:text-white'>
                                    {subscriptionsData.accessibility.plan.name}
                                  </p>
                                </div>
                                <div>
                                  <p className='text-sm text-muted-foreground mb-1'>
                                    Price
                                  </p>
                                  <p className='text-brand-blue dark:text-white'>
                                    $
                                    {
                                      subscriptionsData.accessibility.plan
                                        .price_amount
                                    }
                                    /
                                    {
                                      subscriptionsData.accessibility.plan
                                        .interval
                                    }
                                  </p>
                                </div>
                                <div>
                                  <p className='text-sm text-muted-foreground mb-1'>
                                    Status
                                  </p>
                                  <Badge className='bg-brand-teal text-white'>
                                    {subscriptionsData.accessibility.status}
                                  </Badge>
                                </div>
                                <div>
                                  <p className='text-sm text-muted-foreground mb-1'>
                                    Period End
                                  </p>
                                  <p className='text-brand-blue dark:text-white'>
                                    {formatSubscriptionDate(
                                      subscriptionsData.accessibility
                                        .current_period_end
                                    )}
                                  </p>
                                </div>
                                <div>
                                  <p className='text-sm text-muted-foreground mb-1'>
                                    Scans Included
                                  </p>
                                  <p className='text-brand-blue dark:text-white'>
                                    {currentPlanState.scansTotal === "unlimited"
                                      ? "unlimited"
                                      : typeof currentPlanState.scansTotal === 'number'
                                      ? currentPlanState.scansTotal.toLocaleString()
                                      : "0"}{" "}
                                    / month
                                  </p>
                                </div>
                                <div>
                                  <p className='text-sm text-muted-foreground mb-1'>
                                    AI Credits
                                  </p>
                                  <p className='text-brand-blue dark:text-white'>
                                    {currentPlanState.aiCreditsTotal > 0
                                      ? currentPlanState.aiCreditsTotal.toLocaleString()
                                      : "unlimited"}{" "}
                                    / month
                                  </p>
                                </div>
                              </div>
                            ) : (
                              <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4'>
                                <div>
                                  <p className='text-sm text-muted-foreground mb-1'>
                                    Plan Name
                                  </p>
                                  <p className='text-brand-blue dark:text-white'>
                                    {currentPlanState.name}
                                  </p>
                                </div>
                                <div>
                                  <p className='text-sm text-muted-foreground mb-1'>
                                    Price
                                  </p>
                                  <p className='text-brand-blue dark:text-white'>
                                    ${formatUsd(Number(currentPlanState.price))} / {currentPlanState.period}
                                  </p>
                                </div>
                                <div>
                                  <p className='text-sm text-muted-foreground mb-1'>
                                    Status
                                  </p>
                                  <Badge className='bg-brand-teal text-white'>
                                    Active
                                  </Badge>
                                </div>
                                <div>
                                  <p className='text-sm text-muted-foreground mb-1'>
                                    Renewal Date
                                  </p>
                                  <p className='text-brand-blue dark:text-white'>
                                    {currentPlanState.expiresOn}
                                  </p>
                                </div>
                                <div>
                                  <p className='text-sm text-muted-foreground mb-1'>
                                    Scans Included
                                  </p>
                                  <p className='text-brand-blue dark:text-white'>
                                    {currentPlanState.scansTotal === "unlimited"
                                      ? "unlimited"
                                      : typeof currentPlanState.scansTotal === 'number'
                                      ? currentPlanState.scansTotal.toLocaleString()
                                      : "0"}{" "}
                                    / month
                                  </p>
                                </div>
                                <div>
                                  <p className='text-sm text-muted-foreground mb-1'>
                                    AI Credits
                                  </p>
                                  <p className='text-brand-blue dark:text-white'>
                                    {currentPlanState.aiCreditsTotal.toLocaleString()}{" "}
                                    / month
                                  </p>
                                </div>
                              </div>
                            )}
                            <div className='flex gap-3 pt-4 border-t'>
                              <Button
                                onClick={() => setChangePlanDialogOpen(true)}
                                className='bg-brand-blue hover:bg-brand-blue/90 text-white'
                              >
                                Change Plan
                              </Button>
                              <Button
                                variant='outline'
                                onClick={handleCancelSubscription}
                                className='text-red-600 border-red-600 hover:bg-red-50'
                              >
                                Cancel Plan
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      </TabsContent>

                      {/* TAB 2: COMPLIANCES (from overview compliance_modules + available_addons) */}
                      <TabsContent
                        value='compliances'
                        className='space-y-6 mt-6'
                      >
                        {purchasedCompliance.length > 0 ? (
                          <Card className='bg-white dark:bg-[oklch(0.205_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)]'>
                            <CardHeader>
                              <CardTitle className='flex items-center gap-2'>
                                <Shield className='w-5 h-5 text-brand-blue' />
                                Your compliance modules
                              </CardTitle>
                              <CardDescription>
                                Active compliance add-ons from your subscription
                              </CardDescription>
                            </CardHeader>
                            <CardContent className='space-y-3'>
                              {purchasedCompliance.map((mod, index) => {
                                const priceAmount = parseFloat(mod.price_amount ?? "0");
                                const intervalLabel =
                                  mod.interval === "annual"
                                    ? "annual"
                                    : mod.interval === "monthly"
                                    ? "monthly"
                                    : mod.interval === "one_time"
                                    ? "one-time"
                                    : mod.interval ?? "";
                                return (
                                  <div
                                    key={mod.code ?? index}
                                    className='flex items-center justify-between p-3 rounded-lg border bg-gray-50 dark:bg-gray-800'
                                  >
                                    <div>
                                      <p className='text-brand-blue dark:text-white font-medium'>
                                        {mod.display_name ?? mod.code}
                                      </p>
                                      <p className='text-sm text-muted-foreground'>
                                        {priceAmount > 0 && (
                                          <>${formatUsd(priceAmount)} / {intervalLabel}</>
                                        )}
                                        {mod.current_period_end && (
                                          <>{priceAmount > 0 ? " · " : ""}Period ends {formatSubscriptionDate(mod.current_period_end)}</>
                                        )}
                                        {mod.source === "plan" && " (from plan)"}
                                      </p>
                                    </div>
                                    <Badge className='bg-brand-teal text-white'>
                                      Active
                                    </Badge>
                                  </div>
                                );
                              })}
                            </CardContent>
                          </Card>
                        ) : (
                          <Card className='bg-white border-gray-200 p-8'>
                            <div className='text-center'>
                              <Shield className='w-12 h-12 text-muted-foreground mx-auto mb-4' />
                              <h3 className='text-lg mb-2'>
                                No Compliance Modules Active
                              </h3>
                              <p className='text-sm text-muted-foreground mb-4'>
                                Add compliance modules to integrate with
                                healthcare, financial, or workforce systems
                              </p>
                            </div>
                          </Card>
                        )}

                        {/* Available Compliance Modules (from available_addons) */}
                        {availableComplianceAddons.length > 0 && (
                          <Card className='bg-white dark:bg-[oklch(0.205_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)]'>
                            <CardHeader>
                              <CardTitle>Available Compliance Modules</CardTitle>
                              <CardDescription>
                                Add compliance modules to your subscription
                              </CardDescription>
                            </CardHeader>
                            <CardContent className='space-y-3'>
                              <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4'>
                                {availableComplianceAddons.map((addon) => {
                                  const priceAmount = parseFloat(
                                    String(addon.price_amount ?? 0)
                                  );
                                  const intervalLabel =
                                    addon.interval === "annual"
                                      ? "/year"
                                      : addon.interval === "monthly"
                                      ? "/month"
                                      : "";
                                  return (
                                    <Card
                                      key={addon.id}
                                      className='bg-white dark:bg-[oklch(0.205_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)]'
                                    >
                                      <CardContent className='p-4'>
                                        <div className='flex items-start gap-3 mb-3'>
                                          <Shield className='w-5 h-5 text-brand-blue mt-0.5' />
                                          <div>
                                            <h4 className='text-brand-blue dark:text-white mb-1'>
                                              {addon.name}
                                            </h4>
                                            <p className='text-sm text-muted-foreground mb-2'>
                                              {(addon.features ?? [])[0] ??
                                                "Compliance module"}
                                            </p>
                                            <div className='mb-1'>
                                              <p className='text-lg text-brand-blue dark:text-white'>
                                                ${formatUsd(priceAmount)}{" "}{intervalLabel}
                                              </p>
                                            </div>
                                          </div>
                                        </div>
                                        <Button
                                          size='sm'
                                          className='w-full bg-brand-blue hover:bg-brand-blue/90 text-white'
                                          onClick={() =>
                                            handlePurchaseAddon(addon)
                                          }
                                        >
                                          <ShoppingBag className='w-4 h-4 mr-2' />
                                          Purchase
                                        </Button>
                                      </CardContent>
                                    </Card>
                                  );
                                })}
                              </div>
                            </CardContent>
                          </Card>
                        )}
                      </TabsContent>

                      {/* TAB 3: SUPPORT — purchased and available support */}
                      <TabsContent value='support' className='space-y-6 mt-6'>
                        {purchasedSupport.length > 0 ? (
                          <Card className='bg-white dark:bg-[oklch(0.205_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)]'>
                            <CardHeader>
                              <CardTitle className='flex items-center gap-2'>
                                <Headphones className='w-5 h-5 text-brand-blue' />
                                Your support packages
                              </CardTitle>
                              <CardDescription>
                                Active support add-ons from your subscription
                              </CardDescription>
                            </CardHeader>
                            <CardContent className='space-y-3'>
                              {purchasedSupport.map((pkg, i) => {
                                const priceAmount = parseFloat(pkg.price_amount ?? "0");
                                const intervalLabel =
                                  pkg.interval === "annual"
                                    ? "annual"
                                    : pkg.interval === "monthly"
                                    ? "monthly"
                                    : pkg.interval === "one_time"
                                    ? "one-time"
                                    : pkg.interval ?? "";
                                return (
                                  <div
                                    key={pkg.code ?? i}
                                    className='flex items-center justify-between p-3 rounded-lg border bg-gray-50 dark:bg-gray-800'
                                  >
                                    <div>
                                      <p className='text-brand-blue dark:text-white font-medium'>
                                        {pkg.display_name ?? pkg.code}
                                        {pkg.source === "plan" && " (from plan)"}
                                      </p>
                                      <p className='text-sm text-muted-foreground'>
                                        {priceAmount > 0 && (
                                          <>${formatUsd(priceAmount)} / {intervalLabel}</>
                                        )}
                                        {pkg.current_period_end && (
                                          <>{priceAmount > 0 ? " · " : ""}Period ends {formatSubscriptionDate(pkg.current_period_end)}</>
                                        )}
                                      </p>
                                    </div>
                                    <Badge className='bg-brand-teal text-white'>
                                      Active
                                    </Badge>
                                  </div>
                                );
                              })}
                            </CardContent>
                          </Card>
                        ) : (
                          <Card className='bg-white dark:bg-[oklch(0.205_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)] p-8'>
                            <div className='text-center'>
                              <Headphones className='w-12 h-12 text-muted-foreground mx-auto mb-4' />
                              <h3 className='text-lg mb-2'>No Support Packages Active</h3>
                              <p className='text-sm text-muted-foreground mb-4'>
                                Add support packages for priority assistance and professional services
                              </p>
                            </div>
                          </Card>
                        )}

                        {/* Available Support Packages */}
                        {availableSupportAddons.length > 0 && (
                          <Card className='bg-white dark:bg-[oklch(0.205_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)]'>
                            <CardHeader>
                              <CardTitle>Available Support Packages</CardTitle>
                              <CardDescription>
                                Add support packages to your subscription
                              </CardDescription>
                            </CardHeader>
                            <CardContent className='space-y-3'>
                              <div className='grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4'>
                                {availableSupportAddons.map((addon) => {
                                  const priceAmount = parseFloat(String(addon.price_amount ?? 0));
                                  const intervalLabel =
                                    addon.interval === "one_time"
                                      ? "one-time"
                                      : addon.interval === "monthly"
                                      ? "/month"
                                      : addon.interval === "annual"
                                      ? "/year"
                                      : "";
                                  return (
                                    <Card
                                      key={addon.id}
                                      className='bg-white dark:bg-[oklch(0.205_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)]'
                                    >
                                      <CardContent className='p-4'>
                                        <div className='flex items-start gap-3 mb-3'>
                                          <Headphones className='w-5 h-5 text-brand-blue mt-0.5' />
                                          <div>
                                            <h4 className='text-brand-blue dark:text-white mb-1'>
                                              {addon.name}
                                            </h4>
                                            <p className='text-sm text-muted-foreground mb-2'>
                                              {(addon.features ?? [])[0] ?? "Support package"}
                                            </p>
                                            <div className='mb-1'>
                                              <p className='text-lg text-brand-blue dark:text-white'>
                                                ${formatUsd(priceAmount)}{" "}{intervalLabel}
                                              </p>
                                            </div>
                                          </div>
                                        </div>
                                        <Button
                                          size='sm'
                                          className='w-full bg-brand-blue hover:bg-brand-blue/90 text-white'
                                          onClick={() => handlePurchaseAddon(addon)}
                                        >
                                          <ShoppingBag className='w-4 h-4 mr-2' />
                                          Purchase
                                        </Button>
                                      </CardContent>
                                    </Card>
                                  );
                                })}
                              </div>
                            </CardContent>
                          </Card>
                        )}
                      </TabsContent>

                      {/* TAB 4: ADD-ONS — connectors, credits */}
                      <TabsContent value='addons' className='space-y-6 mt-6'>
                        {/* Credit add-on purchases (addon-only; expire with plan) */}
                        {(overviewData?.credit_addon_purchases?.length ?? 0) >
                          0 && overviewData?.credit_addon_purchases ? (
                          <Card className='bg-white dark:bg-[oklch(0.205_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)]'>
                            <CardHeader>
                              <CardTitle className='flex items-center gap-2'>
                                <ShoppingBag className='w-5 h-5 text-brand-blue' />
                                Credit add-on purchases
                              </CardTitle>
                              <CardDescription>
                                Add-on packs only; these expire with your plan
                                renewal
                              </CardDescription>
                            </CardHeader>
                            <CardContent className='space-y-3'>
                              {overviewData.credit_addon_purchases.map(
                                (p, i) => {
                                  const isAi =
                                    p.credit_key === "ai_credits_balance" ||
                                    p.addon?.category === "ai_credits" ||
                                    /ai\s*credit/i.test(
                                      p.addon?.name ?? ""
                                    );
                                  const isScan =
                                    p.credit_key === "scan_credits_balance" ||
                                    p.addon?.category === "scan_credits" ||
                                    /scan\s*credit/i.test(
                                      p.addon?.name ?? ""
                                    );
                                  return (
                                    <div
                                      key={p.addon?.id ?? i}
                                      className='flex items-center justify-between p-3 rounded-lg border bg-gray-50 dark:bg-gray-800'
                                    >
                                      <div>
                                        <p className='font-medium text-brand-blue dark:text-white'>
                                          {p.addon?.name ?? "Credit pack"}
                                        </p>
                                        <p className='text-sm text-muted-foreground'>
                                          {p.purchases_count} purchase
                                          {p.purchases_count !== 1
                                            ? "s"
                                            : ""} ·{" "}
                                          {p.total_purchased.toLocaleString()}{" "}
                                          total
                                        </p>
                                      </div>
                                      <div className='flex items-center gap-3'>
                                        <div className='text-right'>
                                          <p className='text-xl text-brand-teal'>
                                            {p.left.toLocaleString()} left
                                          </p>
                                          <p className='text-xs text-muted-foreground'>
                                            add-on only
                                          </p>
                                        </div>
                                        {(isAi || isScan) && (
                                          <Button
                                            size='sm'
                                            variant='outline'
                                            className='shrink-0'
                                            onClick={() =>
                                              isAi
                                                ? setAiCreditsPaymentDialogOpen(
                                                    true
                                                  )
                                                : setScanCreditsPaymentDialogOpen(
                                                    true
                                                  )
                                            }
                                          >
                                            Buy more
                                          </Button>
                                        )}
                                      </div>
                                    </div>
                                  );
                                }
                              )}
                            </CardContent>
                          </Card>
                        ) : null}

                        {/* AI Credits Section — add-on purchase option; balance from addon shown above when present */}
                        <Card className='bg-white dark:bg-[oklch(0.205_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)]'>
                          <CardHeader>
                            <div className='flex items-center justify-between'>
                              <div>
                                <CardTitle className='flex items-center gap-2'>
                                  <Sparkles className='w-5 h-5 text-purple-600' />
                                  AI Credits
                                </CardTitle>
                                <CardDescription>
                                  Add-on AI credit packs; they expire with your
                                  plan
                                </CardDescription>
                              </div>
                              <Button
                                onClick={() =>
                                  setAiCreditsPaymentDialogOpen(true)
                                }
                                className='bg-[#FF6B35] hover:bg-[#FF6B35]/90 text-white'
                              >
                                <Plus className='h-4 w-4 mr-2' />
                                Purchase Credits
                              </Button>
                            </div>
                          </CardHeader>
                          <CardContent className='space-y-6'>
                            {(() => {
                              const aiAddon =
                                overviewData?.credit_addon_purchases?.find(
                                  (p) =>
                                    p.credit_key === "ai_credits_balance" ||
                                    p.addon?.category === "ai_credits"
                                );
                              const aiAddonLeft = aiAddon?.left ?? 0;
                              return aiAddon ? (
                                <div className='p-6 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-lg border border-purple-200 dark:border-purple-800'>
                                  <div className='flex items-center justify-between'>
                                    <div>
                                      <p className='text-sm text-muted-foreground mb-1'>
                                        Add-on balance (expires with plan)
                                      </p>
                                      <p className='text-4xl text-brand-blue dark:text-white'>
                                        {aiAddonLeft.toLocaleString()}
                                      </p>
                                      <p className='text-sm text-muted-foreground mt-1'>
                                        {aiAddon.total_purchased.toLocaleString()}{" "}
                                        purchased ·{" "}
                                        {aiAddon.left.toLocaleString()}{" "}
                                        remaining
                                      </p>
                                    </div>
                                    <div className='text-right'>
                                      <div className='w-20 h-20 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center shadow-lg'>
                                        <Sparkles className='w-10 h-10 text-purple-600' />
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              ) : (
                                <div className='p-6 rounded-lg border bg-gray-50 dark:bg-gray-800'>
                                  <p className='text-sm text-muted-foreground mb-2'>
                                    No AI credit add-on packs yet. Purchase
                                    add-on credits below; they expire with your
                                    plan.
                                  </p>
                                  <Button
                                    onClick={() =>
                                      setAiCreditsPaymentDialogOpen(true)
                                    }
                                    variant='outline'
                                    size='sm'
                                  >
                                    <Plus className='h-4 w-4 mr-2' />
                                    Purchase AI Credits
                                  </Button>
                                </div>
                              );
                            })()}
                          </CardContent>
                        </Card>

                        {/* Scan Credits Section — add-on only; expires with plan */}
                        <Card className='bg-white dark:bg-[oklch(0.205_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)]'>
                          <CardHeader>
                            <div className='flex items-center justify-between'>
                              <div>
                                <CardTitle className='flex items-center gap-2'>
                                  <Activity className='w-5 h-5 text-brand-teal' />
                                  Scan Credits
                                </CardTitle>
                                <CardDescription>
                                  Add-on scan credit packs, they expire with
                                  your plan
                                </CardDescription>
                              </div>
                              <Button
                                onClick={() =>
                                  setScanCreditsPaymentDialogOpen(true)
                                }
                                className='bg-[#FF6B35] hover:bg-[#FF6B35]/90 text-white'
                              >
                                <Plus className='h-4 w-4 mr-2' />
                                Purchase Credits
                              </Button>
                            </div>
                          </CardHeader>
                          <CardContent className='space-y-6'>
                            {(() => {
                              const scanAddon =
                                overviewData?.credit_addon_purchases?.find(
                                  (p) =>
                                    p.credit_key === "scan_credits_balance" ||
                                    p.addon?.category === "credits"
                                );
                              const scanAddonLeft = scanAddon?.left ?? 0;
                              return scanAddon ? (
                                <div className='p-6 bg-gradient-to-br from-teal-50 to-cyan-100 dark:from-teal-900/20 dark:to-cyan-800/20 rounded-lg border border-teal-200 dark:border-teal-800'>
                                  <div className='flex items-center justify-between'>
                                    <div>
                                      <p className='text-sm text-muted-foreground mb-1'>
                                        Add-on balance (expires with plan)
                                      </p>
                                      <p className='text-4xl text-brand-blue dark:text-white'>
                                        {scanAddonLeft.toLocaleString()}
                                      </p>
                                      <p className='text-sm text-muted-foreground mt-1'>
                                        {scanAddon.total_purchased.toLocaleString()}{" "}
                                        purchased ·{" "}
                                        {scanAddon.left.toLocaleString()}{" "}
                                        remaining
                                      </p>
                                    </div>
                                    <div className='text-right'>
                                      <div className='w-20 h-20 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center shadow-lg'>
                                        <Activity className='w-10 h-10 text-brand-teal' />
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              ) : (
                                <div className='p-6 rounded-lg border bg-gray-50 dark:bg-gray-800'>
                                  <p className='text-sm text-muted-foreground mb-2'>
                                    No scan credit add-on packs yet. Purchase
                                    add-on credits below; they expire with your
                                    plan.
                                  </p>
                                  <Button
                                    onClick={() =>
                                      setScanCreditsPaymentDialogOpen(true)
                                    }
                                    variant='outline'
                                    size='sm'
                                  >
                                    <Plus className='h-4 w-4 mr-2' />
                                    Purchase Scan Credits
                                  </Button>
                                </div>
                              );
                            })()}
                          </CardContent>
                        </Card>

                        {/* Connectors Section */}
                        <Card className='bg-white dark:bg-[oklch(0.205_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)]'>
                          <CardHeader>
                            <CardTitle className='flex items-center gap-2'>
                              <Plug className='w-5 h-5 text-brand-blue' />
                              Connectors
                            </CardTitle>
                            <CardDescription>
                              Integrate with your favorite tools and platforms
                            </CardDescription>
                          </CardHeader>
                          <CardContent className='space-y-4'>
                            {/* Active Connectors */}
                            {activeAddons
                              .filter((a) => a.type === "connector")
                              .map((addon, index) => (
                                <div
                                  key={index}
                                  className='flex items-center justify-between p-3 rounded-lg border bg-gray-50'
                                >
                                  <div className='flex-1'>
                                    <div className='flex items-center gap-2 mb-1'>
                                      <p className='text-brand-blue dark:text-white'>
                                        {addon.name}
                                      </p>
                                      <Badge className='bg-brand-teal text-white text-xs'>
                                        Active
                                      </Badge>
                                    </div>
                                    <p className='text-sm text-muted-foreground'>
                                      Connector Integration
                                    </p>
                                  </div>
                                  <div className='flex items-center gap-4'>
                                    <div className='text-right'>
                                      <p className='text-brand-blue dark:text-white'>
                                        ${formatUsd(Number(addon.price))} / mo
                                      </p>
                                      <p className='text-xs text-muted-foreground'>
                                        Renews Jan 15
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              ))}

                            <Button
                              onClick={handlePurchaseConnector}
                              className='w-full bg-brand-blue hover:bg-brand-blue/90 text-white'
                            >
                              <Plus className='w-4 h-4 mr-2' />
                              Browse Connectors
                            </Button>
                          </CardContent>
                        </Card>

                      </TabsContent>
                    </Tabs>
                  )}
                </>
              )}

              {/* PRICE CALCULATOR VIEW */}
              {activeView === "calculator" && (
                <div className='space-y-6'>
                  <PricingCalculator overviewData={overviewData ?? undefined} />
                </div>
              )}

              {/* AUTO-RENEWAL VIEW */}
              {activeView === "autorenewal" && (
                <div className='space-y-6'>
                  <AutoRenewalSettings
                    companyId={companyId}
                    subscriptionsData={subscriptionsData}
                    onUpdated={async () => {
                      if (companyId) {
                        const data = await getBillingSubscriptions(companyId);
                        setSubscriptionsData(data);
                      }
                    }}
                  />
                </div>
              )}

              {/* BILLING HISTORY VIEW */}
              {activeView === "history" && canViewBillingHistory(userRole) && (
                <div className='space-y-6'>
                  <Card className='bg-white dark:bg-[oklch(0.205_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)]'>
                    <CardHeader>
                      <CardTitle className='flex items-center gap-2'>
                        <History className='w-5 h-5 text-brand-blue' />
                        Billing History
                      </CardTitle>
                      <CardDescription>
                        Your past transactions and invoices
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className='space-y-3'>
                        {[
                          {
                            date: "Dec 15, 2025",
                            description: "Advanced Plan - Monthly",
                            amount: 1499,
                          },
                          {
                            date: "Nov 15, 2025",
                            description: "Advanced Plan - Monthly",
                            amount: 1499,
                          },
                          {
                            date: "Oct 15, 2025",
                            description: "Advanced Plan - Monthly",
                            amount: 1499,
                          },
                        ].map((invoice, index) => (
                          <div
                            key={index}
                            className='flex items-center justify-between p-3 rounded-lg border bg-gray-50'
                          >
                            <div>
                              <p className='text-sm text-brand-blue dark:text-white'>
                                {invoice.description}
                              </p>
                              <p className='text-xs text-muted-foreground'>
                                {invoice.date}
                              </p>
                            </div>
                            <div className='flex items-center gap-3'>
                              <span className='text-brand-blue dark:text-white'>
                                ${invoice.amount}
                              </span>
                              <Button
                                size='sm'
                                variant='outline'
                                onClick={handleDownloadInvoice}
                              >
                                <Download className='w-4 h-4' />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Dialogs */}
      <ChangePlanDialog
        open={isChangePlanDialogOpen}
        onOpenChange={setChangePlanDialogOpen}
        currentPlan={currentPlanState.planId}
        companyId={companyId}
        onPlanChange={handlePlanChange}
        onEnterprisePlanSelect={(plan) => {
          setSelectedEnterprisePlan(plan);
          setEnterpriseSalesDialogOpen(true);
        }}
      />

      <PaymentDialog
        open={isPaymentDialogOpen}
        onOpenChange={setPaymentDialogOpen}
        selectedPlan={
          typeof selectedPlanForPurchase === "string"
            ? { name: selectedPlanForPurchase, price: "", period: "" }
            : selectedPlanForPurchase
        }
        onPaymentComplete={handlePaymentComplete}
      />

      <CancelSubscriptionDialog
        open={isCancelSubscriptionDialogOpen}
        onOpenChange={setCancelSubscriptionDialogOpen}
        currentPlan={{
          name: currentPlanState.name,
          expiresOn: currentPlanState.expiresOn,
          price: currentPlanState.price,
        }}
        onCancelConfirm={handleCancelConfirm}
      />

      <UpdatePaymentMethodDialog
        open={isUpdatePaymentMethodDialogOpen}
        onOpenChange={setUpdatePaymentMethodDialogOpen}
        onUpdateComplete={handleUpdatePaymentComplete}
      />

      <AutoRenewalConfirmDialog
        open={isAutoRenewalConfirmDialogOpen}
        onOpenChange={setAutoRenewalConfirmDialogOpen}
        action={
          subscriptionsData?.accessibility?.auto_renew ??
          currentPlanState.autoRenewal
            ? "disable"
            : "enable"
        }
        nextChargeDate={
          subscriptionsData?.accessibility?.current_period_end
            ? formatSubscriptionDate(
                subscriptionsData.accessibility.current_period_end
              )
            : currentPlanState.nextChargeDate
        }
        nextChargeAmount={
          subscriptionsData?.accessibility?.plan?.price_amount != null
            ? parseFloat(
                String(subscriptionsData.accessibility.plan.price_amount)
              )
            : currentPlanState.nextChargeAmount
        }
        planName={
          subscriptionsData?.accessibility?.plan?.name ?? currentPlanState.name
        }
        onConfirm={handleAutoRenewalConfirm}
      />

      <PurchaseFeaturesDialog
        open={isPurchaseFeaturesDialogOpen}
        onOpenChange={setPurchaseFeaturesDialogOpen}
        serviceType={selectedServiceType}
        addons={availableSupportAddons}
        companyId={companyId}
        onPurchaseComplete={refetchBillingData}
      />

      <ContactRequestDialog
        open={isContactRequestDialogOpen}
        onOpenChange={setContactRequestDialogOpen}
      />

      {/* AI Credits Purchase Dialog */}
      <PurchaseAICreditsDialog
        open={isAiCreditsPaymentDialogOpen}
        onOpenChange={setAiCreditsPaymentDialogOpen}
        onPurchaseComplete={handleAiCreditsPaymentComplete}
      />

      {/* Scan Credits Purchase Dialog */}
      <PurchaseScanCreditsDialog
        open={isScanCreditsPaymentDialogOpen}
        onOpenChange={setScanCreditsPaymentDialogOpen}
        onPurchaseComplete={handleScanCreditsPaymentComplete}
      />

      {/* Compliance Sales Contact Dialog */}
      {selectedComplianceModule && (
        <ComplianceSalesDialog
          open={isComplianceSalesDialogOpen}
          onOpenChange={setComplianceSalesDialogOpen}
          moduleName={selectedComplianceModule.name}
          priceRange={selectedComplianceModule.priceRange}
        />
      )}

      {/* Enterprise Sales Contact Dialog */}
      {selectedEnterprisePlan && (
        <EnterpriseSalesDialog
          open={isEnterpriseSalesDialogOpen}
          onOpenChange={setEnterpriseSalesDialogOpen}
          planName={selectedEnterprisePlan.name}
          planDescription={selectedEnterprisePlan.description}
        />
      )}

      {/* Purchase Connector Dialog */}
      <PurchaseConnectorDialog
        isOpen={isPurchaseConnectorDialogOpen}
        onClose={() => setPurchaseConnectorDialogOpen(false)}
        availableConnectors={availableConnectorsForDialog}
        activeConnectors={activeConnectorsForDialog}
        companyId={companyId || undefined}
      />
    </>
  );
}
