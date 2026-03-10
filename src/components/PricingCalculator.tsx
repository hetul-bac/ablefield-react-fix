import { Card, CardHeader, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import {
  Calculator,
  TrendingDown,
  Check,
  Minus,
  Plus,
  Loader2,
} from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import type { ProductType } from "../types/billing";
import {
  getBillingPlans,
  type BillingPlan,
  type BillingOverviewResponse,
  type BillingOverviewAddon,
} from "../lib/api/billing";
import { formatUsd } from "../utils/formatCurrency";

interface PricingTier {
  id: string;
  name: string;
  displayName: string;
  monthlyPrice: number | null;
  annualPrice: number | null;
  scanLimit: number;
  description?: string;
}

interface ComplianceModule {
  id: string;
  name: string;
  annualPrice: number;
}

/** Extract numeric scan limit from plan entitlements (e.g. monthly_scan_volume). */
function getScanLimitFromPlan(plan: BillingPlan): number {
  const ent = plan.entitlements ?? [];
  const scanEnt = ent.find(
    (e) =>
      e.key === "monthly_scan_volume" ||
      e.key === "scan_limit" ||
      (typeof e.key === "string" && e.key.toLowerCase().includes("scan"))
  );
  if (scanEnt != null) {
    const v = scanEnt.value;
    if (typeof v === "number" && v > 0) return v;
    if (typeof v === "string") {
      const n = parseInt(v.replace(/\D/g, ""), 10);
      if (!isNaN(n)) return n;
    }
  }
  return 0;
}

/** Parse annual price from plan (amount in cents or price_amount as string/number). */
function getAnnualPrice(plan: BillingPlan): number | null {
  const amt = plan.amount ?? plan.price_amount;
  if (amt == null) return null;
  let num =
    typeof amt === "string" ? parseFloat(amt.replace(/[^0-9.-]/g, "")) : amt;
  if (isNaN(num)) return null;
  // If amount is in cents (typical for Stripe), convert to dollars
  if (num > 10000) num = num / 100;
  const interval = (plan.interval ?? "").toLowerCase();
  if (interval === "month" || interval === "monthly") num = num * 12;
  return num;
}

/** Build pricing tiers from API plans, sorted by scan limit ascending. */
function buildTiersFromPlans(plans: BillingPlan[]): PricingTier[] {
  const withLimit = plans.map((p) => ({
    plan: p,
    scanLimit: getScanLimitFromPlan(p),
    annualPrice: getAnnualPrice(p),
  }));
  const hasScanLimits = withLimit.some((t) => t.scanLimit > 0);
  const sorted = hasScanLimits
    ? [...withLimit].sort((a, b) => a.scanLimit - b.scanLimit)
    : [...withLimit].sort(
        (a, b) => (a.annualPrice ?? 0) - (b.annualPrice ?? 0)
      );
  return sorted.map(({ plan, scanLimit, annualPrice }) => ({
    id: plan.id,
    name: plan.name,
    displayName: (plan.display_name ?? plan.name) as string,
    monthlyPrice: null,
    annualPrice,
    scanLimit: scanLimit || 999999,
    description: plan.description,
  }));
}

/** Parse addon price_amount to number (dollars). Handles cents if value > 10000. */
function parseAddonPrice(priceAmount: string | number | undefined): number {
  if (priceAmount == null) return 0;
  const num =
    typeof priceAmount === "string"
      ? parseFloat(priceAmount.replace(/[^0-9.-]/g, ""))
      : Number(priceAmount);
  if (isNaN(num)) return 0;
  return num > 10000 ? num / 100 : num;
}

/** Get annual price for an addon (interval can be month/monthly or year/annual). */
function getAddonAnnualPrice(addon: BillingOverviewAddon): number {
  const raw = parseAddonPrice(addon.price_amount);
  const interval = (addon.interval ?? "").toLowerCase();
  if (interval === "month" || interval === "monthly") return raw * 12;
  return raw;
}

/** Build compliance modules from overview available_addons (category === "compliance"). */
function buildComplianceFromOverview(
  availableAddons: BillingOverviewAddon[] | undefined
): ComplianceModule[] {
  if (!availableAddons?.length) return FALLBACK_COMPLIANCE;
  const list = availableAddons.filter(
    (a) => (a.category ?? "").toLowerCase() === "compliance"
  );
  if (list.length === 0) return FALLBACK_COMPLIANCE;
  return list.map((a) => ({
    id: a.id || a.code || "",
    name: a.name || a.code || "Compliance",
    annualPrice: Math.round(getAddonAnnualPrice(a)),
  }));
}

/** Get per-connector annual price from overview (first connector addon). */
function getConnectorUnitPriceAnnual(
  availableAddons: BillingOverviewAddon[] | undefined
): number {
  if (!availableAddons?.length) return 29;
  const connector = availableAddons.find(
    (a) => (a.category ?? "").toLowerCase() === "connector"
  );
  return connector ? Math.round(getAddonAnnualPrice(connector)) : 29;
}

const FALLBACK_COMPLIANCE: ComplianceModule[] = [
  { id: "healthcare", name: "Healthcare/HIPAA", annualPrice: 42500 },
  { id: "financial", name: "Financial/SOX_ITGC", annualPrice: 50000 },
  { id: "workforce", name: "Workforce/DCAA", annualPrice: 37500 },
];

const FALLBACK_TIERS: PricingTier[] = [
  {
    id: "starter",
    name: "Starter",
    displayName: "Starter",
    monthlyPrice: 49,
    annualPrice: 510,
    scanLimit: 50,
  },
  {
    id: "expansion",
    name: "Expansion",
    displayName: "Expansion",
    monthlyPrice: 249,
    annualPrice: 2500,
    scanLimit: 250,
  },
  {
    id: "advanced",
    name: "Advanced",
    displayName: "Advanced",
    monthlyPrice: 1499,
    annualPrice: 15000,
    scanLimit: 1500,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    displayName: "Enterprise",
    monthlyPrice: null,
    annualPrice: null,
    scanLimit: 2000,
  },
  {
    id: "enterprise-plus",
    name: "Enterprise Plus",
    displayName: "Enterprise Plus",
    monthlyPrice: null,
    annualPrice: null,
    scanLimit: 999999,
  },
];

export interface PricingCalculatorProps {
  /** Overview from GET /api/billing/overview (optional). When provided, plans and add-ons use this data. */
  overviewData?: BillingOverviewResponse | null;
}

export function PricingCalculator({ overviewData }: PricingCalculatorProps) {
  const [productType, setProductType] = useState<ProductType>("accessibility");
  const [selectedScans, setSelectedScans] = useState(250);
  const [selectedModules, setSelectedModules] = useState<string[]>([]);
  const [estimatedConnectors, setEstimatedConnectors] = useState(0);
  const [plansFromApi, setPlansFromApi] = useState<BillingPlan[]>([]);
  const [plansLoading, setPlansLoading] = useState(true);

  // Prefer overview.plans when available (e.g. onboarding), else fetch GET /api/billing/plans
  const plansFromOverview = overviewData?.plans ?? [];
  const useOverviewPlans =
    Array.isArray(plansFromOverview) && plansFromOverview.length > 0;

  useEffect(() => {
    if (useOverviewPlans) {
      setPlansLoading(false);
      return;
    }
    let cancelled = false;
    setPlansLoading(true);
    getBillingPlans()
      .then((list) => {
        if (!cancelled) setPlansFromApi(list);
      })
      .catch(() => {
        if (!cancelled) setPlansFromApi([]);
      })
      .finally(() => {
        if (!cancelled) setPlansLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [useOverviewPlans]);

  const plans = useOverviewPlans ? plansFromOverview : plansFromApi;

  const pricingTiers = useMemo(() => {
    if (plans.length > 0) return buildTiersFromPlans(plans as BillingPlan[]);
    return FALLBACK_TIERS;
  }, [plans]);

  const complianceModules = useMemo(
    () => buildComplianceFromOverview(overviewData?.available_addons),
    [overviewData?.available_addons]
  );

  const connectorUnitPriceAnnual = useMemo(
    () => getConnectorUnitPriceAnnual(overviewData?.available_addons),
    [overviewData?.available_addons]
  );

  // Calculate recommended accessibility tier from API-backed tiers
  const getRecommendedTier = () => {
    for (let i = pricingTiers.length - 1; i >= 0; i--) {
      if (selectedScans <= pricingTiers[i].scanLimit) return pricingTiers[i];
    }
    return pricingTiers[pricingTiers.length - 1] ?? pricingTiers[0];
  };

  const recommendedTier = getRecommendedTier();

  const toggleModule = (moduleId: string) => {
    setSelectedModules((prev) =>
      prev.includes(moduleId)
        ? prev.filter((id) => id !== moduleId)
        : [...prev, moduleId]
    );
  };

  // Calculate pricing
  const accessibilityPrice = recommendedTier.annualPrice || 0;
  const compliancePrice = selectedModules.reduce((sum, moduleId) => {
    const module = complianceModules.find((m) => m.id === moduleId);
    return sum + (module?.annualPrice || 0);
  }, 0);
  const connectorsPrice = estimatedConnectors * connectorUnitPriceAnnual;
  const subtotal = accessibilityPrice + compliancePrice + connectorsPrice;

  // Calculate bundle discount if both accessibility and compliance selected
  const bundleDiscount =
    productType === "both" &&
    selectedModules.length > 0 &&
    accessibilityPrice > 0
      ? Math.round(subtotal * 0.15)
      : 0;

  const total = subtotal - bundleDiscount;
  const monthlyAverage = Math.round(total / 12);

  return (
    <div className='space-y-6'>
      <Card className='bg-white dark:bg-[oklch(0.205_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)]'>
        <CardHeader className='pb-0 pt-6'>
          <div className='flex items-center gap-2 mb-1'>
            <Calculator className='w-5 h-5 text-brand-blue dark:text-brand-blue/90' />
            <h3 className='text-brand-blue dark:text-white'>
              Price Calculator
            </h3>
          </div>
          <p className='text-[#717182] dark:text-gray-400'>
            Estimate your monthly costs based on usage
          </p>
        </CardHeader>

        <CardContent className=''>
          {/* Product Type Selector - Pill Style */}
          <div className='mb-6'>
            <div className='bg-[#ececf0] dark:bg-gray-700 p-[3px] rounded-full inline-flex h-[38px]'>
              <button
                onClick={() => setProductType("accessibility")}
                className={`px-[13px] p-[4px] rounded-full transition-all ${
                  productType === "accessibility"
                    ? "bg-white dark:bg-gray-800 text-neutral-950 dark:text-white shadow-sm"
                    : "text-neutral-950 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-gray-700/50"
                }`}
              >
                Accessibility
              </button>
              <button
                onClick={() => setProductType("compliance")}
                className={`px-[13px] py-[6px] rounded-full transition-all ${
                  productType === "compliance"
                    ? "bg-white dark:bg-gray-800 text-neutral-950 dark:text-white shadow-sm"
                    : "text-neutral-950 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-gray-700/50"
                }`}
              >
                Compliances
              </button>
              <button
                onClick={() => setProductType("both")}
                className={`px-[13px] py-[6px] rounded-full transition-all ${
                  productType === "both"
                    ? "bg-white dark:bg-gray-800 text-neutral-950 dark:text-white shadow-sm"
                    : "text-neutral-950 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-gray-700/50"
                }`}
              >
                Both (Save 15%)
              </button>
            </div>
          </div>

          <div className='space-y-6'>
            {/* Accessibility Section */}
            {(productType === "accessibility" || productType === "both") && (
              <div className='p-4 rounded-lg border border-gray-200 dark:border-[oklch(0.269_0_0)] bg-gray-50/50 dark:bg-gray-800/50'>
                <h4 className='text-brand-blue dark:text-white mb-4'>
                  Accessibility Testing
                </h4>

                <div className='mb-4'>
                  <div className='flex items-center justify-between mb-3'>
                    <label className='text-sm text-[#717182] dark:text-gray-400'>
                      Estimated Monthly Scans
                    </label>
                    <span className='text-2xl text-brand-blue dark:text-white'>
                      {selectedScans}
                    </span>
                  </div>
                  <input
                    type='range'
                    min='10'
                    max='2500'
                    step='10'
                    value={selectedScans}
                    onChange={(e) => setSelectedScans(Number(e.target.value))}
                    className='w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-brand-blue'
                  />
                  <div className='flex justify-between text-xs text-[#717182] dark:text-gray-400 mt-2'>
                    <span>10</span>
                    <span>500</span>
                    <span>1,000</span>
                    <span>1,500</span>
                    <span>2,000+</span>
                  </div>
                </div>

                {/* Recommended Tier - from plans API */}
                <div className='p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800'>
                  {plansLoading ? (
                    <div className='flex items-center gap-2 text-brand-blue dark:text-white'>
                      <Loader2 className='w-4 h-4 animate-spin' />
                      <span>Loading plans...</span>
                    </div>
                  ) : (
                    <div className='flex items-center justify-between'>
                      <div>
                        <p className='text-xs text-[#717182] dark:text-gray-400 mb-1'>
                          RECOMMENDED PLAN
                        </p>
                        <p className='text-brand-blue dark:text-white font-medium'>
                          {recommendedTier.displayName}
                        </p>
                        <p className='text-xs text-[#717182] dark:text-gray-400'>
                          {recommendedTier.scanLimit >= 999999
                            ? "Unlimited scans"
                            : `Up to ${recommendedTier.scanLimit} scans/month`}
                        </p>
                      </div>
                      <div className='text-right'>
                        {recommendedTier.annualPrice != null ? (
                          <>
                            <p className='text-2xl text-brand-blue dark:text-white'>
                              $
                              {formatUsd(
                                Math.round(recommendedTier.annualPrice),
                                {
                                  minimumFractionDigits: 0,
                                  maximumFractionDigits: 0,
                                }
                              )}
                            </p>
                            <p className='text-xs text-[#717182] dark:text-gray-400'>
                              / year
                            </p>
                          </>
                        ) : (
                          <Button
                            variant='outline'
                            size='sm'
                            className='text-xs'
                          >
                            Contact Sales
                          </Button>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {selectedScans > 2000 && (
                  <div className='mt-3 p-3 bg-gradient-to-r from-brand-teal/10 to-brand-blue/10 dark:from-brand-teal/20 dark:to-brand-blue/20 rounded-lg border border-brand-teal/20 dark:border-brand-teal/30'>
                    <p className='text-sm text-brand-blue dark:text-white'>
                      💡 <strong>Consider Enterprise Plus</strong> for unlimited
                      scans and maximum capabilities
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Compliance Section */}
            {(productType === "compliance" || productType === "both") && (
              <div className='p-4 rounded-lg border border-gray-200 dark:border-[oklch(0.269_0_0)] bg-gray-50/50 dark:bg-gray-800/50'>
                <h4 className='text-brand-teal dark:text-white mb-4'>
                  Compliance Modules
                </h4>

                <div className='space-y-3'>
                  {complianceModules.map((module) => (
                    <div
                      key={module.id}
                      className={`p-3 rounded-lg border cursor-pointer transition-all ${
                        selectedModules.includes(module.id)
                          ? "border-brand-teal bg-brand-teal/5 dark:bg-brand-teal/10"
                          : "border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-gray-800 hover:border-brand-teal/50"
                      }`}
                      onClick={() => toggleModule(module.id)}
                    >
                      <div className='flex items-center justify-between'>
                        <div className='flex items-center gap-3'>
                          <div
                            className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                              selectedModules.includes(module.id)
                                ? "border-brand-teal bg-brand-teal"
                                : "border-gray-300 dark:border-gray-600"
                            }`}
                          >
                            {selectedModules.includes(module.id) && (
                              <Check className='w-3 h-3 text-white' />
                            )}
                          </div>
                          <div>
                            <p className='text-sm text-brand-blue dark:text-white'>
                              {module.name}
                            </p>
                          </div>
                        </div>
                        <p className='text-sm text-[#717182] dark:text-gray-400'>
                          ${formatUsd(module.annualPrice)} / year
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Connectors Section */}
            <div className='p-4 rounded-lg border border-gray-200 dark:border-[oklch(0.269_0_0)] bg-gray-50/50 dark:bg-gray-800/50'>
              <h4 className='text-[#717182] dark:text-gray-400 mb-4'>
                Connector Add-ons (Optional)
              </h4>

              <div className='flex items-center justify-between'>
                <label className='text-sm text-[#717182] dark:text-gray-400'>
                  Number of Connectors
                </label>
                <div className='flex items-center gap-3'>
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={() =>
                      setEstimatedConnectors(
                        Math.max(0, estimatedConnectors - 1)
                      )
                    }
                    disabled={estimatedConnectors === 0}
                    className='h-8 w-8 p-0'
                  >
                    <Minus className='h-4 w-4' />
                  </Button>
                  <span className='text-xl text-brand-blue dark:text-white w-8 text-center'>
                    {estimatedConnectors}
                  </span>
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={() =>
                      setEstimatedConnectors(estimatedConnectors + 1)
                    }
                    className='h-8 w-8 p-0'
                  >
                    <Plus className='h-4 w-4' />
                  </Button>
                </div>
              </div>

              {estimatedConnectors > 0 && (
                <p className='text-sm text-[#717182] dark:text-gray-400 mt-2'>
                  ${formatUsd(connectorsPrice)} / year total (
                  {estimatedConnectors} × ${formatUsd(connectorUnitPriceAnnual)}{" "}
                  / year each)
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Pricing Summary */}
      <Card className='bg-white dark:bg-[oklch(0.205_0_0)] border-2 border-brand-teal dark:border-brand-teal/70'>
        <CardContent className='pt-6'>
          <h3 className='text-xl text-brand-blue dark:text-white mb-4'>
            Estimated Annual Cost
          </h3>

          <div className='space-y-3'>
            {/* Accessibility Line Item - plan name from API */}
            {(productType === "accessibility" || productType === "both") &&
              accessibilityPrice > 0 && (
                <div className='flex items-center justify-between pb-2'>
                  <span className='text-[#717182] dark:text-gray-400'>
                    {recommendedTier.displayName} Plan
                  </span>
                  <span className='text-brand-blue dark:text-white'>
                    $
                    {formatUsd(Math.round(accessibilityPrice), {
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 0,
                    })}
                  </span>
                </div>
              )}

            {/* Compliance Line Items */}
            {(productType === "compliance" || productType === "both") &&
              selectedModules.length > 0 && (
                <div className='flex items-center justify-between pb-2'>
                  <span className='text-[#717182] dark:text-gray-400'>
                    Compliance Modules ({selectedModules.length})
                  </span>
                  <span className='text-brand-teal dark:text-white'>
                    ${formatUsd(compliancePrice)}
                  </span>
                </div>
              )}

            {/* Connectors Line Item */}
            {estimatedConnectors > 0 && (
              <div className='flex items-center justify-between pb-2'>
                <span className='text-[#717182] dark:text-gray-400'>
                  Connectors ({estimatedConnectors})
                </span>
                <span className='text-[#717182] dark:text-gray-400'>
                  ${formatUsd(connectorsPrice)}
                </span>
              </div>
            )}

            {/* Subtotal */}
            {bundleDiscount > 0 && (
              <div className='flex items-center justify-between pb-2 pt-2 border-t border-gray-200 dark:border-[oklch(0.269_0_0)]'>
                <span className='text-[#717182] dark:text-gray-400'>
                  Subtotal
                </span>
                <span className='text-[#717182] dark:text-gray-400'>
                  ${formatUsd(subtotal)}
                </span>
              </div>
            )}

            {/* Bundle Discount */}
            {bundleDiscount > 0 && (
              <div className='flex items-center justify-between pb-2'>
                <div className='flex items-center gap-2'>
                  <TrendingDown className='w-4 h-4 text-green-600 dark:text-green-400' />
                  <span className='text-green-600 dark:text-green-400'>
                    Bundle Discount (15%)
                  </span>
                </div>
                <span className='text-green-600 dark:text-green-400'>
                  -${formatUsd(bundleDiscount)}
                </span>
              </div>
            )}

            {/* Total */}
            <div className='flex items-center justify-between pt-3 border-t-2 border-brand-teal dark:border-brand-teal/70'>
              <span className='text-lg text-brand-blue dark:text-white'>
                Total Annual Cost
              </span>
              <div className='text-right'>
                <div className='text-3xl text-brand-blue dark:text-white'>
                  ${formatUsd(total)}
                </div>
                <div className='text-sm text-[#717182] dark:text-gray-400'>
                  ${formatUsd(monthlyAverage)} / month
                </div>
              </div>
            </div>
          </div>

          {/* Bundle Savings Message */}
          {bundleDiscount > 0 && (
            <div className='mt-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800'>
              <p className='text-sm text-green-700 dark:text-green-300 text-center'>
                🎉 You're saving ${formatUsd(bundleDiscount)} annually with a
                bundle package!
              </p>
            </div>
          )}

          {/* No Selection Message */}
          {total === 0 && (
            <div className='mt-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-[oklch(0.269_0_0)]'>
              <p className='text-sm text-[#717182] dark:text-gray-400 text-center'>
                Select your requirements above to see pricing
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Contact Sales CTA for Enterprise Plus */}
      {selectedScans > 2000 && (
        <Card className='bg-white dark:bg-[oklch(0.205_0_0)] border-2 border-dashed border-brand-teal dark:border-brand-teal/70'>
          <CardContent className='pt-6'>
            <div className='text-center'>
              <h3 className='text-xl text-brand-blue dark:text-white mb-2'>
                Need Unlimited Scans?
              </h3>
              <p className='text-[#717182] dark:text-gray-400 mb-4'>
                Enterprise Plus includes unlimited scans, unlimited AI credits,
                and white-glove support
              </p>
              <Button className='bg-brand-teal hover:bg-brand-teal/90 text-white'>
                Contact Sales
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
