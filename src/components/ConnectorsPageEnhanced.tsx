import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { PageHeader } from "./PageHeader";
import { RequestIntegrationDialog } from "./RequestIntegrationDialog";
import { PurchaseAddonDialog } from "./PurchaseAddonDialog";
import { ConnectorConfigurationDialog } from "./ConnectorConfigurationDialog";
import { NotifyUserEmailDialog } from "./NotifyUserEmailDialog";
import { PaymentSuccessDialog } from "./PaymentSuccessDialog";
import { PaymentFailedDialog } from "./PaymentFailedDialog";
import { useAppSelector, useAppDispatch } from "../store/hooks";
import { fetchUserInfo } from "../store/slices/userSlice";
import {
  AWSHIPAAConfig,
  MicrosoftTeamsConfig,
  MicrosoftAzureConfig,
  JiraCloudConfig,
  JiraAutomationConfig,
  JiraUpdateTokenDialog,
  PeopleSoftConfig,
  ServiceNowConfig,
  ConnectorFilters,
  ConnectedConnectorsSection,
  AllConnectors,
  ConfigurationSheet,
  DcaaQueriesModal,
  AdobePDFIntegrationDialog,
  PowerBIIntegrationDialog,
  ClaudeIntegrationDialog,
  OpenAIIntegrationDialog,
  GemmaIntegrationDialog,
  useConnectorsPage,
} from "./connectors";
import { Building2, User } from "lucide-react";

