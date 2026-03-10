import { useState, useEffect } from "react";
import { Card } from "../../ui/card";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Button } from "../../ui/button";
import {
  Key,
  Copy,
  CheckCircle2,
  FileText,
  Shield,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "../../ui/badge";
import {
  showSuccessToast,
  showErrorToast,
} from "../../../lib/toast-notifications";
import { copyToClipboard as copyToClipboardUtil } from "../../utils/clipboard";
import { ConnectorSideDialog } from "./ConnectorSideDialog";
import {
  useDeleteConnector,
  getConnectorApiPath,
} from "../../../hooks/useDeleteConnector";
import {
  useCreateGitHubConnection,
  useUpdateGitHubConnection,
  type GitHubInstallation,
} from "../../../hooks/useGitHubConnection";
import { useAppDispatch } from "../../../store/hooks";
import { clearGitHubConnectionExpired } from "../../../store/slices/githubConnectorSlice";
import githubSteps from "./github-steps.json";
import type { ConnectorConnection } from "../../../hooks/useConnectorData";

interface Connector {
  id: string;
  name: string;
  description: string;
  logo: string;
  logoType: "image" | "text" | "icon";
  category: string;
  connected?: boolean;
}

interface GitHubConfigProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  connector: Connector | null;
  connectionId?: string | null;
  connectorDetails?: ConnectorConnection["details"] | null;
  onConfigurationComplete: (connectorId: string, config: any) => void;
  onConnectorDelete?: (connectorId: string) => void;
  /** When true, show update-credentials form (e.g. after expired .pem) and call PATCH instead of create */
  isUpdateCredentialsMode?: boolean;
}

