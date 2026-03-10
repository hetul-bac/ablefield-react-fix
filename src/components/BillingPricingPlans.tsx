import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Check, X, Zap } from "lucide-react";
import { useState } from "react";
import { BookDemoDialog } from "./BookDemoDialog";
import { SparkleIcon } from "./ui/sparkle-icon";
import { TrustBadges } from "./TrustBadges";
import { ComplianceBillingPlans } from "./ComplianceBillingPlans";
import { BundlePricingPlans } from "./BundlePricingPlans";
import type { ProductType } from "../types/billing";

interface PricingTier {
  name: string;
  monthlyPrice: number | null;
  annualPrice: number | null;
  period: string;
  description: string;
  recommended?: boolean;
  aiCreditsMonthly?: number;
  aiCreditsAnnual?: number;
  features: {
    included: string[];
    excluded?: string[];
  };
  cta: {
    text: string;
    variant: "default" | "premium";
  };
}

const pricingTiers: PricingTier[] = [
  {
    name: "Starter",
    monthlyPrice: 49,
    annualPrice: 510,
    period: "/year",
    description:
      "Essential accessibility testing for small teams",
    aiCreditsMonthly: 0,
    aiCreditsAnnual: 0,
    features: {
      included: [
        "Up to 50 scans per month (600/year)",
        "Automated web accessibility scans",
        "PDF accessibility checks",
        "Basic WCAG 2.1 compliance reports",
        "Unlimited users",
        "Email support",
      ],
      excluded: [
        "API access",
        "Compliance connectors (available as add-ons)",
        "AI remediation",
        "Account management",
        "Priority support",
      ],
    },
    cta: {
      text: "Upgrade to Starter",
      variant: "default",
    },
  },
  {
    name: "Expansion",
    monthlyPrice: 249,
    annualPrice: 2500,
    period: "/year",
    description: "Advanced features for growing organizations",
    aiCreditsMonthly: 0,
    aiCreditsAnnual: 0,
    features: {
      included: [
        "Up to 250 scans per month (3,000/year)",
        "Everything in Starter",
        "Manual accessibility testing tools",
        "JIRA & Slack integrations",
        "API access (500 calls/month)",
        "Unlimited users",
        "Standard support",
      ],
      excluded: [
        "AI remediation",
        "Custom ML models",
        "Account management",
        "Compliance connectors (available as add-ons)",
        "Priority support",
      ],
    },
    cta: {
      text: "Upgrade to Expansion",
      variant: "default",
    },
  },
  {
    name: "Advanced",
    monthlyPrice: 1499,
    annualPrice: 15000,
    period: "/year",
    description:
      "Complete compliance and accessibility platform",
    recommended: true,
    aiCreditsMonthly: 5000,
    aiCreditsAnnual: 60000,
    features: {
      included: [
        "Up to 1,500 scans per month (18,000/year)",
        "Everything in Expansion",
        "AI-powered remediation suggestions (5,000 credits/mo)",
        "Full compliance data integration",
        "Evidence versioning & audit trails",
        "PHI/PII automatic classification",
        "HIPAA §164.312 compliance mapping",
        "DCAA compliance monitoring",
        "Unlimited API calls",
        "UiPath automation integration",
        "Power BI analytics",
        "Unlimited users",
        "Priority support",
        "Dedicated account manager",
        "Compliance connectors available as add-ons",
      ],
    },
    cta: {
      text: "Current Plan",
      variant: "premium",
    },
  },
  {
    name: "Enterprise",
    monthlyPrice: null,
    annualPrice: null,
    period: "pricing",
    description: "Tailored solutions for large organizations",
    aiCreditsMonthly: null,
    aiCreditsAnnual: null,
    features: {
      included: [
        "Unlimited scans",
        "Everything in Advanced",
        "Unlimited AI remediation credits",
        "Custom ML models for your domain",
        "Unlimited users",
        "Custom connector development available",
        "White-label options",
        "SLA guarantees",
        "24/7 premium support",
        "Dedicated success team",
        "Custom training & onboarding",
        "Security reviews & compliance audits",
      ],
    },
    cta: {
      text: "Contact Sales",
      variant: "default",
    },
  },
  {
    name: "Enterprise Plus",
    monthlyPrice: null,
    annualPrice: null,
    period: "pricing",
    description: "Maximum capabilities with hands-on support",
    aiCreditsMonthly: null,
    aiCreditsAnnual: null,
    features: {
      included: [
        "Unlimited scans",
        "Everything in Enterprise",
        "Unlimited AI remediation credits",
        "On-premises deployment options",
        "Custom regulatory framework mapping",
        "Dedicated infrastructure",
        "Quarterly executive business reviews",
        "Custom SLA with penalties",
        "Professional services credits",
        "Advanced automation workflows",
        "Custom API endpoints",
        "Multi-region data residency",
      ],
    },
    cta: {
      text: "Contact Sales",
      variant: "default",
    },
  },
];

