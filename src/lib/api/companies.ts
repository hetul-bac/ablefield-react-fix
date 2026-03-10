/**
 * Company Management API endpoints
 */

import { api2 } from "../api";
import {
  Company,
  CreateCompanyRequest,
  PaginatedResponse,
  Role,
} from "../../types/api";

/**
 * List user's companies
 * Returns companies filtered by user's memberships
 */
export const getCompanies = async (): Promise<Company[]> => {
  const response = await api2.get<PaginatedResponse<Company>>(
    "/api/companies/"
  );
  console.log("response companies", response.data);
  return response.data.results;
};

/**
 * Get company details
 */
export const getCompany = async (companyId: string): Promise<Company> => {
  const response = await api2.get<Company>(`/api/companies/${companyId}/`);
  return response.data;
};

/**
 * Create company (Platform Super Admin only)
 */
export const createCompany = async (
  data: CreateCompanyRequest
): Promise<Company> => {
  const response = await api2.post<Company>("/api/companies/", data);
  return response.data;
};

/**
 * Update company
 */
export const updateCompany = async (
  companyId: string,
  data: Partial<CreateCompanyRequest>
): Promise<Company> => {
  const response = await api2.patch<Company>(
    `/api/companies/${companyId}/`,
    data
  );
  return response.data;
};

/**
 * Get company roles
 * @returns List of company roles
 */
export const getCompanyRoles = async (): Promise<Role[]> => {
  const response = await api2.get<PaginatedResponse<Role> | Role[]>(
    "/api/company-roles/"
  );
  // Handle both paginated response and direct array
  if (Array.isArray(response.data)) {
    return response.data;
  }
  return (response.data as PaginatedResponse<Role>).results;
};

/**
 * PDF accessibility stats aggregated across all projects in a company.
 * Permission: company admin or platform super admin.
 */
export interface PdfAccessibilityDashboardResponse {
  compliant: number;
  issues_found: number;
  total_pdfs: number;
  compliance_rate: number;
  last_scan_at: string | null;
}

export const getPdfAccessibilityDashboard = async (
  companyId: string
): Promise<PdfAccessibilityDashboardResponse> => {
  const response = await api2.get<PdfAccessibilityDashboardResponse>(
    `/api/companies/${companyId}/dashboard/pdf-accessibility/`
  );
  return response.data;
};

/**
 * Website compliance stats aggregated across all projects in a company.
 * Permission: company admin or platform super admin.
 */
export interface WebsiteComplianceDashboardResponse {
  pass_rate: number;
  total_scans: number;
  total_checks: number;
  passed_checks: number;
  failed_checks: number;
  last_scan_at: string | null;
  last_scan_id: string | null;
}

export const getWebsiteComplianceDashboard = async (
  companyId: string
): Promise<WebsiteComplianceDashboardResponse> => {
  const response = await api2.get<WebsiteComplianceDashboardResponse>(
    `/api/companies/${companyId}/dashboard/website-compliance/`
  );
  return response.data;
};

/**
 * Website compliance trends data for the last N scans.
 * Permission: company admin or platform super admin.
 * Returns same structure as getScans() API.
 */
export interface WebsiteScanResultSummary {
  pass_rate?: number;
  total_violations?: number;
  passed?: number;
  failed?: number;
}

export interface WebsiteComplianceTrendScan {
  id: string;
  project: string;
  project_name?: string;
  target_url: string;
  scan_type: string;
  status: string;
  created_at: string;
  started_at?: string;
  completed_at?: string;
  result_summary?: WebsiteScanResultSummary;
}

export const getWebsiteComplianceTrends = async (
  companyId: string,
  limit: number = 5
): Promise<WebsiteComplianceTrendScan[]> => {
  const response = await api2.get<WebsiteComplianceTrendScan[]>(
    `/api/companies/${companyId}/dashboard/website-compliance/trends/`,
    { params: { limit } }
  );
  return response.data;
};

/**
 * GET /api/companies/{company_id}/dashboard/website-compliance/export-trends/
 * CSV export of website compliance trend data for the company.
 */
export const exportWebsiteComplianceTrendsCsv = async (
  companyId: string,
  limit: number = 5
): Promise<Blob> => {
  const response = await api2.get<Blob>(
    `/api/companies/${companyId}/dashboard/website-compliance/export-trends/`,
    { params: { limit: Math.min(100, Math.max(1, limit)) }, responseType: "blob" }
  );
  return response.data;
};

/** PDF scan result_summary from trends API */
export interface PdfScanResultSummary {
  total: number;
  passed: number;
  failed: number;
  pass_rate: number;
  total_violations: number;
  multi_page?: boolean;
}

/** Single WCAG result item in PDF scan results array */
export interface PdfScanResultItem {
  id: string;
  scan: string;
  scan_target_url?: string;
  wcag_id: string;
  test_result: "Pass" | "Fail";
  violations: number;
  details?: { issues?: string[]; description?: string; [key: string]: unknown };
  rating?: number;
  remediation_suggestion?: string | null;
  ai_remediation_suggestion?: string | null;
  created_at?: string;
}

/**
 * PDF accessibility trend scan (last N completed PDF scans).
 * Includes result_summary and results for detail view and graphs.
 */
export interface PdfAccessibilityTrendScan {
  id: string;
  project?: string;
  project_name?: string;
  company_name?: string;
  target_url: string;
  scan_type?: string;
  status: string;
  initiated_by?: string;
  initiated_by_name?: string;
  initiated_by_email?: string;
  scan_config?: {
    total_pages?: number;
    pdf_filename?: string;
    pdf_file_path?: string;
    pdf_processed?: boolean;
    use_ai_remediation?: boolean;
    send_notification_email?: boolean;
  };
  created_at: string;
  updated_at?: string;
  started_at?: string;
  completed_at?: string;
  duration_seconds?: number;
  error_message?: string | null;
  result_summary?: PdfScanResultSummary | null;
  results?: PdfScanResultItem[];
  compliant?: number;
  issues_found?: number;
  total_pdfs?: number;
  compliance_rate?: number;
}

/**
 * GET /api/companies/{company_id}/dashboard/pdf-accessibility/trends/?limit=5
 * Last N completed PDF scans. Company admin: all scans in company; members: scans they initiated in assigned projects.
 */
export const getPdfAccessibilityTrends = async (
  companyId: string,
  limit: number = 5
): Promise<PdfAccessibilityTrendScan[]> => {
  const response = await api2.get<PdfAccessibilityTrendScan[]>(
    `/api/companies/${companyId}/dashboard/pdf-accessibility/trends/`,
    { params: { limit: Math.min(100, Math.max(1, limit)) } }
  );
  return response.data;
};

/**
 * GET /api/companies/{company_id}/dashboard/pdf-accessibility/export-trends/?limit=5
 * CSV export of PDF trend data. Columns: scan_id, target_url, completed_at, compliant, issues_found, total_pdfs, compliance_rate.
 */
export const exportPdfAccessibilityTrendsCsv = async (
  companyId: string,
  limit: number = 5
): Promise<Blob> => {
  const response = await api2.get<Blob>(
    `/api/companies/${companyId}/dashboard/pdf-accessibility/export-trends/`,
    { params: { limit: Math.min(100, Math.max(1, limit)) }, responseType: "blob" }
  );
  return response.data;
};
