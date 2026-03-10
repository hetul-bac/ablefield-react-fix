/**
 * Healthcare/HIPAA API endpoints
 */

import api from "../api";

export interface HIPAAEvidenceCollectRequest {
  selections: {
    collect_access_mgmt?: boolean;
    collect_backup?: boolean;
    collect_login_mon?: boolean;
    collect_evaluation?: boolean;
    collect_access_ctrl?: boolean;
    collect_audit?: boolean;
    collect_auth?: boolean;
    collect_transmission?: boolean;
  };
}

export interface HIPAAEvidenceCollectResponse {
  success: boolean;
  message?: string;
}

export interface ValidationRunRequest {
  controls: string[];
  user_email?: string;
  user_id?: string;
  organization_id?: string;
}

export interface EvidenceRef {
  data?: string;
  index?: number;
  source: string;
  type: string;
  value?: string;
}

export interface ModelMetadata {
  confidence_threshold?: number;
  evidence_quality?: string;
  model: string;
  provider?: string;
  timestamp?: string;
  version?: string;
  error?: string;
}

export interface ValidationResult {
  confidence: number;
  controlID: string;
  controlText: string;
  evidenceRefs: EvidenceRef[];
  explanation: string;
  gaps: string[];
  model_metadata: ModelMetadata;
  reasoning: string | string[] | Record<string, any>;
  recommendations: string[];
  requires_manual_review: boolean;
  result: "PASS" | "FAIL" | "PARTIAL" | "UNKNOWN";
  timestamp: string;
}

export interface ValidationRunResponse {
  success: boolean;
  message: string;
  status?: string;
  job_id?: string;
  run_id?: string;
  results?: ValidationResult[];
  saved_to_history?: boolean;
  notification_status?: {
    email_configured: boolean;
    email_message: string;
    will_send_email: boolean;
  };
  summary?: {
    duration_seconds?: number;
    failed?: number;
    partial?: number;
    pass_rate?: number;
    passed?: number;
    total?: number;
  };
}

/**
 * Upload manual evidence file
 * @param file File to upload
 * @param orgId Organization ID
 * @param userId User ID
 */
export interface ManualEvidenceUploadResponse {
  success: boolean;
  evidence_type: string;
  file_type: string;
  filename: string;
  message: string;
  note: string;
  original_filename: string;
  upload_timestamp: string;
}

export const uploadManualEvidence = async (
  file: File,
  orgId: string,
  userId: string
): Promise<ManualEvidenceUploadResponse> => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("evidence_type", "manual_upload");
  formData.append("org_id", orgId);
  formData.append("user_id", userId);

  const response = await api.post<ManualEvidenceUploadResponse>(
    `/api/hippa/evidence/upload`,
    formData,
    {
      timeout: 60000, // 60 seconds timeout for file upload
    }
  );
  return response.data;
};

/**
 * Analyze uploaded evidence
 * @param uploadId Upload ID from uploads list response
 * @param orgId Organization ID
 * @param userId User ID
 */
export interface AnalyzeEvidenceRequest {
  evidence_type: string;
  upload_id: number;
  user_id: string;
  org_id: string;
}

export interface AnalyzeEvidenceResponse {
  success: boolean;
  message?: string;
  [key: string]: any;
}

export const analyzeEvidence = async (
  uploadId: number,
  orgId: string,
  userId: string
): Promise<AnalyzeEvidenceResponse> => {
  const requestBody: AnalyzeEvidenceRequest = {
    evidence_type: "manual_upload",
    upload_id: uploadId,
    user_id: userId,
    org_id: orgId,
  };

  const response = await api.post<AnalyzeEvidenceResponse>(
    `/api/hippa/evidence/analyze`,
    requestBody,
    {
      timeout: 0, // No timeout - analysis may take a long time
    }
  );
  return response.data;
};

/**
 * Get list of manual evidence uploads
 * @param orgId Organization ID
 */
export interface ManualEvidenceItem {
  id: number;
  evidence_type: string;
  file_type: string;
  filename: string;
  org_id: string;
  upload_timestamp: string;
  user_id: string;
  compliance_status?: string;
  document_type?: string;
  issues_count?: number;
  /** Shown in Control Mapping column in Evidence Library */
  applicable_control_names?: string[];
  [key: string]: any;
}

export interface ManualEvidenceListResponse {
  success: boolean;
  count: number;
  uploads: ManualEvidenceItem[];
}

