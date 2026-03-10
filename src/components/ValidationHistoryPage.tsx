import { useState, useEffect, useCallback } from "react";
import { useLocation } from "react-router-dom";
import {
  History,
  RefreshCw,
  CheckCircle2,
  XCircle,
  FileText,
  Eye,
  Loader2,
  AlertTriangle,
  AlertCircle,
  HelpCircle,
  Trash2,
  Ticket,
  Search,
  ChevronDown,
  Calendar,
  Check,
  ExternalLink,
  Headphones,
} from "lucide-react";
import { motion } from "motion/react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { TableSkeleton } from "./ui/table-skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  deleteValidationHistory,
  ValidationHistoryEntry,
  type ValidationHistoryComplianceType,
} from "../lib/api/healthcare";
import {
  getPeopleSoftValidationHistory,
  getPeopleSoftValidationHistoryDetails,
  type PeopleSoftValidationHistoryComplianceType,
} from "../lib/api/sox";
import {
  showErrorToast,
  showSuccessToast,
  showLoadingToast,
  dismissToast,
  showJiraErrorToast,
  getUserFriendlyErrorMessage,
} from "../lib/toast-notifications";
import {
  useConnectorData,
  extractConnectionIds,
  extractCreatedByUserIds,
} from "../hooks/useConnectorData";
import { DeleteConfirmationModal } from "./ui/DeleteConfirmationModal";
import { CONTROL_ID_TO_NAME_MAPPING } from "../constants/hipaa-controls";
import { getSoxControlLabel } from "../constants/sox-controls";
import {
  useJiraUsers,
  useCreateJiraTicket,
  validateJiraToken,
  type JiraUser,
  type JiraTicketDetailsRequest,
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
import { useAppSelector, useAppDispatch } from "../store/hooks";
import {
  setJiraConnectionExpired,
  clearJiraConnectionExpired,
} from "../store/slices/jiraUsersSlice";
import { useUser } from "../lib/user-context";
import {
  getPagePermissions,
  primaryRoleDisplayToUserRole,
} from "../lib/role-permissions";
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

/** Normalize ServiceNow incident details: API uses servicenow_incident_*, we set incident_* after create */
function getServiceNowIncidentUrl(details: any): string | undefined {
  if (!details) return undefined;
  return details.servicenow_incident_url ?? details.incident_url;
}

/** HIPAA/SOX use healthcare API; DCAA uses PeopleSoft DCAA connector and sox API */
type ValidationHistoryComplianceTypeExtended =
  | ValidationHistoryComplianceType
  | "DCAA";

interface ValidationHistoryPageProps {
  initialRunId?: string | null;
  onDialogClosed?: () => void;
  /** When provided, use this connector ID for history API (e.g. PeopleSoft for finance, DCAA for workforce). Otherwise uses AWS HIPAA or peoplesoft-dcaa. */
  connectorId?: string | null;
  /** Message shown when connector is not configured. Default: AWS HIPAA message. */
  connectorNotConfiguredMessage?: string;
  /** Compliance type: HIPAA (healthcare), SOX (finance), or DCAA (workforce). Default: HIPAA. */
  complianceType?: ValidationHistoryComplianceTypeExtended;
}

export function ValidationHistoryPage({
  initialRunId,
  onDialogClosed,
  connectorId: connectorIdProp,
  connectorNotConfiguredMessage = "AWS HIPAA connector is not configured. Please configure it first.",
  complianceType = "HIPAA",
}: ValidationHistoryPageProps = {}) {
  const location = useLocation();
  const { primaryRole } = useUser();
  const roleKey = primaryRoleDisplayToUserRole(primaryRole ?? null) ?? "teamMember";
  const pagePerms = getPagePermissions(location.pathname, roleKey);

  const { data: connectorData } = useConnectorData();
  const connectionIds = connectorData
    ? extractConnectionIds(connectorData)
    : {};
  const createdByUserIds = connectorData ? extractCreatedByUserIds(connectorData) : {};
  const dispatch = useAppDispatch();
  const { userInfo } = useAppSelector((state) => state.user);
  const companyMembership = userInfo?.company_memberships?.[0];
  const organizationId =
    companyMembership?.id ?? companyMembership?.company_id ?? "";
  const currentUserId = userInfo?.id ?? "";
  // For org-level connectors, compliance APIs need created_by_user.user_id from get connected connectors response
  const userId =
    complianceType === "DCAA"
      ? createdByUserIds["peoplesoft-dcaa"] ?? currentUserId
      : complianceType === "SOX"
        ? createdByUserIds["peoplesoft-oracle"] ?? currentUserId
        : complianceType === "HIPAA"
          ? createdByUserIds["aws-hipaa"] ?? currentUserId
          : currentUserId;
  const jiraTicketConnectionId = connectionIds["jira-automation"];
  const serviceNowConnectionId = connectionIds["servicenow"];
  const expiredJiraConnectionIds = useAppSelector(
    (state) => state.jiraUsers.expiredConnectionIds
  );
  const isJiraTokenExpired =
    !!jiraTicketConnectionId &&
    expiredJiraConnectionIds.includes(jiraTicketConnectionId);
  const { data: jiraUsersResponse, isLoading: isLoadingJiraUsers } =
    useJiraUsers(jiraTicketConnectionId);
  const createJiraTicketMutation = useCreateJiraTicket();
  const createServiceNowIncidentMutation = useCreateServiceNowIncident();
  const jiraUsers = jiraUsersResponse?.users ?? [];
  const [userSearchQuery, setUserSearchQuery] = useState("");
  const filteredJiraUsers = userSearchQuery.trim()
    ? jiraUsers.filter(
        (u: JiraUser) =>
          u.user_name?.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
          u.emailAddress?.toLowerCase().includes(userSearchQuery.toLowerCase())
      )
    : jiraUsers;

  const [history, setHistory] = useState<ValidationHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [selectedRunId, setSelectedRunId] = useState<string | null>(null);
  const [runDetails, setRunDetails] = useState<any>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deletingRunId, setDeletingRunId] = useState<string | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [runIdToDelete, setRunIdToDelete] = useState<string | null>(null);

  const [jiraDialogOpen, setJiraDialogOpen] = useState(false);
  const [jiraTicketDetails, setJiraTicketDetails] =
    useState<JiraTicketDetailsRequest | null>(null);
  const [jiraDueDate, setJiraDueDate] = useState("");
  const [selectedJiraUser, setSelectedJiraUser] = useState<JiraUser | null>(
    null
  );
  const [isJiraUserDropdownOpen, setIsJiraUserDropdownOpen] = useState(false);
  const [jiraViolationResultId, setJiraViolationResultId] = useState<
    number | null
  >(null);

  const [serviceNowDialogOpen, setServiceNowDialogOpen] = useState(false);
  const [serviceNowTicketDetails, setServiceNowTicketDetails] =
    useState<ServiceNowTicketDetails | null>(null);
  const [serviceNowViolationResultId, setServiceNowViolationResultId] =
    useState<number | null>(null);
  const [serviceNowViolationId, setServiceNowViolationId] = useState<
    string | null
  >(null);

  const fetchHistory = async () => {
    if (!organizationId || !userId) {
      showErrorToast(
        connectorNotConfiguredMessage ||
          (organizationId
            ? "User not found. Please sign in again."
            : "Organization not found. Please try again.")
      );
      setLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      setRefreshing(true);
      const response = await getPeopleSoftValidationHistory(
        organizationId,
        userId,
        complianceType as PeopleSoftValidationHistoryComplianceType
      );
      if (response.success) {
        setHistory((response.history ?? []) as ValidationHistoryEntry[]);
        setTotalCount(response.total_count ?? 0);
      } else {
        showErrorToast("Failed to load validation history");
      }
    } catch (error: any) {
      console.error("Error fetching validation history:", error);
      showErrorToast(
        getUserFriendlyErrorMessage(error) ||
          "Failed to load validation history"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (organizationId && userId) {
      fetchHistory();
    } else {
      setLoading(false);
    }
  }, [organizationId, userId, complianceType]);

  // Handle dialog close to clear initialRunId
  const handleDialogOpenChange = (open: boolean) => {
    setDialogOpen(open);
    if (!open && onDialogClosed) {
      onDialogClosed();
    }
  };

  const formatTimestamp = (timestamp: string) => {
    try {
      const date = new Date(timestamp);
      return date.toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return timestamp;
    }
  };

  const formatPassRate = (rate: number) => {
    return `${rate.toFixed(1)}%`;
  };

  const handleViewDetails = useCallback(
    async (runId: string) => {
      setSelectedRunId(runId);
      setDialogOpen(true);
      setLoadingDetails(true);
      setRunDetails(null);

      try {
        const details = await getPeopleSoftValidationHistoryDetails(
          organizationId,
          userId,
          runId,
          complianceType as PeopleSoftValidationHistoryComplianceType
        );
        setRunDetails(details);
      } catch (error: any) {
        console.error("Error fetching validation details:", error);
        showErrorToast(
          getUserFriendlyErrorMessage(error) ||
            "Failed to load validation details"
        );
      } finally {
        setLoadingDetails(false);
      }
    },
    [organizationId, userId, complianceType]
  );

  // Auto-open dialog when initialRunId is provided
  useEffect(() => {
    if (
      initialRunId &&
      !dialogOpen &&
      !loading &&
      !refreshing &&
      selectedRunId !== initialRunId
    ) {
      // Check if the runId exists in the history, or if history is empty (might be the latest)
      const runExists =
        history.length === 0 ||
        history.some((entry) => entry.run_id === initialRunId);

      if (runExists || history.length === 0) {
        // Open the dialog - if history is empty, it might be the latest run that hasn't been fetched yet
        // The API call will handle if the runId doesn't exist
        handleViewDetails(initialRunId);
      }
    }
  }, [
    initialRunId,
    history,
    loading,
    refreshing,
    dialogOpen,
    selectedRunId,
    handleViewDetails,
  ]);

  const handleDeleteClick = (runId: string) => {
    setRunIdToDelete(runId);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteCancel = () => {
    setDeleteConfirmOpen(false);
    setRunIdToDelete(null);
  };

  const openJiraDialog = (result: any) => {
    let details: JiraTicketDetailsRequest;
    if (result.ticket_details && typeof result.ticket_details === "object") {
      const td = result.ticket_details;
      details = {
        summary: td.summary ?? "",
        project_key: td.project_key ?? "",
        issue_type: td.issue_type ?? "Bug",
        priority: td.priority ?? "High",
        labels: Array.isArray(td.labels) ? td.labels : [],
        description: td.description ?? "",
      };
    } else {
      const parts: string[] = [];
      if (result.reasoning) parts.push(`*Reasoning:*\n${result.reasoning}`);
      if (result.evidence_summary)
        parts.push(`*Evidence Summary:*\n${result.evidence_summary}`);
      if (result.gaps?.length)
        parts.push(
          `*Gaps:*\n${result.gaps.map((g: string) => `• ${g}`).join("\n")}`
        );
      if (result.recommendations?.length)
        parts.push(
          `*Recommendations:*\n${result.recommendations
            .map((r: string) => `• ${r}`)
            .join("\n")}`
        );
      details = {
        summary: `[Validation] ${result.control_id || "Control"} - ${
          result.result || "FAIL"
        }`,
        project_key: "BBTA",
        issue_type: "Bug",
        priority: result.result === "FAIL" ? "Highest" : "High",
        labels: [
          "compliance",
          "validation",
          "result-" + (result.result || "fail").toLowerCase(),
        ],
        description: parts.join("\n\n") || "No description.",
      };
    }
    setJiraTicketDetails(details);
    setJiraDueDate("");
    setSelectedJiraUser(null);
    setUserSearchQuery("");
    setIsJiraUserDropdownOpen(false);
    setJiraViolationResultId(
      result.result_id != null ? Number(result.result_id) : null
    );
    setJiraDialogOpen(true);

    // Validate token when dialog opens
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
    }
  };

  const openServiceNowDialog = (result: any) => {
    let details: ServiceNowTicketDetails;
    if (result.ticket_details && typeof result.ticket_details === "object") {
      const td = result.ticket_details;
      details = {
        summary: td.summary ?? "",
        project_key: td.project_key ?? "",
        issue_type: td.issue_type ?? "Bug",
        priority: td.priority ?? "High",
        labels: Array.isArray(td.labels) ? td.labels : [],
        description: td.description ?? "",
      };
    } else {
      const parts: string[] = [];
      if (result.reasoning) parts.push(`*Reasoning:*\n${result.reasoning}`);
      if (result.evidence_summary)
        parts.push(`*Evidence Summary:*\n${result.evidence_summary}`);
      if (result.gaps?.length)
        parts.push(
          `*Gaps:*\n${result.gaps.map((g: string) => `• ${g}`).join("\n")}`
        );
      if (result.recommendations?.length)
        parts.push(
          `*Recommendations:*\n${result.recommendations
            .map((r: string) => `• ${r}`)
            .join("\n")}`
        );
      details = {
        summary: `[Validation] ${result.control_id || "Control"} - ${
          result.result || "FAIL"
        }`,
        project_key: "BBTA",
        issue_type: "Bug",
        priority: result.result === "FAIL" ? "Highest" : "High",
        labels: [
          "compliance",
          "validation",
          "result-" + (result.result || "fail").toLowerCase(),
        ],
        description: parts.join("\n\n") || "No description.",
      };
    }
    setServiceNowTicketDetails(details);
    setServiceNowViolationResultId(
      result.result_id != null ? Number(result.result_id) : null
    );
    setServiceNowViolationId(result.violation_id ?? null);
    setServiceNowDialogOpen(true);
  };

  const handleDeleteHistory = async () => {
    if (!runIdToDelete) return;

    setDeletingRunId(runIdToDelete);
    setDeleteConfirmOpen(false);
    const toastId = showLoadingToast("Deleting validation history...");

    try {
      await deleteValidationHistory(
        runIdToDelete,
        complianceType as ValidationHistoryComplianceType
      );
      dismissToast(toastId);
      showSuccessToast("Validation history deleted successfully");

      // Remove from local state
      setHistory((prev) => prev.filter((h) => h.run_id !== runIdToDelete));
      setTotalCount((prev) => prev - 1);

      // Close dialog if the deleted item was being viewed
      if (selectedRunId === runIdToDelete) {
        setDialogOpen(false);
        setSelectedRunId(null);
        setRunDetails(null);
      }
    } catch (error: any) {
      dismissToast(toastId);
      console.error("Error deleting validation history:", error);
      showErrorToast(
        getUserFriendlyErrorMessage(error) ||
          "Failed to delete validation history"
      );
    } finally {
      setDeletingRunId(null);
      setRunIdToDelete(null);
    }
  };

  const getPassRateColor = (rate: number) => {
    if (rate >= 0.8) return "text-green-600 dark:text-green-400";
    if (rate >= 0.5) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  if (loading) {
    return (
      <div className='space-y-6'>
        <div className='flex items-center justify-between'>
          <div>
            <h1 className='text-3xl lg:text-4xl text-brand-blue dark:text-white mb-2'>
              Validation History
            </h1>
            <p className='text-gray-600 dark:text-gray-400'>
              View all past validation runs and their results
            </p>
          </div>
        </div>
        <Card className='border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
          <div className='overflow-x-auto'>
            <TableSkeleton columns={6} rows={5} />
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className='space-y-6'>
      {/* Page Header */}
      <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
        <div>
          <h1 className='text-3xl lg:text-4xl text-brand-blue dark:text-white mb-2'>
            Validation History
          </h1>
          <p className='text-gray-600 dark:text-gray-400'>
            View all past validation runs and their results
          </p>
        </div>
        <div className='flex gap-3'>
          <Button
            variant='outline'
            onClick={fetchHistory}
            disabled={refreshing}
            className='border-brand-teal text-brand-teal hover:bg-brand-teal hover:text-white'
          >
            <RefreshCw
              className={`h-4 w-4 mr-2 ${refreshing ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'>
        <Card className='p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
          <div className='flex items-start justify-between'>
            <div>
              <p className='text-sm text-gray-600 dark:text-gray-400 mb-1'>
                Total Runs
              </p>
              <p className='text-3xl text-brand-blue dark:text-white'>
                {totalCount}
              </p>
            </div>
            <div className='p-3 rounded-lg bg-brand-teal/10 dark:bg-brand-teal/20'>
              <History className='h-5 w-5 text-brand-teal' />
            </div>
          </div>
        </Card>

        <Card className='p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
          <div className='flex items-start justify-between'>
            <div>
              <p className='text-sm text-gray-600 dark:text-gray-400 mb-1'>
                Completed
              </p>
              <p className='text-3xl text-brand-blue dark:text-white'>
                {
                  history.filter(
                    (h) => h.run_status.toUpperCase() === "COMPLETED"
                  ).length
                }
              </p>
            </div>
            <div className='p-3 rounded-lg bg-green-100 dark:bg-green-900/20'>
              <CheckCircle2 className='h-5 w-5 text-green-600 dark:text-green-400' />
            </div>
          </div>
        </Card>

        <Card className='p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
          <div className='flex items-start justify-between'>
            <div>
              <p className='text-sm text-gray-600 dark:text-gray-400 mb-1'>
                Total Controls
              </p>
              <p className='text-3xl text-brand-blue dark:text-white'>
                {history.reduce((sum, h) => sum + h.total_controls, 0)}
              </p>
            </div>
            <div className='p-3 rounded-lg bg-purple-100 dark:bg-purple-900/20'>
              <FileText className='h-5 w-5 text-purple-600 dark:text-purple-400' />
            </div>
          </div>
        </Card>
      </div>

      {/* History Table */}
      <Card className='border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
        <div className='overflow-x-auto'>
          <Table>
            <TableHeader>
              <TableRow className='border-b border-gray-200 dark:border-[oklch(0.269_0_0)]'>
                <TableHead>Timestamp</TableHead>
                <TableHead>Total Controls</TableHead>
                <TableHead>Passed</TableHead>
                <TableHead>Failed</TableHead>
                <TableHead>Pass Rate</TableHead>
                <TableHead className='text-right'>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {history.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className='text-center py-12 text-gray-600 dark:text-gray-400'
                  >
                    No validation history found
                  </TableCell>
                </TableRow>
              ) : (
                history.map((entry, index) => (
                  <motion.tr
                    key={entry.run_id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className='border-b border-gray-200 dark:border-[oklch(0.269_0_0)] hover:bg-gray-50 dark:hover:bg-[oklch(0.235_0_0)]'
                  >
                    <TableCell className='text-sm text-gray-700 dark:text-gray-300'>
                      {formatTimestamp(entry.run_timestamp)}
                    </TableCell>
                    <TableCell className='text-sm text-gray-700 dark:text-gray-300'>
                      {entry.total_controls}
                    </TableCell>
                    <TableCell className='text-sm text-green-600 dark:text-green-400'>
                      {entry.passed_controls}
                    </TableCell>
                    <TableCell className='text-sm text-red-600 dark:text-red-400'>
                      {entry.failed_controls}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`text-sm font-semibold ${getPassRateColor(
                          entry.overall_pass_rate
                        )}`}
                      >
                        {formatPassRate(entry.overall_pass_rate)}
                      </span>
                    </TableCell>
                    <TableCell className='text-right'>
                      <div className='flex items-center justify-end gap-2'>
                        <Button
                          variant='outline'
                          size='sm'
                          onClick={() => handleViewDetails(entry.run_id)}
                          className='border-brand-teal text-brand-teal hover:bg-brand-teal hover:text-white'
                        >
                          <Eye className='h-4 w-4 mr-2' />
                          View
                        </Button>
                        {pagePerms.canDelete && (
                          <Button
                            variant='outline'
                            size='sm'
                            onClick={() => handleDeleteClick(entry.run_id)}
                            disabled={deletingRunId === entry.run_id}
                            className='border-red-500 text-red-500 hover:bg-red-500 hover:text-white'
                          >
                            <Trash2 className='h-4 w-4 mr-2' />
                            Delete
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </motion.tr>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {history.length > 0 && (
          <div className='p-4 border-t border-gray-200 dark:border-[oklch(0.269_0_0)] flex items-center justify-between'>
            <p className='text-sm text-gray-600 dark:text-gray-400'>
              Showing {history.length} of {totalCount} validation runs
            </p>
          </div>
        )}
      </Card>

      {/* Validation Details Dialog */}
      <Dialog open={dialogOpen} onOpenChange={handleDialogOpenChange}>
        <DialogContent className='!max-w-[60vw] w-full max-h-[90vh] overflow-y-auto sm:!max-w-[60vw]'>
          <DialogHeader>
            <DialogTitle className='text-2xl text-brand-blue dark:text-white'>
              Validation Details
            </DialogTitle>
          </DialogHeader>

          {loadingDetails ? (
            <div className='flex items-center justify-center py-12'>
              <Loader2 className='h-8 w-8 animate-spin text-brand-teal' />
              <span className='ml-3 text-gray-600 dark:text-gray-400'>
                Loading validation details...
              </span>
            </div>
          ) : runDetails ? (
            <div className='space-y-6'>
              {/* Get results from run_data.results or results */}
              {(() => {
                const results =
                  runDetails.run_data?.results || runDetails.results || [];

                return (
                  <>
                    {/* Individual Results */}
                    {results.length > 0 ? (
                      <div className='space-y-4'>
                        {results.map((result: any, index: number) => (
                          <Card
                            key={index}
                            className='p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'
                          >
                            <div className='space-y-4'>
                              {/* Header */}
                              <div className='flex items-start justify-between gap-4'>
                                <div className='flex-1'>
                                  <h4 className='text-lg font-semibold text-brand-blue dark:text-white mb-2'>
                                    {(() => {
                                      const controlId =
                                        result.control_id || result.controlID;
                                      const controlName =
                                        result.control_name ||
                                        result.controlText ||
                                        "";
                                      // DCAA: use control_name from API (e.g. "Timekeeping compliance; certifications, attendance.")
                                      // SOX: show human-readable label from control_id
                                      // HIPAA: use HIPAA control names
                                      let label: string | undefined;
                                      if (complianceType === "DCAA") {
                                        label =
                                          controlName ||
                                          getSoxControlLabel(controlId) ||
                                          controlId;
                                      } else if (complianceType === "SOX") {
                                        label =
                                          getSoxControlLabel(controlId) ??
                                          getSoxControlLabel(controlName) ??
                                          undefined;
                                      } else {
                                        label =
                                          CONTROL_ID_TO_NAME_MAPPING[controlId];
                                      }
                                      return (
                                        label ||
                                        result.control_name ||
                                        result.controlText ||
                                        controlId ||
                                        "Control"
                                      );
                                    })()}
                                  </h4>
                                  <div className='flex items-center gap-3 mb-2'>
                                    <span className='text-sm font-mono text-gray-600 dark:text-gray-400'>
                                      {result.control_id || result.controlID}
                                    </span>
                                  </div>
                                  {result.confidence !== undefined && (
                                    <div className='flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400'>
                                      <span>
                                        Confidence: {result.confidence}%
                                      </span>
                                    </div>
                                  )}
                                </div>
                                <div className='flex items-center gap-2 flex-shrink-0'>
                                  <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                      <Button
                                        variant='outline'
                                        size='sm'
                                        className='gap-1.5 cursor-pointer text-blue-600 border-blue-200 hover:bg-blue-50 dark:text-blue-400 dark:border-blue-800 dark:hover:bg-blue-950/30'
                                      >
                                        <Ticket className='w-3.5 h-3.5' />
                                        Ticket
                                        <ChevronDown className='w-3.5 h-3.5' />
                                      </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align='end'>
                                      {result.jira_ticket_details
                                        ?.jira_ticket_url ||
                                      result.jira_ticket_details?.ticket_url ? (
                                        <DropdownMenuItem
                                          onClick={() =>
                                            window.open(
                                              result.jira_ticket_details
                                                .jira_ticket_url ||
                                                result.jira_ticket_details
                                                  .ticket_url,
                                              "_blank",
                                              "noopener,noreferrer"
                                            )
                                          }
                                        >
                                          <ExternalLink className='w-3.5 h-3.5 mr-2' />
                                          View Jira Ticket
                                        </DropdownMenuItem>
                                      ) : (
                                        pagePerms.canEdit &&
                                        maybeWrapDisabled(
                                          !jiraTicketConnectionId ||
                                            isJiraTokenExpired,
                                          !jiraTicketConnectionId
                                            ? "Create Jira tickets connector is not connected. Connect it in Connectors to create tickets."
                                            : "Jira token expired. Reconnect in Connectors.",
                                          <DropdownMenuItem
                                            onClick={() =>
                                              openJiraDialog(result)
                                            }
                                            disabled={
                                              !jiraTicketConnectionId ||
                                              isJiraTokenExpired
                                            }
                                          >
                                            <Ticket className='w-3.5 h-3.5 mr-2' />
                                            Create Jira Ticket
                                          </DropdownMenuItem>
                                        )
                                      )}
                                      {getServiceNowIncidentUrl(
                                        result.servicenow_incident_details
                                      ) ? (
                                        <DropdownMenuItem
                                          onClick={() => {
                                            const url =
                                              getServiceNowIncidentUrl(
                                                result.servicenow_incident_details
                                              );
                                            if (url)
                                              window.open(
                                                url,
                                                "_blank",
                                                "noopener,noreferrer"
                                              );
                                          }}
                                        >
                                          <ExternalLink className='w-3.5 h-3.5 mr-2' />
                                          View ServiceNow Incident
                                        </DropdownMenuItem>
                                      ) : (
                                        pagePerms.canEdit &&
                                        maybeWrapDisabled(
                                          !serviceNowConnectionId,
                                          "ServiceNow connector is not connected. Connect it in Connectors to create ServiceNow incidents.",
                                          <DropdownMenuItem
                                            onClick={() =>
                                              openServiceNowDialog(result)
                                            }
                                            disabled={!serviceNowConnectionId}
                                          >
                                            <Headphones className='w-3.5 h-3.5 mr-2' />
                                            Create ServiceNow Incident
                                          </DropdownMenuItem>
                                        )
                                      )}
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                  {result.result === "PASS" && (
                                    <Badge className='bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0'>
                                      <CheckCircle2 className='w-3 h-3 mr-1' />
                                      PASS
                                    </Badge>
                                  )}
                                  {result.result === "FAIL" && (
                                    <Badge className='bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border-0'>
                                      <XCircle className='w-3 h-3 mr-1' />
                                      FAIL
                                    </Badge>
                                  )}
                                  {result.result === "PARTIAL" && (
                                    <Badge className='bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-0'>
                                      <AlertTriangle className='w-3 h-3 mr-1' />
                                      PARTIAL
                                    </Badge>
                                  )}
                                  {result.result === "UNKNOWN" && (
                                    <Badge className='bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400 border-0'>
                                      <HelpCircle className='w-3 h-3 mr-1' />
                                      UNKNOWN
                                    </Badge>
                                  )}
                                </div>
                              </div>

                              {/* Evidence Summary */}
                              {result.evidence_summary && (
                                <div>
                                  <h5 className='text-sm font-semibold text-brand-blue dark:text-white mb-2'>
                                    Evidence Summary
                                  </h5>
                                  <p className='text-sm text-gray-600 dark:text-gray-400'>
                                    {result.evidence_summary}
                                  </p>
                                </div>
                              )}

                              {/* Explanation */}
                              {result.explanation && (
                                <div>
                                  <h5 className='text-sm font-semibold text-brand-blue dark:text-white mb-2'>
                                    Explanation
                                  </h5>
                                  <p className='text-sm text-gray-600 dark:text-gray-400'>
                                    {result.explanation}
                                  </p>
                                </div>
                              )}

                              {/* AI Reasoning */}
                              {result.reasoning && (
                                <div>
                                  <h5 className='text-sm font-semibold text-brand-blue dark:text-white mb-2'>
                                    AI Reasoning
                                  </h5>
                                  <div className='text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-900/50 p-4 rounded-lg'>
                                    {typeof result.reasoning === "string" ? (
                                      <p className='whitespace-pre-wrap'>
                                        {result.reasoning}
                                      </p>
                                    ) : Array.isArray(result.reasoning) ? (
                                      <ul className='list-disc list-inside space-y-1'>
                                        {result.reasoning.map(
                                          (reason: string, idx: number) => (
                                            <li key={idx}>{reason}</li>
                                          )
                                        )}
                                      </ul>
                                    ) : (
                                      <pre className='text-xs overflow-x-auto'>
                                        {JSON.stringify(
                                          result.reasoning,
                                          null,
                                          2
                                        )}
                                      </pre>
                                    )}
                                  </div>
                                </div>
                              )}

                              {/* Gaps */}
                              {result.gaps &&
                                Array.isArray(result.gaps) &&
                                result.gaps.length > 0 && (
                                  <div>
                                    <h5 className='text-sm font-semibold text-red-600 dark:text-red-400 mb-2'>
                                      Gaps
                                    </h5>
                                    <ul className='list-disc list-inside space-y-1 text-sm text-gray-600 dark:text-gray-400'>
                                      {result.gaps.map(
                                        (gap: string, idx: number) => (
                                          <li key={idx}>{gap}</li>
                                        )
                                      )}
                                    </ul>
                                  </div>
                                )}

                              {/* Recommendations */}
                              {result.recommendations &&
                                Array.isArray(result.recommendations) &&
                                result.recommendations.length > 0 && (
                                  <div>
                                    <h5 className='text-sm font-semibold text-brand-blue dark:text-white mb-2'>
                                      Recommendations
                                    </h5>
                                    <ul className='list-disc list-inside space-y-1 text-sm text-gray-600 dark:text-gray-400'>
                                      {result.recommendations.map(
                                        (rec: string, idx: number) => (
                                          <li key={idx}>{rec}</li>
                                        )
                                      )}
                                    </ul>
                                  </div>
                                )}

                              {/* Remediation */}
                              {result.remediation && (
                                <div className='bg-blue-50 dark:bg-blue-950/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800'>
                                  <h5 className='text-sm font-semibold text-brand-blue dark:text-blue-400 mb-2 flex items-center gap-2'>
                                    <CheckCircle2 className='w-4 h-4' />
                                    Remediation Steps
                                  </h5>
                                  {typeof result.remediation === "string" ? (
                                    <p className='text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap'>
                                      {result.remediation}
                                    </p>
                                  ) : Array.isArray(result.remediation) ? (
                                    <ul className='list-disc list-inside space-y-2 text-sm text-gray-700 dark:text-gray-300'>
                                      {result.remediation.map(
                                        (step: string, idx: number) => (
                                          <li key={idx}>{step}</li>
                                        )
                                      )}
                                    </ul>
                                  ) : typeof result.remediation === "object" ? (
                                    <div className='space-y-2 text-sm text-gray-700 dark:text-gray-300'>
                                      {Object.entries(result.remediation).map(
                                        ([key, value], idx) => (
                                          <div key={idx}>
                                            <strong className='text-brand-blue dark:text-blue-400'>
                                              {key}:
                                            </strong>{" "}
                                            {String(value)}
                                          </div>
                                        )
                                      )}
                                    </div>
                                  ) : null}
                                </div>
                              )}
                            </div>
                          </Card>
                        ))}
                      </div>
                    ) : (
                      <Card className='p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
                        <div className='text-center text-gray-600 dark:text-gray-400'>
                          No validation results found
                        </div>
                      </Card>
                    )}
                  </>
                );
              })()}
            </div>
          ) : (
            <div className='text-center py-12 text-gray-600 dark:text-gray-400'>
              No details available
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Jira Ticket Dialog */}
      <Dialog
        open={jiraDialogOpen}
        onOpenChange={(open) => {
          if (!open) {
            setJiraTicketDetails(null);
            setJiraDueDate("");
            setSelectedJiraUser(null);
            setUserSearchQuery("");
            setIsJiraUserDropdownOpen(false);
            setJiraViolationResultId(null);
          }
          setJiraDialogOpen(open);
        }}
      >
        <DialogContent className='max-w-3xl max-h-[90vh] overflow-y-auto overflow-x-hidden'>
          <DialogHeader>
            <DialogTitle className='flex items-center gap-2 text-xl'>
              <Ticket className='w-5 h-5 text-blue-600' />
              Create Jira Ticket
            </DialogTitle>
            <DialogDescription>
              Review and edit the ticket details before creating the Jira
              ticket. After creation, the result card will show a &quot;View
              Jira Ticket&quot; button to open the ticket.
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

          {jiraTicketDetails ? (
            <div className='space-y-4 mt-4 min-w-0 overflow-hidden'>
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

              <div className='space-y-2'>
                <Label htmlFor='jira-assignee'>Assignee</Label>
                <div className='relative'>
                  <div
                    className='flex items-center gap-2 w-full rounded-md border border-input bg-input-background px-3 py-2 text-sm cursor-pointer hover:bg-accent'
                    onClick={() =>
                      setIsJiraUserDropdownOpen(!isJiraUserDropdownOpen)
                    }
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
                        isJiraUserDropdownOpen ? "rotate-180" : ""
                      }`}
                    />
                  </div>

                  {isJiraUserDropdownOpen && (
                    <div className='absolute z-50 w-full mt-1 bg-popover border rounded-md shadow-lg max-h-60 overflow-hidden flex flex-col'>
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
                      <div className='overflow-y-auto max-h-48'>
                        {isLoadingJiraUsers ? (
                          <div className='p-4 text-center text-sm text-muted-foreground'>
                            <Loader2 className='w-4 h-4 animate-spin mx-auto mb-2' />
                            Loading users...
                          </div>
                        ) : filteredJiraUsers.length === 0 ? (
                          <div className='p-4 text-center text-sm text-muted-foreground'>
                            {userSearchQuery
                              ? "No users found"
                              : "No users available"}
                          </div>
                        ) : (
                          filteredJiraUsers.map((user: JiraUser) => (
                            <div
                              key={user.account_id}
                              className='flex items-center gap-2 px-3 py-2 hover:bg-accent cursor-pointer'
                              onClick={() => {
                                setSelectedJiraUser(user);
                                setIsJiraUserDropdownOpen(false);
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
                                <Check className='w-4 h-4 text-brand-blue flex-shrink-0' />
                              )}
                            </div>
                          ))
                        )}
                      </div>
                      {selectedJiraUser && (
                        <div className='border-t p-2'>
                          <Button
                            variant='ghost'
                            size='sm'
                            className='w-full'
                            onClick={() => {
                              setSelectedJiraUser(null);
                              setIsJiraUserDropdownOpen(false);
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
                        .map((l) => l.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder='Enter labels separated by commas'
                />
              </div>

              <div className='space-y-2'>
                <Label
                  htmlFor='jira-due-date'
                  className='flex items-center gap-2'
                >
                  <Calendar className='w-4 h-4' />
                  Due Date
                </Label>
                <Input
                  id='jira-due-date'
                  type='date'
                  value={jiraDueDate}
                  onChange={(e) => setJiraDueDate(e.target.value)}
                />
              </div>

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

              <div className='flex justify-end gap-2 pt-4 border-t'>
                <Button
                  variant='outline'
                  onClick={() => {
                    setJiraDialogOpen(false);
                    setJiraTicketDetails(null);
                    setJiraDueDate("");
                    setSelectedJiraUser(null);
                    setUserSearchQuery("");
                    setIsJiraUserDropdownOpen(false);
                    setJiraViolationResultId(null);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={async () => {
                    if (!jiraTicketDetails || !jiraTicketConnectionId) {
                      showErrorToast(
                        "Missing required information to create ticket"
                      );
                      return;
                    }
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

                    const toastId = showLoadingToast("Creating Jira ticket...");
                    try {
                      const response =
                        await createJiraTicketMutation.mutateAsync({
                          connection_id: jiraTicketConnectionId,
                          account_id: selectedJiraUser?.account_id,
                          violation_id:
                            jiraViolationResultId != null
                              ? jiraViolationResultId
                              : undefined,
                          scan_type: "compliance",
                          ticket_details: {
                            ...jiraTicketDetails,
                            due_date: jiraDueDate || undefined,
                          },
                        });
                      dismissToast(toastId);
                      if (response.success) {
                        const ticketUrl =
                          response.jira_response?.ticket_url ??
                          response.ticket_url;
                        const ticketKey =
                          response.jira_response?.ticket_key ??
                          response.ticket_key ??
                          response.ticket_id;
                        showSuccessToast("Jira ticket created successfully", {
                          description: ticketKey
                            ? `Ticket ${ticketKey} has been created. Click "Open in Jira" to view or edit it in Jira.`
                            : response.message ?? "Ticket created",
                          action: ticketUrl
                            ? {
                                label: "Open in Jira",
                                onClick: () => {
                                  window.open(
                                    ticketUrl,
                                    "_blank",
                                    "noopener,noreferrer"
                                  );
                                },
                              }
                            : undefined,
                        });
                        if (
                          ticketUrl &&
                          jiraViolationResultId != null &&
                          runDetails
                        ) {
                          const results =
                            runDetails.run_data?.results ??
                            runDetails.results ??
                            [];
                          const updatedResults = results.map((r: any) =>
                            r.result_id === jiraViolationResultId ||
                            Number(r.result_id) === jiraViolationResultId
                              ? {
                                  ...r,
                                  jira_ticket_details: {
                                    jira_ticket_url: ticketUrl,
                                    jira_ticket_id: ticketKey ?? undefined,
                                    ticket_url: ticketUrl,
                                    ticket_key: ticketKey ?? undefined,
                                  },
                                }
                              : r
                          );
                          if (runDetails.run_data) {
                            setRunDetails({
                              ...runDetails,
                              run_data: {
                                ...runDetails.run_data,
                                results: updatedResults,
                              },
                            });
                          } else {
                            setRunDetails({
                              ...runDetails,
                              results: updatedResults,
                            });
                          }
                        }
                        setJiraDialogOpen(false);
                        setJiraTicketDetails(null);
                        setJiraDueDate("");
                        setSelectedJiraUser(null);
                        setUserSearchQuery("");
                        setIsJiraUserDropdownOpen(false);
                        setJiraViolationResultId(null);
                      } else {
                        showJiraErrorToast(
                          response,
                          "Failed to create Jira ticket"
                        );
                      }
                    } catch (error: any) {
                      dismissToast(toastId);
                      showJiraErrorToast(
                        error?.response?.data,
                        getUserFriendlyErrorMessage(error) ||
                          "Failed to create Jira ticket"
                      );
                    }
                  }}
                  disabled={
                    createJiraTicketMutation.isPending || isJiraTokenExpired
                  }
                  className='bg-blue-600 hover:bg-blue-700 text-white'
                >
                  {createJiraTicketMutation.isPending ? (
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
          ) : null}
        </DialogContent>
      </Dialog>

      {/* ServiceNow Incident Dialog */}
      <Dialog
        open={serviceNowDialogOpen}
        onOpenChange={(open) => {
          if (!open) {
            setServiceNowTicketDetails(null);
            setServiceNowViolationResultId(null);
            setServiceNowViolationId(null);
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
              Review and edit the incident details before creating. After
              creation, the result card will show a &quot;View ServiceNow
              Incident&quot; option in the ticket dropdown.
            </DialogDescription>
          </DialogHeader>
          {serviceNowTicketDetails ? (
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
                  rows={6}
                />
              </div>
              <div className='flex justify-end gap-2 pt-4'>
                <Button
                  variant='outline'
                  onClick={() => {
                    setServiceNowDialogOpen(false);
                    setServiceNowTicketDetails(null);
                    setServiceNowViolationResultId(null);
                    setServiceNowViolationId(null);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={async () => {
                    if (!serviceNowTicketDetails || !serviceNowConnectionId) {
                      showErrorToast(
                        "Missing required information to create incident"
                      );
                      return;
                    }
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
                    const violationId =
                      serviceNowViolationId ??
                      (serviceNowViolationResultId != null
                        ? String(serviceNowViolationResultId)
                        : "");
                    const toastId = showLoadingToast(
                      "Creating ServiceNow incident..."
                    );
                    try {
                      const response =
                        await createServiceNowIncidentMutation.mutateAsync({
                          connection_id: serviceNowConnectionId,
                          ticket_details: serviceNowTicketDetails,
                          framework_name: "Compliance",
                          scan_type: "compliance",
                          violation_id: violationId,
                        });
                      dismissToast(toastId);
                      if (response.success) {
                        // Extract incident URL - prioritize servicenow_response nested object
                        const incidentUrl =
                          (response as any).servicenow_response?.incident_url ??
                          response.incident_url ??
                          (response as any).servicenow_incident_url ??
                          (response as any).url ??
                          (response as any).incident_link ??
                          (response as any).record_url;

                        const incidentKey =
                          response.incident_number ??
                          (response as any).servicenow_response
                            ?.incident_number ??
                          response.incident_id ??
                          (response as any).incident_number ??
                          (response as any).number ??
                          (response as any).sys_id;
                        showSuccessToast(
                          "ServiceNow incident created successfully",
                          {
                            description: incidentKey
                              ? `Incident ${incidentKey} has been created. Click "Open in ServiceNow" to view or edit it in ServiceNow.`
                              : response.message ?? "Incident created",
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
                        // Update the result card with ServiceNow incident details
                        if (
                          incidentUrl &&
                          serviceNowViolationResultId != null &&
                          runDetails
                        ) {
                          const results =
                            runDetails.run_data?.results ??
                            runDetails.results ??
                            [];

                          console.log(
                            "Updating results with ServiceNow incident details"
                          );
                          console.log(
                            "serviceNowViolationResultId:",
                            serviceNowViolationResultId
                          );
                          console.log("incidentUrl:", incidentUrl);
                          console.log("Total results:", results.length);

                          const updatedResults = results.map((r: any) => {
                            const isMatch =
                              r.result_id === serviceNowViolationResultId ||
                              Number(r.result_id) ===
                                serviceNowViolationResultId;

                            if (isMatch) {
                              console.log(
                                "Found matching result, updating:",
                                r.result_id
                              );
                            }

                            return isMatch
                              ? {
                                  ...r,
                                  servicenow_incident_details: {
                                    incident_url: incidentUrl,
                                    servicenow_incident_url: incidentUrl, // Also set the alternate field name
                                    incident_id:
                                      (response as any).servicenow_response
                                        ?.incident_id ??
                                      response.incident_id ??
                                      incidentKey,
                                    incident_number:
                                      (response as any).servicenow_response
                                        ?.incident_number ??
                                      response.incident_number,
                                    incident_key: incidentKey,
                                    sys_id:
                                      (response as any).servicenow_response
                                        ?.incident_id ?? response.incident_id,
                                  },
                                }
                              : r;
                          });

                          console.log("Updated results:", updatedResults);

                          if (runDetails.run_data) {
                            setRunDetails({
                              ...runDetails,
                              run_data: {
                                ...runDetails.run_data,
                                results: updatedResults,
                              },
                            });
                          } else {
                            setRunDetails({
                              ...runDetails,
                              results: updatedResults,
                            });
                          }
                        } else {
                          console.log("Cannot update results - missing data:", {
                            hasIncidentUrl: !!incidentUrl,
                            hasViolationResultId:
                              serviceNowViolationResultId != null,
                            hasRunDetails: !!runDetails,
                          });
                        }
                        setServiceNowDialogOpen(false);
                        setServiceNowTicketDetails(null);
                        setServiceNowViolationResultId(null);
                        setServiceNowViolationId(null);
                      } else {
                        showErrorToast(
                          response.message ??
                            "Failed to create ServiceNow incident"
                        );
                      }
                    } catch (error: any) {
                      dismissToast(toastId);
                      showErrorToast(
                        getUserFriendlyErrorMessage(
                          error?.response?.data || error
                        ) || "Failed to create ServiceNow incident"
                      );
                    }
                  }}
                  disabled={createServiceNowIncidentMutation.isPending}
                  className='bg-orange-600 hover:bg-orange-700 text-white'
                >
                  {createServiceNowIncidentMutation.isPending ? (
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
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        open={deleteConfirmOpen}
        onCancel={handleDeleteCancel}
        onConfirm={handleDeleteHistory}
        isDeleting={deletingRunId !== null}
        title='Delete Validation History'
        description='This action cannot be undone and will permanently remove the validation history entry.'
        zIndex={100}
      />
    </div>
  );
}
