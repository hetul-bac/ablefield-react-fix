/**
 * SOX/Financial Compliance API endpoints
 */

import api from "../api";

/**
 * Upload SOX evidence file
 * @param file File to upload
 * @param orgId Organization ID
 * @param userId User ID
 */
export interface SoxEvidenceUploadResponse {
  success: boolean;
  evidence_type: string;
  file_type: string;
  filename: string;
  message: string;
  note?: string;
  original_filename: string;
  upload_timestamp: string;
  upload_id?: number; // Upload ID returned by the API
}

export const uploadSoxEvidence = async (
  file: File,
  orgId: string,
  userId: string
): Promise<SoxEvidenceUploadResponse> => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("evidence_type", "audit_logging");
  formData.append("org_id", orgId);
  formData.append("user_id", userId);
  formData.append("compliance_framework", "SOX");

  const response = await api.post<SoxEvidenceUploadResponse>(
    `/api/sox/evidence/upload`,
    formData,
    {
      timeout: 60000, // 60 seconds timeout for file upload
    }
  );
  return response.data;
};

/**
 * Analyze uploaded SOX evidence
 * @param uploadId Upload ID from uploads list response
 * @param orgId Organization ID
 */
export interface AnalyzeSoxEvidenceRequest {
  upload_id: number;
  org_id: string;
}

export interface AnalyzeSoxEvidenceResponse {
  success: boolean;
  message?: string;
  [key: string]: any;
}

export const analyzeSoxEvidence = async (
  uploadId: number,
  orgId: string
): Promise<AnalyzeSoxEvidenceResponse> => {
  const requestBody: AnalyzeSoxEvidenceRequest = {
    upload_id: uploadId,
    org_id: orgId,
  };

  const response = await api.post<AnalyzeSoxEvidenceResponse>(
    `/api/sox/evidence/analyze`,
    requestBody,
    {
      timeout: 0, // No timeout - analysis may take a long time
    }
  );
  return response.data;
};

/**
 * Get list of SOX evidence uploads
 * @param orgId Organization ID
 * @param userId User ID
 */
export interface SoxEvidenceItem {
  id: number;
  evidence_type: string;
  file_type: string;
  filename: string;
  upload_timestamp: string;
  original_filename?: string;
  compliance_status?: string; // COMPLIANT, PARTIAL, NON_COMPLIANT
  analysis_status?: string; // COMPLETED, PENDING, IN_PROGRESS, FAILED
  issues_count?: number;
  document_type?: string;
  org_id?: string;
  user_id?: string;
  /** Shown in Control Mapping column in Evidence Library */
  applicable_control_names?: string[];
  [key: string]: any;
}

export interface SoxEvidenceListResponse {
  success: boolean;
  count: number;
  uploads: SoxEvidenceItem[];
}

export const getSoxEvidenceList = async (
  orgId: string,
  userId: string
): Promise<SoxEvidenceItem[]> => {
  const response = await api.get<SoxEvidenceListResponse>(
    `/api/sox/evidence/view/all`,
    {
      params: {
        org_id: orgId,
        user_id: userId,
        framework: "SOX",
      },
    }
  );

  // Return the uploads array from response
  return response.data.uploads || [];
};

/**
 * Get SOX evidence details by ID
 * @param evidenceId Evidence ID
 * @param orgId Organization ID
 */
export interface SoxAnalysisData {
  applicable_sox_controls?: Array<{
    control_id: string;
    control_name: string;
    relevance?: string;
    requirement?: string;
  }>;
  compliance_status: string;
  confidence_score: number;
  data_quality_assessment: {
    accuracy: number;
    completeness: number;
    notes?: string;
    relevance: number;
  };
  document_specific_analysis?: {
    audit_log_analysis?: {
      denied_attempts: number;
      export_events: number;
      high_risk_users: string[];
      missing_fields: string[];
      success_rate: number;
      total_access_events: number;
      unusual_patterns: string[];
    };
    [key: string]: any;
  };
  document_type_detected?: string;
  evidence_type?: string;
  file_type?: string;
  issues_found?: Array<{
    issue: string;
    severity: string;
    sox_impact?: string;
    affected_control?: string;
    evidence?: string;
    impact?: string;
    location?: string;
  }>;
  next_steps?: string[];
  positive_findings?: string[];
  recommendations?: Array<
    | string
    | {
        action: string;
        dependencies?: string[];
        estimated_effort?: string;
        expected_outcome?: string;
        sox_control_addressed?: string;
        hipaa_control_addressed?: string;
        priority?: string;
      }
  >;
  sox_specific_findings?: {
    access_control_effectiveness?: string;
    audit_trail_quality?: string;
    change_management_compliance?: string;
    segregation_of_duties_concerns?: string[];
  };
  success?: boolean;
  summary: string;
  timestamp?: string;
}

