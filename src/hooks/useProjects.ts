/**
 * Project management hooks using React Query
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getProjects,
  getProjectsPaginated,
  getProject,
  createProject,
  updateProject,
  deleteProject,
} from "../lib/api/projects";
import {
  Project,
  CreateProjectRequest,
  UpdateProjectRequest,
  PaginatedResponse,
} from "../types/api";
import { useAppSelector, useAppDispatch } from "../store/hooks";
import { fetchUserInfo } from "../store/slices/userSlice";
import { useEffect, useRef } from "react";

/**
 * Get list of projects (optionally filtered by company)
 * If companyId is not provided, it will be fetched from Redux store
 */
export const useProjects = (companyId?: string) => {
  const dispatch = useAppDispatch();
  // Get company_id from Redux store if not provided
  // API returns id field in company_memberships[0], which is the company_id
  const userInfo = useAppSelector((state) => state.user.userInfo);
  const isLoadingUserInfo = useAppSelector((state) => state.user.isLoading);
  const userError = useAppSelector((state) => state.user.error);
  const companyMembership = userInfo?.company_memberships?.[0];
  const companyIdFromStore =
    companyMembership?.id || companyMembership?.company_id;
  const finalCompanyId = companyId ?? companyIdFromStore;

  // Track if we've already attempted to fetch userInfo to prevent infinite loops
  const hasAttemptedFetch = useRef(false);

  // Fetch userInfo if not available (only once)
  useEffect(() => {
    if (
      !userInfo &&
      !isLoadingUserInfo &&
      !hasAttemptedFetch.current &&
      !userError
    ) {
      hasAttemptedFetch.current = true;
      dispatch(fetchUserInfo());
    }
    // Reset the flag if userInfo becomes available
    if (userInfo) {
      hasAttemptedFetch.current = false;
    }
  }, [userInfo, isLoadingUserInfo, userError, dispatch]);

  // Debug: Log what we're getting from Redux
  if (import.meta.env.DEV) {
    console.log("[useProjects] Redux userInfo:", userInfo);
    console.log("[useProjects] isLoadingUserInfo:", isLoadingUserInfo);
    console.log("[useProjects] companyIdFromStore:", companyIdFromStore);
    console.log("[useProjects] finalCompanyId:", finalCompanyId);
  }

  const query = useQuery<Project[], Error>({
    queryKey: ["projects", finalCompanyId],
    queryFn: () => {
      // Debug: Log the company_id being passed
      if (import.meta.env.DEV) {
        console.log(
          "[useProjects] Calling getProjects with companyId:",
          finalCompanyId
        );
      }
      return getProjects(finalCompanyId);
    },
    // Enable query when:
    // 1. Not loading userInfo (either loaded or failed)
    // 2. OR if companyId is explicitly provided (don't wait for Redux)
    enabled: !isLoadingUserInfo || !!companyId,
  });

  // Show loading when query is fetching OR when waiting for userInfo (query disabled → no request yet, don't show empty state)
  const isLoading =
    query.isLoading || (isLoadingUserInfo && !companyId);
  const isFetching = query.isFetching;

  return { ...query, isLoading, isFetching };
};

/**
 * Get paginated list of projects with metadata (count, next, previous)
 * @param companyId Optional: filter by company ID
 * @param page Page number (1-indexed)
 * @param pageSize Items per page (default 50)
 */
export const useProjectsPaginated = (
  companyId?: string,
  page: number = 1,
  pageSize: number = 50
) => {
  const dispatch = useAppDispatch();
  const userInfo = useAppSelector((state) => state.user.userInfo);
  const isLoadingUserInfo = useAppSelector((state) => state.user.isLoading);
  const userError = useAppSelector((state) => state.user.error);
  const companyMembership = userInfo?.company_memberships?.[0];
  const companyIdFromStore =
    companyMembership?.id || companyMembership?.company_id;
  const finalCompanyId = companyId ?? companyIdFromStore;

  const hasAttemptedFetch = useRef(false);

  useEffect(() => {
    if (
      !userInfo &&
      !isLoadingUserInfo &&
      !hasAttemptedFetch.current &&
      !userError
    ) {
      hasAttemptedFetch.current = true;
      dispatch(fetchUserInfo());
    }
    if (userInfo) {
      hasAttemptedFetch.current = false;
    }
  }, [userInfo, isLoadingUserInfo, userError, dispatch]);

  const query = useQuery<PaginatedResponse<Project>, Error>({
    queryKey: ["projects-paginated", finalCompanyId, page, pageSize],
    queryFn: () => getProjectsPaginated(finalCompanyId, page, pageSize),
    enabled: !isLoadingUserInfo || !!companyId,
  });

  const isLoading = query.isLoading || (isLoadingUserInfo && !companyId);
  const isFetching = query.isFetching;

  return { ...query, isLoading, isFetching };
};

/**
 * Get single project by ID
 */
export const useProject = (projectId: string | undefined) => {
  return useQuery<Project, Error>({
    queryKey: ["projects", "detail", projectId],
    queryFn: () => getProject(projectId!),
    enabled: !!projectId,
  });
};

/**
 * Create project mutation (Company Admin only)
 */
export const useCreateProject = () => {
  const queryClient = useQueryClient();
  const userInfo = useAppSelector((state) => state.user.userInfo);
  const companyMembership = userInfo?.company_memberships?.[0];
  const companyIdFromStore =
    companyMembership?.id || companyMembership?.company_id;

  return useMutation<Project, Error, CreateProjectRequest>({
    mutationFn: createProject,
    onSuccess: (data) => {
      // Invalidate only this company's list so React Query refetches once (no Redux fetch to avoid duplicate API calls)
      const companyId = data.company || companyIdFromStore;
      queryClient.invalidateQueries({ queryKey: ["projects", companyId] });
    },
  });
};

/**
 * Update project mutation
 */
export const useUpdateProject = (projectId: string) => {
  const queryClient = useQueryClient();
  const userInfo = useAppSelector((state) => state.user.userInfo);
  const companyMembership = userInfo?.company_memberships?.[0];
  const companyIdFromStore =
    companyMembership?.id || companyMembership?.company_id;

  return useMutation<Project, Error, UpdateProjectRequest>({
    mutationFn: (data) => updateProject(projectId, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["projects", "detail", projectId] });
      const companyId = data.company || companyIdFromStore;
      queryClient.invalidateQueries({ queryKey: ["projects", companyId] });
    },
  });
};

/**
 * Delete project mutation (Company Admin only)
 */
export const useDeleteProject = () => {
  const queryClient = useQueryClient();
  const userInfo = useAppSelector((state) => state.user.userInfo);
  const companyMembership = userInfo?.company_memberships?.[0];
  const companyIdFromStore =
    companyMembership?.id || companyMembership?.company_id;

  return useMutation<void, Error, string>({
    mutationFn: deleteProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects", companyIdFromStore] });
    },
  });
};
