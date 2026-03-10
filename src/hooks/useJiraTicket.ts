import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useCallback } from "react";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  fetchJiraUsersForConnection,
  clearJiraUsersForConnection,
  setJiraConnectionExpired,
  clearJiraConnectionExpired,
  type JiraUserRedux,
} from "../store/slices/jiraUsersSlice";
import api from "../lib/api";
import {
  getConnectorDataForOrganization,
  extractConnectionIds,
} from "./useConnectorData";
import type { AppDispatch } from "../store/store";

// Request type for JIRA Ticket create connection API
export interface JiraTicketCreateConnectionRequest {
  server_url: string;
  email: string;
  api_token: string;
  created_by: string;
  organization_id: string;
  connection_name: string;
  verify_immediately: boolean;
}

// Response type for JIRA Ticket create connection API
export interface JiraTicketCreateConnectionResponse {
  success: boolean;
  message?: string;
  connection_id?: string;
}

/**
 * API function to create a JIRA Ticket connection
 */
async function createJiraTicketConnection(
  request: JiraTicketCreateConnectionRequest
): Promise<JiraTicketCreateConnectionResponse> {
  const { data } = await api.post<JiraTicketCreateConnectionResponse>(
    "/api/jira-ticket/connection/create",
    request
  );

  return data;
}

/**
 * Hook to create a JIRA Ticket connection
 */
export function useCreateJiraTicketConnection() {
  return useMutation({
    mutationFn: createJiraTicketConnection,
    retry: 0,
  });
}

/**
 * Jira User Interface
 */
export interface JiraUser {
  account_id: string;
  user_name: string;
  emailAddress?: string;
  avatarUrls?: {
    "16x16"?: string;
    "24x24"?: string;
    "32x32"?: string;
    "48x48"?: string;
  };
  [key: string]: any;
}

/**
 * Jira Users Response
 */
export interface JiraUsersResponse {
  success: boolean;
  users?: JiraUser[];
  count?: number;
  message?: string;
  connection_id?: string;
}

/**
 * Response type for JIRA connection validate-token API
 * On failure the API may return: { success: false, error: "Failed to authenticate with JIRA server." }
 */
export interface ValidateJiraTokenResponse {
  connection_id?: string;
  last_verified_at?: string;
  message?: string;
  success?: boolean;
  valid?: boolean;
  expired?: boolean;
  error?: string;
  [key: string]: unknown;
}

/**
 * GET /api/jira-ticket/connection/<connection_id>/validate-token
 * Check if the JIRA connector token is still valid (not expired).
 */
export async function validateJiraToken(
  connectionId: string
): Promise<ValidateJiraTokenResponse> {
  const { data } = await api.get<ValidateJiraTokenResponse>(
    `/api/jira-ticket/connection/${connectionId}/validate-token`
  );
  return data;
}

/**
 * Request/response for update-token API
 */
export interface UpdateJiraTokenRequest {
  api_token: string;
  verify?: boolean;
}

export interface UpdateJiraTokenResponse {
  success?: boolean;
  message?: string;
  connection_id?: string;
  [key: string]: unknown;
}

/**
 * POST /api/jira-ticket/connection/<connection_id>/update-token
 * Update the JIRA connector API token (e.g. when expired).
 */
export async function updateJiraToken(
  connectionId: string,
  payload: UpdateJiraTokenRequest
): Promise<UpdateJiraTokenResponse> {
  const { data } = await api.post<UpdateJiraTokenResponse>(
    `/api/jira-ticket/connection/${connectionId}/update-token`,
    { ...payload, verify: payload.verify ?? true }
  );
  return data;
}

/**
 * Hook to update JIRA connection token
 */
export function useUpdateJiraToken() {
  return useMutation({
    mutationFn: ({
      connectionId,
      api_token,
      verify = true,
    }: {
      connectionId: string;
      api_token: string;
      verify?: boolean;
    }) => updateJiraToken(connectionId, { api_token, verify }),
    retry: 0,
  });
}

/**
 * Fetch org connector data, validate all JIRA Ticket (jira-automation) connection tokens.
 * Call on first mount and after login (like /me) to detect expired JIRA connectors.
 * When a token is invalid/expired (or API returns 401), clears that connection's Jira users cache so UI can refetch or show reconnect.
 */
