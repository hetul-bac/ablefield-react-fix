import { useState, useEffect } from "react";
import { Card } from "../../ui/card";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Globe } from "lucide-react";
import {
  showSuccessToast,
  showErrorToast,
} from "../../../lib/toast-notifications";
import { useCreateMicrosoftGraphConnection } from "../../../hooks/useMicrosoftGraph";
import { ConnectorSideDialog } from "./ConnectorSideDialog";
import {
  useDeleteConnector,
  getConnectorApiPath,
} from "../../../hooks/useDeleteConnector";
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

interface MicrosoftAzureConfigProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  connector: Connector | null;
  connectionId?: string | null;
  connectorDetails?: ConnectorConnection["details"] | null;
  onConfigurationComplete: (connectorId: string, config: any) => void;
  onConnectorDelete?: (connectorId: string) => void;
  onVerifySuccess?: () => void;
}

export function MicrosoftAzureConfig({
  open,
  onOpenChange,
  connector,
  connectionId,
  connectorDetails,
  onConfigurationComplete,
  onConnectorDelete,
  onVerifySuccess,
}: MicrosoftAzureConfigProps) {
  const [isConfiguring, setIsConfiguring] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Form state (no sender_email – API uses noreply@yourcompany.com for Azure)
  const [formData, setFormData] = useState({
    client_id: "",
    client_secret: "",
    tenant_id: "",
    verify_immediately: true,
  });

  // Mutations
  const createMicrosoftGraphMutation = useCreateMicrosoftGraphConnection();
  const deleteConnectorMutation = useDeleteConnector();

  // Pre-fill form from connectorDetails when available
  useEffect(() => {
    if (connectorDetails && open) {
      setFormData({
        client_id: connectorDetails.client_id || "",
        client_secret: connectorDetails.client_secret ? "••••••••••••••••" : "",
        tenant_id: connectorDetails.tenant_id || "",
        verify_immediately: true,
      });
    } else if (!open) {
      setFormData({
        client_id: "",
        client_secret: "",
        tenant_id: "",
        verify_immediately: true,
      });
      setShowDeleteConfirm(false);
      setIsDeleting(false);
    }
  }, [connectorDetails, open]);

  const handleSave = async () => {
    if (!connector) return;

    if (!formData.client_id.trim()) {
      showErrorToast("Please enter the Client ID");
      return;
    }
    if (!formData.client_secret.trim()) {
      showErrorToast("Please enter the Client Secret");
      return;
    }
    if (!formData.tenant_id.trim()) {
      showErrorToast("Please enter the Tenant ID");
      return;
    }

    setIsConfiguring(true);

    try {
      const response = await createMicrosoftGraphMutation.mutateAsync({
        client_id: formData.client_id,
        client_secret: formData.client_secret,
        tenant_id: formData.tenant_id,
        sender_email: "noreply@yourcompany.com",
        connection_name: "microsoft_azure",
        verify_immediately: formData.verify_immediately,
        connector_type: "azur_hipaa",
      });

      if (response.success) {
        showSuccessToast(`${connector.name} configured successfully!`);
        onConfigurationComplete(connector.id, {
          ...formData,
          sender_email: "noreply@yourcompany.com",
          connection_name: "microsoft_azure",
          connection_id:
            response.connection_id || response.connector?.connector_id,
        });

        // Check if verification was successful from the response
        const isVerificationSuccessful =
          response.verification?.success === true ||
          response.microsoft_graph_connection?.verified === true ||
          response.microsoft_graph_connection?.verification_status ===
            "success" ||
          response.connector?.connection_status === "verified";

        // If verify_immediately is true and verification is successful, open the dialog
        if (formData.verify_immediately && isVerificationSuccessful) {
          onVerifySuccess?.();
        }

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
      title='Microsoft Azure / Microsoft 365 Configuration'
      description='Configure Microsoft Graph API connection for Azure AD and Microsoft 365 integration'
      isConfiguring={isConfiguring}
      onSave={handleSave}
      onSkip={handleSkip}
      showDelete={isConnected}
      isDeleting={isDeleting}
      showDeleteConfirm={showDeleteConfirm}
      onDeleteClick={() => setShowDeleteConfirm(true)}
      onDeleteConfirm={handleDelete}
      onDeleteCancel={() => setShowDeleteConfirm(false)}
    >
      <div className='px-6 pt-4 pb-4'>
        <Card className='p-4 border-2 border-blue-500/30 bg-gradient-to-br from-blue-500/5 to-transparent'>
          <div className='flex items-center gap-2 mb-4'>
            <Globe className='h-5 w-5 text-blue-500' />
            <h4 className='font-medium text-brand-blue dark:text-white'>
              Microsoft Graph Configuration
            </h4>
          </div>

          <div className='space-y-4'>
            {/* Client ID */}
            <div className='space-y-1.5'>
              <Label
                htmlFor='client-id'
                className='text-sm font-medium text-brand-blue dark:text-white'
              >
                Application (Client) ID <span className='text-red-500'>*</span>
              </Label>
              <Input
                id='client-id'
                value={formData.client_id}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    client_id: e.target.value,
                  }))
                }
                placeholder='xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx'
                className='font-mono text-sm'
                disabled={isConnected}
              />
              <p className='text-xs text-muted-foreground'>
                Azure AD Application (client) ID from the Overview page
              </p>
            </div>

            {/* Client Secret */}
            <div className='space-y-1.5'>
              <Label
                htmlFor='client-secret'
                className='text-sm font-medium text-brand-blue dark:text-white'
              >
                Client Secret <span className='text-red-500'>*</span>
              </Label>
              <Input
                id='client-secret'
                type='password'
                value={formData.client_secret}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    client_secret: e.target.value,
                  }))
                }
                placeholder='Enter your client secret'
                className='font-mono text-sm'
                disabled={isConnected}
              />
              <p className='text-xs text-muted-foreground'>
                Client secret value from Certificates & secrets
              </p>
            </div>

            {/* Tenant ID */}
            <div className='space-y-1.5'>
              <Label
                htmlFor='tenant-id'
                className='text-sm font-medium text-brand-blue dark:text-white'
              >
                Directory (Tenant) ID <span className='text-red-500'>*</span>
              </Label>
              <Input
                id='tenant-id'
                value={formData.tenant_id}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    tenant_id: e.target.value,
                  }))
                }
                placeholder='xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx'
                className='font-mono text-sm'
                disabled={isConnected}
              />
              <p className='text-xs text-muted-foreground'>
                Azure AD Directory (tenant) ID from the Overview page
              </p>
            </div>

            {/* Verify Immediately Checkbox */}
            <div className='flex items-center gap-3 pt-2'>
              <input
                id='azure-verify-immediately'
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
                htmlFor='azure-verify-immediately'
                className='text-sm text-foreground cursor-pointer'
              >
                Verify connection immediately
              </Label>
            </div>
          </div>
        </Card>
      </div>
    </ConnectorSideDialog>
  );
}