export const getManualEvidenceList = async (
  orgId: string
): Promise<ManualEvidenceItem[]> => {
  const response = await api.get<ManualEvidenceListResponse>(
    `/api/hippa/evidence/uploads`,
    {
      params: {
        org_id: orgId,
      },
    }
  );

  // Return the uploads array from response
  return response.data.uploads || [];
};

/**
 * Get manual evidence details by ID
 * @param evidenceId Evidence ID
 * @param orgId Organization ID
 */
export interface AnalysisData {
  applicable_hipaa_controls: Array<{
    control_id: string;
    control_name: string;
    requirement: string;
  }>;
  compliance_status: string;
  confidence_score: number;
  data_quality_assessment: {
    accuracy: number;
    completeness: number;
    notes: string;
    relevance: number;
  };
  document_specific_analysis: {
    phi_log_analysis?: {
      denied_attempts: number;
      encryption_status: string;
      export_events: number;
      high_risk_users: string[];
      missing_fields: string[];
      success_rate: number;
      total_access_events: number;
      unusual_patterns: string[];
    };
    [key: string]: any;
  };
  document_type_detected: string;
  evidence_type: string;
  file_type: string;
  issues_found: Array<{
    affected_control: string;
    evidence: string;
    impact: string;
    issue: string;
    location: string;
    severity: string;
  }>;
  next_steps: string[];
  positive_findings: string[];
  recommendations: Array<{
    action: string;
    dependencies: string[];
    estimated_effort: string;
    expected_outcome: string;
    hipaa_control_addressed: string;
    priority: string;
  }>;
  success: boolean;
  summary: string;
  timestamp: string;
}

export interface ManualEvidenceDetailsResponse {
  success: boolean;
  upload: {
    analysis_data: AnalysisData;
    compliance_status: string;
    document_type: string;
    evidence_type: string;
    file_type: string;
    filename: string;
    id: number;
    issues_count: number;
    org_id: string;
    upload_timestamp: string;
    user_id: string;
  };
}

export const getManualEvidenceDetails = async (
  evidenceId: number,
  orgId: string
): Promise<ManualEvidenceDetailsResponse> => {
  const response = await api.get<ManualEvidenceDetailsResponse>(
    `/api/hippa/evidence/uploads/${evidenceId}`,
    {
      params: {
        org_id: orgId,
      },
    }
  );
  return response.data;
};

/**
 * Delete manual evidence by ID
 * @param evidenceId Evidence ID
 * @param orgId Organization ID
 */
export interface DeleteManualEvidenceResponse {
  success: boolean;
  message?: string;
  [key: string]: any;
}

export const deleteManualEvidence = async (
  evidenceId: number,
  orgId: string
): Promise<DeleteManualEvidenceResponse> => {
  const response = await api.delete<DeleteManualEvidenceResponse>(
    `/api/hippa/evidence/uploads/${evidenceId}`,
    {
      params: {
        org_id: orgId,
      },
    }
  );
  return response.data;
};

/**
 * Collect HIPAA evidence based on selections
 * @param connectionId AWS HIPAA connection ID
 * @param data Evidence collection selections
 */
export const collectHIPAAEvidence = async (
  connectionId: string,
  data: HIPAAEvidenceCollectRequest
): Promise<HIPAAEvidenceCollectResponse> => {
  const response = await api.post<HIPAAEvidenceCollectResponse>(
    `/api/hippa/evidence/collect/${connectionId}`,
    data,
    {
      timeout: 0, // No timeout - this API call may take a long time
    }
  );
  return response.data;
};

/**
 * Run validation for selected HIPAA controls
 * @param connectorId AWS HIPAA connector ID
 * @param data Validation run request with control IDs
 */
export const runValidation = async (
  connectorId: string,
  data: ValidationRunRequest
): Promise<ValidationRunResponse> => {
  const response = await api.post<ValidationRunResponse>(
    `/api/hippa/validation/run/${connectorId}`,
    data,
    {
      timeout: 0, // No timeout - validation may take a long time
    }
  );
  return response.data;
};

export interface ValidationHistoryEntry {
  account_id: string;
  failed_controls: number;
  overall_pass_rate: number;
  passed_controls: number;
  run_id: string;
  run_status: string;
  run_timestamp: string;
  total_controls: number;
  user_id: string;
}

export interface ValidationHistoryResponse {
  history: ValidationHistoryEntry[];
  limit: number;
  offset: number;
  success: boolean;
  total_count: number;
}

