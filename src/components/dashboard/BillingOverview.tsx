import { Users, CreditCard, Settings, UserPlus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAppSelector } from "../../store/hooks";
import { getBillingOverview } from "../../lib/api/billing";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { Progress } from "../ui/progress";
import { Badge } from "../ui/badge";
import { shouldShowBillingNav } from "../../lib/role-permissions";
import { BILLING_ALL_PERMISSIONS } from "../../lib/permissions";
import { formatUsd } from "../../utils/formatCurrency";

function formatNextBilling(isoDate: string | undefined): string {
  if (!isoDate) return "—";
  try {
    return new Date(isoDate).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return isoDate;
  }
}

function formatPaymentMethod(
  paymentMethod: string | { brand?: string; last4?: string; exp_month?: number; exp_year?: number } | null | undefined
): string {
  if (paymentMethod == null) return "—";
  if (typeof paymentMethod === "string") return paymentMethod;
  const pm = paymentMethod as { brand?: string; last4?: string };
  const parts = [pm.brand, pm.last4 ? `•••• ${pm.last4}` : ""].filter(Boolean);
  return parts.length ? parts.join(" ") : "—";
}

export function BillingOverview() {
  const navigate = useNavigate();
  const userInfo = useAppSelector((state) => state.user.userInfo);
  const companyMembership = userInfo?.company_memberships?.[0];
  const companyId =
    companyMembership?.id ?? (companyMembership as { company_id?: string })?.company_id ?? null;

  // Check if user has billing access (permission_codes from /me or admin)
  const hasBillingPermission =
    userInfo?.project_memberships?.some((pm) =>
      pm.permission_codes?.some((code) => BILLING_ALL_PERMISSIONS.includes(code))
    ) ?? false;
  const hasBillingAccess = shouldShowBillingNav({
    isCompanyAdmin: companyMembership?.is_company_admin ?? false,
    isPlatformSuperAdmin: userInfo?.is_platform_super_admin ?? false,
    hasBillingPermission,
  });

  const { data: overview, isLoading, isError } = useQuery({
    queryKey: ["billing-overview", companyId],
    queryFn: () => getBillingOverview(companyId ?? undefined),
    staleTime: 2 * 60 * 1000,
    enabled: hasBillingAccess, // Only call API if user has billing access
  });

  // Combined usage: plan limit + add-on (balance = addon credits). Plan limit can be number or "unlimited".
  const scanUsed = overview?.usage?.scans?.used ?? 0;
  const scanLimitRaw = overview?.usage?.scans?.limit;
  const scanLimitIsUnlimited =
    scanLimitRaw === "unlimited" ||
    scanLimitRaw === "Unlimited" ||
    (typeof scanLimitRaw === "string" && scanLimitRaw.toLowerCase() === "unlimited");
  const scanFromPlanNum = typeof scanLimitRaw === "number" ? scanLimitRaw : 0;
  const scanFromAddon = overview?.usage?.scans?.balance ?? 0;
  const scanTotalDisplay = scanLimitIsUnlimited ? "unlimited" : scanFromPlanNum + scanFromAddon;
  const scanFromPlanDisplay = scanLimitIsUnlimited ? "unlimited" : scanFromPlanNum;

  const aiUsed = overview?.usage?.ai_credits?.used ?? 0;
  const aiLimitRaw = overview?.usage?.ai_credits?.limit;
  const aiLimitIsUnlimited =
    aiLimitRaw === "unlimited" ||
    aiLimitRaw === "Unlimited" ||
    (typeof aiLimitRaw === "string" && aiLimitRaw.toLowerCase() === "unlimited");
  const aiFromPlanNum = typeof aiLimitRaw === "number" ? aiLimitRaw : 0;
  const aiFromAddon = overview?.usage?.ai_credits?.balance ?? 0;
  const aiTotalDisplay = aiLimitIsUnlimited ? "unlimited" : aiFromPlanNum + aiFromAddon;
  const aiFromPlanDisplay = aiLimitIsUnlimited ? "unlimited" : aiFromPlanNum;
  const aiTotalNumeric = aiLimitIsUnlimited ? 0 : aiFromPlanNum + aiFromAddon;
  const aiUsagePercentageRaw = aiTotalNumeric > 0 ? (aiUsed / aiTotalNumeric) * 100 : 0;
  const aiUsagePercentage = Math.min(100, aiUsagePercentageRaw);

  const planName = overview?.plan?.tier ?? "—";
  const planStatus = overview?.plan?.status ?? "Active";
  const planFeatures = overview?.plan?.features ?? [
    "Unlimited scans",
    "API access",
    "Priority support",
  ];
  const monthlyCost = overview?.plan?.monthly_cost ?? 0;
  const interval = overview?.plan?.interval ?? "monthly";
  const isAnnual = interval === "annual";
  // For yearly plans show amount × 12 (yearly total); for monthly show per month. USA format with space before unit.
  const displayAmount = isAnnual ? monthlyCost * 12 : monthlyCost;
  const periodLabel = isAnnual ? "year" : "month";
  const priceLabel =
    monthlyCost > 0
      ? `$${formatUsd(displayAmount)} / ${periodLabel}`
      : "—";

  const nextBillingDate = formatNextBilling(overview?.plan?.renewal_date);
  const paymentLabel = formatPaymentMethod(overview?.billing?.payment_method);

  if (isLoading) {
    return (
      <div className="mb-8">
        <h2 className="text-2xl mb-6 text-brand-blue dark:text-white">
          Administrative & Billing Overview
        </h2>
        <Card className="p-8 rounded-xl border bg-card">
          <div className="animate-pulse space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-32 rounded-lg bg-muted/50" />
              ))}
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="h-24 rounded bg-muted/50" />
              <div className="h-24 rounded bg-muted/50" />
            </div>
            <div className="flex gap-3">
              <div className="h-10 w-36 rounded bg-muted/50" />
              <div className="h-10 w-32 rounded bg-muted/50" />
            </div>
          </div>
        </Card>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mb-8">
        <h2 className="text-2xl mb-6 text-brand-blue dark:text-white">
          Administrative & Billing Overview
        </h2>
        <Card className="p-8 rounded-xl border bg-card">
          <p className="text-muted-foreground mb-4">
            Unable to load billing overview. You may need to complete onboarding or link a company.
          </p>
          <Button
            onClick={() => navigate("/billing")}
            variant="outline"
            className="border-brand-teal text-brand-teal"
          >
            Go to Billing
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="mb-8">
      <h2 className="text-2xl mb-6 text-brand-blue dark:text-white">
        Administrative & Billing Overview
      </h2>

      <Card className="p-8 rounded-xl border bg-card">
        {/* Statistics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Scan Usage Stat */}
          <div className="relative overflow-hidden rounded-lg bg-gradient-to-br from-brand-blue/5 to-brand-teal/5 dark:from-brand-blue/10 dark:to-brand-teal/10 p-6 border border-brand-blue/10 dark:border-brand-teal/20">
            <div className="flex items-start justify-between mb-3">
              <div className="p-2 rounded-lg bg-brand-blue/10 dark:bg-brand-teal/20">
                <Users className="w-5 h-5 text-brand-blue dark:text-brand-teal" />
              </div>
              <Badge className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-900">
                {planStatus}
              </Badge>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground uppercase tracking-wide">Scan Usage</p>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl text-brand-blue dark:text-white">
                  {scanUsed}
                </span>
                <span className="text-muted-foreground">/ {scanTotalDisplay}</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Covers PDF and website scans
              </p>
              {(scanLimitIsUnlimited || scanFromPlanNum > 0 || scanFromAddon > 0) && (
                <p className="text-xs text-muted-foreground">
                  Plan: {typeof scanFromPlanDisplay === "string" ? scanFromPlanDisplay : scanFromPlanDisplay.toLocaleString()}
                  {scanFromAddon > 0 && ` · Add-on: ${scanFromAddon.toLocaleString()}`}
                </p>
              )}
            </div>
          </div>

          {/* AI Credit Usage Stat */}
          <div className="relative overflow-hidden rounded-lg bg-gradient-to-br from-brand-teal/5 to-brand-cyan/5 dark:from-brand-teal/10 dark:to-brand-cyan/10 p-6 border border-brand-teal/10 dark:border-brand-teal/20">
            <div className="flex items-start justify-between mb-3">
              <div className="p-2 rounded-lg bg-brand-teal/10 dark:bg-brand-teal/20">
                <svg className="w-5 h-5 text-brand-teal" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground uppercase tracking-wide">AI Credit Usage</p>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl text-brand-teal dark:text-brand-teal">
                  {aiUsagePercentage.toFixed(0)}%
                </span>
                <span className="text-muted-foreground text-sm">
                  ({aiUsed.toLocaleString()} / {typeof aiTotalDisplay === "string" ? aiTotalDisplay : aiTotalDisplay.toLocaleString()})
                </span>
              </div>
              <Progress value={aiUsagePercentage} className="h-2" />
              {(aiLimitIsUnlimited || aiFromPlanNum > 0 || aiFromAddon > 0) && (
                <p className="text-xs text-muted-foreground">
                  Plan: {typeof aiFromPlanDisplay === "string" ? aiFromPlanDisplay : aiFromPlanDisplay.toLocaleString()}
                  {aiFromAddon > 0 && ` · Add-on: ${aiFromAddon.toLocaleString()}`}
                </p>
              )}
            </div>
          </div>

          {/* Current Plan Stat */}
          <div className="relative overflow-hidden rounded-lg bg-gradient-to-br from-brand-cyan/5 to-brand-blue/5 dark:from-brand-cyan/10 dark:to-brand-blue/10 p-6 border border-brand-cyan/10 dark:border-brand-cyan/20">
            <div className="flex items-start justify-between mb-3">
              <div className="p-2 rounded-lg bg-brand-cyan/10 dark:bg-brand-cyan/20">
                <CreditCard className="w-5 h-5 text-brand-blue dark:text-brand-cyan" />
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground uppercase tracking-wide">Current Plan</p>
              <div className="text-4xl text-brand-blue dark:text-white">
                {planName}
              </div>
              <p className="text-sm text-muted-foreground pt-1">
                {priceLabel}
              </p>
            </div>
          </div>
        </div>

        {/* Plan Details & Billing Info */}
        <div className="grid md:grid-cols-2 gap-6 mb-6 pb-6 border-b">
          {/* Plan Features */}
          <div>
            <h4 className="text-sm uppercase tracking-wide text-muted-foreground mb-3">Plan Features</h4>
            <ul className="space-y-2">
              {planFeatures.map((feature, idx) => (
                <li
                  key={idx}
                  className="text-sm text-foreground flex items-center gap-2"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-teal" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>

          {/* Billing Details */}
          <div>
            <h4 className="text-sm uppercase tracking-wide text-muted-foreground mb-3">Billing Details</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                <span className="text-sm text-muted-foreground">Next Billing</span>
                <span className="text-sm text-foreground">
                  {nextBillingDate}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                <span className="text-sm text-muted-foreground">Payment Method</span>
                <span className="text-sm text-foreground">
                  {paymentLabel}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button
            onClick={() => navigate("/billing")}
            className="bg-brand-blue hover:bg-brand-blue/90 text-white flex items-center gap-2"
          >
            <Settings className="w-4 h-4" />
            Manage Billing
          </Button>
          <Button
            variant="outline"
            className="border-brand-teal text-brand-teal hover:bg-brand-teal/10 flex items-center gap-2"
            onClick={() => navigate("/billing")}
          >
            <UserPlus className="w-4 h-4" />
            Add Users
          </Button>
        </div>
      </Card>
    </div>
  );
}