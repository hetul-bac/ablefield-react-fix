import { useState, useEffect } from "react";
import { Card } from "../../ui/card";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Checkbox } from "../../ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../ui/tabs";
import { Server, Key, Shield } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
import {
  showSuccessToast,
  showErrorToast,
} from "../../../lib/toast-notifications";
import { ConnectorSideDialog } from "./ConnectorSideDialog";
import {
  useCreatePeopleSoftConnection,
  useUpdatePeopleSoftDcaaQueries,
  type PeopleSoftConnectionRequest,
} from "../../../hooks/usePeopleSoft";
import { useDeleteConnector } from "../../../hooks/useDeleteConnector";
import { useAppSelector } from "../../../store/hooks";

/** DCAA query options: API expects query name; UI shows human-readable label */
export const DCAA_QUERY_OPTIONS: { id: string; label: string }[] = [
  {
    id: "QRY_DCAA_PC_COST_DETAIL",
    label:
      "Project costing cost detail (transaction-level cost rows) including override/audit metadata.",
  },
  {
    id: "QRY_DCAA_PC_TO_GL_TRACE",
    label:
      "Reconcile Project Costing to GL journal lines using Journal ID/Date/Line keys.",
  },
  {
    id: "QRY_DCAA_TRANSFER_ACTIVITY",
    label:
      "Identify cost transfer / corrective activity (resource types/categories you selected) with audit fields.",
  },
  {
    id: "QRY_DCAA_BASE_DISCOVERY",
    label:
      "Base (direct) cost rollup excluding indirect pool source types (your 'not equal to' list).",
  },
  {
    id: "QRY_DCAA_INDIRECT_BASE_ACTIVIT",
    label:
      "Indirect base activity rollup (grouped; includes categories/subcategories as selected).",
  },
  {
    id: "QRY_DCAA_INDIRECT_POOL_ACTIVIT",
    label:
      "Indirect pool activity rollup (resource types/categories you selected) with date prompts.",
  },
  {
    id: "QRY_DCAA_TIMESHEET_STATUS",
    label:
      "Timesheet status by employee/time report/date-under-report with submit/acknowledge/update fields.",
  },
  {
    id: "QRY_DCAA_TIMESHEET_EDITS",
    label:
      "Timesheet edits/audit view (who changed what, when) using LASTUPDDTTM / user fields you added.",
  },
];

/** SOX query/dataset options for Compliance Data > SOX tab */
export const SOX_QUERY_OPTIONS: { id: string; label: string }[] = [
  {
    id: "GL_JOURNAL_A123_STANDARD",
    label:
      "Retrieves general ledger journal entries including header details, balances, posting dates, and audit fields for financial transaction monitoring.",
  },
  {
    id: "ABF_BI_INVOICE_HDR_2",
    label:
      "Extracts billing invoice headers and line items with customer information, invoice dates, quantities, and amounts for revenue tracking.",
  },
  {
    id: "AP_VOUCHER_ACCTG__PS_NVISION_",
    label:
      "Provides accounts payable voucher accounting line details aggregated by business unit, account, department, and product with monetary amounts and tax information.",
  },
  {
    id: "EX4500_NO_PROMPT",
    label:
      "Consolidates employee expense report data including receipts, advances, merchants, travel details, and reimbursement.",
  },
  {
    id: "QRY_SOX_USER_LIST",
    label:
      "List users with account status/lock and last signon/update metadata.",
  },
  {
    id: "QRY_SOX_USER_ROLES",
    label: "User-to-role assignments (ROLEUSER/ROLENAME, dynamic flag).",
  },
  {
    id: "QRY_SOX_USER_ROLE_ASSIGNMENTS",
    label:
      "User-role assignment history/metadata (incl. last update fields where available).",
  },
  {
    id: "QRY_SOX_ROLE_PERMLIST",
    label: "Role to permission list mapping.",
  },
  {
    id: "QRY_SOX_ROLE_PERMISSIONLISTS",
    label: "Role-permission list mappings (alternate/expanded view).",
  },
  {
    id: "QRY_SOX_PERMLIST_LIST",
    label: "Permission list inventory (names/status/last update).",
  },
  {
    id: "QRY_SOX_PERMLIST_AUTH_ITEMS",
    label:
      "Permission list authorization items (Menu/Bar/Panel items, auth action, display).",
  },
];