/** Compliance type for validation history (HIPAA = healthcare, SOX = finance, DCAA = workforce). */
export type ValidationHistoryComplianceType = "HIPAA" | "SOX" | "DCAA";

/** Validation history uses the hippa endpoint; compliance_type query param: HIPAA, SOX, or DCAA. */
function validationHistoryBasePath(): string {
  return "/api/hippa/validation/history";
}

/**
 * Get validation history
 * @param connectorId Connector ID (e.g. AWS HIPAA for healthcare, PeopleSoft for finance)
 * @param complianceType HIPAA for healthcare, SOX for finance
 */
export const getValidationHistory = async (
  connectorId: string,
  complianceType: ValidationHistoryComplianceType = "HIPAA"
): Promise<ValidationHistoryResponse> => {
  const base = validationHistoryBasePath();
  const response = await api.get<ValidationHistoryResponse>(
    `${base}?connector_id=${encodeURIComponent(
      connectorId
    )}&compliance_type=${complianceType}`
  );
  return response.data;
};

/**
 * Get validation history details by run ID
 * GET /api/hippa/validation/history/:runId?compliance_type=HIPAA|SOX|DCAA
 * @param runId Validation run ID
 * @param complianceType HIPAA for healthcare, SOX for finance, DCAA for workforce
 */
export const getValidationHistoryDetails = async (
  runId: string,
  complianceType: ValidationHistoryComplianceType = "HIPAA"
): Promise<any> => {
  const base = validationHistoryBasePath();
  const response = await api.get(
    `${base}/${runId}?compliance_type=${complianceType}`
  );
  return response.data;
};

/**
 * Delete validation history by run ID
 * @param runId Validation run ID
 * @param complianceType HIPAA for healthcare, SOX for finance
 */
export const deleteValidationHistory = async (
  runId: string,
  complianceType: ValidationHistoryComplianceType = "HIPAA"
): Promise<{ success: boolean; message?: string }> => {
  const base = validationHistoryBasePath();
  const response = await api.delete(
    `${base}/${runId}?compliance_type=${complianceType}`
  );
  return response.data;
};

export interface RiskDashboardResponse {
  dashboard: {
    behaviors: {
      by_severity: Record<string, number>;
      critical: number;
      increasing_trends: number;
      total: number;
    };
    overall_risk: {
      generated_at: string;
      level: string;
      score: number;
    };
    top_issues: {
      behaviors: Array<{
        affected_controls: string[];
        description: string;
        first_detected: string;
        last_detected: string;
        occurrences: number;
        recommendations: string[];
        risk_id: string;
        risk_type: string;
        severity: string;
        trend: string;
        user_actions: Array<{
          action_type: string;
          details: any;
          timestamp: string;
        }>;
      }>;
      violations: Array<{
        control_id: string;
        control_name: string;
        failure_rate: number;
        first_occurrence: string;
        impact_severity: string;
        is_persistent: boolean;
        last_occurrence: string;
        remediation_history: any[];
        root_causes: string[];
        violation_count: number;
        violation_id: string;
      }>;
    };
    violations: {
      by_severity: Record<string, number>;
      critical: number;
      persistent: number;
      total: number;
    };
  };
  database_connected: boolean;
  success: boolean;
}

/**
 * Get risk dashboard data
 * @param connectorId AWS HIPAA connector ID
 */
export const getRiskDashboard = async (
  connectorId: string
): Promise<RiskDashboardResponse> => {
  const response = await api.get<RiskDashboardResponse>(
    `/api/hippa/risk/dashboard?connector_id=${connectorId}`
  );
  return response.data;
};

export interface RiskSummaryResponse {
  database_connected: boolean;
  risk_summary: {
    generated_at: string;
    recurring_violations: {
      by_severity: Record<string, number>;
      persistent_count: number;
      total: number;
    };
    risk_level: string;
    risk_score: number;
    risky_behaviors: {
      by_severity: Record<string, number>;
      increasing_trends: number;
      total: number;
    };
    top_risks: Array<{
      affected_controls: string[];
      description: string;
      first_detected: string;
      last_detected: string;
      occurrences: number;
      recommendations: string[];
      risk_id: string;
      risk_type: string;
      severity: string;
      trend: string;
      user_actions: Array<{
        action_type: string;
        details: any;
        timestamp: string;
      }>;
    }>;
    top_violations: Array<{
      control_id: string;
      control_name: string;
      failure_rate: number;
      first_occurrence: string;
      impact_severity: string;
      is_persistent: boolean;
      last_occurrence: string;
      remediation_history: any[];
      root_causes: string[];
      violation_count: number;
      violation_id: string;
    }>;
  };
  success: boolean;
}

