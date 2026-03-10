import { useMutation } from "@tanstack/react-query";
import api from "../lib/api";
import { useAppSelector } from "../store/hooks";

// Request type for JIRA Cloud connection
export interface JiraCloudCreateConnectionRequest {
  organization_id: string;
  base_url: string;
  email: string;
  api_token: string;
  verify_immediately: boolean;
  created_by: string;
}

// Response type for JIRA Cloud connection
export interface JiraCloudCreateConnectionResponse {
  success: boolean;
  message?: string;
  connection_id?: string;
}

// Input type for the form (excludes hardcoded values)
export interface JiraCloudConnectionInput {
  base_url: string;
  email: string;
  api_token: string;
  connection_name: string;
  verify_immediately: boolean;
}

/**
 * API function to create JIRA Cloud connection
 */
async function createJiraCloudConnection(
  payload: JiraCloudConnectionInput,
  organizationId: string,
  userId: string
): Promise<JiraCloudCreateConnectionResponse> {
  const { data } = await api.post<JiraCloudCreateConnectionResponse>(
    "/api/jira/connection/create",
    {
      ...payload,
      organization_id: organizationId,
      created_by: userId,
    }
  );

  return data;
}

/**
 * Hook for creating JIRA Cloud connection
 */
export function useCreateJiraCloudConnection() {
  const { userInfo } = useAppSelector((state) => state.user);
  const companyMembership = userInfo?.company_memberships?.[0];
  const organizationId = companyMembership?.id || companyMembership?.company_id || "";
  const userId = userInfo?.id || "";

  return useMutation({
    mutationFn: (payload: JiraCloudConnectionInput) =>
      createJiraCloudConnection(payload, organizationId, userId),
  });
}
