import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  getScanResults,
  getScans,
  generateWebsiteFix,
  GenerateFixResponse,
  createWCAGWebsiteJiraTicket,
  exportScanReport,
  type CreateWCAGWebsiteJiraTicketRequest,
} from "../lib/api/scans";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import {
  ArrowLeft,
  Download,
  FileText,
  Printer,
  Globe,
  Clock,
  CheckCircle,
  AlertCircle,
  XCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Loader2,
  Copy,
  Ticket,
  Calendar,
  Search,
  User as UserIcon,
  Check,
  ExternalLink,
  Headphones,
} from "lucide-react";
import { Badge } from "./ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "./ui/collapsible";
import { useState, useCallback } from "react";
import {
  isFullViolationDetail,
  isSimpleViolationDetail,
  isStringDetail,
  isViolationDetailObject,
  getViolationId,
} from "../utils/scanResultsUtils";
import {
  showSuccessToast,
  showErrorToast,
  showLoadingToast,
  dismissToast,
  showJiraErrorToast,
} from "../lib/toast-notifications";
import { ViolationDetail } from "../lib/api/scans";
import {
  useConnectorData,
  extractConnectionIds,
  useIsAIRemediationEnabled,
} from "../hooks/useConnectorData";
import { useAppSelector, useAppDispatch } from "../store/hooks";
import {
  useJiraUsers,
  validateJiraToken,
  type JiraUser,
} from "../hooks/useJiraTicket";
import {
  useCreateServiceNowIncident,
  type ServiceNowTicketDetails,
} from "../hooks/useServiceNow";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import {
  setJiraConnectionExpired,
  clearJiraConnectionExpired,
} from "../store/slices/jiraUsersSlice";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";

const TOOLTIP_WRAPPER_CLASS =
  "inline-flex items-center gap-2 w-full pointer-events-auto cursor-not-allowed rounded-sm -mx-2 -my-1.5 px-2 py-1.5";

/** Wraps a disabled dropdown item so tooltip receives hover (disabled elements block pointer events) */
function DisabledMenuItemWithTooltip({
  tooltip,
  children,
}: {
  tooltip: string;
  children: React.ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className={TOOLTIP_WRAPPER_CLASS}>{children}</span>
      </TooltipTrigger>
      <TooltipContent side='right' className='max-w-[260px]'>
        {tooltip}
      </TooltipContent>
    </Tooltip>
  );
}

function maybeWrapDisabled(
  disabled: boolean,
  tooltip: string,
  item: React.ReactNode
) {
  return disabled ? (
    <DisabledMenuItemWithTooltip tooltip={tooltip}>
      {item}
    </DisabledMenuItemWithTooltip>
  ) : (
    item
  );
}

/** Get ServiceNow incident URL from detail (servicenow_incident_details object or flat servicenow_incident_url) */
function getServiceNowIncidentUrlFromDetail(detail: any): string | undefined {
  const d = detail?.servicenow_incident_details;
  return (
    d?.servicenow_incident_url ??
    d?.incident_url ??
    detail?.servicenow_incident_url
  );
}

