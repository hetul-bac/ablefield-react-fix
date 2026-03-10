import { useMutation } from "@tanstack/react-query";
import api from "../lib/api";

// Response type for delete connection API
export interface DeleteConnectionResponse {
  success: boolean;
  message?: string;
}

// Connector type mapping for API paths
type ConnectorApiType =
  | "aws"
  | "jira"
  | "microsoft-graph"
  | "jira-ticket"
  | "github"
  | "peoplesoft"
  | "servicenow";

// Input type for delete mutation
export interface DeleteConnectorInput {
  connectorType: ConnectorApiType;
  connectionId: string;
  userId?: string;
}

/**
 * Get the API path segment for a connector based on connector ID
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
  if (
    connectorId === "peoplesoft-oracle" ||
    connectorId.startsWith("peoplesoft")
  ) {
    return "peoplesoft";
  }
  if (connectorId === "servicenow") {
    return "servicenow";
  }
  // Default to aws for backward compatibility
  return "aws";
}

/**
 * Map connector_type from API to API path segment
 */
function mapConnectorTypeToApiPath(connectorType: string): ConnectorApiType {
  const typeMap: Record<string, ConnectorApiType> = {
    aws: "aws",
    aws_hipaa: "aws",
    jira: "jira",
    jira_cloud: "jira",
    jira_ticket: "jira-ticket",
    "jira-ticket": "jira-ticket",
    microsoft_graph: "microsoft-graph",
    "microsoft-graph": "microsoft-graph",
    azur_hipaa: "microsoft-graph",
    "azure-hipaa": "microsoft-graph",
    github: "github",
    peoplesoft: "peoplesoft",
    peoplesoft_financial: "peoplesoft",
    servicenow: "servicenow",
  };
  return typeMap[connectorType] || "aws";
}

/**
 * API function to delete a connector connection
 */
async function deleteConnector(
  input: DeleteConnectorInput
): Promise<DeleteConnectionResponse> {
  const { connectorType, connectionId, userId } = input;

  // PeopleSoft uses a different endpoint format and requires userId in body
  const apiPath =
    connectorType === "peoplesoft"
      ? `/api/${connectorType}/${connectionId}`
      : `/api/${connectorType}/connection/${connectionId}`;

  // For PeopleSoft, include userId in request body
  const config = connectorType === "peoplesoft" && userId
    ? { data: { user_id: userId } }
    : undefined;

  const { data } = await api.delete<DeleteConnectionResponse>(
    apiPath,
    config
  );

  return data;
}

/**
 * Hook to delete a connector connection
 */
export function useDeleteConnector() {
  return useMutation({
    mutationFn: deleteConnector,
    retry: 0,
  });
}

// Export helper functions for use in components
export { getConnectorApiPath, mapConnectorTypeToApiPath };
