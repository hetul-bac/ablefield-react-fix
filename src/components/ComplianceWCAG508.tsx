import { useEffect, useState } from "react";
import { useSearchParams, useNavigate, useLocation } from "react-router-dom";
import { motion } from "motion/react";
import { Card } from "./ui/card";
import { PageHeader } from "./PageHeader";
import { Button } from "./ui/button";
import { DeleteConfirmationModal } from "./ui/DeleteConfirmationModal";
import { Badge } from "./ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "./ui/tabs";
import { TableSkeleton } from "./ui/table-skeleton";
import { Input } from "./ui/input";
import {
  useConnectorData,
  extractConnectionIds,
  extractCreatedByUserIds,
  useIsAIRemediationEnabled,
} from "../hooks/useConnectorData";
import {
  useJiraUsers,
  JiraUser,
  useCreateJiraTicket,
  validateJiraToken,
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
import { useUser } from "../lib/user-context";
import {
  getPagePermissions,
  primaryRoleDisplayToUserRole,
} from "../lib/role-permissions";
import { useAppSelector, useAppDispatch } from "../store/hooks";
import {
  setJiraConnectionExpired,
  clearJiraConnectionExpired,
} from "../store/slices/jiraUsersSlice";
import { setGitHubConnectionExpired } from "../store/slices/githubConnectorSlice";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import api from "../lib/api";
import {
  showSuccessToast,
  showErrorToast,
  showLoadingToast,
  dismissToast,
  showJiraErrorToast,
} from "../lib/toast-notifications";
import {
  Loader2,
  GitBranch,
  AlertCircle,
  ChevronRight,
  X,
  Folder,
  File,
  ChevronLeft,
  Scan,
  Info,
  History,
  Trash2,
  Filter,
  ChevronDown,
  ChevronUp,
  Eye,
  ExternalLink,
  Code,
  AlertTriangle,
  Sparkles,
  Copy,
  Check,
  Ticket,
  Calendar,
  Search,
  User as UserIcon,
  Headphones,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Checkbox } from "./ui/checkbox";

/**
 * GitHub Repository Interface
 */
interface GitHubRepository {
  id: number;
  name: string;
  full_name: string;
  description?: string | null;
  private: boolean;
  html_url: string;
  default_branch?: string;
  language?: string | null;
  updated_at?: string;
  owner?: string;
  owner_type?: string;
  [key: string]: any;
}

/**
 * GitHub Repositories API Response
 */
interface GitHubRepositoriesResponse {
  success: boolean;
  count: number;
  repositories: GitHubRepository[];
  token_refreshed?: boolean;
}

/**
 * GitHub Branch Interface
 */
interface GitHubBranch {
  name: string;
  commit?: {
    sha: string;
    url?: string;
  };
  protected?: boolean;
  [key: string]: any;
}

/**
 * GitHub Branches API Response
 */
interface GitHubBranchesResponse {
  success?: boolean;
  count?: number;
  branches?: GitHubBranch[];
  [key: string]: any;
}

/**
 * GitHub File/Folder Interface (with nested children)
 */
interface GitHubFileItem {
  name: string;
  path: string;
  type?: "file" | "dir";
  extension?: string | null;
  size?: number;
  sha?: string | null;
  url?: string;
  children?: GitHubFileItem[] | null;
  [key: string]: any;
}

/**
 * GitHub Files API Response
 */
interface GitHubFilesResponse {
  success?: boolean;
  files?: GitHubFileItem[];
  items?: GitHubFileItem[];
  [key: string]: any;
}

/**
 * GitHub auth error payload (401 INVALID_JWT – re-upload private key)
 */
interface GitHubAuthErrorPayload {
  action_required?: string;
  details?: string;
  error: string;
  error_code?: string;
  help_url?: string;
  success: boolean;
}

function getGitHubAuthError(error: any): GitHubAuthErrorPayload | null {
  const status = error?.response?.status;
  const data = error?.response?.data;
  if ((status !== 401 && status !== 400) || !data) return null;
  return getGitHubAuthErrorFromResponse(data);
}

/** Detect GitHub auth error in response body (e.g. 200 with error payload or array [payload, 401]) */
function getGitHubAuthErrorFromResponse(data: any): GitHubAuthErrorPayload | null {
  if (!data) return null;
  const item = Array.isArray(data) ? data[0] : data;
  if (!item || typeof item !== "object") return null;
  const payload = item as GitHubAuthErrorPayload;
  if (
    payload.error_code === "INVALID_JWT" ||
    payload.error_code === "CREDENTIAL_VERIFICATION_FAILED" ||
    payload.action_required === "re_upload_private_key"
  ) {
    return payload;
  }
  return null;
}

/**
 * WCAG Scan Interface
 */
interface WCAGScan {
  scan_id: string;
  file_path: string;
  total_violations: number;
  by_impact: {
    critical: number;
    serious: number;
    moderate: number;
    minor: number;
  };
  by_wcag_level: {
    A: number;
    AA: number;
    AAA: number;
  };
  passes: number;
  incomplete: number;
  scan_time_ms: number;
  created_at?: string;
  updated_at?: string;
  repository?: string;
  branch?: string;
}

/**
 * WCAG Scans API Response
 */
interface WCAGScansResponse {
  success: boolean;
  organization_id: string;
  organization_name: string;
  total: number;
  limit: number;
  offset: number;
  filters?: Record<string, any>;
  scans: WCAGScan[];
}

/**
 * WCAG Violation Interface
 */
interface WCAGViolation {
  violation_id: string;
  rule_id: string;
  description: string;
  help: string;
  help_url: string;
  wcag_criterion: string;
  wcag_section: string;
  wcag_level: "A" | "AA" | "AAA";
  wcag_tags: string[];
  impact: "critical" | "serious" | "moderate" | "minor";
  html: string;
  target: string[];
  line_number: number;
  failure_summary: string;
  fix_suggestions: string[];
  status: string;
  created_at: string;
}

/**
 * WCAG Violations API Response
 */
interface WCAGViolationsResponse {
  success: boolean;
  scan_id: string;
  total: number;
  violations: WCAGViolation[];
}

/**
 * Code Fix Interface
 */
interface CodeFix {
  success: boolean;
  repository?: string;
  branch?: string;
  file_path?: string;
  github_url?: string;
  line_number: number;
  before: string;
  after: string;
  explanation: string;
  changes?: string[];
  generated_at?: string;
  input_tokens?: number;
  output_tokens?: number;
}

/**
 * Violation with Code Fix
 */
interface WCAGViolationWithFix extends WCAGViolation {
  code_fix?: CodeFix;
  fixResponse?: {
    success: boolean;
    violation: WCAGViolation;
    generated_at?: string;
  };
  ticket_details?: JiraTicketDetails;
  jira_ticket_details?: JiraTicketDetailsFromAPI;
  servicenow_incident_details?: {
    servicenow_incident_created_at?: string;
    servicenow_incident_id?: string;
    servicenow_incident_number?: string;
    servicenow_incident_url?: string;
    /** @deprecated use servicenow_incident_url */
    incident_url?: string;
    incident_id?: string;
    incident_number?: string;
  };
}

/**
 * Generate Fixes Response (All Violations)
 */
interface GenerateFixesResponse {
  success: boolean;
  scan_id: string;
  fixes_generated: number;
  total_violations: number;
  violations: WCAGViolationWithFix[];
}

/**
 * Jira Ticket Details Interface
 */
interface JiraTicketDetails {
  description: string;
  issue_type: string;
  labels: string[];
  priority: string;
  project_key: string;
  summary: string;
}

/**
 * Jira Ticket Details from API
 */
interface JiraTicketDetailsFromAPI {
  jira_ticket_created_at: string;
  jira_ticket_id: string;
  jira_ticket_url: string;
}

/**
 * Generate Single Fix Response
 */
interface GenerateSingleFixResponse {
  success: boolean;
  violation: WCAGViolationWithFix;
  ticket_details?: JiraTicketDetails;
}

// Allowed file extensions for WCAG scanning
const ALLOWED_SCAN_EXTENSIONS = [".html", ".htm", ".jsx", ".tsx", ".vue"];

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

export function ComplianceWCAG508Page() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Get active tab from URL query params, default to "scan"
  const tabFromUrl = (searchParams.get("tab") || "scan") as "scan" | "history";
  const [activeTab, setActiveTab] = useState<"scan" | "history">(tabFromUrl);

  // Sync activeTab with URL query params when URL changes externally
  useEffect(() => {
    const currentTab = (searchParams.get("tab") || "scan") as
      | "scan"
      | "history";
    setActiveTab(currentTab);
  }, [searchParams]);

  // Update URL when tab changes
  const handleTabChange = (tab: "scan" | "history") => {
    setActiveTab(tab);
    const newSearchParams = new URLSearchParams(searchParams);
    if (tab === "scan") {
      // Remove tab param for scan (default)
      newSearchParams.delete("tab");
    } else {
      newSearchParams.set("tab", tab);
    }
    navigate(`/accessibility/ci-cd?${newSearchParams.toString()}`, {
      replace: true,
    });
  };

  const [repositories, setRepositories] = useState<GitHubRepository[]>([]);
  const [isLoadingRepos, setIsLoadingRepos] = useState(false);
  const [repoError, setRepoError] = useState<string | null>(null);
  const [githubAuthError, setGitHubAuthError] = useState<{
    message: string;
    helpUrl: string | null;
  } | null>(null);

  // Branch state
  const [selectedRepo, setSelectedRepo] = useState<GitHubRepository | null>(
    null
  );
  const [branches, setBranches] = useState<GitHubBranch[]>([]);
  const [isLoadingBranches, setIsLoadingBranches] = useState(false);
  const [branchError, setBranchError] = useState<string | null>(null);

  // File/Folder state
  const [selectedBranch, setSelectedBranch] = useState<GitHubBranch | null>(
    null
  );
  const [pathHistory, setPathHistory] = useState<string[]>([]);
  const [files, setFiles] = useState<GitHubFileItem[]>([]);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<GitHubFileItem[]>([]);
  const MAX_SELECTED_FILES = 10;
  const [isScanning, setIsScanning] = useState(false);

  // Scan History state
  const [scans, setScans] = useState<WCAGScan[]>([]);
  const [isLoadingScans, setIsLoadingScans] = useState(false);
  const [scansError, setScansError] = useState<string | null>(null);
  const [totalScans, setTotalScans] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [limit] = useState(20);
  const [showFilters, setShowFilters] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [scanToDelete, setScanToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Violations state
  const [violationsOpen, setViolationsOpen] = useState(false);
  const [selectedScanId, setSelectedScanId] = useState<string | null>(null);
  const [violations, setViolations] = useState<WCAGViolationWithFix[]>([]);
  const [isLoadingViolations, setIsLoadingViolations] = useState(false);
  const [violationsError, setViolationsError] = useState<string | null>(null);
  const [isGeneratingFixes, setIsGeneratingFixes] = useState(false);
  const [expandedViolationId, setExpandedViolationId] = useState<string | null>(
    null
  );
  const [updatingStatusFor, setUpdatingStatusFor] = useState<string | null>(
    null
  );
  const [generatingFixFor, setGeneratingFixFor] = useState<string | null>(null);
  const [fixGenerationResponse, setFixGenerationResponse] = useState<{
    type: "all" | "single";
    success: boolean;
    message: string;
    data?: any;
  } | null>(null);

  // Jira Ticket Dialog state
  const [jiraTicketDialogOpen, setJiraTicketDialogOpen] = useState(false);
  const [jiraTicketDetails, setJiraTicketDetails] =
    useState<JiraTicketDetails | null>(null);
  const [jiraDueDate, setJiraDueDate] = useState<string>("");
  const [selectedJiraUser, setSelectedJiraUser] = useState<JiraUser | null>(
    null
  );
  const [userSearchQuery, setUserSearchQuery] = useState<string>("");
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [currentViolationId, setCurrentViolationId] = useState<string | null>(
    null
  );

  // ServiceNow Incident Dialog state
  const [serviceNowDialogOpen, setServiceNowDialogOpen] = useState(false);
  const [serviceNowTicketDetails, setServiceNowTicketDetails] =
    useState<ServiceNowTicketDetails | null>(null);

  const createServiceNowIncidentMutation = useCreateServiceNowIncident();

  // Filter state
  const [filters, setFilters] = useState({
    user_id: "",
    github_connection_id: "",
    repository: "",
    file_path: "",
    status: "",
    min_violations: "",
    impact: "",
    wcag_level: "",
    date_from: "",
    date_to: "",
    sort_by: "created_at",
    sort_order: "desc" as "asc" | "desc",
  });

  // Get user context for organization ID and page permissions (auditor: view only, can generate policy)
  const { getCompany, primaryRole } = useUser();
  const location = useLocation();
  const roleKey = primaryRoleDisplayToUserRole(primaryRole ?? null) ?? "teamMember";
  const pagePerms = getPagePermissions(location.pathname, roleKey);
  const companyMembership = getCompany();
  const organizationId =
    companyMembership?.id || companyMembership?.company_id || "";

  // Fetch connector data to check if GitHub is connected
  const { data: connectorDataResponse, isLoading: isLoadingConnectorData } =
    useConnectorData(organizationId);

  // Get GitHub connection ID and org GitHub user_id (for WCAG/508 APIs – use org GitHub user_id, not logged-in user id)
  const connectionIds = connectorDataResponse
    ? extractConnectionIds(connectorDataResponse)
    : {};
  const createdByUserIds = connectorDataResponse
    ? extractCreatedByUserIds(connectorDataResponse)
    : {};
  const orgGitHubUserId =
    createdByUserIds["github"] ?? createdByUserIds["github-sox"];
  const isAIRemediationEnabled = useIsAIRemediationEnabled(
    organizationId || undefined
  );
  const githubConnectionId =
    connectionIds["github"] || connectionIds["github-sox"];
  const dispatch = useAppDispatch();
  const jiraTicketConnectionId = connectionIds["jira-automation"];
  const serviceNowConnectionId = connectionIds["servicenow"];
  const expiredJiraConnectionIds = useAppSelector(
    (state) => state.jiraUsers.expiredConnectionIds
  );
  const isJiraTokenExpired =
    !!jiraTicketConnectionId &&
    expiredJiraConnectionIds.includes(jiraTicketConnectionId);

  // Check if GitHub connector is connected (only after loading is complete)
  const isGitHubConnected = !!githubConnectionId;

  // Fetch Jira users (cached in Redux by connection_id; no refetch on dialog open)
  const { data: jiraUsersResponse, isLoading: isLoadingJiraUsers } =
    useJiraUsers(jiraTicketConnectionId);

  // Create Jira ticket mutation
  const createJiraTicketMutation = useCreateJiraTicket();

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

  // Update filter with GitHub connection ID when available
  useEffect(() => {
    if (githubConnectionId && !filters.github_connection_id) {
      setFilters((prev) => ({
        ...prev,
        github_connection_id: githubConnectionId,
      }));
    }
  }, [githubConnectionId]);

  // Fetch repositories on mount if GitHub is connected
  useEffect(() => {
    if (!isGitHubConnected || !githubConnectionId) {
      return;
    }

    const fetchRepositories = async () => {
      setIsLoadingRepos(true);
      setRepoError(null);

      try {
        const { data } = await api.get<GitHubRepositoriesResponse>(
          `/api/github/connection/${githubConnectionId}/repositories`
        );

        // Check if response is actually a GitHub auth error (e.g. 200 with error payload or [payload, 401])
        const ghAuthFromResponse = getGitHubAuthErrorFromResponse(data);
        if (ghAuthFromResponse) {
          setRepoError(ghAuthFromResponse.error);
          setGitHubAuthError({
            message: ghAuthFromResponse.error,
            helpUrl: ghAuthFromResponse.help_url || null,
          });
          setRepositories([]);
          if (githubConnectionId) dispatch(setGitHubConnectionExpired(githubConnectionId));
          return;
        }

        // Handle API response structure: { success, count, repositories }
        const repos = data?.repositories || [];
        setRepositories(repos);
        setGitHubAuthError(null);
      } catch (error: any) {
        console.error("Error fetching GitHub repositories:", error);
        const ghAuth = getGitHubAuthError(error);
        if (ghAuth) {
          setRepoError(ghAuth.error);
          setGitHubAuthError({
            message: ghAuth.error,
            helpUrl: ghAuth.help_url || null,
          });
          if (githubConnectionId) dispatch(setGitHubConnectionExpired(githubConnectionId));
        } else {
          setRepoError(
            error instanceof Error
              ? error.message
              : "Failed to fetch GitHub repositories"
          );
        }
      } finally {
        setIsLoadingRepos(false);
      }
    };

    fetchRepositories();
  }, [isGitHubConnected, githubConnectionId, dispatch]);

  // Reset file/folder state when repository changes
  useEffect(() => {
    // Reset branch and file states when repo changes
    setSelectedBranch(null);
    setBranches([]);
    setFiles([]);
    setPathHistory([]);
    setFullTreeData([]);
    setBranchError(null);
    setFileError(null);
  }, [selectedRepo?.id]);

  // Reset file/folder state when branch changes
  useEffect(() => {
    // Reset file states when branch changes
    setFiles([]);
    setPathHistory([]);
    setFullTreeData([]);
    setFileError(null);
  }, [selectedBranch?.name]);

  // Fetch branches when a repository is selected
  const handleRepoClick = async (repo: GitHubRepository) => {
    if (!githubConnectionId || !repo.full_name) {
      return;
    }

    // If clicking the same repo, close it
    if (selectedRepo?.id === repo.id) {
      setSelectedRepo(null);
      setBranches([]);
      setSelectedBranch(null);
      setFiles([]);
      setPathHistory([]);
      setFullTreeData([]);
      setBranchError(null);
      setFileError(null);
      return;
    }

    setSelectedRepo(repo);
    setIsLoadingBranches(true);
    setBranchError(null);

    try {
      const { data } = await api.get<GitHubBranchesResponse>(
        `/api/github/connection/${githubConnectionId}/repository/${repo.full_name}/branches`
      );

      // Handle API response structure
      const branchList = data?.branches || (Array.isArray(data) ? data : []);
      setBranches(branchList);
    } catch (error: any) {
      console.error("Error fetching branches:", error);
      const ghAuth = getGitHubAuthError(error);
      if (ghAuth) {
        setBranchError(ghAuth.error);
        setGitHubAuthError({
          message: ghAuth.error,
          helpUrl: ghAuth.help_url || null,
        });
        if (githubConnectionId) dispatch(setGitHubConnectionExpired(githubConnectionId));
      } else {
        setBranchError(
          error instanceof Error ? error.message : "Failed to fetch branches"
        );
      }
      setBranches([]);
    } finally {
      setIsLoadingBranches(false);
    }
  };

  // Fetch files/folders when a branch is selected
  const handleBranchClick = async (branch: GitHubBranch) => {
    if (!githubConnectionId || !selectedRepo?.full_name) {
      return;
    }

    // If clicking the same branch, close it
    if (selectedBranch?.name === branch.name) {
      setSelectedBranch(null);
      setFiles([]);
      setPathHistory([]);
      setFullTreeData([]);
      setFileError(null);
      return;
    }

    // Reset file state when changing branch
    setSelectedBranch(branch);
    setPathHistory([]);
    setFullTreeData([]);
    setFiles([]);
    setIsLoadingFiles(true);
    setFileError(null);

    try {
      const { data } = await api.get<GitHubFilesResponse>(
        `/api/github/connection/${githubConnectionId}/repository/${selectedRepo.full_name}/tree?branch=${branch.name}&recursive=true`
      );

      // Handle API response structure - could be nested tree or flat array
      const rawData =
        data?.files ||
        data?.items ||
        data?.tree ||
        (Array.isArray(data) ? data : []);

      // Flatten nested tree structure if needed
      const flattenedTree = flattenTree(Array.isArray(rawData) ? rawData : []);

      // Store full flattened tree for client-side filtering
      setFullTreeData(flattenedTree);

      // Filter to show only root level items initially
      const rootItems = flattenedTree.filter((item: GitHubFileItem) => {
        const pathParts = item.path?.split("/") || [];
        return pathParts.length === 1;
      });

      // Sort: folders first, then files, both alphabetically
      const sortedFiles = rootItems.sort(
        (a: GitHubFileItem, b: GitHubFileItem) => {
          const aType = a.type || (a.children ? "dir" : "file");
          const bType = b.type || (b.children ? "dir" : "file");
          if (aType === "dir" && bType !== "dir") return -1;
          if (aType !== "dir" && bType === "dir") return 1;
          return a.name.localeCompare(b.name);
        }
      );
      setFiles(sortedFiles);
    } catch (error: any) {
      console.error("Error fetching files:", error);
      const ghAuth = getGitHubAuthError(error);
      if (ghAuth) {
        setFileError(ghAuth.error);
        setGitHubAuthError({
          message: ghAuth.error,
          helpUrl: ghAuth.help_url || null,
        });
        if (githubConnectionId) dispatch(setGitHubConnectionExpired(githubConnectionId));
      } else {
        setFileError(
          error instanceof Error ? error.message : "Failed to fetch files"
        );
      }
      setFiles([]);
    } finally {
      setIsLoadingFiles(false);
    }
  };

  // Store full tree data for client-side filtering
  const [fullTreeData, setFullTreeData] = useState<GitHubFileItem[]>([]);

  // Flatten nested tree structure into a flat array
  const flattenTree = (
    items: GitHubFileItem[],
    parentPath: string = ""
  ): GitHubFileItem[] => {
    const flattened: GitHubFileItem[] = [];

    items.forEach((item) => {
      // Determine if it's a directory (has children) or file (children is null)
      const isDirectory =
        item.children !== null &&
        item.children !== undefined &&
        Array.isArray(item.children) &&
        item.children.length > 0;

      // Create flattened item
      const flattenedItem: GitHubFileItem = {
        ...item,
        type: isDirectory ? "dir" : "file",
        path:
          item.path || (parentPath ? `${parentPath}/${item.name}` : item.name),
      };

      flattened.push(flattenedItem);

      // Recursively flatten children if it's a directory
      if (isDirectory && item.children) {
        const childItems = flattenTree(item.children, flattenedItem.path);
        flattened.push(...childItems);
      }
    });

    return flattened;
  };

  // Navigate into a folder (client-side filtering)
  const handleFolderClick = (folder: GitHubFileItem) => {
    if (!selectedBranch || !folder.path) {
      return;
    }

    const newPath = folder.path;
    const updatedHistory = [...pathHistory, newPath];
    setPathHistory(updatedHistory);

    // Filter files/folders that are direct children of the selected folder
    const folderContents = fullTreeData.filter((item: GitHubFileItem) => {
      if (!item.path) return false;

      // Item should start with the folder path
      if (!item.path.startsWith(newPath + "/")) return false;

      // Get the relative path after the folder
      const relativePath = item.path.substring(newPath.length + 1);
      const pathParts = relativePath.split("/");

      // Only show direct children (one level deep)
      return pathParts.length === 1;
    });

    // Sort: folders first, then files, both alphabetically
    const sortedFiles = folderContents.sort(
      (a: GitHubFileItem, b: GitHubFileItem) => {
        const aType = a.type || (a.children ? "dir" : "file");
        const bType = b.type || (b.children ? "dir" : "file");
        if (aType === "dir" && bType !== "dir") return -1;
        if (aType !== "dir" && bType === "dir") return 1;
        return a.name.localeCompare(b.name);
      }
    );

    setFiles(sortedFiles);
    // Clear selected file when navigating into a folder
    setSelectedFiles([]);
  };

  // Navigate back using breadcrumb (client-side filtering)
  const handleBreadcrumbClick = (pathIndex: number) => {
    if (!selectedBranch) {
      return;
    }

    // pathIndex -1 means root, otherwise use the path at that index
    const newPath = pathIndex === -1 ? "" : pathHistory[pathIndex];
    const newHistory =
      pathIndex === -1 ? [] : pathHistory.slice(0, pathIndex + 1);

    setPathHistory(newHistory);

    // Filter files/folders based on the selected path
    let filteredItems: GitHubFileItem[];

    if (!newPath) {
      // Show root level items
      filteredItems = fullTreeData.filter((item: GitHubFileItem) => {
        const pathParts = item.path?.split("/") || [];
        return pathParts.length === 1;
      });
    } else {
      // Show items in the selected folder
      filteredItems = fullTreeData.filter((item: GitHubFileItem) => {
        if (!item.path) return false;

        // Item should start with the folder path
        if (!item.path.startsWith(newPath + "/")) return false;

        // Get the relative path after the folder
        const relativePath = item.path.substring(newPath.length + 1);
        const pathParts = relativePath.split("/");

        // Only show direct children (one level deep)
        return pathParts.length === 1;
      });
    }

    // Sort: folders first, then files, both alphabetically
    const sortedFiles = filteredItems.sort(
      (a: GitHubFileItem, b: GitHubFileItem) => {
        const aType = a.type || (a.children ? "dir" : "file");
        const bType = b.type || (b.children ? "dir" : "file");
        if (aType === "dir" && bType !== "dir") return -1;
        if (aType !== "dir" && bType === "dir") return 1;
        return a.name.localeCompare(b.name);
      }
    );

    setFiles(sortedFiles);
    // Clear selected files when navigating
    setSelectedFiles([]);
  };

  // Check if a file is scannable (has allowed extension)
  const isFileScannable = (file: GitHubFileItem): boolean => {
    if (!file.name) return false;

    // Get file extension
    const fileName = file.name.toLowerCase();
    const extension = fileName.includes(".")
      ? "." + fileName.split(".").pop()
      : "";

    return ALLOWED_SCAN_EXTENSIONS.includes(extension);
  };

  // Handle file click (toggle file selection for scanning)
  const handleFileClick = (file: GitHubFileItem, e?: React.MouseEvent) => {
    // Prevent event propagation if clicking on checkbox
    if (e) {
      e.stopPropagation();
    }

    // Only select if it's actually a file (not a directory)
    const isDirectory =
      file.type === "dir" ||
      (file.children !== null &&
        file.children !== undefined &&
        Array.isArray(file.children) &&
        file.children.length > 0) ||
      file.extension === null;

    if (!isDirectory) {
      // Check if file type is supported for scanning
      if (isFileScannable(file)) {
        // Check if file is already selected
        const isSelected = selectedFiles.some((f) => f.path === file.path);

        if (isSelected) {
          // Remove file from selection
          setSelectedFiles(selectedFiles.filter((f) => f.path !== file.path));
        } else {
          // Check if max limit reached
          if (selectedFiles.length >= MAX_SELECTED_FILES) {
            showErrorToast(
              `Maximum ${MAX_SELECTED_FILES} files can be selected`,
              {
                description: `Please deselect a file before selecting another one.`,
                duration: 5000,
                descriptionClassName:
                  "text-gray-900 dark:text-gray-100 font-medium",
              }
            );
            return;
          }
          // Add file to selection
          setSelectedFiles([...selectedFiles, file]);
        }
      } else {
        // Show error for unsupported file types
        showErrorToast(`File type not supported for scanning`, {
          description: `Only ${ALLOWED_SCAN_EXTENSIONS.join(
            ", "
          )} files can be scanned. Selected file: ${file.name}`,
          duration: 6000,
          descriptionClassName: "text-gray-900 dark:text-gray-100 font-medium",
        });
      }
    }
  };

  // Remove file from selection
  const handleRemoveFile = (filePath: string) => {
    setSelectedFiles(selectedFiles.filter((f) => f.path !== filePath));
  };

  // Clear all selected files
  const handleClearAllFiles = () => {
    setSelectedFiles([]);
  };

  // Handle WCAG scan for selected files
  const handleScanFile = async () => {
    if (
      selectedFiles.length === 0 ||
      !selectedRepo ||
      !selectedBranch ||
      !githubConnectionId
    ) {
      showErrorToast("Please select at least one file, repository, and branch");
      return;
    }

    // Validate all selected files before scanning
    const invalidFiles = selectedFiles.filter((file) => !isFileScannable(file));
    if (invalidFiles.length > 0) {
      showErrorToast(`Some files are not supported for scanning`, {
        description: `Only ${ALLOWED_SCAN_EXTENSIONS.join(
          ", "
        )} files can be scanned.`,
        duration: 6000,
        descriptionClassName: "text-gray-900 dark:text-gray-100 font-medium",
      });
      return;
    }

    // Extract owner and repo from full_name (format: "owner/repo")
    const [owner, repo] = selectedRepo.full_name.split("/");
    if (!owner || !repo) {
      showErrorToast("Invalid repository format");
      return;
    }

    // Validate all files have paths
    const filePaths = selectedFiles
      .map((file) => file.path)
      .filter((path): path is string => !!path);

    if (filePaths.length !== selectedFiles.length) {
      showErrorToast("Some selected files are missing file paths");
      return;
    }

    setIsScanning(true);
    const fileCount = selectedFiles.length;
    const toastId = showLoadingToast(
      `Scanning ${fileCount} file${fileCount > 1 ? "s" : ""} for WCAG issues...`
    );

    try {
      const response = await api.post("/api/wcag/scan/files", {
        github_connection_id: githubConnectionId,
        owner: owner,
        repo: repo,
        branch: selectedBranch.name,
        file_paths: filePaths,
        generate_fixes: true,
      });

      dismissToast(toastId);

      const responseData = response.data;

      // Check for errors in scans array and show notifications
      const failedScans: any[] = [];
      if (responseData?.scans && Array.isArray(responseData.scans)) {
        const failed = responseData.scans.filter(
          (scan: any) => scan.success === false && scan.error
        );
        failedScans.push(...failed);

        // Show error toast for each failed scan with actual error message
        failedScans.forEach((scan: any) => {
          showErrorToast(`Scan failed for ${scan.file_path || "file"}`, {
            description: scan.error || "Unknown error occurred",
            duration: 6000,
            descriptionClassName:
              "text-gray-900 dark:text-gray-100 font-medium",
          });
        });
      }

      // Get scan_id from response (could be array for multiple files)
      const scanIds =
        responseData?.scan_ids || responseData?.scan_id
          ? [responseData.scan_id]
          : responseData?.data?.scan_ids ||
            (responseData?.data?.scan_id ? [responseData.data.scan_id] : []);

      // Show success message based on actual results
      const successfulScans = responseData?.successful_scans || 0;
      const failedScansCount = responseData?.failed_scans || 0;

      // Only redirect/navigate if there are successful scans
      if (successfulScans > 0 && scanIds && scanIds.length > 0) {
        // Switch to history tab
        handleTabChange("history");

        // Refresh scans list to include the new scans
        await fetchScans();

        // Open violations dialog for the first scan
        if (scanIds[0]) {
          await fetchViolations(scanIds[0]);
        }

        // Show success message with details about successful and failed scans
        let successMessage = `Successfully scanned ${successfulScans} file${
          successfulScans > 1 ? "s" : ""
        }!`;
        if (failedScansCount > 0) {
          successMessage += ` (${failedScansCount} file${
            failedScansCount > 1 ? "s" : ""
          } failed)`;
        }
        showSuccessToast(successMessage, {
          description: `WCAG scan results for ${successfulScans} file${
            successfulScans > 1 ? "s" : ""
          }`,
          descriptionClassName: "text-gray-900 dark:text-gray-100 font-medium",
        });
      } else if (successfulScans > 0) {
        // Fallback if scan_id is not in response but there are successful scans
        let successMessage = `Successfully scanned ${successfulScans} file${
          successfulScans > 1 ? "s" : ""
        }!`;
        if (failedScansCount > 0) {
          successMessage += ` (${failedScansCount} file${
            failedScansCount > 1 ? "s" : ""
          } failed)`;
        }
        showSuccessToast(successMessage, {
          description: `WCAG scan results for ${successfulScans} file${
            successfulScans > 1 ? "s" : ""
          }`,
          descriptionClassName: "text-gray-900 dark:text-gray-100 font-medium",
        });
        // Switch to history tab
        handleTabChange("history");
        // Refresh scans list
        await fetchScans();
      }
      // If all scans failed, we only show the individual error toasts above
      // No summary toast needed - the individual error messages are sufficient

      // Clear selected files after scan attempt
      setSelectedFiles([]);

      // You can handle the response data here if needed
      console.log("Scan results:", responseData);
    } catch (error: any) {
      dismissToast(toastId);
      const ghAuth = getGitHubAuthError(error);
      if (ghAuth) {
        setGitHubAuthError({
          message: ghAuth.error,
          helpUrl: ghAuth.help_url || null,
        });
        if (githubConnectionId) dispatch(setGitHubConnectionExpired(githubConnectionId));
        showErrorToast("GitHub authentication failed", {
          description: ghAuth.error,
          duration: 8000,
          descriptionClassName: "text-gray-900 dark:text-gray-100 font-medium",
        });
      } else {
        const errorMessage =
          error.response?.data?.message ||
          error.message ||
          "Failed to scan files for WCAG issues";
        showErrorToast(errorMessage);
      }
      console.error("Error scanning files:", error);
    } finally {
      setIsScanning(false);
    }
  };

  // Fetch scans for organization
  const fetchScans = async () => {
    setIsLoadingScans(true);
    setScansError(null);

    try {
      // Build query parameters (WCAG/508: use org GitHub user_id when user_id filter is empty, not logged-in user id)
      const params = new URLSearchParams();
      const effectiveUserId = filters.user_id || orgGitHubUserId || "";
      Object.entries(filters).forEach(([key, value]) => {
        if (key === "user_id") {
          if (effectiveUserId) params.append(key, effectiveUserId);
        } else if (value && value !== "") {
          params.append(key, value.toString());
        }
      });
      params.append("limit", limit.toString());
      params.append("offset", ((currentPage - 1) * limit).toString());

      const { data } = await api.get<WCAGScansResponse>(
        `/api/wcag/scans/organization/${organizationId}?${params.toString()}`
      );

      if (data.success) {
        setScans(data.scans || []);
        setTotalScans(data.total || 0);
        setGitHubAuthError(null);
      } else {
        setScansError("Failed to fetch scans");
        setScans([]);
      }
    } catch (error: any) {
      console.error("Error fetching scans:", error);
      const ghAuth = getGitHubAuthError(error);
      if (ghAuth) {
        setScansError(ghAuth.error);
        setGitHubAuthError({
          message: ghAuth.error,
          helpUrl: ghAuth.help_url || null,
        });
        if (githubConnectionId) dispatch(setGitHubConnectionExpired(githubConnectionId));
      } else {
        const errorMessage =
          error.response?.data?.error || error.message || "Failed to fetch scans";
        setScansError(errorMessage);
      }
      setScans([]);
    } finally {
      setIsLoadingScans(false);
    }
  };

  // Delete scan
  const handleDeleteScan = async (scanId: string) => {
    setIsDeleting(true);
    const toastId = showLoadingToast("Deleting scan...");

    try {
      const { data } = await api.delete(`/api/wcag/scan/${scanId}`);

      if (data.success) {
        dismissToast(toastId);
        showSuccessToast("Scan deleted successfully");
        setDeleteConfirmOpen(false);
        setScanToDelete(null);
        // Refresh scans list
        await fetchScans();
      } else {
        throw new Error(data.error || "Failed to delete scan");
      }
    } catch (error: any) {
      dismissToast(toastId);
      const errorMessage =
        error.response?.data?.error || error.message || "Failed to delete scan";
      showErrorToast(errorMessage);
    } finally {
      setIsDeleting(false);
    }
  };

  // Handle filter change
  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
    setCurrentPage(1); // Reset to first page when filter changes
  };

  // Reset filters
  const resetFilters = () => {
    setFilters({
      user_id: "",
      github_connection_id: "",
      repository: "",
      file_path: "",
      status: "",
      min_violations: "",
      impact: "",
      wcag_level: "",
      date_from: "",
      date_to: "",
      sort_by: "created_at",
      sort_order: "desc",
    });
    setCurrentPage(1);
  };

  // Fetch violations for a scan
  const fetchViolations = async (scanId: string) => {
    setIsLoadingViolations(true);
    setViolationsError(null);
    setSelectedScanId(scanId);
    setViolationsOpen(true);

    try {
      const { data } = await api.get<WCAGViolationsResponse>(
        `/api/wcag/scan/${scanId}/violations`
      );

      if (data.success) {
        setViolations(data.violations || []);
      } else {
        setViolationsError("Failed to fetch violations");
        setViolations([]);
      }
    } catch (error: any) {
      console.error("Error fetching violations:", error);
      const errorMessage =
        error.response?.data?.error ||
        error.message ||
        "Failed to fetch violations";
      setViolationsError(errorMessage);
      setViolations([]);
    } finally {
      setIsLoadingViolations(false);
    }
  };

  // Generate fixes for all violations
  const generateAllFixes = async () => {
    if (!selectedScanId) return;

    setIsGeneratingFixes(true);
    setFixGenerationResponse(null);
    const toastId = showLoadingToast("Generating fixes for all violations...");

    try {
      const { data } = await api.post<GenerateFixesResponse>(
        `/api/wcag/scan/${selectedScanId}/generate-fixes`,
        {}
      );

      if (data.success) {
        dismissToast(toastId);
        showSuccessToast(
          `Generated fixes for ${data.fixes_generated} violations`,
          {
            description: `Successfully generated code fixes using AI`,
            descriptionClassName:
              "text-gray-900 dark:text-gray-100 font-medium",
          }
        );
        // Update violations with fixes
        setViolations(data.violations || []);
        // Store response for display
        setFixGenerationResponse({
          type: "all",
          success: true,
          message: `Successfully generated fixes for ${data.fixes_generated} out of ${data.total_violations} violations`,
          data: {
            scan_id: data.scan_id,
            fixes_generated: data.fixes_generated,
            total_violations: data.total_violations,
            violations: data.violations,
          },
        });
      } else {
        throw new Error("Failed to generate fixes");
      }
    } catch (error: any) {
      dismissToast(toastId);
      const errorMessage =
        error.response?.data?.error ||
        error.message ||
        "Failed to generate fixes";
      showErrorToast(errorMessage);
      setFixGenerationResponse({
        type: "all",
        success: false,
        message: errorMessage,
        data: error.response?.data || null,
      });
      console.error("Error generating fixes:", error);
    } finally {
      setIsGeneratingFixes(false);
    }
  };

  // Generate fix for a single violation
  const generateSingleFix = async (violationId: string) => {
    if (!selectedScanId) return;

    setGeneratingFixFor(violationId);
    setFixGenerationResponse(null);
    const toastId = showLoadingToast("Generating fix for violation...");

    try {
      const { data } = await api.post<GenerateSingleFixResponse>(
        `/api/wcag/scan/${selectedScanId}/violation/${violationId}/generate-fix`
      );

      if (data.success && data.violation) {
        dismissToast(toastId);
        showSuccessToast("Fix generated successfully", {
          description: "AI-generated code fix is ready",
          descriptionClassName: "text-gray-900 dark:text-gray-100 font-medium",
        });
        // Update the specific violation with the fix and full response data
        setViolations((prev) =>
          prev.map((v) =>
            v.violation_id === violationId
              ? {
                  ...v,
                  code_fix: data.violation.code_fix,
                  // Store the full API response for this violation
                  fixResponse: {
                    success: true,
                    violation: data.violation,
                    generated_at: new Date().toISOString(),
                  },
                  // Store ticket_details if available
                  ticket_details: data.ticket_details,
                }
              : v
          )
        );
        // Clear the global fix response since it's now shown inline
        setFixGenerationResponse(null);
      } else {
        throw new Error("Failed to generate fix");
      }
    } catch (error: any) {
      dismissToast(toastId);
      const errorMessage =
        error.response?.data?.error ||
        error.message ||
        "Failed to generate fix";
      showErrorToast(errorMessage);
      setFixGenerationResponse({
        type: "single",
        success: false,
        message: errorMessage,
        data: error.response?.data || null,
      });
      console.error("Error generating fix:", error);
    } finally {
      setGeneratingFixFor(null);
    }
  };

  // Update violation status
  const updateViolationStatus = async (
    violationId: string,
    newStatus: "open" | "in_progress" | "fixed" | "ignored"
  ) => {
    if (!selectedScanId) return;

    setUpdatingStatusFor(violationId);
    const toastId = showLoadingToast("Updating violation status...");

    try {
      const { data } = await api.put<{
        success: boolean;
        message: string;
        violation: WCAGViolationWithFix;
      }>(`/api/wcag/scan/${selectedScanId}/violation/${violationId}/status`, {
        status: newStatus,
      });

      if (data.success && data.violation) {
        dismissToast(toastId);
        showSuccessToast("Status updated successfully");
        // Update the violation in the list
        setViolations((prev) =>
          prev.map((v) =>
            v.violation_id === violationId
              ? { ...v, status: data.violation.status }
              : v
          )
        );
      } else {
        throw new Error("Failed to update status");
      }
    } catch (error: any) {
      dismissToast(toastId);
      const errorMessage =
        error.response?.data?.error ||
        error.message ||
        "Failed to update violation status";
      showErrorToast(errorMessage);
    } finally {
      setUpdatingStatusFor(null);
    }
  };

  // Open Jira ticket dialog
  const openJiraTicketDialog = (violation: WCAGViolationWithFix) => {
    // Use existing ticket_details if available, otherwise construct from violation data
    let ticketDetails: JiraTicketDetails;

    if (violation.ticket_details) {
      ticketDetails = violation.ticket_details;
    } else {
      // Construct ticket_details from violation data
      const labels = [
        "wcag",
        "accessibility",
        `wcag-${violation.wcag_level.toLowerCase()}`,
        violation.impact,
        violation.rule_id,
      ];

      // Build summary: [WCAG Level] rule_id: description - file:line
      const filePath = violation.html
        ? violation.html.match(/<[^>]+>/)?.[0] || ""
        : "";
      const fileName = filePath
        ? filePath.split("/").pop()?.replace(/[<>]/g, "") || "unknown"
        : "unknown";
      const summary = `[WCAG ${violation.wcag_level}] ${violation.rule_id}: ${violation.description} - ${fileName}:${violation.line_number}`;

      // Build description
      const description = `=== WCAG Accessibility Violation ===

*Rule:* ${violation.rule_id}
*Impact:* ${violation.impact}
*WCAG Level:* ${violation.wcag_level} (${violation.wcag_criterion})

*Description:*
${violation.description}

*Location:*
• Line: ${violation.line_number}
${violation.html ? `• HTML Element: ${violation.html}` : ""}

*Failure Summary:*
${violation.failure_summary}

${
  violation.fix_suggestions && violation.fix_suggestions.length > 0
    ? `*Fix Suggestions:*\n${violation.fix_suggestions
        .map((s) => `• ${s}`)
        .join("\n")}`
    : ""
}

${
  violation.wcag_tags && violation.wcag_tags.length > 0
    ? `*WCAG Tags:*\n${violation.wcag_tags.join(", ")}`
    : ""
}

---
*Generated:* ${new Date().toISOString()}`;

      ticketDetails = {
        description: description,
        issue_type: "Bug",
        labels: labels,
        priority:
          violation.impact === "critical"
            ? "Highest"
            : violation.impact === "serious"
            ? "High"
            : "Medium",
        project_key: "BBTA", // Default project key, can be made configurable
        summary: summary,
      };
    }

    setJiraTicketDetails(ticketDetails);
    setCurrentViolationId(violation.violation_id);
    setJiraTicketDialogOpen(true);
    // Reset user selection when opening dialog
    setSelectedJiraUser(null);
    setUserSearchQuery("");
    setIsUserDropdownOpen(false);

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

  const openServiceNowDialog = (violation: WCAGViolationWithFix) => {
    let ticketDetails: ServiceNowTicketDetails;
    if (violation.ticket_details) {
      const td = violation.ticket_details;
      ticketDetails = {
        summary: td.summary ?? "",
        project_key: td.project_key ?? "BBTA",
        issue_type: td.issue_type ?? "Bug",
        priority: td.priority ?? "High",
        labels: Array.isArray(td.labels) ? td.labels : [],
        description: td.description ?? "",
      };
    } else {
      const labels = [
        "wcag",
        "accessibility",
        `wcag-${violation.wcag_level.toLowerCase()}`,
        violation.impact,
        violation.rule_id,
      ];
      const filePath = violation.html
        ? violation.html.match(/<[^>]+>/)?.[0] || ""
        : "";
      const fileName = filePath
        ? filePath.split("/").pop()?.replace(/[<>]/g, "") || "unknown"
        : "unknown";
      const summary = `[WCAG ${violation.wcag_level}] ${violation.rule_id}: ${violation.description} - ${fileName}:${violation.line_number}`;
      const description = `=== WCAG Accessibility Violation ===

*Rule:* ${violation.rule_id}
*Impact:* ${violation.impact}
*WCAG Level:* ${violation.wcag_level} (${violation.wcag_criterion})

*Description:*
${violation.description}

*Location:*
• Line: ${violation.line_number}
${violation.html ? `• HTML Element: ${violation.html}` : ""}

*Failure Summary:*
${violation.failure_summary}

${
  violation.fix_suggestions && violation.fix_suggestions.length > 0
    ? `*Fix Suggestions:*\n${violation.fix_suggestions
        .map((s) => `• ${s}`)
        .join("\n")}`
    : ""
}

${
  violation.wcag_tags && violation.wcag_tags.length > 0
    ? `*WCAG Tags:*\n${violation.wcag_tags.join(", ")}`
    : ""
}

---
*Generated:* ${new Date().toISOString()}`;
      ticketDetails = {
        description,
        issue_type: "Bug",
        labels,
        priority:
          violation.impact === "critical"
            ? "Highest"
            : violation.impact === "serious"
            ? "High"
            : "Medium",
        project_key: "BBTA",
        summary,
      };
    }
    setServiceNowTicketDetails(ticketDetails);
    setCurrentViolationId(violation.violation_id);
    setServiceNowDialogOpen(true);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isUserDropdownOpen &&
        !(event.target as Element).closest(".relative")
      ) {
        setIsUserDropdownOpen(false);
      }
    };

    if (isUserDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, [isUserDropdownOpen]);

  // Copy code to clipboard
  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showSuccessToast(`Copied ${label} to clipboard`);
    } catch (error) {
      showErrorToast("Failed to copy to clipboard");
    }
  };

  // Close violations modal
  const closeViolationsModal = () => {
    setViolationsOpen(false);
    setSelectedScanId(null);
    setViolations([]);
    setViolationsError(null);
    setFixGenerationResponse(null);
  };

  // Get impact color
  const getImpactColor = (impact: string) => {
    switch (impact) {
      case "critical":
        return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300 border-red-300";
      case "serious":
        return "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300 border-orange-300";
      case "moderate":
        return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300 border-yellow-300";
      case "minor":
        return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 border-blue-300";
      default:
        return "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-300 border-gray-300";
    }
  };

  // Get WCAG level color
  const getWCAGLevelColor = (level: string) => {
    switch (level) {
      case "AAA":
        return "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 border-purple-300";
      case "AA":
        return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 border-blue-300";
      case "A":
        return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 border-green-300";
      default:
        return "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-300 border-gray-300";
    }
  };

  /** Get ServiceNow incident URL from details (API uses servicenow_incident_url or incident_url) */
  const getServiceNowIncidentUrl = (
    details: WCAGViolationWithFix["servicenow_incident_details"]
  ): string | undefined =>
    details?.servicenow_incident_url ?? details?.incident_url;

  // Fetch scans when tab changes to history or when page changes
  useEffect(() => {
    if (activeTab === "history") {
      fetchScans();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, currentPage]);

  // Auto-fetch when filters change (debounced)
  useEffect(() => {
    if (activeTab === "history") {
      const timer = setTimeout(() => {
        fetchScans();
      }, 500);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  return (
    <div className='w-full'>
      <Tabs
        value={activeTab}
        onValueChange={(value) => handleTabChange(value as "scan" | "history")}
        className='w-full'
      >
        <PageHeader
          title='CI/CD'
          description='Run accessibility and compliance checks as part of your CI/CD pipeline'
          tabs={
            <TabsList className='grid w-full grid-cols-2 lg:w-auto lg:inline-grid'>
              <TabsTrigger value='scan'>
                <Scan className='w-4 h-4 mr-2' />
                <span className='hidden sm:inline'>Scan Files</span>
                <span className='sm:hidden'>Scan</span>
              </TabsTrigger>
              <TabsTrigger value='history'>
                <History className='w-4 h-4 mr-2' />
                <span className='hidden sm:inline'>Scan History</span>
                <span className='sm:hidden'>History</span>
              </TabsTrigger>
            </TabsList>
          }
        />

        <TabsContent value='scan' className='mt-0'>
          <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6'>
            {/* GitHub auth error (401 INVALID_JWT – re-upload private key) */}
            {githubAuthError && (
              <Alert variant='destructive' className='border-red-200 dark:border-red-800'>
                <AlertCircle className='h-4 w-4' />
                <AlertTitle>GitHub authentication failed</AlertTitle>
                <AlertDescription>
                  <p className='mb-2'>{githubAuthError.message}</p>
                  {githubAuthError.helpUrl && (
                    <a
                      href={githubAuthError.helpUrl}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='inline-flex items-center gap-1 text-sm font-medium underline hover:no-underline'
                    >
                      Re-upload private key (GitHub Docs)
                      <ExternalLink className='w-3 h-3' />
                    </a>
                  )}
                </AlertDescription>
              </Alert>
            )}

            {/* GitHub Connector Not Connected Message - Only show after loading is complete */}
            {!isLoadingConnectorData && !isGitHubConnected && (
              <Card className='p-6 border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-900/20'>
                <div className='flex items-start gap-3'>
                  <AlertTriangle className='w-5 h-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5' />
                  <div className='flex-1'>
                    <h3 className='text-sm font-semibold text-yellow-800 dark:text-yellow-200 mb-1'>
                      GitHub Connector Not Connected
                    </h3>
                    <p className='text-sm text-yellow-700 dark:text-yellow-300'>
                      The GitHub connector is not connected. This feature will
                      not work until you connect your GitHub account. Please
                      connect the GitHub connector in the Connectors page to use
                      this feature.
                    </p>
                    <Button
                      onClick={() => navigate("/connectors")}
                      variant='outline'
                      size='sm'
                      className='mt-3 border-yellow-300 dark:border-yellow-700 text-yellow-800 dark:text-yellow-200 hover:bg-yellow-100 dark:hover:bg-yellow-900/40'
                    >
                      <GitBranch className='w-4 h-4 mr-2' />
                      Go to Connectors
                    </Button>
                  </div>
                </div>
              </Card>
            )}

            {/* GitHub Repositories - Only show if connected */}
            {isGitHubConnected && (
              <Card className='p-6'>
                <div className='flex items-center justify-between mb-6'>
                  <h2 className='flex items-center gap-2'>
                    <GitBranch className='w-5 h-5' />
                    Connected GitHub Repositories
                    {repositories.length > 0 && (
                      <span className='text-sm font-normal text-muted-foreground ml-2'>
                        ({repositories.length})
                      </span>
                    )}
                  </h2>
                </div>

                {isLoadingRepos ? (
                  <div className='flex items-center justify-center py-12'>
                    <Loader2 className='w-6 h-6 animate-spin text-brand-blue mr-2' />
                    <span className='text-sm text-muted-foreground'>
                      Loading repositories...
                    </span>
                  </div>
                ) : repoError ? (
                  <div className='flex items-center gap-2 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg'>
                    <AlertCircle className='w-5 h-5 text-red-600' />
                    <span className='text-sm text-red-600'>{repoError}</span>
                  </div>
                ) : repositories.length === 0 ? (
                  <div className='text-center py-12 text-muted-foreground'>
                    <p>No repositories found.</p>
                  </div>
                ) : (
                  <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
                    {repositories.map((repo) => (
                      <div
                        key={repo.id}
                        onClick={() => handleRepoClick(repo)}
                        className={`p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors cursor-pointer ${
                          selectedRepo?.id === repo.id
                            ? "ring-2 ring-brand-blue bg-blue-50 dark:bg-blue-900/20"
                            : ""
                        }`}
                      >
                        <div className='flex items-start justify-between mb-2'>
                          <div className='flex-1 min-w-0'>
                            <h3 className='font-medium text-sm truncate'>
                              {repo.name}
                            </h3>
                            {repo.full_name && (
                              <p className='text-xs text-muted-foreground truncate mt-0.5'>
                                {repo.full_name}
                              </p>
                            )}
                          </div>
                          {repo.private && (
                            <span className='ml-2 px-2 py-0.5 text-xs bg-gray-200 dark:bg-gray-700 rounded flex-shrink-0'>
                              Private
                            </span>
                          )}
                        </div>
                        {repo.description && (
                          <p className='text-xs text-muted-foreground mb-2 line-clamp-2'>
                            {repo.description}
                          </p>
                        )}
                        <div className='flex items-center gap-4 text-xs text-muted-foreground'>
                          {repo.language && (
                            <span className='flex items-center gap-1'>
                              <span className='w-2 h-2 rounded-full bg-blue-500'></span>
                              {repo.language}
                            </span>
                          )}
                          {repo.default_branch && (
                            <span className='flex items-center gap-1'>
                              <GitBranch className='w-3 h-3' />
                              {repo.default_branch}
                            </span>
                          )}
                        </div>
                        <div className='flex items-center justify-between mt-2'>
                          {repo.html_url && (
                            <a
                              href={repo.html_url}
                              target='_blank'
                              rel='noopener noreferrer'
                              onClick={(e) => e.stopPropagation()}
                              className='text-xs text-brand-blue hover:underline'
                            >
                              View on GitHub →
                            </a>
                          )}
                          <ChevronRight
                            className={`w-4 h-4 text-muted-foreground transition-transform ${
                              selectedRepo?.id === repo.id ? "rotate-90" : ""
                            }`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Branches Section - Show when a repo is selected */}
                {selectedRepo && (
                  <Card className='p-6 mt-6'>
                    <div className='flex items-center justify-between mb-6'>
                      <h3 className='flex items-center gap-2'>
                        <GitBranch className='w-5 h-5' />
                        Branches for {selectedRepo.name}
                      </h3>
                      <button
                        onClick={() => {
                          setSelectedRepo(null);
                          setBranches([]);
                          setSelectedBranch(null);
                          setFiles([]);
                          setPathHistory([]);
                          setFullTreeData([]);
                          setBranchError(null);
                          setFileError(null);
                        }}
                        className='p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded'
                        aria-label='Close branches'
                      >
                        <X className='w-4 h-4' />
                      </button>
                    </div>

                    {isLoadingBranches ? (
                      <div className='flex items-center justify-center py-12'>
                        <Loader2 className='w-6 h-6 animate-spin text-brand-blue mr-2' />
                        <span className='text-sm text-muted-foreground'>
                          Loading branches...
                        </span>
                      </div>
                    ) : branchError ? (
                      <div className='flex items-center gap-2 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg'>
                        <AlertCircle className='w-5 h-5 text-red-600' />
                        <span className='text-sm text-red-600'>
                          {branchError}
                        </span>
                      </div>
                    ) : branches.length === 0 ? (
                      <div className='text-center py-12 text-muted-foreground'>
                        <p>No branches found.</p>
                      </div>
                    ) : (
                      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3'>
                        {branches.map((branch, index) => (
                          <div
                            key={branch.name || index}
                            onClick={() => handleBranchClick(branch)}
                            className={`p-3 border rounded-lg bg-gray-50 dark:bg-gray-900/50 hover:bg-gray-100 dark:hover:bg-gray-800/50 transition-colors cursor-pointer ${
                              selectedBranch?.name === branch.name
                                ? "ring-2 ring-brand-blue bg-blue-50 dark:bg-blue-900/20"
                                : ""
                            }`}
                          >
                            <div className='flex items-center gap-2'>
                              <GitBranch className='w-4 h-4 text-muted-foreground' />
                              <span className='font-medium text-sm'>
                                {branch.name}
                              </span>
                              {branch.name === selectedRepo.default_branch && (
                                <span className='px-2 py-0.5 text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded'>
                                  Default
                                </span>
                              )}
                              {branch.protected && (
                                <span className='px-2 py-0.5 text-xs bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 rounded'>
                                  Protected
                                </span>
                              )}
                            </div>
                            {branch.commit?.sha && (
                              <p className='text-xs text-muted-foreground mt-1 font-mono truncate'>
                                {branch.commit.sha.substring(0, 7)}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Files & Folders Section - Show when a branch is selected */}
                    {selectedBranch && (
                      <Card className='p-6 mt-6'>
                        <div className='flex items-center justify-between mb-4'>
                          <h4 className='flex items-center gap-2'>
                            <File className='w-4 h-4' />
                            Files & Folders for {selectedBranch.name}
                            {selectedFiles.length > 0 && (
                              <Badge variant='secondary' className='ml-2'>
                                {selectedFiles.length} selected
                              </Badge>
                            )}
                          </h4>
                          <div className='flex items-center gap-2'>
                            {/* Scan Button - Show when files are selected (hidden for auditor view-only) */}
                            {pagePerms.canCreate && selectedFiles.length > 0 && (
                              <Button
                                onClick={handleScanFile}
                                disabled={isScanning}
                                className='bg-brand-blue hover:bg-brand-blue/90 text-white'
                                size='sm'
                              >
                                {isScanning ? (
                                  <>
                                    <Loader2 className='w-4 h-4 mr-2 animate-spin' />
                                    Scanning...
                                  </>
                                ) : (
                                  <>
                                    <Scan className='w-4 h-4 mr-2' />
                                    Scan {selectedFiles.length} File
                                    {selectedFiles.length > 1 ? "s" : ""}
                                  </>
                                )}
                              </Button>
                            )}
                            <button
                              onClick={() => {
                                setSelectedBranch(null);
                                setFiles([]);
                                setPathHistory([]);
                                setFullTreeData([]);
                                setFileError(null);
                                setSelectedFiles([]);
                              }}
                              className='p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded'
                              aria-label='Close files'
                            >
                              <X className='w-4 h-4' />
                            </button>
                          </div>
                        </div>

                        {/* Selected Files List */}
                        {selectedFiles.length > 0 && (
                          <div className='mb-4 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg'>
                            <div className='flex items-center justify-between mb-2'>
                              <div className='flex items-center gap-2'>
                                <span className='text-sm font-medium text-blue-900 dark:text-blue-100'>
                                  Selected Files ({selectedFiles.length}/
                                  {MAX_SELECTED_FILES})
                                </span>
                              </div>
                              <Button
                                variant='ghost'
                                size='sm'
                                onClick={handleClearAllFiles}
                                className='text-xs h-7'
                              >
                                Clear All
                              </Button>
                            </div>
                            <div className='flex flex-wrap gap-2'>
                              {selectedFiles.map((file) => (
                                <Badge
                                  key={file.path}
                                  variant='secondary'
                                  className='flex items-center gap-1 pr-1 bg-blue-100 dark:bg-blue-900/40 text-blue-900 dark:text-blue-100'
                                >
                                  <span className='truncate max-w-[200px]'>
                                    {file.name}
                                  </span>
                                  <button
                                    onClick={() =>
                                      handleRemoveFile(file.path || "")
                                    }
                                    className='ml-1 hover:bg-blue-200 dark:hover:bg-blue-800 rounded-full p-0.5'
                                    aria-label={`Remove ${file.name}`}
                                  >
                                    <X className='w-3 h-3' />
                                  </button>
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Info about supported file types */}
                        <div className='mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg'>
                          <div className='flex items-start gap-2'>
                            <Info className='w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5' />
                            <div className='flex-1'>
                              <p className='text-xs font-medium text-blue-900 dark:text-blue-100 mb-1'>
                                Supported file types for scanning:
                              </p>
                              <div className='flex flex-wrap gap-2 mb-2'>
                                {ALLOWED_SCAN_EXTENSIONS.map((ext) => (
                                  <Badge
                                    key={ext}
                                    variant='outline'
                                    className='text-xs bg-white dark:bg-gray-800 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300'
                                  >
                                    {ext}
                                  </Badge>
                                ))}
                              </div>
                              <p className='text-xs text-blue-800 dark:text-blue-200'>
                                You can select up to {MAX_SELECTED_FILES} files
                                at once. Click on files or use checkboxes to
                                select multiple files for scanning.
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Breadcrumb Navigation */}
                        {pathHistory.length > 0 && (
                          <div className='flex items-center gap-1 mb-4 pb-4 border-b flex-wrap'>
                            <button
                              onClick={() => handleBreadcrumbClick(-1)}
                              className='text-sm text-brand-blue hover:underline flex items-center gap-1'
                            >
                              <ChevronLeft className='w-3 h-3' />
                              Root
                            </button>
                            {pathHistory.map((path, index) => {
                              const pathParts = path.split("/");
                              const displayName =
                                pathParts[pathParts.length - 1];
                              return (
                                <div
                                  key={index}
                                  className='flex items-center gap-1'
                                >
                                  <span className='text-muted-foreground'>
                                    /
                                  </span>
                                  <button
                                    onClick={() => handleBreadcrumbClick(index)}
                                    className='text-sm text-brand-blue hover:underline'
                                  >
                                    {displayName}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {isLoadingFiles ? (
                          <div className='flex items-center justify-center py-12'>
                            <Loader2 className='w-6 h-6 animate-spin text-brand-blue mr-2' />
                            <span className='text-sm text-muted-foreground'>
                              Loading files...
                            </span>
                          </div>
                        ) : fileError ? (
                          <div className='flex items-center gap-2 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg'>
                            <AlertCircle className='w-5 h-5 text-red-600' />
                            <span className='text-sm text-red-600'>
                              {fileError}
                            </span>
                          </div>
                        ) : files.length === 0 ? (
                          <div className='text-center py-12 text-muted-foreground'>
                            <p>No files or folders found.</p>
                          </div>
                        ) : (
                          <div className='border rounded-lg overflow-hidden'>
                            <div className='divide-y divide-gray-200 dark:divide-gray-800'>
                              {files.map((item, index) => {
                                // Determine if it's a directory or file
                                const isDirectory =
                                  item.type === "dir" ||
                                  (item.children !== null &&
                                    item.children !== undefined &&
                                    Array.isArray(item.children) &&
                                    item.children.length > 0) ||
                                  item.extension === null;

                                // Check if file is scannable
                                const isScannable =
                                  !isDirectory && isFileScannable(item);

                                const isSelected =
                                  !isDirectory &&
                                  selectedFiles.some(
                                    (f) => f.path === item.path
                                  );

                                return (
                                  <div
                                    key={item.path || index}
                                    onClick={() =>
                                      isDirectory
                                        ? handleFolderClick(item)
                                        : handleFileClick(item)
                                    }
                                    className={`flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors ${
                                      isDirectory
                                        ? "cursor-pointer"
                                        : "cursor-pointer"
                                    } ${
                                      !isDirectory && isSelected
                                        ? "bg-blue-50 dark:bg-blue-900/20 ring-2 ring-brand-blue"
                                        : ""
                                    } ${
                                      !isDirectory && !isScannable
                                        ? "opacity-60"
                                        : ""
                                    }`}
                                  >
                                    {!isDirectory && isScannable && (
                                      <Checkbox
                                        checked={isSelected}
                                        onCheckedChange={() =>
                                          handleFileClick(item)
                                        }
                                        onClick={(e) => e.stopPropagation()}
                                        className='flex-shrink-0'
                                      />
                                    )}
                                    {isDirectory ? (
                                      <Folder className='w-5 h-5 text-blue-500 flex-shrink-0' />
                                    ) : (
                                      <File className='w-5 h-5 text-gray-400 flex-shrink-0' />
                                    )}
                                    <div className='flex-1 min-w-0'>
                                      <div className='flex items-center gap-2 flex-wrap'>
                                        <span className='font-medium text-sm truncate'>
                                          {item.name}
                                        </span>
                                        {!isDirectory && isScannable && (
                                          <Badge
                                            variant='outline'
                                            className='text-xs bg-green-50 dark:bg-green-900/20 border-green-300 dark:border-green-700 text-green-700 dark:text-green-300'
                                          >
                                            Scannable
                                          </Badge>
                                        )}
                                        {!isDirectory && item.size && (
                                          <span className='text-xs text-muted-foreground'>
                                            {(item.size / 1024).toFixed(2)} KB
                                          </span>
                                        )}
                                      </div>
                                      {item.path && item.path !== item.name && (
                                        <p className='text-xs text-muted-foreground truncate mt-0.5'>
                                          {item.path}
                                        </p>
                                      )}
                                    </div>
                                    {isDirectory && (
                                      <ChevronRight className='w-4 h-4 text-muted-foreground flex-shrink-0' />
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </Card>
                    )}
                  </Card>
                )}
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value='history' className='mt-0'>
          <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6'>
            <Card className='p-6'>
              <div className='flex items-center justify-between mb-6'>
                <h2 className='text-2xl font-semibold'>Scan History</h2>
                <div className='flex items-center gap-2'>
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={() => setShowFilters(!showFilters)}
                  >
                    <Filter className='w-4 h-4 mr-2' />
                    Filters
                    {showFilters ? (
                      <ChevronUp className='w-4 h-4 ml-2' />
                    ) : (
                      <ChevronDown className='w-4 h-4 ml-2' />
                    )}
                  </Button>
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={() => {
                      resetFilters();
                      fetchScans();
                    }}
                  >
                    Reset
                  </Button>
                </div>
              </div>

              {/* Filters Section */}
              {showFilters && (
                <Card className='p-4 mb-6 bg-gray-50 dark:bg-gray-900/50'>
                  <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
                    <div>
                      <label className='text-sm font-medium mb-1 block'>
                        Repository
                      </label>
                      <Input
                        placeholder='Filter by repository'
                        value={filters.repository}
                        onChange={(e) =>
                          handleFilterChange("repository", e.target.value)
                        }
                        className='w-full'
                      />
                    </div>
                    <div>
                      <label className='text-sm font-medium mb-1 block'>
                        File Path
                      </label>
                      <Input
                        placeholder='Filter by file path'
                        value={filters.file_path}
                        onChange={(e) =>
                          handleFilterChange("file_path", e.target.value)
                        }
                        className='w-full'
                      />
                    </div>
                    <div>
                      <label className='text-sm font-medium mb-1 block'>
                        Impact
                      </label>
                      <select
                        value={filters.impact}
                        onChange={(e) =>
                          handleFilterChange("impact", e.target.value)
                        }
                        className='w-full px-3 py-2 border rounded-md bg-background'
                      >
                        <option value=''>All</option>
                        <option value='critical'>Critical</option>
                        <option value='serious'>Serious</option>
                        <option value='moderate'>Moderate</option>
                        <option value='minor'>Minor</option>
                      </select>
                    </div>
                    <div>
                      <label className='text-sm font-medium mb-1 block'>
                        WCAG Level
                      </label>
                      <select
                        value={filters.wcag_level}
                        onChange={(e) =>
                          handleFilterChange("wcag_level", e.target.value)
                        }
                        className='w-full px-3 py-2 border rounded-md bg-background'
                      >
                        <option value=''>All</option>
                        <option value='A'>A</option>
                        <option value='AA'>AA</option>
                        <option value='AAA'>AAA</option>
                      </select>
                    </div>
                    <div>
                      <label className='text-sm font-medium mb-1 block'>
                        Min Violations
                      </label>
                      <Input
                        type='number'
                        placeholder='Minimum violations'
                        value={filters.min_violations}
                        onChange={(e) =>
                          handleFilterChange("min_violations", e.target.value)
                        }
                        className='w-full'
                      />
                    </div>
                    <div>
                      <label className='text-sm font-medium mb-1 block'>
                        Sort By
                      </label>
                      <select
                        value={filters.sort_by}
                        onChange={(e) =>
                          handleFilterChange("sort_by", e.target.value)
                        }
                        className='w-full px-3 py-2 border rounded-md bg-background'
                      >
                        <option value='created_at'>Date</option>
                        <option value='total_violations'>Violations</option>
                        <option value='file_path'>File Path</option>
                      </select>
                    </div>
                    <div>
                      <label className='text-sm font-medium mb-1 block'>
                        Sort Order
                      </label>
                      <select
                        value={filters.sort_order}
                        onChange={(e) =>
                          handleFilterChange(
                            "sort_order",
                            e.target.value as "asc" | "desc"
                          )
                        }
                        className='w-full px-3 py-2 border rounded-md bg-background'
                      >
                        <option value='desc'>Descending</option>
                        <option value='asc'>Ascending</option>
                      </select>
                    </div>
                  </div>
                </Card>
              )}

              {/* Scans List */}
              {isLoadingScans ? (
                <div className='border rounded-lg overflow-hidden'>
                  <div className='overflow-x-auto'>
                    <TableSkeleton columns={7} rows={5} />
                  </div>
                </div>
              ) : scansError ? (
                <div className='flex items-center gap-2 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg'>
                  <AlertCircle className='w-5 h-5 text-red-600' />
                  <span className='text-sm text-red-600'>{scansError}</span>
                </div>
              ) : scans.length === 0 ? (
                <div className='text-center py-12 text-muted-foreground'>
                  <p>No scans found.</p>
                </div>
              ) : (
                <>
                  <div className='mb-4 text-sm text-muted-foreground'>
                    Showing {scans.length} of {totalScans} scans
                  </div>
                  <div className='border rounded-lg overflow-hidden'>
                    <div className='overflow-x-auto'>
                      <table className='w-full'>
                        <thead className='bg-gray-50 dark:bg-gray-900/50 border-b'>
                          <tr>
                            <th className='px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider'>
                              File Path
                            </th>
                            <th className='px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider'>
                              Violations
                            </th>
                            <th className='px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider'>
                              Impact
                            </th>
                            <th className='px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider'>
                              WCAG Level
                            </th>
                            <th className='px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider'>
                              Passes
                            </th>
                            <th className='px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider'>
                              Scan Time
                            </th>
                            <th className='px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider'>
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody className='bg-white dark:bg-gray-950 divide-y divide-gray-200 dark:divide-gray-800'>
                          {scans.map((scan, index) => (
                            <motion.tr
                              key={scan.scan_id}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: index * 0.05 }}
                              className='hover:bg-gray-50 dark:hover:bg-gray-900/50'
                            >
                              <td className='px-4 py-3 text-sm'>
                                <div className='font-medium text-gray-900 dark:text-gray-100'>
                                  {scan.file_path}
                                </div>
                              </td>
                              <td className='px-4 py-3 text-sm'>
                                <Badge
                                  variant='outline'
                                  className={
                                    scan.total_violations > 10
                                      ? "bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 border-red-300"
                                      : scan.total_violations > 5
                                      ? "bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300 border-yellow-300"
                                      : "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 border-green-300"
                                  }
                                >
                                  {scan.total_violations}
                                </Badge>
                              </td>
                              <td className='px-4 py-3 text-sm'>
                                <div className='flex flex-col gap-1'>
                                  {scan.by_impact.critical > 0 && (
                                    <Badge className='bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300 border-0 text-xs'>
                                      Critical: {scan.by_impact.critical}
                                    </Badge>
                                  )}
                                  {scan.by_impact.serious > 0 && (
                                    <Badge className='bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300 border-0 text-xs'>
                                      Serious: {scan.by_impact.serious}
                                    </Badge>
                                  )}
                                  {scan.by_impact.moderate > 0 && (
                                    <Badge className='bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300 border-0 text-xs'>
                                      Moderate: {scan.by_impact.moderate}
                                    </Badge>
                                  )}
                                  {scan.by_impact.minor > 0 && (
                                    <Badge className='bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 border-0 text-xs'>
                                      Minor: {scan.by_impact.minor}
                                    </Badge>
                                  )}
                                </div>
                              </td>
                              <td className='px-4 py-3 text-sm'>
                                <div className='flex flex-col gap-1'>
                                  {scan.by_wcag_level.A > 0 && (
                                    <Badge
                                      variant='outline'
                                      className='text-xs'
                                    >
                                      A: {scan.by_wcag_level.A}
                                    </Badge>
                                  )}
                                  {scan.by_wcag_level.AA > 0 && (
                                    <Badge
                                      variant='outline'
                                      className='text-xs'
                                    >
                                      AA: {scan.by_wcag_level.AA}
                                    </Badge>
                                  )}
                                  {scan.by_wcag_level.AAA > 0 && (
                                    <Badge
                                      variant='outline'
                                      className='text-xs'
                                    >
                                      AAA: {scan.by_wcag_level.AAA}
                                    </Badge>
                                  )}
                                </div>
                              </td>
                              <td className='px-4 py-3 text-sm text-gray-900 dark:text-gray-100'>
                                {scan.passes}
                              </td>
                              <td className='px-4 py-3 text-sm text-gray-900 dark:text-gray-100'>
                                {scan.scan_time_ms}ms
                              </td>
                              <td className='px-4 py-3 text-sm'>
                                <div className='flex items-center gap-2'>
                                  <Button
                                    variant='ghost'
                                    size='sm'
                                    onClick={() =>
                                      fetchViolations(scan.scan_id)
                                    }
                                    className='text-brand-blue hover:text-brand-blue/80 hover:bg-blue-50 dark:hover:bg-blue-900/20'
                                  >
                                    <Eye className='w-4 h-4' />
                                  </Button>
                                  {pagePerms.canDelete && (
                                    <Button
                                      variant='ghost'
                                      size='sm'
                                      onClick={() => {
                                        setScanToDelete(scan.scan_id);
                                        setDeleteConfirmOpen(true);
                                      }}
                                      className='text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20'
                                    >
                                      <Trash2 className='w-4 h-4' />
                                    </Button>
                                  )}
                                </div>
                              </td>
                            </motion.tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Pagination */}
                  {totalScans > limit && (
                    <div className='flex items-center justify-between mt-4'>
                      <div className='text-sm text-muted-foreground'>
                        Page {currentPage} of {Math.ceil(totalScans / limit)}
                      </div>
                      <div className='flex items-center gap-2'>
                        <Button
                          variant='outline'
                          size='sm'
                          onClick={() =>
                            setCurrentPage((p) => Math.max(1, p - 1))
                          }
                          disabled={currentPage === 1}
                        >
                          Previous
                        </Button>
                        <Button
                          variant='outline'
                          size='sm'
                          onClick={() =>
                            setCurrentPage((p) =>
                              Math.min(Math.ceil(totalScans / limit), p + 1)
                            )
                          }
                          disabled={
                            currentPage >= Math.ceil(totalScans / limit)
                          }
                        >
                          Next
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationModal
        open={deleteConfirmOpen}
        onCancel={() => {
          setDeleteConfirmOpen(false);
          setScanToDelete(null);
        }}
        onConfirm={() => {
          if (scanToDelete) {
            handleDeleteScan(scanToDelete);
          }
        }}
        title='Delete Scan'
        description='This action cannot be undone and will delete all associated violations.'
        isDeleting={isDeleting}
        zIndex={50}
      />

      {/* Violations Modal */}
      {violationsOpen && (
        <div className='fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4'>
          <Card className='max-w-6xl w-full max-h-[90vh] flex flex-col'>
            <div className='p-6 border-b flex items-center justify-between'>
              <div>
                <h3 className='text-xl font-semibold mb-1'>Scan Violations</h3>
                <p className='text-sm text-muted-foreground'>
                  {selectedScanId && `Scan ID: ${selectedScanId}`}
                </p>
              </div>
              <div className='flex items-center gap-2'>
                <Button
                  variant='ghost'
                  size='sm'
                  onClick={closeViolationsModal}
                  className='h-8 w-8 p-0'
                >
                  <X className='w-4 h-4' />
                </Button>
              </div>
            </div>

            <div className='flex-1 overflow-y-auto p-6'>
              {/* API Response Display */}
              {fixGenerationResponse && (
                <Card
                  className={`mb-4 p-4 ${
                    fixGenerationResponse.success
                      ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800"
                      : "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800"
                  }`}
                >
                  <div className='flex items-start justify-between mb-3'>
                    <div className='flex items-center gap-2'>
                      {fixGenerationResponse.success ? (
                        <Check className='w-5 h-5 text-green-600 dark:text-green-400' />
                      ) : (
                        <AlertCircle className='w-5 h-5 text-red-600 dark:text-red-400' />
                      )}
                      <h4 className='font-semibold'>
                        {fixGenerationResponse.type === "all"
                          ? "Generate All Fixes Response"
                          : "Generate Single Fix Response"}
                      </h4>
                    </div>
                    <Button
                      variant='ghost'
                      size='sm'
                      onClick={() => setFixGenerationResponse(null)}
                      className='h-6 w-6 p-0'
                    >
                      <X className='w-4 h-4' />
                    </Button>
                  </div>
                  <div className='space-y-4'>
                    {/* Status Summary */}
                    <div>
                      <p
                        className={`text-sm font-medium mb-1 ${
                          fixGenerationResponse.success
                            ? "text-green-900 dark:text-green-100"
                            : "text-red-900 dark:text-red-100"
                        }`}
                      >
                        Status:{" "}
                        <span
                          className={
                            fixGenerationResponse.success
                              ? "text-green-700 dark:text-green-300"
                              : "text-red-700 dark:text-red-300"
                          }
                        >
                          {fixGenerationResponse.success ? "Success" : "Failed"}
                        </span>
                      </p>
                      <p className='text-sm text-muted-foreground'>
                        {fixGenerationResponse.message}
                      </p>
                    </div>

                    {/* Statistics for All Fixes */}
                    {fixGenerationResponse.type === "all" &&
                      fixGenerationResponse.success &&
                      fixGenerationResponse.data && (
                        <div className='grid grid-cols-2 gap-4 pt-2 border-t'>
                          <div>
                            <p className='text-xs font-medium text-muted-foreground mb-1'>
                              Fixes Generated
                            </p>
                            <p className='text-lg font-semibold text-green-700 dark:text-green-300'>
                              {fixGenerationResponse.data.fixes_generated}
                            </p>
                          </div>
                          <div>
                            <p className='text-xs font-medium text-muted-foreground mb-1'>
                              Total Violations
                            </p>
                            <p className='text-lg font-semibold'>
                              {fixGenerationResponse.data.total_violations}
                            </p>
                          </div>
                        </div>
                      )}

                    {/* Violations with Fixes (All Fixes Response) - Grouped by Line Number */}
                    {fixGenerationResponse.type === "all" &&
                      fixGenerationResponse.success &&
                      fixGenerationResponse.data?.violations &&
                      fixGenerationResponse.data.violations.length > 0 && (
                        <div className='pt-2 border-t'>
                          <h5 className='text-sm font-semibold mb-3'>
                            Violations with Generated Fixes (
                            {fixGenerationResponse.data.violations.length}) -
                            Grouped by Line Number
                          </h5>

                          {/* Group violations by line number */}
                          {(() => {
                            const groupedByLine =
                              fixGenerationResponse.data.violations.reduce(
                                (
                                  acc: Record<number, WCAGViolationWithFix[]>,
                                  violation: WCAGViolationWithFix
                                ) => {
                                  const line = violation.line_number;
                                  if (!acc[line]) {
                                    acc[line] = [];
                                  }
                                  acc[line].push(violation);
                                  return acc;
                                },
                                {}
                              );

                            const sortedLines = Object.keys(groupedByLine)
                              .map(Number)
                              .sort((a, b) => a - b);

                            return (
                              <div className='space-y-4 max-h-96 overflow-y-auto'>
                                {sortedLines.map((lineNumber) => (
                                  <div key={lineNumber} className='space-y-2'>
                                    {/* Line Number Header */}
                                    <div className='sticky top-0 z-10 bg-gray-100 dark:bg-gray-900 px-3 py-2 rounded-t-lg border-b'>
                                      <div className='flex items-center gap-2'>
                                        <Code className='w-4 h-4 text-brand-blue' />
                                        <span className='font-semibold text-sm'>
                                          Line {lineNumber}
                                        </span>
                                        <Badge
                                          variant='outline'
                                          className='text-xs'
                                        >
                                          {groupedByLine[lineNumber].length}{" "}
                                          {groupedByLine[lineNumber].length ===
                                          1
                                            ? "violation"
                                            : "violations"}
                                        </Badge>
                                      </div>
                                    </div>

                                    {/* Violations at this line */}
                                    <div className='space-y-2 pl-4 border-l-2 border-gray-300 dark:border-gray-700'>
                                      {groupedByLine[lineNumber].map(
                                        (violation: WCAGViolationWithFix) => (
                                          <Card
                                            key={violation.violation_id}
                                            className='p-3 bg-white dark:bg-gray-950 border'
                                          >
                                            <div className='space-y-2'>
                                              {/* Violation Header */}
                                              <div className='flex items-start justify-between'>
                                                <div className='flex-1'>
                                                  <div className='flex items-center gap-2 mb-1 flex-wrap'>
                                                    <Badge
                                                      className={`${getImpactColor(
                                                        violation.impact
                                                      )} border-0 text-xs`}
                                                    >
                                                      {violation.impact.toUpperCase()}
                                                    </Badge>
                                                    <Badge
                                                      variant='outline'
                                                      className={`${getWCAGLevelColor(
                                                        violation.wcag_level
                                                      )} text-xs`}
                                                    >
                                                      WCAG{" "}
                                                      {violation.wcag_level}
                                                    </Badge>
                                                    <Badge
                                                      variant='outline'
                                                      className='text-xs'
                                                    >
                                                      {violation.wcag_criterion}
                                                    </Badge>
                                                    {violation.code_fix && (
                                                      <Badge className='bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 border-0 text-xs'>
                                                        <Check className='w-3 h-3 mr-1' />
                                                        Fix Generated
                                                      </Badge>
                                                    )}
                                                  </div>
                                                  <p className='text-sm font-medium'>
                                                    {violation.description}
                                                  </p>
                                                  <p className='text-xs text-muted-foreground'>
                                                    Rule: {violation.rule_id}
                                                  </p>
                                                </div>
                                              </div>

                                              {/* Violation Details */}
                                              <div className='grid grid-cols-1 md:grid-cols-2 gap-2 pt-2 border-t text-xs'>
                                                <div>
                                                  <span className='font-medium text-muted-foreground'>
                                                    Created:{" "}
                                                  </span>
                                                  <span>
                                                    {violation.created_at
                                                      ? new Date(
                                                          violation.created_at
                                                        ).toLocaleString()
                                                      : "N/A"}
                                                  </span>
                                                </div>
                                                <div>
                                                  <span className='font-medium text-muted-foreground'>
                                                    Status:{" "}
                                                  </span>
                                                  <Badge
                                                    variant='outline'
                                                    className={
                                                      violation.status ===
                                                      "open"
                                                        ? "bg-yellow-50 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-300 border-yellow-300 text-xs"
                                                        : "bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-300 border-green-300 text-xs"
                                                    }
                                                  >
                                                    {violation.status}
                                                  </Badge>
                                                </div>
                                              </div>

                                              {/* HTML Element */}
                                              {violation.html && (
                                                <div className='pt-2 border-t'>
                                                  <p className='text-xs font-medium text-muted-foreground mb-1'>
                                                    HTML Element
                                                  </p>
                                                  <div className='bg-gray-900 dark:bg-gray-950 text-gray-100 rounded p-2 overflow-x-auto'>
                                                    <code className='text-xs'>
                                                      {violation.html}
                                                    </code>
                                                  </div>
                                                </div>
                                              )}

                                              {/* Failure Summary */}
                                              {violation.failure_summary && (
                                                <div className='pt-2 border-t min-w-0 overflow-hidden'>
                                                  <p className='text-xs font-medium text-muted-foreground mb-1'>
                                                    Failure Summary
                                                  </p>
                                                  <p className='text-xs bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded p-2 whitespace-pre-line break-words'>
                                                    {violation.failure_summary}
                                                  </p>
                                                </div>
                                              )}

                                              {/* Fix Suggestions */}
                                              {violation.fix_suggestions &&
                                                violation.fix_suggestions
                                                  .length > 0 && (
                                                  <div className='pt-2 border-t'>
                                                    <p className='text-xs font-medium text-muted-foreground mb-1'>
                                                      Fix Suggestions
                                                    </p>
                                                    <ul className='list-disc list-inside space-y-0.5'>
                                                      {violation.fix_suggestions.map(
                                                        (
                                                          suggestion: string,
                                                          idx: number
                                                        ) => (
                                                          <li
                                                            key={idx}
                                                            className='text-xs'
                                                          >
                                                            {suggestion}
                                                          </li>
                                                        )
                                                      )}
                                                    </ul>
                                                  </div>
                                                )}

                                              {/* API Response: Generate LLM Fix for Single Violation */}
                                              {violation.fixResponse &&
                                                violation.fixResponse
                                                  .success && (
                                                  <div className='pt-3 border-t-2 border-blue-300 dark:border-blue-700 bg-blue-50 dark:bg-blue-900/10 rounded-lg p-3 mt-3'>
                                                    <div className='flex items-center justify-between mb-3'>
                                                      <div className='flex items-center gap-2'>
                                                        <Code className='w-4 h-4 text-blue-600 dark:text-blue-400' />
                                                        <p className='text-sm font-semibold text-blue-900 dark:text-blue-100'>
                                                          API Response: Generate
                                                          LLM Fix for Single
                                                          Violation
                                                        </p>
                                                      </div>
                                                      <Badge className='bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 border-0'>
                                                        <Check className='w-3 h-3 mr-1' />
                                                        success: true
                                                      </Badge>
                                                    </div>

                                                    {/* Response Structure */}
                                                    <div className='space-y-3'>
                                                      {/* violation object */}
                                                      <div className='p-3 bg-white dark:bg-gray-950 border border-blue-200 dark:border-blue-800 rounded'>
                                                        <p className='text-xs font-semibold text-blue-900 dark:text-blue-100 mb-2'>
                                                          violation
                                                        </p>
                                                        <div className='space-y-2 text-xs'>
                                                          <div>
                                                            <span className='font-medium text-muted-foreground'>
                                                              violation_id:{" "}
                                                            </span>
                                                            <span className='font-mono'>
                                                              {
                                                                violation.violation_id
                                                              }
                                                            </span>
                                                          </div>
                                                          <div>
                                                            <span className='font-medium text-muted-foreground'>
                                                              rule_id:{" "}
                                                            </span>
                                                            <span className='font-mono'>
                                                              {
                                                                violation.rule_id
                                                              }
                                                            </span>
                                                          </div>
                                                          <div>
                                                            <span className='font-medium text-muted-foreground'>
                                                              description:{" "}
                                                            </span>
                                                            <span>
                                                              {
                                                                violation.description
                                                              }
                                                            </span>
                                                          </div>
                                                          <div>
                                                            <span className='font-medium text-muted-foreground'>
                                                              impact:{" "}
                                                            </span>
                                                            <Badge
                                                              className={`${getImpactColor(
                                                                violation.impact
                                                              )} border-0 text-xs`}
                                                            >
                                                              {violation.impact}
                                                            </Badge>
                                                          </div>
                                                        </div>
                                                      </div>

                                                      {/* code_fix object */}
                                                      {violation.code_fix && (
                                                        <div className='p-3 bg-white dark:bg-gray-950 border border-green-200 dark:border-green-800 rounded'>
                                                          <div className='flex items-center justify-between mb-2'>
                                                            <p className='text-xs font-semibold text-green-900 dark:text-green-100'>
                                                              violation.code_fix
                                                            </p>
                                                            {violation.code_fix
                                                              .success !==
                                                              undefined && (
                                                              <Badge
                                                                className={`${
                                                                  violation
                                                                    .code_fix
                                                                    .success
                                                                    ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                                                                    : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"
                                                                } border-0 text-xs`}
                                                              >
                                                                <Check className='w-2 h-2 mr-1' />
                                                                success:{" "}
                                                                {violation
                                                                  .code_fix
                                                                  .success
                                                                  ? "true"
                                                                  : "false"}
                                                              </Badge>
                                                            )}
                                                          </div>
                                                          <div className='space-y-2 text-xs'>
                                                            {/* success */}
                                                            {violation.code_fix
                                                              .success !==
                                                              undefined && (
                                                              <div>
                                                                <span className='font-medium text-muted-foreground'>
                                                                  success:{" "}
                                                                </span>
                                                                <span className='font-semibold'>
                                                                  {violation
                                                                    .code_fix
                                                                    .success
                                                                    ? "true"
                                                                    : "false"}
                                                                </span>
                                                              </div>
                                                            )}
                                                            {/* github_url - Prominent display */}
                                                            {violation.code_fix
                                                              .github_url && (
                                                              <div className='p-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded'>
                                                                <div className='flex items-center gap-2 mb-1'>
                                                                  <ExternalLink className='w-3 h-3 text-blue-600 dark:text-blue-400' />
                                                                  <span className='font-medium text-blue-900 dark:text-blue-100'>
                                                                    github_url:
                                                                  </span>
                                                                </div>
                                                                <a
                                                                  href={
                                                                    violation
                                                                      .code_fix
                                                                      .github_url
                                                                  }
                                                                  target='_blank'
                                                                  rel='noopener noreferrer'
                                                                  className='text-brand-blue hover:underline break-all flex items-center gap-1 text-xs'
                                                                >
                                                                  {
                                                                    violation
                                                                      .code_fix
                                                                      .github_url
                                                                  }
                                                                  <ExternalLink className='w-3 h-3' />
                                                                </a>
                                                              </div>
                                                            )}
                                                            {/* repository */}
                                                            {violation.code_fix
                                                              .repository && (
                                                              <div>
                                                                <span className='font-medium text-muted-foreground'>
                                                                  repository:{" "}
                                                                </span>
                                                                <span>
                                                                  {
                                                                    violation
                                                                      .code_fix
                                                                      .repository
                                                                  }
                                                                </span>
                                                              </div>
                                                            )}
                                                            {/* branch */}
                                                            {violation.code_fix
                                                              .branch && (
                                                              <div>
                                                                <span className='font-medium text-muted-foreground'>
                                                                  branch:{" "}
                                                                </span>
                                                                <span>
                                                                  {
                                                                    violation
                                                                      .code_fix
                                                                      .branch
                                                                  }
                                                                </span>
                                                              </div>
                                                            )}
                                                            {/* file_path */}
                                                            {violation.code_fix
                                                              .file_path && (
                                                              <div>
                                                                <span className='font-medium text-muted-foreground'>
                                                                  file_path:{" "}
                                                                </span>
                                                                <span className='font-mono break-all'>
                                                                  {
                                                                    violation
                                                                      .code_fix
                                                                      .file_path
                                                                  }
                                                                </span>
                                                              </div>
                                                            )}
                                                            {/* line_number */}
                                                            {violation.code_fix
                                                              .line_number !==
                                                              undefined && (
                                                              <div>
                                                                <span className='font-medium text-muted-foreground'>
                                                                  line_number:{" "}
                                                                </span>
                                                                <span className='font-semibold'>
                                                                  {
                                                                    violation
                                                                      .code_fix
                                                                      .line_number
                                                                  }
                                                                </span>
                                                              </div>
                                                            )}
                                                            {/* before */}
                                                            {violation.code_fix
                                                              .before && (
                                                              <div>
                                                                <p className='font-medium text-muted-foreground mb-1'>
                                                                  before:
                                                                </p>
                                                                <div className='bg-gray-900 dark:bg-gray-950 text-gray-100 rounded p-2 overflow-x-auto'>
                                                                  <code className='text-xs font-mono'>
                                                                    {
                                                                      violation
                                                                        .code_fix
                                                                        .before
                                                                    }
                                                                  </code>
                                                                </div>
                                                              </div>
                                                            )}
                                                            {/* after */}
                                                            {violation.code_fix
                                                              .after && (
                                                              <div>
                                                                <p className='font-medium text-muted-foreground mb-1'>
                                                                  after:
                                                                </p>
                                                                <div className='bg-green-900 dark:bg-green-950 text-green-100 rounded p-2 overflow-x-auto border border-green-500'>
                                                                  <code className='text-xs font-mono'>
                                                                    {
                                                                      violation
                                                                        .code_fix
                                                                        .after
                                                                    }
                                                                  </code>
                                                                </div>
                                                              </div>
                                                            )}
                                                            {/* explanation */}
                                                            {violation.code_fix
                                                              .explanation && (
                                                              <div>
                                                                <p className='font-medium text-muted-foreground mb-1'>
                                                                  explanation:
                                                                </p>
                                                                <p className='text-xs bg-gray-50 dark:bg-gray-900 p-2 rounded'>
                                                                  {
                                                                    violation
                                                                      .code_fix
                                                                      .explanation
                                                                  }
                                                                </p>
                                                              </div>
                                                            )}
                                                            {/* changes */}
                                                            {violation.code_fix
                                                              .changes &&
                                                              violation.code_fix
                                                                .changes
                                                                .length > 0 && (
                                                                <div>
                                                                  <p className='font-medium text-muted-foreground mb-1'>
                                                                    changes:
                                                                  </p>
                                                                  <ul className='list-disc list-inside space-y-0.5 bg-gray-50 dark:bg-gray-900 p-2 rounded text-xs'>
                                                                    {violation.code_fix.changes.map(
                                                                      (
                                                                        change: string,
                                                                        idx: number
                                                                      ) => (
                                                                        <li
                                                                          key={
                                                                            idx
                                                                          }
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
                                                            {/* generated_at */}
                                                            {violation.code_fix
                                                              .generated_at && (
                                                              <div>
                                                                <span className='font-medium text-muted-foreground'>
                                                                  generated_at:{" "}
                                                                </span>
                                                                <span className='font-mono text-xs'>
                                                                  {new Date(
                                                                    violation.code_fix.generated_at
                                                                  ).toLocaleString()}
                                                                </span>
                                                              </div>
                                                            )}
                                                            {/* input_tokens */}
                                                            {violation.code_fix
                                                              .input_tokens !==
                                                              undefined && (
                                                              <div>
                                                                <span className='font-medium text-muted-foreground'>
                                                                  input_tokens:{" "}
                                                                </span>
                                                                <span className='font-semibold'>
                                                                  {
                                                                    violation
                                                                      .code_fix
                                                                      .input_tokens
                                                                  }
                                                                </span>
                                                              </div>
                                                            )}
                                                            {/* output_tokens */}
                                                            {violation.code_fix
                                                              .output_tokens !==
                                                              undefined && (
                                                              <div>
                                                                <span className='font-medium text-muted-foreground'>
                                                                  output_tokens:{" "}
                                                                </span>
                                                                <span className='font-semibold'>
                                                                  {
                                                                    violation
                                                                      .code_fix
                                                                      .output_tokens
                                                                  }
                                                                </span>
                                                              </div>
                                                            )}
                                                          </div>
                                                        </div>
                                                      )}
                                                    </div>
                                                  </div>
                                                )}

                                              {/* Code Fix Display - Simplified View (for fixes from "Generate All") */}
                                              {violation.code_fix &&
                                                !violation.fixResponse && (
                                                  <div className='pt-2 border-t-2 border-green-200 dark:border-green-800'>
                                                    <div className='flex items-center gap-2 mb-2'>
                                                      <Sparkles className='w-4 h-4 text-green-600 dark:text-green-400' />
                                                      <p className='text-xs font-semibold'>
                                                        AI-Generated Fix
                                                      </p>
                                                    </div>

                                                    {/* Explanation */}
                                                    {violation.code_fix
                                                      .explanation && (
                                                      <div className='mb-2 p-2 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded'>
                                                        <p className='text-xs font-medium text-green-900 dark:text-green-100 mb-1'>
                                                          Explanation
                                                        </p>
                                                        <p className='text-xs text-green-800 dark:text-green-200'>
                                                          {
                                                            violation.code_fix
                                                              .explanation
                                                          }
                                                        </p>
                                                      </div>
                                                    )}

                                                    {/* Before/After Code */}
                                                    <div className='grid grid-cols-1 md:grid-cols-2 gap-2'>
                                                      <div>
                                                        <div className='flex items-center justify-between mb-1'>
                                                          <p className='text-xs font-medium text-muted-foreground'>
                                                            Before
                                                          </p>
                                                          <Button
                                                            variant='ghost'
                                                            size='sm'
                                                            onClick={() =>
                                                              copyToClipboard(
                                                                violation.code_fix!
                                                                  .before,
                                                                "original code"
                                                              )
                                                            }
                                                            className='h-5 px-2 text-xs'
                                                          >
                                                            <Copy className='w-3 h-3' />
                                                          </Button>
                                                        </div>
                                                        <div className='bg-gray-900 dark:bg-gray-950 text-gray-100 rounded p-2 overflow-x-auto'>
                                                          <code className='text-xs'>
                                                            {
                                                              violation.code_fix
                                                                .before
                                                            }
                                                          </code>
                                                        </div>
                                                      </div>
                                                      <div>
                                                        <div className='flex items-center justify-between mb-1'>
                                                          <p className='text-xs font-medium text-muted-foreground'>
                                                            After
                                                          </p>
                                                          <Button
                                                            variant='ghost'
                                                            size='sm'
                                                            onClick={() =>
                                                              copyToClipboard(
                                                                violation.code_fix!
                                                                  .after,
                                                                "fixed code"
                                                              )
                                                            }
                                                            className='h-5 px-2 text-xs'
                                                          >
                                                            <Copy className='w-3 h-3' />
                                                          </Button>
                                                        </div>
                                                        <div className='bg-green-900 dark:bg-green-950 text-green-100 rounded p-2 overflow-x-auto border-2 border-green-500'>
                                                          <code className='text-xs'>
                                                            {
                                                              violation.code_fix
                                                                .after
                                                            }
                                                          </code>
                                                        </div>
                                                      </div>
                                                    </div>

                                                    {/* Changes */}
                                                    {violation.code_fix
                                                      .changes &&
                                                      violation.code_fix.changes
                                                        .length > 0 && (
                                                        <div className='mt-2'>
                                                          <p className='text-xs font-medium text-muted-foreground mb-1'>
                                                            Changes Made
                                                          </p>
                                                          <ul className='list-disc list-inside space-y-0.5 bg-gray-50 dark:bg-gray-900/50 rounded p-2'>
                                                            {violation.code_fix.changes.map(
                                                              (
                                                                change: string,
                                                                idx: number
                                                              ) => (
                                                                <li
                                                                  key={idx}
                                                                  className='text-xs'
                                                                >
                                                                  {change}
                                                                </li>
                                                              )
                                                            )}
                                                          </ul>
                                                        </div>
                                                      )}

                                                    {/* File Info */}
                                                    {(violation.code_fix
                                                      .file_path ||
                                                      violation.code_fix
                                                        .repository ||
                                                      violation.code_fix
                                                        .branch) && (
                                                      <div className='mt-2 pt-2 border-t grid grid-cols-1 md:grid-cols-3 gap-2 text-xs'>
                                                        {violation.code_fix
                                                          .file_path && (
                                                          <div>
                                                            <span className='font-medium text-muted-foreground'>
                                                              File:{" "}
                                                            </span>
                                                            <span className='font-mono'>
                                                              {
                                                                violation
                                                                  .code_fix
                                                                  .file_path
                                                              }
                                                            </span>
                                                          </div>
                                                        )}
                                                        {violation.code_fix
                                                          .repository && (
                                                          <div>
                                                            <span className='font-medium text-muted-foreground'>
                                                              Repo:{" "}
                                                            </span>
                                                            <span>
                                                              {
                                                                violation
                                                                  .code_fix
                                                                  .repository
                                                              }
                                                            </span>
                                                          </div>
                                                        )}
                                                        {violation.code_fix
                                                          .branch && (
                                                          <div>
                                                            <span className='font-medium text-muted-foreground'>
                                                              Branch:{" "}
                                                            </span>
                                                            <span>
                                                              {
                                                                violation
                                                                  .code_fix
                                                                  .branch
                                                              }
                                                            </span>
                                                          </div>
                                                        )}
                                                      </div>
                                                    )}

                                                    {/* GitHub URL */}
                                                    {violation.code_fix
                                                      .github_url && (
                                                      <div className='mt-2'>
                                                        <a
                                                          href={
                                                            violation.code_fix
                                                              .github_url
                                                          }
                                                          target='_blank'
                                                          rel='noopener noreferrer'
                                                          className='text-xs text-brand-blue hover:underline flex items-center gap-1'
                                                        >
                                                          View on GitHub
                                                          <ExternalLink className='w-3 h-3' />
                                                        </a>
                                                      </div>
                                                    )}
                                                  </div>
                                                )}
                                            </div>
                                          </Card>
                                        )
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            );
                          })()}
                        </div>
                      )}

                    {/* Raw JSON View */}
                    {fixGenerationResponse.data && (
                      <div className='pt-2 border-t'>
                        <details className='cursor-pointer'>
                          <summary className='text-sm font-medium text-muted-foreground mb-2'>
                            View Raw JSON Response
                          </summary>
                          <div className='mt-2 bg-gray-900 dark:bg-gray-950 text-gray-100 rounded p-3 overflow-x-auto'>
                            <pre className='text-xs'>
                              {JSON.stringify(
                                fixGenerationResponse.data,
                                null,
                                2
                              )}
                            </pre>
                          </div>
                        </details>
                      </div>
                    )}
                  </div>
                </Card>
              )}

              {isLoadingViolations ? (
                <div className='flex items-center justify-center py-12'>
                  <Loader2 className='w-6 h-6 animate-spin text-brand-blue mr-2' />
                  <span className='text-sm text-muted-foreground'>
                    Loading violations...
                  </span>
                </div>
              ) : violationsError ? (
                <div className='flex items-center gap-2 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg'>
                  <AlertCircle className='w-5 h-5 text-red-600' />
                  <span className='text-sm text-red-600'>
                    {violationsError}
                  </span>
                </div>
              ) : violations.length === 0 ? (
                <div className='text-center py-12 text-muted-foreground'>
                  <p>No violations found for this scan.</p>
                </div>
              ) : (
                <div className='space-y-4'>
                  <div className='mb-4 flex items-center justify-between'>
                    <div className='text-sm text-muted-foreground'>
                      Total Violations: {violations.length}
                    </div>
                  </div>

                  {/* Violations Table */}
                  <div className='border rounded-lg overflow-hidden'>
                    <div className='overflow-x-auto'>
                      <table className='w-full'>
                        <thead className='bg-gray-50 dark:bg-gray-900 border-b'>
                          <tr>
                            <th className='px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider w-12'></th>
                            <th className='px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider'>
                              Impact
                            </th>
                            <th className='px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider'>
                              Level
                            </th>
                            <th className='px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider'>
                              Description
                            </th>
                            <th className='px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider'>
                              Rule ID
                            </th>
                            <th className='px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider'>
                              Line
                            </th>
                            <th className='px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider'>
                              Status
                            </th>
                            <th className='px-4 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider'>
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody className='bg-white dark:bg-gray-950 divide-y divide-gray-200 dark:divide-gray-800'>
                          {violations.map((violation, index) => (
                            <>
                              {/* Main Row */}
                              <tr
                                key={violation.violation_id}
                                className={`hover:bg-gray-50 dark:hover:bg-gray-900/50 ${
                                  expandedViolationId === violation.violation_id
                                    ? "bg-blue-50 dark:bg-blue-900/10"
                                    : ""
                                }`}
                              >
                                <td className='px-4 py-3'>
                                  <Button
                                    variant='ghost'
                                    size='sm'
                                    onClick={() => {
                                      setExpandedViolationId(
                                        expandedViolationId ===
                                          violation.violation_id
                                          ? null
                                          : violation.violation_id
                                      );
                                    }}
                                    className='p-1 h-8 w-8'
                                  >
                                    {expandedViolationId ===
                                    violation.violation_id ? (
                                      <ChevronUp className='h-4 w-4' />
                                    ) : (
                                      <ChevronDown className='h-4 w-4' />
                                    )}
                                  </Button>
                                </td>
                                <td className='px-4 py-3'>
                                  <Badge
                                    className={`${getImpactColor(
                                      violation.impact
                                    )} border-0 text-xs`}
                                  >
                                    {violation.impact.toUpperCase()}
                                  </Badge>
                                </td>
                                <td className='px-4 py-3'>
                                  <Badge
                                    variant='outline'
                                    className={`${getWCAGLevelColor(
                                      violation.wcag_level
                                    )} text-xs`}
                                  >
                                    {violation.wcag_level}
                                  </Badge>
                                </td>
                                <td className='px-4 py-3 max-w-md'>
                                  <div className='flex flex-col gap-1'>
                                    <p className='text-sm font-medium line-clamp-2'>
                                      {violation.description}
                                    </p>
                                    {violation.code_fix && (
                                      <Badge className='bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 border-0 text-xs w-fit'>
                                        <Check className='w-3 h-3 mr-1' />
                                        Fix Generated
                                      </Badge>
                                    )}
                                  </div>
                                </td>
                                <td className='px-4 py-3'>
                                  <code className='text-xs font-mono'>
                                    {violation.rule_id}
                                  </code>
                                </td>
                                <td className='px-4 py-3 text-sm'>
                                  {violation.line_number}
                                </td>
                                <td className='px-4 py-3'>
                                  {updatingStatusFor ===
                                  violation.violation_id ? (
                                    <div className='inline-flex items-center gap-2 px-3 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'>
                                      <Loader2 className='h-3 w-3 animate-spin' />
                                      <span>Updating...</span>
                                    </div>
                                  ) : !pagePerms.canEdit ? (
                                    <span
                                      className={`inline-flex items-center gap-1 px-3 py-0.5 text-xs font-medium rounded-full capitalize ${
                                        violation.status === "open"
                                          ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300"
                                          : violation.status === "in_progress"
                                          ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
                                          : violation.status === "fixed"
                                          ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                                          : "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300"
                                      }`}
                                    >
                                      {violation.status.replace("_", " ")}
                                    </span>
                                  ) : (
                                    <Select
                                      value={violation.status}
                                      onValueChange={(
                                        value:
                                          | "open"
                                          | "in_progress"
                                          | "fixed"
                                          | "ignored"
                                      ) =>
                                        updateViolationStatus(
                                          violation.violation_id,
                                          value
                                        )
                                      }
                                    >
                                      <SelectTrigger
                                        className={`inline-flex items-center gap-1 !h-7 w-auto px-3 py-0.5 text-xs font-medium rounded-full border-0 focus:ring-1 focus:ring-offset-0 transition-all ${
                                          violation.status === "open"
                                            ? "bg-yellow-100 text-yellow-800 hover:bg-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:hover:bg-yellow-900/40 focus:ring-yellow-500"
                                            : violation.status === "in_progress"
                                            ? "bg-blue-100 text-blue-800 hover:bg-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:hover:bg-blue-900/40 focus:ring-blue-500"
                                            : violation.status === "fixed"
                                            ? "bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-300 dark:hover:bg-green-900/40 focus:ring-green-500"
                                            : "bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-900/30 dark:text-gray-300 dark:hover:bg-gray-900/40 focus:ring-gray-500"
                                        }`}
                                      >
                                        <SelectValue>
                                          <span className='capitalize'>
                                            {violation.status.replace("_", " ")}
                                          </span>
                                        </SelectValue>
                                      </SelectTrigger>
                                      <SelectContent className='min-w-[120px]'>
                                        <SelectItem
                                          value='open'
                                          className='cursor-pointer text-xs'
                                        >
                                          Open
                                        </SelectItem>
                                        <SelectItem
                                          value='in_progress'
                                          className='cursor-pointer text-xs'
                                        >
                                          In Progress
                                        </SelectItem>
                                        <SelectItem
                                          value='fixed'
                                          className='cursor-pointer text-xs'
                                        >
                                          Fixed
                                        </SelectItem>
                                        <SelectItem
                                          value='ignored'
                                          className='cursor-pointer text-xs'
                                        >
                                          Ignored
                                        </SelectItem>
                                      </SelectContent>
                                    </Select>
                                  )}
                                </td>
                                <td className='px-4 py-3'>
                                  <div className='flex items-center justify-end gap-2'>
                                    {/* Ticket dropdown: Jira + ServiceNow */}
                                    <DropdownMenu>
                                      <DropdownMenuTrigger asChild>
                                        <Button
                                          variant='outline'
                                          size='sm'
                                          className='text-xs h-8 gap-1 cursor-pointer'
                                        >
                                          <Ticket className='w-3 h-3' />
                                          Ticket
                                          <ChevronDown className='w-3 h-3' />
                                        </Button>
                                      </DropdownMenuTrigger>
                                      <DropdownMenuContent align='end'>
                                        {violation.jira_ticket_details ? (
                                          <DropdownMenuItem
                                            onClick={() => {
                                              const url =
                                                violation.jira_ticket_details
                                                  ?.jira_ticket_url ?? "";
                                              if (
                                                url &&
                                                (url.startsWith("http://") ||
                                                  url.startsWith("https://"))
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
                                                openJiraTicketDialog(violation)
                                              }
                                              disabled={
                                                !jiraTicketConnectionId ||
                                                isJiraTokenExpired
                                              }
                                            >
                                              <Ticket className='w-3 h-3 mr-2' />
                                              Create Jira Ticket
                                            </DropdownMenuItem>
                                          )
                                        )}
                                        {getServiceNowIncidentUrl(
                                          violation.servicenow_incident_details
                                        ) ? (
                                          <DropdownMenuItem
                                            onClick={() => {
                                              const url =
                                                getServiceNowIncidentUrl(
                                                  violation.servicenow_incident_details
                                                ) ?? "";
                                              if (
                                                url &&
                                                (url.startsWith("http://") ||
                                                  url.startsWith("https://"))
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
                                            View ServiceNow Incident
                                          </DropdownMenuItem>
                                        ) : (
                                          pagePerms.canEdit &&
                                          maybeWrapDisabled(
                                            !serviceNowConnectionId,
                                            "ServiceNow connector is not connected. Connect it in Connectors to create ServiceNow incidents.",
                                            <DropdownMenuItem
                                              onClick={() =>
                                                openServiceNowDialog(violation)
                                              }
                                              disabled={!serviceNowConnectionId}
                                            >
                                              <Headphones className='w-3 h-3 mr-2' />
                                              Create ServiceNow Incident
                                            </DropdownMenuItem>
                                          )
                                        )}
                                      </DropdownMenuContent>
                                    </DropdownMenu>
                                    {/* Generate Fix Button - hidden for auditor (view-only) */}
                                    {pagePerms.canEdit && !violation.code_fix &&
                                      (() => {
                                        const fixDisabled =
                                          generatingFixFor ===
                                            violation.violation_id ||
                                          isGeneratingFixes ||
                                          !isAIRemediationEnabled;
                                        const btn = (
                                          <Button
                                            variant='outline'
                                            size='sm'
                                            onClick={() =>
                                              isAIRemediationEnabled &&
                                              generateSingleFix(
                                                violation.violation_id
                                              )
                                            }
                                            disabled={fixDisabled}
                                            className='text-brand-blue border-brand-blue hover:bg-brand-blue hover:text-white text-xs h-8'
                                          >
                                            {generatingFixFor ===
                                            violation.violation_id ? (
                                              <>
                                                <Loader2 className='w-3 h-3 mr-1 animate-spin' />
                                                Generating
                                              </>
                                            ) : (
                                              <>
                                                <Sparkles className='w-3 h-3 mr-1' />
                                                Fix
                                              </>
                                            )}
                                          </Button>
                                        );
                                        return !isAIRemediationEnabled ? (
                                          <Tooltip>
                                            <TooltipTrigger asChild>
                                              <span className='inline-flex'>
                                                {btn}
                                              </span>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                              Enable AI Remediation Learning
                                              connector to generate fixes.
                                            </TooltipContent>
                                          </Tooltip>
                                        ) : (
                                          btn
                                        );
                                      })()}
                                  </div>
                                </td>
                              </tr>

                              {/* Expanded Details Row */}
                              {expandedViolationId ===
                                violation.violation_id && (
                                <tr className='bg-gray-50 dark:bg-gray-900/50'>
                                  <td colSpan={8} className='px-4 py-6'>
                                    <Card
                                      key={violation.violation_id}
                                      className='p-4 shadow-none border-0'
                                    >
                                      <div className='space-y-4'>
                                        {/* Header */}
                                        <div className='flex items-start justify-between'>
                                          <div className='flex-1'>
                                            <div className='flex items-center gap-2 mb-2 flex-wrap'>
                                              <Badge
                                                className={`${getImpactColor(
                                                  violation.impact
                                                )} border-0`}
                                              >
                                                {violation.impact.toUpperCase()}
                                              </Badge>
                                              <Badge
                                                variant='outline'
                                                className={getWCAGLevelColor(
                                                  violation.wcag_level
                                                )}
                                              >
                                                WCAG {violation.wcag_level}
                                              </Badge>
                                              <Badge
                                                variant='outline'
                                                className='text-xs'
                                              >
                                                {violation.wcag_criterion}
                                              </Badge>
                                              {violation.code_fix && (
                                                <Badge className='bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 border-0'>
                                                  <Check className='w-3 h-3 mr-1' />
                                                  Fix Generated
                                                </Badge>
                                              )}
                                            </div>
                                            <h4 className='font-semibold text-lg mb-1'>
                                              {violation.description}
                                            </h4>
                                            <p className='text-sm text-muted-foreground'>
                                              {violation.help}
                                            </p>
                                          </div>
                                          <div className='ml-4 flex flex-col gap-2'>
                                            {/* Ticket dropdown: Jira + ServiceNow */}
                                            <DropdownMenu>
                                              <DropdownMenuTrigger asChild>
                                                <Button
                                                  variant='outline'
                                                  size='sm'
                                                  className='gap-2 cursor-pointer'
                                                >
                                                  <Ticket className='w-4 h-4' />
                                                  Ticket
                                                  <ChevronDown className='w-4 h-4' />
                                                </Button>
                                              </DropdownMenuTrigger>
                                              <DropdownMenuContent align='end'>
                                                {violation.jira_ticket_details ? (
                                                  <DropdownMenuItem
                                                    onClick={() => {
                                                      const url =
                                                        violation
                                                          ?.jira_ticket_details
                                                          ?.jira_ticket_url ??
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
                                                    <ExternalLink className='w-4 h-4 mr-2' />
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
                                                        openJiraTicketDialog(
                                                          violation
                                                        )
                                                      }
                                                      disabled={
                                                        !jiraTicketConnectionId ||
                                                        isJiraTokenExpired
                                                      }
                                                    >
                                                      <Ticket className='w-4 h-4 mr-2' />
                                                      Create Jira Ticket
                                                    </DropdownMenuItem>
                                                  )
                                                )}
                                                {getServiceNowIncidentUrl(
                                                  violation.servicenow_incident_details
                                                ) ? (
                                                  <DropdownMenuItem
                                                    onClick={() => {
                                                      const url =
                                                        getServiceNowIncidentUrl(
                                                          violation.servicenow_incident_details
                                                        ) ?? "";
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
                                                    <ExternalLink className='w-4 h-4 mr-2' />
                                                    View ServiceNow Incident
                                                  </DropdownMenuItem>
                                                ) : (
                                                  pagePerms.canEdit &&
                                                  maybeWrapDisabled(
                                                    !serviceNowConnectionId,
                                                    "ServiceNow connector is not connected. Connect it in Connectors to create ServiceNow incidents.",
                                                    <DropdownMenuItem
                                                      onClick={() =>
                                                        openServiceNowDialog(
                                                          violation
                                                        )
                                                      }
                                                      disabled={
                                                        !serviceNowConnectionId
                                                      }
                                                    >
                                                      <Headphones className='w-4 h-4 mr-2' />
                                                      Create ServiceNow Incident
                                                    </DropdownMenuItem>
                                                  )
                                                )}
                                              </DropdownMenuContent>
                                            </DropdownMenu>
                                            {/* Generate Fix Button - hidden for auditor (view-only) */}
                                            {pagePerms.canEdit && !violation.code_fix &&
                                              (() => {
                                                const fixDisabled =
                                                  generatingFixFor ===
                                                    violation.violation_id ||
                                                  isGeneratingFixes ||
                                                  !isAIRemediationEnabled;
                                                const btn = (
                                                  <Button
                                                    variant='outline'
                                                    size='sm'
                                                    onClick={() =>
                                                      isAIRemediationEnabled &&
                                                      generateSingleFix(
                                                        violation.violation_id
                                                      )
                                                    }
                                                    disabled={fixDisabled}
                                                    className='text-brand-blue border-brand-blue hover:bg-brand-blue hover:text-white'
                                                  >
                                                    {generatingFixFor ===
                                                    violation.violation_id ? (
                                                      <>
                                                        <Loader2 className='w-4 h-4 mr-2 animate-spin' />
                                                        Generating...
                                                      </>
                                                    ) : (
                                                      <>
                                                        <Sparkles className='w-4 h-4 mr-2' />
                                                        Generate Fix
                                                      </>
                                                    )}
                                                  </Button>
                                                );
                                                return !isAIRemediationEnabled ? (
                                                  <Tooltip>
                                                    <TooltipTrigger asChild>
                                                      <span className='inline-flex'>
                                                        {btn}
                                                      </span>
                                                    </TooltipTrigger>
                                                    <TooltipContent>
                                                      Enable AI Remediation
                                                      Learning connector to
                                                      generate fixes.
                                                    </TooltipContent>
                                                  </Tooltip>
                                                ) : (
                                                  btn
                                                );
                                              })()}
                                          </div>
                                        </div>

                                        {/* WCAG Details */}
                                        <div className='grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t'>
                                          <div>
                                            <p className='text-xs font-medium text-muted-foreground mb-1'>
                                              WCAG Section
                                            </p>
                                            <p className='text-sm'>
                                              {violation.wcag_section}
                                            </p>
                                          </div>
                                          <div>
                                            <p className='text-xs font-medium text-muted-foreground mb-1'>
                                              Rule ID
                                            </p>
                                            <p className='text-sm font-mono'>
                                              {violation.rule_id}
                                            </p>
                                          </div>
                                          <div>
                                            <p className='text-xs font-medium text-muted-foreground mb-1'>
                                              Line Number
                                            </p>
                                            <p className='text-sm'>
                                              {violation.line_number}
                                            </p>
                                          </div>
                                          <div>
                                            <p className='text-xs font-medium text-muted-foreground mb-1'>
                                              Status
                                            </p>
                                            <Badge
                                              variant='outline'
                                              className={
                                                violation.status === "open"
                                                  ? "bg-yellow-50 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-300 border-yellow-300"
                                                  : "bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-300 border-green-300"
                                              }
                                            >
                                              {violation.status}
                                            </Badge>
                                          </div>
                                        </div>

                                        {/* Code Fix Section */}
                                        {violation.code_fix && (
                                          <div className='pt-4 border-t-2 border-green-200 dark:border-green-800'>
                                            <div className='flex items-center justify-between mb-3'>
                                              <div className='flex items-center gap-2'>
                                                <Sparkles className='w-5 h-5 text-green-600 dark:text-green-400' />
                                                <h5 className='font-semibold text-lg'>
                                                  AI-Generated Fix
                                                </h5>
                                              </div>
                                              <div className='flex items-center gap-2'>
                                                {violation.code_fix
                                                  .github_url && (
                                                  <a
                                                    href={
                                                      violation.code_fix
                                                        .github_url
                                                    }
                                                    target='_blank'
                                                    rel='noopener noreferrer'
                                                    className='text-sm text-brand-blue hover:underline flex items-center gap-1'
                                                  >
                                                    View on GitHub
                                                    <ExternalLink className='w-3 h-3' />
                                                  </a>
                                                )}
                                              </div>
                                            </div>

                                            {/* Explanation */}
                                            <div className='mb-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded'>
                                              <p className='text-sm font-medium text-green-900 dark:text-green-100 mb-1'>
                                                Explanation
                                              </p>
                                              <p className='text-sm text-green-800 dark:text-green-200'>
                                                {violation.code_fix.explanation}
                                              </p>
                                            </div>

                                            {/* Before/After Code Comparison */}
                                            <div className='grid grid-cols-1 md:grid-cols-2 gap-4 mb-4'>
                                              {/* Before */}
                                              <div>
                                                <div className='flex items-center justify-between mb-2'>
                                                  <p className='text-xs font-medium text-muted-foreground'>
                                                    Before
                                                  </p>
                                                  <Button
                                                    variant='ghost'
                                                    size='sm'
                                                    onClick={() =>
                                                      copyToClipboard(
                                                        violation.code_fix!
                                                          .before,
                                                        "original code"
                                                      )
                                                    }
                                                    className='h-6 px-2 text-xs'
                                                  >
                                                    <Copy className='w-3 h-3 mr-1' />
                                                    Copy
                                                  </Button>
                                                </div>
                                                <div className='bg-gray-900 dark:bg-gray-950 text-gray-100 rounded p-3 overflow-x-auto'>
                                                  <code className='text-xs'>
                                                    {violation.code_fix.before}
                                                  </code>
                                                </div>
                                              </div>

                                              {/* After */}
                                              <div>
                                                <div className='flex items-center justify-between mb-2'>
                                                  <p className='text-xs font-medium text-muted-foreground'>
                                                    After (Fixed)
                                                  </p>
                                                  <Button
                                                    variant='ghost'
                                                    size='sm'
                                                    onClick={() =>
                                                      copyToClipboard(
                                                        violation.code_fix!
                                                          .after,
                                                        "fixed code"
                                                      )
                                                    }
                                                    className='h-6 px-2 text-xs'
                                                  >
                                                    <Copy className='w-3 h-3 mr-1' />
                                                    Copy
                                                  </Button>
                                                </div>
                                                <div className='bg-green-900 dark:bg-green-950 text-green-100 rounded p-3 overflow-x-auto border-2 border-green-500'>
                                                  <code className='text-xs'>
                                                    {violation.code_fix.after}
                                                  </code>
                                                </div>
                                              </div>
                                            </div>

                                            {/* Changes List */}
                                            {violation.code_fix.changes &&
                                              violation.code_fix.changes
                                                .length > 0 && (
                                                <div className='mb-4'>
                                                  <p className='text-xs font-medium text-muted-foreground mb-2'>
                                                    Changes Made
                                                  </p>
                                                  <ul className='list-disc list-inside space-y-1 bg-gray-50 dark:bg-gray-900/50 rounded p-3'>
                                                    {violation.code_fix.changes.map(
                                                      (change, idx) => (
                                                        <li
                                                          key={idx}
                                                          className='text-sm'
                                                        >
                                                          {change}
                                                        </li>
                                                      )
                                                    )}
                                                  </ul>
                                                </div>
                                              )}

                                            {/* File Info */}
                                            <div className='grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t text-sm'>
                                              {violation.code_fix.file_path && (
                                                <div>
                                                  <p className='text-xs font-medium text-muted-foreground mb-1'>
                                                    File Path
                                                  </p>
                                                  <p className='font-mono text-xs'>
                                                    {
                                                      violation.code_fix
                                                        .file_path
                                                    }
                                                  </p>
                                                </div>
                                              )}
                                              {violation.code_fix
                                                .repository && (
                                                <div>
                                                  <p className='text-xs font-medium text-muted-foreground mb-1'>
                                                    Repository
                                                  </p>
                                                  <p className='text-xs'>
                                                    {
                                                      violation.code_fix
                                                        .repository
                                                    }
                                                  </p>
                                                </div>
                                              )}
                                              {violation.code_fix.branch && (
                                                <div>
                                                  <p className='text-xs font-medium text-muted-foreground mb-1'>
                                                    Branch
                                                  </p>
                                                  <p className='text-xs'>
                                                    {violation.code_fix.branch}
                                                  </p>
                                                </div>
                                              )}
                                            </div>

                                            {/* Token Usage (if available) */}
                                            {(violation.code_fix.input_tokens ||
                                              violation.code_fix
                                                .output_tokens) && (
                                              <div className='pt-2 border-t mt-4'>
                                                <p className='text-xs text-muted-foreground'>
                                                  Token Usage: Input{" "}
                                                  {violation.code_fix
                                                    .input_tokens || 0}{" "}
                                                  / Output{" "}
                                                  {violation.code_fix
                                                    .output_tokens || 0}
                                                </p>
                                              </div>
                                            )}
                                          </div>
                                        )}

                                        {/* Failure Summary */}
                                        <div className='pt-2 border-t min-w-0 overflow-hidden'>
                                          <p className='text-xs font-medium text-muted-foreground mb-2'>
                                            Failure Summary
                                          </p>
                                          <p className='text-sm bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded p-3 break-words'>
                                            {violation.failure_summary}
                                          </p>
                                        </div>

                                        {/* HTML Code */}
                                        {violation.html && (
                                          <div className='pt-2 border-t'>
                                            <p className='text-xs font-medium text-muted-foreground mb-2 flex items-center gap-2'>
                                              <Code className='w-4 h-4' />
                                              HTML Element
                                            </p>
                                            <div className='bg-gray-900 dark:bg-gray-950 text-gray-100 rounded p-3 overflow-x-auto'>
                                              <code className='text-xs'>
                                                {violation.html}
                                              </code>
                                            </div>
                                          </div>
                                        )}

                                        {/* Target Selector */}
                                        {violation.target &&
                                          violation.target.length > 0 && (
                                            <div className='pt-2 border-t'>
                                              <p className='text-xs font-medium text-muted-foreground mb-2'>
                                                Target Selector
                                              </p>
                                              <div className='space-y-1'>
                                                {violation.target.map(
                                                  (target, idx) => (
                                                    <div
                                                      key={idx}
                                                      className='bg-gray-50 dark:bg-gray-900/50 border rounded p-2 font-mono text-xs'
                                                    >
                                                      {target}
                                                    </div>
                                                  )
                                                )}
                                              </div>
                                            </div>
                                          )}

                                        {/* Fix Suggestions */}
                                        {violation.fix_suggestions &&
                                          violation.fix_suggestions.length >
                                            0 && (
                                            <div className='pt-2 border-t'>
                                              <p className='text-xs font-medium text-muted-foreground mb-2 flex items-center gap-2'>
                                                <AlertTriangle className='w-4 h-4' />
                                                Fix Suggestions
                                              </p>
                                              <ul className='list-disc list-inside space-y-1'>
                                                {violation.fix_suggestions.map(
                                                  (suggestion, idx) => (
                                                    <li
                                                      key={idx}
                                                      className='text-sm'
                                                    >
                                                      {suggestion}
                                                    </li>
                                                  )
                                                )}
                                              </ul>
                                            </div>
                                          )}

                                        {/* Help URL */}
                                        {violation.help_url && (
                                          <div className='pt-2 border-t'>
                                            <a
                                              href={violation.help_url}
                                              target='_blank'
                                              rel='noopener noreferrer'
                                              className='text-sm text-brand-blue hover:underline flex items-center gap-1'
                                            >
                                              Learn more about this rule
                                              <ExternalLink className='w-3 h-3' />
                                            </a>
                                          </div>
                                        )}

                                        {/* Tags */}
                                        {violation.wcag_tags &&
                                          violation.wcag_tags.length > 0 && (
                                            <div className='pt-2 border-t'>
                                              <p className='text-xs font-medium text-muted-foreground mb-2'>
                                                Tags
                                              </p>
                                              <div className='flex flex-wrap gap-1'>
                                                {violation.wcag_tags.map(
                                                  (tag, idx) => (
                                                    <Badge
                                                      key={idx}
                                                      variant='outline'
                                                      className='text-xs'
                                                    >
                                                      {tag}
                                                    </Badge>
                                                  )
                                                )}
                                              </div>
                                            </div>
                                          )}
                                      </div>
                                    </Card>
                                  </td>
                                </tr>
                              )}
                            </>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>
      )}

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
                    setCurrentViolationId(null);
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

                    const toastId = showLoadingToast("Creating Jira ticket...");

                    try {
                      const requestPayload = {
                        account_id: selectedJiraUser?.account_id,
                        connection_id: jiraTicketConnectionId,
                        violation_id: currentViolationId || undefined,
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

                      const response =
                        await createJiraTicketMutation.mutateAsync(
                          requestPayload
                        );

                      dismissToast(toastId);

                      if (response.success) {
                        const ticketKey =
                          response.ticket_key || response.ticket_id || "";
                        const ticketUrl =
                          response.jira_response?.ticket_url ??
                          response.ticket_url;
                        showSuccessToast("Jira ticket created successfully!", {
                          description: ticketKey
                            ? `Ticket ${ticketKey} is ready. Click "Open in Jira" below to view or edit it.`
                            : response.message || "Ticket created",
                          descriptionClassName:
                            "text-gray-900 dark:text-gray-100 font-medium",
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

                        // Refetch violations to get updated ticket URL from API
                        if (selectedScanId) {
                          await fetchViolations(selectedScanId);
                        }

                        setJiraTicketDialogOpen(false);
                        setJiraTicketDetails(null);
                        setJiraDueDate("");
                        setSelectedJiraUser(null);
                        setUserSearchQuery("");
                        setIsUserDropdownOpen(false);
                        setCurrentViolationId(null);
                      } else {
                        showJiraErrorToast(
                          response,
                          "Failed to create Jira ticket"
                        );
                      }
                    } catch (error: any) {
                      dismissToast(toastId);
                      showJiraErrorToast(
                        error.response?.data,
                        error.message || "Failed to create Jira ticket"
                      );
                      console.error("Error creating Jira ticket:", error);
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
          )}
        </DialogContent>
      </Dialog>

      {/* ServiceNow Incident Dialog */}
      <Dialog
        open={serviceNowDialogOpen}
        onOpenChange={(open) => {
          if (!open) {
            setServiceNowTicketDetails(null);
            setCurrentViolationId(null);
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
                    setCurrentViolationId(null);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={async () => {
                    if (
                      !serviceNowTicketDetails ||
                      !serviceNowConnectionId ||
                      !currentViolationId
                    ) {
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
                          violation_id: currentViolationId,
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
                          "ServiceNow incident created successfully!",
                          {
                            description: incidentKey
                              ? `Incident ${incidentKey} is ready. Click "Open in ServiceNow" to view or edit it.`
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
                        if (selectedScanId) {
                          await fetchViolations(selectedScanId);
                        }
                        setServiceNowDialogOpen(false);
                        setServiceNowTicketDetails(null);
                        setCurrentViolationId(null);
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
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
