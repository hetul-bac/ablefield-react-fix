import { useState, useRef, useEffect } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import {
  Send,
  X,
  AlertCircle,
  GraduationCap,
  Eye,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  Download,
  FileCheck,
  Building2,
  Maximize2,
  Minimize2,
  Code2,
  Loader2,
  Shield,
  ExternalLink,
  Wrench,
  Ticket,
  AlertTriangle,
  HelpCircle,
  MapPin,
  FileCode,
  ListChecks,
  Target,
} from "lucide-react";
import { SparkleIcon } from "./ui/sparkle-icon";
import agentPhoto from "../assets/dummy-profile.png";
import { motion, AnimatePresence } from "motion/react";
import { useLocation } from "react-router-dom";
import {
  askAssistant,
  getAdminChatbotSession,
  getAdminChatbotMessages,
  AvatarType,
  type FixViolationItem,
  type ViewViolationItem,
  type DeveloperAvatarScanResult,
} from "../lib/api/assistant";
import { cn } from "./ui/utils";
import { useCurrentUser } from "../hooks/useAuth";
import { useUser } from "../lib/user-context";
import {
  useConnectorData,
  extractConnectionIds,
  extractCreatedByUserIds,
  useIsAIRemediationEnabled,
} from "../hooks/useConnectorData";
import api from "../lib/api";
import {
  showLoadingToast,
  dismissToast,
  showSuccessToast,
  showErrorToast,
} from "../lib/toast-notifications";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { useAppDispatch } from "../store/hooks";
import {
  setJiraConnectionExpired,
  clearJiraConnectionExpired,
} from "../store/slices/jiraUsersSlice";
import { setGitHubConnectionExpired } from "../store/slices/githubConnectorSlice";
import {
  useJiraUsers,
  useCreateJiraTicket,
  validateJiraToken,
  type JiraUser,
} from "../hooks/useJiraTicket";
import {
  useCreateServiceNowIncident,
  type ServiceNowTicketDetails,
} from "../hooks/useServiceNow";
import { getControlName } from "../constants/hipaa-controls";
import { getSoxControlLabel } from "../constants/sox-controls";

/** GitHub types for developer avatar repo → branch → file flow */
interface GitHubRepository {
  id: number;
  name: string;
  full_name: string;
  [key: string]: unknown;
}
interface GitHubBranch {
  name: string;
  [key: string]: unknown;
}
interface GitHubFileItem {
  name: string;
  path: string;
  type?: "file" | "dir";
  children?: GitHubFileItem[] | null;
  [key: string]: unknown;
}

const DEV_SCAN_ALLOWED_EXTENSIONS = [".html", ".htm", ".jsx", ".tsx", ".vue"];
const DEV_MAX_SELECTED_FILES = 10;

/** Render message text with ** converted to bold (no literal asterisks). */
function renderMessageWithBold(text: string) {
  const parts = text.split(/\*\*/);
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className='font-semibold text-inherit'>
        {part}
      </strong>
    ) : (
      part
    )
  );
}