export function GitHubConfig({
  open,
  onOpenChange,
  connector,
  connectionId,
  connectorDetails,
  onConfigurationComplete,
  onConnectorDelete,
  isUpdateCredentialsMode = false,
}: GitHubConfigProps) {
  const dispatch = useAppDispatch();
  const [isConfiguring, setIsConfiguring] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isFetchingApps, setIsFetchingApps] = useState(false);
  const [installations, setInstallations] = useState<GitHubInstallation[]>([]);
  const [selectedInstallation, setSelectedInstallation] =
    useState<GitHubInstallation | null>(null);
  const [step, setStep] = useState<"fetch" | "select" | "configure" | "update">("fetch");

  // Form state
  const [formData, setFormData] = useState({
    app_id: "",
    connection_name: "",
    installation_id: "",
    private_key: "",
    verify_immediately: true,
  });
  const [privateKeyFileName, setPrivateKeyFileName] = useState<string>("");
  const [privateKeyFile, setPrivateKeyFile] = useState<File | null>(null);

  // Mutations
  const deleteConnectorMutation = useDeleteConnector();
  const createGitHubConnectionMutation = useCreateGitHubConnection();
  const updateGitHubConnectionMutation = useUpdateGitHubConnection();

  // Pre-fill form from connectorDetails when available
  useEffect(() => {
    if (connectorDetails && open) {
      setFormData((prev) => ({
        ...prev,
        app_id: String(connectorDetails.app_id ?? prev.app_id ?? ""),
        installation_id: String(connectorDetails.installation_id ?? prev.installation_id ?? ""),
        connection_name:
          (connectorDetails as { connection_name?: string }).connection_name ?? prev.connection_name ?? "",
        verify_immediately: true,
      }));
    }
  }, [connectorDetails, open]);

  // When opening for an existing connection, show update step (so "Update credentials" is visible, not "Fetch Connected Apps")
  useEffect(() => {
    if (open && connectionId) {
      if (isUpdateCredentialsMode) {
        setStep("update");
      } else if (connector?.connected || connectionId) {
        // Connected: show update credentials form by default so user can update .pem / App ID / Installation ID
        setStep("update");
      }
    }
  }, [open, isUpdateCredentialsMode, connectionId, connector?.connected]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      setFormData({
        app_id: "",
        connection_name: "",
        installation_id: "",
        private_key: "",
        verify_immediately: true,
      });
      setPrivateKeyFileName("");
      setPrivateKeyFile(null);
      setShowDeleteConfirm(false);
      setIsDeleting(false);
      setInstallations([]);
      setSelectedInstallation(null);
      setStep("fetch");
      setIsFetchingApps(false);
    }
  }, [open]);

  const copyToClipboard = async (text: string) => {
    if (!text?.trim()) return;
    const ok = await copyToClipboardUtil(text);
    if (ok) showSuccessToast("Copied to clipboard");
    else showErrorToast("Failed to copy. Please select and copy manually.");
  };

  const handlePrivateKeyFileChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type (should be .pem file)
    if (!file.name.endsWith(".pem") && !file.name.endsWith(".key")) {
      showErrorToast("Please select a .pem or .key file");
      return;
    }

    // Store the file object directly
    setPrivateKeyFile(file);
    setPrivateKeyFileName(file.name);
    showSuccessToast("Private key file selected successfully");
  };

  const handleFetchApps = async () => {
    if (!connector) return;

    // Validate required fields before fetching
    if (!formData.app_id.trim()) {
      showErrorToast("Please enter the App ID");
      return;
    }
    if (!privateKeyFile) {
      showErrorToast("Please select the Private Key file");
      return;
    }

    setIsFetchingApps(true);

    try {
      const response = await createGitHubConnectionMutation.mutateAsync({
        app_id: formData.app_id,
        private_key: privateKeyFile,
        installation_id: null,
        verify_immediately: formData.verify_immediately,
      });

      if (response.success && response.installations) {
        setInstallations(response.installations);
        if (response.installations.length > 0) {
          setStep("select");
        } else {
          showErrorToast(
            "No connected GitHub installations found. Please install the app first."
          );
        }
      } else {
        showErrorToast(response.message || "Failed to fetch installations");
      }
    } catch (error) {
      showErrorToast(
        error instanceof Error
          ? error.message
          : "Failed to fetch connected apps"
      );
    } finally {
      setIsFetchingApps(false);
    }
  };

  const handleSelectInstallation = (installation: GitHubInstallation) => {
    setSelectedInstallation(installation);
    setStep("configure");
  };

  const handleSave = async () => {
    if (!connector) return;

    if (!selectedInstallation) {
      showErrorToast("Please select a GitHub installation first");
      return;
    }

    if (!formData.app_id.trim()) {
      showErrorToast("Please enter the App ID");
      return;
    }
    if (!privateKeyFile) {
      showErrorToast("Please select the Private Key file");
      return;
    }

    setIsConfiguring(true);

    try {
      const response = await createGitHubConnectionMutation.mutateAsync({
        app_id: formData.app_id,
        private_key: privateKeyFile,
        installation_id: selectedInstallation.id,
        verify_immediately: formData.verify_immediately,
      });

      if (response.success) {
        showSuccessToast(`${connector.name} configured successfully!`);
        onConfigurationComplete(connector.id, {
          ...formData,
          installation_id: selectedInstallation.id,
          connection_id: response.connection_id,
        });
        onOpenChange(false);
      } else {
        showErrorToast(response.message || "Failed to create connection");
      }
    } catch (error) {
      showErrorToast(
        error instanceof Error ? error.message : "Failed to create connection"
      );
    } finally {
      setIsConfiguring(false);
    }
  };

  const handleSkip = () => {
    onOpenChange(false);
  };

  const handleUpdateCredentials = async () => {
    if (!connector || !connectionId) {
      showErrorToast("Connection ID not available");
      return;
    }
    const hasName = formData.connection_name.trim() !== "";
    const hasAppId = formData.app_id.trim() !== "";
    const hasInstallId = formData.installation_id.trim() !== "";
    const hasKey = privateKeyFile != null;
    if (!hasName && !hasAppId && !hasInstallId && !hasKey) {
      showErrorToast(
        "Provide at least one: connection name, App ID, Installation ID, or a new .pem file."
      );
      return;
    }

    setIsConfiguring(true);
    try {
      const payload: {
        connection_name?: string;
        app_id?: string;
        installation_id?: string;
        private_key?: File | null;
      } = {};
      if (hasName) payload.connection_name = formData.connection_name.trim();
      if (hasAppId) payload.app_id = formData.app_id.trim();
      if (hasInstallId) payload.installation_id = formData.installation_id.trim();
      if (hasKey) payload.private_key = privateKeyFile;

      const response = await updateGitHubConnectionMutation.mutateAsync({
        connectorId: connectionId,
        payload,
      });

      if (response.success) {
        dispatch(clearGitHubConnectionExpired(connectionId));
        showSuccessToast("GitHub connection updated successfully.");
        onConfigurationComplete(connector.id, { connection_id: connectionId });
        onOpenChange(false);
      } else {
        showErrorToast(
          response.error ||
            response.message ||
            "Failed to update GitHub connection. Check your App ID, Installation ID, and private key."
        );
      }
    } catch (error: any) {
      const msg =
        error?.response?.data?.error ||
        error?.response?.data?.message ||
        (error instanceof Error ? error.message : "Failed to update connection");
      showErrorToast(msg);
      if (error?.response?.data?.details) {
        showErrorToast(String(error.response.data.details));
      }
    } finally {
      setIsConfiguring(false);
    }
  };

  const handleDelete = async () => {
    if (!connector || !connectionId) {
      showErrorToast("Connection ID not available");
      setShowDeleteConfirm(false);
      return;
    }

    setIsDeleting(true);

    try {
      const connectorType = getConnectorApiPath(connector.id);
      const response = await deleteConnectorMutation.mutateAsync({
        connectorType,
        connectionId,
      });

      if (response.success) {
        showSuccessToast(`${connector.name} deleted successfully!`);
        onConnectorDelete?.(connector.id);
        onOpenChange(false);
      } else {
        showErrorToast(response.message || "Failed to delete connector");
      }
    } catch (error) {
      showErrorToast(
        error instanceof Error ? error.message : "Failed to delete connector"
      );
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  if (!connector) return null;

  const isConnected = connector.connected || !!connectionId;

  return (
    <ConnectorSideDialog
      open={open}
      onOpenChange={onOpenChange}
      connector={connector}
      title='GitHub Configuration'
      description='Configure GitHub App connection for code repository access'
      isConfiguring={isConfiguring || isFetchingApps}
      onSave={
        step === "update"
          ? handleUpdateCredentials
          : step === "fetch"
          ? handleFetchApps
          : step === "configure"
          ? handleSave
          : () => {} // No action for select step
      }
      onSkip={handleSkip}
      saveButtonLabel={
        step === "update"
          ? "Update credentials"
          : step === "fetch"
          ? "Fetch Connected Apps"
          : step === "select"
          ? "Select an Installation Above"
          : "Save Configuration"
      }
      saveButtonDisabled={step === "select" && !selectedInstallation}
      showDelete={isConnected}
      isDeleting={isDeleting}
      showDeleteConfirm={showDeleteConfirm}
      onDeleteClick={() => setShowDeleteConfirm(true)}
      onDeleteConfirm={handleDelete}
      onDeleteCancel={() => setShowDeleteConfirm(false)}
    >
      <div className='px-6 pt-4'>
        <Card className='p-4 border-2 border-brand-teal/30 bg-gradient-to-br from-brand-teal/5 to-transparent'>
          <div className='flex items-center gap-2 mb-3'>
            <Key className='h-5 w-5 text-brand-teal' />
            <h4 className='font-medium text-brand-blue dark:text-white'>
              GitHub Configuration Setup
            </h4>
          </div>

          <div className='space-y-4'>
            {/* Setup Steps (hidden in update-credentials mode) */}
            {step !== "update" && (
            <div className='space-y-2'>
              <Label className='text-xs text-muted-foreground'>
                Setup Instructions
              </Label>
              <div className='space-y-3 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg border'>
                {githubSteps.steps.map((stepItem) => (
                  <div key={stepItem.number} className='flex items-start gap-2'>
                    <div className='flex-shrink-0 w-6 h-6 rounded-full bg-brand-teal/20 text-brand-teal flex items-center justify-center text-xs font-medium'>
                      {stepItem.number}
                    </div>
                    <div className='flex-1'>
                      <p className='text-sm text-foreground pt-0.5 font-medium mb-1.5'>
                        {stepItem.title}
                      </p>
                      {stepItem.subPoints && stepItem.subPoints.length > 0 && (
                        <ul className='list-disc list-inside space-y-1 ml-2 text-sm text-foreground/90'>
                          {stepItem.subPoints.map((point, index) => (
                            <li key={index}>{point}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            )}

            {/* Update credentials (expired .pem or re-verify) */}
            {step === "update" && (
              <div className='space-y-4 pt-2 border-t'>
                <div className='space-y-2'>
                  <Label className='text-sm font-medium text-brand-blue dark:text-white'>
                    Update GitHub App credentials
                  </Label>
                  <p className='text-xs text-muted-foreground'>
                    Your private key (.pem) may have expired or credentials may need re-verification.
                    Upload a new .pem file and optionally update App ID or Installation ID.
                  </p>
                </div>
                <div className='space-y-1.5'>
                  <Label htmlFor='update-connection-name' className='text-sm font-medium text-brand-blue dark:text-white'>
                    Connection name (optional)
                  </Label>
                  <Input
                    id='update-connection-name'
                    value={formData.connection_name}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, connection_name: e.target.value }))
                    }
                    placeholder='My GitHub connection'
                    className='font-mono text-sm'
                  />
                </div>
                <div className='space-y-1.5'>
                  <Label htmlFor='update-app-id' className='text-sm font-medium text-brand-blue dark:text-white'>
                    App ID
                  </Label>
                  <Input
                    id='update-app-id'
                    value={formData.app_id}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, app_id: e.target.value }))
                    }
                    placeholder='123456'
                    className='font-mono text-sm'
                  />
                </div>
                <div className='space-y-1.5'>
                  <Label htmlFor='update-installation-id' className='text-sm font-medium text-brand-blue dark:text-white'>
                    Installation ID
                  </Label>
                  <Input
                    id='update-installation-id'
                    value={formData.installation_id}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, installation_id: e.target.value }))
                    }
                    placeholder='12345678'
                    className='font-mono text-sm'
                  />
                </div>
                <div className='space-y-1.5'>
                  <Label htmlFor='update-private-key' className='text-sm font-medium text-brand-blue dark:text-white'>
                    New private key (.pem)
                  </Label>
                  <div className='flex items-center gap-2'>
                    <label
                      htmlFor='update-private-key'
                      className='flex-1 cursor-pointer'
                    >
                      <div className='flex items-center gap-2 px-3 py-2 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-md transition-colors hover:border-brand-teal/50'>
                        <FileText className='h-4 w-4 text-muted-foreground' />
                        <span className='text-sm text-muted-foreground'>
                          {privateKeyFileName || "Select new .pem file"}
                        </span>
                      </div>
                    </label>
                    <input
                      id='update-private-key'
                      type='file'
                      accept='.pem,.key'
                      onChange={handlePrivateKeyFileChange}
                      className='hidden'
                    />
                    {privateKeyFileName && (
                      <Button
                        type='button'
                        variant='outline'
                        size='sm'
                        onClick={() => {
                          setPrivateKeyFile(null);
                          setPrivateKeyFileName("");
                          const el = document.getElementById("update-private-key") as HTMLInputElement;
                          if (el) el.value = "";
                        }}
                        className='shrink-0'
                      >
                        Clear
                      </Button>
                    )}
                  </div>
                  <p className='text-xs text-muted-foreground'>
                    Upload a new .pem if your key has expired. At least one of connection name, App ID, Installation ID, or new .pem is required.
                  </p>
                </div>
              </div>
            )}

            {/* Step 1: Enter Credentials and Fetch Connected Apps */}
            {step === "fetch" && (
              <div className='space-y-4 pt-2 border-t'>
                <div className='space-y-2'>
                  <Label className='text-sm font-medium text-brand-blue dark:text-white'>
                    Step 1: Enter GitHub App Credentials
                  </Label>
                  <p className='text-xs text-muted-foreground'>
                    Enter your App ID and Private Key, then click the button to
                    fetch all connected GitHub apps from your account.
                  </p>
                </div>

                {/* App ID Input */}
                <div className='space-y-1.5'>
                  <Label
                    htmlFor='github-app-id-fetch'
                    className='text-sm font-medium text-brand-blue dark:text-white'
                  >
                    App ID <span className='text-red-500'>*</span>
                  </Label>
                  <div className='flex items-center gap-2'>
                    <Input
                      id='github-app-id-fetch'
                      value={formData.app_id}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          app_id: e.target.value,
                        }))
                      }
                      placeholder='123456'
                      className='font-mono text-sm'
                      disabled={isConnected}
                    />
                    <Button
                      type='button'
                      variant='outline'
                      size='sm'
                      onClick={() => copyToClipboard(formData.app_id)}
                      className='shrink-0'
                      disabled={!formData.app_id}
                    >
                      <Copy className='h-4 w-4' />
                    </Button>
                  </div>
                  <p className='text-xs text-muted-foreground'>
                    App ID from step 6 (shown at the top of your GitHub App
                    page)
                  </p>
                </div>

                {/* Private Key File Input */}
                <div className='space-y-1.5'>
                  <Label
                    htmlFor='github-private-key-fetch'
                    className='text-sm font-medium text-brand-blue dark:text-white'
                  >
                    Private Key <span className='text-red-500'>*</span>
                  </Label>
                  <div className='flex items-center gap-2'>
                    <label
                      htmlFor='github-private-key-fetch'
                      className={`flex-1 ${
                        isConnected
                          ? "cursor-not-allowed opacity-50"
                          : "cursor-pointer"
                      }`}
                    >
                      <div
                        className={`flex items-center gap-2 px-3 py-2 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-md transition-colors ${
                          isConnected ? "" : "hover:border-brand-teal/50"
                        }`}
                      >
                        <FileText className='h-4 w-4 text-muted-foreground' />
                        <span className='text-sm text-muted-foreground'>
                          {privateKeyFileName || "Select .pem file"}
                        </span>
                      </div>
                    </label>
                    <input
                      id='github-private-key-fetch'
                      type='file'
                      accept='.pem,.key'
                      onChange={handlePrivateKeyFileChange}
                      className='hidden'
                      disabled={isConnected}
                    />
                    {privateKeyFileName && (
                      <Button
                        type='button'
                        variant='outline'
                        size='sm'
                        onClick={() => {
                          setPrivateKeyFile(null);
                          setPrivateKeyFileName("");
                          // Reset file input
                          const fileInput = document.getElementById(
                            "github-private-key-fetch"
                          ) as HTMLInputElement;
                          if (fileInput) fileInput.value = "";
                        }}
                        className='shrink-0'
                      >
                        Clear
                      </Button>
                    )}
                  </div>
                  <div className='flex items-center justify-between'>
                    <p className='text-xs text-muted-foreground'>
                      Select the .pem file downloaded from step 7
                    </p>
                    {/* Show PEM file encryption status when connected */}
                    {connectorDetails &&
                      connectorDetails.is_pem_file_encrypted !== undefined && (
                        <div className='flex items-center gap-1.5'>
                          {connectorDetails.is_pem_file_encrypted ? (
                            <>
                              <ShieldCheck className='h-3.5 w-3.5 text-green-600 dark:text-green-400' />
                              <Badge className='bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-0 text-xs'>
                                Encrypted
                              </Badge>
                            </>
                          ) : (
                            <>
                              <Shield className='h-3.5 w-3.5 text-orange-600 dark:text-orange-400' />
                              <Badge className='bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-0 text-xs'>
                                Not Encrypted
                              </Badge>
                            </>
                          )}
                        </div>
                      )}
                  </div>
                </div>

                {/* Verify Immediately Checkbox */}
                <div className='flex items-center gap-3 pt-2'>
                  <input
                    id='github-verify-immediately-fetch'
                    type='checkbox'
                    checked={formData.verify_immediately}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        verify_immediately: e.target.checked,
                      }))
                    }
                    className='h-4 w-4 rounded border-gray-300 text-brand-blue focus:ring-brand-teal'
                    disabled={isConnected}
                  />
                  <Label
                    htmlFor='github-verify-immediately-fetch'
                    className='text-sm text-foreground cursor-pointer'
                  >
                    Verify connection immediately
                  </Label>
                </div>
              </div>
            )}

            {/* Step 2: Select Installation (or show connected installation as selected card) */}
            {(step === "select" && installations.length > 0) ||
            (isConnected && connectorDetails) ? (
              <div className='space-y-3 pt-2 border-t'>
                <div className='space-y-2'>
                  <Label className='text-sm font-medium text-brand-blue dark:text-white'>
                    Step 2: Select GitHub Installation
                  </Label>
                  <p className='text-xs text-muted-foreground'>
                    {isConnected && connectorDetails
                      ? "Connected GitHub installation:"
                      : "Select the GitHub installation you want to connect:"}
                  </p>
                </div>
                {isConnected && connectorDetails ? (
                  <Card className='p-3 border-brand-teal bg-brand-teal/10'>
                    <div className='flex items-center justify-between'>
                      <div className='flex-1'>
                        <p className='text-sm font-medium text-brand-blue dark:text-white'>
                          {connectorDetails.installation_account ??
                            connectorDetails.app_name ??
                            connectorDetails.app_slug ??
                            "GitHub App"}
                        </p>
                        {connectorDetails.installation_account_type != null && (
                          <p className='text-xs text-muted-foreground mt-1'>
                            Account Type:{" "}
                            {String(connectorDetails.installation_account_type)}
                          </p>
                        )}
                        {connectorDetails.installation_id != null && (
                          <p className='text-xs text-muted-foreground'>
                            Installation ID:{" "}
                            {String(connectorDetails.installation_id)}
                          </p>
                        )}
                        {connectorDetails.repository_selection != null && (
                          <p className='text-xs text-muted-foreground'>
                            Repository Selection:{" "}
                            {String(connectorDetails.repository_selection)}
                          </p>
                        )}
                      </div>
                      <CheckCircle2 className='h-5 w-5 text-brand-teal shrink-0' />
                    </div>
                  </Card>
                ) : (
                  <div className='space-y-2 max-h-60 overflow-y-auto'>
                    {installations.map((installation) => (
                      <Card
                        key={installation.id}
                        className={`p-3 cursor-pointer transition-all ${
                          selectedInstallation?.id === installation.id
                            ? "border-brand-teal bg-brand-teal/10"
                            : "border-gray-200 dark:border-gray-700 hover:border-brand-teal/50"
                        }`}
                        onClick={() => handleSelectInstallation(installation)}
                      >
                        <div className='flex items-center justify-between'>
                          <div className='flex-1'>
                            <p className='text-sm font-medium text-brand-blue dark:text-white'>
                              {installation.account}
                            </p>
                            <p className='text-xs text-muted-foreground mt-1'>
                              Account Type: {installation.account_type}
                            </p>
                            <p className='text-xs text-muted-foreground'>
                              Installation ID: {installation.id}
                            </p>
                            <p className='text-xs text-muted-foreground'>
                              Repository Selection:{" "}
                              {installation.repository_selection}
                            </p>
                          </div>
                          {selectedInstallation?.id === installation.id && (
                            <CheckCircle2 className='h-5 w-5 text-brand-teal' />
                          )}
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            ) : null}

            {/* Step 3: Configure Connection */}
            {step === "configure" && selectedInstallation && (
              <div className='space-y-4 pt-2 border-t'>
                <div className='space-y-2'>
                  <Label className='text-sm font-medium text-brand-blue dark:text-white'>
                    Step 3: Complete Configuration
                  </Label>
                  <p className='text-xs text-muted-foreground'>
                    Selected Installation: {selectedInstallation.account} (
                    {selectedInstallation.account_type}) - ID:{" "}
                    {selectedInstallation.id}
                  </p>
                </div>

                {/* App ID Input */}
                <div className='space-y-1.5'>
                  <Label
                    htmlFor='github-app-id'
                    className='text-sm font-medium text-brand-blue dark:text-white'
                  >
                    App ID <span className='text-red-500'>*</span>
                  </Label>
                  <div className='flex items-center gap-2'>
                    <Input
                      id='github-app-id'
                      value={formData.app_id}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          app_id: e.target.value,
                        }))
                      }
                      placeholder='123456'
                      className='font-mono text-sm'
                      disabled={isConnected}
                    />
                    <Button
                      type='button'
                      variant='outline'
                      size='sm'
                      onClick={() => copyToClipboard(formData.app_id)}
                      className='shrink-0'
                      disabled={!formData.app_id}
                    >
                      <Copy className='h-4 w-4' />
                    </Button>
                  </div>
                  <p className='text-xs text-muted-foreground'>
                    App ID from step 6 (shown at the top of your GitHub App
                    page)
                  </p>
                </div>

                {/* Private Key File Input */}
                <div className='space-y-1.5'>
                  <Label
                    htmlFor='github-private-key'
                    className='text-sm font-medium text-brand-blue dark:text-white'
                  >
                    Private Key <span className='text-red-500'>*</span>
                  </Label>
                  <div className='flex items-center gap-2'>
                    <label
                      htmlFor='github-private-key'
                      className={`flex-1 ${
                        isConnected
                          ? "cursor-not-allowed opacity-50"
                          : "cursor-pointer"
                      }`}
                    >
                      <div
                        className={`flex items-center gap-2 px-3 py-2 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-md transition-colors ${
                          isConnected ? "" : "hover:border-brand-teal/50"
                        }`}
                      >
                        <FileText className='h-4 w-4 text-muted-foreground' />
                        <span className='text-sm text-muted-foreground'>
                          {privateKeyFileName || "Select .pem file"}
                        </span>
                      </div>
                    </label>
                    <input
                      id='github-private-key'
                      type='file'
                      accept='.pem,.key'
                      onChange={handlePrivateKeyFileChange}
                      className='hidden'
                      disabled={isConnected}
                    />
                    {privateKeyFileName && (
                      <Button
                        type='button'
                        variant='outline'
                        size='sm'
                        onClick={() => {
                          setPrivateKeyFile(null);
                          setPrivateKeyFileName("");
                          // Reset file input
                          const fileInput = document.getElementById(
                            "github-private-key"
                          ) as HTMLInputElement;
                          if (fileInput) fileInput.value = "";
                        }}
                        className='shrink-0'
                      >
                        Clear
                      </Button>
                    )}
                  </div>
                  <div className='flex items-center justify-between'>
                    <p className='text-xs text-muted-foreground'>
                      Select the .pem file downloaded from step 7
                    </p>
                    {/* Show PEM file encryption status when connected */}
                    {connectorDetails &&
                      connectorDetails.is_pem_file_encrypted !== undefined && (
                        <div className='flex items-center gap-1.5'>
                          {connectorDetails.is_pem_file_encrypted ? (
                            <>
                              <ShieldCheck className='h-3.5 w-3.5 text-green-600 dark:text-green-400' />
                              <Badge className='bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-0 text-xs'>
                                Encrypted
                              </Badge>
                            </>
                          ) : (
                            <>
                              <Shield className='h-3.5 w-3.5 text-orange-600 dark:text-orange-400' />
                              <Badge className='bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-0 text-xs'>
                                Not Encrypted
                              </Badge>
                            </>
                          )}
                        </div>
                      )}
                  </div>
                </div>

                {/* Verify Immediately Checkbox */}
                <div className='flex items-center gap-3 pt-2'>
                  <input
                    id='github-verify-immediately'
                    type='checkbox'
                    checked={formData.verify_immediately}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        verify_immediately: e.target.checked,
                      }))
                    }
                    className='h-4 w-4 rounded border-gray-300 text-brand-blue focus:ring-brand-teal'
                    disabled={isConnected}
                  />
                  <Label
                    htmlFor='github-verify-immediately'
                    className='text-sm text-foreground cursor-pointer'
                  >
                    Verify connection immediately
                  </Label>
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>
    </ConnectorSideDialog>
  );
}
