import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Check, X, Sparkles, Zap, Brain, BarChart3 } from "lucide-react";
import { useState, useEffect } from "react";
import { BookDemoDialog } from "./BookDemoDialog";
import { LandingPageNav } from "./landing/LandingPageNav";
import { LandingPageFooter } from "./landing/LandingPageFooter";
import { TrustBadges } from "./TrustBadges";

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
    description: "Essential accessibility testing for small teams",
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
      text: "Start Free Trial",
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
      text: "Start Free Trial",
      variant: "default",
    },
  },
  {
    name: "Advanced",
    monthlyPrice: 1499,
    annualPrice: 15000,
    period: "/year",
    description: "Complete compliance and accessibility platform",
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
      text: "Book a Demo",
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
      text: "Let's Talk",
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
      text: "Let's Talk",
      variant: "default",
    },
  },
];

export function PricingPage() {
  const [isDemoDialogOpen, setDemoDialogOpen] = useState(false);
  const [dialogTriggerSource, setDialogTriggerSource] = useState<
    "book-demo" | "lets-talk"
  >("book-demo");
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">(
    "annual"
  );
  const [selectedScans, setSelectedScans] = useState(50);

  // Calculate price based on billing cycle
  const getPrice = (tier: PricingTier) => {
    if (tier.monthlyPrice === null || tier.annualPrice === null) {
      return "Custom";
    }

    if (billingCycle === "monthly") {
      return `$${tier.monthlyPrice}`;
    } else {
      return `$${tier.annualPrice.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
    }
  };

  const getPeriod = (tier: PricingTier) => {
    if (tier.monthlyPrice === null || tier.annualPrice === null) {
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
    if (tier.monthlyPrice === null || tier.annualPrice === null) return 0;
    const annualAsMonthly = tier.annualPrice / 12;
    const savings =
      ((tier.monthlyPrice - annualAsMonthly) / tier.monthlyPrice) * 100;
    return Math.round(savings);
  };

  const content = (
    <div className='space-y-12'>
      {/* Trust Badges */}
      <div className='text-center'>
        {/* <TrustBadges variant="inline" /> */}
      </div>

      {/* Monthly vs Annual Toggle */}
      <div className='flex justify-center'>
        <Card className='p-2 inline-flex items-center gap-4 border-brand-blue/30 bg-white dark:bg-card'>
          <button
            onClick={() => setBillingCycle("monthly")}
            className={`px-6 py-2 rounded-md transition-all ${
              billingCycle === "monthly"
                ? "bg-brand-blue text-white"
                : "text-muted-foreground hover:text-brand-blue"
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBillingCycle("annual")}
            className={`px-6 py-2 rounded-md transition-all flex items-center gap-2 ${
              billingCycle === "annual"
                ? "bg-brand-teal text-white"
                : "text-muted-foreground hover:text-brand-teal"
            }`}
          >
            Annual
            <Badge className='bg-[#FF6B35] text-white text-xs px-2 py-0.5'>
              Save up to 15%
            </Badge>
          </button>
        </Card>
      </div>

      {/* Visual Pricing Calculator */}
      <Card className='p-6 border-2 border-brand-teal/30 bg-gradient-to-br from-brand-teal/5 to-brand-blue/5'>
        <div className='flex items-center gap-3 mb-6'>
          <BarChart3 className='w-6 h-6 text-brand-teal' />
          <h3 className='text-xl text-brand-blue dark:text-white'>
            Pricing Calculator
          </h3>
        </div>

        <div className='space-y-6'>
          <div>
            <div className='flex items-center justify-between mb-3'>
              <label className='text-sm text-muted-foreground'>
                Estimated Monthly Scans
              </label>
              <span className='text-2xl text-brand-blue dark:text-white'>
                {selectedScans}
              </span>
            </div>
            <input
              type='range'
              min='10'
              max='2000'
              step='10'
              value={selectedScans}
              onChange={(e) => setSelectedScans(Number(e.target.value))}
              className='w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-brand-teal'
            />
            <div className='flex justify-between text-xs text-muted-foreground mt-2'>
              <span>10</span>
              <span>500</span>
              <span>1,000</span>
              <span>1,500</span>
              <span>2,000</span>
            </div>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
            {pricingTiers.slice(0, 3).map((tier) => {
              const scanLimit =
                tier.name === "Starter"
                  ? 50
                  : tier.name === "Expansion"
                  ? 250
                  : 1500;
              const isRecommended = selectedScans <= scanLimit;
              const price =
                billingCycle === "monthly"
                  ? tier.monthlyPrice
                  : tier.annualPrice! / 12;
              const costPerScan = price / scanLimit;

              return (
                <Card
                  key={tier.name}
                  className={`p-4 transition-all ${
                    isRecommended
                      ? "border-2 border-brand-teal bg-brand-teal/5"
                      : "border border-border opacity-50"
                  }`}
                >
                  <div className='flex items-center justify-between mb-2'>
                    <h4 className='text-brand-blue dark:text-white'>
                      {tier.name}
                    </h4>
                    {isRecommended && selectedScans > 10 && (
                      <Badge className='bg-brand-teal text-white text-xs'>
                        Best Fit
                      </Badge>
                    )}
                  </div>
                  <div className='text-2xl text-brand-blue dark:text-white mb-1'>
                    {getPrice(tier)}
                    <span className='text-sm text-muted-foreground'>
                      {getPeriod(tier)}
                    </span>
                  </div>
                  <p className='text-xs text-muted-foreground'>
                    ${costPerScan.toFixed(2)} per scan
                  </p>
                </Card>
              );
            })}
          </div>
        </div>
      </Card>

      {/* AI Usage Breakdown */}
      <Card className='p-6 border-2 border-purple-200 dark:border-purple-800 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-950/20 dark:to-blue-950/20'>
        <div className='flex items-center gap-3 mb-6'>
          <Brain className='w-6 h-6 text-purple-600 dark:text-purple-400' />
          <h3 className='text-xl text-brand-blue dark:text-white'>
            AI Remediation Credits
          </h3>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-5 gap-4'>
          {pricingTiers.map((tier) => {
            const credits = getAICredits(tier);
            const period = billingCycle === "monthly" ? "month" : "year";

            return (
              <Card
                key={tier.name}
                className='p-4 bg-white dark:bg-card border-purple-200 dark:border-purple-800'
              >
                <div className='text-center'>
                  <h4 className='text-sm text-brand-blue dark:text-white mb-2'>
                    {tier.name}
                  </h4>
                  {credits === null ? (
                    <div>
                      <Zap className='w-8 h-8 text-purple-600 mx-auto mb-1' />
                      <p className='text-lg text-purple-600 dark:text-purple-400'>
                        Unlimited
                      </p>
                    </div>
                  ) : credits === 0 ? (
                    <div>
                      <X className='w-8 h-8 text-gray-300 mx-auto mb-1' />
                      <p className='text-sm text-gray-400'>Not included</p>
                    </div>
                  ) : (
                    <div>
                      <p className='text-3xl text-purple-600 dark:text-purple-400 mb-1'>
                        {credits.toLocaleString()}
                      </p>
                      <p className='text-xs text-muted-foreground'>
                        credits/{period}
                      </p>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>

        <div className='mt-6 p-4 bg-white dark:bg-card rounded-lg border border-purple-200 dark:border-purple-800'>
          <p className='text-sm text-muted-foreground'>
            <strong className='text-brand-blue dark:text-white'>
              What are AI credits?
            </strong>{" "}
            Each AI remediation request uses credits. Typical usage: Simple fix
            (10 credits), Complex fix (50 credits), Full page audit (200
            credits). Advanced plan gets 5,000/mo = ~50-100 AI-powered fixes per
            month.
          </p>
        </div>
      </Card>

      {/* Feature Comparison Table */}
      <Card className='p-4 sm:p-6 mt-12'>
        <h2 className='text-xl sm:text-2xl text-brand-blue dark:text-white mb-4 sm:mb-6'>
          Feature Comparison
        </h2>
        <div className='overflow-x-auto -mx-4 sm:mx-0'>
          <div className='inline-block min-w-full align-middle px-4 sm:px-0'>
            <table className='w-full min-w-[640px]'>
              <thead>
                <tr className='border-b'>
                  <th className='text-left p-2 sm:p-3 text-xs sm:text-sm text-muted-foreground'>
                    Feature
                  </th>
                  <th className='text-center p-2 sm:p-3 text-xs sm:text-sm text-muted-foreground'>
                    Starter
                  </th>
                  <th className='text-center p-2 sm:p-3 text-xs sm:text-sm text-muted-foreground'>
                    Expansion
                  </th>
                  <th className='text-center p-2 sm:p-3 text-xs sm:text-sm text-muted-foreground'>
                    Advanced
                  </th>
                  <th className='text-center p-2 sm:p-3 text-xs sm:text-sm text-muted-foreground'>
                    Enterprise
                  </th>
                  <th className='text-center p-2 sm:p-3 text-xs sm:text-sm text-muted-foreground'>
                    Enterprise Plus
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className='border-b'>
                  <td className='p-2 sm:p-3 text-xs sm:text-sm'>
                    Automated Web Scans
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <Check className='w-4 h-4 sm:w-5 sm:h-5 text-green-600 mx-auto' />
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <Check className='w-4 h-4 sm:w-5 sm:h-5 text-green-600 mx-auto' />
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <Check className='w-4 h-4 sm:w-5 sm:h-5 text-green-600 mx-auto' />
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <Check className='w-4 h-4 sm:w-5 sm:h-5 text-green-600 mx-auto' />
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <Check className='w-4 h-4 sm:w-5 sm:h-5 text-green-600 mx-auto' />
                  </td>
                </tr>
                <tr className='border-b'>
                  <td className='p-2 sm:p-3 text-xs sm:text-sm'>
                    PDF Accessibility Checks
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <Check className='w-4 h-4 sm:w-5 sm:h-5 text-green-600 mx-auto' />
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <Check className='w-4 h-4 sm:w-5 sm:h-5 text-green-600 mx-auto' />
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <Check className='w-4 h-4 sm:w-5 sm:h-5 text-green-600 mx-auto' />
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <Check className='w-4 h-4 sm:w-5 sm:h-5 text-green-600 mx-auto' />
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <Check className='w-4 h-4 sm:w-5 sm:h-5 text-green-600 mx-auto' />
                  </td>
                </tr>
                <tr className='border-b'>
                  <td className='p-2 sm:p-3 text-xs sm:text-sm'>API Access</td>
                  <td className='text-center p-2 sm:p-3'>
                    <X className='w-4 h-4 sm:w-5 sm:h-5 text-gray-300 mx-auto' />
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <span className='text-xs sm:text-sm text-muted-foreground'>
                      500/mo
                    </span>
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <span className='text-xs sm:text-sm text-muted-foreground'>
                      Unlimited
                    </span>
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <span className='text-xs sm:text-sm text-muted-foreground'>
                      Unlimited
                    </span>
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <span className='text-xs sm:text-sm text-muted-foreground'>
                      Unlimited
                    </span>
                  </td>
                </tr>
                <tr className='border-b'>
                  <td className='p-2 sm:p-3 text-xs sm:text-sm'>
                    AI Remediation
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <X className='w-4 h-4 sm:w-5 sm:h-5 text-gray-300 mx-auto' />
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <X className='w-4 h-4 sm:w-5 sm:h-5 text-gray-300 mx-auto' />
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <Check className='w-4 h-4 sm:w-5 sm:h-5 text-green-600 mx-auto' />
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <Check className='w-4 h-4 sm:w-5 sm:h-5 text-green-600 mx-auto' />
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <Check className='w-4 h-4 sm:w-5 sm:h-5 text-green-600 mx-auto' />
                  </td>
                </tr>
                <tr className='border-b'>
                  <td className='p-2 sm:p-3 text-xs sm:text-sm'>
                    Compliance Connectors
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <span className='text-xs sm:text-sm text-muted-foreground'>
                      Add-ons
                    </span>
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <span className='text-xs sm:text-sm text-muted-foreground'>
                      Add-ons
                    </span>
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <span className='text-xs sm:text-sm text-muted-foreground'>
                      Add-ons
                    </span>
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <span className='text-xs sm:text-sm text-muted-foreground'>
                      Custom Available
                    </span>
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <span className='text-xs sm:text-sm text-muted-foreground'>
                      Custom Available
                    </span>
                  </td>
                </tr>
                <tr className='border-b'>
                  <td className='p-2 sm:p-3 text-xs sm:text-sm'>
                    Monthly Scan Volume
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <span className='text-xs sm:text-sm text-muted-foreground'>
                      50
                    </span>
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <span className='text-xs sm:text-sm text-muted-foreground'>
                      250
                    </span>
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <span className='text-xs sm:text-sm text-muted-foreground'>
                      1,500
                    </span>
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <span className='text-xs sm:text-sm text-muted-foreground'>
                      Unlimited
                    </span>
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <span className='text-xs sm:text-sm text-muted-foreground'>
                      Unlimited
                    </span>
                  </td>
                </tr>
                <tr className='border-b'>
                  <td className='p-2 sm:p-3 text-xs sm:text-sm'>
                    Account Manager
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <X className='w-4 h-4 sm:w-5 sm:h-5 text-gray-300 mx-auto' />
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <X className='w-4 h-4 sm:w-5 sm:h-5 text-gray-300 mx-auto' />
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <Check className='w-4 h-4 sm:w-5 sm:h-5 text-green-600 mx-auto' />
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <Check className='w-4 h-4 sm:w-5 sm:h-5 text-green-600 mx-auto' />
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <Check className='w-4 h-4 sm:w-5 sm:h-5 text-green-600 mx-auto' />
                  </td>
                </tr>
                <tr className='border-b'>
                  <td className='p-2 sm:p-3 text-xs sm:text-sm'>
                    Custom ML Models
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <X className='w-4 h-4 sm:w-5 sm:h-5 text-gray-300 mx-auto' />
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <X className='w-4 h-4 sm:w-5 sm:h-5 text-gray-300 mx-auto' />
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <X className='w-4 h-4 sm:w-5 sm:h-5 text-gray-300 mx-auto' />
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <Check className='w-4 h-4 sm:w-5 sm:h-5 text-green-600 mx-auto' />
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <Check className='w-4 h-4 sm:w-5 sm:h-5 text-green-600 mx-auto' />
                  </td>
                </tr>
                <tr className='border-b'>
                  <td className='p-2 sm:p-3 text-xs sm:text-sm'>
                    On-Premises Deployment
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <X className='w-4 h-4 sm:w-5 sm:h-5 text-gray-300 mx-auto' />
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <X className='w-4 h-4 sm:w-5 sm:h-5 text-gray-300 mx-auto' />
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <X className='w-4 h-4 sm:w-5 sm:h-5 text-gray-300 mx-auto' />
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <X className='w-4 h-4 sm:w-5 sm:h-5 text-gray-300 mx-auto' />
                  </td>
                  <td className='text-center p-2 sm:p-3'>
                    <Check className='w-4 h-4 sm:w-5 sm:h-5 text-green-600 mx-auto' />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </Card>

      {/* FAQ Section */}
      <Card className='p-6'>
        <h2 className='text-2xl text-brand-blue dark:text-white mb-2'>
          Frequently Asked Questions
        </h2>
        <div className='space-y-6'>
          <div>
            <h3 className='text-brand-blue dark:text-white mb-2'>
              How does scan-based pricing work?
            </h3>
            <p className='text-sm text-muted-foreground'>
              All annual plans are priced based on scan volume rather than user
              seats. You get unlimited users, and your plan is determined by how
              many scans you need per month. If you exceed your monthly scan
              limit, you can upgrade to a higher tier or purchase additional
              scan packs.
            </p>
          </div>
          <div>
            <h3 className='text-brand-blue dark:text-white mb-2'>
              What are compliance connectors and how do they work?
            </h3>
            <p className='text-sm text-muted-foreground'>
              Compliance connectors (AWS, Okta, SAP, Salesforce, etc.) are paid
              add-ons that integrate your compliance data into the platform.
              These must be purchased separately before you can connect them.
              Contact our sales team for connector pricing and availability for
              your plan tier.
            </p>
          </div>
          <div>
            <h3 className='text-brand-blue dark:text-white mb-2'>
              Can I upgrade or downgrade my plan?
            </h3>
            <p className='text-sm text-muted-foreground'>
              Yes, you can change your plan at any time. Upgrades take effect
              immediately, and downgrades will take effect at the end of your
              current billing period.
            </p>
          </div>
          <div>
            <h3 className='text-brand-blue dark:text-white mb-2'>
              What payment methods do you accept?
            </h3>
            <p className='text-sm text-muted-foreground'>
              We accept all major credit cards (Visa, MasterCard, American
              Express) and ACH/wire transfers for Enterprise plans.
            </p>
          </div>
          <div>
            <h3 className='text-brand-blue dark:text-white mb-2'>
              Is there a free trial?
            </h3>
            <p className='text-sm text-muted-foreground'>
              Yes! Starter and Expansion plans include a 14-day free trial with
              no credit card required. For Advanced and Enterprise plans, we
              offer a personalized demo and trial period.
            </p>
          </div>
          <div>
            <h3 className='text-brand-blue dark:text-white mb-2'>
              What kind of support do you offer?
            </h3>
            <p className='text-sm text-muted-foreground'>
              Support levels vary by plan: email support for Starter, standard
              support for Expansion, priority support with a dedicated account
              manager for Advanced, and 24/7 premium support for Enterprise
              plans.
            </p>
          </div>
        </div>
      </Card>

      {/* Contact CTA */}
      <Card className='p-8 bg-gradient-to-br from-brand-blue/5 to-brand-teal/5 border-brand-blue/20'>
        <div className='text-center max-w-2xl mx-auto'>
          <h2 className='text-2xl text-brand-blue dark:text-white mb-4'>
            Need help choosing the right plan?
          </h2>
          <p className='text-muted-foreground mb-6'>
            Our team is here to help you find the perfect solution for your
            organization's accessibility and compliance needs.
          </p>
          <div className='flex justify-center gap-4'>
            <Button className='bg-brand-blue hover:bg-brand-blue/90 text-white'>
              Schedule a Call
            </Button>
            <Button
              variant='outline'
              className='border-brand-blue text-brand-blue hover:bg-brand-blue hover:text-white'
            >
              Contact Sales
            </Button>
          </div>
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

  return (
    <div className='min-h-screen bg-gray-50 dark:bg-gray-900'>
      {/* Navigation */}
      <LandingPageNav />

      {/* Hero Section */}
      <div className='pt-24 sm:pt-28 md:pt-32 pb-8 sm:pb-12 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900'>
        <div className='max-w-7xl mx-auto text-center'>
          <h1 className='text-3xl sm:text-4xl md:text-5xl text-brand-blue dark:text-white mb-3 sm:mb-4'>
            Pricing Plans
          </h1>
          <p className='text-base sm:text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto px-4'>
            Annual plans priced by scan volume with unlimited users. Compliance
            connectors available as paid add-ons.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 bg-gray-50 dark:bg-gray-900'>
        {content}
      </div>

      {/* Footer */}
      <LandingPageFooter />
    </div>
  );
}