interface Connector {
  id: string;
  name: string;
  description: string;
  logo: string;
  logoType: "image" | "text" | "icon";
  category: string;
  connected?: boolean;
}

interface PeopleSoftConfigProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  connector: Connector | null;
  connectionId?: string | null;
  /** Existing connection details (e.g. from get connector API). Used to pre-fill DCAA/SOX checkboxes from connection_metadata. */
  connectorDetails?: {
    connection_metadata?: {
      dcaa_queries?: string[];
      sox_queries?: string[];
      peoplesoft_dcaa_connection_metadata?: {
        dcaa_queries?: string[];
        sox_queries?: string[];
      };
    };
    [key: string]: unknown;
  } | null;
  /** When provided, pre-fill DCAA/SOX checkboxes from this connection (e.g. PeopleSoft Production DCAA). */
  dcaaConnectorDetails?: {
    connection_metadata?: {
      dcaa_queries?: string[];
      sox_queries?: string[];
      peoplesoft_dcaa_connection_metadata?: {
        dcaa_queries?: string[];
        sox_queries?: string[];
      };
    };
    [key: string]: unknown;
  } | null;
  /** When provided, Save will call PUT to update only DCAA queries for this connection. */
  dcaaConnectionId?: string | null;
  onConfigurationComplete: (connectorId: string, config: any) => void;
  onConnectorDelete?: (connectorId: string) => void;
}