/** When showing selectable control cards, show only first and last line of the message (no options list). */
function getFirstAndLastLines(message: string): string {
  const lines = message
    .split(/\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return message;
  if (lines.length === 1) return lines[0];
  return `${lines[0]}\n\n${lines[lines.length - 1]}`;
}

/** Single violation from GET /api/wcag/scan/:scanId/violations (scan_id added when merging) */
interface WcagViolation {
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
  /** Set when merging violations from multiple scans (for generate-fix and GitHub link) */
  scan_id?: string;
  code_fix?: {
    github_url?: string;
    repository?: string;
    branch?: string;
    file_path?: string;
    before?: string;
    after?: string;
    explanation?: string;
    changes?: string[];
    [key: string]: unknown;
  };
}

interface WcagViolationsResponse {
  success: boolean;
  scan_id: string;
  total: number;
  violations: WcagViolation[];
}

/** Response from POST /api/wcag/scan/files (multiple files) */
interface WcagScanFileResponse {
  success: boolean;
  branch: string;
  repository: string;
  total_files: number;
  successful_scans: number;
  failed_scans: number;
  total_time_ms: number;
  scans: Array<{
    file_path: string;
    scan_id?: string;
    success: boolean;
    error?: string;
    summary?: {
      file_path: string;
      scan_id: string;
      total_violations: number;
      passes: number;
      incomplete: number;
      scan_time_ms: number;
      by_impact?: {
        critical: number;
        serious: number;
        moderate: number;
        minor: number;
      };
      by_wcag_level?: { A: number; AA: number; AAA: number };
    };
  }>;
}

interface Message {
  id: string;
  text: string;
  sender: "user" | "ai";
  timestamp: Date;
  avatar?: AvatarType;
  report_url?: string;
  control_ids?: string[];
  control_names?: Record<string, string>; // Map of control_id -> control_name
  /** Compliance Office: SOX control options to show as clickable buttons */
  clickable_options?: string[];
  /** Super Admin: selection options when response has selection_type (e.g. validation_mode) */
  selection_options?: { id: string; label: string }[];
  /** Super Admin: type of selection */
  selection_type?: string;
  /** Developer avatar: missing info (repo, branch, file_paths) - show step UI */
  missing_variables?: string[];
  intent?: string;
  /** Developer avatar: file(s) user mentioned to scan – scan these once repo+branch selected */
  mentioned_files?: string[];
  pending_file_validation?: boolean;
  /** Developer avatar: context already provided (e.g. branch) – skip that step */
  extracted_context?: { branch?: string };
  /** Developer avatar: scan IDs from WCAG scan so user can view violation details */
  scan_ids?: string[];
  /** Loaded violations when user clicks "Show violation details" */
  violations?: WcagViolation[];
  violationsLoading?: boolean;
  /** Violation IDs that are expanded to show more details */
  expandedViolationIds?: string[];
  /** scan_id -> { repository, branch, file_path } for building GitHub links */
  scanContext?: Record<
    string,
    { repository: string; branch: string; file_path: string }
  >;
  /** Developer avatar: fix_violations response – violations with code_fix (before/after, etc.) */
  fix_violations_result?: {
    filters?: {
      branch?: string;
      file_paths?: string[];
      owner?: string;
      repo?: string;
      wcag_level?: string;
    };
    total_fixed: number;
    total_violations_processed: number;
    violations: FixViolationItem[];
  };
  /** Developer avatar: view_violations response – list of violations (e.g. "show violations") */
  view_violations_result?: {
    scan_id: string;
    total: number;
    limit: number;
    offset: number;
    has_more: boolean;
    remaining: number;
    violations: ViewViolationItem[];
  };
}

/** All avatar types (for roles that can access every avatar). */
const ALL_AVATARS: AvatarType[] = [
  "instructor",
  "superAdmin",
  "developer",
  "complianceOffice",
  "auditor",
];

/** Avatars available per user role.
 * Uses API role display names (Super Admin, Billing Admin, Team Lead, Team Member, Compliance Officer, Auditor, Dev).
 * - Platform Advisor (instructor): All roles
 * - Team Lead: all avatars
 * - Company Admin / Super Admin: all avatars
* - Dev: Platform Advisor + developer avatar
   * - Compliance Officer: Platform Advisor + compliance officer avatar
   * - Auditor: Platform Advisor + auditor avatar
 */
const AVATAR_BY_ROLE: Record<string, AvatarType[]> = {
  "Super Admin": ALL_AVATARS,
  "Billing Admin": ["instructor"],
  "Team Lead": ALL_AVATARS,
  "Team Member": ["instructor"],
  "Compliance Officer": ["instructor", "complianceOffice"],
  Auditor: ["instructor", "auditor"],
  Dev: ["instructor", "developer"],
  "Platform Super Admin": ALL_AVATARS,
  "Company Admin": ALL_AVATARS,
  Member: ["instructor"],
};

interface FloatingAIAssistantProps {
  moduleType?: "healthcare" | "financial" | "workforce";
  userRole?: string;
}

export function FloatingAIAssistant({
  moduleType: propModuleType,
  userRole,
}: FloatingAIAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedAvatar, setSelectedAvatar] =
    useState<AvatarType>("instructor");
  const [isAvatarSelectorOpen, setIsAvatarSelectorOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const avatarSelectorRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const { data: currentUser } = useCurrentUser();
  const { getCompany } = useUser();
  const companyMembership = getCompany();
  const organizationId =
    companyMembership?.id || companyMembership?.company_id || "";
  const { data: connectorDataResponse } = useConnectorData(organizationId);
  const connectionIds = connectorDataResponse
    ? extractConnectionIds(connectorDataResponse)
    : {};
  // Org-level connector created_by_user.user_id – used for auditor avatar and compliance APIs
  const createdByUserIds = connectorDataResponse
    ? extractCreatedByUserIds(connectorDataResponse)
    : {};
  const isAIRemediationEnabled = useIsAIRemediationEnabled(
    organizationId || undefined
  );
  const githubConnectionId =
    connectionIds["github"] || connectionIds["github-sox"];
  const jiraTicketConnectionId = connectionIds["jira-automation"];
  const serviceNowConnectionId = connectionIds["servicenow"];
  const dispatch = useAppDispatch();
  const { data: jiraUsersResponse } = useJiraUsers(jiraTicketConnectionId);
  const createJiraTicketMutation = useCreateJiraTicket();
  const createServiceNowIncidentMutation = useCreateServiceNowIncident();
  const jiraUsers = jiraUsersResponse?.users ?? [];

  // Developer avatar: repo → branch → file → scan flow (when API returns missing_variables)
  const [devRepositories, setDevRepositories] = useState<GitHubRepository[]>(
    []
  );
  const [devSelectedRepo, setDevSelectedRepo] =
    useState<GitHubRepository | null>(null);
  const [devBranches, setDevBranches] = useState<GitHubBranch[]>([]);
  const [devSelectedBranch, setDevSelectedBranch] =
    useState<GitHubBranch | null>(null);
  const [devFiles, setDevFiles] = useState<GitHubFileItem[]>([]);
  const [devSelectedFiles, setDevSelectedFiles] = useState<GitHubFileItem[]>(
    []
  );
  const [devLoadingRepos, setDevLoadingRepos] = useState(false);
  const [devLoadingBranches, setDevLoadingBranches] = useState(false);
  const [devLoadingFiles, setDevLoadingFiles] = useState(false);
  const [devScanning, setDevScanning] = useState(false);
  const [devRepoError, setDevRepoError] = useState<string | null>(null);
  const [devBranchError, setDevBranchError] = useState<string | null>(null);
  const [devFileError, setDevFileError] = useState<string | null>(null);

  // Violation actions: generate fix, Jira, ServiceNow
  const [generatingFixForViolationId, setGeneratingFixForViolationId] =
    useState<string | null>(null);
  const [jiraDialogOpen, setJiraDialogOpen] = useState(false);
  const [jiraTicketDetails, setJiraTicketDetails] = useState<{
    summary: string;
    description: string;
    project_key: string;
    issue_type: string;
    priority: string;
    labels: string[];
  } | null>(null);
  const [jiraDueDate, setJiraDueDate] = useState("");
  const [selectedJiraUser, setSelectedJiraUser] = useState<JiraUser | null>(
    null
  );
  const [violationForTicket, setViolationForTicket] =
    useState<WcagViolation | null>(null);
  const [serviceNowDialogOpen, setServiceNowDialogOpen] = useState(false);
  const [serviceNowTicketDetails, setServiceNowTicketDetails] =
    useState<ServiceNowTicketDetails | null>(null);

  /** Stored scan_id from any response – passed in next developer avatar API call */
  const [storedDeveloperScanId, setStoredDeveloperScanId] = useState<
    string | null
  >(null);

  /** Session ID for Super Admin avatar – fetched when avatar is first opened */
  const [adminChatbotSessionId, setAdminChatbotSessionId] = useState<
    string | null
  >(null);

  /** Loading state when fetching Super Admin chat history */
  const [isLoadingAdminHistory, setIsLoadingAdminHistory] = useState(false);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // Close avatar selector when clicking outside
  useEffect(() => {
    if (!isAvatarSelectorOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        avatarSelectorRef.current &&
        !avatarSelectorRef.current.contains(event.target as Node)
      ) {
        setIsAvatarSelectorOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isAvatarSelectorOpen]);

  // Reset to instructor if selected avatar is not allowed for current role
  useEffect(() => {
    if (!allowedAvatars.includes(selectedAvatar)) {
      setSelectedAvatar("instructor");
    }
  }, [userRole]);

  // Reset developer flow when switching away from developer avatar; reset admin history loading
  useEffect(() => {
    if (selectedAvatar !== "developer") {
      setDevSelectedRepo(null);
      setDevBranches([]);
      setDevSelectedBranch(null);
      setDevFiles([]);
      setDevSelectedFiles([]);
      setDevRepositories([]);
      setStoredDeveloperScanId(null);
    }
    if (selectedAvatar !== "superAdmin") {
      setIsLoadingAdminHistory(false);
    }
  }, [selectedAvatar]);

  // Fetch repos when last AI message has missing_variables including "repo"
  const lastMessageWithMissingVars = [...messages]
    .reverse()
    .find(
      (m) =>
        m.sender === "ai" &&
        m.missing_variables &&
        m.missing_variables.length > 0
    );
  const devMissingVars = lastMessageWithMissingVars?.missing_variables ?? [];
  const needsRepo = devMissingVars.includes("repo");
  const needsBranch = devMissingVars.includes("branch");
  const needsFilePaths = devMissingVars.includes("file_paths");

  useEffect(() => {
    if (
      selectedAvatar !== "developer" ||
      !githubConnectionId ||
      !needsRepo ||
      devRepositories.length > 0
    ) {
      return;
    }
    let cancelled = false;
    setDevLoadingRepos(true);
    setDevRepoError(null);
    api
      .get<{ repositories?: GitHubRepository[] }>(
        `/api/github/connection/${githubConnectionId}/repositories`
      )
      .then(({ data }) => {
        if (!cancelled) {
          const repos = data?.repositories ?? [];
          setDevRepositories(repos);
        }
      })
      .catch((e: any) => {
        if (!cancelled) {
          const status = e?.response?.status;
          const code = e?.response?.data?.error_code;
          if (
            githubConnectionId &&
            (status === 401 || status === 400) &&
            (code === "INVALID_JWT" || code === "CREDENTIAL_VERIFICATION_FAILED")
          ) {
            dispatch(setGitHubConnectionExpired(githubConnectionId));
          }
          setDevRepoError(
            e instanceof Error ? e.message : "Failed to load repositories"
          );
        }
      })
      .finally(() => {
        if (!cancelled) setDevLoadingRepos(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedAvatar, githubConnectionId, needsRepo, devRepositories.length, dispatch]);

  // Auto-detect module type from current route
  const getModuleTypeFromRoute = ():
    | "healthcare"
    | "financial"
    | "workforce"
    | undefined => {
    if (location.pathname.includes("/compliance/healthcare")) {
      return "healthcare";
    } else if (location.pathname.includes("/compliance/financials")) {
      return "financial";
    } else if (location.pathname.includes("/compliance/workforce")) {
      return "workforce";
    }
    return undefined;
  };

  const moduleType = propModuleType || getModuleTypeFromRoute();

  // Avatars available for current user role. Platform Advisor (instructor) is always available.
  const allowedAvatars: AvatarType[] = AVATAR_BY_ROLE[userRole || ""] ?? [
    "instructor",
  ];

  const avatarConfig = {
    instructor: {
      name: "Platform Advisor",
      icon: GraduationCap,
      color: "bg-brand-teal",
      borderColor: "border-brand-teal",
      description: "Your accessibility & compliance guide",
      welcomeMessage:
        "Hello! I'm Platform Advisor. I'm here to help with accessibility testing, compliance requirements, platform features, integrations, and course recommendations. What would you like to explore?",
      placeholder: "Ask about accessibility and compliance...",
    },
    auditor: {
      name: "Auditor",
      icon: Eye,
      color: "bg-purple-600",
      borderColor: "border-purple-600",
      description: "Expert compliance and reporting assistant",
      welcomeMessage:
        "Hi! I'm your Auditor assistant. I can help you understand compliance requirements, explain policy clauses, and guide you through policy creation. What would you like to know?",
      placeholder: "Ask about policy requirements and reports...",
    },
    complianceOffice: {
      name: "Compliance Office",
      icon: Building2,
      color: "bg-amber-600",
      borderColor: "border-amber-600",
      description: "SOX and compliance gaps assistant",
      welcomeMessage:
        "Hi! I'm your Compliance Office assistant. I can help you understand SOX and other compliance gaps. What would you like to know?",
      placeholder: "Ask about SOX and compliance gaps...",
    },
    developer: {
      name: "Developer",
      icon: Code2,
      color: "bg-emerald-600",
      borderColor: "border-emerald-600",
      description: "WCAG scans, fixes, and code violations",
      welcomeMessage:
        "Hi! I'm your Developer assistant. I help with WCAG accessibility—scanning your repo, showing violations, and suggesting code fixes. Share your GitHub repo and branch (or specific files) to get started. What would you like to do?",
      placeholder: "e.g. Scan my repo, show violations, fix this issue...",
    },
    superAdmin: {
      name: "Super Admin",
      icon: Shield,
      color: "bg-indigo-600",
      borderColor: "border-indigo-600",
      description: "Admin assistant for connectors and platform",
      welcomeMessage:
        "Hi! I'm your Super Admin assistant. I can help you verify connector configurations, test connections, and answer platform administration questions. What would you like to know?",
      placeholder: "e.g. Test all connections, verify connector config...",
    },
  };

  const currentAvatar = avatarConfig[selectedAvatar];

  // Send message to API and get response
  const sendMessageToAPI = async (question: string) => {
    try {
      const orgId = currentUser?.company_memberships?.[0]?.id ?? organizationId;
      // For auditor/compliance officer avatars, use org-level connector user_id (not logged-in user id)
      const connectorKeyForModule =
        moduleType === "healthcare"
          ? "aws-hipaa"
          : moduleType === "financial"
            ? "peoplesoft-oracle"
            : moduleType === "workforce"
              ? "peoplesoft-dcaa"
              : null;
      const orgComplianceUserId = connectorKeyForModule
        ? createdByUserIds[connectorKeyForModule]
        : createdByUserIds["aws-hipaa"] ??
          createdByUserIds["peoplesoft-oracle"] ??
          createdByUserIds["peoplesoft-dcaa"];
      // Developer avatar & WCAG: use org GitHub connector user_id
      const orgGitHubUserId =
        createdByUserIds["github"] ?? createdByUserIds["github-sox"];
      const userId =
        selectedAvatar === "developer"
          ? orgGitHubUserId ?? currentUser?.id
          : selectedAvatar === "complianceOffice"
            ? orgComplianceUserId ?? currentUser?.id
            : selectedAvatar === "auditor" && connectorKeyForModule
              ? createdByUserIds[connectorKeyForModule] ?? currentUser?.id
              : selectedAvatar === "auditor"
                ? orgComplianceUserId ?? currentUser?.id
                : currentUser?.id;
      const scanIdToSend =
        selectedAvatar === "developer" ? storedDeveloperScanId : undefined;
      const adminSessionIdToSend =
        selectedAvatar === "superAdmin"
          ? adminChatbotSessionId ?? undefined
          : undefined;

      const response = await askAssistant(
        question,
        selectedAvatar || "instructor",
        userId,
        orgId,
        scanIdToSend ?? undefined,
        adminSessionIdToSend
      );
      return response;
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Failed to get response from assistant";
      throw new Error(errorMessage);
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue.trim(),
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsTyping(true);
    setError(null);

    try {
      const response = await sendMessageToAPI(userMessage.text);

      // Parse controls from message if present
      const { cleanedMessage, controlNames } = parseControlsFromMessage(
        response.message
      );

      // Determine what message to show
      let displayMessage = response.message;
      if (response.control_ids && response.control_ids.length > 0) {
        // When we show selectable control cards below, keep only first and last line (no options list)
        displayMessage = response.human_in_loop
          ? "Please select a control ID to generate a report."
          : getFirstAndLastLines(response.message);
      } else if (Object.keys(controlNames).length > 0) {
        displayMessage = cleanedMessage;
      }

      // Developer avatar returned full scan result (user provided repo + branch + file)
      let scanIdsFromResult: string[] = [];
      let scanContextFromResult: Record<
        string,
        { repository: string; branch: string; file_path: string }
      > = {};
      if (response.scan_result) {
        const data = response.scan_result as DeveloperAvatarScanResult;
        const scans = data.scans ?? [];
        const totalViolations = scans.reduce(
          (sum, s) => sum + (s.summary?.total_violations ?? 0),
          0
        );
        const successCount = data.successful_scans ?? 0;
        const failCount = data.failed_scans ?? 0;
        const repoLabel = data.repository ?? "";
        const branchLabel = data.branch ?? "";
        const byLevel = { A: 0, AA: 0, AAA: 0 };
        const byImpact = { critical: 0, serious: 0, moderate: 0, minor: 0 };
        for (const s of scans) {
          const l = s.summary?.by_wcag_level;
          if (l) {
            byLevel.A += l.A ?? 0;
            byLevel.AA += l.AA ?? 0;
            byLevel.AAA += l.AAA ?? 0;
          }
          const i = s.summary?.by_impact;
          if (i) {
            byImpact.critical += i.critical ?? 0;
            byImpact.serious += i.serious ?? 0;
            byImpact.moderate += i.moderate ?? 0;
            byImpact.minor += i.minor ?? 0;
          }
        }
        const failedScans = scans.filter((s) => !s.success && s.error);
        let text = `Scan complete for ${repoLabel} (${branchLabel}).\n`;
        text += `• ${successCount} file(s) scanned successfully`;
        if (failCount > 0) text += `, ${failCount} failed`;
        text += ` in ${data.total_time_ms ?? 0}ms.\n`;
        if (failedScans.length > 0) {
          text += `\n⚠️ Scan errors:\n`;
          for (const failed of failedScans) {
            text += `• ${failed.file_path}: ${
              failed.error || "Unknown error"
            }\n`;
          }
        }
        if (totalViolations > 0) {
          text += `• ${totalViolations} total violation(s) found.\n`;
          const levelParts = [];
          if (byLevel.A) levelParts.push(`A: ${byLevel.A}`);
          if (byLevel.AA) levelParts.push(`AA: ${byLevel.AA}`);
          if (byLevel.AAA) levelParts.push(`AAA: ${byLevel.AAA}`);
          if (levelParts.length)
            text += `• By WCAG level: ${levelParts.join(", ")}.\n`;
          const impactParts = [];
          if (byImpact.critical)
            impactParts.push(`Critical: ${byImpact.critical}`);
          if (byImpact.serious)
            impactParts.push(`Serious: ${byImpact.serious}`);
          if (byImpact.moderate)
            impactParts.push(`Moderate: ${byImpact.moderate}`);
          if (byImpact.minor) impactParts.push(`Minor: ${byImpact.minor}`);
          if (impactParts.length)
            text += `• By impact: ${impactParts.join(", ")}.\n`;
        }
        if (failedScans.length === 0) {
          text += `\nI can show the violations in detail if you'd like. View results in Accessibility → CI/CD (History tab).`;
        }
        displayMessage = text;
        scanIdsFromResult = scans
          .map((s) => s.scan_id)
          .filter((id): id is string => !!id);
        for (const s of scans) {
          if (s.scan_id && s.file_path) {
            scanContextFromResult[s.scan_id] = {
              repository: data.repository ?? repoLabel,
              branch: data.branch ?? branchLabel,
              file_path: s.file_path,
            };
          }
        }
        if (scanIdsFromResult.length > 0) {
          setStoredDeveloperScanId(scanIdsFromResult[0]);
        }
      }

      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: displayMessage,
        sender: "ai",
        timestamp: new Date(),
        avatar: selectedAvatar || "instructor",
        report_url: response.report_url,
        control_ids: response.control_ids,
        control_names:
          Object.keys(controlNames).length > 0 ? controlNames : undefined,
        clickable_options: response.clickable_options,
        ...(response.selection_options?.length && {
          selection_options: response.selection_options,
          selection_type: response.selection_type,
        }),
        ...(response.missing_variables?.length && {
          missing_variables: response.missing_variables,
          intent: response.intent,
          ...(response.mentioned_files?.length && {
            mentioned_files: response.mentioned_files,
            pending_file_validation: response.pending_file_validation,
          }),
          ...(response.extracted_context && {
            extracted_context: response.extracted_context,
          }),
        }),
        ...(response.fix_violations_result && {
          fix_violations_result: response.fix_violations_result,
          expandedViolationIds: [],
        }),
        ...(response.view_violations_result && {
          view_violations_result: response.view_violations_result,
          expandedViolationIds: [],
        }),
        ...(response.scan_result &&
          scanIdsFromResult.length > 0 && {
            scan_ids: scanIdsFromResult,
            scanContext: scanContextFromResult,
          }),
      };
      if (response.view_violations_result?.scan_id) {
        setStoredDeveloperScanId(response.view_violations_result.scan_id);
      }
      if (response.admin_session_id) {
        setAdminChatbotSessionId(response.admin_session_id);
      }
      if (response.missing_variables?.length) {
        setDevSelectedRepo(null);
        setDevBranches([]);
        setDevSelectedBranch(null);
        setDevFiles([]);
        setDevSelectedFiles([]);
      }
      setMessages((prev) => [...prev, aiResponse]);
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.";
      setError(errorMessage);
    } finally {
      setIsTyping(false);
    }
  };

  // Send a message when user clicks a Compliance Office clickable option
  const handleClickableOptionClick = async (option: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      text: option,
      sender: "user",
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsTyping(true);
    setError(null);

    try {
      const response = await sendMessageToAPI(option);
      const { cleanedMessage, controlNames } = parseControlsFromMessage(
        response.message
      );
      let displayMessage = response.message;
      if (response.control_ids && response.control_ids.length > 0) {
        displayMessage = response.human_in_loop
          ? "Please select a control ID to generate a report."
          : getFirstAndLastLines(response.message);
      } else if (Object.keys(controlNames).length > 0) {
        displayMessage = cleanedMessage;
      }

      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: displayMessage,
        sender: "ai",
        timestamp: new Date(),
        avatar: selectedAvatar || "instructor",
        report_url: response.report_url,
        control_ids: response.control_ids,
        control_names:
          Object.keys(controlNames).length > 0 ? controlNames : undefined,
        clickable_options: response.clickable_options,
      };
      setMessages((prev) => [...prev, aiResponse]);
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.";
      setError(errorMessage);
    } finally {
      setIsTyping(false);
    }
  };

  // Super Admin: send selected option (e.g. validation_mode) as next message; session_id is already sent via adminChatbotSessionId
  const handleSelectionOptionClick = async (
    optionId: string,
    optionLabel: string
  ) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      text: optionLabel,
      sender: "user",
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsTyping(true);
    setError(null);

    try {
      const response = await sendMessageToAPI(optionId);
      const { cleanedMessage, controlNames } = parseControlsFromMessage(
        response.message
      );
      let displayMessage = response.message;
      if (response.control_ids && response.control_ids.length > 0) {
        displayMessage = response.human_in_loop
          ? "Please select a control ID to generate a report."
          : getFirstAndLastLines(response.message);
      } else if (Object.keys(controlNames).length > 0) {
        displayMessage = cleanedMessage;
      }

      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: displayMessage,
        sender: "ai",
        timestamp: new Date(),
        avatar: selectedAvatar || "instructor",
        report_url: response.report_url,
        control_ids: response.control_ids,
        control_names:
          Object.keys(controlNames).length > 0 ? controlNames : undefined,
        clickable_options: response.clickable_options,
        ...(response.selection_options?.length && {
          selection_options: response.selection_options,
          selection_type: response.selection_type,
        }),
      };
      if (response.admin_session_id) {
        setAdminChatbotSessionId(response.admin_session_id);
      }
      setMessages((prev) => [...prev, aiResponse]);
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.";
      setError(errorMessage);
    } finally {
      setIsTyping(false);
    }
  };

  const handleAvatarSelection = async (avatar: AvatarType) => {
    setSelectedAvatar(avatar);
    setIsAvatarSelectorOpen(false);
    setError(null);
    setMessages([]);
    if (avatar === "developer") {
      setIsExpanded(true);
    }
    if (avatar === "superAdmin") {
      const userId = currentUser?.id;
      const orgId =
        companyMembership?.id || companyMembership?.company_id || "";
      if (userId && orgId) {
        setIsLoadingAdminHistory(true);
        try {
          let sessionId = adminChatbotSessionId;
          if (!sessionId) {
            sessionId = await getAdminChatbotSession(userId, orgId);
            if (sessionId) setAdminChatbotSessionId(sessionId);
          }
          if (sessionId) {
            const res = await getAdminChatbotMessages(sessionId, userId, {
              offset: 0,
              limit: 5,
            });
            const loadedMessages: Message[] = (res.messages ?? []).map((m) => ({
              id: String(m.id),
              text: m.content,
              sender: m.role === "user" ? "user" : "ai",
              timestamp: new Date(m.created_at),
              avatar: m.role === "assistant" ? "superAdmin" : undefined,
            }));
            setMessages(loadedMessages);
          }
        } catch (err) {
          console.warn(
            "[FloatingAIAssistant] Failed to fetch admin chatbot session/messages:",
            err
          );
        } finally {
          setIsLoadingAdminHistory(false);
        }
      }
    }
  };

  // Flatten GitHub tree for developer avatar file list
  const flattenTree = (
    items: GitHubFileItem[],
    parentPath: string = ""
  ): GitHubFileItem[] => {
    const flattened: GitHubFileItem[] = [];
    items.forEach((item) => {
      const isDirectory =
        item.children != null &&
        Array.isArray(item.children) &&
        item.children.length > 0;
      const path =
        item.path || (parentPath ? `${parentPath}/${item.name}` : item.name);
      flattened.push({
        ...item,
        type: isDirectory ? "dir" : "file",
        path,
      });
      if (isDirectory && item.children) {
        flattened.push(...flattenTree(item.children, path));
      }
    });
    return flattened;
  };

  const isDevFileScannable = (file: GitHubFileItem): boolean => {
    if (!file.name) return false;
    const ext = file.name.toLowerCase().includes(".")
      ? "." + file.name.toLowerCase().split(".").pop()
      : "";
    return DEV_SCAN_ALLOWED_EXTENSIONS.includes(ext);
  };

  const devHandleRepoClick = async (repo: GitHubRepository) => {
    if (!githubConnectionId || !repo.full_name) return;
    if (devSelectedRepo?.id === repo.id) {
      setDevSelectedRepo(null);
      setDevBranches([]);
      setDevSelectedBranch(null);
      setDevFiles([]);
      setDevSelectedFiles([]);
      return;
    }
    setDevSelectedRepo(repo);
    setDevSelectedBranch(null);
    setDevFiles([]);
    setDevSelectedFiles([]);

    // Branch already provided (e.g. "scan test.html on main"): scan immediately with repo + extracted branch (skip loading branches)
    if (
      lastMessageWithMissingVars?.mentioned_files?.length &&
      lastMessageWithMissingVars?.extracted_context?.branch
    ) {
      devHandleScanMentionedFiles(lastMessageWithMissingVars, {
        repo,
        branch: { name: lastMessageWithMissingVars.extracted_context.branch },
      });
      return;
    }

    setDevLoadingBranches(true);
    setDevBranchError(null);
    try {
      const { data } = await api.get<{ branches?: GitHubBranch[] }>(
        `/api/github/connection/${githubConnectionId}/repository/${repo.full_name}/branches`
      );
      const branchList = data?.branches ?? (Array.isArray(data) ? data : []);
      setDevBranches(branchList);
    } catch (e: any) {
      const status = e?.response?.status;
      const code = e?.response?.data?.error_code;
      if (
        githubConnectionId &&
        (status === 401 || status === 400) &&
        (code === "INVALID_JWT" || code === "CREDENTIAL_VERIFICATION_FAILED")
      ) {
        dispatch(setGitHubConnectionExpired(githubConnectionId));
      }
      setDevBranchError(
        e instanceof Error ? e.message : "Failed to load branches"
      );
      setDevBranches([]);
    } finally {
      setDevLoadingBranches(false);
    }
  };

  const devHandleBranchClick = async (branch: GitHubBranch) => {
    if (!githubConnectionId || !devSelectedRepo?.full_name) return;
    if (devSelectedBranch?.name === branch.name) {
      setDevSelectedBranch(null);
      setDevFiles([]);
      setDevSelectedFiles([]);
      return;
    }
    setDevSelectedBranch(branch);
    setDevFiles([]);
    setDevSelectedFiles([]);

    setDevLoadingFiles(true);
    setDevFileError(null);
    try {
      const { data } = await api.get<{
        files?: GitHubFileItem[];
        items?: GitHubFileItem[];
        tree?: GitHubFileItem[];
      }>(
        `/api/github/connection/${githubConnectionId}/repository/${devSelectedRepo.full_name}/tree?branch=${branch.name}&recursive=true`
      );
      const raw =
        data?.files ??
        data?.items ??
        data?.tree ??
        (Array.isArray(data) ? data : []);
      const flat = flattenTree(Array.isArray(raw) ? raw : []);
      const scannable = flat.filter(
        (f) => (f.type || "file") === "file" && isDevFileScannable(f)
      );
      setDevFiles(scannable);

      // After tree API: if user mentioned specific file(s), call scan files API with mentioned_files
      if (lastMessageWithMissingVars?.mentioned_files?.length) {
        devHandleScanMentionedFiles(lastMessageWithMissingVars, {
          branch,
          repo: devSelectedRepo,
        });
      }
    } catch (e: any) {
      const status = e?.response?.status;
      const code = e?.response?.data?.error_code;
      if (
        githubConnectionId &&
        (status === 401 || status === 400) &&
        (code === "INVALID_JWT" || code === "CREDENTIAL_VERIFICATION_FAILED")
      ) {
        dispatch(setGitHubConnectionExpired(githubConnectionId));
      }
      setDevFileError(e instanceof Error ? e.message : "Failed to load files");
      setDevFiles([]);
    } finally {
      setDevLoadingFiles(false);
    }
  };

  const devHandleFileToggle = (file: GitHubFileItem) => {
    const isSelected = devSelectedFiles.some((f) => f.path === file.path);
    if (isSelected) {
      setDevSelectedFiles((prev) => prev.filter((f) => f.path !== file.path));
    } else if (devSelectedFiles.length < DEV_MAX_SELECTED_FILES) {
      setDevSelectedFiles((prev) => [...prev, file]);
    }
  };

  const devHandleScan = async () => {
    if (
      !devSelectedRepo ||
      !devSelectedBranch ||
      devSelectedFiles.length === 0 ||
      !githubConnectionId
    ) {
      setError("Please select repository, branch, and at least one file.");
      return;
    }
    const [owner, repo] = devSelectedRepo.full_name.split("/");
    if (!owner || !repo) {
      setError("Invalid repository format.");
      return;
    }
    const filePaths = devSelectedFiles
      .map((f) => f.path)
      .filter((p): p is string => !!p);
    setDevScanning(true);
    setError(null);
    try {
      const { data } = await api.post<WcagScanFileResponse>(
        "/api/wcag/scan/files",
        {
          github_connection_id: githubConnectionId,
          owner,
          repo,
          branch: devSelectedBranch.name,
          file_paths: filePaths,
          generate_fixes: true,
        }
      );

      const scans = data.scans ?? [];
      const totalViolations = scans.reduce(
        (sum, s) => sum + (s.summary?.total_violations ?? 0),
        0
      );
      const successCount = data.successful_scans ?? 0;
      const failCount = data.failed_scans ?? 0;
      const repoLabel = data.repository || devSelectedRepo.full_name;
      const branchLabel = data.branch || devSelectedBranch.name;

      // Aggregate by_wcag_level and by_impact across all scans
      const byLevel = { A: 0, AA: 0, AAA: 0 };
      const byImpact = { critical: 0, serious: 0, moderate: 0, minor: 0 };
      for (const s of scans) {
        const l = s.summary?.by_wcag_level;
        if (l) {
          byLevel.A += l.A ?? 0;
          byLevel.AA += l.AA ?? 0;
          byLevel.AAA += l.AAA ?? 0;
        }
        const i = s.summary?.by_impact;
        if (i) {
          byImpact.critical += i.critical ?? 0;
          byImpact.serious += i.serious ?? 0;
          byImpact.moderate += i.moderate ?? 0;
          byImpact.minor += i.minor ?? 0;
        }
      }

      // Collect failed scans with error messages
      const failedScans = scans.filter((s) => !s.success && s.error);

      let text = `Scan complete for ${repoLabel} (${branchLabel}).\n`;
      text += `• ${successCount} file(s) scanned successfully`;
      if (failCount > 0) text += `, ${failCount} failed`;
      text += ` in ${data.total_time_ms ?? 0}ms.\n`;

      // Show error messages for failed scans
      if (failedScans.length > 0) {
        text += `\n⚠️ Scan errors:\n`;
        for (const failed of failedScans) {
          text += `• ${failed.file_path}: ${failed.error || "Unknown error"}\n`;
        }
      }

      if (totalViolations > 0) {
        text += `• ${totalViolations} total violation(s) found.\n`;
        const levelParts = [];
        if (byLevel.A) levelParts.push(`A: ${byLevel.A}`);
        if (byLevel.AA) levelParts.push(`AA: ${byLevel.AA}`);
        if (byLevel.AAA) levelParts.push(`AAA: ${byLevel.AAA}`);
        if (levelParts.length) {
          text += `• By WCAG level: ${levelParts.join(", ")}.\n`;
        }
        const impactParts = [];
        if (byImpact.critical)
          impactParts.push(`Critical: ${byImpact.critical}`);
        if (byImpact.serious) impactParts.push(`Serious: ${byImpact.serious}`);
        if (byImpact.moderate)
          impactParts.push(`Moderate: ${byImpact.moderate}`);
        if (byImpact.minor) impactParts.push(`Minor: ${byImpact.minor}`);
        if (impactParts.length) {
          text += `• By impact: ${impactParts.join(", ")}.\n`;
        }
      }
      if (failedScans.length === 0) {
        text += `\nI can show the violations in detail if you'd like. View results in Accessibility → CI/CD (History tab).`;
      }

      const scanIds = scans
        .map((s) => s.scan_id)
        .filter((id): id is string => !!id);
      if (scanIds.length > 0) {
        setStoredDeveloperScanId(scanIds[0]);
      }
      const scanContext: Record<
        string,
        { repository: string; branch: string; file_path: string }
      > = {};
      const repoLabelForContext = data.repository || devSelectedRepo.full_name;
      const branchLabelForContext = data.branch || devSelectedBranch.name;
      for (const s of scans) {
        if (s.scan_id && s.file_path) {
          scanContext[s.scan_id] = {
            repository: repoLabelForContext,
            branch: branchLabelForContext,
            file_path: s.file_path,
          };
        }
      }

      const successMessage: Message = {
        id: (Date.now() + 1).toString(),
        text,
        sender: "ai",
        timestamp: new Date(),
        avatar: "developer",
        ...(scanIds.length > 0 && { scan_ids: scanIds }),
        ...(Object.keys(scanContext).length > 0 && { scanContext }),
        ...(failedScans.length > 0 && {
          missing_variables: ["repo", "branch"] as string[],
          mentioned_files: filePaths,
          intent: "scan",
        }),
      };
      setMessages((prev) => [...prev, successMessage]);
      setDevSelectedRepo(null);
      setDevBranches([]);
      setDevSelectedBranch(null);
      setDevFiles([]);
      setDevSelectedFiles([]);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Failed to start scan. Please try again."
      );
    } finally {
      setDevScanning(false);
    }
  };

  /** Scan using file(s) user mentioned (e.g. "scan test.html"). Pass overrides when triggering from branch click to avoid stale state. */
  const devHandleScanMentionedFiles = async (
    message: Message,
    overrides?: { branch: GitHubBranch; repo: GitHubRepository }
  ) => {
    const repoRef = overrides?.repo ?? devSelectedRepo;
    const branchRef = overrides?.branch ?? devSelectedBranch;
    const filePaths =
      message.mentioned_files?.filter((p): p is string => !!p) ?? [];
    if (
      !repoRef ||
      !branchRef ||
      filePaths.length === 0 ||
      !githubConnectionId
    ) {
      setError(
        "Please select repository and branch, or provide file(s) to scan."
      );
      return;
    }
    const [owner, repo] = repoRef.full_name.split("/");
    if (!owner || !repo) {
      setError("Invalid repository format.");
      return;
    }
    setDevScanning(true);
    setError(null);
    try {
      const { data } = await api.post<WcagScanFileResponse>(
        "/api/wcag/scan/files",
        {
          github_connection_id: githubConnectionId,
          owner,
          repo,
          branch: branchRef.name,
          file_paths: filePaths,
          generate_fixes: true,
        }
      );

      const scans = data.scans ?? [];
      const totalViolations = scans.reduce(
        (sum, s) => sum + (s.summary?.total_violations ?? 0),
        0
      );
      const successCount = data.successful_scans ?? 0;
      const failCount = data.failed_scans ?? 0;
      const repoLabel = data.repository || repoRef.full_name;
      const branchLabel = data.branch || branchRef.name;

      const byLevel = { A: 0, AA: 0, AAA: 0 };
      const byImpact = { critical: 0, serious: 0, moderate: 0, minor: 0 };
      for (const s of scans) {
        const l = s.summary?.by_wcag_level;
        if (l) {
          byLevel.A += l.A ?? 0;
          byLevel.AA += l.AA ?? 0;
          byLevel.AAA += l.AAA ?? 0;
        }
        const i = s.summary?.by_impact;
        if (i) {
          byImpact.critical += i.critical ?? 0;
          byImpact.serious += i.serious ?? 0;
          byImpact.moderate += i.moderate ?? 0;
          byImpact.minor += i.minor ?? 0;
        }
      }

      // Collect failed scans with error messages
      const failedScans = scans.filter((s) => !s.success && s.error);

      let text = `Scan complete for ${repoLabel} (${branchLabel}).\n`;
      text += `• ${successCount} file(s) scanned successfully`;
      if (failCount > 0) text += `, ${failCount} failed`;
      text += ` in ${data.total_time_ms ?? 0}ms.\n`;

      // Show error messages for failed scans
      if (failedScans.length > 0) {
        text += `\n⚠️ Scan errors:\n`;
        for (const failed of failedScans) {
          text += `• ${failed.file_path}: ${failed.error || "Unknown error"}\n`;
        }
      }

      if (totalViolations > 0) {
        text += `• ${totalViolations} total violation(s) found.\n`;
        const levelParts = [];
        if (byLevel.A) levelParts.push(`A: ${byLevel.A}`);
        if (byLevel.AA) levelParts.push(`AA: ${byLevel.AA}`);
        if (byLevel.AAA) levelParts.push(`AAA: ${byLevel.AAA}`);
        if (levelParts.length) {
          text += `• By WCAG level: ${levelParts.join(", ")}.\n`;
        }
        const impactParts = [];
        if (byImpact.critical)
          impactParts.push(`Critical: ${byImpact.critical}`);
        if (byImpact.serious) impactParts.push(`Serious: ${byImpact.serious}`);
        if (byImpact.moderate)
          impactParts.push(`Moderate: ${byImpact.moderate}`);
        if (byImpact.minor) impactParts.push(`Minor: ${byImpact.minor}`);
        if (impactParts.length) {
          text += `• By impact: ${impactParts.join(", ")}.\n`;
        }
      }
      if (failedScans.length === 0) {
        text += `\nI can show the violations in detail if you'd like. View results in Accessibility → CI/CD (History tab).`;
      }

      const scanIds = scans
        .map((s) => s.scan_id)
        .filter((id): id is string => !!id);
      if (scanIds.length > 0) {
        setStoredDeveloperScanId(scanIds[0]);
      }
      const scanContext: Record<
        string,
        { repository: string; branch: string; file_path: string }
      > = {};
      const repoLabelForContext = data.repository || repoRef.full_name;
      const branchLabelForContext = data.branch || branchRef.name;
      for (const s of scans) {
        if (s.scan_id && s.file_path) {
          scanContext[s.scan_id] = {
            repository: repoLabelForContext,
            branch: branchLabelForContext,
            file_path: s.file_path,
          };
        }
      }

      const successMessage: Message = {
        id: (Date.now() + 1).toString(),
        text,
        sender: "ai",
        timestamp: new Date(),
        avatar: "developer",
        ...(scanIds.length > 0 && { scan_ids: scanIds }),
        ...(Object.keys(scanContext).length > 0 && { scanContext }),
        ...(failedScans.length > 0 && {
          missing_variables: message.extracted_context?.branch
            ? (["repo"] as string[])
            : (["repo", "branch"] as string[]),
          mentioned_files: filePaths,
          intent: "scan",
          ...(message.extracted_context && {
            extracted_context: message.extracted_context,
          }),
        }),
      };
      setMessages((prev) => [...prev, successMessage]);
      setDevSelectedRepo(null);
      setDevBranches([]);
      setDevSelectedBranch(null);
      setDevFiles([]);
      setDevSelectedFiles([]);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Failed to start scan. Please try again."
      );
    } finally {
      setDevScanning(false);
    }
  };

  const handleShowViolationDetails = async (msg: Message) => {
    if (!msg.scan_ids?.length) return;
    const messageId = msg.id;
    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId ? { ...m, violationsLoading: true } : m
      )
    );
    const allViolations: WcagViolation[] = [];
    try {
      for (const scanId of msg.scan_ids) {
        const { data } = await api.get<WcagViolationsResponse>(
          `/api/wcag/scan/${scanId}/violations`
        );
        if (data.success) {
          if (data.scan_id) {
            setStoredDeveloperScanId(data.scan_id);
          }
          if (data.violations?.length) {
            allViolations.push(
              ...data.violations.map((v) => ({ ...v, scan_id: scanId }))
            );
          }
        }
      }
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId
            ? {
                ...m,
                violations: allViolations,
                violationsLoading: false,
                expandedViolationIds: [],
              }
            : m
        )
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load violations");
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId ? { ...m, violationsLoading: false } : m
        )
      );
    }
  };

  const toggleViolationExpand = (messageId: string, violationId: string) => {
    setMessages((prev) =>
      prev.map((m) => {
        if (m.id !== messageId) return m;
        const expanded = m.expandedViolationIds ?? [];
        const isExpanded = expanded.includes(violationId);
        return {
          ...m,
          expandedViolationIds: isExpanded
            ? expanded.filter((id) => id !== violationId)
            : [...expanded, violationId],
        };
      })
    );
  };

  const buildJiraTicketDetailsFromViolation = (v: WcagViolation) => {
    const labels = [
      "wcag",
      "accessibility",
      `wcag-${v.wcag_level.toLowerCase()}`,
      v.impact,
      v.rule_id,
    ];
    const summary = `[WCAG ${v.wcag_level}] ${v.rule_id}: ${v.description} - Line ${v.line_number}`;
    const description = `=== WCAG Accessibility Violation ===

*Rule:* ${v.rule_id}
*Impact:* ${v.impact}
*WCAG Level:* ${v.wcag_level} (${v.wcag_criterion})

*Description:*
${v.description}

*Location:* Line ${v.line_number}
${v.html ? `*HTML Element:* ${v.html}` : ""}

*Failure Summary:*
${v.failure_summary}

${
  v.fix_suggestions?.length
    ? `*Fix Suggestions:*\n${v.fix_suggestions.map((s) => `• ${s}`).join("\n")}`
    : ""
}
---
*Generated:* ${new Date().toISOString()}`;
    return {
      summary,
      description,
      project_key: "BBTA",
      issue_type: "Bug",
      priority:
        v.impact === "critical"
          ? "Highest"
          : v.impact === "serious"
          ? "High"
          : "Medium",
      labels,
    };
  };

  const handleGenerateFix = async (messageId: string, v: WcagViolation) => {
    const scanId = v.scan_id;
    if (!scanId) {
      showErrorToast("Cannot generate fix: scan context missing.");
      return;
    }
    setGeneratingFixForViolationId(v.violation_id);
    const toastId = showLoadingToast("Generating fix...");
    try {
      const { data } = await api.post<{
        success: boolean;
        violation?: WcagViolation & { code_fix?: { github_url?: string } };
      }>(`/api/wcag/scan/${scanId}/violation/${v.violation_id}/generate-fix`);
      dismissToast(toastId);
      if (data.success && data.violation?.code_fix) {
        showSuccessToast("Fix generated successfully.");
        setMessages((prev) =>
          prev.map((m) =>
            m.id === messageId && m.violations
              ? {
                  ...m,
                  violations: m.violations.map((viol) =>
                    viol.violation_id === v.violation_id
                      ? { ...viol, code_fix: data.violation!.code_fix }
                      : viol
                  ),
                }
              : m
          )
        );
      } else {
        throw new Error("Failed to generate fix");
      }
    } catch (e) {
      dismissToast(toastId);
      showErrorToast(e instanceof Error ? e.message : "Failed to generate fix");
    } finally {
      setGeneratingFixForViolationId(null);
    }
  };

  const openJiraTicketDialog = (v: WcagViolation) => {
    setViolationForTicket(v);
    setJiraTicketDetails(buildJiraTicketDetailsFromViolation(v));
    setJiraDueDate("");
    setSelectedJiraUser(null);
    setJiraDialogOpen(true);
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

  const openServiceNowDialog = (v: WcagViolation) => {
    setViolationForTicket(v);
    const details = buildJiraTicketDetailsFromViolation(v);
    setServiceNowTicketDetails({
      summary: details.summary,
      description: details.description,
      project_key: details.project_key,
      issue_type: details.issue_type,
      priority: details.priority,
      labels: details.labels,
    });
    setServiceNowDialogOpen(true);
  };

  const handleCreateJiraTicket = async () => {
    if (!jiraTicketConnectionId || !jiraTicketDetails || !violationForTicket)
      return;
    if (
      !jiraTicketDetails.summary.trim() ||
      !jiraTicketDetails.description.trim()
    ) {
      showErrorToast("Summary and description are required.");
      return;
    }
    const toastId = showLoadingToast("Creating Jira ticket...");
    try {
      const response = await createJiraTicketMutation.mutateAsync({
        connection_id: jiraTicketConnectionId,
        violation_id: violationForTicket.violation_id,
        ticket_details: {
          ...jiraTicketDetails,
          due_date: jiraDueDate,
        },
        account_id: selectedJiraUser?.account_id,
      });
      dismissToast(toastId);
      if (response.success) {
        showSuccessToast("Jira ticket created successfully!");
        setJiraDialogOpen(false);
        setJiraTicketDetails(null);
        setViolationForTicket(null);
        setSelectedJiraUser(null);
      } else {
        showErrorToast(response.message ?? "Failed to create Jira ticket");
      }
    } catch (e: unknown) {
      dismissToast(toastId);
      showErrorToast(
        e instanceof Error ? e.message : "Failed to create Jira ticket"
      );
    }
  };

  const handleCreateServiceNowIncident = async () => {
    if (
      !serviceNowConnectionId ||
      !serviceNowTicketDetails ||
      !violationForTicket
    )
      return;
    if (
      !serviceNowTicketDetails.summary.trim() ||
      !serviceNowTicketDetails.description.trim()
    ) {
      showErrorToast("Summary and description are required.");
      return;
    }
    const toastId = showLoadingToast("Creating ServiceNow incident...");
    try {
      const response = await createServiceNowIncidentMutation.mutateAsync({
        connection_id: serviceNowConnectionId,
        ticket_details: serviceNowTicketDetails,
        framework_name: "WCAG",
        scan_type: "wcag",
        violation_id: violationForTicket.violation_id,
      });
      dismissToast(toastId);
      if (response.success) {
        showSuccessToast("ServiceNow incident created successfully!");
        setServiceNowDialogOpen(false);
        setServiceNowTicketDetails(null);
        setViolationForTicket(null);
      } else {
        showErrorToast(
          response.message ?? "Failed to create ServiceNow incident"
        );
      }
    } catch (e: unknown) {
      dismissToast(toastId);
      showErrorToast(
        e instanceof Error ? e.message : "Failed to create ServiceNow incident"
      );
    }
  };

  // Parse control IDs and names from message text
  const parseControlsFromMessage = (
    message: string
  ): { cleanedMessage: string; controlNames: Record<string, string> } => {
    const controlNames: Record<string, string> = {};

    // Match numbered list pattern for HIPAA: "1. HIPAA-164.308(a)(4)(ii) – Access Key Rotation"
    const hipaaPattern = /\d+\.\s+(HIPAA-[\d.()a-z]+)\s+–\s+([^\n]+)/gi;
    const hipaaMatches = [...message.matchAll(hipaaPattern)];

    // Match numbered list pattern for SOX: "1. P10A – Approvals & Authorizations"
    const soxPattern = /\d+\.\s+(P1[0-2][A-E])\s+–\s+([^\n]+)/gi;
    const soxMatches = [...message.matchAll(soxPattern)];

    if (hipaaMatches.length > 0 || soxMatches.length > 0) {
      // Extract HIPAA control IDs and names
      hipaaMatches.forEach((match) => {
        const controlId = match[1];
        const controlName = match[2].trim();
        controlNames[controlId] = controlName;
      });

      // Extract SOX control IDs and names
      soxMatches.forEach((match) => {
        const controlId = match[1];
        const controlName = match[2].trim();
        controlNames[controlId] = controlName;
      });

      // Extract only the "Please select..." instruction line
      // Match the sentence that contains "Please select a control ID to generate a report"
      const instructionMatch = message.match(
        /Found \d+ control(s)?. Please select a control ID to generate a report\.?/i
      );
      const cleanedMessage = instructionMatch ? instructionMatch[0] : "";

      return { cleanedMessage, controlNames };
    }

    return { cleanedMessage: message, controlNames };
  };

  const handleDownloadReport = async (reportUrl: string) => {
    try {
      // Fetch the file with credentials if needed
      const response = await fetch(reportUrl, {
        method: "GET",
        headers: {
          "Content-Type": "application/pdf",
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch report");
      }

      // Get the blob from response
      const blob = await response.blob();

      // Extract filename from URL or use default
      const filename =
        reportUrl.split("/").pop()?.split("?")[0] || "compliance-report.pdf";

      // Create blob URL
      const blobUrl = window.URL.createObjectURL(blob);

      // Create invisible anchor element
      const link = document.createElement("a");
      link.style.display = "none";
      link.href = blobUrl;
      link.download = filename;
      link.setAttribute("download", filename);

      // Append to body, click, and remove
      document.body.appendChild(link);
      link.click();

      // Cleanup after a short delay
      setTimeout(() => {
        document.body.removeChild(link);
        window.URL.revokeObjectURL(blobUrl);
      }, 100);
    } catch (error) {
      console.error("Error downloading report:", error);
      // If fetch fails, try opening in new tab as fallback
      window.open(reportUrl, "_blank");
    }
  };

  const handleControlIdSelection = async (controlId: string) => {
    // Do not allow selecting another ID while chat is pending
    if (isTyping) return;

    // Show user selection message
    const selectionMessage: Message = {
      id: Date.now().toString(),
      text: `You have selected: ${controlId}`,
      sender: "user",
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, selectionMessage]);

    // Send the selected control ID to the API
    setIsTyping(true);
    setError(null);

    try {
      const response = await sendMessageToAPI(controlId);

      // Parse controls from message if present
      const { cleanedMessage, controlNames } = parseControlsFromMessage(
        response.message
      );

      // When we show selectable control cards, use a short message (no duplicated list)
      let displayMessage = response.message;
      if (response.control_ids && response.control_ids.length > 0) {
        displayMessage = response.human_in_loop
          ? "Found 9 control(s). Please select a control ID to generate a report."
          : getFirstAndLastLines(response.message);
      } else if (Object.keys(controlNames).length > 0) {
        displayMessage = cleanedMessage;
      }

      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: displayMessage,
        sender: "ai",
        timestamp: new Date(),
        avatar: selectedAvatar || "instructor",
        report_url: response.report_url,
        control_ids: response.control_ids,
        control_names:
          Object.keys(controlNames).length > 0 ? controlNames : undefined,
        clickable_options: response.clickable_options,
      };
      setMessages((prev) => [...prev, aiResponse]);
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.";
      setError(errorMessage);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            className='fixed bottom-6 right-6 z-50'
          >
            <Button
              onClick={() => {
                setIsOpen(true);
                setIsExpanded(selectedAvatar === "developer");
              }}
              className='w-16 h-16 rounded-full p-0 shadow-lg hover:shadow-xl transition-shadow bg-white dark:bg-card border-2 border-brand-blue/30 hover:border-brand-blue/50 relative overflow-hidden group'
            >
              <img
                src={agentPhoto}
                alt='AI Assistant'
                className='w-full h-full object-cover rounded-full'
              />
              <div className='absolute inset-0 bg-brand-blue/0 group-hover:bg-brand-blue/10 transition-colors rounded-full' />

              {/* Pulse animation */}
              <span className='absolute -inset-1 rounded-full border-2 border-brand-teal animate-ping opacity-75' />

              {/* Online status indicator */}
              <span className='absolute bottom-1 right-1 w-4 h-4 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full' />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Dialog */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className={cn(
              "fixed z-50",
              isExpanded
                ? "inset-4 md:inset-8 md:left-1/2 md:-translate-x-1/2 w-full md:max-w-4xl"
                : "bottom-6 right-6 w-96 max-w-[calc(100vw-3rem)]"
            )}
          >
            <Card
              className={cn(
                "p-0 flex flex-col overflow-hidden border-brand-blue/30 dark:border-brand-blue/50 shadow-2xl",
                isExpanded
                  ? "h-full min-h-[500px]"
                  : "h-[600px] max-h-[calc(100vh-3rem)]"
              )}
            >
              {/* Chat Header with Cursor-style Avatar Selector */}
              <div className='p-4 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20 border-b border-brand-blue/30 dark:border-brand-blue/50'>
                <div className='flex items-center justify-between gap-3'>
                  {/* Avatar Selector - Cursor Style */}
                  <div ref={avatarSelectorRef} className='relative flex-1'>
                    <button
                      onClick={() =>
                        setIsAvatarSelectorOpen(!isAvatarSelectorOpen)
                      }
                      className='w-full flex items-center gap-3 p-2 rounded-lg hover:bg-white/50 dark:hover:bg-gray-800/50 transition-colors'
                    >
                      <div
                        className={cn(
                          "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 relative",
                          currentAvatar.color
                        )}
                      >
                        <currentAvatar.icon className='w-4 h-4 text-white' />
                        <span className='absolute bottom-0 right-0 w-2 h-2 bg-green-500 border border-white dark:border-gray-800 rounded-full' />
                      </div>
                      <div className='flex-1 text-left'>
                        <div className='flex items-center gap-2'>
                          <span className='text-sm font-medium text-gray-900 dark:text-white'>
                            {currentAvatar.name}
                          </span>
                          <ChevronDown
                            className={cn(
                              "w-4 h-4 text-gray-500 transition-transform",
                              isAvatarSelectorOpen && "rotate-180"
                            )}
                          />
                        </div>
                        <p className='text-xs text-muted-foreground truncate'>
                          {currentAvatar.description}
                        </p>
                      </div>
                    </button>

                    {/* Avatar Dropdown Menu */}
                    <AnimatePresence>
                      {isAvatarSelectorOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className='absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg overflow-hidden z-10'
                        >
                          {allowedAvatars.map((avatar) => {
                            const config = avatarConfig[avatar];
                            const Icon = config.icon;
                            const isSelected = selectedAvatar === avatar;
                            return (
                              <button
                                key={avatar}
                                onClick={() => handleAvatarSelection(avatar)}
                                className={cn(
                                  "w-full flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors border-b border-gray-100 dark:border-gray-700 last:border-b-0",
                                  isSelected && "bg-blue-50 dark:bg-blue-950/20"
                                )}
                              >
                                <div
                                  className={cn(
                                    "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
                                    config.color
                                  )}
                                >
                                  <Icon className='w-4 h-4 text-white' />
                                </div>
                                <div className='flex-1 text-left'>
                                  <div className='text-sm font-medium text-gray-900 dark:text-white'>
                                    {config.name}
                                  </div>
                                  <p className='text-xs text-muted-foreground'>
                                    {config.description}
                                  </p>
                                </div>
                                {isSelected && (
                                  <CheckCircle2 className='w-4 h-4 text-brand-blue flex-shrink-0' />
                                )}
                              </button>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className='flex items-center gap-1'>
                    {selectedAvatar !== "developer" && (
                      <Button
                        variant='ghost'
                        size='sm'
                        onClick={() => setIsExpanded(!isExpanded)}
                        className='h-8 w-8 p-0 flex-shrink-0'
                        title={isExpanded ? "Collapse chat" : "Expand chat"}
                      >
                        {isExpanded ? (
                          <Minimize2 className='w-4 h-4' />
                        ) : (
                          <Maximize2 className='w-4 h-4' />
                        )}
                      </Button>
                    )}
                    <Button
                      variant='ghost'
                      size='sm'
                      onClick={() => setIsOpen(false)}
                      className='h-8 w-8 p-0 flex-shrink-0'
                    >
                      <X className='w-4 h-4' />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Chat Messages */}
              {!isMinimized && (
                <>
                  <div
                    className={cn(
                      "flex-1 overflow-y-auto space-y-4 bg-white dark:bg-[oklch(0.205_0_0)]",
                      isExpanded ? "p-8" : "p-6"
                    )}
                  >
                    {/* Welcome Message */}
                    <div className='flex items-start gap-3'>
                      <div
                        className={cn(
                          "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0",
                          currentAvatar.color
                        )}
                      >
                        <SparkleIcon className='w-5 h-5 text-white' />
                      </div>
                      <div className='flex-1 bg-blue-50 dark:bg-blue-950/20 rounded-2xl rounded-tl-none p-4'>
                        <p
                          className={cn(
                            "leading-relaxed whitespace-pre-line",
                            isExpanded ? "text-base" : "text-sm"
                          )}
                        >
                          {currentAvatar.welcomeMessage}
                        </p>
                      </div>
                    </div>

                    {/* Loading chat history (Super Admin) */}
                    {isLoadingAdminHistory &&
                      selectedAvatar === "superAdmin" && (
                        <div className='flex items-center justify-center gap-2 py-8'>
                          <Loader2 className='w-5 h-5 animate-spin text-brand-blue dark:text-brand-teal' />
                          <span className='text-sm text-muted-foreground'>
                            Loading chat history...
                          </span>
                        </div>
                      )}

                    {/* User Messages */}
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className={cn(
                          "flex items-start gap-3",
                          message.sender === "user" && "flex-row-reverse"
                        )}
                      >
                        {message.sender === "ai" && (
                          <div
                            className={cn(
                              "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0",
                              message.avatar && avatarConfig[message.avatar]
                                ? avatarConfig[message.avatar].color
                                : currentAvatar.color
                            )}
                          >
                            {message.avatar && avatarConfig[message.avatar] ? (
                              (() => {
                                const Icon = avatarConfig[message.avatar].icon;
                                return <Icon className='w-5 h-5 text-white' />;
                              })()
                            ) : (
                              <SparkleIcon className='w-5 h-5 text-white' />
                            )}
                          </div>
                        )}
                        <div
                          className={cn(
                            "flex-1 rounded-2xl p-4",
                            message.sender === "user"
                              ? "bg-brand-blue text-white rounded-tr-none"
                              : "bg-blue-50 dark:bg-blue-950/20 rounded-tl-none"
                          )}
                        >
                          {/* Don't show response text when we have clickable options (show options only) */}
                          {!(
                            message.sender === "ai" &&
                            message.clickable_options &&
                            message.clickable_options.length > 0
                          ) && (
                            <p
                              className={cn(
                                "leading-relaxed whitespace-pre-line",
                                isExpanded ? "text-base" : "text-sm"
                              )}
                            >
                              {renderMessageWithBold(message.text)}
                            </p>
                          )}

                          {/* Compliance Office: clickable SOX control options (same UI as Auditor control selection); when present, response text is hidden so options are the only content */}
                          {message.sender === "ai" &&
                            message.clickable_options &&
                            message.clickable_options.length > 0 && (
                              <div className='space-y-3'>
                                <div className='flex items-center gap-2 mb-2'>
                                  <FileCheck className='w-4 h-4 text-brand-blue' />
                                  <p className='text-sm font-semibold text-gray-900 dark:text-gray-100'>
                                    Select a control:
                                  </p>
                                </div>
                                <div className='flex flex-col gap-2.5'>
                                  {message.clickable_options.map((option) => (
                                    <button
                                      key={option}
                                      type='button'
                                      disabled={isTyping}
                                      onClick={() =>
                                        handleClickableOptionClick(option)
                                      }
                                      className={cn(
                                        "w-full text-left px-4 py-3 rounded-lg border-2 transition-all text-sm",
                                        isTyping
                                          ? "border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800/50 cursor-not-allowed opacity-60"
                                          : "border-gray-200 dark:border-gray-700 hover:border-brand-blue hover:bg-blue-50 dark:hover:bg-blue-950/20 bg-white dark:bg-gray-800"
                                      )}
                                    >
                                      <div className='font-semibold text-gray-900 dark:text-white'>
                                        {option}
                                      </div>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}

                          {/* Super Admin: selection options (e.g. validation_mode) – on select send option id as next message */}
                          {message.sender === "ai" &&
                            message.selection_options &&
                            message.selection_options.length > 0 && (
                              <div className='mt-4 space-y-3 border-t border-gray-200 dark:border-gray-700 pt-4'>
                                <div className='flex items-center gap-2 mb-2'>
                                  <ListChecks className='w-4 h-4 text-brand-blue' />
                                  <p className='text-sm font-semibold text-gray-900 dark:text-gray-100'>
                                    Choose an option:
                                  </p>
                                </div>
                                <div className='flex flex-col gap-2.5'>
                                  {message.selection_options.map((option) => (
                                    <button
                                      key={option.id}
                                      type='button'
                                      disabled={isTyping}
                                      onClick={() =>
                                        handleSelectionOptionClick(
                                          option.id,
                                          option.label
                                        )
                                      }
                                      className={cn(
                                        "w-full text-left px-4 py-3 rounded-lg border-2 transition-all text-sm",
                                        isTyping
                                          ? "border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800/50 cursor-not-allowed opacity-60"
                                          : "border-gray-200 dark:border-gray-700 hover:border-brand-blue hover:bg-blue-50 dark:hover:bg-blue-950/20 bg-white dark:bg-gray-800"
                                      )}
                                    >
                                      <div className='font-semibold text-gray-900 dark:text-white'>
                                        {option.label}
                                      </div>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}

                          {/* Control IDs Selection - Only show for AI messages with control_ids */}
                          {message.sender === "ai" &&
                            message.control_ids &&
                            message.control_ids.length > 0 && (
                              <div className='mt-4 space-y-3 border-t border-gray-200 dark:border-gray-700 pt-4'>
                                <div className='flex items-center gap-2 mb-2'>
                                  <FileCheck className='w-4 h-4 text-brand-blue' />
                                  <p className='text-sm font-semibold text-gray-900 dark:text-gray-100'>
                                    Select a control:
                                  </p>
                                </div>
                                <div className='flex flex-col gap-2.5'>
                                  {message.control_ids.map((controlId) => {
                                    // Try to get name from parsed message first, then fallback to static mapping
                                    // Check HIPAA first, then SOX
                                    const controlName =
                                      message.control_names?.[controlId] ||
                                      getControlName(controlId) ||
                                      getSoxControlLabel(controlId);
                                    return (
                                      <button
                                        key={controlId}
                                        type='button'
                                        disabled={isTyping}
                                        onClick={() =>
                                          handleControlIdSelection(controlId)
                                        }
                                        className={cn(
                                          "w-full text-left px-4 py-3 rounded-lg border-2 transition-all text-sm",
                                          isTyping
                                            ? "border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800/50 cursor-not-allowed opacity-60"
                                            : "border-gray-200 dark:border-gray-700 hover:border-brand-blue hover:bg-blue-50 dark:hover:bg-blue-950/20 bg-white dark:bg-gray-800"
                                        )}
                                      >
                                        <div className='font-semibold text-gray-900 dark:text-white mb-0.5'>
                                          {controlName || controlId}
                                        </div>
                                        {controlName && (
                                          <div className='text-gray-600 dark:text-gray-400 text-xs'>
                                            {controlId}
                                          </div>
                                        )}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            )}

                          {/* Download Report Button - Only show for AI messages with report_url */}
                          {message.sender === "ai" && message.report_url && (
                            <Button
                              onClick={() =>
                                handleDownloadReport(message.report_url!)
                              }
                              variant='outline'
                              size='sm'
                              className='mt-3 gap-2 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700'
                            >
                              <Download className='w-4 h-4' />
                              Download Report
                            </Button>
                          )}

                          {/* Developer avatar: fix_violations response – violations with code_fix (before/after, etc.) */}
                          {message.sender === "ai" &&
                            message.fix_violations_result &&
                            message.fix_violations_result.violations.length >
                              0 && (
                              <div className='mt-4 space-y-2 border-t border-gray-200 dark:border-gray-700 pt-3'>
                                <p className='text-sm font-semibold text-gray-900 dark:text-gray-100'>
                                  Fixed{" "}
                                  {message.fix_violations_result.total_fixed} of{" "}
                                  {
                                    message.fix_violations_result
                                      .total_violations_processed
                                  }{" "}
                                  violation(s)
                                  {message.fix_violations_result.filters
                                    ?.repo && (
                                    <span className='text-muted-foreground font-normal'>
                                      {" "}
                                      ·{" "}
                                      {
                                        message.fix_violations_result.filters
                                          .repo
                                      }
                                      {message.fix_violations_result.filters
                                        .branch
                                        ? ` (${message.fix_violations_result.filters.branch})`
                                        : ""}
                                    </span>
                                  )}
                                </p>
                                <div className='max-h-80 overflow-y-auto space-y-1'>
                                  {message.fix_violations_result.violations.map(
                                    (v) => {
                                      const isExpanded = (
                                        message.expandedViolationIds ?? []
                                      ).includes(v.violation_id);
                                      return (
                                        <div
                                          key={v.violation_id}
                                          className='rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden bg-white dark:bg-gray-800/50'
                                        >
                                          <button
                                            type='button'
                                            onClick={() =>
                                              toggleViolationExpand(
                                                message.id,
                                                v.violation_id
                                              )
                                            }
                                            className='w-full flex items-center gap-2 p-2.5 text-left hover:bg-gray-50 dark:hover:bg-gray-800'
                                          >
                                            {isExpanded ? (
                                              <ChevronDown className='w-4 h-4 flex-shrink-0 text-muted-foreground' />
                                            ) : (
                                              <ChevronRight className='w-4 h-4 flex-shrink-0 text-muted-foreground' />
                                            )}
                                            <span className='flex-1 text-sm line-clamp-1 text-gray-900 dark:text-gray-100'>
                                              {v.description}
                                            </span>
                                            <span
                                              className={cn(
                                                "text-xs font-medium px-1.5 py-0.5 rounded capitalize",
                                                v.impact === "critical" &&
                                                  "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
                                                v.impact === "serious" &&
                                                  "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
                                                v.impact === "moderate" &&
                                                  "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
                                                v.impact === "minor" &&
                                                  "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
                                              )}
                                            >
                                              {v.impact}
                                            </span>
                                            <span className='text-xs font-medium px-1.5 py-0.5 rounded bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'>
                                              {v.wcag_level}
                                            </span>
                                          </button>
                                          {isExpanded && (
                                            <div className='px-4 pb-4 pt-1 border-t border-gray-100 dark:border-gray-700'>
                                              <div className='rounded-xl border border-gray-200 dark:border-gray-600 bg-gradient-to-b from-gray-50 to-white dark:from-gray-800/60 dark:to-gray-800/40 p-4 space-y-4 shadow-sm'>
                                                {v.code_fix?.github_url && (
                                                  <div className='flex gap-3'>
                                                    <div className='flex-shrink-0 w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center'>
                                                      <MapPin className='w-4 h-4 text-blue-700 dark:text-blue-400' />
                                                    </div>
                                                    <div className='min-w-0 flex-1 flex flex-wrap items-center gap-x-2 gap-y-1'>
                                                      <span className='text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
                                                        Line:
                                                      </span>
                                                      <span className='text-sm'>
                                                        {v.code_fix
                                                          ?.line_number ??
                                                          v.line_number}
                                                      </span>
                                                      <span className='text-gray-300 dark:text-gray-600'>
                                                        ·
                                                      </span>
                                                      <a
                                                        href={
                                                          v.code_fix.github_url
                                                        }
                                                        target='_blank'
                                                        rel='noopener noreferrer'
                                                        className='inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline'
                                                      >
                                                        <ExternalLink className='w-4 h-4' />
                                                        View on GitHub
                                                      </a>
                                                    </div>
                                                  </div>
                                                )}
                                                {v.help && (
                                                  <div className='flex gap-3'>
                                                    <div className='flex-shrink-0 w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center'>
                                                      <HelpCircle className='w-4 h-4 text-amber-700 dark:text-amber-400' />
                                                    </div>
                                                    <div className='min-w-0 flex-1'>
                                                      <p className='text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-0.5'>
                                                        Help
                                                      </p>
                                                      <p className='text-sm text-gray-900 dark:text-gray-100'>
                                                        {v.help}
                                                      </p>
                                                    </div>
                                                  </div>
                                                )}
                                                {v.failure_summary && (
                                                  <div className='flex gap-3'>
                                                    <div className='flex-shrink-0 w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-700/50 flex items-center justify-center'>
                                                      <FileCode className='w-4 h-4 text-slate-600 dark:text-slate-400' />
                                                    </div>
                                                    <div className='min-w-0 flex-1'>
                                                      <p className='text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-0.5'>
                                                        Summary
                                                      </p>
                                                      <p className='text-sm text-gray-900 dark:text-gray-100 leading-relaxed'>
                                                        {v.failure_summary}
                                                      </p>
                                                    </div>
                                                  </div>
                                                )}
                                                {v.code_fix?.explanation && (
                                                  <div className='flex gap-3'>
                                                    <div className='flex-shrink-0 w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center'>
                                                      <ListChecks className='w-4 h-4 text-emerald-700 dark:text-emerald-400' />
                                                    </div>
                                                    <div className='min-w-0 flex-1'>
                                                      <p className='text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-0.5'>
                                                        Explanation
                                                      </p>
                                                      <p className='text-sm text-gray-900 dark:text-gray-100'>
                                                        {v.code_fix.explanation}
                                                      </p>
                                                    </div>
                                                  </div>
                                                )}
                                                {v.code_fix &&
                                                  (v.code_fix.before != null ||
                                                    v.code_fix.after !=
                                                      null) && (
                                                    <div className='space-y-3 pt-2 border-t border-gray-200 dark:border-gray-600'>
                                                      <p className='text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
                                                        Code fix
                                                      </p>
                                                      <div className='grid gap-3 sm:grid-cols-2'>
                                                        {v.code_fix.before !=
                                                          null &&
                                                          v.code_fix.before !==
                                                            "" && (
                                                            <div className='rounded-lg border border-red-200 dark:border-red-800 overflow-hidden'>
                                                              <div className='px-2 py-1 bg-red-50 dark:bg-red-950/30 text-xs font-semibold text-red-700 dark:text-red-300'>
                                                                Before
                                                              </div>
                                                              <pre className='p-3 bg-red-50/50 dark:bg-red-950/20 text-xs font-mono overflow-x-auto max-h-32 overflow-y-auto whitespace-pre-wrap break-words'>
                                                                {
                                                                  v.code_fix
                                                                    .before
                                                                }
                                                              </pre>
                                                            </div>
                                                          )}
                                                        {v.code_fix.after !=
                                                          null &&
                                                          v.code_fix.after !==
                                                            "" && (
                                                            <div className='rounded-lg border border-green-200 dark:border-green-800 overflow-hidden'>
                                                              <div className='px-2 py-1 bg-green-50 dark:bg-green-950/30 text-xs font-semibold text-green-700 dark:text-green-300'>
                                                                After
                                                              </div>
                                                              <pre className='p-3 bg-green-50/50 dark:bg-green-950/20 text-xs font-mono overflow-x-auto max-h-32 overflow-y-auto whitespace-pre-wrap break-words'>
                                                                {
                                                                  v.code_fix
                                                                    .after
                                                                }
                                                              </pre>
                                                            </div>
                                                          )}
                                                      </div>
                                                    </div>
                                                  )}
                                                {v.code_fix?.changes &&
                                                  v.code_fix.changes.length >
                                                    0 && (
                                                    <div className='flex gap-3'>
                                                      <div className='flex-shrink-0 w-8 h-8 rounded-lg bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center'>
                                                        <Wrench className='w-4 h-4 text-teal-700 dark:text-teal-400' />
                                                      </div>
                                                      <div className='min-w-0 flex-1'>
                                                        <p className='text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1'>
                                                          Changes
                                                        </p>
                                                        <ul className='space-y-1 border-l-2 border-teal-200 dark:border-teal-700 pl-3 text-sm'>
                                                          {v.code_fix.changes.map(
                                                            (c, i) => (
                                                              <li key={i}>
                                                                {c}
                                                              </li>
                                                            )
                                                          )}
                                                        </ul>
                                                      </div>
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
                              </div>
                            )}

                          {/* Developer avatar: view_violations response – "show violations" from API */}
                          {message.sender === "ai" &&
                            message.view_violations_result &&
                            message.view_violations_result.violations.length >
                              0 &&
                            (() => {
                              const vr = message.view_violations_result!;
                              const violations = vr.violations;
                              const byLevel = violations.reduce<
                                Record<string, number>
                              >((acc, v) => {
                                const l = v.wcag_level || "A";
                                acc[l] = (acc[l] || 0) + 1;
                                return acc;
                              }, {});
                              const byImpact = violations.reduce<
                                Record<string, number>
                              >((acc, v) => {
                                const i = v.impact || "critical";
                                acc[i] = (acc[i] || 0) + 1;
                                return acc;
                              }, {});
                              const levelParts = Object.entries(byLevel)
                                .sort(
                                  ([a], [b]) =>
                                    (a === "AAA" ? 1 : a === "AA" ? 1 : 0) -
                                    (b === "AAA" ? 1 : b === "AA" ? 1 : 0)
                                )
                                .map(([k, n]) => `${k}: ${n}`);
                              const impactParts = [
                                "critical",
                                "serious",
                                "moderate",
                                "minor",
                              ]
                                .filter((i) => byImpact[i])
                                .map(
                                  (i) =>
                                    `${
                                      i.charAt(0).toUpperCase() + i.slice(1)
                                    }: ${byImpact[i]}`
                                );
                              const grouped = (() => {
                                const map = new Map<
                                  string,
                                  ViewViolationItem[]
                                >();
                                for (const v of violations) {
                                  const key =
                                    v.rule_id ||
                                    v.description ||
                                    v.violation_id;
                                  if (!map.has(key)) map.set(key, []);
                                  map.get(key)!.push(v);
                                }
                                return Array.from(map.entries()).map(
                                  ([key, items]) => ({
                                    key,
                                    items,
                                    first: items[0],
                                  })
                                );
                              })();
                              return (
                                <div className='mt-4 space-y-3 border-t border-gray-200 dark:border-gray-700 pt-3'>
                                  <div className='flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground'>
                                    <span className='font-medium text-foreground'>
                                      {vr.total} violation
                                      {vr.total !== 1 ? "s" : ""}
                                    </span>
                                    {levelParts.length > 0 && (
                                      <span>WCAG: {levelParts.join(", ")}</span>
                                    )}
                                    {impactParts.length > 0 && (
                                      <span>
                                        Impact: {impactParts.join(", ")}
                                      </span>
                                    )}
                                    {vr.has_more && (
                                      <span>
                                        · {vr.remaining} more not shown
                                      </span>
                                    )}
                                  </div>
                                  <div className='max-h-96 overflow-y-auto space-y-1.5 rounded-md border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/30 p-1.5'>
                                    {grouped.map(({ key, items, first }) => {
                                      const isExpanded = (
                                        message.expandedViolationIds ?? []
                                      ).includes(first.violation_id);
                                      return (
                                        <div
                                          key={key}
                                          className='rounded-md border border-gray-200 dark:border-gray-700 overflow-hidden bg-white dark:bg-gray-800/50 shadow-sm'
                                        >
                                          <button
                                            type='button'
                                            onClick={() =>
                                              toggleViolationExpand(
                                                message.id,
                                                first.violation_id
                                              )
                                            }
                                            className='w-full flex items-start gap-2 p-2.5 text-left hover:bg-gray-50 dark:hover:bg-gray-800/80 transition-colors'
                                          >
                                            {isExpanded ? (
                                              <ChevronDown className='w-4 h-4 flex-shrink-0 mt-0.5 text-muted-foreground' />
                                            ) : (
                                              <ChevronRight className='w-4 h-4 flex-shrink-0 mt-0.5 text-muted-foreground' />
                                            )}
                                            <span className='flex-1 text-sm text-gray-900 dark:text-gray-100 line-clamp-2 min-w-0'>
                                              {first.description}
                                            </span>
                                            <div className='flex flex-shrink-0 items-center gap-1.5'>
                                              {items.length > 1 && (
                                                <span
                                                  className='text-xs font-medium px-1.5 py-0.5 rounded bg-muted text-muted-foreground'
                                                  title={`${items.length} instances`}
                                                >
                                                  ×{items.length}
                                                </span>
                                              )}
                                              <span
                                                className={cn(
                                                  "text-xs font-medium px-1.5 py-0.5 rounded capitalize",
                                                  first.impact === "critical" &&
                                                    "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
                                                  first.impact === "serious" &&
                                                    "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
                                                  first.impact === "moderate" &&
                                                    "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
                                                  first.impact === "minor" &&
                                                    "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
                                                )}
                                              >
                                                {first.impact}
                                              </span>
                                              <span className='text-xs font-medium px-1.5 py-0.5 rounded bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'>
                                                {first.wcag_level}
                                              </span>
                                            </div>
                                          </button>
                                          {isExpanded && (
                                            <div className='px-4 pb-4 pt-1 border-t border-gray-100 dark:border-gray-700 space-y-3'>
                                              {items.map((v, idx) => (
                                                <div
                                                  key={v.violation_id}
                                                  className={cn(
                                                    "rounded-xl border border-gray-200 dark:border-gray-600 bg-gradient-to-b from-gray-50 to-white dark:from-gray-800/60 dark:to-gray-800/40 p-4 space-y-4 shadow-sm",
                                                    idx > 0 && "mt-3"
                                                  )}
                                                >
                                                  {(v.line_number != null ||
                                                    (v.target?.length ?? 0) >
                                                      0) && (
                                                    <div className='flex gap-3'>
                                                      <div className='flex-shrink-0 w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center'>
                                                        <MapPin className='w-4 h-4 text-blue-700 dark:text-blue-400' />
                                                      </div>
                                                      <div className='min-w-0 flex-1 flex flex-wrap gap-x-2 gap-y-0.5 text-sm'>
                                                        {v.line_number !=
                                                          null && (
                                                          <span>
                                                            Line {v.line_number}
                                                          </span>
                                                        )}
                                                        {v.target?.length ? (
                                                          <code className='text-xs font-mono bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded'>
                                                            {v.target.join(
                                                              ", "
                                                            )}
                                                          </code>
                                                        ) : null}
                                                      </div>
                                                    </div>
                                                  )}
                                                  {v.help && (
                                                    <div className='flex gap-3'>
                                                      <div className='flex-shrink-0 w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center'>
                                                        <HelpCircle className='w-4 h-4 text-amber-700 dark:text-amber-400' />
                                                      </div>
                                                      <div className='min-w-0 flex-1'>
                                                        <p className='text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-0.5'>
                                                          Help
                                                        </p>
                                                        <p className='text-sm text-gray-900 dark:text-gray-100'>
                                                          {v.help}
                                                        </p>
                                                      </div>
                                                    </div>
                                                  )}
                                                  {v.failure_summary && (
                                                    <div className='flex gap-3'>
                                                      <div className='flex-shrink-0 w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-700/50 flex items-center justify-center'>
                                                        <FileCode className='w-4 h-4 text-slate-600 dark:text-slate-400' />
                                                      </div>
                                                      <div className='min-w-0 flex-1'>
                                                        <p className='text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-0.5'>
                                                          Summary
                                                        </p>
                                                        <p className='text-sm text-gray-900 dark:text-gray-100 leading-relaxed'>
                                                          {v.failure_summary}
                                                        </p>
                                                      </div>
                                                    </div>
                                                  )}
                                                  {v.wcag_criterion && (
                                                    <div className='flex gap-3'>
                                                      <div className='flex-shrink-0 w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center'>
                                                        <ListChecks className='w-4 h-4 text-emerald-700 dark:text-emerald-400' />
                                                      </div>
                                                      <div className='min-w-0 flex-1'>
                                                        <p className='text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-0.5'>
                                                          Criterion
                                                        </p>
                                                        <p className='text-sm text-gray-900 dark:text-gray-100'>
                                                          {v.wcag_criterion}
                                                        </p>
                                                      </div>
                                                    </div>
                                                  )}
                                                  {v.html && (
                                                    <div className='flex gap-3'>
                                                      <div className='flex-shrink-0 w-8 h-8 rounded-lg bg-gray-200 dark:bg-gray-600 flex items-center justify-center'>
                                                        <Code2 className='w-4 h-4 text-gray-700 dark:text-gray-300' />
                                                      </div>
                                                      <div className='min-w-0 flex-1'>
                                                        <p className='text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1'>
                                                          HTML
                                                        </p>
                                                        <pre className='text-xs font-mono bg-gray-100 dark:bg-gray-700/80 rounded-lg p-3 overflow-x-auto max-w-full break-all border border-gray-200 dark:border-gray-600'>
                                                          {v.html}
                                                        </pre>
                                                      </div>
                                                    </div>
                                                  )}
                                                  {v.fix_suggestions?.length >
                                                    0 && (
                                                    <div className='flex gap-3'>
                                                      <div className='flex-shrink-0 w-8 h-8 rounded-lg bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center'>
                                                        <Wrench className='w-4 h-4 text-teal-700 dark:text-teal-400' />
                                                      </div>
                                                      <div className='min-w-0 flex-1'>
                                                        <p className='text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1.5'>
                                                          Fix suggestions
                                                        </p>
                                                        <ul className='space-y-1.5 border-l-2 border-teal-200 dark:border-teal-700 pl-3 text-sm'>
                                                          {v.fix_suggestions.map(
                                                            (s, i) => (
                                                              <li key={i}>
                                                                {s}
                                                              </li>
                                                            )
                                                          )}
                                                        </ul>
                                                      </div>
                                                    </div>
                                                  )}
                                                </div>
                                              ))}
                                            </div>
                                          )}
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              );
                            })()}

                          {/* Developer avatar: Show violation details - fetch and show in chat */}
                          {message.sender === "ai" &&
                            message.scan_ids &&
                            message.scan_ids.length > 0 && (
                              <div className='mt-3 space-y-2'>
                                {message.violationsLoading ? (
                                  <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                                    <Loader2 className='w-4 h-4 animate-spin' />
                                    Loading violations...
                                  </div>
                                ) : message.violations ? (
                                  message.violations.length > 0 ? (
                                    (() => {
                                      const violations = message.violations;
                                      const byLevel = violations.reduce<
                                        Record<string, number>
                                      >((acc, v) => {
                                        const l = v.wcag_level || "A";
                                        acc[l] = (acc[l] || 0) + 1;
                                        return acc;
                                      }, {});
                                      const byImpact = violations.reduce<
                                        Record<string, number>
                                      >((acc, v) => {
                                        const i = v.impact || "critical";
                                        acc[i] = (acc[i] || 0) + 1;
                                        return acc;
                                      }, {});
                                      const levelParts = Object.entries(byLevel)
                                        .sort(
                                          ([a], [b]) =>
                                            (a === "AAA"
                                              ? 1
                                              : a === "AA"
                                              ? 1
                                              : 0) -
                                            (b === "AAA"
                                              ? 1
                                              : b === "AA"
                                              ? 1
                                              : 0)
                                        )
                                        .map(([k, n]) => `${k}: ${n}`);
                                      const impactParts = [
                                        "critical",
                                        "serious",
                                        "moderate",
                                        "minor",
                                      ]
                                        .filter((i) => byImpact[i])
                                        .map(
                                          (i) =>
                                            `${
                                              i.charAt(0).toUpperCase() +
                                              i.slice(1)
                                            }: ${byImpact[i]}`
                                        );
                                      const grouped = (() => {
                                        const map = new Map<
                                          string,
                                          WcagViolation[]
                                        >();
                                        for (const v of violations) {
                                          const key =
                                            v.rule_id ||
                                            v.description ||
                                            v.violation_id;
                                          if (!map.has(key)) map.set(key, []);
                                          map.get(key)!.push(v);
                                        }
                                        return Array.from(map.entries()).map(
                                          ([key, items]) => ({
                                            key,
                                            items,
                                            first: items[0],
                                          })
                                        );
                                      })();
                                      return (
                                        <div className='space-y-3 border-t border-gray-200 dark:border-gray-700 pt-3'>
                                          <div className='flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground'>
                                            <span className='font-medium text-foreground'>
                                              {violations.length} violation
                                              {violations.length !== 1
                                                ? "s"
                                                : ""}
                                            </span>
                                            {levelParts.length > 0 && (
                                              <span>
                                                WCAG: {levelParts.join(", ")}
                                              </span>
                                            )}
                                            {impactParts.length > 0 && (
                                              <span>
                                                Impact: {impactParts.join(", ")}
                                              </span>
                                            )}
                                          </div>
                                          <div className='max-h-96 overflow-y-auto space-y-1.5 rounded-md border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/30 p-1.5'>
                                            {grouped.map(
                                              ({ key, items, first }) => {
                                                const isExpanded = (
                                                  message.expandedViolationIds ??
                                                  []
                                                ).includes(first.violation_id);
                                                return (
                                                  <div
                                                    key={key}
                                                    className='rounded-md border border-gray-200 dark:border-gray-700 overflow-hidden bg-white dark:bg-gray-800/50 shadow-sm'
                                                  >
                                                    <button
                                                      type='button'
                                                      onClick={() =>
                                                        toggleViolationExpand(
                                                          message.id,
                                                          first.violation_id
                                                        )
                                                      }
                                                      className='w-full flex items-start gap-2 p-2.5 text-left hover:bg-gray-50 dark:hover:bg-gray-800/80 transition-colors'
                                                    >
                                                      {isExpanded ? (
                                                        <ChevronDown className='w-4 h-4 flex-shrink-0 mt-0.5 text-muted-foreground' />
                                                      ) : (
                                                        <ChevronRight className='w-4 h-4 flex-shrink-0 mt-0.5 text-muted-foreground' />
                                                      )}
                                                      <span className='flex-1 text-sm text-gray-900 dark:text-gray-100 line-clamp-2 min-w-0'>
                                                        {first.description}
                                                      </span>
                                                      <div className='flex flex-shrink-0 items-center gap-1.5'>
                                                        {items.length > 1 && (
                                                          <span
                                                            className='text-xs font-medium px-1.5 py-0.5 rounded bg-muted text-muted-foreground'
                                                            title={`${items.length} instances`}
                                                          >
                                                            ×{items.length}
                                                          </span>
                                                        )}
                                                        <span
                                                          className={cn(
                                                            "text-xs font-medium px-1.5 py-0.5 rounded capitalize",
                                                            first.impact ===
                                                              "critical" &&
                                                              "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
                                                            first.impact ===
                                                              "serious" &&
                                                              "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
                                                            first.impact ===
                                                              "moderate" &&
                                                              "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
                                                            first.impact ===
                                                              "minor" &&
                                                              "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
                                                          )}
                                                        >
                                                          {first.impact}
                                                        </span>
                                                        <span className='text-xs font-medium px-1.5 py-0.5 rounded bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'>
                                                          {first.wcag_level}
                                                        </span>
                                                      </div>
                                                    </button>
                                                    {isExpanded && (
                                                      <div className='px-4 pb-4 pt-1 border-t border-gray-100 dark:border-gray-700'>
                                                        {items.map((v) => (
                                                          <div
                                                            key={v.violation_id}
                                                            className='rounded-xl border border-gray-200 dark:border-gray-600 bg-gradient-to-b from-gray-50 to-white dark:from-gray-800/60 dark:to-gray-800/40 p-4 space-y-4 shadow-sm'
                                                          >
                                                            <div className='space-y-4'>
                                                              {v.help && (
                                                                <div className='flex gap-3'>
                                                                  <div className='flex-shrink-0 w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center'>
                                                                    <HelpCircle className='w-4 h-4 text-amber-700 dark:text-amber-400' />
                                                                  </div>
                                                                  <div className='min-w-0 flex-1'>
                                                                    <p className='text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-0.5'>
                                                                      Help
                                                                    </p>
                                                                    <p className='text-sm text-gray-900 dark:text-gray-100'>
                                                                      {v.help}
                                                                    </p>
                                                                  </div>
                                                                </div>
                                                              )}
                                                              {(v.line_number !=
                                                                null ||
                                                                (() => {
                                                                  const scanId =
                                                                    typeof v.scan_id ===
                                                                    "string"
                                                                      ? v.scan_id
                                                                      : undefined;
                                                                  const githubUrl =
                                                                    v.code_fix
                                                                      ?.github_url ||
                                                                    (message.scanContext &&
                                                                      scanId &&
                                                                      (() => {
                                                                        const ctx =
                                                                          message
                                                                            .scanContext[
                                                                            scanId
                                                                          ];
                                                                        if (
                                                                          !ctx
                                                                        )
                                                                          return null;
                                                                        return `https://github.com/${
                                                                          ctx.repository
                                                                        }/blob/${
                                                                          ctx.branch
                                                                        }/${
                                                                          ctx.file_path
                                                                        }#L${
                                                                          v.line_number ??
                                                                          1
                                                                        }`;
                                                                      })());
                                                                  return !!githubUrl;
                                                                })()) && (
                                                                <div className='flex gap-3'>
                                                                  <div className='flex-shrink-0 w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center'>
                                                                    <MapPin className='w-4 h-4 text-blue-700 dark:text-blue-400' />
                                                                  </div>
                                                                  <div className='min-w-0 flex-1 flex flex-wrap items-center gap-x-2 gap-y-1'>
                                                                    {v.line_number !=
                                                                      null && (
                                                                      <>
                                                                        <span className='text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
                                                                          Line:
                                                                        </span>
                                                                        <span className='text-sm'>
                                                                          {
                                                                            v.line_number
                                                                          }
                                                                        </span>
                                                                      </>
                                                                    )}
                                                                    {(() => {
                                                                      const scanId =
                                                                        typeof v.scan_id ===
                                                                        "string"
                                                                          ? v.scan_id
                                                                          : undefined;
                                                                      const githubUrl =
                                                                        v
                                                                          .code_fix
                                                                          ?.github_url ||
                                                                        (message.scanContext &&
                                                                          scanId &&
                                                                          (() => {
                                                                            const ctx =
                                                                              message
                                                                                .scanContext[
                                                                                scanId
                                                                              ];
                                                                            if (
                                                                              !ctx
                                                                            )
                                                                              return null;
                                                                            return `https://github.com/${
                                                                              ctx.repository
                                                                            }/blob/${
                                                                              ctx.branch
                                                                            }/${
                                                                              ctx.file_path
                                                                            }#L${
                                                                              v.line_number ??
                                                                              1
                                                                            }`;
                                                                          })());
                                                                      return githubUrl ? (
                                                                        <>
                                                                          {v.line_number !=
                                                                            null && (
                                                                            <span className='text-gray-300 dark:text-gray-600'>
                                                                              ·
                                                                            </span>
                                                                          )}
                                                                          <a
                                                                            href={
                                                                              githubUrl
                                                                            }
                                                                            target='_blank'
                                                                            rel='noopener noreferrer'
                                                                            className='inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline'
                                                                          >
                                                                            <ExternalLink className='w-4 h-4' />
                                                                            View
                                                                            on
                                                                            GitHub
                                                                          </a>
                                                                        </>
                                                                      ) : null;
                                                                    })()}
                                                                  </div>
                                                                </div>
                                                              )}
                                                              {v.failure_summary && (
                                                                <div className='flex gap-3'>
                                                                  <div className='flex-shrink-0 w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-700/50 flex items-center justify-center'>
                                                                    <FileCode className='w-4 h-4 text-slate-600 dark:text-slate-400' />
                                                                  </div>
                                                                  <div className='min-w-0 flex-1'>
                                                                    <p className='text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-0.5'>
                                                                      Summary
                                                                    </p>
                                                                    <p className='text-sm text-gray-900 dark:text-gray-100 leading-relaxed'>
                                                                      {
                                                                        v.failure_summary
                                                                      }
                                                                    </p>
                                                                  </div>
                                                                </div>
                                                              )}
                                                              {v.wcag_criterion && (
                                                                <div className='flex gap-3'>
                                                                  <div className='flex-shrink-0 w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center'>
                                                                    <ListChecks className='w-4 h-4 text-emerald-700 dark:text-emerald-400' />
                                                                  </div>
                                                                  <div className='min-w-0 flex-1'>
                                                                    <p className='text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-0.5'>
                                                                      Criterion
                                                                    </p>
                                                                    <p className='text-sm text-gray-900 dark:text-gray-100'>
                                                                      {
                                                                        v.wcag_criterion
                                                                      }
                                                                    </p>
                                                                  </div>
                                                                </div>
                                                              )}
                                                              {v.target
                                                                ?.length >
                                                                0 && (
                                                                <div className='flex gap-3'>
                                                                  <div className='flex-shrink-0 w-8 h-8 rounded-lg bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center'>
                                                                    <Target className='w-4 h-4 text-violet-700 dark:text-violet-400' />
                                                                  </div>
                                                                  <div className='min-w-0 flex-1'>
                                                                    <p className='text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-0.5'>
                                                                      Target
                                                                    </p>
                                                                    <code className='text-xs font-mono bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-lg block overflow-x-auto break-all'>
                                                                      {v.target.join(
                                                                        ", "
                                                                      )}
                                                                    </code>
                                                                  </div>
                                                                </div>
                                                              )}
                                                              {v.html && (
                                                                <div className='flex gap-3'>
                                                                  <div className='flex-shrink-0 w-8 h-8 rounded-lg bg-gray-200 dark:bg-gray-600 flex items-center justify-center'>
                                                                    <Code2 className='w-4 h-4 text-gray-700 dark:text-gray-300' />
                                                                  </div>
                                                                  <div className='min-w-0 flex-1'>
                                                                    <p className='text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1'>
                                                                      HTML
                                                                    </p>
                                                                    <pre className='text-xs font-mono bg-gray-100 dark:bg-gray-700/80 rounded-lg p-3 overflow-x-auto max-w-full break-all border border-gray-200 dark:border-gray-600'>
                                                                      {v.html}
                                                                    </pre>
                                                                  </div>
                                                                </div>
                                                              )}
                                                              {v.fix_suggestions
                                                                ?.length >
                                                                0 && (
                                                                <div className='flex gap-3'>
                                                                  <div className='flex-shrink-0 w-8 h-8 rounded-lg bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center'>
                                                                    <Wrench className='w-4 h-4 text-teal-700 dark:text-teal-400' />
                                                                  </div>
                                                                  <div className='min-w-0 flex-1'>
                                                                    <p className='text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1.5'>
                                                                      Fix
                                                                      suggestions
                                                                    </p>
                                                                    <ul className='space-y-1.5 border-l-2 border-teal-200 dark:border-teal-700 pl-3'>
                                                                      {v.fix_suggestions.map(
                                                                        (
                                                                          s,
                                                                          i
                                                                        ) => (
                                                                          <li
                                                                            key={
                                                                              i
                                                                            }
                                                                            className='text-sm text-gray-800 dark:text-gray-200'
                                                                          >
                                                                            {s}
                                                                          </li>
                                                                        )
                                                                      )}
                                                                    </ul>
                                                                  </div>
                                                                </div>
                                                              )}
                                                              {v.code_fix &&
                                                                (v.code_fix
                                                                  .before !=
                                                                  null ||
                                                                  v.code_fix
                                                                    .after !=
                                                                    null) && (
                                                                  <div className='space-y-3 pt-4 border-t border-gray-200 dark:border-gray-600'>
                                                                    <p className='text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
                                                                      Code fix
                                                                    </p>
                                                                    {v.code_fix
                                                                      .explanation && (
                                                                      <p className='text-sm text-muted-foreground italic'>
                                                                        {
                                                                          v
                                                                            .code_fix
                                                                            .explanation
                                                                        }
                                                                      </p>
                                                                    )}
                                                                    <div className='grid gap-3 sm:grid-cols-2'>
                                                                      {v
                                                                        .code_fix
                                                                        .before !=
                                                                        null &&
                                                                        v
                                                                          .code_fix
                                                                          .before !==
                                                                          "" && (
                                                                          <div className='rounded-lg border border-red-200 dark:border-red-800 overflow-hidden'>
                                                                            <div className='px-2 py-1 bg-red-50 dark:bg-red-950/30 text-xs font-semibold text-red-700 dark:text-red-300'>
                                                                              Before
                                                                            </div>
                                                                            <pre className='p-3 bg-red-50/50 dark:bg-red-950/20 text-xs font-mono overflow-x-auto max-h-32 overflow-y-auto whitespace-pre-wrap break-words'>
                                                                              {
                                                                                v
                                                                                  .code_fix
                                                                                  .before
                                                                              }
                                                                            </pre>
                                                                          </div>
                                                                        )}
                                                                      {v
                                                                        .code_fix
                                                                        .after !=
                                                                        null &&
                                                                        v
                                                                          .code_fix
                                                                          .after !==
                                                                          "" && (
                                                                          <div className='rounded-lg border border-green-200 dark:border-green-800 overflow-hidden'>
                                                                            <div className='px-2 py-1 bg-green-50 dark:bg-green-950/30 text-xs font-semibold text-green-700 dark:text-green-300'>
                                                                              After
                                                                            </div>
                                                                            <pre className='p-3 bg-green-50/50 dark:bg-green-950/20 text-xs font-mono overflow-x-auto max-h-32 overflow-y-auto whitespace-pre-wrap break-words'>
                                                                              {
                                                                                v
                                                                                  .code_fix
                                                                                  .after
                                                                              }
                                                                            </pre>
                                                                          </div>
                                                                        )}
                                                                    </div>
                                                                  </div>
                                                                )}
                                                            </div>
                                                            <div className='flex flex-wrap gap-2 pt-4 border-t border-gray-200 dark:border-gray-600'>
                                                              <Button
                                                                size='sm'
                                                                className='gap-1.5 h-8 bg-teal-600 hover:bg-teal-700 text-white border-0 disabled:opacity-60'
                                                                disabled={
                                                                  generatingFixForViolationId ===
                                                                    v.violation_id ||
                                                                  !v.scan_id ||
                                                                  !!v.code_fix ||
                                                                  !isAIRemediationEnabled
                                                                }
                                                                title={
                                                                  !isAIRemediationEnabled
                                                                    ? "Enable AI Remediation Learning connector to generate fixes."
                                                                    : v.code_fix
                                                                    ? "Fix already generated"
                                                                    : undefined
                                                                }
                                                                onClick={(
                                                                  e
                                                                ) => {
                                                                  e.stopPropagation();
                                                                  if (
                                                                    !isAIRemediationEnabled
                                                                  )
                                                                    return;
                                                                  handleGenerateFix(
                                                                    message.id,
                                                                    v
                                                                  );
                                                                }}
                                                              >
                                                                {generatingFixForViolationId ===
                                                                v.violation_id ? (
                                                                  <Loader2 className='w-3.5 h-3.5 animate-spin' />
                                                                ) : (
                                                                  <Wrench className='w-3.5 h-3.5' />
                                                                )}
                                                                Fix
                                                              </Button>
                                                              <Button
                                                                size='sm'
                                                                className='gap-1.5 h-8 bg-blue-600 hover:bg-blue-700 text-white border-0'
                                                                disabled={
                                                                  !jiraTicketConnectionId
                                                                }
                                                                onClick={(
                                                                  e
                                                                ) => {
                                                                  e.stopPropagation();
                                                                  openJiraTicketDialog(
                                                                    v
                                                                  );
                                                                }}
                                                                title={
                                                                  !jiraTicketConnectionId
                                                                    ? "Connect Jira in Connectors"
                                                                    : undefined
                                                                }
                                                              >
                                                                <Ticket className='w-3.5 h-3.5' />
                                                                Create Jira
                                                                ticket
                                                              </Button>
                                                              <Button
                                                                size='sm'
                                                                className='gap-1.5 h-8 bg-orange-600 hover:bg-orange-700 text-white border-0'
                                                                disabled={
                                                                  !serviceNowConnectionId
                                                                }
                                                                onClick={(
                                                                  e
                                                                ) => {
                                                                  e.stopPropagation();
                                                                  openServiceNowDialog(
                                                                    v
                                                                  );
                                                                }}
                                                                title={
                                                                  !serviceNowConnectionId
                                                                    ? "Connect ServiceNow in Connectors"
                                                                    : undefined
                                                                }
                                                              >
                                                                <AlertTriangle className='w-3.5 h-3.5' />
                                                                ServiceNow
                                                                incident
                                                              </Button>
                                                            </div>
                                                          </div>
                                                        ))}
                                                      </div>
                                                    )}
                                                  </div>
                                                );
                                              }
                                            )}
                                          </div>
                                        </div>
                                      );
                                    })()
                                  ) : (
                                    <p className='text-sm text-muted-foreground'>
                                      No violations found.
                                    </p>
                                  )
                                ) : (
                                  <Button
                                    onClick={() =>
                                      handleShowViolationDetails(message)
                                    }
                                    variant='outline'
                                    size='sm'
                                    className='gap-2 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700'
                                  >
                                    <FileCheck className='w-4 h-4' />
                                    Show violation details
                                  </Button>
                                )}
                              </div>
                            )}

                          {/* Developer avatar: missing repo/branch/file_paths - step UI (WCAG-style) */}
                          {message.sender === "ai" &&
                            message.avatar === "developer" &&
                            message.id === lastMessageWithMissingVars?.id &&
                            message.missing_variables &&
                            message.missing_variables.length > 0 && (
                              <div className='mt-4 space-y-4 border-t border-gray-200 dark:border-gray-700 pt-4'>
                                {!githubConnectionId ? (
                                  <p className='text-sm text-amber-600 dark:text-amber-400'>
                                    Connect GitHub (Settings → Connectors) to
                                    select repository, branch, and files.
                                  </p>
                                ) : (
                                  <>
                                    {needsRepo && (
                                      <div>
                                        {message.mentioned_files?.length &&
                                          message.extracted_context?.branch &&
                                          !needsBranch && (
                                            <p className='text-sm text-muted-foreground mb-2'>
                                              File(s) to scan:{" "}
                                              {message.mentioned_files.join(
                                                ", "
                                              )}{" "}
                                              • Branch:{" "}
                                              {message.extracted_context.branch}
                                            </p>
                                          )}
                                        <p className='text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2'>
                                          1. Select repository
                                        </p>
                                        {devLoadingRepos ? (
                                          <p className='text-sm text-muted-foreground'>
                                            Loading repositories...
                                          </p>
                                        ) : devRepoError ? (
                                          <p className='text-sm text-red-600 dark:text-red-400'>
                                            {devRepoError}
                                          </p>
                                        ) : (
                                          <div className='flex flex-wrap gap-2'>
                                            {devRepositories.map((r) => (
                                              <button
                                                key={r.id}
                                                type='button'
                                                onClick={() =>
                                                  devHandleRepoClick(r)
                                                }
                                                className={cn(
                                                  "px-3 py-1.5 rounded-lg border-2 text-sm",
                                                  devSelectedRepo?.id === r.id
                                                    ? "border-brand-blue bg-blue-50 dark:bg-blue-950/30 text-brand-blue"
                                                    : "border-gray-200 dark:border-gray-700 hover:border-brand-blue"
                                                )}
                                              >
                                                {r.full_name || r.name}
                                              </button>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    )}
                                    {needsBranch && devSelectedRepo && (
                                      <div>
                                        <p className='text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2'>
                                          2. Select branch
                                        </p>
                                        {devLoadingBranches ? (
                                          <p className='text-sm text-muted-foreground'>
                                            Loading branches...
                                          </p>
                                        ) : devBranchError ? (
                                          <p className='text-sm text-red-600 dark:text-red-400'>
                                            {devBranchError}
                                          </p>
                                        ) : (
                                          <div className='flex flex-wrap gap-2'>
                                            {devBranches.map((b, i) => (
                                              <button
                                                key={b.name || i}
                                                type='button'
                                                onClick={() =>
                                                  devHandleBranchClick(b)
                                                }
                                                className={cn(
                                                  "px-3 py-1.5 rounded-lg border-2 text-sm",
                                                  devSelectedBranch?.name ===
                                                    b.name
                                                    ? "border-brand-blue bg-blue-50 dark:bg-blue-950/30 text-brand-blue"
                                                    : "border-gray-200 dark:border-gray-700 hover:border-brand-blue"
                                                )}
                                              >
                                                {b.name}
                                              </button>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    )}
                                    {/* Mentioned-files flow: show file list + Scan (no file picker) */}
                                    {message.mentioned_files &&
                                      message.mentioned_files.length > 0 &&
                                      devSelectedRepo &&
                                      devSelectedBranch && (
                                        <div>
                                          <p className='text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1'>
                                            File(s) to scan
                                          </p>
                                          <p className='text-sm text-muted-foreground mb-2'>
                                            {message.mentioned_files.join(", ")}
                                          </p>
                                          <Button
                                            onClick={() =>
                                              devHandleScanMentionedFiles(
                                                message
                                              )
                                            }
                                            disabled={devScanning}
                                            className='bg-brand-blue hover:bg-brand-blue/90'
                                            size='sm'
                                          >
                                            {devScanning
                                              ? "Scanning..."
                                              : `Scan ${message.mentioned_files.length} file(s)`}
                                          </Button>
                                        </div>
                                      )}
                                    {/* File picker only when we need file_paths and user did not mention specific files */}
                                    {needsFilePaths &&
                                      devSelectedBranch &&
                                      !message.mentioned_files?.length && (
                                        <div>
                                          <p className='text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2'>
                                            3. Select files (max{" "}
                                            {DEV_MAX_SELECTED_FILES})
                                          </p>
                                          {devLoadingFiles ? (
                                            <p className='text-sm text-muted-foreground'>
                                              Loading files...
                                            </p>
                                          ) : devFileError ? (
                                            <p className='text-sm text-red-600 dark:text-red-400'>
                                              {devFileError}
                                            </p>
                                          ) : (
                                            <div className='max-h-48 overflow-y-auto space-y-1'>
                                              {devFiles.map((f) => {
                                                const selected =
                                                  devSelectedFiles.some(
                                                    (x) => x.path === f.path
                                                  );
                                                return (
                                                  <button
                                                    key={f.path}
                                                    type='button'
                                                    onClick={() =>
                                                      devHandleFileToggle(f)
                                                    }
                                                    className={cn(
                                                      "w-full text-left px-2 py-1.5 rounded text-sm flex items-center gap-2",
                                                      selected
                                                        ? "bg-brand-blue/20 text-brand-blue"
                                                        : "hover:bg-gray-100 dark:hover:bg-gray-800"
                                                    )}
                                                  >
                                                    {selected && (
                                                      <CheckCircle2 className='w-4 h-4 flex-shrink-0' />
                                                    )}
                                                    <span className='truncate'>
                                                      {f.path || f.name}
                                                    </span>
                                                  </button>
                                                );
                                              })}
                                            </div>
                                          )}
                                          {devSelectedFiles.length > 0 && (
                                            <Button
                                              onClick={devHandleScan}
                                              disabled={devScanning}
                                              className='mt-2 bg-brand-blue hover:bg-brand-blue/90'
                                              size='sm'
                                            >
                                              {devScanning
                                                ? "Scanning..."
                                                : `Scan ${devSelectedFiles.length} file(s)`}
                                            </Button>
                                          )}
                                        </div>
                                      )}
                                  </>
                                )}
                              </div>
                            )}
                        </div>
                      </div>
                    ))}

                    {/* Typing Indicator */}
                    {isTyping && (
                      <div className='flex items-start gap-3'>
                        <div
                          className={cn(
                            "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0",
                            currentAvatar.color
                          )}
                        >
                          <SparkleIcon className='w-5 h-5 text-white' />
                        </div>
                        <div className='flex-1 bg-blue-50 dark:bg-blue-950/20 rounded-2xl rounded-tl-none p-4'>
                          <div className='flex gap-1.5'>
                            <div className='w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0ms]' />
                            <div className='w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:150ms]' />
                            <div className='w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:300ms]' />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Error Message */}
                    {error && (
                      <div className='flex items-start gap-3'>
                        <div className='w-8 h-8 rounded-full bg-red-500 flex items-center justify-center flex-shrink-0'>
                          <AlertCircle className='w-4 h-4 text-white' />
                        </div>
                        <div className='flex-1 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg p-3'>
                          <p className='text-sm text-red-700 dark:text-red-300'>
                            {error}
                          </p>
                          <Button
                            variant='ghost'
                            size='sm'
                            className='mt-2 h-7 text-xs text-red-600 hover:text-red-700 hover:bg-red-100 dark:hover:bg-red-900/30'
                            onClick={() => setError(null)}
                          >
                            Dismiss
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Scroll anchor */}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Chat Input */}
                  <div className='p-4 border-t bg-white dark:bg-[oklch(0.205_0_0)]'>
                    <div className='flex items-center gap-3 bg-gray-100 dark:bg-gray-800 rounded-full px-4 py-3'>
                      <Input
                        placeholder={currentAvatar.placeholder}
                        className='flex-1 border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 px-0'
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage();
                          }
                        }}
                        disabled={isTyping}
                      />
                      <Button
                        size='icon'
                        className='bg-brand-blue hover:bg-brand-blue/90 text-white rounded-full h-10 w-10 flex-shrink-0'
                        onClick={handleSendMessage}
                        disabled={isTyping || !inputValue.trim()}
                      >
                        <Send className='w-5 h-5' />
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Jira Ticket Dialog */}
      <Dialog open={jiraDialogOpen} onOpenChange={setJiraDialogOpen}>
        <DialogContent className='max-w-lg max-h-[90vh] overflow-y-auto'>
          <DialogHeader>
            <DialogTitle>Create Jira Ticket</DialogTitle>
          </DialogHeader>
          {jiraTicketDetails && (
            <div className='space-y-4'>
              <div>
                <label className='text-sm font-medium'>Summary</label>
                <Input
                  value={jiraTicketDetails.summary}
                  onChange={(e) =>
                    setJiraTicketDetails((prev) =>
                      prev ? { ...prev, summary: e.target.value } : null
                    )
                  }
                  className='mt-1'
                />
              </div>
              <div>
                <label className='text-sm font-medium'>Description</label>
                <textarea
                  value={jiraTicketDetails.description}
                  onChange={(e) =>
                    setJiraTicketDetails((prev) =>
                      prev ? { ...prev, description: e.target.value } : null
                    )
                  }
                  className='mt-1 w-full min-h-[120px] min-w-0 max-w-full px-3 py-2 border rounded-md text-sm break-words overflow-x-hidden'
                  rows={5}
                />
              </div>
              <div className='grid grid-cols-2 gap-4'>
                <div>
                  <label className='text-sm font-medium'>Project key</label>
                  <Input
                    value={jiraTicketDetails.project_key}
                    onChange={(e) =>
                      setJiraTicketDetails((prev) =>
                        prev ? { ...prev, project_key: e.target.value } : null
                      )
                    }
                    className='mt-1'
                  />
                </div>
                <div>
                  <label className='text-sm font-medium'>Issue type</label>
                  <Input
                    value={jiraTicketDetails.issue_type}
                    onChange={(e) =>
                      setJiraTicketDetails((prev) =>
                        prev ? { ...prev, issue_type: e.target.value } : null
                      )
                    }
                    className='mt-1'
                  />
                </div>
              </div>
              <div className='flex gap-4'>
                <div className='flex-1'>
                  <label className='text-sm font-medium'>Priority</label>
                  <Input
                    value={jiraTicketDetails.priority}
                    onChange={(e) =>
                      setJiraTicketDetails((prev) =>
                        prev ? { ...prev, priority: e.target.value } : null
                      )
                    }
                    className='mt-1'
                  />
                </div>
                <div className='flex-1'>
                  <label className='text-sm font-medium'>Due date</label>
                  <Input
                    type='date'
                    value={jiraDueDate}
                    onChange={(e) => setJiraDueDate(e.target.value)}
                    className='mt-1'
                  />
                </div>
              </div>
              <div>
                <label className='text-sm font-medium'>Assignee</label>
                <select
                  className='mt-1 w-full h-9 px-3 border rounded-md text-sm bg-background'
                  value={selectedJiraUser?.account_id ?? ""}
                  onChange={(e) => {
                    const user = jiraUsers.find(
                      (u) => u.account_id === e.target.value
                    );
                    setSelectedJiraUser(user ?? null);
                  }}
                >
                  <option value=''>Unassigned</option>
                  {jiraUsers.map((u) => (
                    <option key={u.account_id} value={u.account_id}>
                      {u.user_name}
                    </option>
                  ))}
                </select>
              </div>
              <div className='flex justify-end gap-2 pt-2'>
                <Button
                  variant='outline'
                  onClick={() => {
                    setJiraDialogOpen(false);
                    setJiraTicketDetails(null);
                    setViolationForTicket(null);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateJiraTicket}
                  disabled={createJiraTicketMutation.isPending}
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
        onOpenChange={setServiceNowDialogOpen}
      >
        <DialogContent className='max-w-lg max-h-[90vh] overflow-y-auto'>
          <DialogHeader>
            <DialogTitle>Create ServiceNow Incident</DialogTitle>
          </DialogHeader>
          {serviceNowTicketDetails && (
            <div className='space-y-4'>
              <div>
                <label className='text-sm font-medium'>Summary</label>
                <Input
                  value={serviceNowTicketDetails.summary}
                  onChange={(e) =>
                    setServiceNowTicketDetails((prev) =>
                      prev ? { ...prev, summary: e.target.value } : null
                    )
                  }
                  className='mt-1'
                />
              </div>
              <div>
                <label className='text-sm font-medium'>Description</label>
                <textarea
                  value={serviceNowTicketDetails.description}
                  onChange={(e) =>
                    setServiceNowTicketDetails((prev) =>
                      prev ? { ...prev, description: e.target.value } : null
                    )
                  }
                  className='mt-1 w-full min-h-[120px] min-w-0 max-w-full px-3 py-2 border rounded-md text-sm break-words overflow-x-hidden'
                  rows={5}
                />
              </div>
              <div className='grid grid-cols-2 gap-4'>
                <div>
                  <label className='text-sm font-medium'>Project key</label>
                  <Input
                    value={serviceNowTicketDetails.project_key}
                    onChange={(e) =>
                      setServiceNowTicketDetails((prev) =>
                        prev ? { ...prev, project_key: e.target.value } : null
                      )
                    }
                    className='mt-1'
                  />
                </div>
                <div>
                  <label className='text-sm font-medium'>Priority</label>
                  <Input
                    value={serviceNowTicketDetails.priority}
                    onChange={(e) =>
                      setServiceNowTicketDetails((prev) =>
                        prev ? { ...prev, priority: e.target.value } : null
                      )
                    }
                    className='mt-1'
                  />
                </div>
              </div>
              <div className='flex justify-end gap-2 pt-2'>
                <Button
                  variant='outline'
                  onClick={() => {
                    setServiceNowDialogOpen(false);
                    setServiceNowTicketDetails(null);
                    setViolationForTicket(null);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateServiceNowIncident}
                  disabled={createServiceNowIncidentMutation.isPending}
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
    </>
  );
}
