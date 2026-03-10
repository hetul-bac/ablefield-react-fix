import { useState, useMemo, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAppSelector } from "../../../store/hooks";
import {
  showSuccessToast,
  showErrorToast,
  showLoadingToast,
  dismissToast,
} from "../../../lib/toast-notifications";
import {
  useGenerateExternalId,
  type AWSExternalIdResponse,
} from "../../../hooks/useAWSExternalId";
import {
  useConnectorData,
  extractConnectionIds,
  extractConnectionStatuses,
  extractConnectorDetails,
  mapConnectorTypeToId,
  getOrgConnections,
  getUserConnections,
  type ConnectorConnection,
} from "../../../hooks/useConnectorData";
import {
  useVerifyConnector,
  getConnectorApiPath,
} from "../../../hooks/useVerifyConnector";
import {
  useEnableAIRemediation,
  useDisableAIRemediation,
} from "../../../hooks/useAIRemediation";
import { getBillingCapabilities } from "../../../lib/api/billing";
import { shouldShowBillingNav } from "../../../lib/role-permissions";
import {
  BILLING_ALL_PERMISSIONS,
  BILLING_EDIT_PERMISSIONS,
} from "../../../lib/permissions";
import { initialConnectors } from "../data";
import type {
  Connector,
  ConnectorConfig,
  ConnectionLog,
  ConnectorPermissions,
} from "../types";

/** A connected connector entry for display (org or user level), with resolved Connector and connection id */
export interface ConnectedConnectorEntry {
  connector: Connector;
  connectionId: string;
  connectionStatus: string;
  details?: ConnectorConnection["details"];
  isOrgLevel: boolean;
}

