/**
 * DCAA/Workforce API endpoints
 */

import api from "../api";

/**
 * Upload manual evidence file for DCAA
 * @param file File to upload
 * @param orgId Organization ID
 * @param userId User ID
 */
export interface DcaaEvidenceUploadResponse {
  success: boolean;
  evidence_type: string;
  file_type: string;
  filename: string;
  message: string;
  note: string;
  original_filename: string;
  upload_timestamp: string;
}

export const uploadDcaaEvidence = async (
  file: File,
  orgId: string,
  userId: string
): Promise<DcaaEvidenceUploadResponse> => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("evidence_type", "manual_upload");
  formData.append("org_id", orgId);
  formData.append("user_id", userId);

  const response = await api.post<DcaaEvidenceUploadResponse>(
    `/api/dcaa/evidence/upload`,
    formData,
    {
      timeout: 60000, // 60 seconds timeout for file upload
    }
  );
  return response.data;
};

/**
 * Analyze uploaded DCAA evidence (run validation in upload dialog)
 * POST /api/dcaa/evidence/analyze
 * Body: { upload_id, org_id }
 * @param uploadId Upload ID from evidence list
 * @param orgId Organization ID
 */
export interface AnalyzeDcaaEvidenceRequest {
  upload_id: number;
  org_id: string;
}

export interface AnalyzeDcaaEvidenceResponse {
  success: boolean;
  message?: string;
  [key: string]: any;
}

export const analyzeDcaaEvidence = async (
  uploadId: number,
  orgId: string
): Promise<AnalyzeDcaaEvidenceResponse> => {
  const requestBody: AnalyzeDcaaEvidenceRequest = {
    upload_id: uploadId,
    org_id: orgId,
  };

  const response = await api.post<AnalyzeDcaaEvidenceResponse>(
    `/api/dcaa/evidence/analyze`,
    requestBody,
    {
      timeout: 0, // No timeout - analysis may take a long time
    }
  );
  return response.data;
};

/**
 * Get list of DCAA manual evidence uploads (evidence library records)
 * GET /api/dcaa/evidence/view/all?org_id=...&user_id=...
 * @param orgId Organization ID
 * @param userId User ID
 */
export interface DcaaEvidenceItem {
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
  original_filename?: string;
  /** Shown in Control Mapping column in Evidence Library */
  applicable_control_names?: string[];
  [key: string]: any;
}

export interface DcaaEvidenceListResponse {
  success?: boolean;
  count?: number;
  uploads?: DcaaEvidenceItem[];
  [key: string]: any;
}

export const getDcaaEvidenceList = async (
  orgId: string,
  userId: string
): Promise<DcaaEvidenceItem[]> => {
  const response = await api.get<DcaaEvidenceListResponse>(
    `/api/dcaa/evidence/view/all`,
    {
      params: {
        org_id: orgId,
        user_id: userId,
      },
    }
  );

  // Support both { uploads: [...] } and direct array response
  if (Array.isArray(response.data)) {
    return response.data;
  }
  return response.data.uploads || [];
};

/**
 * Get DCAA manual evidence details by ID
 * @param evidenceId Evidence ID
 * @param orgId Organization ID
 */
export interface DcaaAnalysisData {
  applicable_dcaa_controls?: Array<{
    control_id: string;
    control_name: string;
    requirement: string;
    relevance?: string;
  }>;
  compliance_status: string;
  confidence_score: number;
  data_quality_assessment?: {
    accuracy: number;
    completeness: number;
    notes: string;
    relevance: number;
  };
  document_specific_analysis?: {
    labor_charging_analysis?: {
      total_entries: number;
      accuracy_rate: number;
      missing_fields: string[];
      unusual_patterns: string[];
      high_risk_entries: string[];
    };
    [key: string]: any;
  };
  document_type_detected?: string;
  evidence_type: string;
  file_type?: string;
  issues_found?: Array<{
    affected_control: string;
    evidence: string;
    impact: string;
    issue: string;
    location: string;
    severity: string;
  }>;
  next_steps?: string[];
  positive_findings?: string[];
  recommendations?: Array<{
    action: string;
    dependencies?: string[];
    estimated_effort?: string;
    expected_outcome?: string;
    dcaa_control_addressed?: string;
    priority: string;
  }>;
  success: boolean;
  summary: string;
  timestamp?: string;
}

export interface DcaaEvidenceDetailsResponse {
  success: boolean;
  upload: {
    analysis_data: DcaaAnalysisData;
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
    original_filename?: string;
    analyzed_at?: string;
  };
}

/**
 * View DCAA manual evidence report/details by ID
 * GET /api/dcaa/evidence/view/:id?org_id=...
 */
export const getDcaaEvidenceDetails = async (
  evidenceId: number,
  orgId: string
): Promise<DcaaEvidenceDetailsResponse> => {
  const response = await api.get<DcaaEvidenceDetailsResponse>(
    `/api/dcaa/evidence/view/${evidenceId}`,
    {
      params: {
        org_id: orgId,
      },
    }
  );
  return response.data;
};

/**
 * Delete DCAA manual evidence by ID
 * @param evidenceId Evidence ID
 * @param orgId Organization ID
 */
export interface DeleteDcaaEvidenceResponse {
  success: boolean;
  message?: string;
  [key: string]: any;
}

export const deleteDcaaEvidence = async (
  evidenceId: number,
  orgId: string
): Promise<DeleteDcaaEvidenceResponse> => {
  const response = await api.delete<DeleteDcaaEvidenceResponse>(
    `/api/dcaa/evidence/uploads/${evidenceId}`,
    {
      params: {
        org_id: orgId,
      },
    }
  );
  return response.data;
};
