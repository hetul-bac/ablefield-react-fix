import { useQuery } from "@tanstack/react-query";
import api from "../lib/api";
import { useAppSelector } from "../store/hooks";

// Response type for connector data from API
export interface ConnectorConnection {
  // Different possible field names for connection ID
  connector_id?: string;
  connection_id?: string;
  connectionId?: string;
  id?: string;
  _id?: string;
  // Different possible field names for connector type
  connector_type?: string;
  connectorType?: string;
  type?: string;
  connector?: string;
  // Other fields
  organization_id?: string;
  status?: string;
  connection_status?: string;
  created_at?: string;
  updated_at?: string;
  // Details object from API
  details?: {
    api_token?: boolean;
    email?: string;
    failed_syncs?: number;
    last_verified_at?: string;
    server_url?: string;
    successful_syncs?: number;
    total_syncs?: number;
    verified?: boolean;
    [key: string]: any;
  };
  /** User who created this connection (org connectors); compliance APIs may need created_by_user.user_id */
  created_by_user?: {
    user_id?: string;
    email?: string;
    full_name?: string;
    is_platform_super_admin?: boolean;
  };
  // Allow any other fields
  [key: string]: any;
}

export interface ConnectorDataResponse {
  success?: boolean;
  data?: ConnectorConnection[];
  connections?: ConnectorConnection[];
  connectors?: ConnectorConnection[];
  /** Organization-level connectors (shared across the org, set up by admins) */
  org_connectors?: ConnectorConnection[];
  /** User-level connectors (personal to the current user) */
  user_connectors?: ConnectorConnection[];
  message?: string;
  organization_id?: string;
  organization_name?: string;
  total_connectors?: number;
  total_org_connectors?: number;
  total_user_connectors?: number;
  user?: { user_id?: string; email?: string; full_name?: string; is_company_admin?: boolean };
  // Allow direct array response
  [key: string]: any;
}

/**
 * API function to fetch connector data for an organization.
 * Exported for use by JIRA token validation and other flows that need connector list without the hook.
 */
export async function getConnectorDataForOrganization(
  organizationId: string,
  userId?: string
): Promise<ConnectorDataResponse> {
  const params = userId ? { user_id: userId } : {};
  const { data } = await api.get<ConnectorDataResponse>(
    `/api/connector/organization/${organizationId}`,
    { params }
  );

  return data;
}

/**
 * Hook to fetch connector data for an organization
 */
export function useConnectorData(organizationId?: string) {
  const { userInfo } = useAppSelector((state) => state.user);
  const companyMembership = userInfo?.company_memberships?.[0];
  const defaultOrganizationId =
    companyMembership?.id || companyMembership?.company_id || "";
  const finalOrganizationId = organizationId || defaultOrganizationId;
  const userId = userInfo?.id;

  return useQuery({
    queryKey: ["connectorData", finalOrganizationId, userId],
    queryFn: () => getConnectorDataForOrganization(finalOrganizationId, userId),
    enabled: !!finalOrganizationId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1,
  });
}

/**
 * Helper to map connector type from API to local connector ID
 */
export function mapConnectorTypeToId(connectorType: string): string {
  if (!connectorType) return "";

  const normalizedType = connectorType.toLowerCase().trim();

  const typeMap: Record<string, string> = {
    // AWS variations
    aws: "aws-hipaa",
    "aws-hipaa": "aws-hipaa",
    aws_hipaa: "aws-hipaa",
    // JIRA Cloud variations
    jira: "jira-cloud",
    "jira-cloud": "jira-cloud",
    jira_cloud: "jira-cloud",
    // JIRA Ticket (Automation) variations
    jira_ticket: "jira-automation",
    "jira-ticket": "jira-automation",
    "jira-automation": "jira-automation",
    // Microsoft variations
    "microsoft-graph": "teams",
    microsoft_graph: "teams",
    microsoftgraph: "teams",
    teams: "teams",
    "microsoft-teams": "teams",
    azur_hipaa: "azure",
    "azure-hipaa": "azure",
    azure: "azure",
    // GitHub variations
    github: "github",
    "github-sox": "github",
    github_sox: "github",
    // PeopleSoft variations (Financial / SOX)
    peoplesoft: "peoplesoft-oracle",
    "peoplesoft-oracle": "peoplesoft-oracle",
    peoplesoft_oracle: "peoplesoft-oracle",
    peoplesoft_financial: "peoplesoft-oracle",
    "peoplesoft-financial": "peoplesoft-oracle",
    // PeopleSoft Production (DCAA) – workforce
    peoplesoft_dcaa: "peoplesoft-dcaa",
    "peoplesoft-dcaa": "peoplesoft-dcaa",
    "peoplesoft-production-dcaa": "peoplesoft-dcaa",
    peoplesoft_production_dcaa: "peoplesoft-dcaa",
    // AI Learning / AI Remediation variations
    "ai-learning": "ai-remediation",
    ai_learning: "ai-remediation",
    "ai-remediation": "ai-remediation",
    ai_remediation: "ai-remediation",
    // ServiceNow, UiPath, Azure (addon codes / API types)
    service_now: "servicenow",
    servicenow: "servicenow",
    uipath: "uipath",
    azure: "azure",
    ms_teams: "teams",
  };

  return typeMap[normalizedType] || connectorType;
}

