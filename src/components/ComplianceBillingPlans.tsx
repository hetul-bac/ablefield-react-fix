import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Check, Shield, Building2, Users, ArrowRight, Sparkles } from "lucide-react";
import { useState } from "react";
import { PaymentDialog } from "./PaymentDialog";
import type { ComplianceModule } from "../types/billing";
import { Alert, AlertDescription } from "./ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";

interface OrganizationTier {
  name: string;
  priceRange: string;
  annualPrice: number; // midpoint for calculations
  description: string;
}

const complianceModules = [
  {
    id: "healthcare",
    name: "Healthcare/HIPAA",
    description: "Complete HIPAA compliance monitoring and evidence management",
    tiers: [
      {
        name: "Small Healthcare Organizations",
        priceRange: "$35,000 – $50,000",
        annualPrice: 42500,
        description: "Clinics, small practices, dental offices",
      },
      {
        name: "Mid-Size Hospitals",
        priceRange: "$75,000 – $150,000",
        annualPrice: 112500,
        description: "Regional hospitals, multi-location practices",
      },
      {
        name: "Large Health Systems",
        priceRange: "$200,000 – $350,000",
        annualPrice: 275000,
        description: "Hospital networks, healthcare enterprises",
      },
    ],
    features: [
      "Automated Business Associate Agreements (BAAs)",
      "PHI access tracking & audit workflows",
      "HIPAA risk assessment automation",
      "Evidence Library with 500+ templates",
      "AI Rule Interpreter for HIPAA requirements",
      "Policy Advisor with healthcare templates",
      "Healthcare connector integrations",
      "Breach notification support",
      "HIPAA audit readiness dashboards",
    ],
    frameworks: ["HIPAA", "HITECH", "PHI Protection"],
    icon: "shield",
  },
  {
    id: "financial",
    name: "Financial/SOX_ITGC",
    description: "SOX IT General Controls and financial compliance",
    tiers: [
      {
        name: "Fintech / Small Institutions",
        priceRange: "$40,000 – $60,000",
        annualPrice: 50000,
        description: "Startups, fintech companies, small banks",
      },
      {
        name: "Regional Banks",
        priceRange: "$125,000 – $200,000",
        annualPrice: 162500,
        description: "Community banks, credit unions",
      },
      {
        name: "Enterprise (Fortune-Level)",
        priceRange: "$250,000 – $500,000",
        annualPrice: 375000,
        description: "Large financial institutions, public companies",
      },
    ],
    features: [
      "Automated SOX controls testing",
      "Evidence workflows for audit prep",
      "AI-generated SOX documentation",
      "Evidence Library for SOX",
      "AI Rule Interpreter for SOX compliance",
      "Policy Advisor with SOX templates",
      "Financial system connectors",
      "Change management tracking",
      "Access control monitoring",
    ],
    frameworks: ["SOX", "ITGC", "SOC2", "SSAE 18"],
    icon: "building",
  },
  {
    id: "workforce",
    name: "Workforce/DCAA",
    description: "DCAA compliance for government contractors",
    tiers: [
      {
        name: "Small 8(a) Firms",
        priceRange: "$25,000 – $50,000",
        annualPrice: 37500,
        description: "Small disadvantaged businesses, startups",
      },
      {
        name: "Mid-Market GovCon",
        priceRange: "$75,000 – $125,000",
        annualPrice: 100000,
        description: "Mid-size government contractors",
      },
      {
        name: "Prime Contractors",
        priceRange: "$150,000 – $300,000",
        annualPrice: 225000,
        description: "Large defense contractors, prime vendors",
      },
    ],
    features: [
      "AI-assisted cost accounting compliance",
      "Timekeeping system validation",
      "DCAA audit support & preparation",
      "Evidence Library for DCAA audits",
      "AI Rule Interpreter for FAR/DFARS",
      "Policy Advisor for government contracts",
      "DCAA-approved system connectors",
      "Labor charging validation",
      "Contract compliance tracking",
    ],
    frameworks: ["DCAA", "FAR", "DFARS", "CAS"],
    icon: "users",
  },
];

