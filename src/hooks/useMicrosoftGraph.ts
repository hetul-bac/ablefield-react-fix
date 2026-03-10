/**
 * Microsoft Graph Connection Hooks
 * TanStack Query hooks for Microsoft Teams connector
 */

import { useMutation } from "@tanstack/react-query";
import api from "../lib/api";
import { useAppSelector } from "../store/hooks";

// Request type for create connection API
export interface MicrosoftGraphCreateConnectionRequest {
  organization_id: string;
  client_id: string;
  client_secret: string;
  tenant_id: string;
  sender_email: string;
  connection_name: string;
  verify_immediately: boolean;
  created_by: string;
  connector_type?: string;
}

// Response type for create connection API
export interface MicrosoftGraphCreateConnectionResponse {
  success: boolean;
  message?: string;
  connection_id?: string;
  connector?: {
    connection_status?: string;
    connector_id?: string;
    connector_name?: string;
    connector_type?: string;
    is_active?: boolean;
    last_connected?: string;
  };
  microsoft_graph_connection?: {
    verification_status?: string;
    verified?: boolean;
    [key: string]: any;
  };
  verification?: {
    success?: boolean;
    message?: string;
    display_name?: string;
    sender_email?: string;
  };
}

// Input type (what the user provides)
export interface MicrosoftGraphConnectionInput {
  client_id: string;
  client_secret: string;
  tenant_id: string;
  sender_email: string;
  connection_name: string;
  verify_immediately: boolean;
  /** e.g. 'microsoft_graph' for Teams, 'azur_hipaa' for Azure */
  connector_type?: string;
}

/**
 * API function to create Microsoft Graph connection
 */
async function createMicrosoftGraphConnection(
  payload: MicrosoftGraphConnectionInput,
  organizationId: string,
  userId: string
): Promise<MicrosoftGraphCreateConnectionResponse> {
  const body: Record<string, unknown> = {
    ...payload,
    organization_id: organizationId,
    created_by: userId,
  };
  if (payload.connector_type) {
    body.connector_type = payload.connector_type;
  }
  const { data } = await api.post<MicrosoftGraphCreateConnectionResponse>(
    "/api/microsoft-graph/connection/create",
    body
  );

  return data;
}

/**
 * Hook to create Microsoft Graph connection
 */
export function useCreateMicrosoftGraphConnection() {
  const { userInfo } = useAppSelector((state) => state.user);
  const companyMembership = userInfo?.company_memberships?.[0];
  const organizationId = companyMembership?.id || companyMembership?.company_id || "";
  const userId = userInfo?.id || "";

  return useMutation({
    mutationFn: (payload: MicrosoftGraphConnectionInput) =>
      createMicrosoftGraphConnection(payload, organizationId, userId),
    retry: 0,
  });
}
