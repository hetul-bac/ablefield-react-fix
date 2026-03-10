/**
 * User Management API endpoints
 */

import { PaginatedResponse, User } from "@/types/api";
import { api2 } from "../api";

export interface GetUsersParams {
  is_company_admin?: boolean;
  is_active?: boolean;
}

/**
 * Fetch users list. For admin panel: use no args for all users, or is_active: false for disabled only.
 */
export const getUsers = async (
  paramsOrCompanyAdmin?: GetUsersParams | boolean
): Promise<User[]> => {
  const params: GetUsersParams = {};
  if (typeof paramsOrCompanyAdmin === "boolean") {
    params.is_company_admin = paramsOrCompanyAdmin;
  } else if (paramsOrCompanyAdmin && typeof paramsOrCompanyAdmin === "object") {
    if (paramsOrCompanyAdmin.is_company_admin !== undefined)
      params.is_company_admin = paramsOrCompanyAdmin.is_company_admin;
    if (paramsOrCompanyAdmin.is_active !== undefined)
      params.is_active = paramsOrCompanyAdmin.is_active;
  }
  const response = await api2.get<PaginatedResponse<User>>("/api/users/", {
    params: Object.keys(params).length ? params : undefined,
  });
  return response.data.results;
};

/**
 * Fetch a specific user by ID.
 * Endpoint: GET /api/users/{user_id}/
 */
export const getUserById = async (userId: string): Promise<User> => {
  const response = await api2.get<User>(`/api/users/${userId}/`);
  return response.data;
};

/**
 * Enable or disable a user account (syncs with Cognito)
 * @param userId User ID
 * @param isActive Whether to enable (true) or disable (false) the user
 */

export const updateUserStatus = async (
  userId: string,
  isActive: boolean
): Promise<{ message: string }> => {
  const response = await api2.patch<{ message: string }>(
    `/api/users/${userId}/enable/`,
    {
      is_active: isActive,
    }
  );
  return response.data;
};

/**
 * Update user's Microsoft email
 * @param userId User ID
 * @param microsoftEmail Microsoft email address
 */
export const updateUserMicrosoftEmail = async (
  userId: string,
  microsoftEmail: string
): Promise<{ message: string }> => {
  const response = await api2.patch<{ message: string }>(
    `/api/users/${userId}/`,
    {
      microsoft_email: microsoftEmail,
    }
  );
  return response.data;
};

/**
 * Delete a user (Platform Super Admin only)
 * @param userId User ID
 */
export const deleteUser = async (userId: string): Promise<void> => {
  await api2.delete(`/api/users/${userId}/`);
};

/**
 * Hard delete a user (Company Admin only). Permanently removes the user from the system.
 * Endpoint: DELETE /api/users/{id}/hard-delete/
 * @param userId User ID
 */
export const hardDeleteUser = async (userId: string): Promise<void> => {
  await api2.delete(`/api/users/${userId}/hard-delete/`);
};
