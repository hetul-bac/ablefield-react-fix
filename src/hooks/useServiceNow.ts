import { useMutation } from "@tanstack/react-query";
import api from "../lib/api";
import { useAppSelector } from "../store/hooks";

// Response type for ServiceNow connection create
export interface ServiceNowCreateConnectionResponse {
  success: boolean;
  message?: string;
  connection_id?: string;
}

// Input type for the form (only user-provided fields)
export interface ServiceNowConnectionInput {
  instance_url: string;
  client_id: string;
  client_secret: string;
  verify_immediately: boolean;
}

/**
 * API function to create ServiceNow connection.
 * organization_id, created_by, connection_name, and verify_immediately are set from app/user context.
 */
async function createServiceNowConnection(
  payload: ServiceNowConnectionInput,
  organizationId: string,
  userId: string
): Promise<ServiceNowCreateConnectionResponse> {
  const { data } = await api.post<ServiceNowCreateConnectionResponse>(
    "/api/servicenow/connection/create",
    {
      organization_id: organizationId,
      instance_url: payload.instance_url,
      client_id: payload.client_id,
      client_secret: payload.client_secret,
      created_by: userId,
      connection_name: "servicenow",
      verify_immediately: payload.verify_immediately ?? true,
    }
  );

  return data;
}

/**
 * Hook for creating ServiceNow connection
 */
export function useCreateServiceNowConnection() {
  const { userInfo } = useAppSelector((state) => state.user);
  const companyMembership = userInfo?.company_memberships?.[0];
  const organizationId =
    companyMembership?.id || companyMembership?.company_id || "";
  const userId = userInfo?.id || "";

  return useMutation({
    mutationFn: (payload: ServiceNowConnectionInput) =>
      createServiceNowConnection(payload, organizationId, userId),
  });
}

/** Ticket details for ServiceNow incident (same shape as Jira ticket_details for consistency) */
export interface ServiceNowTicketDetails {
  description: string;
  issue_type: string;
  labels: string[];
  priority: string;
  project_key: string;
  summary: string;
}

/** Request for creating a ServiceNow incident */
export interface CreateServiceNowIncidentRequest {
  connection_id: string;
  ticket_details: ServiceNowTicketDetails;
  framework_name: string;
  scan_type: string;
  violation_id: string;
}

/** Response from create-incident API */
export interface CreateServiceNowIncidentResponse {
  success: boolean;
  message?: string;
  incident_id?: string;
  incident_url?: string;
  incident_number?: string;
  [key: string]: unknown;
}

async function createServiceNowIncident(
  request: CreateServiceNowIncidentRequest
): Promise<CreateServiceNowIncidentResponse> {
  const { data } = await api.post<CreateServiceNowIncidentResponse>(
    "/api/servicenow/create-incident",
    request
  );
  return data;
}

/**
 * Hook for creating a ServiceNow incident from a violation
 */
export function useCreateServiceNowIncident() {
  return useMutation({
    mutationFn: createServiceNowIncident,
    retry: 0,
  });
}