export interface SoxEvidenceDetailsResponse {
  success: boolean;
  upload: {
    analysis_data: SoxAnalysisData;
    analysis_status?: string;
    analyzed_at?: string;
    compliance_status: string;
    document_type: string;
    evidence_type: string;
    file_type: string;
    filename: string;
    id: number;
    issues_count: number;
    org_id: string;
    original_filename?: string;
    s3_location?: {
      bucket: string;
      key: string;
      region: string;
    };
    upload_timestamp: string;
    user_id: string;
  };
}

export const getSoxEvidenceDetails = async (
  evidenceId: number,
  orgId: string
): Promise<SoxEvidenceDetailsResponse> => {
  const response = await api.get<SoxEvidenceDetailsResponse>(
    `/api/sox/evidence/view/${evidenceId}`,
    {
      params: {
        org_id: orgId,
      },
    }
  );
  return response.data;
};

/**
 * Delete SOX evidence by ID
 * @param evidenceId Evidence ID
 * @param orgId Organization ID
 */
export interface DeleteSoxEvidenceResponse {
  success: boolean;
  message?: string;
  [key: string]: any;
}

export const deleteSoxEvidence = async (
  evidenceId: number,
  orgId: string
): Promise<DeleteSoxEvidenceResponse> => {
  const response = await api.delete<DeleteSoxEvidenceResponse>(
    `/api/sox/evidence/delete/${evidenceId}`,
    {
      params: {
        org_id: orgId,
      },
    }
  );
  return response.data;
};

/**
 * Validation Results Summary (same shape as healthcare)
 * Used for finance/PeopleSoft overview dashboard.
 */
export interface ValidationResultsSummaryResponse {
  success: boolean;
  summary: {
    total_results: number;
    pass_count: number;
    pass_rate: number;
    fail_count: number;
    fail_rate: number;
    partial_count: number;
    partial_rate: number;
    fail_level: string;
  };
  fail_level_distribution: {
    CRITICAL: number;
    HIGH: number;
    MEDIUM: number;
    LOW: number;
  };
  breakdown_count: number;
  breakdown_by_control: Array<{
    control_id: string;
    total: number;
    fail_count: number;
    fail_rate: number;
    fail_level: string;
    latest_validation: {
      gaps: string[];
      recommendations: string[];
    };
  }>;
}

/**
 * Get validation results summary for finance overview
 * Uses same HIPAA summary API as healthcare; pass PeopleSoft connector ID.
 * @param connectorId PeopleSoft connector ID
 */
export const getValidationResultsSummary = async (
  connectorId: string
): Promise<ValidationResultsSummaryResponse> => {
  const response = await api.get<ValidationResultsSummaryResponse>(
    `/api/hippa/validation/results/summary?connector_id=${connectorId}`
  );
  return response.data;
};

export interface PeopleSoftValidationRequest {
  control_ids: string[];
  user_id: string;
  user_email?: string;
}

export interface PeopleSoftValidationResponse {
  success?: boolean;
  message?: string;
  job_id?: string;
  run_id?: string;
  [key: string]: unknown;
}

/**
 * Run PeopleSoft validation for selected SOX controls
 * @param connectorId PeopleSoft connector ID
 * @param data control_ids, user_id, and optional user_email (when team connected / email from /me)
 */
export const runPeopleSoftValidation = async (
  connectorId: string,
  data: PeopleSoftValidationRequest
): Promise<PeopleSoftValidationResponse> => {
  const response = await api.post<PeopleSoftValidationResponse>(
    `/api/peoplesoft/${connectorId}/validate-a123`,
    data,
    { timeout: 0 }
  );
  return response.data;
};

export interface DcaaValidationRequest {
  control_ids: string[];
  start_date: string;
  end_date: string;
  user_id: string;
  organization_id: string;
  /** Microsoft email (from /me) – pass when Teams is connected so backend can send notifications */
  user_email?: string;
}

export interface DcaaValidationResponse {
  success?: boolean;
  message?: string;
  job_id?: string;
  run_id?: string;
  [key: string]: unknown;
}

/**
 * Run DCAA validation for workforce (PeopleSoft connector)
 * POST /api/peoplesoft/:connectorId/dcaa/validate
 */
export const runDcaaValidation = async (
  connectorId: string,
  data: DcaaValidationRequest
): Promise<DcaaValidationResponse> => {
  const response = await api.post<DcaaValidationResponse>(
    `/api/peoplesoft/${connectorId}/dcaa/validate`,
    data,
    { timeout: 0 }
  );
  return response.data;
};

/** DCAA validation history list – same shape as HIPAA/SOX for compatibility */
export interface DcaaValidationHistoryResponse {
  success: boolean;
  history: Array<{
    run_id: string;
    run_status: string;
    run_timestamp: string;
    total_controls: number;
    passed_controls: number;
    failed_controls: number;
    overall_pass_rate: number;
    user_id?: string;
    account_id?: string;
    [key: string]: unknown;
  }>;
  total_count: number;
  limit?: number;
  offset?: number;
}

