/**
 * Scan Management API endpoints
 */

import { api2 } from "../api";
import { PaginatedResponse } from "../../types/api";

export interface CreateScanRequest {
  target_url: string;
  selected_criteria?: Record<string, boolean>;
  use_ai_remediation?: boolean;
  use_sitemap?: boolean;
  /** Optional: custom sitemap URL when use_sitemap is true. Omit if not provided. */
  sitemap_url?: string;
  /** Optional: max pages to scan from sitemap. Enterprise: 1–200 (optional). Other plans: 10 (sent when use_sitemap). Omit if not applicable. */
  max_pages?: number;
  /** Optional: set to true for PeopleSoft target; omit when not applicable. */
  is_peoplesoft?: boolean;
}

/** PDF scan config returned by Create PDF Scan API */
export interface PdfScanConfig {
  pdf_file_path: string;
  pdf_filename: string;
  use_ai_remediation: boolean;
  send_notification_email: boolean;
}

/**
 * PDF scan configuration as returned in the scan list API
 * (GET /api/projects/{project_id}/scans/?scan_type=pdf)
 */
export interface PdfScanListConfig {
  pdf_file_path: string;
  pdf_filename: string;
  pdf_processed: boolean;
  total_pages: number;
}

/** Response from Create PDF Scan (POST /api/projects/{project_id}/scans/pdf/) */
export interface PdfScanResponse extends Scan {
  scan_config: PdfScanConfig;
}

/** Request params for Create PDF Scan (multipart/form-data) */
export interface CreatePdfScanParams {
  pdf_file: File;
  use_ai_remediation?: boolean;
  send_notification_email?: boolean;
}

export interface Scan {
  id: string;
  project: string;
  project_name?: string;
  target_url: string;
  scan_type: string;
  status: string;
  created_at: string;
  started_at?: string;
  completed_at?: string;
  /** Duration in seconds when available (e.g. from scan list API) */
  duration_seconds?: number | null;
  selected_criteria?: Record<string, boolean>;
  use_ai_remediation?: boolean;
}

export type ScanType = "website" | "pdf" | "manual";

export type ScanStatus =
  | "pending"
  | "running"
  | "completed"
  | "failed"
  | "cancelled";

/**
 * Result summary structure for PDF scan list items
 */
export interface PdfScanResultSummary {
  total: number;
  passed: number;
  failed: number;
  pass_rate: number;
  multi_page: boolean;
}

/**
/**
 * Single item from the PDF scans list API
 */
export interface PdfScanListItem
  extends Omit<
    Scan,
    "started_at" | "completed_at" | "project_name" | "scan_type"
  > {
  project_name: string;
  company_name: string;
  target_url: string;
  scan_type: "pdf";
  status: ScanStatus;
  initiated_by: string;
  initiated_by_name: string;
  initiated_by_email: string;
  scan_config: PdfScanListConfig;
  started_at: string | null;
  completed_at: string | null;
  duration_seconds: number | null;
  error_message: string | null;
  result_summary: PdfScanResultSummary | null;
  results: any[];
  updated_at: string;
}

// FORMAT 1: Full node info (most detailed)
// Used by: alt_text, contrast, keyboard_navigation, resize-text-overlap, resize-text-truncated, etc.
export interface ViolationDetailFull {
  rule: string; // Rule identifier (e.g., "image-alt", "color-contrast")
  impact?: string; // Impact level: "critical", "serious", "moderate", "minor" (optional for some checks)
  target: string[]; // CSS selector(s) targeting the element
  html: string; // HTML snippet of the violating element
  failureSummary: string; // Detailed failure explanation
  violation_id: string; // Unique identifier for this violation
  img_src?: string; // Optional: Image source URL (only for image-related checks)
  ai_fix?: {
    after: string;
    before: string;
    changes: string[];
    explanation: string;
    impact: "serious" | "moderate" | "minor";
    rule: string;
    target: string;
    wcag_compliance: string;
  }; // Pre-generated AI fix if available
}

// FORMAT 2: Simple details (and non-HTML issues with violation_id only)
// Used by: pause_stop_hide, form_labels, and API responses with violation_id but no rule/target
export interface ViolationDetailSimple {
  html?: string; // HTML snippet when available (may be empty for non-HTML issues)
  failureSummary: string; // Detailed failure explanation
  violation_id?: string; // Unique identifier for generating fix (non-HTML issues)
  remediation_suggestion?: string;
}

// FORMAT 3: String summaries only
// Used by: link_purpose, focus_order, headings_and_labels, bypass_blocks
// Represented as: string