/**
 * Helper to get connection ID from a connection object
 */
function getConnectionId(conn: ConnectorConnection): string | undefined {
  return (
    conn.connector_id ||
    conn.connection_id ||
    conn.connectionId ||
    conn.id ||
    conn._id
  );
}

/**
 * Helper to get connector type from a connection object
 */
function getConnectorType(conn: ConnectorConnection): string | undefined {
  return (
    conn.connector_type || conn.connectorType || conn.type || conn.connector
  );
}

/**
 * Helper to get connections array from response (merged org + user for backward compatibility)
 */
function getConnectionsArray(
  response: ConnectorDataResponse
): ConnectorConnection[] {
  if (Array.isArray(response)) {
    return response;
  }
  const org = response.org_connectors && Array.isArray(response.org_connectors) ? response.org_connectors : [];
  const user = response.user_connectors && Array.isArray(response.user_connectors) ? response.user_connectors : [];
  if (org.length > 0 || user.length > 0) {
    return [...org, ...user];
  }
  if (response.data && Array.isArray(response.data)) {
    return response.data;
  }
  if (response.connections && Array.isArray(response.connections)) {
    return response.connections;
  }
  if (response.connectors && Array.isArray(response.connectors)) {
    return response.connectors;
  }
  return [];
}

/**
 * Get organization-level connectors only (shared across the org)
 */
export function getOrgConnections(response: ConnectorDataResponse): ConnectorConnection[] {
  if (response?.org_connectors && Array.isArray(response.org_connectors)) {
    return response.org_connectors;
  }
  return [];
}

/**
 * Get user-level connectors only (personal to the current user)
 */
export function getUserConnections(response: ConnectorDataResponse): ConnectorConnection[] {
  if (response?.user_connectors && Array.isArray(response.user_connectors)) {
    return response.user_connectors;
  }
  return [];
}

/**
 * Helper to extract connection IDs from API response
 */
export function extractConnectionIds(
  response: ConnectorDataResponse
): Record<string, string> {
  const connections = getConnectionsArray(response);
  const connectionIds: Record<string, string> = {};

  connections.forEach((conn) => {
    const connectorType = getConnectorType(conn);
    const connectionId = getConnectionId(conn);

    if (connectorType && connectionId) {
      const localConnectorId = mapConnectorTypeToId(connectorType);
      connectionIds[localConnectorId] = connectionId;
    }
  });

  // Log for debugging
  console.log("Connector Data Response:", response);
  console.log("Extracted Connection IDs:", connectionIds);

  return connectionIds;
}

/**
 * Helper to extract connection statuses from API response
 */
export function extractConnectionStatuses(
  response: ConnectorDataResponse
): Record<string, string> {
  const connections = getConnectionsArray(response);
  const connectionStatuses: Record<string, string> = {};

  connections.forEach((conn) => {
    const connectorType = getConnectorType(conn);
    const status = conn.connection_status || conn.status || "";

    if (connectorType && status) {
      const localConnectorId = mapConnectorTypeToId(connectorType);
      connectionStatuses[localConnectorId] = status;
    }
  });

  console.log("Extracted Connection Statuses:", connectionStatuses);

  return connectionStatuses;
}

/**
 * Helper to extract connector details from API response
 */
export function extractConnectorDetails(
  response: ConnectorDataResponse
): Record<string, ConnectorConnection["details"]> {
  const connections = getConnectionsArray(response);
  const connectorDetails: Record<string, ConnectorConnection["details"]> = {};

  connections.forEach((conn) => {
    const connectorType = getConnectorType(conn);
    const connectionId = getConnectionId(conn);

    if (connectorType && connectionId && conn.details) {
      const localConnectorId = mapConnectorTypeToId(connectorType);
      connectorDetails[localConnectorId] = conn.details;
    }
  });

  console.log("Extracted Connector Details:", connectorDetails);

  return connectorDetails;
}

/**
 * Extract created_by_user.user_id per connector type (local ID).
 * Use in compliance (and other) flows when APIs require user_id for org-level connectors.
 */
export function extractCreatedByUserIds(
  response: ConnectorDataResponse
): Record<string, string> {
  const connections = getConnectionsArray(response);
  const createdByUserIds: Record<string, string> = {};

  connections.forEach((conn) => {
    const connectorType = getConnectorType(conn);
    const createdByUserId = conn.created_by_user?.user_id;

    if (connectorType && createdByUserId) {
      const localConnectorId = mapConnectorTypeToId(connectorType);
      createdByUserIds[localConnectorId] = createdByUserId;
    }
  });

  return createdByUserIds;
}

/**
 * Hook: true when the "AI Remediation Learning" connector is enabled (connected) for the current org.
 * Use this to show or hide remediation steps / AI remediation UI across the app.
 */
export function useIsAIRemediationEnabled(organizationId?: string): boolean {
  const { data } = useConnectorData(organizationId);
  const connectionIds = data ? extractConnectionIds(data) : {};
  return !!connectionIds["ai-remediation"];
}
