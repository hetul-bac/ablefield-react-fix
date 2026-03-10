import { useMutation } from "@tanstack/react-query";
import api from "../lib/api";

// Response type for verify connection API
export interface VerifyConnectionResponse {
  success: boolean;
  message?: string;
  connection_status?: string;
}

// Connector type for API path
type ConnectorApiType = "aws" | "jira" | "microsoft-graph" | "jira-ticket" | "github" | "peoplesoft" | "servicenow";

// Input type for verify mutation
export interface VerifyConnectorInput {
  connectorType: ConnectorApiType;
  connectionId: string;
  userId?: string;
}

/**
 * Get the API path segment for a connector
 */
function getConnectorApiPath(connectorId: string): ConnectorApiType {
  if (connectorId === "github" || connectorId.startsWith("github")) {
    return "github";
  }
  if (connectorId === "aws-hipaa" || connectorId.startsWith("aws")) {
    return "aws";
  }
  if (connectorId === "jira-automation" || connectorId === "jira-ticket") {
    return "jira-ticket";
  }
  if (connectorId === "jira-cloud" || connectorId.startsWith("jira")) {
    return "jira";
  }
  if (
    connectorId === "teams" ||
    connectorId === "azure" ||
    connectorId === "azure-hipaa" ||
    connectorId.startsWith("microsoft")
  ) {
    return "microsoft-graph";
  }
  if (connectorId === "peoplesoft-oracle" || connectorId.startsWith("peoplesoft")) {
    return "peoplesoft";
  }
  if (connectorId === "servicenow") {
    return "servicenow";
  }
  // Default to aws
  return "aws";
}

/**
 * API function to verify a connector connection
 */
async function verifyConnector(
  input: VerifyConnectorInput
): Promise<VerifyConnectionResponse> {
  const { connectorType, connectionId, userId } = input;
  
  // PeopleSoft uses a different endpoint format and requires userId in body
  const apiPath =
    connectorType === "peoplesoft"
      ? `/api/${connectorType}/${connectionId}/verify`
      : `/api/${connectorType}/connection/${connectionId}/verify`;
  
  // For PeopleSoft, include userId in request body
  const requestBody = connectorType === "peoplesoft" && userId
    ? { user_id: userId }
    : undefined;

  const { data } = await api.post<VerifyConnectionResponse>(
    apiPath,
    requestBody
  );

  return data;
}

/**
 * Hook to verify a connector connection
 */
export function useVerifyConnector() {
  return useMutation({
    mutationFn: verifyConnector,
    retry: 0,
  });
}

// Export helper function
export { getConnectorApiPath };