// Union type for all violation detail formats
export type ViolationDetail =
  | ViolationDetailFull
  | ViolationDetailSimple
  | string;

// Page-specific details for violations
export interface PageDetail {
  page_url: string;
  page_index: number;
  violations: number;
  details: ViolationDetail[]; // Array of violations (can be format 1, 2, or 3)
}

// Structure of the details object in WCAGRuleResult (NEW AGGREGATED STRUCTURE)
export interface WCAGDetails {
  aggregated: boolean; // Should always be true for new structure
  total_pages: number; // Total pages scanned
  pages_with_violations: number; // Count of pages with violations
  page_details: PageDetail[]; // Array of per-page violation details (empty if no violations)
}

export interface WCAGRuleResult {
  id: string;
  scan: string;
  scan_target_url: string;
  scan_status: string;
  wcag_id: string;
  test_result: string;
  violations: number;
  details: WCAGDetails; // Changed from string[] to complex object
  rating: number;
  remediation_suggestion: string;
  ai_remediation_suggestion: string | null;
  created_at: string;
}

export type ScanResultsResponse = WCAGRuleResult[];

/**
 * Create and start a new accessibility scan
 * @param projectId Project ID
 * @param data Scan creation data
 */
export const createScan = async (
  projectId: string,
  data: CreateScanRequest
): Promise<Scan> => {
  const response = await api2.post<Scan>(
    `/api/projects/${projectId}/scans/`,
    data,
    {
      timeout: 900000, // 15 minutes timeout for scan creation (scans can take significant time)
    }
  );
  return response.data;
};

/**
 * Create and start a PDF accessibility scan
 * @param projectId Project ID
 * @param params PDF file and options (multipart/form-data)
 * @returns Created scan (201)
 */
export const createPdfScan = async (
  projectId: string,
  params: CreatePdfScanParams
): Promise<PdfScanResponse> => {
  const formData = new FormData();
  formData.append("pdf_file", params.pdf_file);
  formData.append(
    "use_ai_remediation",
    String(params.use_ai_remediation ?? false)
  );
  formData.append(
    "send_notification_email",
    String(params.send_notification_email ?? true)
  );

  const response = await api2.post<PdfScanResponse>(
    `/api/projects/${projectId}/scans/pdf/`,
    formData,
    {
      timeout: 300000, // 5 minutes for upload + scan creation
    }
  );
  return response.data;
};

/**
 * Query params for fetching PDF scans list
 * (scan_type is always forced to "pdf" by this helper)
 */
export interface GetPdfScansParams {
  /**
   * Filter by status
   * Valid values: pending, running, completed, failed, cancelled
   */
  status?: ScanStatus;
  /**
   * Order results (prefix with "-" for descending)
   * Valid values: created_at, updated_at, started_at, completed_at,
   *               target_url, scan_type, status
   * Example: "-created_at" (default)
   */
  ordering?: string;
}

/**
 * Get list of PDF scans for a project
 * Wraps GET /api/projects/{project_id}/scans/?scan_type=pdf
 * and supports optional status and ordering filters.
 */
export const getPdfScans = async (
  projectId: string,
  params: GetPdfScansParams = {}
): Promise<PdfScanListItem[]> => {
  const response = await api2.get<PaginatedResponse<PdfScanListItem>>(
    `/api/projects/${projectId}/scans/`,
    {
      params: {
        scan_type: "pdf",
        ...params,
      },
    }
  );

  if (
    response.data &&
    typeof response.data === "object" &&
    "results" in response.data
  ) {
    return response.data.results;
  }

  return Array.isArray(response.data) ? response.data : [];
};

/**
 * Get all scans (across all projects), filtered by scan_type=website
 */
export const getAllScans = async (): Promise<Scan[]> => {
  const response = await api2.get<PaginatedResponse<Scan>>(`/api/scans/`, {
    params: { scan_type: "website" },
  });
  // Handle both paginated and non-paginated responses
  if (
    response.data &&
    typeof response.data === "object" &&
    "results" in response.data
  ) {
    return response.data.results;
  }
  // Fallback for non-paginated response (if API returns array directly)
  return Array.isArray(response.data) ? response.data : [];
};

/**
 * Get all PDF scans (across all projects), filtered by scan_type=pdf.
 * Same pattern as Accessibility tab but for PDF scans.
 */
export const getAllPdfScans = async (): Promise<PdfScanListItem[]> => {
  const response = await api2.get<PaginatedResponse<PdfScanListItem>>(
    `/api/scans/`,
    { params: { scan_type: "pdf" } }
  );
  if (
    response.data &&
    typeof response.data === "object" &&
    "results" in response.data
  ) {
    return response.data.results;
  }
  return Array.isArray(response.data) ? response.data : [];
};

