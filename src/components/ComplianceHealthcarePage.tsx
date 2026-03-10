import { ComplianceSidebar } from "./compliance/ComplianceSidebar";
import { PageHeader } from "./PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { useState, useEffect, useMemo } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import {
  HeartPulse,
  Shield,
  FileText,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Users,
  Database,
  Lock,
  FileCheck,
  Sparkles,
  Download,
  Plus,
  ExternalLink,
  ShoppingCart,
} from "lucide-react";
import { ComplianceDashboardLayout } from "./ComplianceDashboardLayout";
import { EvidenceLibrary } from "./EvidenceLibrary";
import { RuleInterpreterEngine } from "./RuleInterpreterEngine";
import { PolicyAdvisor } from "./PolicyAdvisor";
import { HealthcareAuditReports } from "./HealthcareAuditReports";
import { showSuccessToast, showErrorToast } from "../lib/toast-notifications";
import { motion } from "motion/react";
import { SafeguardsTabsView } from "./healthcare/SafeguardsTabsView";
import { TrustBadges } from "./TrustBadges";
import { ValidationHistoryPage } from "./ValidationHistoryPage";
import { RiskSummaryTabs } from "./RiskSummaryTabs";
import {
  useConnectorData,
  extractConnectionIds,
} from "../hooks/useConnectorData";
import { useUser } from "../lib/user-context";
import { PERMISSION_CODES } from "../lib/permissions";
import { SchedulesPage } from "./healthcare/SchedulesPage";
import { useValidationResultsSummaryQuery } from "../hooks/useHealthcare";
import { getBillingCapabilities } from "../lib/api/billing";
import { queryClient } from "../lib/react-query";
import { PurchaseAddonDialog } from "./PurchaseAddonDialog";
import { initialConnectors } from "./connectors";

interface BAAVendor {
  id: string;
  vendorName: string;
  service: string;
  signedDate: string;
  expirationDate: string;
  status: "active" | "expiring" | "pending";
  daysUntilExpiration: number;
}

const mockBAAVendors: BAAVendor[] = [
  {
    id: "BAA-001",
    vendorName: "HealthTech Labs",
    service: "Lab Results API",
    signedDate: "Mar 15, 2024",
    expirationDate: "Mar 15, 2025",
    status: "active",
    daysUntilExpiration: 130,
  },
  {
    id: "BAA-002",
    vendorName: "MediCloud Storage",
    service: "Cloud Data Storage",
    signedDate: "Jan 10, 2024",
    expirationDate: "Jan 10, 2025",
    status: "expiring",
    daysUntilExpiration: 66,
  },
  {
    id: "BAA-003",
    vendorName: "RxPharm Connect",
    service: "Prescription Management",
    signedDate: "Sep 20, 2023",
    expirationDate: "Sep 20, 2024",
    status: "expiring",
    daysUntilExpiration: -46,
  },
  {
    id: "BAA-004",
    vendorName: "SecureMessaging Inc",
    service: "Patient Communication",
    signedDate: "Jun 5, 2024",
    expirationDate: "Jun 5, 2025",
    status: "active",
    daysUntilExpiration: 212,
  },
  {
    id: "BAA-005",
    vendorName: "DiagnosticHub",
    service: "Imaging Services",
    signedDate: "",
    expirationDate: "",
    status: "pending",
    daysUntilExpiration: 0,
  },
];