export function useConnectorsPage() {
  const navigate = useNavigate();

  // Get user info from Redux to get actual org_id and user_id
  const userInfo = useAppSelector((state) => state.user.userInfo);
  const companyMembership = userInfo?.company_memberships?.[0];
  const orgId = companyMembership?.id || companyMembership?.company_id || "";
  const userId = userInfo?.id || "";

  // Check if user has billing access (permission_codes from /me or admin)
  const hasBillingPermission =
    userInfo?.project_memberships?.some((pm) =>
      pm.permission_codes?.some((code) => BILLING_ALL_PERMISSIONS.includes(code))
    ) ?? false;
  const hasBillingAccess = shouldShowBillingNav({
    isCompanyAdmin: companyMembership?.is_company_admin ?? false,
    isPlatformSuperAdmin: userInfo?.is_platform_super_admin ?? false,
    hasBillingPermission,
  });

  // Can user purchase add-ons? (admin or any billing edit permission)
  const hasBillingEdit =
    userInfo?.project_memberships?.some((pm) =>
      pm.permission_codes?.some((code) => BILLING_EDIT_PERMISSIONS.includes(code))
    ) ?? false;
  const canPurchase =
    (companyMembership?.is_company_admin ?? false) ||
    (userInfo?.is_platform_super_admin ?? false) ||
    hasBillingEdit;

  // Core state
  const [connectors, setConnectors] = useState<Connector[]>(initialConnectors);
  const [configSheetOpen, setConfigSheetOpen] = useState(false);
  const [selectedConnector, setSelectedConnector] = useState<Connector | null>(
    null
  );
  const [connectorConfig, setConnectorConfig] = useState<ConnectorConfig>({});
  const [markAsConnected, setMarkAsConnected] = useState(false);
  const [permissions, setPermissions] = useState<ConnectorPermissions>({
    read: true,
    write: true,
    execute: true,
  });
  const [connectionLogs, setConnectionLogs] = useState<ConnectionLog[]>([]);
  const [testing, setTesting] = useState(false);

  // Dialog states
  const [requestDialogOpen, setRequestDialogOpen] = useState(false);
  const [purchaseDialogOpen, setPurchaseDialogOpen] = useState(false);
  const [connectorToPurchase, setConnectorToPurchase] =
    useState<Connector | null>(null);
  const [configurationDialogOpen, setConfigurationDialogOpen] = useState(false);
  const [connectorToConfig, setConnectorToConfig] = useState<Connector | null>(
    null
  );
  /** When opening config from a specific connected card (org/user list), use this connection id in dialogs */
  const [selectedConnectionId, setSelectedConnectionId] = useState<string | null>(null);

  // Separate dialog states for each connector type
  const [awsHipaaDialogOpen, setAwsHipaaDialogOpen] = useState(false);
  const [msTeamsDialogOpen, setMsTeamsDialogOpen] = useState(false);
  const [msAzureDialogOpen, setMsAzureDialogOpen] = useState(false);
  const [jiraCloudDialogOpen, setJiraCloudDialogOpen] = useState(false);
  const [jiraAutomationDialogOpen, setJiraAutomationDialogOpen] =
    useState(false);
  const [jiraUpdateTokenDialogOpen, setJiraUpdateTokenDialogOpen] =
    useState(false);
  const [peopleSoftDialogOpen, setPeopleSoftDialogOpen] = useState(false);
  const [servicenowDialogOpen, setServicenowDialogOpen] = useState(false);

  // Notify user email dialog state (for Teams connector after verify)
  const [notifyUserEmailDialogOpen, setNotifyUserEmailDialogOpen] = useState(false);

  // Integration info dialogs (fixed label "Understand Integration", on click show dialog)
  const [adobePdfDialogOpen, setAdobePdfDialogOpen] = useState(false);
  const [powerBiDialogOpen, setPowerBiDialogOpen] = useState(false);
  const [claudeDialogOpen, setClaudeDialogOpen] = useState(false);
  const [openaiDialogOpen, setOpenaiDialogOpen] = useState(false);
  const [gemmaDialogOpen, setGemmaDialogOpen] = useState(false);

  /** When true, GitHub config dialog opens in "update credentials" mode (e.g. expired .pem) */
  const [updateCredentialsMode, setUpdateCredentialsMode] = useState(false);

  // Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [regulationFilter, setRegulationFilter] = useState("all");
  const [sortBy, setSortBy] = useState("name");

  // AWS External ID state and mutation
  const [awsExternalIdData, setAwsExternalIdData] =
    useState<AWSExternalIdResponse | null>(null);
  const generateExternalIdMutation = useGenerateExternalId();

  // Fetch connector data from API
  const { data: connectorDataResponse, refetch: refetchConnectorData } =
    useConnectorData(orgId);

  // Fetch billing capabilities to determine purchased connectors (no billing permission required; works for all roles)
  const { data: billingCapabilities } = useQuery({
    queryKey: ["billing-capabilities", orgId],
    queryFn: () => getBillingCapabilities(orgId),
    enabled: !!orgId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Store connection IDs and statuses
  const [connectionIds, setConnectionIds] = useState<Record<string, string>>(
    {}
  );
  const [connectionStatuses, setConnectionStatuses] = useState<
    Record<string, string>
  >({});
  const [connectorDetails, setConnectorDetails] = useState<
    Record<string, ConnectorConnection["details"]>
  >({});

  // Verify connector
  const verifyConnectorMutation = useVerifyConnector();
  const [verifyingConnectorId, setVerifyingConnectorId] = useState<
    string | null
  >(null);

  // Enable AI Remediation
  const enableAIRemediationMutation = useEnableAIRemediation();
  const [enablingAIRemediation, setEnablingAIRemediation] = useState(false);

  // Disable AI Remediation
  const disableAIRemediationMutation = useDisableAIRemediation();
  const [disablingAIRemediation, setDisablingAIRemediation] = useState(false);

  // Map billing addon codes (from overview active_addons / available_addons) to connector IDs
  const connectorCodeToId: Record<string, string> = useMemo(() => ({
    connector_aws: "aws-hipaa",
    connector_aws_hipaa: "aws-hipaa",
    connector_jira: "jira-cloud",
    connector_jira_cloud: "jira-cloud",
    connector_jira_ticket: "jira-automation",
    connector_ms_graph: "azure",
    connector_azure: "azure",
    connector_ms_teams: "teams",
    connector_okta: "okta",
    connector_github: "github",
    connector_peoplesoft: "peoplesoft-oracle",
    connector_service_now: "servicenow",
    connector_uipath: "uipath",
    connector_ai_remediation: "ai-remediation",
  }), []);

  // Update connection IDs, statuses, details, and purchased status when API data is fetched
  useEffect(() => {
    if (connectorDataResponse) {
      const ids = extractConnectionIds(connectorDataResponse);
      const statuses = extractConnectionStatuses(connectorDataResponse);
      const details = extractConnectorDetails(connectorDataResponse);
      setConnectionIds(ids);
      setConnectionStatuses(statuses);
      setConnectorDetails(details);

      // Update all connectors' connected status based on API response
      setConnectors((prev) =>
        prev.map((connector) => {
          const isConnected = ids[connector.id] !== undefined;
          return { ...connector, connected: isConnected };
        })
      );
    }
  }, [connectorDataResponse]);

  // Update connectors' purchased status based on billing capabilities (active_addons)
  useEffect(() => {
    if (billingCapabilities) {
      const purchasedConnectorIds = new Set<string>();
      billingCapabilities.active_addons?.forEach((item) => {
        const addon = item.addon;
        if (addon.category === "connector" && addon.code) {
          const connectorId = connectorCodeToId[addon.code];
          if (connectorId) {
            purchasedConnectorIds.add(connectorId);
          }
        }
      });

      setConnectors((prev) =>
        prev.map((connector) => {
          const connectorCode = Object.keys(connectorCodeToId).find(
            (code) => connectorCodeToId[code] === connector.id
          );
          if (connectorCode) {
            return {
              ...connector,
              purchased: purchasedConnectorIds.has(connector.id),
            };
          }
          return connector;
        })
      );
    }
  }, [billingCapabilities, connectorCodeToId]);

  // JIRA token expired: show Update button on jira-automation connector (must be after connectionIds is set)
  const expiredJiraConnectionIds = useAppSelector(
    (state) => state.jiraUsers.expiredConnectionIds
  );
  // GitHub .pem expired or credential error: show Update button on github connector(s)
  const expiredGitHubConnectionIds = useAppSelector(
    (state) => state.githubConnector.expiredConnectionIds
  );
  const showUpdateTokenForConnector = useMemo<Record<string, boolean>>(() => ({
    "jira-automation":
      !!(
        connectionIds["jira-automation"] &&
        expiredJiraConnectionIds.includes(connectionIds["jira-automation"])
      ),
    github:
      !!(
        connectionIds["github"] &&
        expiredGitHubConnectionIds.includes(connectionIds["github"])
      ),
    "github-sox":
      !!(
        connectionIds["github-sox"] &&
        expiredGitHubConnectionIds.includes(connectionIds["github-sox"])
      ),
  }), [connectionIds, expiredJiraConnectionIds, expiredGitHubConnectionIds]);

  // Computed: has active filters
  const hasActiveFilters = useMemo(() => {
    return (
      searchQuery !== "" ||
      statusFilter !== "all" ||
      categoryFilter !== "all" ||
      regulationFilter !== "all" ||
      sortBy !== "name"
    );
  }, [searchQuery, statusFilter, categoryFilter, regulationFilter, sortBy]);

  // Clear all filters
  const clearAllFilters = useCallback(() => {
    setSearchQuery("");
    setStatusFilter("all");
    setCategoryFilter("all");
    setRegulationFilter("all");
    setSortBy("name");
  }, []);

  // Filtered and sorted connectors
  const filteredConnectors = useMemo(() => {
    let filtered = [...connectors];

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.name.toLowerCase().includes(query) ||
          c.description.toLowerCase().includes(query)
      );
    }

    // Apply status filter
    if (statusFilter !== "all") {
      if (statusFilter === "connected") {
        filtered = filtered.filter((c) => c.connected);
      } else if (statusFilter === "not-connected") {
        filtered = filtered.filter((c) => !c.connected);
      }
    }

    // Apply category filter
    if (categoryFilter !== "all") {
      filtered = filtered.filter((c) => c.category === categoryFilter);
    }

    // Apply regulation filter
    if (regulationFilter !== "all") {
      filtered = filtered.filter((c) =>
        c.complianceTypes?.includes(regulationFilter as any)
      );
    }

    // Apply sorting
    if (sortBy === "name") {
      filtered.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === "popular") {
      filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }

    return filtered;
  }, [
    connectors,
    searchQuery,
    statusFilter,
    categoryFilter,
    regulationFilter,
    sortBy,
  ]);

  // Map API connection to ConnectedConnectorEntry (resolve Connector from initialConnectors or create fallback)
  const mapConnectionToEntry = useCallback(
    (conn: ConnectorConnection, isOrgLevel: boolean): ConnectedConnectorEntry | null => {
      const connectorType = conn.connector_type || conn.connectorType || conn.type || conn.connector;
      const connectionId = conn.connector_id || conn.connection_id || conn.connectionId || conn.id || conn._id;
      if (!connectorType || !connectionId) return null;
      const localId = mapConnectorTypeToId(connectorType);
      const baseConnector = initialConnectors.find((c) => c.id === localId);
      const connector: Connector = baseConnector
        ? { ...baseConnector, connected: true, purchased: true }
        : {
            id: localId,
            name: (conn as { connector_name?: string }).connector_name || connectorType,
            description: "Connected integration",
            logo: localId,
            logoType: "text",
            connected: true,
            purchased: true,
            category: "cloud",
          };
      return {
        connector,
        connectionId,
        connectionStatus: conn.connection_status || conn.status || "active",
        details: conn.details,
        isOrgLevel,
      };
    },
    []
  );

  // PeopleSoft: show only one card (main PeopleSoft); hide DCAA as separate card so we don't show 2
  const dedupePeopleSoft = useCallback((entries: ConnectedConnectorEntry[]): ConnectedConnectorEntry[] => {
    const hasPeoplesoftOracle = entries.some((e) => e.connector.id === "peoplesoft-oracle");
    if (hasPeoplesoftOracle) {
      return entries.filter((e) => e.connector.id !== "peoplesoft-dcaa");
    }
    return entries;
  }, []);

  // Org-level and user-level connected connectors from API (org_connectors / user_connectors)
  const orgConnectedList = useMemo(() => {
    if (!connectorDataResponse) return [];
    const org = getOrgConnections(connectorDataResponse);
    const list = org
      .map((conn) => mapConnectionToEntry(conn, true))
      .filter((e): e is ConnectedConnectorEntry => e !== null);
    return dedupePeopleSoft(list);
  }, [connectorDataResponse, mapConnectionToEntry, dedupePeopleSoft]);

  const userConnectedList = useMemo(() => {
    if (!connectorDataResponse) return [];
    const user = getUserConnections(connectorDataResponse);
    const list = user
      .map((conn) => mapConnectionToEntry(conn, false))
      .filter((e): e is ConnectedConnectorEntry => e !== null);
    return dedupePeopleSoft(list);
  }, [connectorDataResponse, mapConnectionToEntry, dedupePeopleSoft]);

  // Featured connectors (connected via API) — merged list for any legacy use
  const featuredConnectors = useMemo(() => {
    return filteredConnectors.filter((c) => connectionIds[c.id] !== undefined);
  }, [filteredConnectors, connectionIds]);

  // All connectors (excluding connected ones)
  const allConnectors = useMemo(() => {
    return filteredConnectors.filter((c) => connectionIds[c.id] === undefined);
  }, [filteredConnectors, connectionIds]);

  // Handler: Verify connector
  const handleVerifyConnector = useCallback(
    async (connectorId: string) => {
      const connectionId = connectionIds[connectorId];
      if (!connectionId) {
        showErrorToast("Connection ID not found");
        return;
      }

      setVerifyingConnectorId(connectorId);

      try {
        const connectorType = getConnectorApiPath(connectorId);
        const response = await verifyConnectorMutation.mutateAsync({
          connectorType,
          connectionId,
          userId,
        });

        if (response.success) {
          showSuccessToast("Verification started successfully!");

          // For Microsoft Teams connector, open the notify user email dialog
          if (connectorId === "teams") {
            setNotifyUserEmailDialogOpen(true);
          }

          // Refetch connector data after a short delay to ensure backend has processed the verification
          setTimeout(() => {
            refetchConnectorData();
          }, 1000);
        } else {
          showErrorToast(response.message || "Failed to verify connector");
        }
      } catch (error) {
        showErrorToast(
          error instanceof Error ? error.message : "Failed to verify connector"
        );
      } finally {
        setVerifyingConnectorId(null);
      }
    },
    [connectionIds, verifyConnectorMutation, refetchConnectorData]
  );

  // Handler: Configure click (optional connectionId when opening from a specific connected card in org/user list)
  const handleConfigureClick = useCallback(
    (connectorId: string, connectionId?: string) => {
      setSelectedConnectionId(connectionId ?? null);
      const connector = connectors.find((c) => c.id === connectorId);

      // Handle ServiceNow - open connect dialog (instance_url, client_id, client_secret)
      if (connector && connector.id === "servicenow" && connector.purchased) {
        setConnectorToConfig(connector);
        setServicenowDialogOpen(true);
        return;
      }

      // Connector detail/purchase page is no longer used; all actions use dialogs (configure or purchase)
      // Check if connector needs to be purchased first
      if (connector && !connector.purchased) {
        setConnectorToPurchase(connector);
        setPurchaseDialogOpen(true);
        return;
      }

      // Handle AWS HIPAA - call API to generate external ID first
      if (connector && connector.id === "aws-hipaa" && connector.purchased) {
        generateExternalIdMutation.mutate(undefined, {
          onSuccess: (data) => {
            setAwsExternalIdData(data);
            setConnectorToConfig(connector);
            setAwsHipaaDialogOpen(true);
          },
          onError: (error) => {
            showErrorToast(
              error.message || "Failed to generate AWS external ID"
            );
          },
        });
        return;
      }

      // Handle Microsoft Teams
      if (connector && connector.id === "teams" && connector.purchased) {
        setConnectorToConfig(connector);
        setMsTeamsDialogOpen(true);
        return;
      }

      // Handle Microsoft Azure / Microsoft 365
      if (connector && connector.id === "azure" && connector.purchased) {
        setConnectorToConfig(connector);
        setMsAzureDialogOpen(true);
        return;
      }

      // Handle JIRA Cloud
      if (connector && connector.id === "jira-cloud" && connector.purchased) {
        setConnectorToConfig(connector);
        setJiraCloudDialogOpen(true);
        return;
      }

      // Handle JIRA Automation
      if (
        connector &&
        connector.id === "jira-automation" &&
        connector.purchased
      ) {
        setConnectorToConfig(connector);
        setJiraAutomationDialogOpen(true);
        return;
      }

      // Handle PeopleSoft / Oracle ERP
      if (
        connector &&
        connector.id === "peoplesoft-oracle" &&
        connector.purchased
      ) {
        setConnectorToConfig(connector);
        setPeopleSoftDialogOpen(true);
        return;
      }

      // Open generic configuration dialog for other purchased connectors
      if (connector && connector.purchased) {
        setAwsExternalIdData(null);
        setConnectorToConfig(connector);
        setConfigurationDialogOpen(true);
        return;
      }

      // Open sheet for configurable connectors
      const configurable = [
        "uipath",
        "azure",
        "jaws-inspect",
        "power-bi",
        "jira-cloud",
        "openai",
        "adobe-pdf",
        "teams",
        "ai-remediation",
        "jira-automation",
        "agentic-ai",
        "aws-compliance",
        "okta",
        "sap-s4hana",
        "salesforce-health",
        "servicenow",
        "workday-hcm",
      ];

      if (connector && configurable.includes(connectorId)) {
        setSelectedConnector(connector);
        setConnectorConfig({});
        setMarkAsConnected(connector.connected);
        setPermissions(
          connector.permissions || { read: true, write: true, execute: true }
        );
        setConnectionLogs([]);
        setConfigSheetOpen(true);
      } else {
        showErrorToast("Configuration coming soon for this connector");
      }
    },
    [connectors, navigate, generateExternalIdMutation]
  );

  // Handler: Buy addon
  const handleBuyAddon = useCallback(
    (connectorId: string) => {
      const connector = connectors.find((c) => c.id === connectorId);
      if (connector) {
        setConnectorToPurchase(connector);
        setPurchaseDialogOpen(true);
      }
    },
    [connectors]
  );

  // Handler: Purchase complete
  const handlePurchaseComplete = useCallback((connectorId: string) => {
    setConnectors((prev) =>
      prev.map((c) => (c.id === connectorId ? { ...c, purchased: true } : c))
    );
  }, []);

  // Handler: Open configuration
  const handleOpenConfiguration = useCallback((connector: Connector) => {
    setConnectorToConfig(connector);
    setConfigurationDialogOpen(true);
  }, []);

  // Handler: Configuration complete
  const handleConfigurationComplete = useCallback(
    (connectorId: string, config: any) => {
      // Save configuration and mark as connected
      setConnectors((prev) =>
        prev.map((c) => (c.id === connectorId ? { ...c, connected: true } : c))
      );

      // Store the connection_id from API response if available
      if (config?.connection_id) {
        setConnectionIds((prev) => ({
          ...prev,
          [connectorId]: config.connection_id,
        }));
      }

      // Refetch connector data to sync with backend
      refetchConnectorData();

      setConfigurationDialogOpen(false);
      setConnectorToConfig(null);
      setSelectedConnectionId(null);
    },
    [refetchConnectorData]
  );

  // Handler: Delete connector
  const handleConnectorDelete = useCallback(
    (connectorId: string) => {
      // Update connector to disconnected state
      setConnectors((prev) =>
        prev.map((c) => (c.id === connectorId ? { ...c, connected: false } : c))
      );

      // Remove the stored connection ID
      setConnectionIds((prev) => {
        const updated = { ...prev };
        delete updated[connectorId];
        return updated;
      });

      // Refetch connector data to sync with backend
      refetchConnectorData();

      setConfigurationDialogOpen(false);
      setConnectorToConfig(null);
      setSelectedConnectionId(null);
    },
    [refetchConnectorData]
  );

  // Handler: Open update-token/credentials dialog (JIRA token or GitHub .pem expired)
  const handleUpdateTokenClick = useCallback((connectorId: string) => {
    if (connectorId === "jira-automation") {
      const connector = connectors.find((c) => c.id === connectorId);
      if (connector) {
        setConnectorToConfig(connector);
        setJiraUpdateTokenDialogOpen(true);
      }
      return;
    }
    if (connectorId === "github" || connectorId === "github-sox") {
      const connector = connectors.find((c) => c.id === connectorId);
      const connId = connectionIds[connectorId];
      if (connector && connId) {
        setConnectorToConfig(connector);
        setSelectedConnectionId(connId);
        setUpdateCredentialsMode(true);
        setConfigurationDialogOpen(true);
      }
    }
  }, [connectors, connectionIds]);

  // Handler: JIRA update-token success (refetch and close)
  const handleJiraUpdateTokenSuccess = useCallback(() => {
    refetchConnectorData();
    setJiraUpdateTokenDialogOpen(false);
    setConnectorToConfig(null);
  }, [refetchConnectorData]);

  // Handler: View docs
  const handleDocs = useCallback(
    (connectorId: string) => {
      const connector = connectors.find((c) => c.id === connectorId);
      showSuccessToast(`Opening documentation for ${connector?.name}...`);
    },
    [connectors]
  );

  // Handler: Understand Integration (info-only connectors: fixed label, on click show dialog)
  const handleUnderstandIntegration = useCallback(
    (connectorId: string) => {
      switch (connectorId) {
        case "adobe-pdf":
          setAdobePdfDialogOpen(true);
          break;
        case "power-bi":
          setPowerBiDialogOpen(true);
          break;
        case "claude":
          setClaudeDialogOpen(true);
          break;
        case "openai":
          setOpenaiDialogOpen(true);
          break;
        case "gemma":
          setGemmaDialogOpen(true);
          break;
        default:
          break;
      }
    },
    []
  );

  // Handler: Enable AI Remediation
  const handleEnableAIRemediation = useCallback(
    async (connectorId: string) => {
      if (connectorId !== "ai-remediation") {
        return;
      }

      setEnablingAIRemediation(true);
      const loadingToastId = showLoadingToast(
        "Enabling AI remediation learning..."
      );

      try {
        const response = await enableAIRemediationMutation.mutateAsync({
          user_id: userId,
          org_id: orgId,
        });

        if (response.success && response.connector) {
          // Store the connection ID to move it to Featured Integrations
          const connectorIdValue = response.connector.connector_id;
          const connectorType = response.connector.connector_type; // "ai_learning"

          // Map the connector type to local connector ID
          const localConnectorId =
            mapConnectorTypeToId(connectorType) || connectorId;

          setConnectionIds((prev) => ({
            ...prev,
            [localConnectorId]: connectorIdValue,
          }));

          // Update connection status
          setConnectionStatuses((prev) => ({
            ...prev,
            [localConnectorId]:
              response.connector.connection_status || "active",
          }));

          // Update connector to connected state
          setConnectors((prev) =>
            prev.map((c) =>
              c.id === localConnectorId ? { ...c, connected: true } : c
            )
          );

          showSuccessToast(
            response.message || "AI remediation learning enabled successfully"
          );

          // Fetch updated connector data from API
          await refetchConnectorData();

          // Note: We handle the connector directly from the enable API response
          // instead of relying on the organization connector list API, since
          // the AI learning connector may not appear in the default org_id list
          // The connector will now appear in Featured Integrations section
        } else {
          showErrorToast(
            response.message || "Failed to enable AI remediation learning"
          );
        }
      } catch (error: any) {
        const errorMessage =
          error?.response?.data?.message ||
          error?.message ||
          "Failed to enable AI remediation learning";
        showErrorToast(errorMessage);
        console.error("Error enabling AI remediation:", error);
      } finally {
        setEnablingAIRemediation(false);
        dismissToast(loadingToastId);
      }
    },
    [enableAIRemediationMutation, userId, orgId, refetchConnectorData]
  );

  // Handler: Disable AI Remediation
  const handleDisableAIRemediation = useCallback(
    async (connectorId: string) => {
      if (connectorId !== "ai-remediation") {
        return;
      }

      // Get the connection ID for this connector
      const connectionId = connectionIds[connectorId];
      if (!connectionId) {
        showErrorToast("Connection ID not found. Cannot disconnect.");
        return;
      }

      setDisablingAIRemediation(true);
      const loadingToastId = showLoadingToast(
        "Disconnecting AI remediation learning..."
      );

      try {
        const response = await disableAIRemediationMutation.mutateAsync(
          connectionId
        );

        if (response.success) {
          // Remove the connection ID to move it back to All Integrations
          setConnectionIds((prev) => {
            const updated = { ...prev };
            delete updated[connectorId];
            return updated;
          });

          // Remove connection status
          setConnectionStatuses((prev) => {
            const updated = { ...prev };
            delete updated[connectorId];
            return updated;
          });

          // Update connector to disconnected state
          setConnectors((prev) =>
            prev.map((c) =>
              c.id === connectorId ? { ...c, connected: false } : c
            )
          );

          showSuccessToast(
            response.message ||
              "AI remediation learning disconnected successfully"
          );

          // Refetch connector data to sync with backend
          refetchConnectorData();
        } else {
          showErrorToast(
            response.message || "Failed to disconnect AI remediation learning"
          );
        }
      } catch (error: any) {
        const errorMessage =
          error?.response?.data?.message ||
          error?.message ||
          "Failed to disconnect AI remediation learning";
        showErrorToast(errorMessage);
        console.error("Error disconnecting AI remediation:", error);
      } finally {
        setDisablingAIRemediation(false);
        dismissToast(loadingToastId);
      }
    },
    [disableAIRemediationMutation, connectionIds, refetchConnectorData]
  );

  // Handler: Config change
  const handleConfigChange = useCallback((key: string, value: string) => {
    setConnectorConfig((prev) => ({ ...prev, [key]: value }));
  }, []);

  // Handler: Update permission
  const updatePermission = useCallback((key: string, value: boolean) => {
    setPermissions((prev) => ({ ...prev, [key]: value }));
  }, []);

  // Handler: Test connection
  const handleTestConnection = useCallback(async () => {
    setTesting(true);

    const timestamp = new Date().toLocaleTimeString();
    setConnectionLogs((prev) =>
      [
        {
          timestamp,
          message: "Initiating connection test...",
          type: "info" as const,
        },
        ...prev,
      ].slice(0, 20)
    );

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const success = Math.random() > 0.2;
    const newTimestamp = new Date().toLocaleTimeString();

    if (success) {
      setConnectionLogs((prev) =>
        [
          {
            timestamp: newTimestamp,
            message: "✓ Connection test successful",
            type: "success" as const,
          },
          ...prev,
        ].slice(0, 20)
      );
      showSuccessToast("Connection test passed!");
    } else {
      setConnectionLogs((prev) =>
        [
          {
            timestamp: newTimestamp,
            message: "✗ Connection test failed: Timeout",
            type: "error" as const,
          },
          ...prev,
        ].slice(0, 20)
      );
      showErrorToast("Connection test failed");
    }

    setTesting(false);
  }, []);

  // Handler: Connection toggle
  const handleConnectionToggle = useCallback((checked: boolean) => {
    setMarkAsConnected(checked);
    const timestamp = new Date().toLocaleTimeString();
    setConnectionLogs((prev) =>
      [
        {
          timestamp,
          message: checked ? "Connection enabled" : "Connection disabled",
          type: "info" as const,
        },
        ...prev,
      ].slice(0, 20)
    );
  }, []);

  // Handler: Save config (sheet)
  const handleSaveConfig = useCallback(() => {
    if (!selectedConnector) return;

    // Update connector connection status and permissions
    setConnectors((prev) =>
      prev.map((c) =>
        c.id === selectedConnector.id
          ? { ...c, connected: markAsConnected, permissions }
          : c
      )
    );

    const timestamp = new Date().toLocaleTimeString();
    setConnectionLogs((prev) =>
      [
        {
          timestamp,
          message: markAsConnected
            ? "✓ Connector connected successfully"
            : "Connector disconnected",
          type: markAsConnected ? ("success" as const) : ("info" as const),
        },
        ...prev,
      ].slice(0, 20)
    );

    showSuccessToast(
      markAsConnected
        ? `${selectedConnector.name} connected successfully!`
        : `${selectedConnector.name} configuration saved`
    );

    setConfigSheetOpen(false);
    setSelectedConnector(null);
    setConnectorConfig({});
    setMarkAsConnected(false);
  }, [selectedConnector, markAsConnected, permissions]);

  // Handler: Request integration
  const handleRequestIntegration = useCallback(() => {
    setRequestDialogOpen(true);
  }, []);

  const isCompanyAdmin = companyMembership?.is_company_admin ?? false;

  return {
    // Permissions
    canPurchase,
    isCompanyAdmin,

    // State
    connectors,
    filteredConnectors,
    featuredConnectors,
    allConnectors,
    orgConnectedList,
    userConnectedList,
    selectedConnectionId,
    setSelectedConnectionId,
    connectionIds,
    connectionStatuses,
    connectorDetails,
    verifyingConnectorId,
    awsExternalIdData,
    isLoadingExternalId: generateExternalIdMutation.isPending,

    // Dialog states
    configSheetOpen,
    setConfigSheetOpen,
    selectedConnector,
    connectorConfig,
    markAsConnected,
    permissions,
    connectionLogs,
    testing,
    requestDialogOpen,
    setRequestDialogOpen,
    purchaseDialogOpen,
    setPurchaseDialogOpen,
    connectorToPurchase,
    configurationDialogOpen,
    setConfigurationDialogOpen,
    connectorToConfig,
    setConnectorToConfig,
    awsHipaaDialogOpen,
    setAwsHipaaDialogOpen,
    msTeamsDialogOpen,
    setMsTeamsDialogOpen,
    msAzureDialogOpen,
    setMsAzureDialogOpen,
    jiraCloudDialogOpen,
    setJiraCloudDialogOpen,
    jiraAutomationDialogOpen,
    setJiraAutomationDialogOpen,
    jiraUpdateTokenDialogOpen,
    setJiraUpdateTokenDialogOpen,
    updateCredentialsMode,
    setUpdateCredentialsMode,
    peopleSoftDialogOpen,
    setPeopleSoftDialogOpen,
    servicenowDialogOpen,
    setServicenowDialogOpen,
    notifyUserEmailDialogOpen,
    setNotifyUserEmailDialogOpen,
    showUpdateTokenForConnector,
    handleUpdateTokenClick,
    handleJiraUpdateTokenSuccess,
    adobePdfDialogOpen,
    setAdobePdfDialogOpen,
    powerBiDialogOpen,
    setPowerBiDialogOpen,
    claudeDialogOpen,
    setClaudeDialogOpen,
    openaiDialogOpen,
    setOpenaiDialogOpen,
    gemmaDialogOpen,
    setGemmaDialogOpen,

    // Filter state
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    categoryFilter,
    setCategoryFilter,
    regulationFilter,
    setRegulationFilter,
    sortBy,
    setSortBy,
    hasActiveFilters,
    clearAllFilters,

    // Handlers
    handleConfigureClick,
    handleBuyAddon,
    handlePurchaseComplete,
    handleOpenConfiguration,
    handleConfigurationComplete,
    handleConnectorDelete,
    handleDocs,
    handleUnderstandIntegration,
    handleConfigChange,
    updatePermission,
    handleTestConnection,
    handleConnectionToggle,
    handleSaveConfig,
    handleVerifyConnector,
    handleRequestIntegration,
    handleEnableAIRemediation,
    enablingAIRemediation,
    handleDisableAIRemediation,
    disablingAIRemediation,

    // Mutations
    setAwsExternalIdData,
  };
}
