/**
 * Dashboard API endpoints (platform super admin only where noted)
 */

import api, { api2 } from "../api";

export type MultiCompanyStatus = "green" | "orange" | "red";

export interface MultiCompanyOverviewCompany {
  id: string;
  name: string;
  compliance_score: number;
  total_scans: number;
  status: MultiCompanyStatus;
}

export interface MultiCompanyOverviewResponse {
  companies: MultiCompanyOverviewCompany[];
  total_companies: number;
  avg_compliance: number;
}

/** Compliance overview: active modules, critical issues, avg compliance, and domains (Healthcare, Financial, Workforce). */
export interface ComplianceOverviewDomain {
  name: string;
  subtitle: string;
  compliance_type: string;
  compliance_score: number;
  controls: number;
  open_issues: number;
}

export interface ComplianceOverviewResponse {
  success: boolean;
  organization_id: string;
  organization_name: string;
  timestamp: string;
  overview: {
    active_modules: string[];
    critical_issues: number;
    avg_compliance: number;
  };
  domains: ComplianceOverviewDomain[];
}

/**
 * GET /api/dashboard/compliance-overview
 * Returns compliance overview for the current organization and user.
 * Uses api (VITE_API_BASE_URL).
 */
export async function getComplianceOverview(
  organizationId: string,
  userId: string
): Promise<ComplianceOverviewResponse> {
  const response = await api.get<ComplianceOverviewResponse>(
    "/api/dashboard/compliance-overview",
    { params: { organization_id: organizationId, user_id: userId } }
  );
  return response.data;
}

const STATUS_COLORS: Record<MultiCompanyStatus, string> = {
  green: "#22c55e",
  orange: "#f59e0b",
  red: "#ef4444",
};

/**
 * Compliance overview across all active companies.
 * Permission: platform super admin only.
 */
export const getMultiCompanyOverview =
  async (): Promise<MultiCompanyOverviewResponse> => {
    const response = await api2.get<MultiCompanyOverviewResponse>(
      "/api/dashboard/multi-company-overview/"
    );
    return response.data;
  };

export function statusToColor(status: MultiCompanyStatus): string {
  return STATUS_COLORS[status] ?? "#6b7280";
}
