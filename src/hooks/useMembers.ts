/**
 * User & Member management hooks using React Query
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getCompanyMembers,
  getProjectMembers,
  inviteCompanyAdmin,
  inviteCompanyMember,
  updateCompanyMember,
  deleteCompanyMember,
  assignProjectMember,
  updateProjectMember,
  deleteProjectMember,
  resetCompanyMemberPassword,
} from "../lib/api/members";
import {
  CompanyMember,
  ProjectMember,
  InviteAdminRequest,
  InviteMemberRequest,
  AssignProjectMemberRequest,
  UpdateProjectMemberRequest,
  UpdateCompanyMemberRequest,
  ResetCompanyMemberPasswordRequest,
} from "../types/api";
import { useAppSelector, useAppDispatch } from "../store/hooks";
import { fetchUserInfo } from "../store/slices/userSlice";
import { useEffect, useRef } from "react";

// ========== Company Members ==========

/**
 * Get company members
 * If companyId is not provided, it will be fetched from Redux store
 */
export const useCompanyMembers = (companyId?: string) => {
  const dispatch = useAppDispatch();
  // Get company_id from Redux store if not provided
  // API returns id field in company_memberships[0], which is the company_id
  const userInfo = useAppSelector((state) => state.user.userInfo);
  const isLoadingUserInfo = useAppSelector((state) => state.user.isLoading);
  const userError = useAppSelector((state) => state.user.error);
  const companyMembership = userInfo?.company_memberships?.[0];
  const companyIdFromStore = companyMembership?.id || companyMembership?.company_id;
  const finalCompanyId = companyId ?? companyIdFromStore;

  // Track if we've already attempted to fetch userInfo to prevent infinite loops
  const hasAttemptedFetch = useRef(false);

  // Fetch userInfo if not available (only once)
  useEffect(() => {
    if (!userInfo && !isLoadingUserInfo && !hasAttemptedFetch.current && !userError) {
      hasAttemptedFetch.current = true;
      dispatch(fetchUserInfo());
    }
    // Reset the flag if userInfo becomes available
    if (userInfo) {
      hasAttemptedFetch.current = false;
    }
  }, [userInfo, isLoadingUserInfo, userError, dispatch]);

  return useQuery<CompanyMember[], Error>({
    queryKey: ["company-members", finalCompanyId],
    queryFn: () => getCompanyMembers(finalCompanyId),
    // Enable query when:
    // 1. Not loading userInfo (either loaded or failed)
    // 2. OR if companyId is explicitly provided (don't wait for Redux)
    enabled: !isLoadingUserInfo || !!companyId,
  });
};

/**
 * Invite company admin mutation (Platform Super Admin only)
 */
export const useInviteCompanyAdmin = () => {
  const queryClient = useQueryClient();

  return useMutation<{ message: string }, Error, InviteAdminRequest>({
    mutationFn: inviteCompanyAdmin,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["company-members"] });
    },
  });
};

/**
 * Invite company member mutation (Company Admin only)
 * If companyId is not provided, it will be fetched from Redux store
 */
export const useInviteCompanyMember = (companyId?: string) => {
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();
  // Get company_id from Redux store if not provided
  // API returns id field in company_memberships[0], which is the company_id
  const userInfo = useAppSelector((state) => state.user.userInfo);
  const isLoadingUserInfo = useAppSelector((state) => state.user.isLoading);
  const userError = useAppSelector((state) => state.user.error);
  const companyMembership = userInfo?.company_memberships?.[0];
  const companyIdFromStore = companyMembership?.id || companyMembership?.company_id;
  const finalCompanyId = companyId ?? companyIdFromStore;

  // Track if we've already attempted to fetch userInfo to prevent infinite loops
  const hasAttemptedFetch = useRef(false);

  // Fetch userInfo if not available (only once)
  useEffect(() => {
    if (!userInfo && !isLoadingUserInfo && !hasAttemptedFetch.current && !userError) {
      hasAttemptedFetch.current = true;
      dispatch(fetchUserInfo());
    }
    // Reset the flag if userInfo becomes available
    if (userInfo) {
      hasAttemptedFetch.current = false;
    }
  }, [userInfo, isLoadingUserInfo, userError, dispatch]);

  return useMutation<{ message: string }, Error, InviteMemberRequest>({
    mutationFn: (data) => {
      if (!finalCompanyId) {
        throw new Error("Company ID is required to invite members");
      }
      return inviteCompanyMember(finalCompanyId, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["company-members"] });
      if (finalCompanyId) {
        queryClient.invalidateQueries({
          queryKey: ["company-members", finalCompanyId],
        });
      }
    },
  });
};