const bundleOptions = [
  {
    id: "two-modules",
    name: "Two Modules",
    discount: "10%",
    priceRange: "$150,000 – $350,000",
    description: "Any combination of two compliance modules",
    badge: "Save 10%",
  },
  {
    id: "three-modules",
    name: "Three Modules",
    discount: "15%",
    priceRange: "$300,000 – $750,000",
    description: "HIPAA + SOX + DCAA (All modules)",
    badge: "Best Value",
  },
  {
    id: "full-suite",
    name: "Full Suite",
    discount: "20%",
    priceRange: "$500,000 – $1.2M",
    description: "All compliance modules with premium support",
    badge: "Enterprise",
  },
];

interface ComplianceBillingPlansProps {
  onSelectModule?: (module: {
    name: string;
    price: string;
    period: string;
  }) => void;
}

export function ComplianceBillingPlans({
  onSelectModule,
}: ComplianceBillingPlansProps) {
  const [activeTab, setActiveTab] = useState("individual");
  const [selectedModule, setSelectedModule] = useState<{
    name: string;
    price: string;
    period: string;
  } | null>(null);
  const [isPaymentDialogOpen, setPaymentDialogOpen] = useState(false);

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case "shield":
        return Shield;
      case "building":
        return Building2;
      case "users":
        return Users;
      default:
        return Shield;
    }
  };

  const handleContactSales = (moduleName: string, tier?: string) => {
    const message = tier 
      ? `Interested in ${moduleName} - ${tier}`
      : `Interested in ${moduleName}`;
    alert(`Contact Sales: ${message}\n\nA sales representative will contact you to discuss pricing and implementation.`);
  };

  const handlePaymentComplete = () => {
    setPaymentDialogOpen(false);
    setSelectedModule(null);
  };

  return (
    <>
      <div className="space-y-8">
        {/* Header with description */}
        <div className="text-center max-w-4xl mx-auto">
          <h2 className="text-2xl text-brand-blue dark:text-white mb-3">
            Compliance Modules
          </h2>
          <p className="text-muted-foreground">
            Enterprise-grade compliance solutions with tiered pricing based on organization size and automation needs. Each module includes Evidence Libraries, AI Rule Interpreters, Policy Advisors, and dedicated connector integrations.
          </p>
        </div>

        {/* Tabs for Individual vs Bundle */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="flex justify-center mb-8">
            <TabsList className="bg-muted/50">
              <TabsTrigger value="individual">Individual Modules</TabsTrigger>
              <TabsTrigger value="bundles">
                Bundles
                <Badge className="ml-2 bg-green-500 text-white border-0 text-xs">
                  Save up to 20%
                </Badge>
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Individual Modules Tab */}
          <TabsContent value="individual" className="space-y-8">
            {complianceModules.map((module) => {
              const IconComponent = getIcon(module.icon || "shield");

              return (
                <Card
                  key={module.id}
                  className="border border-border bg-white dark:bg-card overflow-hidden"
                >
                  {/* Module Header */}
                  <div className="p-6 border-b bg-gradient-to-br from-brand-teal/5 to-transparent">
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-lg bg-brand-teal/10 flex items-center justify-center flex-shrink-0">
                        <IconComponent className="w-7 h-7 text-brand-teal" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-2xl text-brand-blue dark:text-white mb-2">
                          {module.name}
                        </h3>
                        <p className="text-muted-foreground mb-3">
                          {module.description}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {module.frameworks.map((framework) => (
                            <Badge
                              key={framework}
                              variant="outline"
                              className="text-xs"
                            >
                              {framework}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Pricing Tiers */}
                  <div className="p-6">
                    <h4 className="text-sm font-medium text-brand-blue dark:text-white mb-4">
                      Annual Pricing by Organization Size
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                      {module.tiers.map((tier, index) => (
                        <Card
                          key={index}
                          className="p-5 bg-gradient-to-br from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 border-2 hover:border-brand-teal transition-colors"
                        >
                          <div className="mb-3">
                            <h5 className="text-sm font-medium text-brand-blue dark:text-white mb-1">
                              {tier.name}
                            </h5>
                            <p className="text-xs text-muted-foreground">
                              {tier.description}
                            </p>
                          </div>
                          <div className="text-2xl text-brand-teal mb-4">
                            {tier.priceRange}
                            <span className="text-sm text-muted-foreground ml-1">
                              /year
                            </span>
                          </div>
                          <Button
                            onClick={() => handleContactSales(module.name, tier.name)}
                            className="w-full bg-brand-blue hover:bg-brand-blue/90 text-white"
                            size="sm"
                          >
                            Contact Sales
                          </Button>
                        </Card>
                      ))}
                    </div>

                    {/* Features */}
                    <div className="border-t pt-6">
                      <h4 className="text-sm font-medium text-brand-blue dark:text-white mb-4">
                        Includes:
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
                        {module.features.map((feature, index) => (
                          <div key={index} className="flex items-start gap-2">
                            <Check className="w-4 h-4 text-brand-teal mt-0.5 flex-shrink-0" />
                            <span className="text-sm text-muted-foreground">
                              {feature}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}

            {/* Note about pricing */}
            <Alert className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
              <AlertDescription className="text-sm text-muted-foreground">
                <strong>Pricing factors:</strong> Final pricing depends on organization size, automation requirements, scan volume, number of integrations, and compliance scope. Contact sales for a customized quote.
              </AlertDescription>
            </Alert>
          </TabsContent>

          {/* Bundle Packages Tab */}
          <TabsContent value="bundles" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {bundleOptions.map((bundle) => (
                <Card
                  key={bundle.id}
                  className="p-6 border-2 hover:border-brand-teal transition-colors bg-white dark:bg-card relative overflow-hidden"
                >
                  {/* Badge */}
                  {bundle.badge && (
                    <div className="absolute top-4 right-4">
                      <Badge className="bg-gradient-to-r from-green-500 to-green-600 text-white border-0">
                        {bundle.badge}
                      </Badge>
                    </div>
                  )}

                  <div className="mb-4">
                    <Sparkles className="w-10 h-10 text-brand-teal mb-3" />
                    <h3 className="text-xl text-brand-blue dark:text-white mb-2">
                      {bundle.name}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      {bundle.description}
                    </p>
                  </div>

                  <div className="mb-4">
                    <div className="text-3xl text-brand-teal mb-1">
                      {bundle.priceRange}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      annually
                    </div>
                    <Badge className="mt-2 bg-green-100 text-green-700 border-0">
                      Save {bundle.discount}
                    </Badge>
                  </div>

                  <Button
                    onClick={() => handleContactSales(bundle.name)}
                    className="w-full bg-brand-blue hover:bg-brand-blue/90 text-white"
                  >
                    Contact Sales
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Card>
              ))}
            </div>

            {/* Bundle Benefits */}
            <Card className="p-6 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 border-blue-200 dark:border-blue-800">
              <h4 className="text-lg text-brand-blue dark:text-white mb-4">
                Bundle Benefits
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-brand-blue dark:text-white">
                      Multi-Module Discounts
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Save 10-20% when bundling multiple compliance modules
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-brand-blue dark:text-white">
                      Unified Evidence Management
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Single platform for all compliance frameworks
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-brand-blue dark:text-white">
                      Priority Onboarding
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Dedicated implementation support across all modules
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-brand-blue dark:text-white">
                      Flexible Connector Add-ons
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Add integrations at the same discounted rate
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            {/* Bundle Savings Calculator */}
            <Alert className="bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
              <AlertDescription className="text-sm">
                <strong className="text-green-700 dark:text-green-400">Example Savings:</strong>
                <span className="text-muted-foreground ml-2">
                  Mid-size hospital purchasing HIPAA + SOX separately: ~$225k / year. 
                  With 2-module bundle (10% off): ~$202k / year = <strong className="text-green-700 dark:text-green-400">$23k saved annually</strong>
                </span>
              </AlertDescription>
            </Alert>
          </TabsContent>
        </Tabs>

        {/* Info Box */}
        <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
          <p className="text-sm text-muted-foreground text-center">
            <strong>Note:</strong> All compliance modules include unlimited users, full platform access, dedicated compliance dashboards, and quarterly compliance reviews with our experts. Pricing depends on org size, automation needs, and scan volume.
          </p>
        </div>
      </div>

      {/* Payment Dialog */}
      {selectedModule && (
        <PaymentDialog
          isOpen={isPaymentDialogOpen}
          onClose={() => setPaymentDialogOpen(false)}
          selectedPlan={selectedModule}
          onPaymentComplete={handlePaymentComplete}
        />
      )}
    </>
  );
}