/**
 * Get all manual scans (across all projects), filtered by scan_type=manual.
 * Same pattern as PDF / Accessibility: GET /api/scans/?scan_type=manual.
 */
export const getAllManualScans = async (): Promise<ManualScanResponse[]> => {
  const response = await api2.get<PaginatedResponse<ManualScanResponse>>(
    `/api/scans/`,
    { params: { scan_type: "manual" } }
  );
  if (
    response.data &&
    typeof response.data === "object" &&
    "results" in response.data
  ) {
    return response.data.results;
  }
  return Array.isArray(response.data) ? response.data : [];
};

/**
 * Query params for project scans list
 */
export interface GetScansParams {
  /** Filter by type: website, pdf, manual */
  scan_type?: "website" | "pdf" | "manual";
  status?: ScanStatus;
  ordering?: string;
  /** Limit number of results (e.g. 5 for trend view). 1-100. */
  limit?: number;
}

/**
 * Result summary for website scans (pass_rate, total_violations, passed, failed)
 */
export interface WebsiteScanResultSummary {
  pass_rate?: number;
  total_violations?: number;
  passed?: number;
  failed?: number;
}

/**
 * Full scan detail from GET /api/projects/{project_id}/scans/{scan_id}/
 * Includes result_summary and optionally results (WCAG criteria).
 */
export interface ScanDetail extends Scan {
  result_summary?: WebsiteScanResultSummary | null;
  results?: ScanResultsResponse;
}

/**
 * Get list of scans for a project
 * @param projectId Project ID
 * @param params Optional query params (e.g. scan_type for Accessibility tab)
 */
export const getScans = async (
  projectId: string,
  params?: GetScansParams
): Promise<Scan[]> => {
  const response = await api2.get<PaginatedResponse<Scan>>(
    `/api/projects/${projectId}/scans/`,
    { params }
  );
  // Handle both paginated and non-paginated responses
  if (
    response.data &&
    typeof response.data === "object" &&
    "results" in response.data
  ) {
    return response.data.results;
  }
  // Fallback for non-paginated response (if API returns array directly)
  return Array.isArray(response.data) ? response.data : [];
};

/**
 * Get full scan detail (metadata + result_summary + results).
 * GET /api/projects/{project_id}/scans/{scan_id}/
 */
export const getScan = async (
  projectId: string,
  scanId: string
): Promise<ScanDetail> => {
  const response = await api2.get<ScanDetail>(
    `/api/projects/${projectId}/scans/${scanId}/`
  );
  return response.data;
};

/**
 * Get detailed results for a specific scan
 * @param projectId Project ID
 * @param scanId Scan ID
 */
export const getScanResults = async (
  projectId: string,
  scanId: string
): Promise<ScanResultsResponse> => {
  const response = await api2.get<ScanResultsResponse>(
    `/api/projects/${projectId}/scans/${scanId}/results/`
  );
  // Handle both array and paginated responses
  if (Array.isArray(response.data)) {
    return response.data;
  }
  // If paginated, extract results
  if (
    response.data &&
    typeof response.data === "object" &&
    "results" in response.data
  ) {
    return (response.data as any).results;
  }
  return [];
};

/**
 * Delete a scan
 * @param projectId Project ID
 * @param scanId Scan ID
 */
export const deleteScan = async (
  projectId: string,
  scanId: string
): Promise<void> => {
  await api2.delete(`/api/projects/${projectId}/scans/${scanId}/`);
};

/**
 * Export WCAG compliance report for a completed website scan as CSV.
 * GET /api/projects/{project_id}/scans/{scan_id}/export-report/?format=csv
 * Permission: website_check_view.
 */
export const exportReportCsv = async (
  projectId: string,
  scanId: string
): Promise<Blob> => {
  const response = await api2.get<Blob>(
    `/api/projects/${projectId}/scans/${scanId}/export-report/`,
    { params: { format: "csv" }, responseType: "blob" }
  );
  return response.data;
};

/**
 * Download scan report as CSV for a scan.
 * GET /api/scans/{scan_id}/export-report/
 */
export const exportScanReport = async (scanId: string): Promise<Blob> => {
  const response = await api2.get<Blob>(
    `/api/scans/${scanId}/export-report/`,
    { responseType: "blob" }
  );
  return response.data;
};