export function ConnectorsPageEnhanced() {
  // Get user ID from Redux
  const { userInfo } = useAppSelector((state) => state.user);
  const userId = userInfo?.id || "";
  const dispatch = useAppDispatch();

  const [searchParams, setSearchParams] = useSearchParams();
  const [dcaaQueriesModalOpen, setDcaaQueriesModalOpen] = useState(false);
  const [showPaymentSuccessDialog, setShowPaymentSuccessDialog] = useState(false);
  const [showPaymentFailedDialog, setShowPaymentFailedDialog] = useState(false);
  const [paymentFailedVariant, setPaymentFailedVariant] = useState<"failed" | "cancel">("failed");

  // Handle checkout redirect from Stripe (success or failed/cancel) — refetch same way
  useEffect(() => {
    const status = searchParams.get("checkout");
    if (status === "success") {
      setShowPaymentSuccessDialog(true);
      dispatch(fetchUserInfo());
      setTimeout(() => {
        searchParams.delete("checkout");
        setSearchParams(searchParams, { replace: true });
      }, 3000);
    } else if (status === "failed" || status === "cancel") {
      setPaymentFailedVariant(status === "cancel" ? "cancel" : "failed");
      setShowPaymentFailedDialog(true);
      dispatch(fetchUserInfo());
      setTimeout(() => {
        searchParams.delete("checkout");
        setSearchParams(searchParams, { replace: true });
      }, 500);
    }
  }, [searchParams, dispatch, setSearchParams]);

  const {
    // Permissions
    canPurchase,
    isCompanyAdmin,

    // State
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
    isLoadingExternalId,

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
  } = useConnectorsPage();

  return (
    <div className='w-full'>
      {/* Page Header */}
      <PageHeader
        title='Compliance Data Integration Layer'
        description='Ingest and normalize evidence from multiple sources into a canonical, versioned evidence store for regulatory compliance'
      />

      {/* Page Content */}
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8'>
        {/* Search and Filter Controls */}
        <ConnectorFilters
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          categoryFilter={categoryFilter}
          onCategoryFilterChange={setCategoryFilter}
          regulationFilter={regulationFilter}
          onRegulationFilterChange={setRegulationFilter}
          sortBy={sortBy}
          onSortByChange={setSortBy}
          onClearFilters={clearAllFilters}
          hasActiveFilters={hasActiveFilters}
        />

        {/* Education: Org vs User connectors */}
        <div className="mb-6 rounded-xl border border-border/80 bg-card p-5 shadow-sm">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-4">
            Organization vs. your connectors
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex gap-3 rounded-lg bg-muted/50 p-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-teal/10 text-brand-teal">
                <Building2 className="h-4 w-4" />
              </div>
              <div>
                <p className="font-medium text-foreground">Organization connectors</p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  Set up by admins and shared across your organization—everyone can use them for compliance and scans.
                </p>
              </div>
            </div>
            <div className="flex gap-3 rounded-lg bg-muted/50 p-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-teal/10 text-brand-teal">
                <User className="h-4 w-4" />
              </div>
              <div>
                <p className="font-medium text-foreground">Your connectors</p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  Personal to you; only you see and use them (e.g. creating Jira tickets or linking your own tools).
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Organization-level connected connectors: only company admins can Manage */}
        <ConnectedConnectorsSection
          title="Organization connectors"
          description="Shared across your organization; set up by admins."
          icon={<Building2 className="h-5 w-5 text-brand-teal shrink-0 mt-0.5" />}
          entries={orgConnectedList}
          verifyingConnectorId={verifyingConnectorId}
          onConfigure={handleConfigureClick}
          onBuyAddon={handleBuyAddon}
          onDocs={handleDocs}
          onVerify={handleVerifyConnector}
          showUpdateTokenForConnector={showUpdateTokenForConnector}
          onUpdateToken={handleUpdateTokenClick}
          onEnable={handleEnableAIRemediation}
          isEnabling={enablingAIRemediation}
          onDisable={handleDisableAIRemediation}
          isDisabling={disablingAIRemediation}
          dcaaQueriesDetails={connectorDetails["peoplesoft-dcaa"] ?? null}
          onViewDcaaQueries={() => setDcaaQueriesModalOpen(true)}
          onUnderstandIntegration={handleUnderstandIntegration}
          canPurchase={canPurchase}
          canManageConnections={isCompanyAdmin}
        />

        {/* User-level connected connectors */}
        <ConnectedConnectorsSection
          title="Your connectors"
          description="Personal to you; only you can see and use these."
          icon={<User className="h-5 w-5 text-brand-teal shrink-0 mt-0.5" />}
          entries={userConnectedList}
          verifyingConnectorId={verifyingConnectorId}
          onConfigure={handleConfigureClick}
          onBuyAddon={handleBuyAddon}
          onDocs={handleDocs}
          onVerify={handleVerifyConnector}
          showUpdateTokenForConnector={showUpdateTokenForConnector}
          onUpdateToken={handleUpdateTokenClick}
          onEnable={handleEnableAIRemediation}
          isEnabling={enablingAIRemediation}
          onDisable={handleDisableAIRemediation}
          isDisabling={disablingAIRemediation}
          dcaaQueriesDetails={connectorDetails["peoplesoft-dcaa"] ?? null}
          onViewDcaaQueries={() => setDcaaQueriesModalOpen(true)}
          onUnderstandIntegration={handleUnderstandIntegration}
          canPurchase={canPurchase}
        />

        {/* All Integrations Section */}
        <AllConnectors
          connectors={allConnectors}
          onConfigure={handleConfigureClick}
          onBuyAddon={handleBuyAddon}
          onDocs={handleDocs}
          onRequestIntegration={handleRequestIntegration}
          showUpdateTokenForConnector={showUpdateTokenForConnector}
          onUpdateToken={handleUpdateTokenClick}
          onEnable={handleEnableAIRemediation}
          isEnabling={enablingAIRemediation}
          onDisable={handleDisableAIRemediation}
          isDisabling={disablingAIRemediation}
          dcaaQueriesDetails={connectorDetails["peoplesoft-dcaa"] ?? null}
          onViewDcaaQueries={() => setDcaaQueriesModalOpen(true)}
          onUnderstandIntegration={handleUnderstandIntegration}
          canPurchase={canPurchase}
        />

        {/* Configuration Sheet (for general connectors) */}
        <ConfigurationSheet
          open={configSheetOpen}
          onOpenChange={setConfigSheetOpen}
          selectedConnector={selectedConnector}
          connectorConfig={connectorConfig}
          markAsConnected={markAsConnected}
          permissions={permissions}
          connectionLogs={connectionLogs}
          testing={testing}
          onConfigChange={handleConfigChange}
          onPermissionChange={updatePermission}
          onConnectionToggle={handleConnectionToggle}
          onTestConnection={handleTestConnection}
          onSave={handleSaveConfig}
        />

        {/* Request Integration Dialog */}
        {/* <RequestIntegrationDialog
          open={requestDialogOpen}
          onOpenChange={setRequestDialogOpen}
        /> */}

        {/* Purchase Addon Dialog */}
        <PurchaseAddonDialog
          open={purchaseDialogOpen}
          onOpenChange={setPurchaseDialogOpen}
          connector={connectorToPurchase}
          onPurchaseComplete={handlePurchaseComplete}
          onOpenConfiguration={handleOpenConfiguration}
        />

        {/* AWS HIPAA Configuration Dialog */}
        <AWSHIPAAConfig
          open={awsHipaaDialogOpen}
          onOpenChange={(open) => {
            setAwsHipaaDialogOpen(open);
            if (!open) {
              setAwsExternalIdData(null);
              setConnectorToConfig(null);
              setSelectedConnectionId(null);
            }
          }}
          connector={connectorToConfig}
          connectionId={
            selectedConnectionId ?? (connectorToConfig ? connectionIds[connectorToConfig.id] : null)
          }
          connectorDetails={
            connectorToConfig
              ? connectorDetails[connectorToConfig.id] || null
              : null
          }
          awsExternalIdData={awsExternalIdData}
          isLoadingExternalId={isLoadingExternalId}
          onConfigurationComplete={handleConfigurationComplete}
          onConnectorDelete={handleConnectorDelete}
        />

        {/* Microsoft Teams Configuration Dialog */}
        <MicrosoftTeamsConfig
          open={msTeamsDialogOpen}
          onOpenChange={(open) => {
            setMsTeamsDialogOpen(open);
            if (!open) {
              setConnectorToConfig(null);
              setSelectedConnectionId(null);
            }
          }}
          connector={connectorToConfig}
          connectionId={
            selectedConnectionId ?? (connectorToConfig ? connectionIds[connectorToConfig.id] : null)
          }
          connectorDetails={
            connectorToConfig
              ? connectorDetails[connectorToConfig.id] || null
              : null
          }
          onConfigurationComplete={handleConfigurationComplete}
          onConnectorDelete={handleConnectorDelete}
          onVerifySuccess={() => {
            setNotifyUserEmailDialogOpen(true);
          }}
        />

        {/* Microsoft Azure / Microsoft 365 Configuration Dialog */}
        <MicrosoftAzureConfig
          open={msAzureDialogOpen}
          onOpenChange={(open) => {
            setMsAzureDialogOpen(open);
            if (!open) {
              setConnectorToConfig(null);
              setSelectedConnectionId(null);
            }
          }}
          connector={connectorToConfig}
          connectionId={
            selectedConnectionId ?? (connectorToConfig ? connectionIds[connectorToConfig.id] : null)
          }
          connectorDetails={
            connectorToConfig
              ? connectorDetails[connectorToConfig.id] || null
              : null
          }
          onConfigurationComplete={handleConfigurationComplete}
          onConnectorDelete={handleConnectorDelete}
          onVerifySuccess={() => {
            setNotifyUserEmailDialogOpen(true);
          }}
        />

        {/* JIRA Cloud Configuration Dialog */}
        <JiraCloudConfig
          open={jiraCloudDialogOpen}
          onOpenChange={(open) => {
            setJiraCloudDialogOpen(open);
            if (!open) {
              setConnectorToConfig(null);
              setSelectedConnectionId(null);
            }
          }}
          connector={connectorToConfig}
          connectionId={
            selectedConnectionId ?? (connectorToConfig ? connectionIds[connectorToConfig.id] : null)
          }
          connectorDetails={
            connectorToConfig
              ? connectorDetails[connectorToConfig.id] || null
              : null
          }
          onConfigurationComplete={handleConfigurationComplete}
          onConnectorDelete={handleConnectorDelete}
        />

        {/* JIRA Automation Configuration Dialog */}
        <JiraAutomationConfig
          open={jiraAutomationDialogOpen}
          onOpenChange={(open) => {
            setJiraAutomationDialogOpen(open);
            if (!open) {
              setConnectorToConfig(null);
              setSelectedConnectionId(null);
            }
          }}
          connector={connectorToConfig}
          connectionId={
            selectedConnectionId ?? (connectorToConfig ? connectionIds[connectorToConfig.id] : null)
          }
          connectorDetails={
            connectorToConfig
              ? connectorDetails[connectorToConfig.id] || null
              : null
          }
          onConfigurationComplete={handleConfigurationComplete}
          onConnectorDelete={handleConnectorDelete}
        />

        {/* JIRA Update Token Dialog (when token expired) */}
        <JiraUpdateTokenDialog
          open={jiraUpdateTokenDialogOpen}
          onOpenChange={(open) => {
            setJiraUpdateTokenDialogOpen(open);
            if (!open) {
              setConnectorToConfig(null);
              setSelectedConnectionId(null);
            }
          }}
          connectionId={
            connectorToConfig?.id === "jira-automation"
              ? selectedConnectionId ?? connectionIds["jira-automation"] ?? null
              : null
          }
          connectorDetails={
            connectorToConfig?.id === "jira-automation"
              ? connectorDetails["jira-automation"] ?? null
              : null
          }
          onSuccess={handleJiraUpdateTokenSuccess}
        />

        {/* PeopleSoft / Oracle ERP Configuration Dialog */}
        <PeopleSoftConfig
          open={peopleSoftDialogOpen}
          onOpenChange={(open) => {
            setPeopleSoftDialogOpen(open);
            if (!open) {
              setConnectorToConfig(null);
              setSelectedConnectionId(null);
            }
          }}
          connector={connectorToConfig}
          connectionId={
            selectedConnectionId ?? (connectorToConfig ? connectionIds[connectorToConfig.id] : null)
          }
          connectorDetails={
            connectorToConfig
              ? connectorDetails[connectorToConfig.id] || null
              : null
          }
          dcaaConnectorDetails={connectorDetails["peoplesoft-dcaa"] ?? null}
          dcaaConnectionId={connectionIds["peoplesoft-dcaa"] ?? null}
          onConfigurationComplete={handleConfigurationComplete}
          onConnectorDelete={handleConnectorDelete}
        />

        {/* ServiceNow Configuration Dialog */}
        <ServiceNowConfig
          open={servicenowDialogOpen}
          onOpenChange={(open) => {
            setServicenowDialogOpen(open);
            if (!open) {
              setConnectorToConfig(null);
              setSelectedConnectionId(null);
            }
          }}
          connector={connectorToConfig}
          connectionId={
            selectedConnectionId ?? (connectorToConfig ? connectionIds[connectorToConfig.id] : null)
          }
          connectorDetails={
            connectorToConfig
              ? connectorDetails[connectorToConfig.id] || null
              : null
          }
          onConfigurationComplete={handleConfigurationComplete}
          onConnectorDelete={handleConnectorDelete}
        />

        {/* Generic Configuration Dialog (for other connectors) */}
        <ConnectorConfigurationDialog
          open={configurationDialogOpen}
          onOpenChange={(open) => {
            setConfigurationDialogOpen(open);
            if (!open) {
              setAwsExternalIdData(null);
              setConnectorToConfig(null);
              setSelectedConnectionId(null);
              setUpdateCredentialsMode(false);
            }
          }}
          connector={connectorToConfig}
          connectionId={
            selectedConnectionId ?? (connectorToConfig ? connectionIds[connectorToConfig.id] : null)
          }
          connectorDetails={
            connectorToConfig
              ? connectorDetails[connectorToConfig.id] || null
              : null
          }
          onConfigurationComplete={handleConfigurationComplete}
          onConnectorDelete={handleConnectorDelete}
          isUpdateCredentialsMode={updateCredentialsMode}
          awsExternalIdData={awsExternalIdData}
          isLoadingExternalId={isLoadingExternalId}
        />

        {/* Notify User Email Dialog (for Teams connector after verify) */}
        <NotifyUserEmailDialog
          open={notifyUserEmailDialogOpen}
          onOpenChange={setNotifyUserEmailDialogOpen}
          userId={userId}
          onSuccess={() => {
            // Optionally refetch connector data or show success message
          }}
        />

        {/* Adobe PDF Integration Dialog */}
        <AdobePDFIntegrationDialog
          open={adobePdfDialogOpen}
          onOpenChange={setAdobePdfDialogOpen}
        />

        {/* Power BI Integration Dialog */}
        <PowerBIIntegrationDialog
          open={powerBiDialogOpen}
          onOpenChange={setPowerBiDialogOpen}
        />

        {/* Claude Integration Dialog */}
        <ClaudeIntegrationDialog
          open={claudeDialogOpen}
          onOpenChange={setClaudeDialogOpen}
        />

        {/* OpenAI Integration Dialog */}
        <OpenAIIntegrationDialog
          open={openaiDialogOpen}
          onOpenChange={setOpenaiDialogOpen}
        />

        {/* Gemma Integration Dialog */}
        <GemmaIntegrationDialog
          open={gemmaDialogOpen}
          onOpenChange={setGemmaDialogOpen}
        />

        {/* DCAA checked queries modal (PeopleSoft Production DCAA connector) */}
        <DcaaQueriesModal
          open={dcaaQueriesModalOpen}
          onOpenChange={setDcaaQueriesModalOpen}
          connectionDetails={connectorDetails["peoplesoft-dcaa"] ?? null}
        />

        {/* Payment Success Dialog */}
        <PaymentSuccessDialog
          isOpen={showPaymentSuccessDialog}
          onClose={() => setShowPaymentSuccessDialog(false)}
        />
        <PaymentFailedDialog
          isOpen={showPaymentFailedDialog}
          onClose={() => setShowPaymentFailedDialog(false)}
          variant={paymentFailedVariant}
        />
      </div>
    </div>
  );
}
