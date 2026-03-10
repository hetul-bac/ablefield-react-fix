import { useMutation, useQuery } from "@tanstack/react-query";
import api from "../lib/api";
import { useAppSelector } from "../store/hooks";

// GitHub Installation type
export interface GitHubInstallation {
  account: string;
  account_type: string;
  id: number;
  repository_selection: string;
}

// Request type for GitHub connection
export interface GitHubCreateConnectionRequest {
  organization_id: string;
  app_id: string;
  private_key: string;
  installation_id: number | null;
  verify_immediately: boolean;
  created_by: string;
}

// Response type for GitHub connection
export interface GitHubCreateConnectionResponse {
  success: boolean;
  message?: string;
  connection_id?: string;
  action_required?: string;
  installations?: GitHubInstallation[];
}

// Input type for the form (excludes hardcoded values)
export interface GitHubConnectionInput {
  app_id: string;
  private_key: File | string;
  installation_id: number | null;
  verify_immediately: boolean;
}

/**
 * API function to fetch connected GitHub apps or create connection
 */
async function createGitHubConnection(
  payload: GitHubConnectionInput,
  organizationId: string,
  userId: string
): Promise<GitHubCreateConnectionResponse> {
  const formData = new FormData();
  
  formData.append("app_id", payload.app_id);
  formData.append("organization_id", organizationId);
  formData.append("created_by", userId);
  formData.append("verify_immediately", payload.verify_immediately.toString());
  
  if (payload.installation_id !== null) {
    formData.append("installation_id", payload.installation_id.toString());
  }
  
  // Append private_key as file if it's a File object, otherwise as string
  if (payload.private_key instanceof File) {
    formData.append("private_key", payload.private_key);
  } else {
    formData.append("private_key", payload.private_key);
  }

  const { data } = await api.post<GitHubCreateConnectionResponse>(
    "/api/github/app/create",
    formData
  );

  return data;
}

/**
 * Hook for creating GitHub connection or fetching connected apps
 */
export function useCreateGitHubConnection() {
  const { userInfo } = useAppSelector((state) => state.user);
  const companyMembership = userInfo?.company_memberships?.[0];
  const organizationId = companyMembership?.id || companyMembership?.company_id || "";
  const userId = userInfo?.id || "";

  return useMutation({
    mutationFn: (payload: GitHubConnectionInput) =>
      createGitHubConnection(payload, organizationId, userId),
  });
}

// ─── Update connection (PATCH) ─────────────────────────────────────────────

export interface GitHubUpdateConnectionInput {
  connection_name?: string;
  app_id?: string;
  installation_id?: string;
  private_key?: File | null;
  is_active?: boolean;
}

export interface GitHubUpdateConnectionResponse {
  success: boolean;
  message?: string;
  connector_id?: string;
  changes?: Record<string, unknown>;
  connector?: Record<string, unknown>;
  github_connection?: Record<string, unknown>;
  verification?: {
    app?: unknown;
    installation?: unknown;
    repositories_count?: number;
    token_expires_at?: string | null;
  };
  error?: string;
  error_code?: string;
  details?: string;
}

/**
 * Update an existing GitHub App connection (e.g. new .pem, app_id, installation_id).
 * Uses PATCH /api/github/connection/:connector_id with multipart/form-data.
 */
async function updateGitHubConnection(
  connectorId: string,
  payload: GitHubUpdateConnectionInput,
  userId: string
): Promise<GitHubUpdateConnectionResponse> {
  const formData = new FormData();
  formData.append("updated_by", userId);

  if (payload.connection_name != null) {
    formData.append("connection_name", payload.connection_name);
  }
  if (payload.app_id != null) {
    formData.append("app_id", payload.app_id);
  }
  if (payload.installation_id != null) {
    formData.append("installation_id", payload.installation_id);
  }
  if (payload.private_key != null && payload.private_key instanceof File) {
    formData.append("private_key", payload.private_key);
  }
  if (payload.is_active !== undefined) {
    formData.append("is_active", String(payload.is_active));
  }

  const { data } = await api.patch<GitHubUpdateConnectionResponse>(
    `/api/github/connection/${connectorId}`,
    formData
  );
  return data;
}

export function useUpdateGitHubConnection() {
  const { userInfo } = useAppSelector((state) => state.user);
  const userId = userInfo?.id || "";

  return useMutation({
    mutationFn: ({
      connectorId,
      payload,
    }: {
      connectorId: string;
      payload: GitHubUpdateConnectionInput;
    }) => updateGitHubConnection(connectorId, payload, userId),
  });
}