export function PeopleSoftConfig({
  open,
  onOpenChange,
  connector,
  connectionId,
  connectorDetails,
  dcaaConnectorDetails,
  dcaaConnectionId: _dcaaConnectionId,
  onConfigurationComplete,
  onConnectorDelete,
}: PeopleSoftConfigProps) {
  // Get user info from Redux
  const userInfo = useAppSelector((state) => state.user.userInfo);
  const companyMembership = userInfo?.company_memberships?.[0];
  const organizationId =
    companyMembership?.id || companyMembership?.company_id || "";
  const userId = userInfo?.id || "";

  // React Query mutations
  const createConnectionMutation = useCreatePeopleSoftConnection();
  const updateConnectionMutation = useUpdatePeopleSoftDcaaQueries();
  const deleteConnectorMutation = useDeleteConnector();

  const isConnected = !!connectionId;

  const [isConfiguring, setIsConfiguring] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Form state — no default data; user fills from scratch. Connection/connector name is set in code only ("peoplesoft").
  const [baseUrl, setBaseUrl] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [nodeName, setNodeName] = useState("");
  const [environment, setEnvironment] = useState("");
  const [version, setVersion] = useState("");
  const [modules, setModules] = useState("");
  const [accessibilityEnabled, setAccessibilityEnabled] = useState(false);
  const [soxItgcEnabled, setSoxItgcEnabled] = useState(false);
  const [importTimesheetData, setImportTimesheetData] = useState(false);
  const [importExpenseData, setImportExpenseData] = useState(false);
  const [importGeneralLedger, setImportGeneralLedger] = useState(false);
  const [verifyImmediately, setVerifyImmediately] = useState(true);
  /** Selected DCAA query names (sent in body as dcaa_queries) */
  const [dcaaQueries, setDcaaQueries] = useState<string[]>([]);
  /** Selected SOX query/dataset names (sent in body as sox_queries) */
  const [soxQueries, setSoxQueries] = useState<string[]>([]);

  const toggleDcaaQuery = (queryId: string, checked: boolean) => {
    setDcaaQueries((prev) =>
      checked ? [...prev, queryId] : prev.filter((id) => id !== queryId)
    );
  };

  const toggleSoxQuery = (queryId: string, checked: boolean) => {
    setSoxQueries((prev) =>
      checked ? [...prev, queryId] : prev.filter((id) => id !== queryId)
    );
  };

  // Reset form when dialog closes (no default data)
  useEffect(() => {
    if (!open) {
      setBaseUrl("");
      setUsername("");
      setPassword("");
      setNodeName("");
      setEnvironment("");
      setVersion("");
      setModules("");
      setAccessibilityEnabled(false);
      setSoxItgcEnabled(false);
      setImportTimesheetData(false);
      setImportExpenseData(false);
      setImportGeneralLedger(false);
      setVerifyImmediately(true);
      setDcaaQueries([]);
      setSoxQueries([]);
      setShowDeleteConfirm(false);
      setIsDeleting(false);
    }
  }, [open]);

  // When connector is connected, pre-fill form from connectorDetails (saved values). When not connected, form stays empty.
  useEffect(() => {
    if (!open) return;
    if (!isConnected || !connectorDetails) return;
    const d = connectorDetails as Record<string, any>;
    const meta = d?.connection_metadata ?? d?.peoplesoft_connection_metadata;
    setBaseUrl(d?.base_url ?? meta?.base_url ?? "");
    setUsername(d?.username ?? meta?.username ?? "");
    setPassword(d?.password ? "••••••••" : "");
    setNodeName(d?.node_name ?? meta?.node_name ?? "");
    setEnvironment(d?.environment ?? meta?.environment ?? "");
    setVersion(d?.version ?? meta?.version ?? "");
    const mods = d?.modules ?? meta?.modules;
    setModules(Array.isArray(mods) ? mods.join(", ") : (typeof mods === "string" ? mods : ""));
  }, [open, isConnected, connectorDetails]);

  // Pre-fill DCAA checkboxes from API response when dialog opens with existing DCAA connection details
  const dcaaQueriesFromApi =
    dcaaConnectorDetails?.connection_metadata?.dcaa_queries ??
    connectorDetails?.connection_metadata?.dcaa_queries;
  useEffect(() => {
    if (!open) return;
    const fromDetails = dcaaQueriesFromApi;
    if (Array.isArray(fromDetails) && fromDetails.length > 0) {
      const validIds = fromDetails.filter((id) =>
        DCAA_QUERY_OPTIONS.some((opt) => opt.id === id)
      );
      if (validIds.length > 0) {
        setDcaaQueries(validIds);
      }
    }
  }, [open, dcaaQueriesFromApi]);

  // Pre-fill SOX checkboxes from GET API: sox_queries can be at connection_metadata.sox_queries or inside peoplesoft_dcaa_connection_metadata; only valid option IDs are checked
  const soxQueriesFromApi =
    connectorDetails?.connection_metadata?.sox_queries ??
    connectorDetails?.connection_metadata?.peoplesoft_dcaa_connection_metadata
      ?.sox_queries ??
    dcaaConnectorDetails?.connection_metadata?.sox_queries ??
    dcaaConnectorDetails?.connection_metadata
      ?.peoplesoft_dcaa_connection_metadata?.sox_queries;
  useEffect(() => {
    if (!open) return;
    const fromDetails = soxQueriesFromApi;
    if (Array.isArray(fromDetails) && fromDetails.length > 0) {
      const validIds = fromDetails.filter((id) =>
        SOX_QUERY_OPTIONS.some((opt) => opt.id === id)
      );
      setSoxQueries(validIds);
    }
  }, [open, soxQueriesFromApi]);

  const handleSave = async () => {
    if (!connector) return;

    setIsConfiguring(true);

    // Already connected: use PUT update API (DCAA + SOX metadata only)
    if (isConnected && connectionId?.trim()) {
      try {
        await updateConnectionMutation.mutateAsync({
          connectionId,
          data: {
            peoplesoft_dcaa_connection_metadata: {
              dcaa_queries: dcaaQueries,
              enable_dcaa: dcaaQueries.length > 0,
            },
            peoplesoft_connection_metadata: {
              sox_queries: soxQueries,
              enable_sox: soxQueries.length > 0,
            },
          },
        });
        showSuccessToast("PeopleSoft connection updated successfully.");
        onConfigurationComplete(connector.id, {
          dcaa_queries: dcaaQueries,
          sox_queries: soxQueries,
        });
        onOpenChange(false);
      } catch (error: any) {
        showErrorToast(
          error?.response?.data?.message ??
            error?.message ??
            "Failed to update PeopleSoft connection."
        );
      } finally {
        setIsConfiguring(false);
      }
      return;
    }

    // Not connected: use POST api/peoplesoft/connections/create (connector_name passed in code only)
    if (!baseUrl.trim()) {
      showErrorToast("Please enter the base URL");
      setIsConfiguring(false);
      return;
    }
    if (!username.trim()) {
      showErrorToast("Please enter the username");
      setIsConfiguring(false);
      return;
    }
    if (!password.trim()) {
      showErrorToast("Please enter the password");
      setIsConfiguring(false);
      return;
    }
    if (!nodeName.trim()) {
      showErrorToast("Please enter the node name");
      setIsConfiguring(false);
      return;
    }

    const modulesArray = modules
      .split(",")
      .map((m) => m.trim())
      .filter((m) => m.length > 0);

    const baseMetadata = {
      environment: environment,
      version: version,
      modules: modulesArray,
    };

    const requestData: PeopleSoftConnectionRequest = {
      organization_id: organizationId,
      connector_name: "peoplesoft",
      connector_type: "peoplesoft",
      base_url: baseUrl,
      username: username,
      password: password,
      node_name: nodeName,
      peoplesoft_connection_metadata: {
        ...baseMetadata,
        sox_queries: soxQueries,
      },
      created_by: userId,
      verify_immediately: verifyImmediately,
    };

    if (dcaaQueries.length > 0) {
      requestData.peoplesoft_dcaa_connection_metadata = {
        ...baseMetadata,
        dcaa_queries: dcaaQueries,
        enable_dcaa: true,
      };
    }

    try {
      const response = await createConnectionMutation.mutateAsync(requestData);

      const configData = {
        connector_name: "peoplesoft",
        base_url: baseUrl,
        username: username,
        node_name: nodeName,
        environment: environment,
        version: version,
        modules: modulesArray,
        accessibility_enabled: accessibilityEnabled,
        dcaa_queries: dcaaQueries,
        sox_itgc_enabled: soxItgcEnabled,
        import_timesheet_data: importTimesheetData,
        import_expense_data: importExpenseData,
        import_general_ledger: importGeneralLedger,
        sox_queries: soxQueries,
        connection_id: response.connection_id,
      };

      showSuccessToast(`${connector.name} configured successfully!`);
      onConfigurationComplete(connector.id, configData);
      onOpenChange(false);
    } catch (error: any) {
      console.error("Error configuring PeopleSoft:", error);
      showErrorToast(
        error?.response?.data?.detail ||
          error?.response?.data?.message ||
          error?.message ||
          "Failed to configure PeopleSoft connector. Please try again."
      );
    } finally {
      setIsConfiguring(false);
    }
  };

  const handleSkip = () => {
    onOpenChange(false);
  };

  const handleDelete = async () => {
    if (!connector || !connectionId) {
      setShowDeleteConfirm(false);
      return;
    }

    setIsDeleting(true);

    try {
      await deleteConnectorMutation.mutateAsync({
        connectionId: connectionId,
        connectorType: "peoplesoft",
        userId: userId,
      });

      showSuccessToast(`${connector.name} disconnected successfully!`);
      onConnectorDelete?.(connector.id);
      onOpenChange(false);
    } catch (error: any) {
      console.error("Error deleting PeopleSoft connector:", error);
      showErrorToast(
        error?.response?.data?.detail ||
          error?.response?.data?.message ||
          error?.message ||
          "Failed to disconnect connector. Please try again."
      );
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  if (!connector) return null;

  return (
    <ConnectorSideDialog
      open={open}
      onOpenChange={onOpenChange}
      connector={connector}
      title='PeopleSoft / Oracle ERP Configuration'
      description='Configure PeopleSoft connection for financial compliance'
      isConfiguring={isConfiguring}
      onSave={handleSave}
      onSkip={handleSkip}
      saveButtonLabel={isConnected ? "Update" : "Save Configuration"}
      showDelete={connector.connected || !!connectionId}
      isDeleting={isDeleting}
      showDeleteConfirm={showDeleteConfirm}
      onDeleteClick={() => setShowDeleteConfirm(true)}
      onDeleteConfirm={handleDelete}
      onDeleteCancel={() => setShowDeleteConfirm(false)}
    >
      <div className='px-6 pt-4 pb-4'>
        <Tabs defaultValue='server' className='w-full'>
          <TabsList className='grid w-full grid-cols-3 mb-4'>
            <TabsTrigger value='server' className='flex items-center gap-2'>
              <Server className='h-4 w-4' />
              Server
            </TabsTrigger>
            <TabsTrigger
              value='authentication'
              className='flex items-center gap-2'
            >
              <Key className='h-4 w-4' />
              Authentication
            </TabsTrigger>
            <TabsTrigger value='compliance' className='flex items-center gap-2'>
              <Shield className='h-4 w-4' />
              Compliance Data
            </TabsTrigger>
          </TabsList>

          {/* Server Tab */}
          <TabsContent value='server'>
            <Card className='p-4 border-2 border-blue-500/30 bg-gradient-to-br from-blue-500/5 to-transparent'>
              <div className='space-y-4'>
                {/* Base URL */}
                <div className='space-y-1.5'>
                  <Label
                    htmlFor='base-url'
                    className='text-sm font-medium text-brand-blue dark:text-white'
                  >
                    Base URL <span className='text-red-500'>*</span>
                  </Label>
                  <Input
                    id='base-url'
                    value={baseUrl}
                    onChange={(e) => setBaseUrl(e.target.value)}
                    placeholder='https://psft-instance.oraclevcn.com:9000'
                    className='text-sm font-mono'
                    disabled={isConnected}
                  />
                  <p className='text-xs text-muted-foreground'>
                    PeopleSoft instance URL
                  </p>
                </div>

                {/* Node Name */}
                <div className='space-y-1.5'>
                  <Label
                    htmlFor='node-name'
                    className='text-sm font-medium text-brand-blue dark:text-white'
                  >
                    Node Name <span className='text-red-500'>*</span>
                  </Label>
                  <Input
                    id='node-name'
                    value={nodeName}
                    onChange={(e) => setNodeName(e.target.value)}
                    placeholder='FSCM_QBFRHQCSIS'
                    className='text-sm font-mono'
                    disabled={isConnected}
                  />
                  <p className='text-xs text-muted-foreground'>
                    PeopleSoft node identifier
                  </p>
                </div>

                {/* Environment */}
                <div className='space-y-1.5'>
                  <Label
                    htmlFor='environment'
                    className='text-sm font-medium text-brand-blue dark:text-white'
                  >
                    Environment
                  </Label>
                  <Select value={environment} onValueChange={setEnvironment} disabled={isConnected}>
                    <SelectTrigger id='environment' className='text-sm'>
                      <SelectValue placeholder='Select environment' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='production'>Production</SelectItem>
                      <SelectItem value='staging'>Staging</SelectItem>
                      <SelectItem value='development'>Development</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Version */}
                <div className='space-y-1.5'>
                  <Label
                    htmlFor='version'
                    className='text-sm font-medium text-brand-blue dark:text-white'
                  >
                    Version
                  </Label>
                  <Input
                    id='version'
                    value={version}
                    onChange={(e) => setVersion(e.target.value)}
                    placeholder='9.2'
                    className='text-sm'
                    disabled={isConnected}
                  />
                </div>

                {/* Modules */}
                <div className='space-y-1.5'>
                  <Label
                    htmlFor='modules'
                    className='text-sm font-medium text-brand-blue dark:text-white'
                  >
                    Modules
                  </Label>
                  <Input
                    id='modules'
                    value={modules}
                    onChange={(e) => setModules(e.target.value)}
                    placeholder='GL, AP, AR, PAYROLL'
                    className='text-sm'
                    disabled={isConnected}
                  />
                  <p className='text-xs text-muted-foreground'>
                    Comma-separated list of modules (e.g., GL, AP, AR, PAYROLL)
                  </p>
                </div>

                {/* Verify Immediately */}
                <div className='flex items-center space-x-2 pt-2'>
                  <Checkbox
                    id='verify-immediately'
                    checked={verifyImmediately}
                    onCheckedChange={(checked) =>
                      setVerifyImmediately(checked === true)
                    }
                    disabled={isConnected}
                  />
                  <Label
                    htmlFor='verify-immediately'
                    className='text-sm font-medium text-brand-blue dark:text-white cursor-pointer'
                  >
                    Verify connection immediately
                  </Label>
                </div>
                <p className='text-xs text-muted-foreground -mt-2 ml-6'>
                  Test the connection right after configuration
                </p>
              </div>
            </Card>
          </TabsContent>

          {/* Authentication Tab */}
          <TabsContent value='authentication'>
            <Card className='p-4 border-2 border-blue-500/30 bg-gradient-to-br from-blue-500/5 to-transparent'>
              <div className='space-y-4'>
                {/* Username */}
                <div className='space-y-1.5'>
                  <Label
                    htmlFor='username'
                    className='text-sm font-medium text-brand-blue dark:text-white'
                  >
                    Username <span className='text-red-500'>*</span>
                  </Label>
                  <Input
                    id='username'
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder='VP1'
                    className='text-sm'
                    disabled={isConnected}
                  />
                </div>

                {/* Password */}
                <div className='space-y-1.5'>
                  <Label
                    htmlFor='password'
                    className='text-sm font-medium text-brand-blue dark:text-white'
                  >
                    Password <span className='text-red-500'>*</span>
                  </Label>
                  <Input
                    id='password'
                    type='password'
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder='••••••••'
                    className='text-sm'
                    disabled={isConnected}
                  />
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Compliance Data Tab */}
          <TabsContent value='compliance'>
            <Card className='p-4 border-2 border-blue-500/30 bg-gradient-to-br from-blue-500/5 to-transparent'>
              <Tabs defaultValue='dcaa' className='w-full'>
                <TabsList className='grid w-full grid-cols-2 mb-4'>
                  <TabsTrigger value='dcaa'>DCAA</TabsTrigger>
                  <TabsTrigger value='sox'>SOX</TabsTrigger>
                </TabsList>

                {/* DCAA: query checkboxes — body receives query names */}
                <TabsContent value='dcaa' className='space-y-3 mt-0'>
                  <p className='text-xs text-muted-foreground mb-3'>
                    Select DCAA queries to enable. Selected query names are sent
                    in the connection request.
                  </p>
                  {DCAA_QUERY_OPTIONS.map(({ id, label }) => (
                    <div
                      key={id}
                      className='flex items-start gap-3 rounded-md border border-gray-200 dark:border-gray-700 p-3'
                    >
                      <Checkbox
                        id={`dcaa-${id}`}
                        checked={dcaaQueries.includes(id)}
                        onCheckedChange={(checked) =>
                          toggleDcaaQuery(id, checked === true)
                        }
                        className='mt-0.5'
                      />
                      <Label
                        htmlFor={`dcaa-${id}`}
                        className='text-sm text-gray-700 dark:text-gray-300 cursor-pointer leading-snug'
                      >
                        {label}
                      </Label>
                    </div>
                  ))}
                </TabsContent>

                {/* SOX: query/dataset checkboxes */}
                <TabsContent value='sox' className='space-y-3 mt-0'>
                  <h3 className='text-sm font-semibold text-brand-blue dark:text-white mb-2'>
                    SOX queries / datasets
                  </h3>
                  <p className='text-xs text-muted-foreground mb-3'>
                    Select SOX queries or datasets to enable. Selected names
                    are sent in the connection request.
                  </p>
                  <div className='space-y-2'>
                    {SOX_QUERY_OPTIONS.map(({ id, label }) => (
                      <div
                        key={id}
                        className='flex items-start gap-3 rounded-md border border-gray-200 dark:border-gray-700 p-3'
                      >
                        <Checkbox
                          id={`sox-${id}`}
                          checked={soxQueries.includes(id)}
                          onCheckedChange={(checked) =>
                            toggleSoxQuery(id, checked === true)
                          }
                          className='mt-0.5'
                        />
                        <Label
                          htmlFor={`sox-${id}`}
                          className='text-sm text-gray-700 dark:text-gray-300 cursor-pointer leading-snug'
                        >
                          {label}
                        </Label>
                      </div>
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </ConnectorSideDialog>
  );
}
