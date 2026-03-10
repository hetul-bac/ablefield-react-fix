/**
 * AI Assistant API endpoints
 */

import api from "../api";

interface InstructorResponse {
  answer: string;
}

interface AuditorResponse {
  data: {
    message: string;
    report_url?: string;
    control_ids?: string[];
    count?: number;
    human_in_loop?: boolean;
  };
  success: boolean;
}

interface ComplianceChatbotResponse {
  response?: string;
  clickable_options?: string[];
  answer?: string;
  message?: string;
  data?: { message?: string; answer?: string };
}

/** Violation item in fix_violations response (includes code_fix with before/after, github_url, etc.) */
export interface FixViolationItem {
  violation_id: string;
  rule_id: string;
  description: string;
  help: string;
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
  code_fix?: {
    before?: string;
    after?: string;
    explanation?: string;
    changes?: string[];
    github_url?: string;
    repository?: string;
    branch?: string;
    file_path?: string;
    line_number?: number;
    success?: boolean;
    generated_at?: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

/** fix_violations success response from developer avatar */
export interface DeveloperAvatarFixViolationsResponse {
  success: true;
  intent: "fix_violations";
  filters?: {
    branch?: string;
    file_paths?: string[];
    github_connection_id?: string;
    owner?: string;
    repo?: string;
    wcag_level?: string;
  };
  total_fixed: number;
  total_violations_processed: number;
  violations: FixViolationItem[];
}

/** Violation item in view_violations response (no code_fix; same base shape as get violations API) */
export interface ViewViolationItem {
  violation_id: string;
  rule_id: string;
  description: string;
  help: string;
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
  code_fix?: FixViolationItem["code_fix"];
  [key: string]: unknown;
}

/** Developer avatar API success response (plain message, fix_violations, or view_violations) */
interface DeveloperAvatarSuccessResponse {
  message?: string;
  answer?: string;
  response?: string;
  intent?: string;
  scan_id?: string;
  total?: number;
  limit?: number;
  offset?: number;
  has_more?: boolean;
  remaining?: number;
  filters?: DeveloperAvatarFixViolationsResponse["filters"];
  total_fixed?: number;
  total_violations_processed?: number;
  violations?: FixViolationItem[] | ViewViolationItem[];
  data?: { message?: string; answer?: string; response?: string };
}

/** Scan result returned by developer avatar when user provides repo + branch + file (same shape as POST /api/wcag/scan/files) */
export interface DeveloperAvatarScanResult {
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
      total_violations: number;
      by_impact?: { critical: number; serious: number; moderate: number; minor: number };
      by_wcag_level?: { A: number; AA: number; AAA: number };
      [key: string]: unknown;
    };
    [key: string]: unknown;
  }>;
  [key: string]: unknown;
}

/** Developer avatar API response when missing info (e.g. repo, branch, file_paths or repo+branch when user mentioned files) */
export interface DeveloperAvatarMissingInfoResponse {
  success: false;
  error: string;
  intent?: string;
  missing_variables: string[];
  /** When user mentioned specific file(s) to scan (e.g. "scan test.html") – use these as file_paths once repo+branch selected */
  mentioned_files?: string[];
  pending_file_validation?: boolean;
  /** Context already provided by user (e.g. branch in "scan test.html on main") – skip asking for these */
  extracted_context?: { branch?: string };
}

export type DeveloperAvatarResponse =
  | DeveloperAvatarSuccessResponse
  | DeveloperAvatarMissingInfoResponse;

export type AvatarType =
  | "instructor"
  | "auditor"
  | "complianceOffice"
  | "developer"
  | "superAdmin";

