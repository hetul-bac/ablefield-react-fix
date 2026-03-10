/**
 * Project Management API endpoints
 */

import { api2 } from "../api";
import {
  Project,
  CreateProjectRequest,
  UpdateProjectRequest,
  PaginatedResponse,
  Role,
} from "../../types/api";

export interface GetProjectsParams {
  company_id?: string;
  page?: number;
  page_size?: number;
}

/**
 * List projects (filtered by user's companies) with pagination support
 * @param companyId Optional: filter by company ID
 * @param page Optional: page number (1-indexed)
 * @param pageSize Optional: items per page (default 25)
 */
export const getProjects = async (
  companyId?: string,
  page?: number,
  pageSize: number = 25
): Promise<Project[]> => {
  const params: Record<string, string | number> = {};
  if (companyId !== undefined && companyId !== null && companyId !== "") {
    params.company_id = companyId;
  }
  if (page !== undefined && page > 0) {
    params.page = page;
  }
  params.page_size = pageSize;

  if (import.meta.env.DEV) {
    console.log("[getProjects] params:", params);
  }

  const response = await api2.get<PaginatedResponse<Project>>(
    "/api/projects/",
    { params }
  );
  return response.data.results;
};

/**
 * List projects with full pagination metadata
 */
export const getProjectsPaginated = async (
  companyId?: string,
  page?: number,
  pageSize: number = 25
): Promise<PaginatedResponse<Project>> => {
  const params: Record<string, string | number> = {};
  if (companyId !== undefined && companyId !== null && companyId !== "") {
    params.company_id = companyId;
  }
  if (page !== undefined && page > 0) {
    params.page = page;
  }
  params.page_size = pageSize;

  const response = await api2.get<PaginatedResponse<Project>>(
    "/api/projects/",
    { params }
  );
  return response.data;
};

/**
 * Get project details
 */
export const getProject = async (projectId: string): Promise<Project> => {
  const response = await api2.get<Project>(`/api/projects/${projectId}/`);
  return response.data;
};

/**
 * Create project (Company Admin only)
 */
export const createProject = async (
  data: CreateProjectRequest
): Promise<Project> => {
  const response = await api2.post<Project>("/api/projects/", data);
  return response.data;
};

/**
 * Update project
 */
export const updateProject = async (
  projectId: string,
  data: UpdateProjectRequest
): Promise<Project> => {
  const response = await api2.patch<Project>(
    `/api/projects/${projectId}/`,
    data
  );
  return response.data;
};

/**
 * Delete project (Company Admin only)
 */
export const deleteProject = async (projectId: string): Promise<void> => {
  await api2.delete(`/api/projects/${projectId}/`);
};

/**
 * Get project roles
 * @param projectId Project ID
 */
export const getProjectRoles = async (projectId: string): Promise<Role[]> => {
  const response = await api2.get<Role[]>(`/api/company-roles/`);
  return response.data;
};
