/**
 * User management hooks using React Query
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getUsers,
  getUserById,
  updateUserStatus,
  deleteUser,
  hardDeleteUser,
  type GetUsersParams,
} from "../lib/api/users";
import { User } from "../types/api";

/**
 * Get list of users (admin panel or company).
 * @param enabled - Whether to enable the query
 * @param params - Optional: is_company_admin (boolean) or { is_company_admin?, is_active? } for admin panel (e.g. is_active: false for disabled users only)
 */
export const useUsers = (
  enabled: boolean = true,
  params?: boolean | GetUsersParams
) => {
  const queryParams =
    typeof params === "boolean"
      ? { is_company_admin: params }
      : params ?? undefined;
  return useQuery<User[], Error>({
    queryKey: ["users", queryParams],
    queryFn: () => getUsers(queryParams),
    enabled,
  });
};

/**
 * Get details for a specific user by ID.
 * Uses GET /api/users/{user_id}/.
 */
export const useUserDetails = (userId: string | null, enabled: boolean = true) => {
  return useQuery<User, Error>({
    queryKey: ["user-detail", userId],
    queryFn: () => {
      if (!userId) {
        throw new Error("userId is required to fetch user details");
      }
      return getUserById(userId);
    },
    enabled: enabled && !!userId,
  });
};

/**
 * Update user status (enable/disable) mutation.
 * Invalidates users list and company members so admin panel and other UIs refresh.
 */
export const useUpdateUserStatus = () => {
  const queryClient = useQueryClient();

  return useMutation<
    { message: string },
    Error,
    { userId: string; isActive: boolean }
  >({
    mutationFn: ({ userId, isActive }) => updateUserStatus(userId, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["company-members"] });
      queryClient.invalidateQueries({ queryKey: ["user-info"] });
    },
  });
};

/**
 * Delete user mutation (Platform Super Admin only)
 * This permanently deletes a user from the system
 */
export const useDeleteUser = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: (userId: string) => deleteUser(userId),
    onSuccess: () => {
      // Invalidate all user-related queries to refresh the list
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["company-members"] });
      // Invalidate user info in case it was affected
      queryClient.invalidateQueries({ queryKey: ["user-info"] });
    },
  });
};

/**
 * Hard delete user mutation (Company Admin only).
 * Calls DELETE /api/users/{id}/hard-delete/ — permanently removes the user.
 */
export const useHardDeleteUser = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: (userId: string) => hardDeleteUser(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["company-members"] });
      queryClient.invalidateQueries({ queryKey: ["user-info"] });
    },
  });
};