/**
 * Get risk summary data
 * @param connectorId AWS HIPAA connector ID
 */
export const getRiskSummary = async (
  connectorId: string
): Promise<RiskSummaryResponse> => {
  const response = await api.get<RiskSummaryResponse>(
    `/api/hippa/risk/summary?connector_id=${connectorId}`
  );
  return response.data;
};

export interface RecurringViolationsResponse {
  database_connected: boolean;
  success: boolean;
  time_window_days: number;
  total_recurring_violations: number;
  violations: Array<{
    control_id: string;
    control_name: string;
    failure_rate: number;
    first_occurrence: string;
    impact_severity: string;
    is_persistent: boolean;
    last_occurrence: string;
    root_causes: string[];
    violation_count: number;
    violation_id: string;
  }>;
}

/**
 * Get recurring violations
 * @param connectorId AWS HIPAA connector ID
 * @param timeWindowDays Number of days for the time window (default: 90)
 */
export const getRecurringViolations = async (
  connectorId: string,
  timeWindowDays: number = 90
): Promise<RecurringViolationsResponse> => {
  const response = await api.get<RecurringViolationsResponse>(
    `/api/hippa/risk/violations/recurring?time_window_days=${timeWindowDays}&connector_id=${connectorId}`
  );
  return response.data;
};

export interface RiskyBehaviorsResponse {
  behaviors: Array<{
    affected_controls: string[];
    description: string;
    first_detected: string;
    last_detected: string;
    occurrences: number;
    recommendations: string[];
    risk_id: string;
    risk_type: string;
    severity: string;
    trend: string;
  }>;
  database_connected: boolean;
  success: boolean;
  time_window_days: number;
  total_risky_behaviors: number;
}

/**
 * Get risky behaviors
 * @param connectorId AWS HIPAA connector ID
 * @param timeWindowDays Number of days for the time window (default: 90)
 */
export const getRiskyBehaviors = async (
  connectorId: string,
  timeWindowDays: number = 90
): Promise<RiskyBehaviorsResponse> => {
  const response = await api.get<RiskyBehaviorsResponse>(
    `/api/hippa/risk/behaviors?time_window_days=${timeWindowDays}&connector_id=${connectorId}`
  );
  return response.data;
};

export interface GeneratePolicyRequest {
  control_id: string;
  include_gaps: boolean;
  connector_id: string;
  organization_name?: string;
}

/**
 * Generate policy and download PDF (POST with body).
 * Endpoint: .../api/hippa/validation/control/<connector_id>/generate-policy-pdf
 * @param data Policy generation request (connector_id is UUID in the path)
 * @returns Promise that resolves when PDF is downloaded
 */
