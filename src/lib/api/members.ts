/**
 * User & Member Management API endpoints
 */

import { api2 } from "../api";
import {
  CompanyMember,
  ProjectMember,
  InviteAdminRequest,
  InviteMemberRequest,
  AssignProjectMemberRequest,
  UpdateProjectMemberRequest,
  UpdateCompanyMemberRequest,
  ResetCompanyMemberPasswordRequest,
  PaginatedResponse,
} from "../../types/api";

// ========== Company Members ==========

/**
 * List company members
 * @param companyId Filter by company ID
 */
export const getCompanyMembers = async (
  companyId?: string
): Promise<CompanyMember[]> => {
  // Always pass company_id if provided (even if empty string, let API handle it)
  const params: Record<string, string> = {};
  if (companyId !== undefined && companyId !== null) {
    params.company_id = companyId;
  }
  const response = await api2.get<
    PaginatedResponse<CompanyMember> | CompanyMember[]
  >("/api/company-members/", {
    params,
  });
  // Handle both direct array and paginated response
  if (Array.isArray(response.data)) {
    return response.data;
  }
  return response.data.results || [];
};

/**
 * Invite company admin (Platform Super Admin only)
 */
export const inviteCompanyAdmin = async (
  data: InviteAdminRequest
): Promise<{ message: string }> => {
  const response = await api2.post<{ message: string }>(
    "/api/company-members/invite-admin/",
    data
  );
  return response.data;
};

/**
 * Invite company member (Company Admin only)
 * @param companyId Company ID
 * @param data Member invitation data
 */
export const inviteCompanyMember = async (
  companyId: string,
  data: InviteMemberRequest
): Promise<{ message: string }> => {
  const response = await api2.post<{ message: string }>(
    `/api/company-members/${companyId}/invite-member/`,
    data
  );
  return response.data;
};

/**
 * Update company member (Company Admin only). Change a member's company role.
 * PATCH /api/company-members/{member_id}/
 * Body: { "role": "<company_role_uuid>" }
 * @param memberId Company member ID
 * @param data { role: company role UUID }
 */
export const updateCompanyMember = async (
  memberId: string,
  data: UpdateCompanyMemberRequest
): Promise<CompanyMember> => {
  const response = await api2.patch<CompanyMember>(
    `/api/company-members/${memberId}/`,
    data
  );
  return response.data;
};

/**
 * Reset a company member's password (Company Admin only).
 * POST /api/company-members/{member_id}/reset-password/
 */
export const resetCompanyMemberPassword = async (
  memberId: string,
  data: ResetCompanyMemberPasswordRequest
): Promise<{ message: string }> => {
  const response = await api2.post<{ message: string }>(
    `/api/company-members/${memberId}/reset-password/`,
    data
  );
  return response.data;
};

/**
 * Remove company member (Company Admin only)
 * @param memberId Company member ID
 */
export const deleteCompanyMember = async (memberId: string): Promise<void> => {
  await api2.delete(`/api/company-members/${memberId}/`);
};

// ========== Project Members ==========

/**
 * List project members
 * @param projectId Filter by project ID
 */
export const getProjectMembers = async (
  projectId?: string
): Promise<ProjectMember[]> => {
  const params = projectId ? { project_id: projectId } : {};
  const response = await api2.get<PaginatedResponse<ProjectMember>>(
    "/api/project-members/",
    {
      params,
    }
  );
  console.log("response project members", response.data);
  return response.data.results;
};

/**
 * Assign user to project (Company Admin only).
 * Role is set at invite time; only user_id is sent.
 * @param projectId Project ID
 * @param data Assignment data (user_id only)
 */
export const assignProjectMember = async (
  projectId: string,
  data: AssignProjectMemberRequest
): Promise<{ message: string; project_member: ProjectMember }> => {
  const response = await api2.post<{
    message: string;
    project_member: ProjectMember;
  }>(`/api/project-members/${projectId}/assign/`, data);
  return response.data;
};

/**
 * Update project member (Company Admin only)
 * @param memberId Project member ID
 * @param data Update data (role_id UUID is required)
 */
export const updateProjectMember = async (
  memberId: string,
  data: UpdateProjectMemberRequest
): Promise<ProjectMember> => {
  const response = await api2.patch<ProjectMember>(
    `/api/project-members/${memberId}/`,
    data
  );
  return response.data;
};

/**
 * Remove project member (Company Admin only)
 * @param memberId Project member ID
 */
export const deleteProjectMember = async (memberId: string): Promise<void> => {
  await api2.delete(`/api/project-members/${memberId}/`);
};