export async function validateJiraConnectionsForOrg(
  organizationId: string,
  userId?: string,
  dispatch?: AppDispatch
): Promise<void> {
  if (!organizationId) return;
  try {
    const connectorData = await getConnectorDataForOrganization(
      organizationId,
      userId
    );
    const connectionIds = extractConnectionIds(connectorData);
    const jiraConnectionId = connectionIds["jira-automation"];
    if (!jiraConnectionId) return;

    try {
      const result = await validateJiraToken(jiraConnectionId);
      const isInvalid =
        result?.success === false ||
        result?.valid === false ||
        result?.expired === true;
      if (dispatch) {
        if (isInvalid) {
          dispatch(clearJiraUsersForConnection(jiraConnectionId));
          dispatch(setJiraConnectionExpired(jiraConnectionId));
        } else if (result?.valid === true) {
          dispatch(clearJiraConnectionExpired(jiraConnectionId));
        }
      }
    } catch (tokenErr: unknown) {
      // 401 or other error from validate-token => treat as expired, clear cache
      const status = (tokenErr as { response?: { status?: number } })?.response?.status;
      if ((status === 401 || status === 403) && dispatch) {
        dispatch(clearJiraUsersForConnection(jiraConnectionId));
        dispatch(setJiraConnectionExpired(jiraConnectionId));
      }
    }
  } catch (_err) {
    // Non-blocking: do not fail auth or mount if connector fetch fails (e.g. network)
  }
}

/**
 * API function to fetch Jira users (used by Redux thunk; exported for tests)
 */
export async function fetchJiraUsersApi(
  connectionId: string
): Promise<JiraUsersResponse> {
  const { data } = await api.get<JiraUsersResponse>(
    `/api/jira-ticket/users?connection_id=${connectionId}`
  );
  return data;
}

/**
 * Hook to fetch Jira users. Data is stored in Redux keyed by connection_id.
 * Only calls the API when Redux does not already have users for this connection_id.
 * Returns the same shape as before: { data: { users }, isLoading, refetch }.
 */
export function useJiraUsers(connectionId: string | null | undefined) {
  const dispatch = useAppDispatch();
  const cached = useAppSelector((state) =>
    connectionId ? state.jiraUsers.byConnectionId[connectionId] : undefined
  );
  const users = cached?.users ?? [];
  const isLoading = cached?.isLoading ?? false;

  const refetch = useCallback(() => {
    if (connectionId) {
      dispatch(fetchJiraUsersForConnection(connectionId));
    }
  }, [connectionId, dispatch]);

  useEffect(() => {
    if (!connectionId) return;
    const entry = cached;
    // Only auto-fetch when we have no users, not loading, and no previous error.
    // Otherwise failed requests (e.g. 400) would trigger repeated fetches.
    if (
      !entry?.users?.length &&
      !entry?.isLoading &&
      !entry?.error
    ) {
      dispatch(fetchJiraUsersForConnection(connectionId));
    }
  }, [
    connectionId,
    dispatch,
    cached?.users?.length,
    cached?.isLoading,
    cached?.error,
  ]);

  const data: JiraUsersResponse | undefined = connectionId
    ? {
        success: true,
        users: users as JiraUser[],
        count: users.length,
        connection_id: connectionId,
      }
    : undefined;

  return {
    data,
    isLoading,
    refetch,
  };
}

/**
 * Jira Ticket Details Interface
 */
export interface JiraTicketDetailsRequest {
  project_key: string;
  description: string;
  issue_type: string;
  labels: string[];
  priority: string;
  summary: string;
  due_date?: string;
}

/**
 * Create Jira Ticket Request
 */
export interface CreateJiraTicketRequest {
  account_id?: string;
  connection_id: string;
  ticket_details: JiraTicketDetailsRequest;
  violation_id?: number | string;
  scan_type?: string;
}

/**
 * Jira API response nested in create-ticket response
 */
export interface JiraTicketResponsePayload {
  id?: string;
  ticket_id?: string;
  ticket_key?: string;
  ticket_url?: string;
}

/**
 * Create Jira Ticket Response
 */
export interface CreateJiraTicketResponse {
  success: boolean;
  message?: string;
  ticket_id?: string;
  ticket_key?: string;
  ticket_url?: string;
  jira_response?: JiraTicketResponsePayload;
}

/**
 * API function to create a Jira ticket
 */
async function createJiraTicket(
  request: CreateJiraTicketRequest
): Promise<CreateJiraTicketResponse> {
  const { data } = await api.post<CreateJiraTicketResponse>(
    "/api/jira-ticket/create-ticket",
    request
  );

  return data;
}

/**
 * Hook to create a Jira ticket
 */
export function useCreateJiraTicket() {
  return useMutation({
    mutationFn: createJiraTicket,
    retry: 0,
  });
}