/**
 * Update company member role mutation (Company Admin only).
 * PATCH /api/company-members/{member_id}/ with body { role: "<company_role_uuid>" }
 */
export const useUpdateCompanyMemberRole = () => {
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();
  const userInfo = useAppSelector((state) => state.user.userInfo);
  const companyMembership = userInfo?.company_memberships?.[0];
  const companyId = companyMembership?.id || companyMembership?.company_id;

  return useMutation<
    CompanyMember,
    Error,
    { memberId: string; role: string }
  >({
    mutationFn: ({ memberId, role }) =>
      updateCompanyMember(memberId, { role }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["company-members"] });
      if (companyId) {
        queryClient.invalidateQueries({
          queryKey: ["company-members", companyId],
        });
      }
      dispatch(fetchUserInfo());
    },
  });
};

/**
 * Reset company member password (Company Admin only).
 * POST /api/company-members/{member_id}/reset-password/
 */
export const useResetCompanyMemberPassword = () => {
  return useMutation<
    { message: string },
    Error,
    { memberId: string; newPassword: string; confirmPassword: string }
  >({
    mutationFn: ({ memberId, newPassword, confirmPassword }) =>
      resetCompanyMemberPassword(memberId, {
        new_password: newPassword,
        confirm_password: confirmPassword,
      } as ResetCompanyMemberPasswordRequest),
  });
};

/**
 * Delete company member mutation (Company Admin only)
 */
export const useDeleteCompanyMember = () => {
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();
  const userInfo = useAppSelector((state) => state.user.userInfo);
  const companyMembership = userInfo?.company_memberships?.[0];
  const companyId = companyMembership?.id || companyMembership?.company_id;

  return useMutation<void, Error, string>({
    mutationFn: deleteCompanyMember,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["company-members"] });
      if (companyId) {
        queryClient.invalidateQueries({
          queryKey: ["company-members", companyId],
        });
      }
      // Also refresh user info in case the current user was affected
      dispatch(fetchUserInfo());
    },
  });
};

// ========== Project Members ==========

/**
 * Get project members
 */
export const useProjectMembers = (projectId?: string) => {
  return useQuery<ProjectMember[], Error>({
    queryKey: ["project-members", projectId],
    queryFn: () => getProjectMembers(projectId),
  });
};

/**
 * Assign user to project mutation (Company Admin only)
 */
export const useAssignProjectMember = (projectId: string) => {
  const queryClient = useQueryClient();

  return useMutation<
    { message: string; project_member: ProjectMember },
    Error,
    AssignProjectMemberRequest
  >({
    mutationFn: (data) => assignProjectMember(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project-members"] });
      queryClient.invalidateQueries({
        queryKey: ["project-members", projectId],
      });
    },
  });
};

/**
 * Update project member mutation (Company Admin only)
 */
export const useUpdateProjectMember = (memberId: string) => {
  const queryClient = useQueryClient();

  return useMutation<ProjectMember, Error, UpdateProjectMemberRequest>({
    mutationFn: (data) => updateProjectMember(memberId, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["project-members"] });
      if (data.project) {
        queryClient.invalidateQueries({
          queryKey: ["project-members", data.project],
        });
      }
    },
  });
};

/**
 * Delete project member mutation (Company Admin only)
 */
export const useDeleteProjectMember = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: deleteProjectMember,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project-members"] });
    },
  });
};