export function ComplianceHealthcarePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  // Get AWS HIPAA connection ID
  const { getCompany, isCompanyAdmin, isPlatformSuperAdmin, hasAnyPermission } = useUser();
  const companyMembership = getCompany();
  const canPurchase =
    isCompanyAdmin() ||
    isPlatformSuperAdmin() ||
    hasAnyPermission([PERMISSION_CODES.BILLING_EDIT]);
  const organizationId =
    companyMembership?.id || companyMembership?.company_id || "";
  const { data: connectorData, isLoading: isLoadingConnectorData } =
    useConnectorData(organizationId);
  const connectionIds = connectorData
    ? extractConnectionIds(connectorData)
    : {};
  const awsHipaaConnectionId = connectionIds["aws-hipaa"];
  const isAWSHIPAAConnected = !!awsHipaaConnectionId;

  // Billing capabilities: connector/compliance purchase checks (no billing permission required)
  const { data: billingCapabilities } = useQuery({
    queryKey: ["billing-capabilities", organizationId],
    queryFn: () => getBillingCapabilities(organizationId || undefined),
    enabled: !!organizationId,
  });
  const isAWSHIPAAPurchased = useMemo(() => {
    const addons = billingCapabilities?.active_addons ?? [];
    return addons.some((item) => {
      const code = item.addon?.code ?? "";
      return code === "connector_aws_hipaa" || code === "connector_aws";
    });
  }, [billingCapabilities]);

  // Compliance module purchase check (from active_addons)
  const isComplianceModulePurchased = useMemo(() => {
    const addons = billingCapabilities?.active_addons ?? [];
    return addons.some(
      (item) =>
        item.addon?.category === "compliance" &&
        item.addon?.code === "compliance_hipaa"
    );
  }, [billingCapabilities]);

  const [purchaseConnectorDialogOpen, setPurchaseConnectorDialogOpen] =
    useState(false);
  const awsHipaaConnector = useMemo(
    () => initialConnectors.find((c) => c.id === "aws-hipaa") ?? null,
    []
  );

  // Get active tab from URL query params, default to "dashboard"
  const tabFromUrl = searchParams.get("tab") || "dashboard";
  const [activeTab, setActiveTab] = useState(tabFromUrl);

  // Sync activeTab with URL query params when URL changes externally
  useEffect(() => {
    const currentTab = searchParams.get("tab") || "dashboard";
    setActiveTab(currentTab);
  }, [searchParams]);

  // Update URL when tab changes
  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    const newSearchParams = new URLSearchParams(searchParams);
    if (tab === "dashboard") {
      newSearchParams.delete("tab");
    } else {
      newSearchParams.set("tab", tab);
    }
    navigate(`/compliance/healthcare?${newSearchParams.toString()}`, {
      replace: true,
    });
  };
  const [isValidating, setIsValidating] = useState(false);

  // Shared query for validation results summary (single API call for overview)
  const {
    data: validationSummary = null,
    isPending: loadingDashboard,
    isError: summaryError,
    error: summaryErrorDetail,
  } = useValidationResultsSummaryQuery(awsHipaaConnectionId ?? null);

  useEffect(() => {
    if (summaryError && summaryErrorDetail) {
      showErrorToast(
        summaryErrorDetail.message || "Failed to load validation summary"
      );
    }
  }, [summaryError, summaryErrorDetail]);

  // Dashboard data - removed static data, only use real data from riskDashboard

  const handleRunValidation = () => {
    setIsValidating(true);
    setTimeout(() => {
      setIsValidating(false);
      showSuccessToast("AI validation completed. 23 evidence items validated.");
    }, 3000);
  };

  const handleGenerateReport = () => {
    showSuccessToast(
      "Generating HIPAA audit report... Download will start shortly."
    );
  };

  const handleViewEvidence = () => {
    handleTabChange("evidence");
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return (
          <Badge className='bg-green-100 text-green-700 border-0 text-xs'>
            Active
          </Badge>
        );
      case "expiring":
        return (
          <Badge className='bg-yellow-100 text-yellow-700 border-0 text-xs'>
            Expiring Soon
          </Badge>
        );
      case "pending":
        return (
          <Badge className='bg-red-100 text-red-700 border-0 text-xs'>
            Pending Signature
          </Badge>
        );
      default:
        return null;
    }
  };

  const activeVendors = mockBAAVendors.filter(
    (v) => v.status === "active"
  ).length;
  const expiringVendors = mockBAAVendors.filter(
    (v) => v.status === "expiring"
  ).length;
  const pendingVendors = mockBAAVendors.filter(
    (v) => v.status === "pending"
  ).length;

  // BAA Management Widget
  const baaWidget = (
    <Card className='p-6'>
      <div className='flex items-center justify-between mb-6'>
        <div className='flex items-center gap-3'>
          <div className='w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center'>
            <FileCheck className='w-5 h-5 text-purple-600' />
          </div>
          <div>
            <h3 className='text-lg'>BAA Management</h3>
            <p className='text-sm text-muted-foreground'>
              Business Associate Agreements
            </p>
          </div>
        </div>
        <Button
          size='sm'
          onClick={() => handleTabChange("baa")}
          className='bg-brand-blue hover:bg-brand-blue/90 text-white'
        >
          Manage BAAs
        </Button>
      </div>

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-4 sm:mb-6'>
        <Card className='p-4'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-sm text-muted-foreground'>Active BAAs</p>
              <p className='text-2xl mt-1 text-green-600'>{activeVendors}</p>
            </div>
            <div className='w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center'>
              <CheckCircle2 className='w-5 h-5 text-green-600' />
            </div>
          </div>
        </Card>
        <Card className='p-4'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-sm text-muted-foreground'>
                Expiring in 30 Days
              </p>
              <p className='text-2xl mt-1 text-yellow-600'>{expiringVendors}</p>
            </div>
            <div className='w-10 h-10 rounded-full bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center'>
              <Clock className='w-5 h-5 text-yellow-600' />
            </div>
          </div>
        </Card>
        <Card className='p-4'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-sm text-muted-foreground'>Pending Signature</p>
              <p className='text-2xl mt-1 text-red-600'>{pendingVendors}</p>
            </div>
            <div className='w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center'>
              <AlertTriangle className='w-5 h-5 text-red-600' />
            </div>
          </div>
        </Card>
      </div>

      {expiringVendors + pendingVendors > 0 && (
        <div className='space-y-2'>
          <p className='text-sm font-medium mb-3'>Requires Attention:</p>
          {mockBAAVendors
            .filter((v) => v.status === "expiring" || v.status === "pending")
            .slice(0, 3)
            .map((vendor) => (
              <div
                key={vendor.id}
                className='flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg'
              >
                <div className='flex-1'>
                  <p className='text-sm font-medium'>{vendor.vendorName}</p>
                  <p className='text-xs text-muted-foreground'>
                    {vendor.service}
                  </p>
                </div>
                {getStatusBadge(vendor.status)}
              </div>
            ))}
        </div>
      )}
    </Card>
  );

  return (
    <>
      {/* Full-width Header */}
      <div className='w-full bg-background border-b'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6'>
          <div className='flex items-start justify-between'>
            <div>
              <h1 className='text-3xl text-brand-blue dark:text-white mb-2'>
                Healthcare Compliance (HIPAA)
              </h1>
              <p className='text-muted-foreground'>
                AI-powered HIPAA compliance monitoring and validation
              </p>
            </div>
            {!isLoadingConnectorData && (
              <Badge
                className={
                  isAWSHIPAAConnected
                    ? "bg-green-100 text-green-700 border-green-300 text-xs px-3 py-1"
                    : "bg-yellow-100 text-yellow-700 border-yellow-300 text-xs px-3 py-1"
                }
              >
                {isAWSHIPAAConnected ? "Monitoring Active" : "Not Connected"}
              </Badge>
            )}
          </div>
        </div>
      </div>

      {/* Sidebar + Content: when not connected, show warning on Overview / Evidence Library / AI Rule Interpreter / Schedule */}
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
        <div className='flex gap-6 h-full'>
          <ComplianceSidebar
            module='healthcare'
            activeTab={activeTab}
            onTabChange={handleTabChange}
          />

          <div className='flex-1 overflow-y-auto py-8'>
            {!billingCapabilities ? (
              <div className='flex justify-center py-12'>
                <div className='animate-spin rounded-full h-10 w-10 border-b-2 border-brand-blue' />
              </div>
            ) : !isComplianceModulePurchased &&
              [
                "dashboard",
                "evidence",
                "validation",
                "schedules",
                "validation-history",
                "policy",
              ].includes(activeTab) ? (
              <Card className='max-w-2xl mx-auto p-8 border border-yellow-400 dark:border-yellow-500 bg-yellow-50 dark:bg-yellow-950/30 shadow-sm'>
                <div className='text-center space-y-6'>
                  <div className='inline-flex items-center justify-center w-14 h-14 rounded-full bg-yellow-100 dark:bg-yellow-900/50'>
                    <AlertTriangle className='w-7 h-7 text-yellow-600 dark:text-yellow-500' />
                  </div>
                  <div>
                    <h3 className='text-lg font-semibold text-yellow-900 dark:text-yellow-100 mb-2'>
                      Healthcare/HIPAA Compliance Module Not Purchased
                    </h3>
                    <p className='text-sm text-yellow-800 dark:text-yellow-200 text-balance'>
                      Purchase the Healthcare/HIPAA compliance module from
                      Billing to access this compliance dashboard and all
                      related features.
                    </p>
                  </div>
                  <Button
                    onClick={() => navigate("/settings/billing")}
                    className='bg-brand-blue hover:bg-brand-blue/90 text-white shadow-sm'
                  >
                    <ShoppingCart className='w-4 h-4 mr-2' />
                    Go to Billing
                  </Button>
                </div>
              </Card>
            ) : !isLoadingConnectorData &&
              !isAWSHIPAAConnected &&
              ["dashboard", "evidence", "validation", "schedules"].includes(
                activeTab
              ) ? (
              <Card className='max-w-2xl mx-auto p-8 border border-yellow-400 dark:border-yellow-500 bg-yellow-50 dark:bg-yellow-950/30 shadow-sm'>
                <div className='text-center space-y-6'>
                  <div className='inline-flex items-center justify-center w-14 h-14 rounded-full bg-yellow-100 dark:bg-yellow-900/50'>
                    <AlertTriangle className='w-7 h-7 text-yellow-600 dark:text-yellow-500' />
                  </div>
                  <div>
                    <h3 className='text-lg font-semibold text-yellow-900 dark:text-yellow-100 mb-2'>
                      AWS HIPAA Connector Not Connected
                    </h3>
                    <p className='text-sm text-yellow-800 dark:text-yellow-200 text-balance'>
                      {isAWSHIPAAPurchased
                        ? "You have purchased the AWS HIPAA connector. Connect it in the Connectors page to view validation data and use all Healthcare Compliance features."
                        : "Buy and connect the AWS HIPAA connector to use Healthcare Compliance (HIPAA). Purchase the connector from the Connectors page, then configure and connect it."}
                    </p>
                  </div>
                  <div className='flex flex-col sm:flex-row gap-3 justify-center pt-2'>
                    {!isAWSHIPAAPurchased && (
                      <Button
                        onClick={() => canPurchase && setPurchaseConnectorDialogOpen(true)}
                        className='bg-brand-blue hover:bg-brand-blue/90 text-white shadow-sm'
                      >
                        <ShoppingCart className='w-4 h-4 mr-2' />
                        {canPurchase ? "Buy Connector" : "Contact your admin"}
                      </Button>
                    )}
                    <Button
                      onClick={() => navigate("/connectors")}
                      variant='outline'
                      className='border border-yellow-500 dark:border-yellow-400 text-yellow-800 dark:text-yellow-200 hover:bg-yellow-100 dark:hover:bg-yellow-900/40 font-medium'
                    >
                      <ExternalLink className='w-4 h-4 mr-2' />
                      Go to Connectors
                    </Button>
                  </div>
                </div>
              </Card>
            ) : (
              <>
                {/* Dashboard View */}
                {activeTab === "dashboard" && (
                  <>
                    {/* Show loading state while checking connector or loading dashboard */}
                    {isLoadingConnectorData || loadingDashboard ? (
                      <div className='flex items-center justify-center py-12'>
                        <div className='text-center'>
                          <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-brand-blue mx-auto'></div>
                          <p className='mt-4 text-gray-600 dark:text-gray-400'>
                            Loading dashboard data...
                          </p>
                        </div>
                      </div>
                    ) : (
                      <>
                        <ComplianceDashboardLayout
                          moduleTitle='Healthcare Compliance (HIPAA)'
                          moduleSubtitle='AI-powered HIPAA compliance monitoring and validation'
                          badgeText={
                            isAWSHIPAAConnected
                              ? "Monitoring Active"
                              : "Not Connected"
                          }
                          heroMetrics={
                            validationSummary
                              ? [
                                  {
                                    label: "Overall Risk Score",
                                    value: `${Math.round(
                                      validationSummary.summary.fail_rate
                                    )}`,
                                    change: `Fail Level: ${validationSummary.summary.fail_level}`,
                                    trend: "neutral" as const,
                                    icon: (
                                      <Shield className='w-5 h-5 text-red-600' />
                                    ),
                                    color: "bg-red-100 dark:bg-red-900/30",
                                  },
                                  {
                                    label: "Risk Behavior",
                                    value: validationSummary.summary.fail_level,
                                    change: `${validationSummary.fail_level_distribution.CRITICAL} critical`,
                                    trend: "neutral" as const,
                                    icon: (
                                      <Activity className='w-5 h-5 text-orange-600' />
                                    ),
                                    color:
                                      "bg-orange-100 dark:bg-orange-900/30",
                                  },
                                  {
                                    label: "Total Violations",
                                    value: validationSummary.summary.total_results ?? 0,
                                    change: `${validationSummary.summary.pass_count ?? 0} Passed | ${validationSummary.summary.partial_count ?? 0} Partial | ${validationSummary.summary.fail_count} Failed`,
                                    trend: "neutral" as const,
                                    icon: (
                                      <AlertTriangle className='w-5 h-5 text-red-600' />
                                    ),
                                    color: "bg-red-100 dark:bg-red-900/30",
                                  },
                                ]
                              : []
                          }
                          overallScore={
                            validationSummary
                              ? Math.round(
                                  100 - validationSummary.summary.fail_rate
                                )
                              : 0
                          }
                          compliancePosture={[]}
                          criticalIssues={[]}
                          recentActivity={[]}
                          onRunValidation={handleRunValidation}
                          onGenerateReport={handleGenerateReport}
                          onViewEvidence={handleViewEvidence}
                        />
                        {isAWSHIPAAConnected && (
                          <div className='mt-8'>
                            <RiskSummaryTabs />
                          </div>
                        )}
                      </>
                    )}
                  </>
                )}

                {/* Safeguards & Controls View */}
                {activeTab === "safeguards" && (
                  <SafeguardsTabsView
                    onEvidenceCollected={() => handleTabChange("validation")}
                  />
                )}

                {/* Evidence Library View */}
                {activeTab === "evidence" && (
                  <EvidenceLibrary
                    moduleType='healthcare'
                    onValidateEvidence={(evidenceId) => {
                      showSuccessToast(
                        `Re-validating evidence ${evidenceId}...`
                      );
                      handleTabChange("validation");
                    }}
                  />
                )}

                {/* AI Rule Interpreter View */}
                {activeTab === "validation" && (
                  <RuleInterpreterEngine
                    moduleType='healthcare'
                    isValidating={isValidating}
                    onValidationSuccess={() =>
                      handleTabChange("validation-history")
                    }
                  />
                )}

                {/* Policy Advisor View */}
                {activeTab === "policy" && (
                  <PolicyAdvisor moduleType='healthcare' />
                )}

                {/* Audit Reports View */}
                {activeTab === "reports" && <HealthcareAuditReports />}

                {/* Validation History View */}
                {activeTab === "validation-history" && (
                  <ValidationHistoryPage complianceType='HIPAA' />
                )}

                {/* Schedules View */}
                {activeTab === "schedules" && (
                  <SchedulesPage
                    connectorId={awsHipaaConnectionId || ""}
                    organizationId={organizationId}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Purchase AWS HIPAA Connector modal */}
      <PurchaseAddonDialog
        open={purchaseConnectorDialogOpen}
        onOpenChange={setPurchaseConnectorDialogOpen}
        connector={awsHipaaConnector}
        onPurchaseComplete={() => {
          setPurchaseConnectorDialogOpen(false);
          queryClient.invalidateQueries({ queryKey: ["billing-capabilities"] });
        }}
      />
    </>
  );
}
