import { useState, useEffect, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import {
  Users,
  Shield,
  FileText,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Clock,
  DollarSign,
  Calendar,
  Database,
  TrendingUp,
  Download,
  Settings,
  Plug,
  Briefcase,
  Sparkles,
  ExternalLink,
  ShoppingCart,
} from "lucide-react";
import { ComplianceDashboardLayout } from "./ComplianceDashboardLayout";
import { EvidenceLibrary } from "./EvidenceLibrary";
import { RuleInterpreterEngine } from "./RuleInterpreterEngine";
import { PolicyAdvisor } from "./PolicyAdvisor";
import { WorkforceReadinessReports } from "./WorkforceReadinessReports";
import { ValidationHistoryPage } from "./ValidationHistoryPage";
import { SchedulesPage } from "./healthcare/SchedulesPage";
import { showSuccessToast } from "../lib/toast-notifications";
import { motion } from "motion/react";
import { TrustBadges } from "./TrustBadges";
import { cn } from "./ui/utils";
import { ComplianceSidebar } from "./compliance/ComplianceSidebar";
import { RiskSummaryTabs } from "./RiskSummaryTabs";
import {
  useConnectorData,
  extractConnectionIds,
} from "../hooks/useConnectorData";
import { useValidationResultsSummaryQuery } from "../hooks/useHealthcare";
import { useUser } from "../lib/user-context";
import { PERMISSION_CODES } from "../lib/permissions";
import { getBillingCapabilities } from "../lib/api/billing";
import { queryClient } from "../lib/react-query";
import { PurchaseAddonDialog } from "./PurchaseAddonDialog";
import { initialConnectors } from "./connectors";

interface IntegrationStatus {
  id: string;
  systemName: string;
  category: string;
  status: "connected" | "error" | "not-connected";
  lastSync: string;
  dataPoints: number;
}

const mockIntegrations: IntegrationStatus[] = [
  {
    id: "INT-001",
    systemName: "Deltek Costpoint",
    category: "Project Accounting",
    status: "connected",
    lastSync: "2 hours ago",
    dataPoints: 1247,
  },
  {
    id: "INT-002",
    systemName: "ADP Workforce Now",
    category: "Payroll / Timekeeping",
    status: "connected",
    lastSync: "1 day ago",
    dataPoints: 842,
  },
  {
    id: "INT-003",
    systemName: "QuickBooks Enterprise",
    category: "Accounting",
    status: "error",
    lastSync: "3 days ago",
    dataPoints: 523,
  },
  {
    id: "INT-004",
    systemName: "Unanet",
    category: "Project ERP",
    status: "not-connected",
    lastSync: "-",
    dataPoints: 0,
  },
];

// Helper component for DCAA Regulatory Metrics
function DCAARegulatoryMetrics() {
  const regulations = [
    {
      title: "FAR 31.201-2 - Determining Allocability",
      description:
        "Cost must be allocable to contract and reasonable in amount",
      compliance: 92,
      citations: ["FAR 31.201-2(a)", "FAR 31.201-2(c)"],
      status: "compliant",
    },
    {
      title: "FAR 31.205 - Selected Costs",
      description: "Unallowable costs must be segregated from indirect pools",
      compliance: 88,
      citations: ["FAR 31.205-6", "FAR 31.205-13", "FAR 31.205-27"],
      status: "partial",
    },
    {
      title: "CAS 401 - Consistency in Estimating",
      description: "Cost accounting practices must be consistent",
      compliance: 95,
      citations: ["CAS 401.40", "CAS 401.50"],
      status: "compliant",
    },
    {
      title: "DFARS 252.242-7006 - Accounting System",
      description: "Adequate accounting system with proper internal controls",
      compliance: 81,
      citations: ["DFARS 252.242-7006(c)(1)", "DFARS 252.242-7006(c)(7)"],
      status: "non-compliant",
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
            Partial Compliance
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
          <h3 className='text-lg'>FAR/DFARS Regulatory Mapping</h3>
          <p className='text-sm text-muted-foreground'>
            Compliance metrics mapped to specific FAR and CAS requirements
          </p>
        </div>
        <Button variant='outline' size='sm'>
          <FileText className='w-4 h-4 mr-2' />
          View Full Matrix
        </Button>
      </div>

      <div className='space-y-4'>
        {regulations.map((reg, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className='p-4 border rounded-lg'
          >
            <div className='flex items-start justify-between mb-3'>
              <div className='flex-1'>
                <div className='flex items-center gap-3 mb-2'>
                  <h4 className='font-medium'>{reg.title}</h4>
                  {getStatusBadge(reg.status)}
                </div>
                <p className='text-sm text-muted-foreground mb-3'>
                  {reg.description}
                </p>
                <div className='flex items-center gap-2'>
                  {reg.citations.map((citation, i) => (
                    <Badge
                      key={i}
                      variant='outline'
                      className='text-xs font-mono'
                    >
                      {citation}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className='ml-6 text-right'>
                <div className='text-2xl font-medium mb-1'>
                  {reg.compliance}%
                </div>
                <Progress value={reg.compliance} className='w-24' />
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </Card>
  );
}

// Helper component for Timekeeping Validation Widget
function TimekeepingValidationWidget() {
  const timekeepingIssues = [
    {
      employee: "John Smith",
      issue: "Late timesheet submission",
      daysLate: 5,
      contract: "FA8750-23-001",
      severity: "high",
    },
    {
      employee: "Maria Garcia",
      issue: "Missing supervisor approval",
      daysLate: 2,
      contract: "N00014-24-002",
      severity: "medium",
    },
    {
      employee: "David Kim",
      issue: "Retroactive time entry edit",
      daysLate: 1,
      contract: "FA8750-23-001",
      severity: "high",
    },
  ];

  return (
    <Card className='p-6'>
      <div className='flex items-center justify-between mb-4'>
        <div>
          <h3 className='text-lg'>Timekeeping Validation</h3>
          <p className='text-sm text-muted-foreground'>
            Real-time compliance monitoring
          </p>
        </div>
        <Clock className='w-6 h-6 text-blue-600' />
      </div>

      <div className='space-y-3'>
        {timekeepingIssues.map((issue, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className='p-3 bg-gray-50 dark:bg-gray-900 rounded-lg'
          >
            <div className='flex items-start justify-between'>
              <div className='flex-1'>
                <div className='flex items-center gap-2 mb-1'>
                  <span className='font-medium text-sm'>{issue.employee}</span>
                  <Badge
                    className={
                      issue.severity === "high"
                        ? "bg-red-100 text-red-700 border-0 text-xs"
                        : "bg-yellow-100 text-yellow-700 border-0 text-xs"
                    }
                  >
                    {issue.severity === "high" ? "High Risk" : "Medium Risk"}
                  </Badge>
                </div>
                <p className='text-sm text-muted-foreground mb-1'>
                  {issue.issue}
                </p>
                <p className='text-xs text-muted-foreground'>
                  Contract: {issue.contract} • {issue.daysLate} days late
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className='mt-4 pt-4 border-t'>
        <div className='flex items-center justify-between'>
          <span className='text-sm'>Compliance Rate (30 days)</span>
          <span className='text-lg font-medium'>94%</span>
        </div>
        <Progress value={94} className='mt-2' />
      </div>
    </Card>
  );
}

// Helper component for Labor Category Panel
function LaborCategoryPanel() {
  const laborCategories = [
    { name: "Senior Engineer", count: 42, avgRate: 125, compliance: 98 },
    { name: "Engineer", count: 78, avgRate: 95, compliance: 96 },
    { name: "Junior Engineer", count: 34, avgRate: 65, compliance: 91 },
    { name: "Project Manager", count: 12, avgRate: 135, compliance: 100 },
  ];

  return (
    <Card className='p-6'>
      <div className='flex items-center justify-between mb-4'>
        <div>
          <h3 className='text-lg'>Labor Categories</h3>
          <p className='text-sm text-muted-foreground'>
            Employee classification accuracy
          </p>
        </div>
        <Briefcase className='w-6 h-6 text-purple-600' />
      </div>

      <div className='space-y-3'>
        {laborCategories.map((category, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className='p-3 border rounded-lg'
          >
            <div className='flex items-center justify-between mb-2'>
              <span className='font-medium'>{category.name}</span>
              <Badge className='bg-blue-100 text-blue-700 border-0'>
                {category.count} employees
              </Badge>
            </div>
            <div className='flex items-center justify-between text-sm text-muted-foreground mb-2'>
              <span>Avg Rate: ${category.avgRate.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / hr</span>
              <span>Compliance: {category.compliance}%</span>
            </div>
            <Progress value={category.compliance} />
          </motion.div>
        ))}
      </div>

      <div className='mt-4 pt-4 border-t'>
        <Button variant='outline' size='sm' className='w-full'>
          View Detailed Breakdown
        </Button>
      </div>
    </Card>
  );
}

// Helper component for FAR Clause Tracker
function FARClauseTracker() {
  const farClauses = [
    {
      clause: "FAR 52.222-37",
      title: "Employment Reports on Veterans",
      applicability: "All contracts > $150 K",
      status: "compliant",
      lastVerified: "2025-10-15",
    },
    {
      clause: "FAR 52.222-50",
      title: "Combating Trafficking in Persons",
      applicability: "All contracts",
      status: "compliant",
      lastVerified: "2025-11-01",
    },
    {
      clause: "FAR 52.204-10",
      title: "Reporting Executive Compensation",
      applicability: "Contracts > $25 K",
      status: "non-compliant",
      lastVerified: "2025-09-12",
    },
    {
      clause: "DFARS 252.204-7012",
      title: "Safeguarding Covered Defense Information",
      applicability: "DoD contracts with CUI",
      status: "partial",
      lastVerified: "2025-10-28",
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
          <h3 className='text-lg'>FAR/DFARS Clause Compliance</h3>
          <p className='text-sm text-muted-foreground'>
            Contract clauses and flow-down requirements
          </p>
        </div>
        <Button
          className='bg-brand-blue hover:bg-brand-blue/90 text-white'
          size='sm'
        >
          <FileText className='w-4 h-4 mr-2' />
          Generate Compliance Matrix
        </Button>
      </div>

      <div className='overflow-x-auto'>
        <table className='w-full'>
          <thead>
            <tr className='border-b'>
              <th className='text-left p-3 text-sm'>Clause</th>
              <th className='text-left p-3 text-sm'>Title</th>
              <th className='text-left p-3 text-sm'>Applicability</th>
              <th className='text-left p-3 text-sm'>Status</th>
              <th className='text-left p-3 text-sm'>Last Verified</th>
              <th className='text-right p-3 text-sm'>Actions</th>
            </tr>
          </thead>
          <tbody>
            {farClauses.map((clause, index) => (
              <motion.tr
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className='border-b hover:bg-gray-50 dark:hover:bg-gray-900/50'
              >
                <td className='p-3 font-mono text-sm'>{clause.clause}</td>
                <td className='p-3'>{clause.title}</td>
                <td className='p-3 text-sm'>{clause.applicability}</td>
                <td className='p-3'>{getStatusBadge(clause.status)}</td>
                <td className='p-3 text-sm'>{clause.lastVerified}</td>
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
  );
}

// Helper component for Indirect Rate Chart
function IndirectRateChart() {
  const indirectRates = [
    {
      pool: "Fringe Benefits",
      proposed: 28.5,
      actual: 29.2,
      variance: 0.7,
      status: "acceptable",
    },
    {
      pool: "Overhead",
      proposed: 45.3,
      actual: 47.8,
      variance: 2.5,
      status: "review",
    },
    {
      pool: "G&A",
      proposed: 12.8,
      actual: 15.1,
      variance: 2.3,
      status: "review",
    },
    {
      pool: "Material Handling",
      proposed: 3.2,
      actual: 3.0,
      variance: -0.2,
      status: "acceptable",
    },
  ];

  return (
    <Card className='p-6'>
      <div className='flex items-center justify-between mb-6'>
        <div>
          <h3 className='text-lg'>Indirect Rate Analysis</h3>
          <p className='text-sm text-muted-foreground'>
            Compare proposed vs actual indirect cost rates
          </p>
        </div>
        <Button variant='outline' size='sm'>
          <Download className='w-4 h-4 mr-2' />
          Export Rate Schedule
        </Button>
      </div>

      <div className='overflow-x-auto'>
        <table className='w-full'>
          <thead>
            <tr className='border-b'>
              <th className='text-left p-3 text-sm'>Cost Pool</th>
              <th className='text-right p-3 text-sm'>Proposed Rate</th>
              <th className='text-right p-3 text-sm'>Actual Rate</th>
              <th className='text-right p-3 text-sm'>Variance</th>
              <th className='text-left p-3 text-sm'>Status</th>
            </tr>
          </thead>
          <tbody>
            {indirectRates.map((rate, index) => (
              <motion.tr
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className='border-b hover:bg-gray-50 dark:hover:bg-gray-900/50'
              >
                <td className='p-3 font-medium'>{rate.pool}</td>
                <td className='p-3 text-right'>{rate.proposed}%</td>
                <td className='p-3 text-right font-medium'>{rate.actual}%</td>
                <td
                  className={cn(
                    "p-3 text-right font-medium",
                    rate.variance > 0 ? "text-red-600" : "text-green-600"
                  )}
                >
                  {rate.variance > 0 ? "+" : ""}
                  {rate.variance}%
                </td>
                <td className='p-3'>
                  {rate.status === "acceptable" ? (
                    <Badge className='bg-green-100 text-green-700 border-0'>
                      Acceptable
                    </Badge>
                  ) : (
                    <Badge className='bg-yellow-100 text-yellow-700 border-0'>
                      Needs Review
                    </Badge>
                  )}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className='mt-6 p-4 bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 rounded-lg'>
        <div className='flex items-start gap-3'>
          <AlertTriangle className='w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5' />
          <div>
            <p className='font-medium text-yellow-900 dark:text-yellow-100 mb-1'>
              Rate Variance Alert
            </p>
            <p className='text-sm text-yellow-800 dark:text-yellow-200'>
              Overhead and G&A pools showing variance &gt;2% from proposed
              rates. Review unallowable costs segregation per FAR 31.205.
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}

export function ComplianceWorkforcePage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Active tab from URL query params (same pattern as healthcare)
  const tabFromUrl = searchParams.get("tab") || "dashboard";
  const [activeTab, setActiveTab] = useState(tabFromUrl);

  // Sync activeTab with URL when URL changes externally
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
    navigate(`/compliance/workforce?${newSearchParams.toString()}`, {
      replace: true,
    });
  };

  const [isValidating, setIsValidating] = useState(false);
  const [dcaaSubView, setDcaaSubView] = useState<
    "overview" | "timekeeping" | "labor" | "far" | "rates"
  >("overview");

  // DCAA connector ID – same validation results summary API as healthcare, with this connector_id
  const { data: connectorData, isLoading: isLoadingConnectorData } =
    useConnectorData();
  const connectionIds = connectorData
    ? extractConnectionIds(connectorData)
    : {};
  const dcaaConnectorId = connectionIds["peoplesoft-dcaa"];
  const isDcaaConnected = !!dcaaConnectorId;

  const { getCompany, isCompanyAdmin, isPlatformSuperAdmin, hasAnyPermission } = useUser();
  const companyMembership = getCompany();
  const organizationId =
    companyMembership?.id || companyMembership?.company_id || "";
  const canPurchase =
    isCompanyAdmin() ||
    isPlatformSuperAdmin() ||
    hasAnyPermission([PERMISSION_CODES.BILLING_EDIT]);

  // Billing capabilities: connector/compliance purchase checks (no billing permission required)
  const { data: billingCapabilities } = useQuery({
    queryKey: ["billing-capabilities", organizationId],
    queryFn: () => getBillingCapabilities(organizationId || undefined),
    enabled: !!organizationId,
  });
  const isDcaaPurchased = useMemo(() => {
    const addons = billingCapabilities?.active_addons ?? [];
    return addons.some((item) => item.addon?.code === "connector_peoplesoft");
  }, [billingCapabilities]);

  // Compliance module purchase check (from active_addons)
  const isComplianceModulePurchased = useMemo(() => {
    const addons = billingCapabilities?.active_addons ?? [];
    return addons.some(
      (item) =>
        item.addon?.category === "compliance" &&
        item.addon?.code === "compliance_dcaa"
    );
  }, [billingCapabilities]);

  const [purchaseConnectorDialogOpen, setPurchaseConnectorDialogOpen] =
    useState(false);
  const peopleSoftConnector = useMemo(
    () => initialConnectors.find((c) => c.id === "peoplesoft-oracle") ?? null,
    []
  );

  const {
    data: validationSummary = null,
    isPending: loadingDashboard,
    refetch: refetchSummary,
  } = useValidationResultsSummaryQuery(dcaaConnectorId ?? null);

  // Call summary API when user navigates to overview tab
  useEffect(() => {
    if (activeTab === "dashboard" && dcaaConnectorId) {
      refetchSummary();
    }
  }, [activeTab, dcaaConnectorId, refetchSummary]);

  // DCAA Metrics for analytics tab
  const dcaaMetrics = {
    totalEmployees: 247,
    contractEmployees: 189,
    timekeepingCompliance: 94,
    laborCategoryCompliance: 88,
    farClauseCompliance: 92,
    overtimeHours: 1247,
    unsubmittedTimesheets: 8,
    auditReadiness: 87,
  };

  const getComplianceColor = (percentage: number) => {
    if (percentage >= 95) return "text-green-600 bg-green-50 border-green-200";
    if (percentage >= 85)
      return "text-yellow-600 bg-yellow-50 border-yellow-200";
    return "text-red-600 bg-red-50 border-red-200";
  };

  // Dashboard data
  const heroMetrics = [
    {
      label: "DCAA Readiness Score",
      value: "83%",
      change: "+5% from last month",
      trend: "up" as const,
      icon: <Shield className='w-5 h-5 text-green-600' />,
      color: "bg-green-100 dark:bg-green-900/30",
    },
    {
      label: "Timekeeping Accuracy",
      value: "97.2%",
      change: "23 late entries flagged",
      trend: "neutral" as const,
      icon: <Clock className='w-5 h-5 text-blue-600' />,
      color: "bg-blue-100 dark:bg-blue-900/30",
    },
    {
      label: "Indirect Cost Segregation",
      value: "89%",
      change: "$47 K unallowable detected",
      trend: "down" as const,
      icon: <DollarSign className='w-5 h-5 text-yellow-600' />,
      color: "bg-yellow-100 dark:bg-yellow-900/30",
    },
    {
      label: "System Adequacy Score",
      value: "81%",
      change: "Last audit: 85%",
      trend: "down" as const,
      icon: <Database className='w-5 h-5 text-purple-600' />,
      color: "bg-purple-100 dark:bg-purple-900/30",
    },
  ];

  const compliancePosture = [
    {
      domain: "Labor Charging Accuracy",
      percentage: 97,
      controlsPassed: 145,
      controlsTotal: 149,
      color: "#22c55e",
    },
    {
      domain: "Indirect Cost Segregation",
      percentage: 89,
      controlsPassed: 67,
      controlsTotal: 75,
      color: "#f59e0b",
    },
    {
      domain: "System Adequacy",
      percentage: 81,
      controlsPassed: 38,
      controlsTotal: 47,
      color: "#ef4444",
    },
    {
      domain: "Timekeeping Controls",
      percentage: 94,
      controlsPassed: 102,
      controlsTotal: 108,
      color: "#3b82f6",
    },
  ];

  const criticalIssues = [
    {
      title: "23 late time entries in past 30 days (>5% threshold)",
      description:
        "Employees submitting timesheets 3+ days after work week - increases audit risk",
      riskLevel: "high" as const,
    },
    {
      title: "$47,324 in unallowable costs charged to Contract FA8750-23-001",
      description:
        "Business development, entertainment, and lobbying costs in G&A pool",
      riskLevel: "high" as const,
    },
    {
      title: "Indirect cost pool 'G&A' includes unallowable expenses",
      description:
        "FAR 31.205 violations detected - overstates G&A rate by 2.25%",
      riskLevel: "high" as const,
    },
    {
      title: "Timekeeping system lacks audit trail for 3 user edits",
      description:
        "John Smith, Maria Garcia, KT edited timesheets without manager approval",
      riskLevel: "medium" as const,
    },
    {
      title: "Missing labor charging policy documentation",
      description:
        "DCAA requires documented procedures for timekeeping and labor allocation",
      riskLevel: "medium" as const,
    },
    {
      title: "No evidence of annual timekeeping training for 18 employees",
      description:
        "FAR 31.201-2 requires documented training for all employees",
      riskLevel: "medium" as const,
    },
  ];

  const recentActivity = [
    {
      icon: <Sparkles className='w-4 h-4 text-blue-600' />,
      title: "Deltek integration synced 342 time entries",
      description: "Auto-sync completed - 5 late entries flagged for review",
      time: "2 hours ago",
      type: "info" as const,
    },
    {
      icon: <AlertTriangle className='w-4 h-4 text-yellow-600' />,
      title: "AI flagged 5 late time entries (auto-notified employees)",
      description: "Employees have 24 hours to submit corrections",
      time: "Yesterday",
      type: "warning" as const,
    },
    {
      icon: <CheckCircle2 className='w-4 h-4 text-green-600' />,
      title: "$12,450 in unallowable costs reclassified",
      description: "Journal entry posted to correct G&A pool allocation",
      time: "3 days ago",
      type: "success" as const,
    },
    {
      icon: <FileText className='w-4 h-4 text-blue-600' />,
      title: "Policy Advisor generated new Labor Charging SOP",
      description: "AI-generated policy v2.1 ready for CFO review",
      time: "1 week ago",
      type: "info" as const,
    },
  ];

  const handleRunValidation = () => {
    setIsValidating(true);
    setTimeout(() => {
      setIsValidating(false);
      showSuccessToast("AI validation completed. 342 time entries validated.");
    }, 3000);
  };

  const handleGenerateReport = () => {
    showSuccessToast(
      "Generating DCAA readiness report... Download will start shortly."
    );
  };

  const handleViewEvidence = () => {
    handleTabChange("evidence");
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "connected":
        return (
          <Badge className='bg-green-100 text-green-700 border-0 text-xs'>
            Connected
          </Badge>
        );
      case "error":
        return (
          <Badge className='bg-red-100 text-red-700 border-0 text-xs'>
            Connection Error
          </Badge>
        );
      case "not-connected":
        return (
          <Badge className='bg-gray-100 text-gray-700 border-0 text-xs'>
            Not Connected
          </Badge>
        );
      default:
        return null;
    }
  };

  const connectedIntegrations = mockIntegrations.filter(
    (i) => i.status === "connected"
  ).length;
  const errorIntegrations = mockIntegrations.filter(
    (i) => i.status === "error"
  ).length;
  const totalDataPoints = mockIntegrations.reduce(
    (sum, i) => sum + i.dataPoints,
    0
  );

  // Integration Management Widget
  const integrationWidget = (
    <Card className='p-6'>
      <div className='flex items-center justify-between mb-6'>
        <div className='flex items-center gap-3'>
          <div className='w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center'>
            <Plug className='w-5 h-5 text-purple-600' />
          </div>
          <div>
            <h3 className='text-lg'>Integration Status</h3>
            <p className='text-sm text-muted-foreground'>
              Deltek, QuickBooks, ADP Sync
            </p>
          </div>
        </div>
        <Button
          size='sm'
          onClick={() => handleTabChange("integrations")}
          className='bg-brand-blue hover:bg-brand-blue/90 text-white'
        >
          Manage Integrations
        </Button>
      </div>

      <div className='grid grid-cols-3 gap-4 mb-6'>
        <div className='text-center p-4 bg-green-50 dark:bg-green-950/20 rounded-lg'>
          <p className='text-2xl text-green-600 mb-1'>
            {connectedIntegrations}
          </p>
          <p className='text-xs text-muted-foreground'>Connected</p>
        </div>
        <div className='text-center p-4 bg-red-50 dark:bg-red-950/20 rounded-lg'>
          <p className='text-2xl text-red-600 mb-1'>{errorIntegrations}</p>
          <p className='text-xs text-muted-foreground'>Errors</p>
        </div>
        <div className='text-center p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg'>
          <p className='text-2xl text-blue-600 mb-1'>{totalDataPoints}</p>
          <p className='text-xs text-muted-foreground'>Data Points</p>
        </div>
      </div>

      {errorIntegrations > 0 && (
        <div className='space-y-2'>
          <p className='text-sm font-medium mb-3'>Requires Attention:</p>
          {mockIntegrations
            .filter((i) => i.status === "error" || i.status === "not-connected")
            .map((integration) => (
              <div
                key={integration.id}
                className='flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg'
              >
                <div className='flex-1'>
                  <p className='text-sm font-medium'>
                    {integration.systemName}
                  </p>
                  <p className='text-xs text-muted-foreground'>
                    {integration.category}
                  </p>
                </div>
                {getStatusBadge(integration.status)}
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
                Workforce Compliance (DCAA)
              </h1>
              <p className='text-muted-foreground'>
                AI-powered DCAA labor charging and cost accounting monitoring
              </p>
            </div>
            {!isLoadingConnectorData && (
              <Badge
                className={
                  isDcaaConnected
                    ? "bg-green-100 text-green-700 border-green-300 text-xs px-3 py-1"
                    : "bg-yellow-100 text-yellow-700 border-yellow-300 text-xs px-3 py-1"
                }
              >
                {isDcaaConnected ? "Monitoring Active" : "Not Connected"}
              </Badge>
            )}
          </div>
        </div>
      </div>

      {/* Sidebar + Content: when not connected, show warning on Overview / Evidence Library / AI Rule Interpreter / Schedule */}
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
        <div className='flex gap-6 h-full'>
          <ComplianceSidebar
            module='workforce'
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
                      Workforce/DCAA Compliance Module Not Purchased
                    </h3>
                    <p className='text-sm text-yellow-800 dark:text-yellow-200 text-balance'>
                      Purchase the Workforce/DCAA compliance module from Billing
                      to access this compliance dashboard and all related
                      features.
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
              !isDcaaConnected &&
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
                      DCAA Connector Not Connected
                    </h3>
                    <p className='text-sm text-yellow-800 dark:text-yellow-200 text-balance'>
                      {isDcaaPurchased
                        ? "You have purchased the PeopleSoft connector. Connect and configure the PeopleSoft Production (DCAA) connection in the Connectors page to view validation data and use all Workforce Compliance features."
                        : "Buy and connect the PeopleSoft connector to use Workforce Compliance (DCAA). Purchase the connector from the Connectors page, then configure the DCAA connection."}
                    </p>
                  </div>
                  <div className='flex flex-col sm:flex-row gap-3 justify-center pt-2'>
                    {!isDcaaPurchased && (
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
                {/* Dashboard View – same API as healthcare: GET /api/hippa/validation/results/summary?connector_id=<DCAA connector> */}
                {activeTab === "dashboard" && (
                  <>
                    {isLoadingConnectorData || loadingDashboard ? (
                      <div className='flex items-center justify-center py-12'>
                        <div className='text-center'>
                          <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-brand-blue mx-auto' />
                          <p className='mt-4 text-gray-600 dark:text-gray-400'>
                            Loading dashboard data...
                          </p>
                        </div>
                      </div>
                    ) : (
                      <ComplianceDashboardLayout
                        moduleTitle='Workforce Compliance (DCAA)'
                        moduleSubtitle='AI-powered DCAA labor charging and cost accounting monitoring'
                        badgeText={
                          isDcaaConnected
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
                                  color: "bg-orange-100 dark:bg-orange-900/30",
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
                            : 83
                        }
                        compliancePosture={compliancePosture}
                        criticalIssues={criticalIssues}
                        recentActivity={recentActivity}
                        additionalWidget={integrationWidget}
                        onRunValidation={handleRunValidation}
                        onGenerateReport={handleGenerateReport}
                        onViewEvidence={handleViewEvidence}
                      />
                    )}
                    {isDcaaConnected && (
                      <div className='mt-8'>
                        <RiskSummaryTabs
                          connectorId={dcaaConnectorId ?? undefined}
                        />
                      </div>
                    )}
                  </>
                )}

                {/* Evidence Library Tab */}
                {activeTab === "evidence" && (
                  <EvidenceLibrary
                    moduleType='workforce'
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
                    moduleType='workforce'
                    isValidating={isValidating}
                    onValidationSuccess={() =>
                      handleTabChange("validation-history")
                    }
                  />
                )}

                {/* Validation History Tab – uses DCAA API (GET /api/peoplesoft/:connectorId/dcaa/validate) */}
                {activeTab === "validation-history" && (
                  <ValidationHistoryPage
                    complianceType='DCAA'
                    connectorNotConfiguredMessage='PeopleSoft Production (DCAA) connector is not configured. Please configure it to view validation history.'
                  />
                )}

                {/* Schedules Tab – DCAA validation schedules API */}
                {activeTab === "schedules" && (
                  <SchedulesPage
                    connectorId={dcaaConnectorId ?? ""}
                    moduleType='workforce'
                  />
                )}

                {/* Policy Advisor Tab */}
                {activeTab === "policy" && (
                  <PolicyAdvisor moduleType='workforce' />
                )}

                {/* Readiness Reports Tab */}
                {activeTab === "reports" && <WorkforceReadinessReports />}

                {/* Integrations Tab */}
                {activeTab === "integrations" && (
                  <div className='space-y-6'>
                    {/* Integration Stats */}
                    <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
                      <Card className='p-4'>
                        <div className='flex items-center justify-between'>
                          <div>
                            <p className='text-sm text-muted-foreground'>
                              Total Systems
                            </p>
                            <p className='text-2xl mt-1'>
                              {mockIntegrations.length}
                            </p>
                          </div>
                          <div className='w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center'>
                            <Settings className='w-5 h-5 text-blue-600' />
                          </div>
                        </div>
                      </Card>

                      <Card className='p-4'>
                        <div className='flex items-center justify-between'>
                          <div>
                            <p className='text-sm text-muted-foreground'>
                              Connected
                            </p>
                            <p className='text-2xl mt-1 text-green-600'>
                              {connectedIntegrations}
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
                              Errors
                            </p>
                            <p className='text-2xl mt-1 text-red-600'>
                              {errorIntegrations}
                            </p>
                          </div>
                          <div className='w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center'>
                            <AlertTriangle className='w-5 h-5 text-red-600' />
                          </div>
                        </div>
                      </Card>

                      <Card className='p-4'>
                        <div className='flex items-center justify-between'>
                          <div>
                            <p className='text-sm text-muted-foreground'>
                              Data Points
                            </p>
                            <p className='text-2xl mt-1 text-blue-600'>
                              {totalDataPoints}
                            </p>
                          </div>
                          <div className='w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center'>
                            <TrendingUp className='w-5 h-5 text-blue-600' />
                          </div>
                        </div>
                      </Card>
                    </div>

                    {/* Integration Status Table */}
                    <Card className='p-6'>
                      <div className='flex items-center justify-between mb-3'>
                        <h3 className='text-lg'>Integration Status</h3>
                        <Button
                          onClick={() =>
                            showSuccessToast(
                              "Opening connector configuration..."
                            )
                          }
                          className='bg-brand-blue hover:bg-brand-blue/90 text-white'
                        >
                          <Settings className='w-4 h-4 mr-2' />
                          Configure Integrations
                        </Button>
                      </div>

                      <div className='space-y-4'>
                        {mockIntegrations.map((integration, index) => (
                          <motion.div
                            key={integration.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                          >
                            <Card
                              className='p-6 border-l-4'
                              style={{
                                borderLeftColor:
                                  integration.status === "connected"
                                    ? "rgb(22 163 74)"
                                    : integration.status === "error"
                                    ? "rgb(220 38 38)"
                                    : "rgb(156 163 175)",
                              }}
                            >
                              <div className='flex items-center justify-between'>
                                <div className='flex items-center gap-4'>
                                  <div className='w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center'>
                                    <Plug className='w-6 h-6 text-brand-blue' />
                                  </div>
                                  <div>
                                    <div className='flex items-center gap-2 mb-1'>
                                      <h4 className='font-medium'>
                                        {integration.systemName}
                                      </h4>
                                      {getStatusBadge(integration.status)}
                                    </div>
                                    <p className='text-sm text-muted-foreground'>
                                      {integration.category} • {integration.id}
                                    </p>
                                  </div>
                                </div>
                                <div className='text-right'>
                                  <p className='text-sm mb-1'>
                                    <span className='text-muted-foreground'>
                                      Last Sync:
                                    </span>{" "}
                                    {integration.lastSync}
                                  </p>
                                  <p className='text-sm'>
                                    <span className='text-muted-foreground'>
                                      Data Points:
                                    </span>{" "}
                                    <span className='font-medium'>
                                      {integration.dataPoints}
                                    </span>
                                  </p>
                                </div>
                                <div className='flex items-center gap-2 ml-6'>
                                  {integration.status === "connected" && (
                                    <Button
                                      size='sm'
                                      variant='ghost'
                                      onClick={() =>
                                        showSuccessToast(
                                          `Syncing ${integration.systemName}...`
                                        )
                                      }
                                    >
                                      Sync Now
                                    </Button>
                                  )}
                                  {integration.status === "error" && (
                                    <Button
                                      size='sm'
                                      className='bg-red-600 hover:bg-red-700 text-white'
                                      onClick={() =>
                                        showSuccessToast(
                                          `Reconnecting ${integration.systemName}...`
                                        )
                                      }
                                    >
                                      Reconnect
                                    </Button>
                                  )}
                                  {integration.status === "not-connected" && (
                                    <Button
                                      size='sm'
                                      className='bg-brand-blue hover:bg-brand-blue/90 text-white'
                                      onClick={() =>
                                        showSuccessToast(
                                          `Connecting ${integration.systemName}...`
                                        )
                                      }
                                    >
                                      Connect
                                    </Button>
                                  )}
                                </div>
                              </div>
                            </Card>
                          </motion.div>
                        ))}
                      </div>
                    </Card>
                  </div>
                )}

                {/* Audit Domains Tab */}
                {activeTab === "domains" && (
                  <div className='space-y-6'>
                    <Card className='p-6'>
                      <h3 className='text-lg mb-4'>DCAA Audit Domains</h3>
                      <p className='text-sm text-muted-foreground mb-6'>
                        View compliance posture broken down by DCAA audit
                        domains aligned with FAR 31.2 and DFARS requirements.
                      </p>

                      <div className='space-y-6'>
                        {/* Labor Charging Accuracy */}
                        <div className='p-6 border rounded-lg'>
                          <div className='flex items-center justify-between mb-4'>
                            <div className='flex items-center gap-3'>
                              <div className='w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center'>
                                <Clock className='w-5 h-5 text-green-600' />
                              </div>
                              <div>
                                <h4 className='font-medium'>
                                  Labor Charging Accuracy
                                </h4>
                                <p className='text-sm text-muted-foreground'>
                                  Timekeeping, labor distribution, approvals
                                </p>
                              </div>
                            </div>
                            <Badge className='bg-green-100 text-green-700 border-0'>
                              97% Compliant
                            </Badge>
                          </div>
                          <p className='text-sm text-muted-foreground mb-4'>
                            145 of 149 controls validated. Includes
                            contemporaneous time recording, supervisor approval,
                            labor distribution accuracy, and audit trail
                            requirements per FAR 31.201-2.
                          </p>
                          <Button
                            size='sm'
                            variant='outline'
                            className='text-brand-blue border-brand-blue hover:bg-brand-blue/10'
                          >
                            View Details
                          </Button>
                        </div>

                        {/* Indirect Cost Segregation */}
                        <div className='p-6 border rounded-lg'>
                          <div className='flex items-center justify-between mb-4'>
                            <div className='flex items-center gap-3'>
                              <div className='w-10 h-10 rounded-full bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center'>
                                <DollarSign className='w-5 h-5 text-yellow-600' />
                              </div>
                              <div>
                                <h4 className='font-medium'>
                                  Indirect Cost Segregation
                                </h4>
                                <p className='text-sm text-muted-foreground'>
                                  Cost pools, unallowable costs, rate
                                  calculations
                                </p>
                              </div>
                            </div>
                            <Badge className='bg-yellow-100 text-yellow-700 border-0'>
                              89% Compliant
                            </Badge>
                          </div>
                          <p className='text-sm text-muted-foreground mb-4'>
                            67 of 75 controls validated. Covers indirect cost
                            pool segregation, unallowable cost identification
                            per FAR 31.205, rate calculations, and allocation
                            base validation.
                          </p>
                          <Button
                            size='sm'
                            variant='outline'
                            className='text-brand-blue border-brand-blue hover:bg-brand-blue/10'
                          >
                            View Details
                          </Button>
                        </div>

                        {/* System Adequacy */}
                        <div className='p-6 border rounded-lg'>
                          <div className='flex items-center justify-between mb-4'>
                            <div className='flex items-center gap-3'>
                              <div className='w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center'>
                                <Database className='w-5 h-5 text-red-600' />
                              </div>
                              <div>
                                <h4 className='font-medium'>
                                  System Adequacy Review
                                </h4>
                                <p className='text-sm text-muted-foreground'>
                                  System documentation, controls, DCAA checklist
                                </p>
                              </div>
                            </div>
                            <Badge className='bg-red-100 text-red-700 border-0'>
                              81% Compliant
                            </Badge>
                          </div>
                          <p className='text-sm text-muted-foreground mb-4'>
                            38 of 47 controls validated. Includes accounting
                            system adequacy per DCAA checklist, documented
                            procedures, system access controls, and audit trail
                            requirements.
                          </p>
                          <Button
                            size='sm'
                            variant='outline'
                            className='text-brand-blue border-brand-blue hover:bg-brand-blue/10'
                          >
                            View Details
                          </Button>
                        </div>

                        {/* Timekeeping Controls */}
                        <div className='p-6 border rounded-lg'>
                          <div className='flex items-center justify-between mb-4'>
                            <div className='flex items-center gap-3'>
                              <div className='w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center'>
                                <Calendar className='w-5 h-5 text-blue-600' />
                              </div>
                              <div>
                                <h4 className='font-medium'>
                                  Timekeeping Controls
                                </h4>
                                <p className='text-sm text-muted-foreground'>
                                  Time entry, edits, approvals, training
                                </p>
                              </div>
                            </div>
                            <Badge className='bg-green-100 text-green-700 border-0'>
                              94% Compliant
                            </Badge>
                          </div>
                          <p className='text-sm text-muted-foreground mb-4'>
                            102 of 108 controls validated. Covers time entry
                            procedures, edit controls, supervisor approval
                            workflow, late submission policies, and employee
                            training documentation.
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

                {/* DCAA Analytics Tab */}
                {activeTab === "dcaa-analytics" && (
                  <div className='space-y-6'>
                    {/* DCAA Metrics Header */}
                    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
                      {/* Timekeeping Compliance */}
                      <Card className='p-6 bg-white dark:bg-card border border-border'>
                        <div className='flex items-center justify-between mb-3'>
                          <span className='text-sm opacity-80'>
                            Timekeeping
                          </span>
                          <Clock className='h-5 w-5 opacity-50' />
                        </div>
                        <div className='flex items-baseline gap-2'>
                          <span className='text-4xl'>
                            {dcaaMetrics.timekeepingCompliance}
                          </span>
                          <span className='text-lg opacity-80'>%</span>
                        </div>
                        <Progress
                          value={dcaaMetrics.timekeepingCompliance}
                          className='mt-3'
                        />
                      </Card>

                      {/* Labor Category Compliance */}
                      <Card className='p-6 bg-white dark:bg-card border border-border'>
                        <div className='flex items-center justify-between mb-3'>
                          <span className='text-sm opacity-80'>
                            Labor Categories
                          </span>
                          <Briefcase className='h-5 w-5 opacity-50' />
                        </div>
                        <div className='flex items-baseline gap-2'>
                          <span className='text-4xl'>
                            {dcaaMetrics.laborCategoryCompliance}
                          </span>
                          <span className='text-lg opacity-80'>%</span>
                        </div>
                        <Progress
                          value={dcaaMetrics.laborCategoryCompliance}
                          className='mt-3'
                        />
                      </Card>

                      {/* FAR Clause Compliance */}
                      <Card className='p-6 bg-white dark:bg-card border border-border'>
                        <div className='flex items-center justify-between mb-3'>
                          <span className='text-sm opacity-80'>
                            FAR Clauses
                          </span>
                          <FileText className='h-5 w-5 opacity-50' />
                        </div>
                        <div className='flex items-baseline gap-2'>
                          <span className='text-4xl'>
                            {dcaaMetrics.farClauseCompliance}
                          </span>
                          <span className='text-lg opacity-80'>%</span>
                        </div>
                        <Progress
                          value={dcaaMetrics.farClauseCompliance}
                          className='mt-3'
                        />
                      </Card>

                      {/* Audit Readiness */}
                      <Card className='p-6 bg-white dark:bg-card border border-border'>
                        <div className='flex items-center justify-between mb-3'>
                          <span className='text-sm opacity-80'>
                            Audit Readiness
                          </span>
                          <TrendingUp className='h-5 w-5 opacity-50' />
                        </div>
                        <div className='flex items-baseline gap-2'>
                          <span className='text-4xl'>
                            {dcaaMetrics.auditReadiness}
                          </span>
                          <span className='text-lg opacity-80'>%</span>
                        </div>
                        <Progress
                          value={dcaaMetrics.auditReadiness}
                          className='mt-3'
                        />
                      </Card>
                    </div>

                    {/* Additional Stats */}
                    <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
                      <Card className='p-6 bg-white'>
                        <div className='flex items-center justify-between mb-2'>
                          <span className='text-sm text-gray-600'>
                            Total Employees
                          </span>
                          <Users className='h-5 w-5 text-gray-400' />
                        </div>
                        <div className='text-3xl text-gray-900 mb-1'>
                          {dcaaMetrics.totalEmployees}
                        </div>
                        <p className='text-xs text-gray-600'>
                          {dcaaMetrics.contractEmployees} on government
                          contracts
                        </p>
                      </Card>

                      <Card className='p-6 bg-orange-50 border-orange-200'>
                        <div className='flex items-center justify-between mb-2'>
                          <span className='text-sm text-orange-700'>
                            Unsubmitted Timesheets
                          </span>
                          <Clock className='h-5 w-5 text-orange-500' />
                        </div>
                        <div className='text-3xl text-orange-900 mb-1'>
                          {dcaaMetrics.unsubmittedTimesheets}
                        </div>
                        <p className='text-xs text-orange-700'>
                          Requires immediate action
                        </p>
                      </Card>

                      <Card className='p-6 bg-blue-50 border-blue-200'>
                        <div className='flex items-center justify-between mb-2'>
                          <span className='text-sm text-blue-700'>
                            Overtime Hours (MTD)
                          </span>
                          <Clock className='h-5 w-5 text-blue-500' />
                        </div>
                        <div className='text-3xl text-blue-900 mb-1'>
                          {dcaaMetrics.overtimeHours.toLocaleString()}
                        </div>
                        <p className='text-xs text-blue-700'>
                          Across all projects
                        </p>
                      </Card>
                    </div>

                    {/* Sub-navigation for DCAA sections */}
                    <div className='flex items-center gap-2 border-b border-gray-200'>
                      {[
                        { id: "overview", label: "Overview", icon: TrendingUp },
                        {
                          id: "timekeeping",
                          label: "Timekeeping",
                          icon: Clock,
                        },
                        {
                          id: "labor",
                          label: "Labor Categories",
                          icon: Briefcase,
                        },
                        { id: "far", label: "FAR Clauses", icon: FileText },
                        {
                          id: "rates",
                          label: "Indirect Rates",
                          icon: DollarSign,
                        },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          onClick={() => setDcaaSubView(tab.id as any)}
                          className={cn(
                            "flex items-center gap-2 px-4 py-3 border-b-2 transition-colors",
                            dcaaSubView === tab.id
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
                    {dcaaSubView === "overview" && (
                      <div className='space-y-6'>
                        {/* FAR-Mapped Regulatory Metrics */}
                        <DCAARegulatoryMetrics />

                        <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
                          <TimekeepingValidationWidget />
                          <LaborCategoryPanel />
                          <div className='lg:col-span-2'>
                            <FARClauseTracker />
                          </div>
                          <div className='lg:col-span-2'>
                            <IndirectRateChart />
                          </div>
                        </div>
                      </div>
                    )}

                    {dcaaSubView === "timekeeping" && (
                      <div className='space-y-6'>
                        <TimekeepingValidationWidget />
                      </div>
                    )}

                    {dcaaSubView === "labor" && (
                      <div className='space-y-6'>
                        <LaborCategoryPanel />
                      </div>
                    )}

                    {dcaaSubView === "far" && (
                      <div className='space-y-6'>
                        <FARClauseTracker />
                      </div>
                    )}

                    {dcaaSubView === "rates" && (
                      <div className='space-y-6'>
                        <IndirectRateChart />
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Purchase PeopleSoft Connector modal (for DCAA) */}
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
