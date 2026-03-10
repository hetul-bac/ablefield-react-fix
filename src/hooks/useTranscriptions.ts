/**
 * Transcription hooks using React Query
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getTranscriptionList,
  deleteTranscription,
  generateTranscript,
  mergeTranscript,
  type TranscriptionListResponse,
  type DeleteTranscriptionResponse,
  type DeleteTranscriptionRequest,
} from "../lib/api/transcript";
import { useAppSelector } from "../store/hooks";

/**
 * Get list of transcriptions
 * @param organizationId Organization ID (optional, will use from Redux if not provided)
 * @param userId User ID (optional, will use from Redux if not provided)
 */
export const useTranscriptions = (
  organizationId?: string,
  userId?: string,
  enabled: boolean = true
) => {
  const { userInfo } = useAppSelector((state) => state.user);
  const companyMembership = userInfo?.company_memberships?.[0];
  const defaultOrganizationId = companyMembership?.id || companyMembership?.company_id || "";
  const defaultUserId = userInfo?.id || "";
  
  const finalOrganizationId = organizationId || defaultOrganizationId;
  const finalUserId = userId || defaultUserId;

  return useQuery<TranscriptionListResponse, Error>({
    queryKey: ["transcriptions", finalOrganizationId, finalUserId],
    queryFn: () => getTranscriptionList(finalOrganizationId, finalUserId),
    enabled: enabled && !!finalOrganizationId && !!finalUserId,
  });
};

/**
 * Delete transcription mutation
 */
export const useDeleteTranscription = () => {
  const queryClient = useQueryClient();

  return useMutation<
    DeleteTranscriptionResponse,
    Error,
    { organizationId: string; userId: string; transcriptionId: number }
  >({
    mutationFn: ({ organizationId, userId, transcriptionId }) =>
      deleteTranscription(organizationId, userId, transcriptionId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["transcriptions", variables.organizationId, variables.userId],
      });
    },
  });
};

/**
 * Generate transcript mutation.
 * Passes user_email (microsoft_email from /me API) to the transcribe API.
 */
export const useGenerateTranscript = () => {
  const queryClient = useQueryClient();
  const { userInfo } = useAppSelector((state) => state.user);
  const userEmail = userInfo?.microsoft_email;

  return useMutation<
    any,
    Error,
    { videoFile: File; organizationId: string; userId: string }
  >({
    mutationFn: ({ videoFile, organizationId, userId }) =>
      generateTranscript(videoFile, organizationId, userId, userEmail),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["transcriptions", variables.organizationId, variables.userId],
      });
    },
  });
};

/**
 * Merge transcript mutation.
 * Passes user_email (microsoft_email from /me API) to the transcribe API.
 */
export const useMergeTranscript = () => {
  const queryClient = useQueryClient();
  const { userInfo } = useAppSelector((state) => state.user);
  const userEmail = userInfo?.microsoft_email;

  return useMutation<
    any,
    Error,
    {
      videoS3Key: string;
      sentences: Array<{ start?: number; end?: number; text: string }>;
      organizationId: string;
      userId: string;
    }
  >({
    mutationFn: (params) => mergeTranscript({ ...params, user_email: userEmail }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["transcriptions", variables.organizationId, variables.userId],
      });
    },
  });
};

