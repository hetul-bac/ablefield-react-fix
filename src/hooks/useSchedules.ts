/**
 * Validation schedules hooks using React Query
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getSchedules,
  createSchedule,
  deleteSchedule,
  stopSchedule,
  resumeSchedule,
  getScheduleResults,
  type SchedulesListResponse,
  type CreateScheduleRequest,
  type CreateScheduleResponse,
  type DeleteScheduleResponse,
  type StopScheduleResponse,
  type ResumeScheduleResponse,
  type ScheduleResultsResponse,
} from "../lib/api/healthcare";
import {
  getDcaaSchedules,
  createDcaaSchedule,
  type DcaaSchedulesListResponse,
  type CreateDcaaScheduleRequest,
  type CreateDcaaScheduleResponse,
} from "../lib/api/sox";
import { useAppSelector } from "../store/hooks";

/**
 * Get list of schedules for a connector
 * @param connectorId Connector ID
 * @param organizationId Organization ID (optional, will use from Redux if not provided)
 */
export const useSchedules = (
  connectorId: string | undefined,
  organizationId?: string
) => {
  const { userInfo } = useAppSelector((state) => state.user);
  const companyMembership = userInfo?.company_memberships?.[0];
  const defaultOrganizationId = companyMembership?.id || companyMembership?.company_id || "";
  const finalOrganizationId = organizationId || defaultOrganizationId;

  return useQuery<SchedulesListResponse, Error>({
    queryKey: ["schedules", connectorId, finalOrganizationId],
    queryFn: () => getSchedules(connectorId!, finalOrganizationId),
    enabled: !!connectorId && !!finalOrganizationId,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });
};

/**
 * Get DCAA validation schedule list
 * GET /api/peoplesoft/dcaa/validation/schedules?connector_id=&organization_id=
 */
export const useDcaaSchedules = (
  connectorId: string | undefined,
  organizationId?: string
) => {
  const { userInfo } = useAppSelector((state) => state.user);
  const companyMembership = userInfo?.company_memberships?.[0];
  const defaultOrganizationId =
    companyMembership?.id || companyMembership?.company_id || "";
  const finalOrganizationId = organizationId || defaultOrganizationId;

  return useQuery<DcaaSchedulesListResponse, Error>({
    queryKey: ["schedules", "dcaa", connectorId, finalOrganizationId],
    queryFn: () => getDcaaSchedules(connectorId!, finalOrganizationId),
    enabled: !!connectorId && !!finalOrganizationId,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });
};

/**
 * Create schedule mutation
 */
export const useCreateSchedule = () => {
  const queryClient = useQueryClient();

  return useMutation<CreateScheduleResponse, Error, CreateScheduleRequest>({
    mutationFn: createSchedule,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: [
          "schedules",
          variables.connector_id,
          variables.organization_id,
        ],
      });
    },
  });
};

/**
 * Create DCAA schedule mutation
 * POST /api/peoplesoft/dcaa/validation/schedule with date_range_preset
 */
export const useCreateDcaaSchedule = () => {
  const queryClient = useQueryClient();

  return useMutation<
    CreateDcaaScheduleResponse,
    Error,
    CreateDcaaScheduleRequest
  >({
    mutationFn: createDcaaSchedule,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["schedules", "dcaa", variables.connector_id, variables.organization_id],
      });
    },
  });
};

/**
 * Delete schedule mutation
 */
export const useDeleteSchedule = () => {
  const queryClient = useQueryClient();

  return useMutation<DeleteScheduleResponse, Error, string>({
    mutationFn: deleteSchedule,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["schedules"] });
    },
  });
};

/**
 * Stop schedule mutation
 */
export const useStopSchedule = () => {
  const queryClient = useQueryClient();

  return useMutation<StopScheduleResponse, Error, string>({
    mutationFn: stopSchedule,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["schedules"] });
    },
  });
};

/**
 * Resume schedule mutation
 */
export const useResumeSchedule = () => {
  const queryClient = useQueryClient();

  return useMutation<ResumeScheduleResponse, Error, string>({
    mutationFn: resumeSchedule,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["schedules"] });
    },
  });
};

/**
 * Get schedule results
 * @param scheduleId Schedule ID
 */
export const useScheduleResults = (scheduleId: string | undefined) => {
  return useQuery<ScheduleResultsResponse, Error>({
    queryKey: ["schedule-results", scheduleId],
    queryFn: () => getScheduleResults(scheduleId!),
    enabled: !!scheduleId,
  });
};