/**
 * Export trend data for the last N completed website scans as CSV.
 * GET /api/projects/{project_id}/scans/export-trends/?limit=5
 * Permission: website_check_view.
 */
export const exportTrendsCsv = async (
  projectId: string,
  limit: number = 5
): Promise<Blob> => {
  const response = await api2.get<Blob>(
    `/api/projects/${projectId}/scans/export-trends/`,
    { params: { limit }, responseType: "blob" }
  );
  return response.data;
};

/**
 * Generate Fix Request Interface
 */
export interface GenerateFixRequest {
  scan_id: string;
  wcag_id: string;
  violation_id: string;
}

/**
 * Generate Fix Response Interface
 */
export interface GenerateFixResponse {
  success: boolean;
  fix?: {
    after: string;
    before: string;
    changes: string[];
    /** Remediation checklist (e.g. for guidance-only fixes like focus-trap) */
    checklist?: string[];
    explanation?: string;
    /** Additional remediation guidance when no code diff (guidance_only) */
    guidance?: string;
    /** When true, fix has no before/after code; show explanation, guidance, checklist */
    guidance_only?: boolean;
    impact?: "serious" | "moderate" | "minor";
    input_tokens?: number;
    output_tokens?: number;
    rule?: string;
    success?: boolean;
    target?: string;
    wcag_compliance?: string;
  };
  message?: string;
  error?: string;
}

/**
 * Generate a fix for a website WCAG violation
 * @param data Generate fix request data
 */
export const generateWebsiteFix = async (
  data: GenerateFixRequest
): Promise<GenerateFixResponse> => {
  const response = await api2.post<GenerateFixResponse>(
    `/api/wcag/website/generate-fix`,
    data
  );
  return response.data;
};

/**
 * Create WCAG Website Jira Ticket Request
 */
export interface CreateWCAGWebsiteJiraTicketRequest {
  scan_id: string;
  wcag_id: string;
  violation_id: string;
  account_id?: string;
  connection_id: string;
  ticket_details: {
    project_key: string;
    description: string;
    issue_type: string;
    labels: string[];
    priority: string;
    summary: string;
    due_date?: string;
  };
}

/**
 * Create WCAG Website Jira Ticket Response
 */
export interface CreateWCAGWebsiteJiraTicketResponse {
  success: boolean;
  message?: string;
  ticket_id?: string;
  ticket_key?: string;
  ticket_url?: string;
}

/**
 * Create a Jira ticket for a WCAG website violation
 */
export const createWCAGWebsiteJiraTicket = async (
  data: CreateWCAGWebsiteJiraTicketRequest
): Promise<CreateWCAGWebsiteJiraTicketResponse> => {
  const response = await api2.post<CreateWCAGWebsiteJiraTicketResponse>(
    `/api/wcag/website/jira-ticket/create`,
    data
  );
  return response.data;
};

/**
 * Manual Scan Request Interface
 */
export interface CreateManualScanRequest {
  page_url: string;
  wcag_id: string;
  date_tested: string; // Format: YYYY-MM-DD
  rating: number;
  violations: number;
  tester_name: string;
  tester_title: string;
  tools_used: string;
  browsers_used: string;
  notes: string;
}

/**
 * Manual Scan Response Interface
 */
