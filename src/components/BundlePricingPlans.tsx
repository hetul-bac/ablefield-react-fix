import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Check, Sparkles, TrendingDown } from "lucide-react";
import { useState } from "react";
import { PaymentDialog } from "./PaymentDialog";
import type { BundlePackage } from "../types/billing";
import { formatUsd } from "../utils/formatCurrency";

const bundlePackages: BundlePackage[] = [
  {
    id: "starter-healthcare",
    name: "Starter + Healthcare",
    description: "Essential accessibility testing with HIPAA compliance",
    annualPrice: 7650,
    originalPrice: 9000, // $510 + $8,000 = $8,510
    discount: 15,
    savingsAmount: 860,
    includes: {
      accessibility: "Starter Plan (50 scans/month)",
      compliance: ["Healthcare/HIPAA Module"],
    },
  },
  {
    id: "expansion-healthcare",
    name: "Expansion + Healthcare",
    description: "Growing organizations with healthcare compliance needs",
    annualPrice: 8925,
    originalPrice: 10500, // $2,500 + $8,000 = $10,500
    discount: 15,
    savingsAmount: 1575,
    includes: {
      accessibility: "Expansion Plan (250 scans/month)",
      compliance: ["Healthcare/HIPAA Module"],
    },
  },
  {
    id: "advanced-full-compliance",
    name: "Advanced + Full Compliance",
    description: "Complete platform with all compliance modules",
    annualPrice: 33150,
    originalPrice: 39000, // $15,000 + $24,000 = $39,000
    discount: 15,
    savingsAmount: 5850,
    includes: {
      accessibility: "Advanced Plan (1,500 scans/month)",
      compliance: ["Healthcare/HIPAA", "Financial/SOX_ITGC", "Workforce/DCAA"],
    },
  },
  {
    id: "enterprise-full-compliance",
    name: "Enterprise + Full Compliance",
    description: "Maximum capabilities for large organizations",
    annualPrice: 45900,
    originalPrice: 54000, // $30,000 + $24,000 = $54,000
    discount: 15,
    savingsAmount: 8100,
    includes: {
      accessibility: "Enterprise Plan (2,000 scans/month)",
      compliance: ["Healthcare/HIPAA", "Financial/SOX_ITGC", "Workforce/DCAA"],
    },
  },
];

interface BundlePricingPlansProps {
  onSelectBundle?: (bundle: {
    name: string;
    price: string;
    period: string;
  }) => void;
}