export function ScanReportDetailPage() {
  const { projectId, scanId } = useParams<{
    projectId: string;
    scanId: string;
  }>();
  const navigate = useNavigate();
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [expandedViolationPages, setExpandedViolationPages] = useState<
    Set<string>
  >(new Set());
  const toggleViolationPage = useCallback((key: string) => {
    setExpandedViolationPages((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);
  const [generatingFixes, setGeneratingFixes] = useState<Set<string>>(
    new Set()
  );
  const [generatedFixes, setGeneratedFixes] = useState<
    Map<string, GenerateFixResponse>
  >(new Map());

  // Jira Ticket Dialog state
  const [jiraTicketDialogOpen, setJiraTicketDialogOpen] = useState(false);
  const [jiraTicketDetails, setJiraTicketDetails] = useState<{
    summary: string;
    project_key: string;
    issue_type: string;
    priority: string;
    labels: string[];
    description: string;
  } | null>(null);
  const [jiraDueDate, setJiraDueDate] = useState<string>("");
  const [selectedJiraUser, setSelectedJiraUser] = useState<JiraUser | null>(
    null
  );
  const [userSearchQuery, setUserSearchQuery] = useState("");
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [currentViolationDetail, setCurrentViolationDetail] = useState<{
    detail: ViolationDetail;
    result: any;
    page: any;
    detailIndex: number;
  } | null>(null);
  const [isCreatingJiraTicket, setIsCreatingJiraTicket] = useState(false);

  const [serviceNowDialogOpen, setServiceNowDialogOpen] = useState(false);
  const [serviceNowTicketDetails, setServiceNowTicketDetails] =
    useState<ServiceNowTicketDetails | null>(null);
  const [
    currentServiceNowViolationDetail,
    setCurrentServiceNowViolationDetail,
  ] = useState<{
    detail: ViolationDetail;
    result: any;
    page: any;
    detailIndex: number;
  } | null>(null);
  const [isCreatingServiceNowIncident, setIsCreatingServiceNowIncident] =
    useState(false);
  const createServiceNowIncidentMutation = useCreateServiceNowIncident();

  // Fetch scan details
  const { data: scans = [], isLoading: isLoadingScans } = useQuery({
    queryKey: ["scans", projectId],
    queryFn: () => {
      if (!projectId) return Promise.resolve([]);
      return getScans(projectId);
    },
    enabled: !!projectId,
  });

  // Fetch scan results
  const {
    data: scanResults,
    isLoading: isLoadingResults,
    refetch: refetchScanResults,
  } = useQuery({
    queryKey: ["scan-results", projectId, scanId],
    queryFn: () => {
      if (!projectId || !scanId) return Promise.resolve(null);
      return getScanResults(projectId, scanId);
    },
    enabled: !!projectId && !!scanId,
  });

  const scanFromList = scans.find((s) => s.id === scanId);
  // When results load but scan isn't in the list (e.g. list not refreshed, pagination, or race),
  // derive a minimal scan from the first result so we don't show "Scan not found" incorrectly.
  const scanFromResults =
    scanResults?.length &&
    projectId &&
    scanId
      ? {
          id: scanId,
          project: projectId,
          target_url: scanResults[0].scan_target_url,
          scan_type: "website" as const,
          status: scanResults[0].scan_status,
          created_at: scanResults[0].created_at ?? new Date().toISOString(),
          completed_at:
            scanResults[0].scan_status === "completed"
              ? scanResults[0].created_at ?? undefined
              : undefined,
        }
      : null;
  const scan = scanFromList ?? scanFromResults ?? null;
  const isLoading = isLoadingScans || isLoadingResults;

  // Get organization ID for connector data
  const dispatch = useAppDispatch();
  const { userInfo } = useAppSelector((state) => state.user);
  const companyMembership = userInfo?.company_memberships?.[0];
  const organizationId =
    companyMembership?.id || companyMembership?.company_id || "";

  // Fetch connector data to get Jira connection ID
  const { data: connectorDataResponse } = useConnectorData(organizationId);
  const connectionIds = connectorDataResponse
    ? extractConnectionIds(connectorDataResponse)
    : {};
  const isAIRemediationEnabled = useIsAIRemediationEnabled(
    organizationId || undefined
  );
  const jiraTicketConnectionId = connectionIds["jira-automation"];
  const serviceNowConnectionId = connectionIds["servicenow"];
  const expiredJiraConnectionIds = useAppSelector(
    (state) => state.jiraUsers.expiredConnectionIds
  );
  const isJiraTokenExpired =
    !!jiraTicketConnectionId &&
    expiredJiraConnectionIds.includes(jiraTicketConnectionId);
  console.log(
    "🚀 ~ ScanReportDetailPage ~ jiraTicketConnectionId:",
    jiraTicketConnectionId
  );

  // Fetch Jira users
  const {
    data: jiraUsersResponse,
    isLoading: isLoadingJiraUsers,
    refetch: refetchJiraUsers,
  } = useJiraUsers(jiraTicketConnectionId);

  // Filter users based on search query
  const filteredUsers =
    jiraUsersResponse?.users?.filter((user: JiraUser) => {
      const searchLower = userSearchQuery.toLowerCase();
      return (
        user.user_name?.toLowerCase().includes(searchLower) ||
        user.emailAddress?.toLowerCase().includes(searchLower) ||
        user.account_id?.toLowerCase().includes(searchLower)
      );
    }) || [];

  // Open Jira ticket dialog – supports all violation types (full, simple, string)
  const openJiraTicketDialog = (
    detail: ViolationDetail,
    result: any,
    page: any,
    detailIndex: number
  ) => {
    if (!jiraTicketConnectionId) {
      showErrorToast("Jira connector not configured", {
        description: "Please configure Jira Ticket connector first",
      });
      return;
    }

    const failureSummary =
      typeof detail === "string"
        ? detail
        : isFullViolationDetail(detail)
        ? detail.failureSummary
        : isSimpleViolationDetail(detail)
        ? detail.failureSummary
        : "";
    const rule = isFullViolationDetail(detail) ? detail.rule : "WCAG";
    const impact = isFullViolationDetail(detail) ? detail.impact : undefined;
    const html =
      isViolationDetailObject(detail) && "html" in detail
        ? (detail as any).html
        : undefined;
    const target = isFullViolationDetail(detail) ? detail.target : undefined;

    const labels = [
      "wcag",
      "accessibility",
      ...(rule ? [rule] : []),
      ...(impact ? [impact] : []),
    ];

    const summary = `[WCAG] ${rule}: ${failureSummary.substring(0, 100)}${
      failureSummary.length > 100 ? "..." : ""
    }`;

    const description = `=== WCAG Accessibility Violation ===

*Rule:* ${rule}
${impact ? `*Impact:* ${impact}\n` : ""}

*Failure Summary:*
${failureSummary}

${html ? `*HTML Element:*\n${html}` : ""}

${target && target.length > 0 ? `*Target Selector:*\n${target.join(", ")}` : ""}

${
  isFullViolationDetail(detail) && detail.ai_fix
    ? `*AI Fix Available:* Yes\n*Explanation:* ${detail.ai_fix.explanation}`
    : ""
}

---
*Generated:* ${new Date().toISOString()}
*Scan ID:* ${scanId}
*Page:* ${page?.page_url || `Page ${page?.page_index}`}`;

    setJiraTicketDetails({
      summary: summary,
      project_key: "BBTA", // Default project key
      issue_type: "Bug",
      priority:
        impact === "critical"
          ? "Highest"
          : impact === "serious"
          ? "High"
          : impact === "moderate"
          ? "Medium"
          : "Medium",
      labels: labels,
      description: description,
    });
    setCurrentViolationDetail({ detail, result, page, detailIndex });
    setJiraTicketDialogOpen(true);
    setSelectedJiraUser(null);
    setUserSearchQuery("");
    setIsUserDropdownOpen(false);
    setJiraDueDate("");

    // Validate token when dialog opens and refetch Jira users
    if (jiraTicketConnectionId) {
      validateJiraToken(jiraTicketConnectionId)
        .then((result) => {
          const isInvalid =
            result?.success === false ||
            result?.valid === false ||
            result?.expired === true;
          if (isInvalid) {
            dispatch(setJiraConnectionExpired(jiraTicketConnectionId));
            const message =
              result?.error ||
              result?.message ||
              "Jira token validation failed.";
            showErrorToast("Update Jira ticket connector token", {
              description: message,
              duration: 6000,
            });
          } else if (result?.valid === true) {
            dispatch(clearJiraConnectionExpired(jiraTicketConnectionId));
          }
        })
        .catch(
          (err: {
            response?: { data?: { error?: string; message?: string } };
            message?: string;
          }) => {
            // Any error (401, 403, 500, etc.) = token invalid, block ticket creation and show warning
            dispatch(setJiraConnectionExpired(jiraTicketConnectionId));
            const body = err?.response?.data;
            const description =
              (body &&
                typeof body === "object" &&
                (body.error || body.message)) ||
              err?.message ||
              "Failed to authenticate with JIRA server. Please update your Jira ticket connector token in Connectors.";
            showErrorToast("Update Jira ticket connector token", {
              description:
                typeof description === "string"
                  ? description
                  : "Failed to authenticate with JIRA server.",
              duration: 6000,
            });
          }
        );
      refetchJiraUsers();
    }
  };

  const openServiceNowTicketDialog = (
    detail: ViolationDetail,
    result: any,
    page: any,
    detailIndex: number
  ) => {
    if (!serviceNowConnectionId) {
      showErrorToast("ServiceNow connector not configured", {
        description: "Please configure ServiceNow connector first",
      });
      return;
    }
    const d = detail as any;
    const rule = isFullViolationDetail(detail) ? detail.rule : "WCAG";
    const impact = isFullViolationDetail(detail) ? detail.impact : undefined;
    const failureSummary =
      typeof detail === "string" ? detail : d.failureSummary ?? "";
    const html =
      isViolationDetailObject(detail) && "html" in detail ? d.html : undefined;
    const target = isFullViolationDetail(detail) ? detail.target : undefined;
    const labels = [
      "wcag",
      "accessibility",
      ...(rule ? [rule] : []),
      ...(impact ? [impact] : []),
    ];
    const summary = `[WCAG] ${rule}: ${failureSummary.substring(0, 100)}${
      failureSummary.length > 100 ? "..." : ""
    }`;
    const description = `=== WCAG Accessibility Violation ===

*Rule:* ${rule}
${impact ? `*Impact:* ${impact}\n` : ""}

*Failure Summary:*
${failureSummary}

${html ? `*HTML Element:*\n${html}` : ""}

${target && target.length > 0 ? `*Target Selector:*\n${target.join(", ")}` : ""}

---
*Generated:* ${new Date().toISOString()}
*Scan ID:* ${scanId}
*Page:* ${page?.page_url || `Page ${page?.page_index}`}`;
    setServiceNowTicketDetails({
      summary,
      project_key: "BBTA",
      issue_type: "Bug",
      priority:
        impact === "critical"
          ? "Highest"
          : impact === "serious"
          ? "High"
          : "Medium",
      labels,
      description,
    });
    setCurrentServiceNowViolationDetail({ detail, result, page, detailIndex });
    setServiceNowDialogOpen(true);
  };

  // Get violation_id from detail or generate for simple/string details (for ticket creation)
  const getViolationIdForTicket = (
    detail: ViolationDetail,
    page: any,
    detailIndex: number
  ): string => {
    const d = detail as any;
    if (d?.violation_id) return d.violation_id;
    return `scan-${scanId}-page-${page?.page_index ?? 0}-idx-${detailIndex}`;
  };

  // Handle creating Jira ticket from dialog
  const handleCreateJiraTicketFromDialog = async () => {
    if (
      !jiraTicketDetails ||
      !jiraTicketConnectionId ||
      !currentViolationDetail
    ) {
      showErrorToast("Missing required information to create ticket");
      return;
    }

    // Validate required fields
    if (!jiraTicketDetails.summary.trim()) {
      showErrorToast("Summary is required");
      return;
    }
    if (!jiraTicketDetails.project_key.trim()) {
      showErrorToast("Project Key is required");
      return;
    }
    if (!jiraTicketDetails.issue_type.trim()) {
      showErrorToast("Issue Type is required");
      return;
    }
    if (!jiraTicketDetails.priority.trim()) {
      showErrorToast("Priority is required");
      return;
    }
    if (!jiraTicketDetails.description.trim()) {
      showErrorToast("Description is required");
      return;
    }
    if (!jiraDueDate.trim()) {
      showErrorToast("Due Date is required");
      return;
    }

    setIsCreatingJiraTicket(true);
    const toastId = showLoadingToast("Creating Jira ticket...");

    try {
      // Get wcag_id from result
      const wcagId = currentViolationDetail.result?.wcag_id || "";

      const violationId = getViolationIdForTicket(
        currentViolationDetail.detail,
        currentViolationDetail.page,
        currentViolationDetail.detailIndex
      );
      const requestPayload: CreateWCAGWebsiteJiraTicketRequest = {
        scan_id: scanId!,
        wcag_id: wcagId,
        violation_id: violationId,
        account_id: selectedJiraUser?.account_id,
        connection_id: jiraTicketConnectionId,
        ticket_details: {
          project_key: jiraTicketDetails.project_key,
          description: jiraTicketDetails.description,
          issue_type: jiraTicketDetails.issue_type,
          labels: jiraTicketDetails.labels,
          priority: jiraTicketDetails.priority,
          summary: jiraTicketDetails.summary,
          due_date: jiraDueDate,
        },
      };

      const response = await createWCAGWebsiteJiraTicket(requestPayload);

      dismissToast(toastId);

      if (response.success) {
        const ticketKey = response.ticket_key || response.ticket_id || "";
        showSuccessToast("Jira ticket created successfully!", {
          description: ticketKey
            ? `Ticket ${ticketKey} is ready. Click "View Ticket" below to open it in Jira.`
            : response.message || "Ticket created",
          descriptionClassName: "text-gray-900 dark:text-gray-100 font-medium",
          action: response.ticket_url
            ? {
                label: "View Ticket",
                onClick: () => {
                  window.open(
                    response.ticket_url!,
                    "_blank",
                    "noopener,noreferrer"
                  );
                },
              }
            : undefined,
        });

        // Refetch scan results to get updated jira_ticket_details
        if (projectId && scanId) {
          await refetchScanResults();
        }

        setJiraTicketDialogOpen(false);
        setJiraTicketDetails(null);
        setJiraDueDate("");
        setSelectedJiraUser(null);
        setUserSearchQuery("");
        setIsUserDropdownOpen(false);
        setCurrentViolationDetail(null);
      } else {
        showJiraErrorToast(response, "Failed to create Jira ticket");
      }
    } catch (error: any) {
      dismissToast(toastId);
      showJiraErrorToast(
        error.response?.data,
        error.message || "Failed to create Jira ticket"
      );
      console.error("Error creating Jira ticket:", error);
    } finally {
      setIsCreatingJiraTicket(false);
    }
  };

  const handleBack = () => {
    navigate("/reports");
  };

  const [isDownloadingReport, setIsDownloadingReport] = useState(false);

  const handleDownloadReport = async () => {
    if (!scanId) return;
    setIsDownloadingReport(true);
    const toastId = showLoadingToast("Preparing report download...");
    try {
      const blob = await exportScanReport(scanId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `scan-report-${scanId}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      dismissToast(toastId);
      showSuccessToast("Report downloaded successfully.");
    } catch (e: unknown) {
      dismissToast(toastId);
      showErrorToast(
        e instanceof Error ? e.message : "Failed to download report."
      );
    } finally {
      setIsDownloadingReport(false);
    }
  };

  const handleExportCSV = () => {
    // TODO: Implement CSV export
    console.log("Export CSV");
  };

  const handleExportPDF = () => {
    // TODO: Implement PDF export
    console.log("Export PDF");
  };

  const handlePrint = () => {
    window.print();
  };

  const toggleRowExpansion = (rowId: string) => {
    setExpandedRows((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(rowId)) {
        newSet.delete(rowId);
      } else {
        newSet.add(rowId);
      }
      return newSet;
    });
  };

  const getTestResultBadge = (result: string) => {
    switch (result.toLowerCase()) {
      case "pass":
        return "default";
      case "fail":
        return "destructive";
      default:
        return "secondary";
    }
  };

  const getTestResultIcon = (result: string) => {
    switch (result.toLowerCase()) {
      case "pass":
        return <CheckCircle2 className='h-4 w-4 text-green-600' />;
      case "fail":
        return <XCircle className='h-4 w-4 text-red-600' />;
      default:
        return <AlertCircle className='h-4 w-4 text-yellow-600' />;
    }
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 4) return "text-green-600";
    if (rating >= 3) return "text-yellow-600";
    return "text-red-600";
  };

  // Copy code to clipboard
  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showSuccessToast(`Copied ${label} to clipboard`);
    } catch (error) {
      showErrorToast("Failed to copy to clipboard");
    }
  };

  // Generate fix for a violation
  const handleGenerateFix = async (
    result: any,
    page: any,
    detail: ViolationDetail,
    detailIndex: number
  ) => {
    if (!scanId) return;

    // Extract violation_id from the detail (Full, Simple with violation_id, or any object with violation_id)
    const violationId = getViolationId(detail);

    if (!violationId) {
      showErrorToast("Violation ID not found", {
        description: "Unable to generate fix without violation ID",
      });
      return;
    }

    // Create a unique key for this violation
    const violationKey = `${result.id}-${page.page_index}-${detailIndex}`;

    setGeneratingFixes((prev) => new Set(prev).add(violationKey));
    const toastId = showLoadingToast("Generating fix...", {
      description: "AI is analyzing the violation and creating a fix",
    });

    try {
      const response = await generateWebsiteFix({
        scan_id: scanId,
        wcag_id: result.wcag_id,
        violation_id: violationId,
      });

      dismissToast(toastId);

      if (response.success && response.fix) {
        setGeneratedFixes((prev) => new Map(prev).set(violationKey, response));
        showSuccessToast("Fix generated successfully", {
          description: "AI-generated code fix is ready",
        });
      } else {
        throw new Error(
          response.error || response.message || "Failed to generate fix"
        );
      }
    } catch (error: any) {
      dismissToast(toastId);
      const errorMessage =
        error.response?.data?.error ||
        error.response?.data?.message ||
        error.message ||
        "Failed to generate fix";
      showErrorToast(errorMessage);
    } finally {
      setGeneratingFixes((prev) => {
        const newSet = new Set(prev);
        newSet.delete(violationKey);
        return newSet;
      });
    }
  };

  // Calculate summary statistics
  const totalTests = scanResults?.length || 0;
  const passedTests =
    scanResults?.filter((r) => r.test_result === "Pass").length || 0;
  const failedTests =
    scanResults?.filter((r) => r.test_result === "Fail").length || 0;
  const totalViolations =
    scanResults?.reduce((sum, r) => sum + r.violations, 0) || 0;
  const averageRating = scanResults?.length
    ? (
        scanResults.reduce((sum, r) => sum + r.rating, 0) / scanResults.length
      ).toFixed(1)
    : "0";

  if (isLoading) {
    return (
      <div className='flex items-center justify-center min-h-screen'>
        <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-brand-blue'></div>
      </div>
    );
  }

  if (!scan) {
    return (
      <div className='flex flex-col items-center justify-center min-h-screen gap-4'>
        <p className='text-gray-600 dark:text-gray-400'>Scan not found</p>
        <Button onClick={handleBack}>Back to Reports</Button>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-gray-50 dark:bg-gray-950'>
      {/* Header */}
      <div className='bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6'>
          {/* Back Button */}
          <Button
            variant='ghost'
            onClick={handleBack}
            className='mb-6 text-brand-teal hover:text-brand-blue -ml-2'
          >
            <ArrowLeft className='h-4 w-4 mr-2' />
            Back to Reports
          </Button>

          {/* Title and Actions */}
          <div className='flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4'>
            <div>
              <h1 className='text-3xl font-bold text-gray-900 dark:text-white mb-2'>
                Accessibility Report
              </h1>
              <p className='text-gray-600 dark:text-gray-400'>
                Detailed WCAG compliance analysis
              </p>
            </div>

            <div className='flex flex-wrap gap-3'>
              <Button
                variant='outline'
                onClick={handleDownloadReport}
                disabled={isDownloadingReport}
                className='border-brand-teal text-brand-teal hover:bg-brand-teal hover:text-white'
              >
                {isDownloadingReport ? (
                  <Loader2 className='h-4 w-4 mr-2 animate-spin' />
                ) : (
                  <Download className='h-4 w-4 mr-2' />
                )}
                {isDownloadingReport ? "Downloading..." : "Download report"}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
        {/* Scan Info Card */}
        <Card className='p-6 mb-6 bg-white dark:bg-gray-900 border-l-4 border-l-brand-teal'>
          <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
            {/* Target URL */}
            <div className='flex items-start gap-3'>
              <div className='p-2 bg-brand-teal/10 rounded-lg'>
                <Globe className='h-5 w-5 text-brand-teal' />
              </div>
              <div className='flex-1 min-w-0'>
                <p className='text-sm text-gray-600 dark:text-gray-400 mb-1'>
                  Target URL
                </p>
                <a
                  href={scan.target_url}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='text-brand-teal hover:text-brand-blue hover:underline break-all'
                >
                  {scan.target_url}
                </a>
              </div>
            </div>

            {/* Scan Started */}
            <div className='flex items-start gap-3'>
              <div className='p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg'>
                <Clock className='h-5 w-5 text-blue-600 dark:text-blue-400' />
              </div>
              <div>
                <p className='text-sm text-gray-600 dark:text-gray-400 mb-1'>
                  Scan Started
                </p>
                <p className='text-gray-900 dark:text-white'>
                  {new Date(scan.created_at).toLocaleString("en-US", {
                    year: "numeric",
                    month: "2-digit",
                    day: "2-digit",
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                    timeZoneName: "short",
                  })}
                </p>
              </div>
            </div>

            {/* Scan Completed */}
            <div className='flex items-start gap-3'>
              <div className='p-2 bg-green-100 dark:bg-green-900/30 rounded-lg'>
                <CheckCircle className='h-5 w-5 text-green-600 dark:text-green-400' />
              </div>
              <div>
                <p className='text-sm text-gray-600 dark:text-gray-400 mb-1'>
                  Scan Completed
                </p>
                <p className='text-gray-900 dark:text-white'>
                  {scan.completed_at
                    ? new Date(scan.completed_at).toLocaleString("en-US", {
                        year: "numeric",
                        month: "2-digit",
                        day: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                        timeZoneName: "short",
                      })
                    : "In Progress"}
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* Historical Trend Analysis - Hidden for now */}
        {/* <Card className="p-6 mb-6 bg-white dark:bg-gray-900">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <FileText className="h-5 w-5 text-brand-blue" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Historical Trend Analysis
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Progress tracking across the last 5 scans
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              className="border-brand-teal text-brand-teal hover:bg-brand-teal hover:text-white"
            >
              <Download className="h-4 w-4 mr-2" />
              Download Trends
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-4 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20 border-blue-200">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-600 dark:text-gray-400">Score Trend</p>
                <svg
                  className="w-8 h-8 text-green-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                  />
                </svg>
              </div>
              <p className="text-3xl font-bold text-green-600">+9%</p>
            </Card>

            <Card className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 border-green-200">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-600 dark:text-gray-400">Violations Trend</p>
                <svg
                  className="w-8 h-8 text-green-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6"
                  />
                </svg>
              </div>
              <p className="text-3xl font-bold text-green-600">-30</p>
            </Card>

            <Card className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 border-purple-200">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Improvement Rate
                </p>
                <CheckCircle className="w-8 h-8 text-purple-500" />
              </div>
              <p className="text-xl font-bold text-purple-600">✓ Improving</p>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            <div>
              <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
                <FileText className="w-4 h-4 text-brand-blue" />
                Compliance Score Trend
              </h3>
              <div className="h-64 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
                <p className="text-gray-500">Chart placeholder</p>
              </div>
            </div>
            <div>
              <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
                <FileText className="w-4 h-4 text-orange-500" />
                Violations Trend
              </h3>
              <div className="h-64 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
                <p className="text-gray-500">Chart placeholder</p>
              </div>
            </div>
          </div>
        </Card> */}

        {/* Summary Statistics */}
        {scanResults && scanResults.length > 0 && (
          <Card className='p-6 mb-6 bg-white dark:bg-gray-900'>
            <h2 className='text-xl font-semibold text-gray-900 dark:text-white mb-6'>
              Test Summary
            </h2>
            <div className='grid grid-cols-1 md:grid-cols-5 gap-4'>
              <div className='p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg'>
                <p className='text-sm text-gray-600 dark:text-gray-400 mb-1'>
                  Total Tests
                </p>
                <p className='text-3xl font-bold text-blue-600'>{totalTests}</p>
              </div>
              <div className='p-4 bg-green-50 dark:bg-green-950/20 rounded-lg'>
                <p className='text-sm text-gray-600 dark:text-gray-400 mb-1'>
                  Passed
                </p>
                <p className='text-3xl font-bold text-green-600'>
                  {passedTests}
                </p>
              </div>
              <div className='p-4 bg-red-50 dark:bg-red-950/20 rounded-lg'>
                <p className='text-sm text-gray-600 dark:text-gray-400 mb-1'>
                  Failed
                </p>
                <p className='text-3xl font-bold text-red-600'>{failedTests}</p>
              </div>
              <div className='p-4 bg-orange-50 dark:bg-orange-950/20 rounded-lg'>
                <p className='text-sm text-gray-600 dark:text-gray-400 mb-1'>
                  Total Violations
                </p>
                <p className='text-3xl font-bold text-orange-600'>
                  {totalViolations}
                </p>
              </div>
              <div className='p-4 bg-purple-50 dark:bg-purple-950/20 rounded-lg'>
                <p className='text-sm text-gray-600 dark:text-gray-400 mb-1'>
                  Avg Rating
                </p>
                <p
                  className={`text-3xl font-bold ${getRatingColor(
                    parseFloat(averageRating)
                  )}`}
                >
                  {averageRating}/5
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* WCAG Test Results Table */}
        {scanResults && scanResults.length > 0 ? (
          <Card className='bg-white dark:bg-gray-900'>
            <div className='p-6 border-b border-gray-200 dark:border-gray-800'>
              <h2 className='text-xl font-semibold text-gray-900 dark:text-white'>
                WCAG Compliance Test Results
              </h2>
              <p className='text-sm text-gray-600 dark:text-gray-400 mt-1'>
                Detailed breakdown of all accessibility tests performed
              </p>
            </div>
            <div className='overflow-x-auto max-w-full'>
              <Table className='table-fixed'>
                <TableHeader>
                  <TableRow className='border-b border-gray-200 dark:border-gray-800'>
                    <TableHead className='w-12'></TableHead>
                    <TableHead>WCAG ID</TableHead>
                    <TableHead>Result</TableHead>
                    <TableHead>Violations</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Pages Affected</TableHead>
                    <TableHead>Remediation</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {scanResults.map((result) => (
                    <>
                      <TableRow
                        key={result.id}
                        className='border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900 cursor-pointer'
                        onClick={() => toggleRowExpansion(result.id)}
                      >
                        <TableCell>
                          <Button
                            variant='ghost'
                            size='sm'
                            className='h-8 w-8 p-0'
                          >
                            {expandedRows.has(result.id) ? (
                              <ChevronUp className='h-4 w-4' />
                            ) : (
                              <ChevronDown className='h-4 w-4' />
                            )}
                          </Button>
                        </TableCell>
                        <TableCell>
                          <Badge variant='outline' className='font-mono'>
                            {result.wcag_id}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className='flex items-center gap-2'>
                            {getTestResultIcon(result.test_result)}
                            <Badge
                              variant={getTestResultBadge(result.test_result)}
                            >
                              {result.test_result}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span
                            className={`font-semibold ${
                              result.violations === 0
                                ? "text-green-600"
                                : result.violations < 10
                                ? "text-yellow-600"
                                : "text-red-600"
                            }`}
                          >
                            {result.violations}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className='flex items-center gap-2'>
                            <span
                              className={`font-semibold ${getRatingColor(
                                result.rating
                              )}`}
                            >
                              {result.rating}/5
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className='text-gray-600 dark:text-gray-400'>
                            {result.details.pages_with_violations} /{" "}
                            {result.details.total_pages}
                          </span>
                        </TableCell>
                        <TableCell className='max-w-md'>
                          <p className='text-sm text-gray-600 dark:text-gray-400 truncate'>
                            {result.remediation_suggestion}
                          </p>
                        </TableCell>
                      </TableRow>

                      {/* Expanded Row Details */}
                      {expandedRows.has(result.id) && (
                        <TableRow className='bg-gray-50 dark:bg-gray-900/50'>
                          <TableCell
                            colSpan={7}
                            className='p-6 max-w-full overflow-hidden min-w-0 whitespace-normal'
                          >
                            <div className='space-y-4 w-full max-w-full min-w-0 overflow-hidden'>
                              {/* Remediation Suggestion - wrap long text to div width, no horizontal scroll */}
                              {result.remediation_suggestion && (
                                <div className='min-w-0 w-full'>
                                  <h4 className='text-sm font-semibold text-gray-900 dark:text-white mb-2'>
                                    Remediation Suggestion
                                  </h4>
                                  <p className='text-sm text-gray-600 dark:text-gray-400 break-words whitespace-normal'>
                                    {result.remediation_suggestion}
                                  </p>
                                </div>
                              )}

                              {/* AI Remediation if available */}
                              {result.ai_remediation_suggestion && (
                                <div className='min-w-0 w-full'>
                                  <h4 className='text-sm font-semibold text-gray-900 dark:text-white mb-2'>
                                    AI-Powered Remediation
                                  </h4>
                                  <p className='text-sm text-gray-600 dark:text-gray-400 break-words whitespace-normal'>
                                    {result.ai_remediation_suggestion}
                                  </p>
                                </div>
                              )}

                              {/* Page Details - collapsible per page to reduce scrolling */}
                              {result.details.page_details &&
                                result.details.page_details.length > 0 && (
                                  <div>
                                    <h4 className='text-sm font-semibold text-gray-900 dark:text-white mb-2'>
                                      Violation Details
                                    </h4>
                                    <p className='text-xs text-muted-foreground mb-3'>
                                      Expand a page to view violation details.
                                    </p>
                                    <div className='space-y-2'>
                                      {result.details.page_details.map(
                                        (page, pageIndex) => {
                                          const pageKey = `${result.id}-${pageIndex}`;
                                          const isOpen =
                                            expandedViolationPages.has(pageKey);
                                          return (
                                            <Collapsible
                                              key={pageIndex}
                                              open={isOpen}
                                              onOpenChange={() =>
                                                toggleViolationPage(pageKey)
                                              }
                                            >
                                              <Card className='p-0 bg-white dark:bg-gray-800 max-w-full overflow-hidden'>
                                                <CollapsibleTrigger asChild>
                                                  <button
                                                    type='button'
                                                    className='w-full flex items-center justify-between gap-2 p-4 text-left hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors rounded-lg'
                                                  >
                                                    <div className='flex-1 min-w-0'>
                                                      <p className='text-sm font-medium text-gray-900 dark:text-white mb-0.5'>
                                                        Page {page.page_index}
                                                      </p>
                                                      <a
                                                        href={page.page_url}
                                                        target='_blank'
                                                        rel='noopener noreferrer'
                                                        onClick={(e) =>
                                                          e.stopPropagation()
                                                        }
                                                        className='text-xs text-brand-teal hover:underline break-all block truncate max-w-full'
                                                      >
                                                        {page.page_url}
                                                      </a>
                                                    </div>
                                                    <div className='flex items-center gap-2 flex-shrink-0'>
                                                      <Badge variant='destructive'>
                                                        {page.violations}{" "}
                                                        violation
                                                        {page.violations !== 1
                                                          ? "s"
                                                          : ""}
                                                      </Badge>
                                                      <ChevronDown
                                                        className={`h-4 w-4 text-gray-500 transition-transform ${isOpen ? "rotate-180" : ""}`}
                                                      />
                                                    </div>
                                                  </button>
                                                </CollapsibleTrigger>
                                                <CollapsibleContent>
                                                  <div className='space-y-3 px-4 pb-4 pt-0 w-full max-w-full border-t border-gray-200 dark:border-gray-700'>
                                              {page.details.map(
                                                (detail, detailIndex) => {
                                                  const violationKey = `${result.id}-${page.page_index}-${detailIndex}`;
                                                  const isGenerating =
                                                    generatingFixes.has(
                                                      violationKey
                                                    );
                                                  const generatedFix =
                                                    generatedFixes.get(
                                                      violationKey
                                                    );

                                                  // Check if ai_fix is already present in the detail
                                                  const hasPreGeneratedFix =
                                                    isFullViolationDetail(
                                                      detail
                                                    ) && detail.ai_fix;
                                                  // Check if violation_id is present (required for generating fix; works for HTML and non-HTML issues)
                                                  const hasViolationId =
                                                    !!getViolationId(detail);

                                                  return (
                                                    <div
                                                      key={detailIndex}
                                                      className='p-3 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 w-full max-w-full overflow-hidden'
                                                    >
                                                      <div className='flex items-start justify-between gap-3 mb-2 w-full'>
                                                        <div className='flex-1 min-w-0 max-w-full overflow-hidden'>
                                                          {isFullViolationDetail(
                                                            detail
                                                          ) ? (
                                                            <div className='space-y-4'>
                                                              {/* Impact Badge and Rule */}
                                                              <div className='flex items-center gap-3'>
                                                                {detail.impact && (
                                                                  <Badge
                                                                    variant={
                                                                      detail.impact ===
                                                                        "critical" ||
                                                                      detail.impact ===
                                                                        "serious"
                                                                        ? "destructive"
                                                                        : detail.impact ===
                                                                          "moderate"
                                                                        ? "default"
                                                                        : "secondary"
                                                                    }
                                                                    className='text-xs'
                                                                  >
                                                                    {
                                                                      detail.impact
                                                                    }
                                                                  </Badge>
                                                                )}
                                                                {detail.rule && (
                                                                  <span className='text-xs text-gray-600 dark:text-gray-400 font-mono'>
                                                                    {
                                                                      detail.rule
                                                                    }
                                                                  </span>
                                                                )}
                                                              </div>

                                                              {/* Failure Summary */}
                                                              {detail.failureSummary && (
                                                                <div>
                                                                  <h5 className='text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2'>
                                                                    Failure
                                                                    Summary
                                                                  </h5>
                                                                  <div className='bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900 rounded-lg p-3 min-w-0 overflow-hidden'>
                                                                    <p className='text-sm text-gray-900 dark:text-white leading-relaxed whitespace-pre-wrap break-all'>
                                                                      {
                                                                        detail.failureSummary
                                                                      }
                                                                    </p>
                                                                  </div>
                                                                </div>
                                                              )}

                                                              {/* HTML Element */}
                                                              {detail.html && (
                                                                <div>
                                                                  <div className='flex items-center gap-2 mb-2'>
                                                                    <FileText className='w-4 h-4 text-gray-600 dark:text-gray-400' />
                                                                    <h5 className='text-sm font-semibold text-gray-700 dark:text-gray-300'>
                                                                      HTML
                                                                      Element
                                                                    </h5>
                                                                  </div>
                                                                  <div className='bg-gray-900 dark:bg-gray-950 rounded-lg p-3 overflow-hidden'>
                                                                    <code className='text-xs text-gray-100 break-all whitespace-pre-wrap'>
                                                                      {
                                                                        detail.html
                                                                      }
                                                                    </code>
                                                                  </div>
                                                                </div>
                                                              )}

                                                              {/* Target Selector */}
                                                              {detail.target &&
                                                                detail.target
                                                                  .length >
                                                                  0 && (
                                                                  <div>
                                                                    <h5 className='text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2'>
                                                                      Target
                                                                      Selector
                                                                    </h5>
                                                                    <div className='bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3'>
                                                                      <code className='text-sm text-gray-900 dark:text-white font-mono break-all'>
                                                                        {
                                                                          detail
                                                                            .target[0]
                                                                        }
                                                                      </code>
                                                                    </div>
                                                                  </div>
                                                                )}
                                                            </div>
                                                          ) : isSimpleViolationDetail(
                                                              detail
                                                            ) ? (
                                                            <div className='space-y-4'>
                                                              {/* Failure Summary */}
                                                              {detail.failureSummary && (
                                                                <div>
                                                                  <h5 className='text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2'>
                                                                    Failure
                                                                    Summary
                                                                  </h5>
                                                                  <div className='bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900 rounded-lg p-3 min-w-0 overflow-hidden'>
                                                                    <p className='text-sm text-gray-900 dark:text-white leading-relaxed break-all'>
                                                                      {
                                                                        detail.failureSummary
                                                                      }
                                                                    </p>
                                                                  </div>
                                                                </div>
                                                              )}

                                                              {/* HTML Element */}
                                                              {detail.html && (
                                                                <div>
                                                                  <div className='flex items-center gap-2 mb-2'>
                                                                    <FileText className='w-4 h-4 text-gray-600 dark:text-gray-400' />
                                                                    <h5 className='text-sm font-semibold text-gray-700 dark:text-gray-300'>
                                                                      HTML
                                                                      Element
                                                                    </h5>
                                                                  </div>
                                                                  <div className='bg-gray-900 dark:bg-gray-950 rounded-lg p-3 overflow-hidden'>
                                                                    <code className='text-xs text-gray-100 break-all whitespace-pre-wrap'>
                                                                      {
                                                                        detail.html
                                                                      }
                                                                    </code>
                                                                  </div>
                                                                </div>
                                                              )}
                                                            </div>
                                                          ) : isStringDetail(
                                                              detail
                                                            ) ? (
                                                            <div>
                                                              <h5 className='text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2'>
                                                                Failure Summary
                                                              </h5>
                                                              <div className='bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900 rounded-lg p-3 min-w-0 overflow-hidden'>
                                                                <p className='text-sm text-gray-900 dark:text-white leading-relaxed break-all'>
                                                                  {detail}
                                                                </p>
                                                              </div>
                                                            </div>
                                                          ) : (
                                                            <p className='text-sm text-gray-500 dark:text-gray-400'>
                                                              Unknown detail
                                                              format
                                                            </p>
                                                          )}
                                                        </div>

                                                        {/* Generate Fix Button - Only show if no pre-generated fix AND violation_id is present; disabled when AI Remediation not connected */}
                                                        {!hasPreGeneratedFix &&
                                                          hasViolationId && (() => {
                                                            const fixDisabled =
                                                              isGenerating ||
                                                              !!generatedFix ||
                                                              !isAIRemediationEnabled;
                                                            const button = (
                                                              <Button
                                                                size='sm'
                                                                variant='outline'
                                                                onClick={(e) => {
                                                                  e.stopPropagation();
                                                                  if (fixDisabled) return;
                                                                  handleGenerateFix(
                                                                    result,
                                                                    page,
                                                                    detail,
                                                                    detailIndex
                                                                  );
                                                                }}
                                                                disabled={fixDisabled}
                                                                className='flex-shrink-0'
                                                              >
                                                                {isGenerating ? (
                                                                  <>
                                                                    <Loader2 className='h-4 w-4 mr-2 animate-spin' />
                                                                    Generating...
                                                                  </>
                                                                ) : generatedFix ? (
                                                                  <>
                                                                    <CheckCircle2 className='h-4 w-4 mr-2 text-green-600' />
                                                                    Fix Generated
                                                                  </>
                                                                ) : (
                                                                  <>
                                                                    <Sparkles className='h-4 w-4 mr-2' />
                                                                    Generate Fix
                                                                  </>
                                                                )}
                                                              </Button>
                                                            );
                                                            return !isAIRemediationEnabled ? (
                                                              <Tooltip>
                                                                <TooltipTrigger asChild>
                                                                  <span className='inline-flex'>{button}</span>
                                                                </TooltipTrigger>
                                                                <TooltipContent side='top' className='max-w-[260px]'>
                                                                  Enable AI Remediation Learning connector to generate fixes.
                                                                </TooltipContent>
                                                              </Tooltip>
                                                            ) : (
                                                              button
                                                            );
                                                          })()}

                                                        {/* Ticket dropdown: Jira + ServiceNow – show for all violations (full, simple, string) */}
                                                        {(isFullViolationDetail(
                                                          detail
                                                        ) ||
                                                          isSimpleViolationDetail(
                                                            detail
                                                          ) ||
                                                          isStringDetail(
                                                            detail
                                                          )) && (
                                                          <DropdownMenu>
                                                            <DropdownMenuTrigger
                                                              asChild
                                                            >
                                                              <Button
                                                                size='sm'
                                                                variant='outline'
                                                                onClick={(e) =>
                                                                  e.stopPropagation()
                                                                }
                                                                className='flex-shrink-0 text-xs h-8 gap-1 cursor-pointer'
                                                              >
                                                                <Ticket className='w-3 h-3' />
                                                                Ticket
                                                                <ChevronDown className='w-3 h-3' />
                                                              </Button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent align='end'>
                                                              {(detail as any)
                                                                ?.jira_ticket ? (
                                                                <DropdownMenuItem
                                                                  onClick={(
                                                                    e
                                                                  ) => {
                                                                    e.stopPropagation();
                                                                    const url =
                                                                      (
                                                                        detail as any
                                                                      )
                                                                        ?.jira_ticket ||
                                                                      "";
                                                                    if (
                                                                      url &&
                                                                      (url.startsWith(
                                                                        "http://"
                                                                      ) ||
                                                                        url.startsWith(
                                                                          "https://"
                                                                        ))
                                                                    ) {
                                                                      window.open(
                                                                        url,
                                                                        "_blank",
                                                                        "noopener,noreferrer"
                                                                      );
                                                                    } else {
                                                                      showErrorToast(
                                                                        "Jira ticket URL is not available"
                                                                      );
                                                                    }
                                                                  }}
                                                                >
                                                                  <ExternalLink className='w-3 h-3 mr-2' />
                                                                  View Jira
                                                                  Ticket
                                                                </DropdownMenuItem>
                                                              ) : (
                                                                maybeWrapDisabled(
                                                                  !jiraTicketConnectionId ||
                                                                    isJiraTokenExpired,
                                                                  !jiraTicketConnectionId
                                                                    ? "Create Jira tickets connector is not connected. Connect it in Connectors to create tickets."
                                                                    : "Jira token expired. Reconnect in Connectors.",
                                                                  <DropdownMenuItem
                                                                    onClick={(
                                                                      e
                                                                    ) => {
                                                                      e.stopPropagation();
                                                                      openJiraTicketDialog(
                                                                        detail,
                                                                        result,
                                                                        page,
                                                                        detailIndex
                                                                      );
                                                                    }}
                                                                    disabled={
                                                                      !jiraTicketConnectionId ||
                                                                      isJiraTokenExpired
                                                                    }
                                                                  >
                                                                    <Ticket className='w-3 h-3 mr-2' />
                                                                    Create Jira
                                                                    Ticket
                                                                  </DropdownMenuItem>
                                                                )
                                                              )}
                                                              {getServiceNowIncidentUrlFromDetail(
                                                                detail
                                                              ) ? (
                                                                <DropdownMenuItem
                                                                  onClick={(
                                                                    e
                                                                  ) => {
                                                                    e.stopPropagation();
                                                                    const url =
                                                                      getServiceNowIncidentUrlFromDetail(
                                                                        detail
                                                                      ) || "";
                                                                    if (
                                                                      url &&
                                                                      (url.startsWith(
                                                                        "http://"
                                                                      ) ||
                                                                        url.startsWith(
                                                                          "https://"
                                                                        ))
                                                                    ) {
                                                                      window.open(
                                                                        url,
                                                                        "_blank",
                                                                        "noopener,noreferrer"
                                                                      );
                                                                    } else {
                                                                      showErrorToast(
                                                                        "ServiceNow incident URL is not available"
                                                                      );
                                                                    }
                                                                  }}
                                                                >
                                                                  <ExternalLink className='w-3 h-3 mr-2' />
                                                                  View
                                                                  ServiceNow
                                                                  Incident
                                                                </DropdownMenuItem>
                                                              ) : (
                                                                maybeWrapDisabled(
                                                                  !serviceNowConnectionId,
                                                                  "ServiceNow connector is not connected. Connect it in Connectors to create ServiceNow incidents.",
                                                                  <DropdownMenuItem
                                                                    onClick={(
                                                                      e
                                                                    ) => {
                                                                      e.stopPropagation();
                                                                      openServiceNowTicketDialog(
                                                                        detail,
                                                                        result,
                                                                        page,
                                                                        detailIndex
                                                                      );
                                                                    }}
                                                                    disabled={
                                                                      !serviceNowConnectionId
                                                                    }
                                                                  >
                                                                    <Headphones className='w-3 h-3 mr-2' />
                                                                    Create
                                                                    ServiceNow
                                                                    Incident
                                                                  </DropdownMenuItem>
                                                                )
                                                              )}
                                                            </DropdownMenuContent>
                                                          </DropdownMenu>
                                                        )}

                                                        {/* Show badge if pre-generated fix exists */}
                                                        {hasPreGeneratedFix && (
                                                          <div className='flex items-center gap-2 px-3 py-1 bg-green-50 dark:bg-green-950/20 rounded-full border border-green-200 dark:border-green-800 flex-shrink-0'>
                                                            <CheckCircle2 className='h-4 w-4 text-green-600 dark:text-green-400' />
                                                            <span className='text-xs font-medium text-green-700 dark:text-green-300'>
                                                              AI Fix Available
                                                            </span>
                                                          </div>
                                                        )}
                                                      </div>

                                                      {/* Pre-Generated Fix Display */}
                                                      {hasPreGeneratedFix &&
                                                        isFullViolationDetail(
                                                          detail
                                                        ) &&
                                                        detail.ai_fix && (
                                                          <div className='mt-3 pt-3 border-t-2 border-green-200 dark:border-green-800'>
                                                            <div className='flex items-center gap-2 mb-3'>
                                                              <Sparkles className='w-4 h-4 text-green-600 dark:text-green-400' />
                                                              <p className='text-xs font-semibold text-green-900 dark:text-green-100'>
                                                                AI-Generated Fix
                                                              </p>
                                                            </div>

                                                            {/* Explanation */}
                                                            {detail.ai_fix
                                                              .explanation && (
                                                              <div className='mb-3 p-2 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded'>
                                                                <p className='text-xs font-medium text-green-900 dark:text-green-100 mb-1'>
                                                                  Explanation
                                                                </p>
                                                                <p className='text-xs text-green-800 dark:text-green-200'>
                                                                  {
                                                                    detail
                                                                      .ai_fix
                                                                      .explanation
                                                                  }
                                                                </p>
                                                              </div>
                                                            )}

                                                            {/* Before/After Code - only show if at least one has content */}
                                                            {(typeof detail.ai_fix.before === "string" && detail.ai_fix.before.trim() !== "") ||
                                                             (typeof detail.ai_fix.after === "string" && detail.ai_fix.after.trim() !== "") ? (
                                                            <div className='grid grid-cols-1 md:grid-cols-2 gap-2 mb-3 w-full max-w-full'>
                                                              {detail.ai_fix.before != null && String(detail.ai_fix.before).trim() !== "" && (
                                                              <div className='min-w-0 max-w-full'>
                                                                <div className='flex items-center justify-between mb-1'>
                                                                  <p className='text-xs font-medium text-muted-foreground'>
                                                                    Before
                                                                  </p>
                                                                  <Button
                                                                    variant='ghost'
                                                                    size='sm'
                                                                    onClick={() =>
                                                                      copyToClipboard(
                                                                        detail.ai_fix!
                                                                          .before,
                                                                        "original code"
                                                                      )
                                                                    }
                                                                    className='h-5 px-2 text-xs flex-shrink-0'
                                                                  >
                                                                    <Copy className='w-3 h-3' />
                                                                  </Button>
                                                                </div>
                                                                <div className='bg-gray-900 dark:bg-gray-950 text-gray-100 rounded p-2 break-words max-w-full overflow-hidden'>
                                                                  <code className='text-xs whitespace-pre-wrap break-words word-break break-all'>
                                                                    {
                                                                      detail
                                                                        .ai_fix
                                                                        .before
                                                                    }
                                                                  </code>
                                                                </div>
                                                              </div>
                                                              )}
                                                              {detail.ai_fix.after != null && String(detail.ai_fix.after).trim() !== "" && (
                                                              <div className='min-w-0 max-w-full'>
                                                                <div className='flex items-center justify-between mb-1'>
                                                                  <p className='text-xs font-medium text-muted-foreground'>
                                                                    After
                                                                  </p>
                                                                  <Button
                                                                    variant='ghost'
                                                                    size='sm'
                                                                    onClick={() =>
                                                                      copyToClipboard(
                                                                        detail.ai_fix!
                                                                          .after,
                                                                        "fixed code"
                                                                      )
                                                                    }
                                                                    className='h-5 px-2 text-xs flex-shrink-0'
                                                                  >
                                                                    <Copy className='w-3 h-3' />
                                                                  </Button>
                                                                </div>
                                                                <div className='bg-green-900 dark:bg-green-950 text-green-100 rounded p-2 break-words border-2 border-green-500 max-w-full overflow-hidden'>
                                                                  <code className='text-xs whitespace-pre-wrap break-words word-break break-all'>
                                                                    {
                                                                      detail
                                                                        .ai_fix
                                                                        .after
                                                                    }
                                                                  </code>
                                                                </div>
                                                              </div>
                                                              )}
                                                            </div>
                                                            ) : null}

                                                            {/* Changes */}
                                                            {detail.ai_fix
                                                              .changes &&
                                                              detail.ai_fix
                                                                .changes
                                                                .length > 0 && (
                                                                <div className='mb-3'>
                                                                  <p className='text-xs font-medium text-muted-foreground mb-1'>
                                                                    Changes Made
                                                                  </p>
                                                                  <ul className='list-disc list-inside space-y-0.5 bg-gray-50 dark:bg-gray-900/50 rounded p-2'>
                                                                    {detail.ai_fix.changes.map(
                                                                      (
                                                                        change: string,
                                                                        idx: number
                                                                      ) => (
                                                                        <li
                                                                          key={
                                                                            idx
                                                                          }
                                                                          className='text-xs'
                                                                        >
                                                                          {
                                                                            change
                                                                          }
                                                                        </li>
                                                                      )
                                                                    )}
                                                                  </ul>
                                                                </div>
                                                              )}

                                                            {/* Additional Info */}
                                                            <div className='grid grid-cols-1 md:grid-cols-2 gap-2 text-xs pt-2 border-t border-gray-200 dark:border-gray-700 w-full max-w-full'>
                                                              {detail.ai_fix
                                                                .rule && (
                                                                <div className='min-w-0 break-words'>
                                                                  <span className='font-medium text-muted-foreground'>
                                                                    Rule:{" "}
                                                                  </span>
                                                                  <span className='font-mono break-all'>
                                                                    {
                                                                      detail
                                                                        .ai_fix
                                                                        .rule
                                                                    }
                                                                  </span>
                                                                </div>
                                                              )}
                                                              {detail.ai_fix
                                                                .wcag_compliance && (
                                                                <div className='min-w-0 break-words'>
                                                                  <span className='font-medium text-muted-foreground'>
                                                                    WCAG:{" "}
                                                                  </span>
                                                                  <span className='break-all'>
                                                                    {
                                                                      detail
                                                                        .ai_fix
                                                                        .wcag_compliance
                                                                    }
                                                                  </span>
                                                                </div>
                                                              )}
                                                              {detail.ai_fix
                                                                .impact && (
                                                                <div className='min-w-0'>
                                                                  <span className='font-medium text-muted-foreground'>
                                                                    Impact:{" "}
                                                                  </span>
                                                                  <Badge
                                                                    variant={
                                                                      detail
                                                                        .ai_fix
                                                                        .impact ===
                                                                      "serious"
                                                                        ? "destructive"
                                                                        : detail
                                                                            .ai_fix
                                                                            .impact ===
                                                                          "moderate"
                                                                        ? "default"
                                                                        : "secondary"
                                                                    }
                                                                    className='text-xs'
                                                                  >
                                                                    {
                                                                      detail
                                                                        .ai_fix
                                                                        .impact
                                                                    }
                                                                  </Badge>
                                                                </div>
                                                              )}
                                                              {detail.ai_fix
                                                                .target && (
                                                                <div className='min-w-0 break-words md:col-span-2'>
                                                                  <span className='font-medium text-muted-foreground'>
                                                                    Target:{" "}
                                                                  </span>
                                                                  <code className='text-xs font-mono break-all'>
                                                                    {
                                                                      detail
                                                                        .ai_fix
                                                                        .target
                                                                    }
                                                                  </code>
                                                                </div>
                                                              )}
                                                            </div>
                                                          </div>
                                                        )}

                                                      {/* Generated Fix Display (from API call) */}
                                                      {!hasPreGeneratedFix &&
                                                        generatedFix?.fix && (
                                                          <div className='mt-3 pt-3 border-t-2 border-green-200 dark:border-green-800'>
                                                            <div className='flex items-center gap-2 mb-3'>
                                                              <Sparkles className='w-4 h-4 text-green-600 dark:text-green-400' />
                                                              <p className='text-xs font-semibold text-green-900 dark:text-green-100'>
                                                                AI-Generated Fix
                                                              </p>
                                                            </div>

                                                            {/* Explanation */}
                                                            {generatedFix.fix
                                                              .explanation && (
                                                              <div className='mb-3 p-2 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded'>
                                                                <p className='text-xs font-medium text-green-900 dark:text-green-100 mb-1'>
                                                                  Explanation
                                                                </p>
                                                                <p className='text-xs text-green-800 dark:text-green-200'>
                                                                  {
                                                                    generatedFix
                                                                      .fix
                                                                      .explanation
                                                                  }
                                                                </p>
                                                              </div>
                                                            )}

                                                            {/* Guidance (e.g. for guidance_only / non-HTML fixes) */}
                                                            {generatedFix.fix.guidance && (
                                                              <div className='mb-3 p-2 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded'>
                                                                <p className='text-xs font-medium text-green-900 dark:text-green-100 mb-1'>
                                                                  Guidance
                                                                </p>
                                                                <p className='text-xs text-green-800 dark:text-green-200 whitespace-pre-wrap'>
                                                                  {generatedFix.fix.guidance}
                                                                </p>
                                                              </div>
                                                            )}

                                                            {/* Checklist (remediation steps when no code diff) */}
                                                            {generatedFix.fix.checklist &&
                                                              generatedFix.fix.checklist.length > 0 && (
                                                                <div className='mb-3'>
                                                                  <p className='text-xs font-medium text-muted-foreground mb-1'>
                                                                    Remediation checklist
                                                                  </p>
                                                                  <ul className='list-disc list-inside space-y-1 bg-gray-50 dark:bg-gray-900/50 rounded p-2'>
                                                                    {generatedFix.fix.checklist.map(
                                                                      (
                                                                        item: string,
                                                                        idx: number
                                                                      ) => (
                                                                        <li
                                                                          key={idx}
                                                                          className='text-xs text-gray-700 dark:text-gray-300'
                                                                        >
                                                                          {item}
                                                                        </li>
                                                                      )
                                                                    )}
                                                                  </ul>
                                                                </div>
                                                              )}

                                                            {/* Before/After Code - only show if at least one has content */}
                                                            {(generatedFix.fix.before != null && String(generatedFix.fix.before).trim() !== "") ||
                                                             (generatedFix.fix.after != null && String(generatedFix.fix.after).trim() !== "") ? (
                                                            <div className='grid grid-cols-1 md:grid-cols-2 gap-2 mb-3 w-full max-w-full'>
                                                              {generatedFix.fix.before != null && String(generatedFix.fix.before).trim() !== "" && (
                                                              <div className='min-w-0 max-w-full'>
                                                                <div className='flex items-center justify-between mb-1'>
                                                                  <p className='text-xs font-medium text-muted-foreground'>
                                                                    Before
                                                                  </p>
                                                                  <Button
                                                                    variant='ghost'
                                                                    size='sm'
                                                                    onClick={() =>
                                                                      copyToClipboard(
                                                                        generatedFix.fix!
                                                                          .before,
                                                                        "original code"
                                                                      )
                                                                    }
                                                                    className='h-5 px-2 text-xs flex-shrink-0'
                                                                  >
                                                                    <Copy className='w-3 h-3' />
                                                                  </Button>
                                                                </div>
                                                                <div className='bg-gray-900 dark:bg-gray-950 text-gray-100 rounded p-2 break-words max-w-full overflow-hidden'>
                                                                  <code className='text-xs whitespace-pre-wrap break-words word-break break-all'>
                                                                    {
                                                                      generatedFix
                                                                        .fix
                                                                        .before
                                                                    }
                                                                  </code>
                                                                </div>
                                                              </div>
                                                              )}
                                                              {generatedFix.fix.after != null && String(generatedFix.fix.after).trim() !== "" && (
                                                              <div className='min-w-0 max-w-full'>
                                                                <div className='flex items-center justify-between mb-1'>
                                                                  <p className='text-xs font-medium text-muted-foreground'>
                                                                    After
                                                                  </p>
                                                                  <Button
                                                                    variant='ghost'
                                                                    size='sm'
                                                                    onClick={() =>
                                                                      copyToClipboard(
                                                                        generatedFix.fix!
                                                                          .after,
                                                                        "fixed code"
                                                                      )
                                                                    }
                                                                    className='h-5 px-2 text-xs flex-shrink-0'
                                                                  >
                                                                    <Copy className='w-3 h-3' />
                                                                  </Button>
                                                                </div>
                                                                <div className='bg-green-900 dark:bg-green-950 text-green-100 rounded p-2 break-words border-2 border-green-500 max-w-full overflow-hidden'>
                                                                  <code className='text-xs whitespace-pre-wrap break-words word-break break-all'>
                                                                    {
                                                                      generatedFix
                                                                        .fix
                                                                        .after
                                                                    }
                                                                  </code>
                                                                </div>
                                                              </div>
                                                              )}
                                                            </div>
                                                            ) : null}

                                                            {/* Changes */}
                                                            {generatedFix.fix
                                                              .changes &&
                                                              generatedFix.fix
                                                                .changes
                                                                .length > 0 && (
                                                                <div className='mb-3'>
                                                                  <p className='text-xs font-medium text-muted-foreground mb-1'>
                                                                    Changes Made
                                                                  </p>
                                                                  <ul className='list-disc list-inside space-y-0.5 bg-gray-50 dark:bg-gray-900/50 rounded p-2'>
                                                                    {generatedFix.fix.changes.map(
                                                                      (
                                                                        change: string,
                                                                        idx: number
                                                                      ) => (
                                                                        <li
                                                                          key={
                                                                            idx
                                                                          }
                                                                          className='text-xs'
                                                                        >
                                                                          {
                                                                            change
                                                                          }
                                                                        </li>
                                                                      )
                                                                    )}
                                                                  </ul>
                                                                </div>
                                                              )}

                                                            {/* Additional Info */}
                                                            <div className='grid grid-cols-1 md:grid-cols-2 gap-2 text-xs pt-2 border-t border-gray-200 dark:border-gray-700 w-full max-w-full'>
                                                              {generatedFix.fix
                                                                .rule && (
                                                                <div className='min-w-0 break-words'>
                                                                  <span className='font-medium text-muted-foreground'>
                                                                    Rule:{" "}
                                                                  </span>
                                                                  <span className='font-mono break-all'>
                                                                    {
                                                                      generatedFix
                                                                        .fix
                                                                        .rule
                                                                    }
                                                                  </span>
                                                                </div>
                                                              )}
                                                              {generatedFix.fix
                                                                .wcag_compliance && (
                                                                <div className='min-w-0 break-words'>
                                                                  <span className='font-medium text-muted-foreground'>
                                                                    WCAG:{" "}
                                                                  </span>
                                                                  <span className='break-all'>
                                                                    {
                                                                      generatedFix
                                                                        .fix
                                                                        .wcag_compliance
                                                                    }
                                                                  </span>
                                                                </div>
                                                              )}
                                                              {generatedFix.fix
                                                                .impact && (
                                                                <div className='min-w-0'>
                                                                  <span className='font-medium text-muted-foreground'>
                                                                    Impact:{" "}
                                                                  </span>
                                                                  <Badge
                                                                    variant={
                                                                      generatedFix
                                                                        .fix
                                                                        .impact ===
                                                                      "serious"
                                                                        ? "destructive"
                                                                        : generatedFix
                                                                            .fix
                                                                            .impact ===
                                                                          "moderate"
                                                                        ? "default"
                                                                        : "secondary"
                                                                    }
                                                                    className='text-xs'
                                                                  >
                                                                    {
                                                                      generatedFix
                                                                        .fix
                                                                        .impact
                                                                    }
                                                                  </Badge>
                                                                </div>
                                                              )}
                                                              {generatedFix.fix
                                                                .target && (
                                                                <div className='min-w-0 break-words md:col-span-2'>
                                                                  <span className='font-medium text-muted-foreground'>
                                                                    Target:{" "}
                                                                  </span>
                                                                  <code className='text-xs font-mono break-all'>
                                                                    {
                                                                      generatedFix
                                                                        .fix
                                                                        .target
                                                                    }
                                                                  </code>
                                                                </div>
                                                              )}
                                                            </div>
                                                          </div>
                                                        )}
                                                    </div>
                                                  );
                                                }
                                              )}
                                            </div>
                                                </CollapsibleContent>
                                              </Card>
                                            </Collapsible>
                                          );
                                        }
                                      )}
                                    </div>
                                  </div>
                                )}

                              {/* No violations message */}
                              {result.violations === 0 && (
                                <div className='p-4 bg-green-50 dark:bg-green-950/20 rounded-lg'>
                                  <div className='flex items-center gap-2 text-green-700 dark:text-green-400'>
                                    <CheckCircle2 className='h-5 w-5' />
                                    <p className='text-sm font-medium'>
                                      No violations found for this WCAG
                                      criterion
                                    </p>
                                  </div>
                                </div>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        ) : (
          <Card className='p-12 bg-white dark:bg-gray-900'>
            <div className='flex flex-col items-center gap-4 text-center text-gray-500 dark:text-gray-400'>
              <FileText className='h-12 w-12 text-gray-300 dark:text-gray-600' />
              <p>No scan results available</p>
            </div>
          </Card>
        )}
      </div>

      {/* Jira Ticket Dialog */}
      <Dialog
        open={jiraTicketDialogOpen}
        onOpenChange={setJiraTicketDialogOpen}
      >
        <DialogContent className='max-w-3xl max-h-[90vh] overflow-y-auto overflow-x-hidden'>
          <DialogHeader>
            <DialogTitle className='flex items-center gap-2 text-xl'>
              <Ticket className='w-5 h-5 text-blue-600' />
              Create Jira Ticket
            </DialogTitle>
            <DialogDescription>
              Review and edit the ticket details before creating the Jira ticket
            </DialogDescription>
          </DialogHeader>

          {isJiraTokenExpired && (
            <Alert variant='destructive' className='mt-4'>
              <AlertCircle className='h-4 w-4' />
              <AlertTitle>Jira token expired</AlertTitle>
              <AlertDescription>
                You have to connect Jira again as your token has expired.
              </AlertDescription>
            </Alert>
          )}

          {jiraTicketDetails && (
            <div className='space-y-4 mt-4 min-w-0 overflow-hidden'>
              {/* Summary */}
              <div className='space-y-2'>
                <Label htmlFor='jira-summary'>
                  Summary <span className='text-red-500'>*</span>
                </Label>
                <Input
                  id='jira-summary'
                  value={jiraTicketDetails.summary}
                  onChange={(e) =>
                    setJiraTicketDetails({
                      ...jiraTicketDetails,
                      summary: e.target.value,
                    })
                  }
                  placeholder='Enter ticket summary'
                />
              </div>

              {/* Project Key and Issue Type */}
              <div className='grid grid-cols-2 gap-4'>
                <div className='space-y-2'>
                  <Label htmlFor='jira-project-key'>
                    Project Key <span className='text-red-500'>*</span>
                  </Label>
                  <Input
                    id='jira-project-key'
                    value={jiraTicketDetails.project_key}
                    onChange={(e) =>
                      setJiraTicketDetails({
                        ...jiraTicketDetails,
                        project_key: e.target.value,
                      })
                    }
                    placeholder='e.g., BBTA'
                  />
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='jira-issue-type'>
                    Issue Type <span className='text-red-500'>*</span>
                  </Label>
                  <Select
                    value={jiraTicketDetails.issue_type}
                    onValueChange={(value) =>
                      setJiraTicketDetails({
                        ...jiraTicketDetails,
                        issue_type: value,
                      })
                    }
                  >
                    <SelectTrigger id='jira-issue-type'>
                      <SelectValue placeholder='Select issue type' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='Bug'>Bug</SelectItem>
                      <SelectItem value='Task'>Task</SelectItem>
                      <SelectItem value='Story'>Story</SelectItem>
                      <SelectItem value='Epic'>Epic</SelectItem>
                      <SelectItem value='Improvement'>Improvement</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Priority */}
              <div className='space-y-2'>
                <Label htmlFor='jira-priority'>
                  Priority <span className='text-red-500'>*</span>
                </Label>
                <Select
                  value={jiraTicketDetails.priority}
                  onValueChange={(value) =>
                    setJiraTicketDetails({
                      ...jiraTicketDetails,
                      priority: value,
                    })
                  }
                >
                  <SelectTrigger id='jira-priority'>
                    <SelectValue placeholder='Select priority' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='Lowest'>Lowest</SelectItem>
                    <SelectItem value='Low'>Low</SelectItem>
                    <SelectItem value='Medium'>Medium</SelectItem>
                    <SelectItem value='High'>High</SelectItem>
                    <SelectItem value='Highest'>Highest</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Assignee (User Select) */}
              <div className='space-y-2'>
                <Label htmlFor='jira-assignee'>Assignee</Label>
                <div className='relative'>
                  <div
                    className='flex items-center gap-2 w-full rounded-md border border-input bg-input-background px-3 py-2 text-sm cursor-pointer hover:bg-accent'
                    onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                  >
                    {selectedJiraUser ? (
                      <div className='flex items-center gap-2 flex-1'>
                        {selectedJiraUser.avatarUrls?.["16x16"] && (
                          <img
                            src={selectedJiraUser.avatarUrls["16x16"]}
                            alt={selectedJiraUser.user_name}
                            className='w-4 h-4 rounded-full'
                          />
                        )}
                        <span className='flex-1 text-left'>
                          {selectedJiraUser.user_name}
                        </span>
                        {selectedJiraUser.emailAddress && (
                          <span className='text-xs text-muted-foreground'>
                            {selectedJiraUser.emailAddress}
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className='text-muted-foreground flex-1 text-left'>
                        Select a user
                      </span>
                    )}
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${
                        isUserDropdownOpen ? "rotate-180" : ""
                      }`}
                    />
                  </div>

                  {isUserDropdownOpen && (
                    <div className='absolute z-50 w-full mt-1 bg-popover border rounded-md shadow-lg max-h-60 overflow-hidden flex flex-col'>
                      {/* Search Input */}
                      <div className='p-2 border-b'>
                        <div className='relative flex items-center'>
                          <Search className='absolute left-3 w-4 h-4 text-muted-foreground pointer-events-none' />
                          <Input
                            placeholder='Search users...'
                            value={userSearchQuery}
                            onChange={(e) => setUserSearchQuery(e.target.value)}
                            className='pl-9'
                            onClick={(e) => e.stopPropagation()}
                          />
                        </div>
                      </div>

                      {/* Users List */}
                      <div className='overflow-y-auto max-h-48'>
                        {isLoadingJiraUsers ? (
                          <div className='p-4 text-center text-sm text-muted-foreground'>
                            <Loader2 className='w-4 h-4 animate-spin mx-auto mb-2' />
                            Loading users...
                          </div>
                        ) : filteredUsers.length === 0 ? (
                          <div className='p-4 text-center text-sm text-muted-foreground'>
                            {userSearchQuery
                              ? "No users found"
                              : "No users available"}
                          </div>
                        ) : (
                          filteredUsers.map((user) => (
                            <div
                              key={user.account_id}
                              className='flex items-center gap-2 px-3 py-2 hover:bg-accent cursor-pointer'
                              onClick={() => {
                                setSelectedJiraUser(user);
                                setIsUserDropdownOpen(false);
                                setUserSearchQuery("");
                              }}
                            >
                              {user.avatarUrls?.["16x16"] && (
                                <img
                                  src={user.avatarUrls["16x16"]}
                                  alt={user.user_name}
                                  className='w-6 h-6 rounded-full'
                                />
                              )}
                              {!user.avatarUrls?.["16x16"] && (
                                <div className='w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center'>
                                  <UserIcon className='w-4 h-4 text-gray-500' />
                                </div>
                              )}
                              <div className='flex-1 min-w-0'>
                                <p className='text-sm font-medium truncate'>
                                  {user.user_name}
                                </p>
                                {user.emailAddress && (
                                  <p className='text-xs text-muted-foreground truncate'>
                                    {user.emailAddress}
                                  </p>
                                )}
                              </div>
                              {selectedJiraUser?.account_id ===
                                user.account_id && (
                                <Check className='w-4 h-4 text-brand-blue' />
                              )}
                            </div>
                          ))
                        )}
                      </div>

                      {/* Clear Selection */}
                      {selectedJiraUser && (
                        <div className='border-t p-2'>
                          <Button
                            variant='ghost'
                            size='sm'
                            className='w-full'
                            onClick={() => {
                              setSelectedJiraUser(null);
                              setIsUserDropdownOpen(false);
                              setUserSearchQuery("");
                            }}
                          >
                            Clear Selection
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                {!jiraTicketConnectionId && (
                  <p className='text-xs text-muted-foreground'>
                    Connect Jira Ticket connector to select users
                  </p>
                )}
              </div>

              {/* Labels */}
              <div className='space-y-2'>
                <Label htmlFor='jira-labels'>Labels</Label>
                <Input
                  id='jira-labels'
                  value={jiraTicketDetails.labels.join(", ")}
                  onChange={(e) =>
                    setJiraTicketDetails({
                      ...jiraTicketDetails,
                      labels: e.target.value
                        .split(",")
                        .map((label) => label.trim())
                        .filter((label) => label.length > 0),
                    })
                  }
                  placeholder='Enter labels separated by commas'
                />
                <p className='text-xs text-muted-foreground'>
                  Separate multiple labels with commas
                </p>
              </div>

              {/* Due Date */}
              <div className='space-y-2'>
                <Label
                  htmlFor='jira-due-date'
                  className='flex items-center gap-2'
                >
                  <Calendar className='w-4 h-4' />
                  Due Date <span className='text-red-500'>*</span>
                </Label>
                <Input
                  id='jira-due-date'
                  type='date'
                  value={jiraDueDate}
                  onChange={(e) => setJiraDueDate(e.target.value)}
                  required
                />
              </div>

              {/* Description */}
              <div className='space-y-2'>
                <Label htmlFor='jira-description'>
                  Description <span className='text-red-500'>*</span>
                </Label>
                <Textarea
                  id='jira-description'
                  value={jiraTicketDetails.description}
                  onChange={(e) =>
                    setJiraTicketDetails({
                      ...jiraTicketDetails,
                      description: e.target.value,
                    })
                  }
                  placeholder='Enter ticket description'
                  className='min-h-32'
                />
              </div>

              {/* Action Buttons */}
              <div className='flex justify-end gap-2 pt-4 border-t'>
                <Button
                  variant='outline'
                  onClick={() => {
                    setJiraTicketDialogOpen(false);
                    setJiraTicketDetails(null);
                    setJiraDueDate("");
                    setSelectedJiraUser(null);
                    setUserSearchQuery("");
                    setIsUserDropdownOpen(false);
                    setCurrentViolationDetail(null);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateJiraTicketFromDialog}
                  disabled={isCreatingJiraTicket || isJiraTokenExpired}
                  className='bg-blue-600 hover:bg-blue-700 text-white'
                >
                  {isCreatingJiraTicket ? (
                    <>
                      <Loader2 className='w-4 h-4 mr-2 animate-spin' />
                      Creating...
                    </>
                  ) : (
                    "Create Ticket"
                  )}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ServiceNow Incident Dialog */}
      <Dialog
        open={serviceNowDialogOpen}
        onOpenChange={(open) => {
          if (!open) {
            setServiceNowTicketDetails(null);
            setCurrentServiceNowViolationDetail(null);
          }
          setServiceNowDialogOpen(open);
        }}
      >
        <DialogContent className='max-w-3xl max-h-[90vh] overflow-y-auto'>
          <DialogHeader>
            <DialogTitle className='flex items-center gap-2 text-xl'>
              <Headphones className='w-5 h-5 text-orange-600' />
              Create ServiceNow Incident
            </DialogTitle>
            <DialogDescription>
              Review and edit the incident details before creating.
            </DialogDescription>
          </DialogHeader>
          {serviceNowTicketDetails && (
            <div className='space-y-4 mt-4'>
              <div className='space-y-2'>
                <Label>Summary *</Label>
                <Input
                  value={serviceNowTicketDetails.summary}
                  onChange={(e) =>
                    setServiceNowTicketDetails({
                      ...serviceNowTicketDetails,
                      summary: e.target.value,
                    })
                  }
                  placeholder='Enter incident summary'
                />
              </div>
              <div className='grid grid-cols-2 gap-4'>
                <div className='space-y-2'>
                  <Label>Project Key *</Label>
                  <Input
                    value={serviceNowTicketDetails.project_key}
                    onChange={(e) =>
                      setServiceNowTicketDetails({
                        ...serviceNowTicketDetails,
                        project_key: e.target.value,
                      })
                    }
                    placeholder='e.g., BBTA'
                  />
                </div>
                <div className='space-y-2'>
                  <Label>Issue Type *</Label>
                  <Select
                    value={serviceNowTicketDetails.issue_type}
                    onValueChange={(value) =>
                      setServiceNowTicketDetails({
                        ...serviceNowTicketDetails,
                        issue_type: value,
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder='Select issue type' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='Bug'>Bug</SelectItem>
                      <SelectItem value='Task'>Task</SelectItem>
                      <SelectItem value='Story'>Story</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className='space-y-2'>
                <Label>Priority *</Label>
                <Select
                  value={serviceNowTicketDetails.priority}
                  onValueChange={(value) =>
                    setServiceNowTicketDetails({
                      ...serviceNowTicketDetails,
                      priority: value,
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder='Select priority' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='Highest'>Highest</SelectItem>
                    <SelectItem value='High'>High</SelectItem>
                    <SelectItem value='Medium'>Medium</SelectItem>
                    <SelectItem value='Low'>Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className='space-y-2'>
                <Label>Labels</Label>
                <Input
                  value={serviceNowTicketDetails.labels.join(", ")}
                  onChange={(e) =>
                    setServiceNowTicketDetails({
                      ...serviceNowTicketDetails,
                      labels: e.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder='comma-separated labels'
                />
              </div>
              <div className='space-y-2'>
                <Label>Description *</Label>
                <Textarea
                  value={serviceNowTicketDetails.description}
                  onChange={(e) =>
                    setServiceNowTicketDetails({
                      ...serviceNowTicketDetails,
                      description: e.target.value,
                    })
                  }
                  placeholder='Incident description'
                  className='min-h-32'
                />
              </div>
              <div className='flex justify-end gap-2 pt-4 border-t'>
                <Button
                  variant='outline'
                  onClick={() => {
                    setServiceNowDialogOpen(false);
                    setServiceNowTicketDetails(null);
                    setCurrentServiceNowViolationDetail(null);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={async () => {
                    if (
                      !serviceNowTicketDetails ||
                      !serviceNowConnectionId ||
                      !currentServiceNowViolationDetail
                    ) {
                      showErrorToast(
                        "Missing required information to create incident"
                      );
                      return;
                    }
                    const violationId = getViolationIdForTicket(
                      currentServiceNowViolationDetail.detail,
                      currentServiceNowViolationDetail.page,
                      currentServiceNowViolationDetail.detailIndex
                    );
                    if (!serviceNowTicketDetails.summary.trim()) {
                      showErrorToast("Summary is required");
                      return;
                    }
                    if (!serviceNowTicketDetails.project_key.trim()) {
                      showErrorToast("Project Key is required");
                      return;
                    }
                    if (!serviceNowTicketDetails.issue_type.trim()) {
                      showErrorToast("Issue Type is required");
                      return;
                    }
                    if (!serviceNowTicketDetails.priority.trim()) {
                      showErrorToast("Priority is required");
                      return;
                    }
                    if (!serviceNowTicketDetails.description.trim()) {
                      showErrorToast("Description is required");
                      return;
                    }
                    setIsCreatingServiceNowIncident(true);
                    const toastId = showLoadingToast(
                      "Creating ServiceNow incident..."
                    );
                    try {
                      const response =
                        await createServiceNowIncidentMutation.mutateAsync({
                          connection_id: serviceNowConnectionId,
                          ticket_details: serviceNowTicketDetails,
                          framework_name: "WCAG",
                          scan_type: "wcag",
                          violation_id: violationId,
                        });
                      dismissToast(toastId);
                      if (response.success) {
                        const incidentUrl =
                          response.incident_url ??
                          (response as any).incident_url;
                        showSuccessToast(
                          "ServiceNow incident created successfully!",
                          {
                            description:
                              response.incident_number ??
                              response.incident_id ??
                              response.message ??
                              "Incident created",
                            action: incidentUrl
                              ? {
                                  label: "Open in ServiceNow",
                                  onClick: () => {
                                    window.open(
                                      incidentUrl,
                                      "_blank",
                                      "noopener,noreferrer"
                                    );
                                  },
                                }
                              : undefined,
                          }
                        );
                        if (projectId && scanId) {
                          await refetchScanResults();
                        }
                        setServiceNowDialogOpen(false);
                        setServiceNowTicketDetails(null);
                        setCurrentServiceNowViolationDetail(null);
                      } else {
                        showErrorToast(
                          response.message ??
                            "Failed to create ServiceNow incident"
                        );
                      }
                    } catch (error: any) {
                      dismissToast(toastId);
                      showErrorToast(
                        error?.response?.data?.message ??
                          error?.message ??
                          "Failed to create ServiceNow incident"
                      );
                    } finally {
                      setIsCreatingServiceNowIncident(false);
                    }
                  }}
                  disabled={
                    createServiceNowIncidentMutation.isPending ||
                    isCreatingServiceNowIncident
                  }
                  className='bg-orange-600 hover:bg-orange-700 text-white'
                >
                  {createServiceNowIncidentMutation.isPending ||
                  isCreatingServiceNowIncident ? (
                    <>
                      <Loader2 className='w-4 h-4 mr-2 animate-spin' />
                      Creating...
                    </>
                  ) : (
                    "Create Incident"
                  )}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
