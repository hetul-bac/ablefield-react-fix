import { useState, useEffect, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import {
  Building2,
  Shield,
  FileText,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Users,
  GitBranch,
  Server,
  Code,
  Sparkles,
  Download,
  Plus,
  ExternalLink,
  FileCheck,
  TrendingUp,
  Database,
  ShoppingCart,
} from "lucide-react";
import { motion } from "motion/react";
import { cn } from "./ui/utils";
import { showSuccessToast, showErrorToast } from "../lib/toast-notifications";
import {
  useConnectorData,
  extractConnectionIds,
} from "../hooks/useConnectorData";
import { useUser } from "../lib/user-context";
import { PERMISSION_CODES } from "../lib/permissions";
import { useFinancialValidationResultsSummary } from "../hooks/useFinancial";
import { ComplianceDashboardLayout } from "./ComplianceDashboardLayout";
import { EvidenceLibrary } from "./EvidenceLibrary";
import { RuleInterpreterEngine } from "./RuleInterpreterEngine";
import { PolicyAdvisor } from "./PolicyAdvisor";
import { FinancialAuditReports } from "./FinancialAuditReports";
import { TrustBadges } from "./TrustBadges";
import { ComplianceSidebar } from "./compliance/ComplianceSidebar";
import { PageHeader } from "./PageHeader";
import { ValidationHistoryPage } from "./ValidationHistoryPage";
import { RiskSummaryTabs } from "./RiskSummaryTabs";
import { SchedulesPage } from "./healthcare/SchedulesPage";
import { getBillingCapabilities } from "../lib/api/billing";
import { queryClient } from "../lib/react-query";
import { PurchaseAddonDialog } from "./PurchaseAddonDialog";
import { initialConnectors } from "./connectors";

interface SOCReport {
  id: string;
  vendorName: string;
  reportType: "SOC 1" | "SOC 2 Type I" | "SOC 2 Type II";
  reportDate: string;
  expirationDate: string;
  status: "active" | "expiring" | "expired";
  daysUntilExpiration: number;
  auditFirm: string;
}

const mockSOCReports: SOCReport[] = [
  {
    id: "SOC-001",
    vendorName: "Salesforce",
    reportType: "SOC 2 Type II",
    reportDate: "Mar 15, 2024",
    expirationDate: "Mar 15, 2025",
    status: "active",
    daysUntilExpiration: 130,
    auditFirm: "Deloitte",
  },
  {
    id: "SOC-002",
    vendorName: "AWS",
    reportType: "SOC 2 Type II",
    reportDate: "Sep 20, 2023",
    expirationDate: "Sep 20, 2024",
    status: "expired",
    daysUntilExpiration: -46,
    auditFirm: "PwC",
  },
  {
    id: "SOC-003",
    vendorName: "Azure",
    reportType: "SOC 2 Type II",
    reportDate: "Jun 10, 2024",
    expirationDate: "Jun 10, 2025",
    status: "active",
    daysUntilExpiration: 217,
    auditFirm: "KPMG",
  },
  {
    id: "SOC-004",
    vendorName: "Okta",
    reportType: "SOC 2 Type II",
    reportDate: "Jan 5, 2024",
    expirationDate: "Jan 5, 2025",
    status: "expiring",
    daysUntilExpiration: 61,
    auditFirm: "EY",
  },
  {
    id: "SOC-005",
    vendorName: "GitHub",
    reportType: "SOC 2 Type II",
    reportDate: "Apr 20, 2024",
    expirationDate: "Apr 20, 2025",
    status: "active",
    daysUntilExpiration: 166,
    auditFirm: "Deloitte",
  },
];

// Helper component for displaying ITGC Control Grid
function ITGCControlGrid() {
  const controls = [
    {
      id: "AC-001",
      name: "User Access Provisioning",
      domain: "Access Controls",
      status: "compliant",
      lastTested: "2025-11-01",
      nextTest: "2026-02-01",
      owner: "IT Security Team",
    },
    {
      id: "AC-002",
      name: "Segregation of Duties (SOD)",
      domain: "Access Controls",
      status: "non-compliant",
      lastTested: "2025-10-28",
      nextTest: "2026-01-28",
      owner: "IT Security Team",
    },
    {
      id: "CM-001",
      name: "Change Request Approval",
      domain: "Change Management",
      status: "compliant",
      lastTested: "2025-10-30",
      nextTest: "2026-01-30",
      owner: "DevOps Team",
    },
    {
      id: "CM-002",
      name: "Production Deployment Controls",
      domain: "Change Management",
      status: "partial",
      lastTested: "2025-11-02",
      nextTest: "2026-02-02",
      owner: "DevOps Team",
    },
    {
      id: "CO-001",
      name: "Backup & Recovery Testing",
      domain: "Computer Operations",
      status: "non-compliant",
      lastTested: "2025-05-08",
      nextTest: "2025-08-08",
      owner: "Infrastructure Team",
    },
    {
      id: "CO-002",
      name: "System Monitoring",
      domain: "Computer Operations",
      status: "compliant",
      lastTested: "2025-11-05",
      nextTest: "2026-02-05",
      owner: "Infrastructure Team",
    },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "compliant":
        return (
          <Badge className='bg-green-100 text-green-700 border-0'>
            Compliant
          </Badge>
        );
      case "partial":
        return (
          <Badge className='bg-yellow-100 text-yellow-700 border-0'>
            Partial
          </Badge>
        );
      case "non-compliant":
        return (
          <Badge className='bg-red-100 text-red-700 border-0'>
            Non-Compliant
          </Badge>
        );
      default:
        return null;
    }
  };

  return (
    <Card className='p-6'>
      <div className='flex items-center justify-between mb-6'>
        <div>
          <h3 className='text-lg'>ITGC Control Matrix</h3>
          <p className='text-sm text-muted-foreground'>
            Detailed view of all IT General Controls and their compliance status
          </p>
        </div>
        <Button className='bg-brand-blue hover:bg-brand-blue/90 text-white'>
          <Plus className='w-4 h-4 mr-2' />
          Add Control
        </Button>
      </div>

      <div className='overflow-x-auto'>
        <table className='w-full'>
          <thead>
            <tr className='border-b'>
              <th className='text-left p-3 text-sm'>Control ID</th>
              <th className='text-left p-3 text-sm'>Control Name</th>
              <th className='text-left p-3 text-sm'>Domain</th>
              <th className='text-left p-3 text-sm'>Status</th>
              <th className='text-left p-3 text-sm'>Last Tested</th>
              <th className='text-left p-3 text-sm'>Next Test</th>
              <th className='text-left p-3 text-sm'>Owner</th>
              <th className='text-right p-3 text-sm'>Actions</th>
            </tr>
          </thead>
          <tbody>
            {controls.map((control, index) => (
              <motion.tr
                key={control.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className='border-b hover:bg-gray-50 dark:hover:bg-gray-900/50'
              >
                <td className='p-3 font-mono text-sm'>{control.id}</td>
                <td className='p-3'>{control.name}</td>
                <td className='p-3 text-sm'>{control.domain}</td>
                <td className='p-3'>{getStatusBadge(control.status)}</td>
                <td className='p-3 text-sm'>{control.lastTested}</td>
                <td className='p-3 text-sm'>{control.nextTest}</td>
                <td className='p-3 text-sm'>{control.owner}</td>
                <td className='p-3 text-right'>
                  <Button size='sm' variant='ghost'>
                    <ExternalLink className='w-4 h-4' />
                  </Button>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

// Helper component for Change Management Panel
function ChangeManagementPanel() {
  const recentChanges = [
    {
      id: "CHG-2024-1289",
      title: "Deploy payment gateway update v3.2",
      requestor: "Sarah Johnson",
      status: "approved",
      deployDate: "2025-11-12",
      approver: "Mike Chen",
    },
    {
      id: "CHG-2024-1290",
      title: "Database schema migration - user table",
      requestor: "Alex Martinez",
      status: "pending",
      deployDate: "2025-11-15",
      approver: "Pending",
    },
    {
      id: "CHG-2024-1234",
      title: "Security patch deployment",
      requestor: "IT Security",
      status: "missing-approval",
      deployDate: "2025-10-28",
      approver: "None",
    },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return (
          <Badge className='bg-green-100 text-green-700 border-0'>
            Approved
          </Badge>
        );
      case "pending":
        return (
          <Badge className='bg-yellow-100 text-yellow-700 border-0'>
            Pending Review
          </Badge>
        );
      case "missing-approval":
        return (
          <Badge className='bg-red-100 text-red-700 border-0'>
            Missing Approval
          </Badge>
        );
      default:
        return null;
    }
  };

  return (
    <div className='space-y-6'>
      <Card className='p-6'>
        <div className='flex items-center justify-between mb-6'>
          <div>
            <h3 className='text-lg'>Change Management Tracker</h3>
            <p className='text-sm text-muted-foreground'>
              Monitor all production changes and approval workflows
            </p>
          </div>
          <Button className='bg-brand-blue hover:bg-brand-blue/90 text-white'>
            <GitBranch className='w-4 h-4 mr-2' />
            View All Changes
          </Button>
        </div>

        <div className='space-y-4'>
          {recentChanges.map((change, index) => (
            <motion.div
              key={change.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className='p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-900/50'
            >
              <div className='flex items-start justify-between'>
                <div className='flex-1'>
                  <div className='flex items-center gap-3 mb-2'>
                    <span className='font-mono text-sm text-muted-foreground'>
                      {change.id}
                    </span>
                    {getStatusBadge(change.status)}
                  </div>
                  <h4 className='font-medium mb-2'>{change.title}</h4>
                  <div className='flex items-center gap-4 text-sm text-muted-foreground'>
                    <span>Requestor: {change.requestor}</span>
                    <span>•</span>
                    <span>Deploy: {change.deployDate}</span>
                    <span>•</span>
                    <span>Approver: {change.approver}</span>
                  </div>
                </div>
                <Button size='sm' variant='outline'>
                  View Details
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      </Card>

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4'>
        <Card className='p-4'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-sm text-muted-foreground'>
                Changes This Month
              </p>
              <p className='text-2xl mt-1'>42</p>
            </div>
            <TrendingUp className='w-8 h-8 text-blue-600' />
          </div>
        </Card>
        <Card className='p-4'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-sm text-muted-foreground'>Pending Approval</p>
              <p className='text-2xl mt-1 text-yellow-600'>8</p>
            </div>
            <Clock className='w-8 h-8 text-yellow-600' />
          </div>
        </Card>
        <Card className='p-4'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-sm text-muted-foreground'>Missing Approval</p>
              <p className='text-2xl mt-1 text-red-600'>3</p>
            </div>
            <AlertTriangle className='w-8 h-8 text-red-600' />
          </div>
        </Card>
      </div>
    </div>
  );
}

// Helper component for Access Review Panel
function AccessReviewPanel() {
  const accessReviews = [
    {
      user: "John Smith",
      roles: ["Finance Admin", "IT Admin"],
      department: "Finance",
      lastReview: "2025-08-15",
      status: "sod-conflict",
      riskLevel: "high",
    },
    {
      user: "Maria Garcia",
      roles: ["Developer", "QA Tester"],
      department: "Engineering",
      lastReview: "2025-10-20",
      status: "compliant",
      riskLevel: "low",
    },
    {
      user: "David Kim",
      roles: ["Database Admin"],
      department: "IT Operations",
      lastReview: "2025-09-30",
      status: "review-needed",
      riskLevel: "medium",
    },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "compliant":
        return (
          <Badge className='bg-green-100 text-green-700 border-0'>
            Compliant
          </Badge>
        );
      case "review-needed":
        return (
          <Badge className='bg-yellow-100 text-yellow-700 border-0'>
            Review Needed
          </Badge>
        );
      case "sod-conflict":
        return (
          <Badge className='bg-red-100 text-red-700 border-0'>
            SOD Conflict
          </Badge>
        );
      default:
        return null;
    }
  };

  const getRiskBadge = (risk: string) => {
    switch (risk) {
      case "high":
        return (
          <Badge variant='outline' className='border-red-500 text-red-700'>
            High Risk
          </Badge>
        );
      case "medium":
        return (
          <Badge
            variant='outline'
            className='border-yellow-500 text-yellow-700'
          >
            Medium Risk
          </Badge>
        );
      case "low":
        return (
          <Badge variant='outline' className='border-green-500 text-green-700'>
            Low Risk
          </Badge>
        );
      default:
        return null;
    }
  };

  return (
    <div className='space-y-6'>
      <Card className='p-6'>
        <div className='flex items-center justify-between mb-6'>
          <div>
            <h3 className='text-lg'>User Access Reviews</h3>
            <p className='text-sm text-muted-foreground'>
              Quarterly access certification and SOD analysis
            </p>
          </div>
          <Button className='bg-brand-blue hover:bg-brand-blue/90 text-white'>
            <Users className='w-4 h-4 mr-2' />
            Run Access Review
          </Button>
        </div>

        <div className='overflow-x-auto'>
          <table className='w-full'>
            <thead>
              <tr className='border-b'>
                <th className='text-left p-3 text-sm'>User</th>
                <th className='text-left p-3 text-sm'>Roles</th>
                <th className='text-left p-3 text-sm'>Department</th>
                <th className='text-left p-3 text-sm'>Last Review</th>
                <th className='text-left p-3 text-sm'>Status</th>
                <th className='text-left p-3 text-sm'>Risk Level</th>
                <th className='text-right p-3 text-sm'>Actions</th>
              </tr>
            </thead>
            <tbody>
              {accessReviews.map((review, index) => (
                <motion.tr
                  key={review.user}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className='border-b hover:bg-gray-50 dark:hover:bg-gray-900/50'
                >
                  <td className='p-3 font-medium'>{review.user}</td>
                  <td className='p-3'>
                    <div className='flex flex-wrap gap-1'>
                      {review.roles.map((role) => (
                        <Badge key={role} variant='outline' className='text-xs'>
                          {role}
                        </Badge>
                      ))}
                    </div>
                  </td>
                  <td className='p-3 text-sm'>{review.department}</td>
                  <td className='p-3 text-sm'>{review.lastReview}</td>
                  <td className='p-3'>{getStatusBadge(review.status)}</td>
                  <td className='p-3'>{getRiskBadge(review.riskLevel)}</td>
                  <td className='p-3 text-right'>
                    <Button size='sm' variant='ghost'>
                      Review
                    </Button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4'>
        <Card className='p-3 sm:p-4'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-sm text-muted-foreground'>Total Users</p>
              <p className='text-2xl mt-1'>247</p>
            </div>
            <Users className='w-8 h-8 text-blue-600' />
          </div>
        </Card>
        <Card className='p-4'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-sm text-muted-foreground'>SOD Conflicts</p>
              <p className='text-2xl mt-1 text-red-600'>7</p>
            </div>
            <AlertTriangle className='w-8 h-8 text-red-600' />
          </div>
        </Card>
        <Card className='p-4'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-sm text-muted-foreground'>
                Privileged Accounts
              </p>
              <p className='text-2xl mt-1'>34</p>
            </div>
            <Shield className='w-8 h-8 text-purple-600' />
          </div>
        </Card>
        <Card className='p-4'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-sm text-muted-foreground'>Reviews Due</p>
              <p className='text-2xl mt-1 text-yellow-600'>15</p>
            </div>
            <Clock className='w-8 h-8 text-yellow-600' />
          </div>
        </Card>
      </div>
    </div>
  );
}

export function ComplianceFinancialsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Get active tab from URL query params, default to "dashboard" (same as healthcare ?tab=validation)
  const tabFromUrl = searchParams.get("tab") || "dashboard";
  const [activeTab, setActiveTab] = useState(tabFromUrl);

  // Sync activeTab with URL query params when URL changes externally
  useEffect(() => {
    const currentTab = searchParams.get("tab") || "dashboard";
    setActiveTab(currentTab);
  }, [searchParams]);

  const [isValidating, setIsValidating] = useState(false);
  const [purchaseConnectorDialogOpen, setPurchaseConnectorDialogOpen] =
    useState(false);
  const peopleSoftConnector = useMemo(
    () => initialConnectors.find((c) => c.id === "peoplesoft-oracle") ?? null,
    []
  );
  const [itgcSubView, setItgcSubView] = useState<
    "overview" | "controls" | "changes" | "access"
  >("overview");

  // PeopleSoft connector for finance overview (same summary API pattern as AWS HIPAA in healthcare)
  const { getCompany, isCompanyAdmin, isPlatformSuperAdmin, hasAnyPermission } = useUser();
  const companyMembership = getCompany();
  const organizationId =
    companyMembership?.id || companyMembership?.company_id || "";
  const canPurchase =
    isCompanyAdmin() ||
    isPlatformSuperAdmin() ||
    hasAnyPermission([PERMISSION_CODES.BILLING_EDIT]);
  const { data: connectorData, isLoading: isLoadingConnectorData } =
    useConnectorData(organizationId);
  const connectionIds = connectorData
    ? extractConnectionIds(connectorData)
    : {};
  const peopleSoftConnectionId = connectionIds["peoplesoft-oracle"];
  const isPeopleSoftConnected = !!peopleSoftConnectionId;

  // Billing capabilities: connector/compliance purchase checks (no billing permission required)
  const { data: billingCapabilities } = useQuery({
    queryKey: ["billing-capabilities", organizationId],
    queryFn: () => getBillingCapabilities(organizationId || undefined),
    enabled: !!organizationId,
  });
  const isPeopleSoftPurchased = useMemo(() => {
    const addons = billingCapabilities?.active_addons ?? [];
    return addons.some((item) => item.addon?.code === "connector_peoplesoft");
  }, [billingCapabilities]);

  // Compliance module purchase check (from active_addons)
  const isComplianceModulePurchased = useMemo(() => {
    const addons = billingCapabilities?.active_addons ?? [];
    return addons.some(
      (item) =>
        item.addon?.category === "compliance" &&
        item.addon?.code === "compliance_sox_itgc"
    );
  }, [billingCapabilities]);

  const validationSummaryMutation = useFinancialValidationResultsSummary();
  const validationSummary = validationSummaryMutation.data || null;
  const loadingDashboard = validationSummaryMutation.isPending;

  // Update URL when tab changes (e.g. /compliance/financials?tab=validation)
  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    const newSearchParams = new URLSearchParams(searchParams);
    if (tab === "dashboard") {
      newSearchParams.delete("tab");
    } else {
      newSearchParams.set("tab", tab);
    }
    navigate(`/compliance/financials?${newSearchParams.toString()}`, {
      replace: true,
    });
    if (tab === "dashboard" && peopleSoftConnectionId) {
      validationSummaryMutation.mutate(peopleSoftConnectionId);
    }
  };

  useEffect(() => {
    if (
      activeTab === "dashboard" &&
      peopleSoftConnectionId &&
      !validationSummary &&
      !loadingDashboard
    ) {
      validationSummaryMutation.mutate(peopleSoftConnectionId, {
        onError: (error: Error) => {
          console.error("Error fetching validation summary:", error);
          showErrorToast(error.message || "Failed to load validation summary");
        },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, peopleSoftConnectionId]);

  // SOX Metrics for ITGC Controls tab
  const soxMetrics = {
    overallCompliance: 87,
    totalControls: 24,
    compliantControls: 18,
    partialCompliant: 4,
    nonCompliant: 2,
    lastAudit: "2025-10-15",
    nextAudit: "2026-01-15",
    openFindings: 6,
    criticalFindings: 2,
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getComplianceColor = (percentage: number) => {
    if (percentage >= 90) return "text-green-600 bg-green-50 border-green-200";
    if (percentage >= 75)
      return "text-yellow-600 bg-yellow-50 border-yellow-200";
    return "text-red-600 bg-red-50 border-red-200";
  };

  // Dashboard data
  const heroMetrics = [
    {
      label: "SOX Readiness Score",
      value: "91%",
      change: "+3% from last quarter",
      trend: "up" as const,
      icon: <Shield className='w-5 h-5 text-green-600' />,
      color: "bg-green-100 dark:bg-green-900/30",
    },
    {
      label: "ITGC Controls Validated",
      value: "127 / 140",
      change: "90.7%",
      trend: "neutral" as const,
      icon: <CheckCircle2 className='w-5 h-5 text-blue-600' />,
      color: "bg-blue-100 dark:bg-blue-900/30",
    },
    {
      label: "Evidence Items",
      value: "489",
      change: "+12 this week",
      trend: "up" as const,
      icon: <FileText className='w-5 h-5 text-purple-600' />,
      color: "bg-purple-100 dark:bg-purple-900/30",
    },
    {
      label: "Vendor SOC Reports",
      value: "8 Active",
      change: "2 expiring soon",
      trend: "neutral" as const,
      icon: <FileCheck className='w-5 h-5 text-cyan-600' />,
      color: "bg-cyan-100 dark:bg-cyan-900/30",
    },
  ];

  const compliancePosture = [
    {
      domain: "Access to Programs & Data",
      percentage: 94,
      controlsPassed: 33,
      controlsTotal: 35,
      color: "#22c55e",
    },
    {
      domain: "Change Management",
      percentage: 89,
      controlsPassed: 25,
      controlsTotal: 28,
      color: "#3b82f6",
    },
    {
      domain: "Computer Operations",
      percentage: 92,
      controlsPassed: 46,
      controlsTotal: 50,
      color: "#a855f7",
    },
    {
      domain: "Program Development",
      percentage: 88,
      controlsPassed: 23,
      controlsTotal: 27,
      color: "#f59e0b",
    },
  ];

  const criticalIssues = [
    {
      title: "7 users have conflicting segregation of duties (SOD)",
      description:
        "John Smith has both Finance Admin and IT Admin roles - violates COSO Principle 10",
      riskLevel: "high" as const,
    },
    {
      title: "No change approval records for 3 production deployments",
      description:
        "Changes CHG-2024-1234, CHG-2024-1235, CHG-2024-1236 lack manager sign-off",
      riskLevel: "high" as const,
    },
    {
      title: "Database backup recovery test not performed in 180 days",
      description:
        "Last successful DR test was May 8, 2024 - quarterly testing required",
      riskLevel: "medium" as const,
    },
    {
      title: "Missing SOC 2 report for AWS (expired 45 days ago)",
      description:
        "Critical vendor SOC 2 Type II report expired on Sep 20, 2024",
      riskLevel: "high" as const,
    },
  ];

  const recentActivity = [
    {
      icon: <Sparkles className='w-4 h-4 text-blue-600' />,
      title: "AI validated 12 change tickets from Jira integration",
      description: "Auto-sync from Jira completed - 2 issues detected",
      time: "1 hour ago",
      type: "info" as const,
    },
    {
      icon: <CheckCircle2 className='w-4 h-4 text-green-600' />,
      title: "SOD conflict resolved (removed user from admin group)",
      description:
        "Maria Garcia's conflicting Developer + Deployer roles separated",
      time: "Yesterday",
      type: "success" as const,
    },
    {
      icon: <FileCheck className='w-4 h-4 text-green-600' />,
      title: "New SOC 2 report uploaded for Salesforce",
      description: "SOC 2 Type II report dated March 15, 2024 - clean opinion",
      time: "3 days ago",
      type: "success" as const,
    },
    {
      icon: <FileText className='w-4 h-4 text-blue-600' />,
      title: "Policy Advisor generated new Change Management SOP",
      description: "AI-generated policy v4.1 ready for review and approval",
      time: "1 week ago",
      type: "info" as const,
    },
  ];

  const handleRunValidation = () => {
    setIsValidating(true);
    setTimeout(() => {
      setIsValidating(false);
      showSuccessToast("AI validation completed. 12 evidence items validated.");
    }, 3000);
  };

  const handleGenerateReport = () => {
    showSuccessToast(
      "Generating SOX audit report... Download will start shortly."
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
      case "expired":
        return (
          <Badge className='bg-red-100 text-red-700 border-0 text-xs'>
            Expired
          </Badge>
        );
      default:
        return null;
    }
  };

  const activeReports = mockSOCReports.filter(
    (r) => r.status === "active"
  ).length;
  const expiringReports = mockSOCReports.filter(
    (r) => r.status === "expiring"
  ).length;
  const expiredReports = mockSOCReports.filter(
    (r) => r.status === "expired"
  ).length;

  // SOC Report Management Widget
  const socWidget = (
    <Card className='p-6'>
      <div className='flex items-center justify-between mb-6'>
        <div className='flex items-center gap-3'>
          <div className='w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center'>
            <FileCheck className='w-5 h-5 text-purple-600' />
          </div>
          <div>
            <h3 className='text-lg'>Vendor SOC Reports</h3>
            <p className='text-sm text-muted-foreground'>
              SOC 1 / SOC 2 Report Tracking
            </p>
          </div>
        </div>
        <Button
          size='sm'
          onClick={() => handleTabChange("soc-reports")}
          className='bg-brand-blue hover:bg-brand-blue/90 text-white'
        >
          Manage Reports
        </Button>
      </div>

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-4 sm:mb-6'>
        <Card className='p-4'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-sm text-muted-foreground'>Active Reports</p>
              <p className='text-2xl mt-1 text-green-600'>{activeReports}</p>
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
              <p className='text-2xl mt-1 text-yellow-600'>{expiringReports}</p>
            </div>
            <div className='w-10 h-10 rounded-full bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center'>
              <Clock className='w-5 h-5 text-yellow-600' />
            </div>
          </div>
        </Card>
        <Card className='p-4'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-sm text-muted-foreground'>Expired</p>
              <p className='text-2xl mt-1 text-red-600'>{expiredReports}</p>
            </div>
            <div className='w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center'>
              <AlertTriangle className='w-5 h-5 text-red-600' />
            </div>
          </div>
        </Card>
      </div>

      {expiringReports + expiredReports > 0 && (
        <div className='space-y-2'>
          <p className='text-sm font-medium mb-3'>Requires Attention:</p>
          {mockSOCReports
            .filter((r) => r.status === "expiring" || r.status === "expired")
            .slice(0, 3)
            .map((report) => (
              <div
                key={report.id}
                className='flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg'
              >
                <div className='flex-1'>
                  <p className='text-sm font-medium'>{report.vendorName}</p>
                  <p className='text-xs text-muted-foreground'>
                    {report.reportType}
                  </p>
                </div>
                {getStatusBadge(report.status)}
              </div>
            ))}
        </div>
      )}
    </Card>
  );

  return (
    <>
      {/* Page Header Section - Full width background, centered content */}
      <div className='w-full bg-background border-b'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6'>
          <div className='flex items-start justify-between'>
            <div>
              <h1 className='text-3xl text-brand-blue dark:text-white mb-2'>
                Financial Compliance (SOX/ITGC)
              </h1>
              <p className='text-muted-foreground'>
                AI-powered SOX IT General Controls monitoring
              </p>
            </div>
            {!isLoadingConnectorData && (
              <Badge
                className={
                  isPeopleSoftConnected
                    ? "bg-green-100 text-green-700 border-green-300 text-xs px-3 py-1"
                    : "bg-yellow-100 text-yellow-700 border-yellow-300 text-xs px-3 py-1"
                }
              >
                {isPeopleSoftConnected ? "Monitoring Active" : "Not Connected"}
              </Badge>
            )}
          </div>
        </div>
      </div>

      {/* Sidebar + Content: when not connected, show warning on Overview / Evidence Library / AI Rule Interpreter / Schedule */}
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
        <div className='flex gap-6 h-full'>
          <ComplianceSidebar
            module='financials'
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
                "overview",
              ].includes(activeTab) ? (
              <Card className='max-w-2xl mx-auto p-8 border border-yellow-400 dark:border-yellow-500 bg-yellow-50 dark:bg-yellow-950/30 shadow-sm'>
                <div className='text-center space-y-6'>
                  <div className='inline-flex items-center justify-center w-14 h-14 rounded-full bg-yellow-100 dark:bg-yellow-900/50'>
                    <AlertTriangle className='w-7 h-7 text-yellow-600 dark:text-yellow-500' />
                  </div>
                  <div>
                    <h3 className='text-lg font-semibold text-yellow-900 dark:text-yellow-100 mb-2'>
                      Financial/SOX ITGC Compliance Module Not Purchased
                    </h3>
                    <p className='text-sm text-yellow-800 dark:text-yellow-200 text-balance'>
                      Purchase the Financial/SOX ITGC compliance module from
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
              !isPeopleSoftConnected &&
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
                      PeopleSoft Connector Not Connected
                    </h3>
                    <p className='text-sm text-yellow-800 dark:text-yellow-200 text-balance'>
                      {isPeopleSoftPurchased
                        ? "You have purchased the PeopleSoft connector. Connect it in the Connectors page to view validation data and use all Financial Compliance features."
                        : "Buy and connect the PeopleSoft connector to use Financial Compliance (SOX/ITGC). Purchase the connector from the Connectors page, then configure and connect it."}
                    </p>
                  </div>
                  <div className='flex flex-col sm:flex-row gap-3 justify-center pt-2'>
                    {!isPeopleSoftPurchased && (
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
                {/* Dashboard View - same summary API as healthcare, PeopleSoft connector id */}
                {activeTab === "dashboard" && (
                  <>
                    {isLoadingConnectorData || loadingDashboard ? (
                      <div className='flex justify-center py-12'>
                        <div className='text-center'>
                          <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-brand-blue mx-auto' />
                          <p className='mt-4 text-gray-600 dark:text-gray-400'>
                            Loading dashboard data...
                          </p>
                        </div>
                      </div>
                    ) : (
                      <>
                        <ComplianceDashboardLayout
                          moduleTitle='Financial Compliance (SOX/ITGC)'
                          moduleSubtitle='AI-powered SOX IT General Controls monitoring'
                          badgeText={
                            isPeopleSoftConnected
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
                              : heroMetrics
                          }
                          overallScore={
                            validationSummary
                              ? Math.round(
                                  100 - validationSummary.summary.fail_rate
                                )
                              : 91
                          }
                          compliancePosture={compliancePosture}
                          criticalIssues={criticalIssues}
                          recentActivity={recentActivity}
                          additionalWidget={socWidget}
                          onRunValidation={handleRunValidation}
                          onGenerateReport={handleGenerateReport}
                          onViewEvidence={handleViewEvidence}
                        />
                        {isPeopleSoftConnected && (
                          <div className='mt-8'>
                            <RiskSummaryTabs
                              connectorId={peopleSoftConnectionId ?? undefined}
                            />
                          </div>
                        )}
                      </>
                    )}
                  </>
                )}

                {/* Evidence Library Tab */}
                {activeTab === "evidence" && (
                  <EvidenceLibrary
                    moduleType='financial'
                    onValidateEvidence={(evidenceId) => {
                      showSuccessToast(
                        `Re-validating evidence ${evidenceId}...`
                      );
                      handleTabChange("validation");
                    }}
                  />
                )}

                {/* AI Validation Tab */}
                {activeTab === "validation" && (
                  <RuleInterpreterEngine
                    moduleType='financial'
                    isValidating={isValidating}
                    onValidationSuccess={() =>
                      handleTabChange("validation-history")
                    }
                  />
                )}

                {/* Validation History Tab */}
                {activeTab === "validation-history" && (
                  <ValidationHistoryPage
                    complianceType='SOX'
                    connectorId={peopleSoftConnectionId ?? undefined}
                    connectorNotConfiguredMessage='PeopleSoft connector is not configured. Please configure it first.'
                  />
                )}

                {/* Policy Advisor Tab */}
                {activeTab === "policy" && (
                  <PolicyAdvisor moduleType='financial' />
                )}

                {/* Schedules Tab */}
                {activeTab === "schedules" && (
                  <SchedulesPage
                    moduleType='financial'
                    connectorId={peopleSoftConnectionId || ""}
                    organizationId={organizationId}
                  />
                )}

                {/* Audit Reports Archive Tab */}
                {activeTab === "reports" && <FinancialAuditReports />}

                {/* SOC Reports Tab */}
                {activeTab === "soc-reports" && (
                  <div className='space-y-6'>
                    {/* SOC Stats */}
                    <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
                      <Card className='p-4'>
                        <div className='flex items-center justify-between'>
                          <div>
                            <p className='text-sm text-muted-foreground'>
                              Total Vendors
                            </p>
                            <p className='text-2xl mt-1'>
                              {mockSOCReports.length}
                            </p>
                          </div>
                          <div className='w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center'>
                            <Users className='w-5 h-5 text-blue-600' />
                          </div>
                        </div>
                      </Card>

                      <Card className='p-4'>
                        <div className='flex items-center justify-between'>
                          <div>
                            <p className='text-sm text-muted-foreground'>
                              Active Reports
                            </p>
                            <p className='text-2xl mt-1 text-green-600'>
                              {activeReports}
                            </p>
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
                              Expiring Soon
                            </p>
                            <p className='text-2xl mt-1 text-yellow-600'>
                              {expiringReports}
                            </p>
                          </div>
                          <div className='w-10 h-10 rounded-full bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center'>
                            <AlertTriangle className='w-5 h-5 text-yellow-600' />
                          </div>
                        </div>
                      </Card>

                      <Card className='p-4'>
                        <div className='flex items-center justify-between'>
                          <div>
                            <p className='text-sm text-muted-foreground'>
                              Expired
                            </p>
                            <p className='text-2xl mt-1 text-red-600'>
                              {expiredReports}
                            </p>
                          </div>
                          <div className='w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center'>
                            <Clock className='w-5 h-5 text-red-600' />
                          </div>
                        </div>
                      </Card>
                    </div>

                    {/* SOC Reports Table */}
                    <Card className='p-6'>
                      <div className='flex items-center justify-between mb-6'>
                        <h3 className='text-lg'>
                          Vendor SOC 1 / SOC 2 Reports
                        </h3>
                        <Button
                          onClick={() =>
                            showSuccessToast("Upload SOC report dialog opened")
                          }
                          className='bg-brand-blue hover:bg-brand-blue/90 text-white'
                        >
                          <Plus className='w-4 h-4 mr-2' />
                          Upload New Report
                        </Button>
                      </div>

                      <div className='overflow-x-auto'>
                        <table className='w-full'>
                          <thead>
                            <tr className='border-b'>
                              <th className='text-left p-3 text-sm'>
                                Vendor Name
                              </th>
                              <th className='text-left p-3 text-sm'>
                                Report Type
                              </th>
                              <th className='text-left p-3 text-sm'>
                                Report Date
                              </th>
                              <th className='text-left p-3 text-sm'>
                                Expiration Date
                              </th>
                              <th className='text-left p-3 text-sm'>
                                Audit Firm
                              </th>
                              <th className='text-left p-3 text-sm'>Status</th>
                              <th className='text-right p-3 text-sm'>
                                Actions
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {mockSOCReports.map((report, index) => (
                              <motion.tr
                                key={report.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                                className='border-b hover:bg-gray-50 dark:hover:bg-gray-900/50'
                              >
                                <td className='p-3'>
                                  <p className='font-medium'>
                                    {report.vendorName}
                                  </p>
                                  <p className='text-xs text-muted-foreground'>
                                    {report.id}
                                  </p>
                                </td>
                                <td className='p-3 text-sm'>
                                  {report.reportType}
                                </td>
                                <td className='p-3 text-sm'>
                                  {report.reportDate}
                                </td>
                                <td className='p-3 text-sm'>
                                  {report.expirationDate}
                                </td>
                                <td className='p-3 text-sm'>
                                  {report.auditFirm}
                                </td>
                                <td className='p-3'>
                                  {getStatusBadge(report.status)}
                                </td>
                                <td className='p-3 text-right'>
                                  <div className='flex items-center justify-end gap-2'>
                                    <Button
                                      size='sm'
                                      variant='ghost'
                                      onClick={() =>
                                        showSuccessToast(
                                          `Downloading SOC report for ${report.vendorName}`
                                        )
                                      }
                                    >
                                      <Download className='w-4 h-4' />
                                    </Button>
                                    <Button
                                      size='sm'
                                      variant='ghost'
                                      onClick={() =>
                                        showSuccessToast(
                                          `Viewing details for ${report.vendorName}`
                                        )
                                      }
                                    >
                                      <ExternalLink className='w-4 h-4' />
                                    </Button>
                                  </div>
                                </td>
                              </motion.tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </Card>
                  </div>
                )}

                {/* ITGC Domains Tab */}
                {activeTab === "domains" && (
                  <div className='space-y-6'>
                    <Card className='p-6'>
                      <h3 className='text-lg mb-4'>ITGC Control Domains</h3>
                      <p className='text-sm text-muted-foreground mb-6'>
                        View compliance posture broken down by IT General
                        Control domains aligned with COSO, COBIT, and PCAOB
                        frameworks.
                      </p>

                      <div className='space-y-6'>
                        {/* Access to Programs & Data */}
                        <div className='p-6 border rounded-lg'>
                          <div className='flex items-center justify-between mb-4'>
                            <div className='flex items-center gap-3'>
                              <div className='w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center'>
                                <Users className='w-5 h-5 text-green-600' />
                              </div>
                              <div>
                                <h4 className='font-medium'>
                                  Access to Programs & Data
                                </h4>
                                <p className='text-sm text-muted-foreground'>
                                  User access, SOD, privileged accounts
                                </p>
                              </div>
                            </div>
                            <Badge className='bg-green-100 text-green-700 border-0'>
                              94% Compliant
                            </Badge>
                          </div>
                          <p className='text-sm text-muted-foreground mb-4'>
                            33 of 35 controls validated. Includes user
                            provisioning, role-based access control, segregation
                            of duties monitoring, and privileged account
                            management.
                          </p>
                          <Button
                            size='sm'
                            variant='outline'
                            className='text-brand-blue border-brand-blue hover:bg-brand-blue/10'
                          >
                            View Details
                          </Button>
                        </div>

                        {/* Change Management */}
                        <div className='p-6 border rounded-lg'>
                          <div className='flex items-center justify-between mb-4'>
                            <div className='flex items-center gap-3'>
                              <div className='w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center'>
                                <GitBranch className='w-5 h-5 text-blue-600' />
                              </div>
                              <div>
                                <h4 className='font-medium'>
                                  Change Management
                                </h4>
                                <p className='text-sm text-muted-foreground'>
                                  Change approvals, testing, deployment
                                </p>
                              </div>
                            </div>
                            <Badge className='bg-yellow-100 text-yellow-700 border-0'>
                              89% Compliant
                            </Badge>
                          </div>
                          <p className='text-sm text-muted-foreground mb-4'>
                            25 of 28 controls validated. Covers change request
                            approval, testing requirements, deployment
                            procedures, and post-implementation verification.
                          </p>
                          <Button
                            size='sm'
                            variant='outline'
                            className='text-brand-blue border-brand-blue hover:bg-brand-blue/10'
                          >
                            View Details
                          </Button>
                        </div>

                        {/* Computer Operations */}
                        <div className='p-6 border rounded-lg'>
                          <div className='flex items-center justify-between mb-4'>
                            <div className='flex items-center gap-3'>
                              <div className='w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center'>
                                <Server className='w-5 h-5 text-purple-600' />
                              </div>
                              <div>
                                <h4 className='font-medium'>
                                  Computer Operations
                                </h4>
                                <p className='text-sm text-muted-foreground'>
                                  Backups, monitoring, incident response
                                </p>
                              </div>
                            </div>
                            <Badge className='bg-green-100 text-green-700 border-0'>
                              92% Compliant
                            </Badge>
                          </div>
                          <p className='text-sm text-muted-foreground mb-4'>
                            46 of 50 controls validated. Includes
                            backup/recovery procedures, system monitoring, job
                            scheduling, and incident management processes.
                          </p>
                          <Button
                            size='sm'
                            variant='outline'
                            className='text-brand-blue border-brand-blue hover:bg-brand-blue/10'
                          >
                            View Details
                          </Button>
                        </div>

                        {/* Program Development */}
                        <div className='p-6 border rounded-lg'>
                          <div className='flex items-center justify-between mb-4'>
                            <div className='flex items-center gap-3'>
                              <div className='w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center'>
                                <Code className='w-5 h-5 text-orange-600' />
                              </div>
                              <div>
                                <h4 className='font-medium'>
                                  Program Development
                                </h4>
                                <p className='text-sm text-muted-foreground'>
                                  SDLC, code reviews, version control
                                </p>
                              </div>
                            </div>
                            <Badge className='bg-yellow-100 text-yellow-700 border-0'>
                              88% Compliant
                            </Badge>
                          </div>
                          <p className='text-sm text-muted-foreground mb-4'>
                            23 of 27 controls validated. Covers SDLC
                            methodology, code review requirements, version
                            control practices, and development environment
                            separation.
                          </p>
                          <Button
                            size='sm'
                            variant='outline'
                            className='text-brand-blue border-brand-blue hover:bg-brand-blue/10'
                          >
                            View Details
                          </Button>
                        </div>
                      </div>
                    </Card>
                  </div>
                )}

                {/* ITGC Controls Tab */}
                {activeTab === "itgc-controls" && (
                  <div className='space-y-6'>
                    {/* SOX Metrics Header */}
                    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
                      {/* Overall Compliance */}
                      <Card
                        className={cn(
                          "p-6 border-2",
                          getComplianceColor(soxMetrics.overallCompliance)
                        )}
                      >
                        <div className='flex items-center justify-between mb-3'>
                          <span className='text-sm opacity-80'>
                            Overall Compliance
                          </span>
                          <Shield className='h-5 w-5 opacity-50' />
                        </div>
                        <div className='flex items-baseline gap-2'>
                          <span className='text-4xl'>
                            {soxMetrics.overallCompliance}
                          </span>
                          <span className='text-lg opacity-80'>%</span>
                        </div>
                        <Progress
                          value={soxMetrics.overallCompliance}
                          className='mt-3'
                        />
                      </Card>

                      {/* Compliant Controls */}
                      <Card className='p-6 bg-white border border-gray-200'>
                        <div className='flex items-center justify-between mb-3'>
                          <span className='text-sm text-gray-600'>
                            Compliant Controls
                          </span>
                          <CheckCircle2 className='h-5 w-5 text-green-500' />
                        </div>
                        <div className='flex items-baseline gap-2'>
                          <span className='text-4xl text-gray-900'>
                            {soxMetrics.compliantControls}
                          </span>
                          <span className='text-lg text-gray-500'>
                            / {soxMetrics.totalControls}
                          </span>
                        </div>
                        <p className='text-xs text-green-600 mt-2'>
                          Meeting all requirements
                        </p>
                      </Card>

                      {/* Non-Compliant Controls */}
                      <Card className='p-6 bg-white border border-gray-200'>
                        <div className='flex items-center justify-between mb-3'>
                          <span className='text-sm text-gray-600'>
                            Non-Compliant
                          </span>
                          <AlertTriangle className='h-5 w-5 text-red-500' />
                        </div>
                        <div className='flex items-baseline gap-2'>
                          <span className='text-4xl text-gray-900'>
                            {soxMetrics.nonCompliant}
                          </span>
                        </div>
                        <p className='text-xs text-red-600 mt-2'>
                          Requires immediate action
                        </p>
                      </Card>

                      {/* Open Findings */}
                      <Card className='p-6 bg-white border border-gray-200'>
                        <div className='flex items-center justify-between mb-3'>
                          <span className='text-sm text-gray-600'>
                            Open Findings
                          </span>
                          <Clock className='h-5 w-5 text-orange-500' />
                        </div>
                        <div className='flex items-baseline gap-2'>
                          <span className='text-4xl text-gray-900'>
                            {soxMetrics.openFindings}
                          </span>
                        </div>
                        <p className='text-xs text-orange-600 mt-2'>
                          {soxMetrics.criticalFindings} critical
                        </p>
                      </Card>
                    </div>

                    {/* Audit Timeline */}
                    <Card className='p-6 bg-blue-50 border border-blue-200 dark:bg-blue-950/30'>
                      <div className='flex items-start justify-between'>
                        <div>
                          <h3 className='text-blue-900 dark:text-blue-100 mb-1'>
                            Audit Timeline
                          </h3>
                          <p className='text-sm text-blue-700 dark:text-blue-300'>
                            Last audit:{" "}
                            <strong>{formatDate(soxMetrics.lastAudit)}</strong>{" "}
                            • Next audit:{" "}
                            <strong>{formatDate(soxMetrics.nextAudit)}</strong>
                          </p>
                        </div>
                        <Badge className='bg-blue-600 text-white'>
                          {Math.ceil(
                            (new Date(soxMetrics.nextAudit).getTime() -
                              Date.now()) /
                              (1000 * 60 * 60 * 24)
                          )}{" "}
                          days until next audit
                        </Badge>
                      </div>
                    </Card>

                    {/* Sub-navigation for ITGC sections */}
                    <div className='flex items-center gap-2 border-b border-gray-200'>
                      {[
                        { id: "overview", label: "Overview", icon: TrendingUp },
                        {
                          id: "controls",
                          label: "ITGC Controls",
                          icon: Shield,
                        },
                        {
                          id: "changes",
                          label: "Change Management",
                          icon: Database,
                        },
                        { id: "access", label: "Access Controls", icon: Users },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          onClick={() => setItgcSubView(tab.id as any)}
                          className={cn(
                            "flex items-center gap-2 px-4 py-3 border-b-2 transition-colors",
                            itgcSubView === tab.id
                              ? "border-brand-blue text-brand-blue"
                              : "border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300"
                          )}
                        >
                          <tab.icon className='h-4 w-4' />
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    {/* Content based on sub-view */}
                    {itgcSubView === "overview" && <ITGCControlGrid />}

                    {itgcSubView === "controls" && <ITGCControlGrid />}

                    {itgcSubView === "changes" && <ChangeManagementPanel />}

                    {itgcSubView === "access" && <AccessReviewPanel />}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Purchase PeopleSoft Connector modal (from Buy Connector button) */}
      <PurchaseAddonDialog
        open={purchaseConnectorDialogOpen}
        onOpenChange={setPurchaseConnectorDialogOpen}
        connector={peopleSoftConnector}
        onPurchaseComplete={() => {
          setPurchaseConnectorDialogOpen(false);
          queryClient.invalidateQueries({ queryKey: ["billing-capabilities"] });
        }}
      />
    </>
  );
}