export function BundlePricingPlans({
  onSelectBundle,
}: BundlePricingPlansProps) {
  const [selectedBundle, setSelectedBundle] = useState<{
    name: string;
    price: string;
    period: string;
  } | null>(null);
  const [isPaymentDialogOpen, setPaymentDialogOpen] = useState(false);

  const handleSelectBundle = (bundle: BundlePackage) => {
    const bundleData = {
      name: bundle.name,
      price: `$${formatUsd(bundle.annualPrice, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`,
      period: " / year",
    };
    
    if (onSelectBundle) {
      onSelectBundle(bundleData);
    } else {
      setSelectedBundle(bundleData);
      setPaymentDialogOpen(true);
    }
  };

  const handlePaymentComplete = () => {
    setPaymentDialogOpen(false);
    setSelectedBundle(null);
  };

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Sparkles className="w-6 h-6 text-brand-teal" />
            <h2 className="text-2xl text-brand-blue dark:text-white">
              Bundle Packages
            </h2>
          </div>
          <p className="text-muted-foreground mb-2">
            Save up to 15% when you combine accessibility testing with compliance modules
          </p>
          <Badge className="bg-gradient-to-r from-brand-teal to-brand-blue text-white border-0">
            <TrendingDown className="w-3 h-3 mr-1" />
            Best Value
          </Badge>
        </div>

        {/* Bundle Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          {bundlePackages.map((bundle) => {
            const isPopular = bundle.id === "advanced-full-compliance";
            
            return (
              <Card
                key={bundle.id}
                className={`relative overflow-hidden border bg-white dark:bg-card flex flex-col ${
                  isPopular
                    ? "border-brand-teal shadow-lg shadow-brand-teal/20"
                    : "border-border"
                }`}
              >
                {/* Popular Badge */}
                {isPopular && (
                  <div className="absolute top-0 right-0">
                    <div className="bg-gradient-to-r from-brand-teal to-brand-blue text-white text-xs px-3 py-1 rounded-bl-lg">
                      Most Popular
                    </div>
                  </div>
                )}

                {/* Header */}
                <div className="p-6 pb-4 border-b border-border">
                  <h3 className="text-xl text-brand-blue dark:text-white mb-2">
                    {bundle.name}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {bundle.description}
                  </p>
                </div>

                {/* Pricing */}
                <div className="p-6 border-b border-border">
                  {/* Savings Badge */}
                  <div className="flex items-center gap-2 mb-3">
                    <Badge className="bg-green-100 text-green-700 border-0">
                      Save {bundle.discount}%
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      ${formatUsd(bundle.savingsAmount, { minimumFractionDigits: 0, maximumFractionDigits: 0 })} annual savings
                    </span>
                  </div>

                  {/* Price */}
                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="text-4xl text-brand-blue dark:text-white">
                      ${formatUsd(bundle.annualPrice, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                    </span>
                    <span className="text-muted-foreground"> / year</span>
                  </div>

                  {/* Original Price */}
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground line-through">
                      ${formatUsd(bundle.originalPrice, { minimumFractionDigits: 0, maximumFractionDigits: 0 })} / year
                    </span>
                  </div>
                </div>

                {/* What's Included */}
                <div className="p-6 border-b border-border">
                  <p className="text-xs text-muted-foreground mb-3">
                    BUNDLE INCLUDES
                  </p>
                  
                  {/* Accessibility Plan */}
                  <div className="mb-3">
                    <div className="flex items-start gap-2 mb-2">
                      <Check className="w-4 h-4 text-brand-blue mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-brand-blue dark:text-white">
                        {bundle.includes.accessibility}
                      </span>
                    </div>
                  </div>

                  {/* Compliance Modules */}
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">
                      COMPLIANCE MODULES
                    </p>
                    {bundle.includes.compliance.map((module, index) => (
                      <div key={index} className="flex items-start gap-2 mb-2">
                        <Check className="w-4 h-4 text-brand-teal mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-muted-foreground">
                          {module}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Features Summary */}
                <div className="p-6 flex-1">
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-brand-teal mt-0.5 flex-shrink-0" />
                      <span>All accessibility testing features</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-brand-teal mt-0.5 flex-shrink-0" />
                      <span>Evidence Libraries for all modules</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-brand-teal mt-0.5 flex-shrink-0" />
                      <span>AI Rule Interpreters</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-brand-teal mt-0.5 flex-shrink-0" />
                      <span>Policy Advisors with templates</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-brand-teal mt-0.5 flex-shrink-0" />
                      <span>Dedicated connector integrations</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-brand-teal mt-0.5 flex-shrink-0" />
                      <span>Unlimited users</span>
                    </li>
                  </ul>
                </div>

                {/* CTA Button */}
                <div className="p-6 pt-0">
                  <Button
                    onClick={() => handleSelectBundle(bundle)}
                    className={
                      isPopular
                        ? "w-full bg-gradient-to-r from-brand-teal to-brand-blue hover:opacity-90 text-white"
                        : "w-full bg-brand-blue hover:bg-brand-blue/90 text-white"
                    }
                  >
                    Select Bundle
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Custom Bundle CTA */}
        <Card className="border-2 border-dashed border-border bg-muted/20">
          <div className="p-8 text-center">
            <Sparkles className="w-12 h-12 mx-auto text-brand-teal mb-4" />
            <h3 className="text-xl text-brand-blue dark:text-white mb-2">
              Need a Custom Bundle?
            </h3>
            <p className="text-muted-foreground mb-4 max-w-2xl mx-auto">
              Looking for a different combination of accessibility plans and compliance modules? Our team can create a custom bundle tailored to your specific needs.
            </p>
            <Button
              variant="outline"
              className="border-brand-teal text-brand-teal hover:bg-brand-teal hover:text-white"
            >
              Contact Sales
            </Button>
          </div>
        </Card>

        {/* Info Box */}
        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
          <p className="text-sm text-muted-foreground text-center">
            <strong>Bundle Benefits:</strong> All bundles include 15% discount, flexible connector add-ons, priority onboarding, and the ability to add more compliance modules anytime at the same discounted rate.
          </p>
        </div>
      </div>

      {/* Payment Dialog */}
      {selectedBundle && (
        <PaymentDialog
          isOpen={isPaymentDialogOpen}
          onClose={() => setPaymentDialogOpen(false)}
          selectedPlan={selectedBundle}
          onPaymentComplete={handlePaymentComplete}
        />
      )}
    </>
  );
}