export interface AssistantResponse {
  message: string;
  report_url?: string;
  control_ids?: string[];
  count?: number;
  human_in_loop?: boolean;
  /** SOX control options from compliance-office chatbot (clickable in UI) */
  clickable_options?: string[];
  /** Developer avatar: when API needs more info (repo, branch, file_paths) */
  success?: boolean;
  intent?: string;
  missing_variables?: string[];
  /** Developer avatar: file(s) user mentioned to scan – use as file_paths when repo+branch selected */
  mentioned_files?: string[];
  pending_file_validation?: boolean;
  /** Developer avatar: context already provided (e.g. branch) – skip that step */
  extracted_context?: { branch?: string };
  /** Developer avatar: fix_violations response – violations with code_fix details */
  fix_violations_result?: {
    filters?: { branch?: string; file_paths?: string[]; owner?: string; repo?: string; wcag_level?: string };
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
  /** Developer avatar: full scan result when user provided repo + branch + file */
  scan_result?: DeveloperAvatarScanResult;
  /** Super Admin: selection options when awaiting_selection (e.g. validation_mode) */
  selection_options?: { id: string; label: string }[];
  /** Super Admin: type of selection (e.g. validation_mode) */
  selection_type?: string;
  /** Super Admin: session_id from response – use for next message in same conversation */
  admin_session_id?: string;
}

/**
 * Send a question to the AI assistant and get a response
 * @param question - The user's question
 * @param avatar - The avatar type (instructor or auditor)
 * @param userId - User ID (required for auditor)
 * @param orgId - Organization ID (required for auditor)
 * @returns The assistant's answer with optional report URL
 */
/** Chat history item from report-chatbot API */
export interface ChatHistoryItem {
  content: string;
  role: "user" | "assistant";
}

export interface AuditorChatHistoryResponse {
  data: {
    chat_history: ChatHistoryItem[];
  };
  success: boolean;
}

/**
 * Fetch auditor chat history for a user
 * @param userId - User ID
 * @param orgId - Organization ID
 * @param limit - Max number of messages (default 1000)
 * @returns Array of chat history items
 */
export async function getAuditorChatHistory(
  userId: string,
  orgId: string,
  limit: number = 1000
): Promise<ChatHistoryItem[]> {
  const response = await api.get<AuditorChatHistoryResponse>(
    "/api/compliance-agent/chat-history",
    { params: { user_id: userId, org_id: orgId, limit } }
  );
  const items = response.data?.data?.chat_history ?? [];
  return items;
}

/** Admin chatbot session response (GET /api/admin-chatbot/sessions/latest) */
interface AdminChatbotSessionResponse {
  data: { session_id: string };
  success: boolean;
}

/** Admin chatbot message from GET /api/admin-chatbot/sessions/:sessionId/messages */
export interface AdminChatbotMessage {
  id: number;
  content: string;
  role: "user" | "assistant";
  created_at: string;
  agent_used?: string;
}

/** Admin chatbot messages response */
export interface AdminChatbotMessagesResponse {
  messages: AdminChatbotMessage[];
  session_id: string;
  success: boolean;
  pagination?: {
    has_next: boolean;
    has_prev: boolean;
    limit: number;
    offset: number;
    returned: number;
    total: number;
  };
}

/**
 * Get the latest session ID for the admin chatbot (Super Admin avatar).
 * Call when Super Admin avatar is first opened.
 * GET /api/admin-chatbot/sessions/latest?org_id=...&user_id=...
 */
export async function getAdminChatbotSession(
  userId: string,
  orgId: string
): Promise<string | null> {
  const res = await api.get<AdminChatbotSessionResponse>(
    "/api/admin-chatbot/sessions/latest",
    { params: { user_id: userId, org_id: orgId } }
  );
  const sessionId = res.data?.data?.session_id;
  return sessionId ?? null;
}

/**
 * Get chat history for an admin chatbot session.
 * Newest-first fetch, chronological order in response.
 * Pagination: offset=0 gets most recent; offset=5 gets next 5 older (load-more).
 *
 * GET /api/admin-chatbot/sessions/:sessionId/messages?user_id=...&offset=0&limit=20
 */
export async function getAdminChatbotMessages(
  sessionId: string,
  userId: string,
  options?: { offset?: number; limit?: number }
): Promise<AdminChatbotMessagesResponse> {
  const { offset = 0, limit = 20 } = options ?? {};
  const res = await api.get<AdminChatbotMessagesResponse>(
    `/api/admin-chatbot/sessions/${sessionId}/messages`,
    { params: { user_id: userId, offset, limit } }
  );
  return res.data ?? { messages: [], session_id: sessionId, success: false };
}

/** Admin chatbot response (POST /api/admin-chatbot/chat) – supports selection_type + options or controls */
interface AdminChatbotResponse {
  success?: boolean;
  message?: string;
  answer?: string;
  response?: string;
  data?: {
    message?: string;
    answer?: string;
    response?: string;
    awaiting_selection?: boolean;
    selection_type?: string;
    session_id?: string;
    options?: { id: string; label: string }[];
    /** When selection_type is e.g. "control", options come as controls with control_id / control_name */
    controls?: { control_id: string; control_name: string }[];
  };
}

/**
 * Send a message to the admin chatbot (Super Admin / Company Admin avatar)
 * POST /api/admin-chatbot/chat
 */
export async function askAdminChatbot(
  message: string,
  userId: string,
  orgId: string,
  sessionId?: string
): Promise<AssistantResponse> {
  const res = await api.post<AdminChatbotResponse>("/api/admin-chatbot/chat", {
    user_id: userId,
    org_id: orgId,
    message,
    ...(sessionId && { session_id: sessionId }),
  });
  const raw = res.data;
  const data = raw?.data ?? raw;
  const responseMessage =
    data?.message ??
    data?.answer ??
    data?.response ??
    raw?.message ??
    raw?.answer ??
    raw?.response ??
    "";
  const selectionType = data?.selection_type;
  const sessionIdFromResponse = data?.session_id;
  // Build selection_options from either options (id/label) or controls (control_id/control_name)
  const optionsFromApi = data?.options ?? [];
  const controlsFromApi = data?.controls ?? [];
  const selectionOptions: { id: string; label: string }[] =
    optionsFromApi.length > 0
      ? optionsFromApi
      : controlsFromApi.map((c) => ({
          id: c.control_id,
          label: c.control_name,
        }));
  const hasSelection = selectionType != null && selectionOptions.length > 0;
  return {
    message: responseMessage,
    ...(hasSelection && {
      selection_options: selectionOptions,
      selection_type: selectionType,
    }),
    ...(sessionIdFromResponse && { admin_session_id: sessionIdFromResponse }),
  };
}

export async function askAssistant(
  question: string,
  avatar: AvatarType = "instructor",
  userId?: string,
  orgId?: string,
  scanId?: string,
  adminSessionId?: string
): Promise<AssistantResponse> {
  if (avatar === "superAdmin") {
    if (!userId || !orgId) {
      return {
        message:
          "User or organization context is required. Please ensure you're logged in and have access to an organization.",
      };
    }
    return askAdminChatbot(question, userId, orgId, adminSessionId);
  }

  if (avatar === "developer") {
    const res = await api.post<DeveloperAvatarResponse>(
      "/api/developer-avatar/analyze_user_query",
      {
        query: question,
        user_id: userId,
        org_id: orgId,
        ...(scanId && { scan_id: scanId }),
      }
    );
    const data = res.data;

    // Missing info response: ask for repo, branch, file_paths (WCAG-style flow)
    if (
      "success" in data &&
      data.success === false &&
      "missing_variables" in data &&
      Array.isArray(data.missing_variables)
    ) {
      const missingData = data as DeveloperAvatarMissingInfoResponse;
      return {
        message: missingData.error || "",
        success: false,
        intent: missingData.intent,
        missing_variables: missingData.missing_variables,
        ...(missingData.mentioned_files?.length && {
          mentioned_files: missingData.mentioned_files,
          pending_file_validation: missingData.pending_file_validation,
        }),
        ...(missingData.extracted_context && {
          extracted_context: missingData.extracted_context,
        }),
      };
    }

    const successData = data as DeveloperAvatarSuccessResponse;
    const message =
      successData?.message ??
      successData?.answer ??
      successData?.response ??
      successData?.data?.message ??
      successData?.data?.answer ??
      successData?.data?.response ??
      "";

    if (
      successData?.intent === "fix_violations" &&
      Array.isArray(successData.violations) &&
      successData.violations.length > 0
    ) {
      const summaryMessage =
        message ||
        `Fixed ${successData.total_fixed ?? 0} of ${successData.total_violations_processed ?? 0} violation(s).`;
      return {
        message: summaryMessage,
        fix_violations_result: {
          filters: successData.filters,
          total_fixed: successData.total_fixed ?? 0,
          total_violations_processed: successData.total_violations_processed ?? 0,
          violations: successData.violations as FixViolationItem[],
        },
      };
    }

    if (
      successData?.intent === "view_violations" &&
      Array.isArray(successData.violations) &&
      successData.scan_id != null
    ) {
      const summaryMessage =
        message ||
        `Showing ${successData.total ?? 0} violation(s).`;
      return {
        message: summaryMessage,
        view_violations_result: {
          scan_id: successData.scan_id,
          total: successData.total ?? 0,
          limit: successData.limit ?? 20,
          offset: successData.offset ?? 0,
          has_more: successData.has_more ?? false,
          remaining: successData.remaining ?? 0,
          violations: successData.violations as ViewViolationItem[],
        },
      };
    }

    // Avatar ran the scan (user provided repo + branch + file): return full scan result for UI to render
    const dataAny = data as Record<string, unknown>;
    if (
      dataAny?.success === true &&
      Array.isArray(dataAny?.scans) &&
      typeof dataAny?.repository === "string" &&
      typeof dataAny?.branch === "string"
    ) {
      return {
        message: message || "Scan complete.",
        scan_result: data as DeveloperAvatarScanResult,
      };
    }

    return { message };
  }

  if (avatar === "complianceOffice") {
    const res = await api.post<ComplianceChatbotResponse>(
      "/api/compliance-chatbot/chat",
      {
        user_id: userId,
        organization_id: orgId,
        question,
      }
    );
    const data = res.data;
    const message =
      data?.response ??
      data?.answer ??
      data?.message ??
      data?.data?.message ??
      data?.data?.answer ??
      "";
    return {
      message,
      clickable_options: data?.clickable_options,
    };
  }

  const endpoint =
    avatar === "auditor"
      ? "/api/compliance-agent/conversation"
      : "/api/chatbot/ask";

  // Different payload based on avatar type (instructor only; developer handled above)
  const payload =
    avatar === "auditor"
      ? {
          user_id: userId,
          org_id: orgId,
          message: question,
        }
      : {
          question,
        };

  if (avatar === "auditor") {
    const response = await api.post<AuditorResponse>(endpoint, payload);
    // Support both nested { data: { message, control_ids } } and flat { message, control_ids }
    const body = response.data as {
      data?: { message?: string; report_url?: string; control_ids?: string[]; count?: number; human_in_loop?: boolean };
      message?: string;
      control_ids?: string[];
      report_url?: string;
      count?: number;
      human_in_loop?: boolean;
    };
    const data = body.data ?? body;
    return {
      message: data.message ?? "",
      report_url: data.report_url,
      control_ids: data.control_ids,
      count: data.count,
      human_in_loop: data.human_in_loop,
    };
  } else {
    const response = await api.post<InstructorResponse>(endpoint, payload);
    return {
      message: response.data.answer,
    };
  }
}