/** Compliance type for validation history (HIPAA, SOX, DCAA) – same API for all */
export type PeopleSoftValidationHistoryComplianceType =
  | "HIPAA"
  | "SOX"
  | "DCAA";

export interface PeopleSoftValidationHistoryResponse {
  success: boolean;
  history: Array<{
    run_id: string;
    run_status: string;
    run_timestamp: string;
    total_controls: number;
    passed_controls: number;
    failed_controls?: number;
    overall_pass_rate: number;
    user_id?: string;
    account_id?: string;
    [key: string]: unknown;
  }>;
  total_count: number;
  limit?: number;
  offset?: number;
}

/**
 * Get validation history for HIPAA, SOX, or DCAA (same API for all).
 * GET /api/peoplesoft/validation/history?organization_id=&user_id=&compliance_type=
 */
export const getPeopleSoftValidationHistory = async (
  organizationId: string,
  userId: string,
  complianceType: PeopleSoftValidationHistoryComplianceType
): Promise<PeopleSoftValidationHistoryResponse> => {
  const params = new URLSearchParams({
    organization_id: organizationId,
    user_id: userId,
    compliance_type: complianceType,
  });
  const response = await api.get<PeopleSoftValidationHistoryResponse>(
    `/api/peoplesoft/validation/history?${params.toString()}`
  );
  return response.data;
};

