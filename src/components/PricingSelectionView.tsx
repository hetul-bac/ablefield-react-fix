import { useState } from "react";
import {
  Check,
  ChevronRight,
  Package,
  Shield,
  DollarSign,
  Zap,
  Users,
  FileText,
  X,
  ArrowLeft,
  Info,
  TrendingDown,
} from "lucide-react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { toast } from "sonner@2.0.3";
import { formatUsd } from "../utils/formatCurrency";

interface PricingSelectionViewProps {
  onBack: () => void;
  onPurchase: (plan: any) => void;
  currentPlan: {
    name: string;
    price: number;
  };
}

export function PricingSelectionView({ onBack, onPurchase, currentPlan }: PricingSelectionViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<"all" | "accessibility" | "compliance" | "bundle">("all");
  const [selectedPlans, setSelectedPlans] = useState<string[]>([]);

  const accessibilityPlans = [
    {
      id: "starter",
      name: "Starter",
      monthlyPrice: 49,
      annualPrice: 510,
      scans: "50 scans/month",
      aiCredits: "500 AI credits/month",
      features: [
        "Web accessibility testing",
        "PDF accessibility testing",
        "Basic reporting",
        "Email support",
        "1 user",
        "Basic integrations",
      ],
      isPopular: false,
    },
    {
      id: "expansion",
      name: "Expansion",
      monthlyPrice: 249,
      annualPrice: 2500,
      scans: "250 scans/month",
      aiCredits: "2,500 AI credits/month",
      features: [
        "Everything in Starter",
        "Advanced reporting",
        "Priority email support",
        "5 users",
        "All integrations",
        "Custom branding",
      ],
      isPopular: true,
    },
    {
      id: "advanced",
      name: "Advanced",
      monthlyPrice: 1499,
      annualPrice: 15000,
      scans: "1,500 scans/month",
      aiCredits: "15,000 AI credits/month",
      features: [
        "Everything in Expansion",
        "Dedicated account manager",
        "Phone support",
        "25 users",
        "API access",
        "Custom integrations",
        "SLA guarantee",
      ],
      isPopular: false,
    },
    {
      id: "enterprise",
      name: "Enterprise",
      monthlyPrice: null,
      annualPrice: null,
      scans: "2,000 scans/month",
      aiCredits: "30,000 AI credits/month",
      features: [
        "Everything in Advanced",
        "Unlimited users",
        "24/7 phone support",
        "Custom SLA",
        "Dedicated infrastructure",
        "Advanced security",
      ],
      isPopular: false,
    },
    {
      id: "enterprise-plus",
      name: "Enterprise Plus",
      monthlyPrice: null,
      annualPrice: null,
      scans: "Unlimited scans",
      aiCredits: "Unlimited AI credits",
      features: [
        "Everything in Enterprise",
        "White-label solution",
        "Custom development",
        "Dedicated team",
        "Priority feature requests",
        "Onsite training",
      ],
      isPopular: false,
    },
  ];

  const complianceModules = [
    {
      id: "healthcare",
      name: "Healthcare/HIPAA",
      annualPrice: 42500, // Midpoint of small tier ($35k-$50k)
      monthlyPrice: 3542,
      icon: Shield,
      color: "purple",
      description: "HIPAA compliance monitoring and reporting",
      priceRange: "$35,000 – $350,000 / year",
      tierNote: "Pricing based on organization size",
      features: [
        "Evidence Library with 500+ templates",
        "AI Rule Interpreter for HIPAA",
        "Policy Advisor",
        "Compliance dashboard",
        "Automated report generation",
        "Automated BAAs",
        "PHI workflows",
        "HIPAA audit readiness",
      ],
    },
    {
      id: "financial",
      name: "Financial/SOX_ITGC",
      annualPrice: 50000, // Midpoint of small tier ($40k-$60k)
      monthlyPrice: 4167,
      icon: DollarSign,
      color: "teal",
      description: "SOX IT General Controls compliance",
      priceRange: "$40,000 – $500,000 / year",
      tierNote: "Pricing based on organization size",
      features: [
        "Evidence Library for SOX",
        "AI Rule Interpreter for SOX",
        "Policy Advisor",
        "Compliance dashboard",
        "Audit trail reporting",
        "Automated controls testing",
        "Evidence workflows",
        "AI-generated SOX documentation",
      ],
    },
    {
      id: "workforce",
      name: "Workforce/DCAA",
      annualPrice: 37500, // Midpoint of small tier ($25k-$50k)
      monthlyPrice: 3125,
      icon: Users,
      color: "blue",
      description: "DCAA workforce compliance management",
      priceRange: "$25,000 – $300,000 / year",
      tierNote: "Pricing based on organization size",
      features: [
        "Evidence Library for DCAA",
        "AI Rule Interpreter for DCAA",
        "Policy Advisor",
        "Compliance dashboard",
        "Contractor compliance tools",
        "AI-assisted cost accounting",
        "Timekeeping validation",
        "DCAA audit support",
      ],
    },
  ];

  const bundlePackages = [
    {
      id: "starter-healthcare",
      name: "Starter + Healthcare",
      price: 7650,
      originalPrice: 9000,
      savings: 1350,
      includes: ["Starter Plan", "Healthcare/HIPAA Module"],
      description: "Perfect for small healthcare organizations",
    },
    {
      id: "expansion-healthcare",
      name: "Expansion + Healthcare",
      price: 8925,
      originalPrice: 10500,
      savings: 1575,
      includes: ["Expansion Plan", "Healthcare/HIPAA Module"],
      description: "Ideal for growing healthcare businesses",
    },
    {
      id: "advanced-full",
      name: "Advanced + All Compliance",
      price: 33150,
      originalPrice: 39000,
      savings: 5850,
      includes: ["Advanced Plan", "All 3 Compliance Modules"],
      description: "Complete solution for enterprises",
      isPopular: true,
    },
    {
      id: "expansion-multi",
      name: "Expansion + 2 Modules",
      price: 15725,
      originalPrice: 18500,
      savings: 2775,
      includes: ["Expansion Plan", "Choice of 2 Compliance Modules"],
      description: "Flexible multi-compliance solution",
    },
  ];

  const handleSelectPlan = (planId: string) => {
    if (selectedPlans.includes(planId)) {
      setSelectedPlans(selectedPlans.filter((id) => id !== planId));
    } else {
      setSelectedPlans([...selectedPlans, planId]);
    }
  };

  const handlePurchaseSelected = () => {
    if (selectedPlans.length === 0) {
      toast.error("Please select at least one plan or module");
      return;
    }

    // Mock purchase
    toast.success(`Successfully selected ${selectedPlans.length} item(s) for purchase!`);
    onPurchase({ plans: selectedPlans });
  };

  const calculateTotal = () => {
    let total = 0;
    let originalTotal = 0;

    selectedPlans.forEach((planId) => {
      const accessPlan = accessibilityPlans.find((p) => p.id === planId);
      const compModule = complianceModules.find((m) => m.id === planId);
      const bundle = bundlePackages.find((b) => b.id === planId);

      if (accessPlan && accessPlan.annualPrice) {
        total += accessPlan.annualPrice;
        originalTotal += accessPlan.annualPrice;
      } else if (compModule) {
        total += compModule.annualPrice;
        originalTotal += compModule.annualPrice;
      } else if (bundle) {
        total += bundle.price;
        originalTotal += bundle.originalPrice;
      }
    });

    // Apply 15% discount if both accessibility and compliance are selected
    const hasAccessibility = selectedPlans.some((id) => accessibilityPlans.find((p) => p.id === id));
    const hasCompliance = selectedPlans.some((id) => complianceModules.find((m) => m.id === id));

    if (hasAccessibility && hasCompliance && !selectedPlans.some((id) => bundlePackages.find((b) => b.id === id))) {
      const discount = Math.round(total * 0.15);
      return {
        total: total - discount,
        originalTotal,
        savings: discount + (originalTotal - total),
        hasDiscount: true,
      };
    }

    return {
      total,
      originalTotal,
      savings: originalTotal - total,
      hasDiscount: false,
    };
  };

  const totals = calculateTotal();

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm">
        <button
          onClick={onBack}
          className="flex items-center gap-1 text-brand-blue hover:text-brand-blue/80 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Billing & Subscriptions
        </button>
        <ChevronRight className="w-4 h-4 text-muted-foreground" />
        <span className="text-muted-foreground">Change Plan</span>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl text-brand-blue dark:text-white">Select Your Plan</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Choose from Accessibility Plans, Compliance Modules, or Bundle Packages
          </p>
        </div>
        <Badge className="bg-brand-teal text-white">
          Current: {currentPlan.name}
        </Badge>
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 border-b">
        <button
          onClick={() => setSelectedCategory("all")}
          className={`px-4 py-2 text-sm transition-colors border-b-2 -mb-px ${
            selectedCategory === "all"
              ? "border-brand-blue text-brand-blue"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          All Options
        </button>
        <button
          onClick={() => setSelectedCategory("accessibility")}
          className={`px-4 py-2 text-sm transition-colors border-b-2 -mb-px ${
            selectedCategory === "accessibility"
              ? "border-brand-blue text-brand-blue"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <Package className="w-4 h-4 inline mr-1" />
          Accessibility Plans
        </button>
        <button
          onClick={() => setSelectedCategory("compliance")}
          className={`px-4 py-2 text-sm transition-colors border-b-2 -mb-px ${
            selectedCategory === "compliance"
              ? "border-brand-blue text-brand-blue"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <Shield className="w-4 h-4 inline mr-1" />
          Compliance Modules
        </button>
        <button
          onClick={() => setSelectedCategory("bundle")}
          className={`px-4 py-2 text-sm transition-colors border-b-2 -mb-px ${
            selectedCategory === "bundle"
              ? "border-brand-blue text-brand-blue"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <DollarSign className="w-4 h-4 inline mr-1" />
          Bundle Packages
          <Badge className="ml-2 bg-[#FF6B35] text-white text-xs">Save 15%</Badge>
        </button>
      </div>

      {/* Accessibility Plans Section */}
      {(selectedCategory === "all" || selectedCategory === "accessibility") && (
        <div>
          <h3 className="text-lg text-brand-blue dark:text-white mb-4 flex items-center gap-2">
            <Package className="w-5 h-5" />
            Accessibility Plans
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {accessibilityPlans.map((plan) => (
              <Card
                key={plan.id}
                className={`relative cursor-pointer transition-all ${
                  selectedPlans.includes(plan.id)
                    ? "border-brand-blue border-2 bg-brand-blue/5"
                    : "border-border hover:border-brand-blue/50 bg-white dark:bg-card"
                } ${plan.isPopular ? "ring-2 ring-brand-teal" : ""}`}
                onClick={() => handleSelectPlan(plan.id)}
              >
                {plan.isPopular && (
                  <Badge className="absolute -top-2 left-1/2 -translate-x-1/2 bg-brand-teal text-white text-xs">
                    Most Popular
                  </Badge>
                )}
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <CardTitle className="text-lg">{plan.name}</CardTitle>
                    <div
                      className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 ${
                        selectedPlans.includes(plan.id)
                          ? "border-brand-blue bg-brand-blue"
                          : "border-muted-foreground"
                      }`}
                    >
                      {selectedPlans.includes(plan.id) && <Check className="w-3 h-3 text-white" />}
                    </div>
                  </div>
                  {plan.annualPrice ? (
                    <div>
                      <div className="flex items-baseline gap-1">
                        <span className="text-2xl text-brand-blue dark:text-white">
                          ${formatUsd(plan.annualPrice, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                        </span>
                        <span className="text-sm text-muted-foreground"> / year</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        ${plan.monthlyPrice} / month
                      </p>
                    </div>
                  ) : (
                    <p className="text-lg text-brand-blue dark:text-white">Contact Sales</p>
                  )}
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="p-2 bg-brand-blue/10 rounded-lg">
                    <p className="text-sm text-brand-blue">
                      <Zap className="w-4 h-4 inline mr-1" />
                      {plan.scans}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">{plan.aiCredits}</p>
                  </div>
                  <div className="space-y-2">
                    {plan.features.map((feature, index) => (
                      <div key={index} className="flex items-start gap-2 text-sm">
                        <Check className="w-4 h-4 text-brand-teal flex-shrink-0 mt-0.5" />
                        <span className="text-muted-foreground">{feature}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Compliance Modules Section */}
      {(selectedCategory === "all" || selectedCategory === "compliance") && (
        <div className="mt-8">
          <h3 className="text-lg text-brand-blue dark:text-white mb-4 flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Compliance Modules
          </h3>
          
          {/* Pricing Info Alert */}
          <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-brand-blue mt-0.5 flex-shrink-0" />
              <p className="text-sm text-muted-foreground">
                <strong className="text-brand-blue dark:text-white">Organization-based pricing:</strong> Compliance module pricing varies based on organization size, automation needs, and compliance scope. Prices shown are midpoint estimates. Contact sales for a customized quote.
              </p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {complianceModules.map((module) => {
              const IconComponent = module.icon;
              return (
                <Card
                  key={module.id}
                  className={`cursor-pointer transition-all ${
                    selectedPlans.includes(module.id)
                      ? "border-brand-teal border-2 bg-brand-teal/5"
                      : "border-border hover:border-brand-teal/50 bg-white dark:bg-card"
                  }`}
                  onClick={() => handleSelectPlan(module.id)}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className={`p-2 rounded-lg bg-${module.color}-100 dark:bg-${module.color}-950`}>
                          <IconComponent className={`w-5 h-5 text-${module.color}-600`} />
                        </div>
                        <CardTitle className="text-lg">{module.name}</CardTitle>
                      </div>
                      <div
                        className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 ${
                          selectedPlans.includes(module.id)
                            ? "border-brand-teal bg-brand-teal"
                            : "border-muted-foreground"
                        }`}
                      >
                        {selectedPlans.includes(module.id) && <Check className="w-3 h-3 text-white" />}
                      </div>
                    </div>
                    <CardDescription>{module.description}</CardDescription>
                    <div className="mt-2">
                      <div className="flex items-baseline gap-1">
                        <span className="text-2xl text-brand-teal dark:text-white">
                          ${formatUsd(module.annualPrice, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                        </span>
                        <span className="text-sm text-muted-foreground"> / year</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        ${module.monthlyPrice} / month
                      </p>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {module.features.map((feature, index) => (
                      <div key={index} className="flex items-start gap-2 text-sm">
                        <Check className="w-4 h-4 text-brand-teal flex-shrink-0 mt-0.5" />
                        <span className="text-muted-foreground">{feature}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Bundle Packages Section */}
      {(selectedCategory === "all" || selectedCategory === "bundle") && (
        <div className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg text-brand-blue dark:text-white flex items-center gap-2">
              <DollarSign className="w-5 h-5" />
              Bundle Packages
            </h3>
            <Badge className="bg-[#FF6B35] text-white">Save up to 15%</Badge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bundlePackages.map((bundle) => (
              <Card
                key={bundle.id}
                className={`cursor-pointer transition-all ${
                  selectedPlans.includes(bundle.id)
                    ? "border-[#FF6B35] border-2 bg-orange-50 dark:bg-orange-950/20"
                    : "border-border hover:border-[#FF6B35]/50 bg-white dark:bg-card"
                } ${bundle.isPopular ? "ring-2 ring-brand-teal" : ""}`}
                onClick={() => handleSelectPlan(bundle.id)}
              >
                {bundle.isPopular && (
                  <Badge className="absolute -top-2 left-1/2 -translate-x-1/2 bg-brand-teal text-white text-xs">
                    Best Value
                  </Badge>
                )}
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <CardTitle className="text-lg">{bundle.name}</CardTitle>
                    <div
                      className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 ${
                        selectedPlans.includes(bundle.id)
                          ? "border-[#FF6B35] bg-[#FF6B35]"
                          : "border-muted-foreground"
                      }`}
                    >
                      {selectedPlans.includes(bundle.id) && <Check className="w-3 h-3 text-white" />}
                    </div>
                  </div>
                  <CardDescription>{bundle.description}</CardDescription>
                  <div className="mt-3">
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl text-[#FF6B35]">
                        ${formatUsd(bundle.price, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                      </span>
                      <span className="text-sm text-muted-foreground line-through">
                        ${formatUsd(bundle.originalPrice, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 mt-1">
                      <TrendingDown className="w-4 h-4 text-green-600" />
                      <span className="text-sm text-green-600">
                        Save ${formatUsd(bundle.savings, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                      </span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Includes:</p>
                    {bundle.includes.map((item, index) => (
                      <div key={index} className="flex items-start gap-2 text-sm">
                        <Check className="w-4 h-4 text-[#FF6B35] flex-shrink-0 mt-0.5" />
                        <span className="text-muted-foreground">{item}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Selection Summary & CTA */}
      {selectedPlans.length > 0 && (
        <div className="sticky bottom-0 mt-8 p-6 rounded-lg border-2 border-brand-blue bg-gradient-to-br from-brand-blue/5 to-brand-teal/5 backdrop-blur">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-lg text-brand-blue dark:text-white">Selected Items ({selectedPlans.length})</h4>
              <p className="text-sm text-muted-foreground">Review your selection</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedPlans([])}
              className="text-muted-foreground"
            >
              <X className="w-4 h-4 mr-1" />
              Clear All
            </Button>
          </div>

          <div className="space-y-3 mb-4">
            {totals.originalTotal !== totals.total && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="text-muted-foreground line-through">
                  ${formatUsd(totals.originalTotal)}
                </span>
              </div>
            )}
            {totals.savings > 0 && (
              <div className="flex items-center justify-between text-sm p-2 bg-green-50 dark:bg-green-950/20 rounded">
                <div className="flex items-center gap-2">
                  <TrendingDown className="w-4 h-4 text-green-600" />
                  <span className="text-green-700 dark:text-green-400">
                    {totals.hasDiscount ? "Bundle Discount (15%)" : "Savings"}
                  </span>
                </div>
                <span className="text-green-700 dark:text-green-400">
                  -${formatUsd(totals.savings)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between pt-3 border-t">
              <span className="text-lg text-brand-blue dark:text-white">Annual Total</span>
              <div className="text-right">
                <div className="text-3xl text-brand-blue dark:text-white">
                  ${formatUsd(totals.total)}
                </div>
                <div className="text-xs text-muted-foreground">
                  ~${formatUsd(Math.round(totals.total / 12), { minimumFractionDigits: 0, maximumFractionDigits: 0 })} / month
                </div>
              </div>
            </div>
          </div>

          {totals.hasDiscount && (
            <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800 mb-4">
              <div className="flex items-start gap-2">
                <Info className="w-4 h-4 text-green-600 mt-0.5" />
                <p className="text-sm text-green-700 dark:text-green-300">
                  You're saving ${formatUsd(totals.savings)} annually by bundling accessibility and compliance!
                </p>
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={onBack}
            >
              Cancel
            </Button>
            <Button
              onClick={handlePurchaseSelected}
              className="flex-1 bg-brand-blue hover:bg-brand-blue/90 text-white"
            >
              Continue to Checkout
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}