export const generatePolicy = async (
  data: GeneratePolicyRequest
): Promise<void> => {
  const response = await api.post(
    `/api/hippa/validation/control/${data.connector_id}/generate-policy-pdf`,
    {
      control_ids: [data.control_id],
      include_gaps: data.include_gaps,
      organization_name: data.organization_name ?? "",
    },
    {
      responseType: "blob",
      timeout: 180000, // 3 minutes – policy generation can take time (AI + PDF)
    }
  );

  // Extract filename from Content-Disposition header or generate one
  let filename = `HIPAA_Policy_${data.control_id}_${new Date()
    .toISOString()
    .replace(/[:.]/g, "-")
    .slice(0, -5)}.pdf`;

  const contentDisposition = response.headers["content-disposition"];
  if (contentDisposition) {
    const filenameMatch = contentDisposition.match(/filename="?(.+)"?/i);
    if (filenameMatch && filenameMatch[1]) {
      filename = filenameMatch[1];
    }
  }

  // Create blob and trigger download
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
 * Schedule interfaces and API functions
 */
export interface Schedule {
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

export interface SchedulesListResponse {
  success: boolean;
  count: number;
  schedules: Schedule[];
}

/**
 * Get all schedules for a connector
 * @param connectorId Connector ID
 * @param organizationId Organization ID
 */
export const getSchedules = async (
  connectorId: string,
  organizationId: string
): Promise<SchedulesListResponse> => {
  const response = await api.get<SchedulesListResponse>(
    `/api/hippa/validation/schedules`,
    {
      params: {
        connector_id: connectorId,
        organization_id: organizationId,
      },
    }
  );
  return response.data;
};

/**
 * Create schedule request interface
 */
export interface CreateScheduleRequest {
  connector_id: string;
  organization_id: string;
  control_ids: string[];
  schedule_preset:
    | "daily"
    | "hourly"
    | "weekly"
    | "monthly_1st"
    | "monthly_15th"
    | "monthly_last"
    | "quarterly";
  time?: string; // Optional: time in HH:MM format (24-hour)
  day_of_week?: string; // Optional: for weekly preset (monday, tuesday, etc.)
  user_id: string;
  schedule_name: string;
  description: string;
}

/**
 * Create schedule response interface
 */
export interface CreateScheduleResponse {
  success: boolean;
  message?: string;
  schedule_id?: string;
  [key: string]: any;
}

/**
 * Create a new validation schedule
 * @param data Schedule creation data
 */
export const createSchedule = async (
  data: CreateScheduleRequest
): Promise<CreateScheduleResponse> => {
  const response = await api.post<CreateScheduleResponse>(
    `/api/hippa/validation/schedule`,
    data
  );
  return response.data;
};

/**
 * Delete schedule response interface
 */
export interface DeleteScheduleResponse {
  success: boolean;
  message?: string;
  [key: string]: any;
}

/**
 * Delete a validation schedule
 * @param scheduleId Schedule ID to delete
 */
export const deleteSchedule = async (
  scheduleId: string
): Promise<DeleteScheduleResponse> => {
  const response = await api.delete<DeleteScheduleResponse>(
    `/api/hippa/validation/schedule/${scheduleId}`
  );
  return response.data;
};

/**
 * Stop/pause schedule response interface
 */
export interface StopScheduleResponse {
  success: boolean;
  message?: string;
  [key: string]: any;
}

/**
 * Stop/pause a validation schedule
 * @param scheduleId Schedule ID to stop
 */
export const stopSchedule = async (
  scheduleId: string
): Promise<StopScheduleResponse> => {
  const response = await api.post<StopScheduleResponse>(
    `/api/hippa/validation/schedule/${scheduleId}/stop`
  );
  return response.data;
};

/**
 * Resume schedule response interface
 */
export interface ResumeScheduleResponse {
  success: boolean;
  message?: string;
  [key: string]: any;
}

/**
 * Resume a stopped validation schedule
 * @param scheduleId Schedule ID to resume
 */
export const resumeSchedule = async (
  scheduleId: string
): Promise<ResumeScheduleResponse> => {
  const response = await api.post<ResumeScheduleResponse>(
    `/api/hippa/validation/schedule/${scheduleId}/resume`
  );
  return response.data;
};

/**
 * Schedule run result interface
 */
export interface ScheduleRunResult {
  confidence: number;
  control_id: string;
  control_name: string | null;
  gaps: string[];
  reasoning: string;
  recommendations: string[];
  result: "PASS" | "FAIL" | "PARTIAL" | "UNKNOWN";
}

/**
 * Schedule run interface
 */
export interface ScheduleRun {
  account_id: string;
  connector_id: string;
  failed_controls: number;
  notes: string;
  overall_pass_rate: number;
  partial_controls: number;
  passed_controls: number;
  results: ScheduleRunResult[];
  run_duration_seconds: number;
  run_id: string;
  run_status: string;
  run_timestamp: string;
  total_controls: number;
}

/**
 * Schedule results response interface
 */
export interface ScheduleResultsResponse {
  connector_id: string;
  runs: ScheduleRun[];
  schedule_id: string;
  success: boolean;
  total_runs: number;
  message?: string;
}

/**
 * Get schedule execution results
 * @param scheduleId Schedule ID to get results for
 */
export const getScheduleResults = async (
  scheduleId: string
): Promise<ScheduleResultsResponse> => {
  const response = await api.get<ScheduleResultsResponse>(
    `/api/hippa/validation/schedule/${scheduleId}/results`
  );
  return response.data;
};

/**
 * Validation Results Summary interfaces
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
 * Get validation results summary
 * @param connectorId AWS HIPAA connector ID
 */
export const getValidationResultsSummary = async (
  connectorId: string
): Promise<ValidationResultsSummaryResponse> => {
  const response = await api.get<ValidationResultsSummaryResponse>(
    `/api/hippa/validation/results/summary?connector_id=${connectorId}`
  );
  return response.data;
};
