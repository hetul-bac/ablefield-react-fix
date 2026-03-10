import {
  CreditCard,
  Plus,
  CheckCircle2,
  Plug,
  Download,
  FileText,
  Settings,
  Calculator,
  Activity,
  Shield,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "./PageHeader";
import { BillingPricingPlans } from "./BillingPricingPlans";
import { ComplianceBillingPlans } from "./ComplianceBillingPlans";
import { BundlePricingPlans } from "./BundlePricingPlans";
import { AccessibilityAddons } from "./AccessibilityAddons";
import { PricingCalculator } from "./PricingCalculator";
import { PaymentDialog } from "./PaymentDialog";
import { PurchaseScanCreditsDialog } from "./PurchaseScanCreditsDialog";
import { AutoRenewalSettings } from "./AutoRenewalSettings";
import { ExpirationReportsDialog } from "./ExpirationReportsDialog";
import { BillingAccessControl } from "./BillingAccessControl";
import { Progress } from "./ui/progress";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { formatUsd } from "../utils/formatCurrency";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./ui/alert-dialog";
import { toast } from "sonner";
import { TrustBadges } from "./TrustBadges";
import { BillingVersionSwitcher } from "./BillingVersionSwitcher";
import type { ProductType, BillingHistoryItem } from "../types/billing";
import type { UserRole } from "../utils/billingPermissions";
import {
  canAccessBillingHistory,
  getUserClientId,
  filterBillingHistoryByClientId,
} from "../utils/billingPermissions";

interface SelectedPlan {
  name: string;
  price: string;
  period: string;
}

interface BillingPageProps {
  userRole?: UserRole;
  username?: string;
}

export function BillingPage({
  userRole = "billingAdmin",
  username = "admin",
}: BillingPageProps) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("plan");
  const [managePlanView, setManagePlanView] = useState<
    "accessibility" | "compliance" | "bundles"
  >("accessibility");
  const [selectedPlan, setSelectedPlan] = useState<SelectedPlan | null>(null);
  const [isPaymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [isCancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [connectorToCancel, setConnectorToCancel] = useState<string | null>(
    null
  );
  const [isPurchaseCreditsDialogOpen, setPurchaseCreditsDialogOpen] =
    useState(false);
  const [isCancelPlanDialogOpen, setCancelPlanDialogOpen] = useState(false);
  const [isExpirationReportsOpen, setExpirationReportsOpen] = useState(false);

  // Get user's client ID for filtering
  const userClientId = getUserClientId(username);

  // Check if user can access billing history
  const canViewHistory = canAccessBillingHistory(userRole);

  // Scan usage state - Based on Advanced Plan: 1,500 scans/month
  const [scanUsage] = useState({
    limit: 1500, // Monthly scan limit
    used: 1247, // Scans used this month
    remaining: 253, // Remaining scans
    resetDate: "Dec 1, 2025", // Next reset date
  });

  // Active compliance modules state
  const [activeComplianceModules] = useState([
    { id: "healthcare", name: "Healthcare/HIPAA", price: 8000 },
    { id: "financial", name: "Financial/SOX_ITGC", price: 8000 },
  ]);

  // Active connectors state
  const [activeConnectors, setActiveConnectors] = useState([
    { id: "sap", name: "SAP S/4HANA", category: "ERP Compliance", price: 29 },
    { id: "okta", name: "Okta", category: "Identity & Access", price: 29 },
    {
      id: "aws",
      name: "AWS Compliance",
      category: "Cloud Infrastructure",
      price: 29,
    },
    {
      id: "deltek",
      name: "Deltek Costpoint",
      category: "DCAA Compliance",
      price: 29,
    },
    {
      id: "salesforce",
      name: "Salesforce Health Cloud",
      category: "Healthcare Compliance",
      price: 29,
    },
  ]);

  const handleSelectPlan = (plan: SelectedPlan) => {
    setSelectedPlan(plan);
    setPaymentDialogOpen(true);
  };

  const handlePaymentComplete = () => {
    setPaymentDialogOpen(false);
    setSelectedPlan(null);
  };

  const handleNavigateToConnectors = () => {
    navigate("/connectors");
  };

  const handleCancelConnector = (connectorId: string) => {
    setConnectorToCancel(connectorId);
    setCancelDialogOpen(true);
  };

  const confirmCancelConnector = () => {
    if (connectorToCancel) {
      const connector = activeConnectors.find(
        (c) => c.id === connectorToCancel
      );
      setActiveConnectors(
        activeConnectors.filter((c) => c.id !== connectorToCancel)
      );
      setCancelDialogOpen(false);
      setConnectorToCancel(null);

      toast.success("Subscription Canceled", {
        description: `${connector?.name} subscription has been canceled. You'll retain access until the end of your billing period.`,
      });
    }
  };

  const handlePurchaseCreditsComplete = (credits: number) => {
    toast.success("Credits Added Successfully", {
      description: `${credits.toLocaleString()} scan credits have been added to your account.`,
    });
  };

  const handleCancelPlan = () => {
    setCancelPlanDialogOpen(true);
  };

  const confirmCancelPlan = () => {
    setCancelPlanDialogOpen(false);
    toast.success("Plan Cancellation Requested", {
      description:
        "Your plan will remain active until the end of your billing period (Dec 31, 2025). No further charges will be applied.",
    });
  };

  // Calculate total costs
  const accessibilityPlanCost = 15000; // Advanced Plan
  const complianceCost = activeComplianceModules.reduce(
    (sum, module) => sum + module.price,
    0
  );
  const connectorsCost = activeConnectors.length * 29;
  const totalAnnualCost =
    accessibilityPlanCost + complianceCost + connectorsCost;

  return (
    <>
      {/* Page Header */}
      <PageHeader
        title='Billing'
        description='Manage your subscription, usage, add-ons, and billing history'
        badge={{ text: "V1 - Current", variant: "secondary" }}
        action={<BillingVersionSwitcher />}
        tabs={
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value='plan'>
                <CreditCard className='h-4 w-4 mr-2' />
                My Plan
              </TabsTrigger>
              <TabsTrigger value='manage'>
                <Settings className='h-4 w-4 mr-2' />
                Manage Plan
              </TabsTrigger>
              <TabsTrigger value='calculator'>
                <Calculator className='h-4 w-4 mr-2' />
                Calculator
              </TabsTrigger>
              <TabsTrigger value='addons'>
                <Plug className='h-4 w-4 mr-2' />
                Add-ons
              </TabsTrigger>
              {canViewHistory && (
                <>
                  <TabsTrigger value='autorenewal'>
                    <RefreshCw className='h-4 w-4 mr-2' />
                    Auto-Renewal
                  </TabsTrigger>
                  <TabsTrigger value='history'>
                    <FileText className='h-4 w-4 mr-2' />
                    History
                  </TabsTrigger>
                </>
              )}
            </TabsList>
          </Tabs>
        }
      />

      {/* Main Content */}
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8'>
        {/* My Plan Tab */}
        {activeTab === "plan" && (
          <div className='space-y-6'>
            {/* Accessibility Plan Card */}
            <Card>
              <CardHeader>
                <div className='flex items-center justify-between'>
                  <div>
                    <CardTitle className='text-2xl text-brand-blue dark:text-white'>
                      Advanced Plan (Accessibility)
                    </CardTitle>
                    <CardDescription className='mt-1'>
                      1,500 scans/month with advanced accessibility features
                    </CardDescription>
                  </div>
                  <Badge className='bg-green-100 text-green-700 border-0'>
                    Active
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className='space-y-6'>
                {/* Scan Usage Section */}
                <div className='p-4 bg-muted/30 rounded-lg border border-border'>
                  <div className='flex items-center justify-between mb-3'>
                    <h3 className='text-sm text-brand-blue dark:text-white flex items-center gap-2'>
                      <Activity className='h-4 w-4' />
                      Monthly Scan Usage
                    </h3>
                    <Button
                      onClick={() => setPurchaseCreditsDialogOpen(true)}
                      variant='ghost'
                      size='sm'
                      className='text-brand-teal hover:text-brand-blue'
                    >
                      <Plus className='h-4 w-4 mr-2' />
                      Buy Scan Credits
                    </Button>
                  </div>

                  <div className='space-y-3'>
                    <div className='flex items-center justify-between mb-2'>
                      <p className='text-sm text-muted-foreground'>
                        {scanUsage.used.toLocaleString()} of{" "}
                        {scanUsage.limit.toLocaleString()} scans used
                      </p>
                      <Badge
                        variant={
                          scanUsage.remaining < 100
                            ? "destructive"
                            : scanUsage.remaining < 300
                            ? "secondary"
                            : "default"
                        }
                        className={
                          scanUsage.remaining >= 100 &&
                          scanUsage.remaining < 300
                            ? "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300"
                            : ""
                        }
                      >
                        {scanUsage.remaining} Remaining
                      </Badge>
                    </div>
                    <Progress
                      value={(scanUsage.used / scanUsage.limit) * 100}
                      className='h-2'
                    />
                    <p className='text-xs text-muted-foreground'>
                      Resets on {scanUsage.resetDate}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Compliance Modules Card */}
            <Card>
              <CardHeader>
                <div className='flex items-center justify-between'>
                  <div>
                    <CardTitle className='text-2xl text-brand-teal dark:text-white flex items-center gap-2'>
                      <Shield className='h-5 w-5' />
                      Compliance Modules
                    </CardTitle>
                    <CardDescription className='mt-1'>
                      Active compliance monitoring and evidence management
                    </CardDescription>
                  </div>
                  <Badge className='bg-green-100 text-green-700 border-0'>
                    {activeComplianceModules.length} Active
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4'>
                  {activeComplianceModules.map((module) => (
                    <div
                      key={module.id}
                      className='p-4 rounded-lg border border-border bg-muted/30'
                    >
                      <div className='flex items-start justify-between mb-2'>
                        <div>
                          <h3 className='text-brand-teal dark:text-white mb-1'>
                            {module.name}
                          </h3>
                          <p className='text-xs text-muted-foreground'>
                            Evidence Library • AI Rule Interpreter • Policy
                            Advisor
                          </p>
                        </div>
                        <CheckCircle2 className='h-5 w-5 text-green-600 dark:text-green-400' />
                      </div>
                      <div className='flex items-center justify-between mt-3 pt-3 border-t border-border'>
                        <span className='text-xs text-muted-foreground'>
                          Annual
                        </span>
                        <span className='text-sm'>
                          ${formatUsd(Number(module.price))} / year
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Total Cost Summary */}
            <Card className='border-2 border-brand-teal'>
              <CardContent className='p-6'>
                <h3 className='text-lg text-brand-blue dark:text-white mb-4'>
                  Annual Cost Summary
                </h3>

                <div className='space-y-3'>
                  <div className='flex items-baseline justify-between'>
                    <span className='text-sm text-muted-foreground'>
                      Advanced Plan (Accessibility)
                    </span>
                    <div className='flex items-baseline gap-2'>
                      <span className='text-lg text-brand-blue dark:text-white'>
                        ${formatUsd(accessibilityPlanCost)}
                      </span>
                      <span className='text-sm text-muted-foreground'> / year</span>
                    </div>
                  </div>

                  <div className='flex items-baseline justify-between'>
                    <span className='text-sm text-muted-foreground'>
                      Compliance Modules ({activeComplianceModules.length})
                    </span>
                    <div className='flex items-baseline gap-2'>
                      <span className='text-lg text-brand-teal dark:text-white'>
                        ${formatUsd(complianceCost)}
                      </span>
                      <span className='text-sm text-muted-foreground'> / year</span>
                    </div>
                  </div>

                  <div className='flex items-baseline justify-between pb-3 border-b border-border'>
                    <span className='text-sm text-muted-foreground'>
                      Connector Add-ons ({activeConnectors.length})
                    </span>
                    <div className='flex items-baseline gap-2'>
                      <span className='text-lg text-muted-foreground'>
                        ${connectorsCost}
                      </span>
                      <span className='text-sm text-muted-foreground'> / year</span>
                    </div>
                  </div>

                  <div className='flex items-baseline justify-between pt-2'>
                    <span className='text-lg text-brand-blue dark:text-white'>
                      Total Annual Cost
                    </span>
                    <div className='flex items-baseline gap-2'>
                      <span className='text-3xl text-brand-blue dark:text-white'>
                        ${formatUsd(totalAnnualCost)}
                      </span>
                      <span className='text-sm text-muted-foreground'> / year</span>
                    </div>
                  </div>

                  <p className='text-sm text-muted-foreground pt-2'>
                    Average: $
                    {formatUsd(Math.round(totalAnnualCost / 12))} / month
                  </p>
                </div>

                {/* Info Note */}
                <div className='mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800'>
                  <p className='text-sm text-muted-foreground'>
                    <strong>Note:</strong> Your plan includes{" "}
                    {activeComplianceModules.length} compliance module
                    {activeComplianceModules.length !== 1 ? "s" : ""} and{" "}
                    {activeConnectors.length} active connector add-on
                    {activeConnectors.length !== 1 ? "s" : ""}. You can add more
                    modules or connectors anytime.
                  </p>
                </div>

                {/* Cancel Plan Button */}
                <div className='pt-4 border-t border-border mt-4'>
                  <Button
                    variant='outline'
                    onClick={handleCancelPlan}
                    className='w-full border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/20'
                  >
                    Cancel Plan
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Trust Badges */}
            <div className='mt-6'>
              <TrustBadges variant='inline' />
            </div>
          </div>
        )}

        {/* Manage Plan Tab */}
        {activeTab === "manage" && (
          <div className='space-y-6'>
            {/* Product Type Selector */}
            <div className='flex gap-2 justify-center'>
              <Button
                variant={
                  managePlanView === "accessibility" ? "default" : "outline"
                }
                onClick={() => setManagePlanView("accessibility")}
                className={
                  managePlanView === "accessibility"
                    ? "bg-brand-blue hover:bg-brand-blue/90 text-white"
                    : ""
                }
              >
                Accessibility Plans
              </Button>
              <Button
                variant={
                  managePlanView === "compliance" ? "default" : "outline"
                }
                onClick={() => setManagePlanView("compliance")}
                className={
                  managePlanView === "compliance"
                    ? "bg-brand-teal hover:bg-brand-teal/90 text-white"
                    : ""
                }
              >
                Compliance Modules
              </Button>
              <Button
                variant={managePlanView === "bundles" ? "default" : "outline"}
                onClick={() => setManagePlanView("bundles")}
                className={
                  managePlanView === "bundles"
                    ? "bg-gradient-to-r from-brand-blue to-brand-teal text-white hover:opacity-90"
                    : ""
                }
              >
                Bundle Packages
              </Button>
            </div>

            {/* Content based on selected view */}
            {managePlanView === "accessibility" && (
              <BillingPricingPlans onSelectPlan={handleSelectPlan} />
            )}

            {managePlanView === "compliance" && (
              <ComplianceBillingPlans onSelectModule={handleSelectPlan} />
            )}

            {managePlanView === "bundles" && (
              <BundlePricingPlans onSelectBundle={handleSelectPlan} />
            )}

            {/* Trust Badges */}
            <div className='mt-6'>
              <TrustBadges variant='inline' />
            </div>
          </div>
        )}

        {/* Pricing Calculator Tab */}
        {activeTab === "calculator" && (
          <div className='space-y-6'>
            <PricingCalculator />

            {/* Trust Badges */}
            <div className='mt-6'>
              <TrustBadges variant='inline' />
            </div>
          </div>
        )}

        {/* Add-ons Tab */}
        {activeTab === "addons" && (
          <div className='space-y-6'>
            {/* Accessibility Add-ons */}
            <AccessibilityAddons />

            {/* Compliance Connector Add-ons */}
            <Card>
              <CardHeader>
                <div className='flex items-center justify-between'>
                  <div>
                    <CardTitle className='flex items-center gap-2 text-brand-blue dark:text-white'>
                      <Plug className='h-5 w-5' />
                      Active Compliance Connectors
                    </CardTitle>
                    <CardDescription className='mt-1'>
                      Manage your compliance connector integrations
                    </CardDescription>
                  </div>
                  <Button
                    className='bg-brand-teal hover:bg-brand-teal/90 text-white'
                    size='sm'
                    onClick={handleNavigateToConnectors}
                  >
                    <Plus className='h-4 w-4 mr-2' />
                    Add Connectors
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {activeConnectors.length > 0 ? (
                  <>
                    <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4'>
                      {activeConnectors.map((connector) => (
                        <div
                          key={connector.id}
                          className='p-4 rounded-lg border border-border bg-muted/30'
                        >
                          <div className='flex items-start justify-between mb-2'>
                            <div>
                              <h3 className='text-brand-blue dark:text-white mb-1'>
                                {connector.name}
                              </h3>
                              <p className='text-xs text-muted-foreground'>
                                {connector.category}
                              </p>
                            </div>
                            <CheckCircle2 className='h-5 w-5 text-green-600 dark:text-green-400' />
                          </div>
                          <div className='flex items-center justify-between mt-3 pt-3 border-t border-border'>
                            <span className='text-xs text-muted-foreground'>
                              Annual
                            </span>
                            <span className='text-sm'>
                              ${formatUsd(Number(connector.price))} / year
                            </span>
                          </div>
                          <Button
                            variant='outline'
                            size='sm'
                            className='w-full mt-3 text-xs border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/20'
                            onClick={() => handleCancelConnector(connector.id)}
                          >
                            Cancel Subscription
                          </Button>
                        </div>
                      ))}
                    </div>

                    <div className='mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800'>
                      <p className='text-sm text-muted-foreground'>
                        <strong>Total connector add-ons:</strong>{" "}
                        {activeConnectors.length} connector
                        {activeConnectors.length !== 1 ? "s" : ""} •{" "}
                        <strong>Annual cost:</strong> $
                        {formatUsd(activeConnectors.length * 29)} / year
                      </p>
                    </div>
                  </>
                ) : (
                  <div className='text-center py-12'>
                    <Plug className='h-12 w-12 mx-auto text-muted-foreground mb-4' />
                    <h3 className='text-lg text-brand-blue dark:text-white mb-2'>
                      No Active Connectors
                    </h3>
                    <p className='text-sm text-muted-foreground mb-4'>
                      Add connector integrations to enhance your compliance
                      monitoring
                    </p>
                    <Button
                      className='bg-brand-teal hover:bg-brand-teal/90 text-white'
                      onClick={handleNavigateToConnectors}
                    >
                      <Plus className='h-4 w-4 mr-2' />
                      Browse Connectors
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Trust Badges */}
            <div className='mt-6'>
              <TrustBadges variant='inline' />
            </div>
          </div>
        )}

        {/* Auto-Renewal Tab */}
        {activeTab === "autorenewal" && (
          <BillingAccessControl
            userRole={userRole}
            requiredPermission='canConfigureAutoRenewal'
            fallbackMessage='Only Billing Administrators can configure auto-renewal settings.'
          >
            <div className='space-y-6'>
              <AutoRenewalSettings clientId={userClientId} />

              {/* Expiration Reports Button */}
              <Card className='border-2 border-dashed border-brand-teal'>
                <CardContent className='p-6 text-center'>
                  <AlertCircle className='w-12 h-12 mx-auto text-brand-teal mb-4' />
                  <h3 className='text-xl text-brand-blue dark:text-white mb-2'>
                    View Expiration Reports
                  </h3>
                  <p className='text-muted-foreground mb-4 max-w-2xl mx-auto'>
                    Access automated expiration reports that are sent to Billing
                    Administrators, Account Executives, and Account Managers
                    before renewal dates.
                  </p>
                  <Button
                    onClick={() => setExpirationReportsOpen(true)}
                    className='bg-brand-teal hover:bg-brand-teal/90 text-white'
                  >
                    <FileText className='h-4 w-4 mr-2' />
                    View Reports
                  </Button>
                </CardContent>
              </Card>

              {/* Trust Badges */}
              <div className='mt-6'>
                <TrustBadges variant='inline' />
              </div>
            </div>
          </BillingAccessControl>
        )}

        {/* Billing History Tab */}
        {activeTab === "history" && (
          <div className='space-y-6'>
            <Card>
              <CardHeader>
                <CardTitle className='flex items-center gap-2 text-brand-blue dark:text-white'>
                  <FileText className='h-5 w-5' />
                  Billing History
                </CardTitle>
                <CardDescription>
                  View and download all your invoices and transaction history
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className='overflow-x-auto'>
                  <table className='w-full'>
                    <thead>
                      <tr className='border-b'>
                        <th className='text-left p-3 text-sm text-muted-foreground'>
                          Invoice
                        </th>
                        <th className='text-left p-3 text-sm text-muted-foreground'>
                          Description
                        </th>
                        <th className='text-left p-3 text-sm text-muted-foreground'>
                          Date
                        </th>
                        <th className='text-left p-3 text-sm text-muted-foreground'>
                          Amount
                        </th>
                        <th className='text-left p-3 text-sm text-muted-foreground'>
                          Status
                        </th>
                        <th className='text-right p-3 text-sm text-muted-foreground'>
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className='border-b hover:bg-muted/50'>
                        <td className='p-3 text-sm text-brand-blue'>
                          #INV-2025-001
                        </td>
                        <td className='p-3 text-sm text-muted-foreground'>
                          Advanced Plan + Compliance Modules
                        </td>
                        <td className='p-3 text-sm text-muted-foreground'>
                          Jan 1, 2025
                        </td>
                        <td className='p-3 text-sm text-brand-blue dark:text-white'>
                          $31,145
                        </td>
                        <td className='p-3'>
                          <Badge className='bg-green-100 text-green-700 border-0'>
                            Paid
                          </Badge>
                        </td>
                        <td className='p-3 text-right'>
                          <Button
                            variant='ghost'
                            size='sm'
                            className='text-brand-teal hover:text-brand-blue'
                          >
                            <Download className='h-4 w-4 mr-2' />
                            Download
                          </Button>
                        </td>
                      </tr>
                      <tr className='border-b hover:bg-muted/50'>
                        <td className='p-3 text-sm text-brand-blue'>
                          #INV-2024-012
                        </td>
                        <td className='p-3 text-sm text-muted-foreground'>
                          Expansion Plan Annual Renewal
                        </td>
                        <td className='p-3 text-sm text-muted-foreground'>
                          Dec 1, 2024
                        </td>
                        <td className='p-3 text-sm text-brand-blue dark:text-white'>
                          $2,500
                        </td>
                        <td className='p-3'>
                          <Badge className='bg-green-100 text-green-700 border-0'>
                            Paid
                          </Badge>
                        </td>
                        <td className='p-3 text-right'>
                          <Button
                            variant='ghost'
                            size='sm'
                            className='text-brand-teal hover:text-brand-blue'
                          >
                            <Download className='h-4 w-4 mr-2' />
                            Download
                          </Button>
                        </td>
                      </tr>
                      <tr className='border-b hover:bg-muted/50'>
                        <td className='p-3 text-sm text-brand-blue'>
                          #INV-2024-011
                        </td>
                        <td className='p-3 text-sm text-muted-foreground'>
                          Connector Add-ons (5 connectors)
                        </td>
                        <td className='p-3 text-sm text-muted-foreground'>
                          Nov 15, 2024
                        </td>
                        <td className='p-3 text-sm text-brand-blue dark:text-white'>
                          $145
                        </td>
                        <td className='p-3'>
                          <Badge className='bg-green-100 text-green-700 border-0'>
                            Paid
                          </Badge>
                        </td>
                        <td className='p-3 text-right'>
                          <Button
                            variant='ghost'
                            size='sm'
                            className='text-brand-teal hover:text-brand-blue'
                          >
                            <Download className='h-4 w-4 mr-2' />
                            Download
                          </Button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Payment Dialog */}
      {selectedPlan && (
        <PaymentDialog
          isOpen={isPaymentDialogOpen}
          onClose={() => setPaymentDialogOpen(false)}
          selectedPlan={selectedPlan}
          onPaymentComplete={handlePaymentComplete}
        />
      )}

      {/* Purchase Credits Dialog */}
      <PurchaseScanCreditsDialog
        isOpen={isPurchaseCreditsDialogOpen}
        onClose={() => setPurchaseCreditsDialogOpen(false)}
        onPurchaseComplete={handlePurchaseCreditsComplete}
      />

      {/* Cancel Connector Dialog */}
      <AlertDialog open={isCancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel Connector Subscription?</AlertDialogTitle>
            <AlertDialogDescription>
              This will cancel your connector subscription. You'll retain access
              until the end of your current billing period.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep Subscription</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmCancelConnector}
              className='bg-red-600 hover:bg-red-700 text-white'
            >
              Cancel Subscription
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Cancel Plan Dialog */}
      <AlertDialog
        open={isCancelPlanDialogOpen}
        onOpenChange={setCancelPlanDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel Your Plan?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to cancel your plan? You'll retain access
              until the end of your billing period (Dec 31, 2025), but no
              further charges will be applied.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep Plan</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmCancelPlan}
              className='bg-red-600 hover:bg-red-700 text-white'
            >
              Cancel Plan
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Expiration Reports Dialog */}
      <ExpirationReportsDialog
        open={isExpirationReportsOpen}
        onOpenChange={setExpirationReportsOpen}
        clientId={userClientId}
      />
    </>
  );
}