interface BillingPricingPlansProps {
  onSelectPlan?: (plan: {
    name: string;
    price: string;
    period: string;
  }) => void;
  productType?: ProductType;
}

export function BillingPricingPlans({
  onSelectPlan,
  productType,
}: BillingPricingPlansProps) {
  const [isDemoDialogOpen, setDemoDialogOpen] = useState(false);
  const [dialogTriggerSource, setDialogTriggerSource] =
    useState<"book-demo" | "lets-talk">("book-demo");
  const [billingCycle, setBillingCycle] = useState<
    "monthly" | "annual"
  >("annual");
  const [expandedCards, setExpandedCards] = useState<
    Set<string>
  >(new Set());

  // Calculate price based on billing cycle
  const getPrice = (tier: PricingTier) => {
    if (
      tier.monthlyPrice === null ||
      tier.annualPrice === null
    ) {
      return "Custom";
    }

    if (billingCycle === "monthly") {
      return `$${tier.monthlyPrice}`;
    } else {
      return `$${tier.annualPrice.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
    }
  };

  const getPeriod = (tier: PricingTier) => {
    if (
      tier.monthlyPrice === null ||
      tier.annualPrice === null
    ) {
      return "pricing";
    }
    return billingCycle === "monthly" ? " / month" : " / year";
  };

  const getAICredits = (tier: PricingTier) => {
    if (billingCycle === "monthly") {
      return tier.aiCreditsMonthly;
    }
    return tier.aiCreditsAnnual;
  };

  const getSavingsPercent = (tier: PricingTier) => {
    if (tier.monthlyPrice === null || tier.annualPrice === null)
      return 0;
    const annualAsMonthly = tier.annualPrice / 12;
    const savings =
      ((tier.monthlyPrice - annualAsMonthly) /
        tier.monthlyPrice) *
      100;
    return Math.round(savings);
  };

  const handlePlanSelection = (tier: PricingTier) => {
    if (onSelectPlan) {
      onSelectPlan({
        name: tier.name,
        price: getPrice(tier),
        period: getPeriod(tier),
      });
    }
  };

  const toggleCardExpansion = (tierName: string) => {
    const currentSet = new Set(expandedCards);
    if (currentSet.has(tierName)) {
      currentSet.delete(tierName);
    } else {
      currentSet.add(tierName);
    }
    setExpandedCards(currentSet);
  };

  return (
    <div className="space-y-8">
      {/* Trust Badges */}

      {/* Monthly vs Annual Toggle */}
      <div className="flex justify-center">
        <Card className="p-1.5 inline-flex flex-row items-center gap-2 border-brand-blue/30 bg-white dark:bg-card">
          <button
            onClick={() => setBillingCycle("monthly")}
            className={`px-4 py-1.5 rounded-md transition-all whitespace-nowrap ${
              billingCycle === "monthly"
                ? "bg-brand-blue text-white"
                : "text-muted-foreground hover:text-brand-blue"
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBillingCycle("annual")}
            className={`px-4 py-1.5 rounded-md transition-all whitespace-nowrap ${
              billingCycle === "annual"
                ? "bg-brand-teal text-white"
                : "text-muted-foreground hover:text-brand-teal"
            }`}
          >
            Annual (Save 15%)
          </button>
        </Card>
      </div>

      {/* Pricing Grid - All 5 Plans in One Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {pricingTiers.map((tier) => (
          <Card
            key={tier.name}
            className={`p-4 relative ${
              tier.recommended
                ? "border-2 border-[#FF6B35] shadow-lg"
                : "border border-border"
            }`}
          >
            {tier.recommended && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <Badge className="bg-[#FF6B35] hover:bg-[#FF6B35] text-white border-0 px-3 py-0.5 text-xs">
                  <SparkleIcon className="w-3 h-3 mr-1" />
                  Best
                </Badge>
              </div>
            )}

            {/* Tier Name */}
            <div className="mb-3">
              <h3 className="text-lg text-brand-blue dark:text-white mb-1">
                {tier.name}
              </h3>
              <p className="text-xs text-muted-foreground min-h-[32px]">
                {tier.description}
              </p>
            </div>

            {/* Price */}
            <div className="mb-4">
              <div className="flex items-baseline gap-1">
                <span className="text-2xl text-brand-blue dark:text-white">
                  {getPrice(tier)}
                </span>
                <span className="text-xs text-muted-foreground">
                  {getPeriod(tier)}
                </span>
              </div>
              {billingCycle === "annual" &&
                getSavingsPercent(tier) > 0 && (
                  <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                    Save {getSavingsPercent(tier)}%
                  </p>
                )}
            </div>

            {/* CTA Button */}
            <Button
              className={`w-full mb-4 text-sm ${
                tier.cta.variant === "premium"
                  ? "bg-brand-blue hover:bg-brand-blue/90 text-white"
                  : "bg-brand-blue hover:bg-brand-blue/90 text-white"
              }`}
              onClick={() => {
                if (
                  tier.cta.text === "Book a Demo" ||
                  tier.cta.text === "Contact Sales"
                ) {
                  setDemoDialogOpen(true);
                  setDialogTriggerSource("lets-talk");
                } else {
                  handlePlanSelection(tier);
                }
              }}
              disabled={tier.cta.text === "Current Plan"}
            >
              {tier.cta.text}
            </Button>

            {/* Features - Compact */}
            <div className="space-y-2">
              {(expandedCards.has(tier.name)
                ? tier.features.included
                : tier.features.included.slice(0, 4)
              ).map((feature) => (
                <div
                  key={feature}
                  className="flex items-start gap-1.5"
                >
                  <Check className="w-3.5 h-3.5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                  <span className="text-xs text-muted-foreground leading-tight">
                    {feature}
                  </span>
                </div>
              ))}
              {tier.features.included.length > 4 && (
                <button
                  onClick={() => toggleCardExpansion(tier.name)}
                  className="text-xs text-brand-blue hover:text-brand-teal dark:text-brand-teal dark:hover:text-brand-blue pl-5 cursor-pointer transition-colors"
                >
                  {expandedCards.has(tier.name)
                    ? "Show less"
                    : `+${tier.features.included.length - 4} more features`}
                </button>
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* AI Usage Breakdown */}
      <Card className="p-6 border border-border bg-white dark:bg-card">
        <div className="flex items-center gap-3 mb-6">
          <div className="relative">
            <SparkleIcon className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            <SparkleIcon className="w-3 h-3 text-purple-400 dark:text-purple-300 absolute -top-1 -right-1 animate-pulse" />
          </div>
          <h3 className="text-xl text-brand-blue dark:text-white">
            AI Remediation Credits
          </h3>
          <SparkleIcon className="w-4 h-4 text-purple-400 dark:text-purple-300" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {pricingTiers.map((tier) => {
            const credits = getAICredits(tier);
            const period =
              billingCycle === "monthly" ? "month" : "year";

            return (
              <Card
                key={tier.name}
                className="p-4 bg-gray-50 dark:bg-gray-800/50 border-purple-200 dark:border-purple-800"
              >
                <div className="text-center">
                  <h4 className="text-sm text-brand-blue dark:text-white mb-2">
                    {tier.name}
                  </h4>
                  {credits === null ? (
                    <div>
                      <Zap className="w-8 h-8 text-purple-600 mx-auto mb-1" />
                      <p className="text-lg text-purple-600 dark:text-purple-400">
                        Unlimited
                      </p>
                    </div>
                  ) : credits === 0 ? (
                    <div>
                      <X className="w-8 h-8 text-gray-300 mx-auto mb-1" />
                      <p className="text-sm text-gray-400">
                        Not included
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-3xl text-purple-600 dark:text-purple-400 mb-1">
                        {credits.toLocaleString()}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        credits/{period}
                      </p>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>

        <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-purple-200 dark:border-purple-800">
          <p className="text-sm text-muted-foreground">
            <strong className="text-brand-blue dark:text-white">
              What are AI credits?
            </strong>{" "}
            Each AI remediation request uses credits. Typical
            usage: Simple fix (10 credits), Complex fix (50
            credits), Full page audit (200 credits). Advanced
            plan gets 5,000/mo = ~50-100 AI-powered fixes per
            month.
          </p>
        </div>
      </Card>

      {/* Feature Comparison Table */}
      <Card className="p-6">
        <h2 className="text-2xl text-brand-blue dark:text-white mb-6">
          Feature Comparison
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left p-3 text-sm text-muted-foreground">
                  Feature
                </th>
                <th className="text-center p-3 text-sm text-muted-foreground">
                  Starter
                </th>
                <th className="text-center p-3 text-sm text-muted-foreground">
                  Expansion
                </th>
                <th className="text-center p-3 text-sm text-muted-foreground">
                  Advanced
                </th>
                <th className="text-center p-3 text-sm text-muted-foreground">
                  Enterprise
                </th>
                <th className="text-center p-3 text-sm text-muted-foreground">
                  Enterprise Plus
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="p-3 text-sm">
                  Automated Web Scans
                </td>
                <td className="text-center p-3">
                  <Check className="w-5 h-5 text-green-600 mx-auto" />
                </td>
                <td className="text-center p-3">
                  <Check className="w-5 h-5 text-green-600 mx-auto" />
                </td>
                <td className="text-center p-3">
                  <Check className="w-5 h-5 text-green-600 mx-auto" />
                </td>
                <td className="text-center p-3">
                  <Check className="w-5 h-5 text-green-600 mx-auto" />
                </td>
                <td className="text-center p-3">
                  <Check className="w-5 h-5 text-green-600 mx-auto" />
                </td>
              </tr>
              <tr className="border-b">
                <td className="p-3 text-sm">
                  PDF Accessibility Checks
                </td>
                <td className="text-center p-3">
                  <Check className="w-5 h-5 text-green-600 mx-auto" />
                </td>
                <td className="text-center p-3">
                  <Check className="w-5 h-5 text-green-600 mx-auto" />
                </td>
                <td className="text-center p-3">
                  <Check className="w-5 h-5 text-green-600 mx-auto" />
                </td>
                <td className="text-center p-3">
                  <Check className="w-5 h-5 text-green-600 mx-auto" />
                </td>
                <td className="text-center p-3">
                  <Check className="w-5 h-5 text-green-600 mx-auto" />
                </td>
              </tr>
              <tr className="border-b">
                <td className="p-3 text-sm">API Access</td>
                <td className="text-center p-3">
                  <X className="w-5 h-5 text-gray-300 mx-auto" />
                </td>
                <td className="text-center p-3">
                  <span className="text-sm text-muted-foreground">
                    500/mo
                  </span>
                </td>
                <td className="text-center p-3">
                  <span className="text-sm text-muted-foreground">
                    Unlimited
                  </span>
                </td>
                <td className="text-center p-3">
                  <span className="text-sm text-muted-foreground">
                    Unlimited
                  </span>
                </td>
                <td className="text-center p-3">
                  <span className="text-sm text-muted-foreground">
                    Unlimited
                  </span>
                </td>
              </tr>
              <tr className="border-b">
                <td className="p-3 text-sm">AI Remediation</td>
                <td className="text-center p-3">
                  <X className="w-5 h-5 text-gray-300 mx-auto" />
                </td>
                <td className="text-center p-3">
                  <X className="w-5 h-5 text-gray-300 mx-auto" />
                </td>
                <td className="text-center p-3">
                  <Check className="w-5 h-5 text-green-600 mx-auto" />
                </td>
                <td className="text-center p-3">
                  <Check className="w-5 h-5 text-green-600 mx-auto" />
                </td>
                <td className="text-center p-3">
                  <Check className="w-5 h-5 text-green-600 mx-auto" />
                </td>
              </tr>
              <tr className="border-b">
                <td className="p-3 text-sm">
                  Compliance Connectors
                </td>
                <td className="text-center p-3">
                  <span className="text-sm text-muted-foreground">
                    Add-ons
                  </span>
                </td>
                <td className="text-center p-3">
                  <span className="text-sm text-muted-foreground">
                    Add-ons
                  </span>
                </td>
                <td className="text-center p-3">
                  <span className="text-sm text-muted-foreground">
                    Add-ons
                  </span>
                </td>
                <td className="text-center p-3">
                  <span className="text-sm text-muted-foreground">
                    Custom
                  </span>
                </td>
                <td className="text-center p-3">
                  <span className="text-sm text-muted-foreground">
                    Custom
                  </span>
                </td>
              </tr>
              <tr className="border-b">
                <td className="p-3 text-sm">
                  Monthly Scan Volume
                </td>
                <td className="text-center p-3">
                  <span className="text-sm text-muted-foreground">
                    50
                  </span>
                </td>
                <td className="text-center p-3">
                  <span className="text-sm text-muted-foreground">
                    250
                  </span>
                </td>
                <td className="text-center p-3">
                  <span className="text-sm text-muted-foreground">
                    1,500
                  </span>
                </td>
                <td className="text-center p-3">
                  <span className="text-sm text-muted-foreground">
                    Unlimited
                  </span>
                </td>
                <td className="text-center p-3">
                  <span className="text-sm text-muted-foreground">
                    Unlimited
                  </span>
                </td>
              </tr>
              <tr className="border-b">
                <td className="p-3 text-sm">Account Manager</td>
                <td className="text-center p-3">
                  <X className="w-5 h-5 text-gray-300 mx-auto" />
                </td>
                <td className="text-center p-3">
                  <X className="w-5 h-5 text-gray-300 mx-auto" />
                </td>
                <td className="text-center p-3">
                  <Check className="w-5 h-5 text-green-600 mx-auto" />
                </td>
                <td className="text-center p-3">
                  <Check className="w-5 h-5 text-green-600 mx-auto" />
                </td>
                <td className="text-center p-3">
                  <Check className="w-5 h-5 text-green-600 mx-auto" />
                </td>
              </tr>
              <tr className="border-b">
                <td className="p-3 text-sm">
                  Custom ML Models
                </td>
                <td className="text-center p-3">
                  <X className="w-5 h-5 text-gray-300 mx-auto" />
                </td>
                <td className="text-center p-3">
                  <X className="w-5 h-5 text-gray-300 mx-auto" />
                </td>
                <td className="text-center p-3">
                  <X className="w-5 h-5 text-gray-300 mx-auto" />
                </td>
                <td className="text-center p-3">
                  <Check className="w-5 h-5 text-green-600 mx-auto" />
                </td>
                <td className="text-center p-3">
                  <Check className="w-5 h-5 text-green-600 mx-auto" />
                </td>
              </tr>
              <tr className="border-b">
                <td className="p-3 text-sm">
                  On-Premises Deployment
                </td>
                <td className="text-center p-3">
                  <X className="w-5 h-5 text-gray-300 mx-auto" />
                </td>
                <td className="text-center p-3">
                  <X className="w-5 h-5 text-gray-300 mx-auto" />
                </td>
                <td className="text-center p-3">
                  <X className="w-5 h-5 text-gray-300 mx-auto" />
                </td>
                <td className="text-center p-3">
                  <X className="w-5 h-5 text-gray-300 mx-auto" />
                </td>
                <td className="text-center p-3">
                  <Check className="w-5 h-5 text-green-600 mx-auto" />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>

      {/* Book Demo Dialog */}
      <BookDemoDialog
        open={isDemoDialogOpen}
        onOpenChange={setDemoDialogOpen}
        triggerSource={dialogTriggerSource}
      />
    </div>
  );
}