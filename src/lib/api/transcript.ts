import api from "../api";

/**
 * Transcription list request interface
 */
export interface TranscriptionListRequest {
  organization_id: string;
  user_id: string;
}

/**
 * AI Transcript interface
 */
export interface AITranscript {
  model?: string;
  sentences: Array<{
    end: number;
    start: number;
    text: string;
  }>;
  source?: string;
  token_count?: number;
}

/** Status of a transcription record in the list API */
export type TranscriptionStatus = "pending" | "transcribed" | "edited";

/**
 * Transcription item interface.
 * List API returns: id, created_at, status, video_name, video_url.
 * Detail/edit may include: ai_transcript, ai_video_url, original_video_url, etc.
 */
export interface Transcription {
  id: number;
  created_at: string;
  status: TranscriptionStatus;
  video_name?: string;
  video_url?: string;
  /** Present when record includes full transcript (e.g. from detail/edit) */
  ai_transcript?: AITranscript;
  ai_video_url?: string;
  edited_transcript?: boolean;
  org_id?: string;
  original_transcript?: AITranscript | null;
  original_video_url?: string;
  updated_at?: string;
  user_id?: string;
}

/**
 * Transcription list response interface
 */
export interface TranscriptionListResponse {
  organization_id: string;
  success: boolean;
  total: number;
  transcription_records: Transcription[];
  user_id: string;
}

/**
 * Async transcribe response when user_email is passed.
 * Transcription runs in background; user is notified via email when complete.
 */
export interface TranscribeAsyncResponse {
  job_id: string;
  message: string;
  notification_status?: {
    email_configured: boolean;
    email_message: string;
    will_send_email: boolean;
  };
  status: "PROCESSING";
  success: true;
}

/**
 * Response from GET /api/wcag/transcription/:id/edit
 * Used to load transcription details for editing.
 * Mirrors the structure returned after "Generate Transcript" in Transcribe New Video.
 */
export interface TranscriptionEditResponse {
  id?: number;
  ai_transcript?: AITranscript;
  original_transcript?: AITranscript | null;
  video_s3_key?: string;
  captioned_video_key?: string;
  captioned_video_url?: string;
  captioned_video_signed_url?: string;
  video_name?: string;
  transcript_comparison?: { accuracy_percent?: number | null };
  [key: string]: unknown;
}

/**
 * Get transcription details for editing.
 * GET /api/wcag/transcription/:id/edit?organization_id=&user_id=&user_email=
 * user_email should be the microsoft_email from /me API.
 */
export const getTranscriptionEdit = async (
  transcriptionId: number,
  organizationId: string,
  userId: string,
  userEmail?: string
): Promise<TranscriptionEditResponse> => {
  const params: Record<string, string> = {
    organization_id: organizationId,
    user_id: userId,
  };
  if (userEmail != null && userEmail.trim() !== "") {
    params.user_email = userEmail.trim();
  }
  const response = await api.get<TranscriptionEditResponse>(
    `/api/wcag/transcription/${transcriptionId}/edit`,
    { params }
  );
  return response.data;
};

/**
 * Get list of transcribed videos
 * @param organizationId Organization ID
 * @param userId User ID
 */
export const getTranscriptionList = async (
  organizationId: string,
  userId: string
): Promise<TranscriptionListResponse> => {
  const response = await api.get<TranscriptionListResponse>(
    `/api/wcag/transcription/list`,
    {
      params: {
        organization_id: organizationId,
        user_id: userId,
      },
    }
  );
  return response.data;
};

/**
 * Generate AI transcript for a given video file.
 * Uses an extended timeout because transcription can be slow.
 * user_email should be the microsoft_email from /me API.
 */
export const generateTranscript = async (
  videoFile: File,
  organizationId: string,
  userId: string,
  userEmail?: string
) => {
  const formData = new FormData();
  formData.append("file", videoFile);
  formData.append("organization_id", organizationId);
  formData.append("user_id", userId);
  if (userEmail != null && userEmail.trim() !== "") {
    formData.append("user_email", userEmail.trim());
  }

  const { data } = await api.post("api/wcag/transcribe", formData, {
    timeout: 180000, // 3 minutes
  });

  return data;
};

/**
 * Update an existing AI transcript for a previously processed video.
 * Uses the same endpoint with a different payload.
 * user_email should be the microsoft_email from /me API.
 */
export const mergeTranscript = async (params: {
  videoS3Key: string;
  sentences: Array<{ start?: number; end?: number; text: string }>;
  organizationId?: string;
  userId?: string;
  user_email?: string;
}) => {
  const formData = new FormData();
  formData.append("video_s3_key", params.videoS3Key);
  formData.append("transcript", JSON.stringify(params.sentences));
  if (!params.organizationId || !params.userId) {
    throw new Error("organizationId and userId are required");
  }
  formData.append("organization_id", params.organizationId);
  formData.append("user_id", params.userId);
  if (params.user_email != null && params.user_email.trim() !== "") {
    formData.append("user_email", params.user_email.trim());
  }

  const { data } = await api.post("api/wcag/transcribe", formData, {
    timeout: 180000, // 3 minutes
  });

  return data;
};

/**
 * Delete transcription request interface
 */
export interface DeleteTranscriptionRequest {
  organization_id: string;
  user_id: string;
  id: number;
}

/**
 * Delete transcription response interface
 */
export interface DeleteTranscriptionResponse {
  success: boolean;
  message?: string;
}

/**
 * Delete a transcription
 * @param organizationId Organization ID
 * @param userId User ID
 * @param transcriptionId Transcription ID to delete
 */
export const deleteTranscription = async (
  organizationId: string,
  userId: string,
  transcriptionId: number
): Promise<DeleteTranscriptionResponse> => {
  const requestBody: DeleteTranscriptionRequest = {
    organization_id: organizationId,
    user_id: userId,
    id: transcriptionId,
  };

  const response = await api.delete<DeleteTranscriptionResponse>(
    `/api/wcag/transcription/delete`,
    {
      data: requestBody,
    }
  );
  return response.data;
};