export interface ManualScanResponse {
  id: string;
  project_id: string;
  page_url: string;
  wcag_id: string;
  wcag_name: string;
  wcag_level: string;
  rating: number;
  violations: number;
  test_result: string;
  tester_name: string;
  tester_title: string;
  tools_used: string;
  browsers_used: string;
  date_tested: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

/**
 * Create a manual scan record
 * @param projectId Project ID
 * @param data Manual scan creation data
 */
export const createManualScan = async (
  projectId: string,
  data: CreateManualScanRequest
): Promise<ManualScanResponse> => {
  const response = await api2.post<ManualScanResponse>(
    `/api/projects/${projectId}/scans/manual/`,
    data
  );
  return response.data;
};

/**
 * Get manual scan records for a project
 * @param projectId Project ID
 */
export const getManualScans = async (
  projectId: string
): Promise<ManualScanResponse[]> => {
  const response = await api2.get<ManualScanResponse[]>(
    `/api/projects/${projectId}/scans/manual/`
  );
  return response.data;
};

/**
 * Get a single manual scan by ID
 * @param projectId Project ID
 * @param scanId Scan ID
 */
export const getManualScan = async (
  projectId: string,
  scanId: string
): Promise<ManualScanResponse> => {
  const response = await api2.get<ManualScanResponse>(
    `/api/projects/${projectId}/scans/manual/${scanId}/`
  );
  return response.data;
};

/**
 * Update Manual Scan Request Interface
 * Only include fields that have been updated
 */
export interface UpdateManualScanRequest {
  rating?: number;
  violations?: number;
  notes?: string;
  page_url?: string;
  date_tested?: string; // Format: YYYY-MM-DD
  tester_name?: string;
  tester_title?: string;
  tools_used?: string;
  browsers_used?: string;
  project_id?: string; // Optional: Change the project for this record
}

/**
 * Update a manual scan record
 * @param projectId Project ID
 * @param scanId Scan ID
 * @param data Manual scan update data (only updated fields)
 */
export const updateManualScan = async (
  projectId: string,
  scanId: string,
  data: UpdateManualScanRequest
): Promise<any> => {
  const response = await api2.patch(
    `/api/projects/${projectId}/scans/manual/${scanId}/`,
    data
  );
  return response.data;
};

/**
 * Delete a manual scan record
 * @param projectId Project ID
 * @param scanId Scan ID
 */
export const deleteManualScan = async (
  projectId: string,
  scanId: string
): Promise<void> => {
  await api2.delete(`/api/projects/${projectId}/scans/manual/${scanId}/`);
};

export interface WCAGCriteriaResponse {
  wcag_id: string;
  name: string;
  level: "A" | "AA" | "AAA";
  also_automated?: boolean;
  description?: string;
  guidance?: string;
  understanding_url?: string;
  quickref_url?: string;
}

export const getManualScanCriteria = async (): Promise<
  WCAGCriteriaResponse[]
> => {
  const response = await api2.get<WCAGCriteriaResponse[]>(
    "/api/wcag/manual-criteria/"
  );
  return response.data;
};

/**
 * Export manual scans as CSV or Excel
 * @param projectId Project ID
 * @param format Export format - "csv" (default) or "xlsx"
 */
export const exportManualScans = async (
  projectId: string,
  format: "csv" | "xlsx" = "csv"
): Promise<Blob> => {
  const response = await api2.get(
    `/api/projects/${projectId}/scans/manual/export/`,
    {
      params: { format },
      responseType: "blob", // Important for file downloads
    }
  );
  return response.data;
};

/**
 * Import JAWS Inspect report (CSV, Excel, or JSON)
 * POST multipart/form-data: file (required), page_url (optional), manual_check_id (optional)
 */
export const importJawsReport = async (
  projectId: string,
  formData: FormData
): Promise<unknown> => {
  const response = await api2.post(
    `/api/projects/${projectId}/scans/jaws-inspect/import/`,
    formData
  );
  return response.data;
};

export interface JawsInspectNormalizedRecord {
  Timestamp?: string;
  URL?: string;
  Role?: string;
  Name?: string;
  Text?: string;
  Element?: string;
  "Issue/Note"?: string;
  Severity?: string;
}

export interface JawsInspectReportResponse {
  id: string;
  project: string;
  manual_check?: string | null;
  page_url?: string | null;
  original_filename?: string | null;
  file_format?: string | null;
  raw_data?: unknown;
  normalized_data?: JawsInspectNormalizedRecord[];
  uploaded_by?: string | null;
  uploaded_by_email?: string | null;
  uploaded_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export const getJawsInspectReports = async (
  projectId: string
): Promise<JawsInspectReportResponse[]> => {
  const response = await api2.get<JawsInspectReportResponse[]>(
    `/api/projects/${projectId}/scans/jaws-inspect/`
  );
  return response.data;
};

/**
 * Link a JAWS Inspect report to a manual check record
 * PATCH: /api/projects/{project_id}/scans/jaws-inspect/{report_id}/link/
 */
export const linkJawsInspectReport = async (
  projectId: string,
  reportId: string,
  manualCheckId: string
): Promise<unknown> => {
  const response = await api2.patch(
    `/api/projects/${projectId}/scans/jaws-inspect/${reportId}/link/`,
    {
      manual_check_id: manualCheckId,
    }
  );
  return response.data;
};

export const deleteJawsInspectReport = async (
  projectId: string,
  reportId: string
): Promise<void> => {
  await api2.delete(
    `/api/projects/${projectId}/scans/jaws-inspect/${reportId}/`
  );
};

export const exportJawsInspectReport = async (
  projectId: string,
  reportId: string,
  format: "csv" | "xlsx" = "csv"
): Promise<Blob> => {
  const response = await api2.get(
    `/api/projects/${projectId}/scans/jaws-inspect/${reportId}/export/${format}/`,
    { responseType: "blob" }
  );
  return response.data;
};