/** DCAA (and shared) validation run details – run_data.results + run_data.run_metadata */
export interface PeopleSoftValidationRunResult {
  result_id?: number;
  run_id?: string;
  control_id?: string;
  control_name?: string;
  result?: string;
  confidence?: number;
  reasoning?: string;
  evidence_summary?: string;
  gaps?: unknown[];
  recommendations?: unknown[];
  remediation?: unknown[];
  timestamp?: string;
  ticket_details?: {
    summary?: string;
    description?: string;
    issue_type?: string;
    priority?: string;
    project_key?: string;
    labels?: string[];
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export interface PeopleSoftValidationRunMetadata {
  run_id?: string;
  run_status?: string;
  run_timestamp?: string;
  connector_id?: string;
  control_ids?: string[];
  total_controls?: number;
  passed_controls?: number;
  failed_controls?: number;
  partial_controls?: number;
  overall_pass_rate?: number;
  run_duration_seconds?: number;
  created_at?: string;
  evidence_collection_date?: string;
  [key: string]: unknown;
}

export interface PeopleSoftValidationDetailsResponse {
  success: boolean;
  run_data?: {
    results?: PeopleSoftValidationRunResult[];
    run_metadata?: PeopleSoftValidationRunMetadata;
  };
  [key: string]: unknown;
}

/**
 * Get validation run details for HIPAA, SOX, or DCAA (same API pattern).
 * GET /api/peoplesoft/validation/history/:runId?organization_id=&user_id=&compliance_type=
 */
export const getPeopleSoftValidationHistoryDetails = async (
  organizationId: string,
  userId: string,
  runId: string,
  complianceType: PeopleSoftValidationHistoryComplianceType
): Promise<PeopleSoftValidationDetailsResponse> => {
  const params = new URLSearchParams({
    organization_id: organizationId,
    user_id: userId,
    compliance_type: complianceType,
  });
  const response = await api.get<PeopleSoftValidationDetailsResponse>(
    `/api/peoplesoft/validation/history/${runId}?${params.toString()}`
  );
  return response.data;
};

export interface GenerateSoxAuditReportRequest {
  connector_id: string;
  control_ids: string[];
  include_gaps: boolean;
  organization_name: string;
}

/**
 * Generate SOX audit report PDF for finance Policy Advisor
 * POST /api/peoplesoft/:connectorId/a123/sox-audit-report-pdf
 */
export const generateSoxAuditReportPdf = async (
  data: GenerateSoxAuditReportRequest
): Promise<void> => {
  const response = await api.post(
    `/api/peoplesoft/${data.connector_id}/a123/sox-audit-report-pdf`,
    {
      control_ids: data.control_ids,
      include_gaps: data.include_gaps,
      organization_name: data.organization_name,
    },
    { responseType: "blob" }
  );

  const controlId = data.control_ids[0] ?? "SOX";
  let filename = `SOX_Audit_Report_${controlId}_${new Date()
    .toISOString()
    .replace(/[:.]/g, "-")
    .slice(0, -5)}.pdf`;

  const contentDisposition = response.headers["content-disposition"];
  if (contentDisposition) {
    const filenameMatch = contentDisposition.match(/filename="?(.+)"?/i);
    if (filenameMatch?.[1]) {
      filename = filenameMatch[1];
    }
  }

  const blob = new Blob([response.data], { type: "application/pdf" });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

/**
 * Generate DCAA audit report PDF for workforce Policy Advisor
 * POST /api/peoplesoft/:connectorId/dcaa/audit-report-pdf
 * Payload same as healthcare/SOX: connector_id, control_ids, include_gaps, organization_name
 */
export const generateDcaaAuditReportPdf = async (
  data: GenerateSoxAuditReportRequest
): Promise<void> => {
  const response = await api.post(
    `/api/peoplesoft/${data.connector_id}/dcaa/audit-report-pdf`,
    {
      control_ids: data.control_ids,
      include_gaps: data.include_gaps,
      organization_name: data.organization_name,
    },
    { responseType: "blob" }
  );

  const controlId = data.control_ids[0] ?? "DCAA";
  let filename = `DCAA_Audit_Report_${controlId}_${new Date()
    .toISOString()
    .replace(/[:.]/g, "-")
    .slice(0, -5)}.pdf`;

  const contentDisposition = response.headers["content-disposition"];
  if (contentDisposition) {
    const filenameMatch = contentDisposition.match(/filename="?(.+)"?/i);
    if (filenameMatch?.[1]) {
      filename = filenameMatch[1];
    }
  }

  const blob = new Blob([response.data], { type: "application/pdf" });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

/**
 * DCAA schedule list item (same shape as healthcare Schedule for UI compatibility)
 */
export interface DcaaSchedule {
  connector_id: string;
  control_ids: string[];
  created_at: string;
  cron_expression: string;
  description: string;
  failure_count: number;
  is_active: boolean;
  last_run_at: string | null;
  next_run_at: string;
  organization_id: string;
  run_count: number;
  schedule_id: string;
  schedule_name: string;
  updated_at: string;
  user_id: string;
}

export interface DcaaSchedulesListResponse {
  success: boolean;
  count: number;
  schedules: DcaaSchedule[];
}

/**
 * Get DCAA validation schedule list
 * GET /api/peoplesoft/dcaa/validation/schedules?connector_id=&organization_id=
 */
export const getDcaaSchedules = async (
  connectorId: string,
  organizationId: string
): Promise<DcaaSchedulesListResponse> => {
  const response = await api.get<DcaaSchedulesListResponse>(
    `/api/peoplesoft/dcaa/validation/schedules`,
    {
      params: {
        connector_id: connectorId,
        organization_id: organizationId,
      },
    }
  );
  return response.data;
};

/** DCAA date range preset values for create schedule */
export type DcaaDateRangePreset =
  | "current_month"
  | "last_month"
  | "current_quarter"
  | "last_quarter"
  | "last_90_days"
  | "last_180_days"
  | "ytd";

/** Same schedule_preset as healthcare; plus date_range_preset for DCAA */
export type DcaaSchedulePreset =
  | "hourly"
  | "daily"
  | "weekly"
  | "monthly_1st"
  | "monthly_15th"
  | "monthly_last"
  | "quarterly";

export interface CreateDcaaScheduleRequest {
  connector_id: string;
  organization_id: string;
  control_ids: string[];
  schedule_preset: DcaaSchedulePreset;
  time?: string;
  day_of_week?: string;
  user_id: string;
  schedule_name: string;
  description: string;
  date_range_preset: DcaaDateRangePreset;
}

export interface CreateDcaaScheduleResponse {
  success: boolean;
  message?: string;
  schedule_id?: string;
  [key: string]: unknown;
}

/**
 * Create DCAA validation schedule
 * POST /api/peoplesoft/dcaa/validation/schedule
 * Body same as healthcare (schedule_preset, time, day_of_week, etc.) plus date_range_preset
 */
export const createDcaaSchedule = async (
  data: CreateDcaaScheduleRequest
): Promise<CreateDcaaScheduleResponse> => {
  const date_range_preset =
    data.date_range_preset ??
    (data as unknown as Record<string, unknown>)["date_range_preset"];
  if (!date_range_preset || typeof date_range_preset !== "string") {
    throw new Error(
      "date_range_preset is required (e.g. current_month, last_month, ytd)"
    );
  }
  const body: Record<string, unknown> = {
    connector_id: data.connector_id,
    organization_id: data.organization_id,
    control_ids: data.control_ids,
    schedule_preset: data.schedule_preset,
    user_id: data.user_id,
    schedule_name: data.schedule_name,
    description: data.description ?? "",
    date_range_preset,
  };
  if (data.time != null && data.time !== "") body.time = data.time;
  if (data.day_of_week != null && data.day_of_week !== "")
    body.day_of_week = data.day_of_week;
  const response = await api.post<CreateDcaaScheduleResponse>(
    `/api/peoplesoft/dcaa/validation/schedule`,
    body
  );
  return response.data;
};
