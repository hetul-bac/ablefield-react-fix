import { useState, useEffect } from "react";
import { Card } from "../../ui/card";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Globe } from "lucide-react";
import {
  showSuccessToast,
  showErrorToast,
  showJiraErrorToast,
} from "../../../lib/toast-notifications";
import { useCreateJiraCloudConnection } from "../../../hooks/useJiraCloud";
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

interface JiraCloudConfigProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  connector: Connector | null;
  connectionId?: string | null;
  connectorDetails?: ConnectorConnection["details"] | null;
  onConfigurationComplete: (connectorId: string, config: any) => void;
  onConnectorDelete?: (connectorId: string) => void;
}

export function JiraCloudConfig({
  open,
  onOpenChange,
  connector,
  connectionId,
  connectorDetails,
  onConfigurationComplete,
  onConnectorDelete,
}: JiraCloudConfigProps) {
  const [isConfiguring, setIsConfiguring] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Form state (connection_name is fixed and sent in request, not shown in UI)
  const [formData, setFormData] = useState({
    base_url: "",
    email: "",
    api_token: "",
    verify_immediately: true,
  });

  // Mutations
  const createJiraCloudMutation = useCreateJiraCloudConnection();
  const deleteConnectorMutation = useDeleteConnector();

  // Pre-fill form from connectorDetails when available
  useEffect(() => {
    if (connectorDetails && open) {
      setFormData({
        base_url: connectorDetails.server_url || connectorDetails.base_url || "",
        email: connectorDetails.email || "",
        api_token: connectorDetails.api_token ? "••••••••••••••••" : "", // Mask API token
        verify_immediately: true,
      });
    } else if (!open) {
      setFormData({
        base_url: "",
        email: "",
        api_token: "",
        verify_immediately: true,
      });
      setShowDeleteConfirm(false);
      setIsDeleting(false);
    }
  }, [connectorDetails, open]);

  const handleSave = async () => {
    if (!connector) return;

    if (!formData.base_url.trim()) {
      showErrorToast("Please enter the Base URL");
      return;
    }
    if (!formData.email.trim()) {
      showErrorToast("Please enter the Email");
      return;
    }
    if (!formData.api_token.trim()) {
      showErrorToast("Please enter the API Token");
      return;
    }

    setIsConfiguring(true);

    try {
      const response = await createJiraCloudMutation.mutateAsync({
        base_url: formData.base_url,
        email: formData.email,
        api_token: formData.api_token,
        connection_name: "jira_cloud", // Fixed name, not configurable in UI
        verify_immediately: formData.verify_immediately,
      });

      if (response.success) {
        showSuccessToast(`${connector.name} configured successfully!`);
        onConfigurationComplete(connector.id, {
          ...formData,
          connection_name: "jira_cloud",
          connection_id: response.connection_id,
        });
        onOpenChange(false);
      } else {
        showJiraErrorToast(response, "Failed to create connection");
      }
    } catch (error: unknown) {
      const data = (error as { response?: { data?: unknown } })?.response?.data;
      showJiraErrorToast(
        data as Parameters<typeof showJiraErrorToast>[0],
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
      title='JIRA Cloud Configuration'
      description='Configure JIRA Cloud connection for project management'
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
              JIRA Cloud Configuration
            </h4>
          </div>

          <div className='space-y-4'>
            {/* Base URL */}
            <div className='space-y-1.5'>
              <Label
                htmlFor='jira-base-url'
                className='text-sm font-medium text-brand-blue dark:text-white'
              >
                Base URL <span className='text-red-500'>*</span>
              </Label>
              <Input
                id='jira-base-url'
                value={formData.base_url}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, base_url: e.target.value }))
                }
                placeholder='https://yourcompany.atlassian.net/'
                className='text-sm'
                disabled={isConnected}
              />
              <p className='text-xs text-muted-foreground'>
                Your JIRA Cloud instance URL
              </p>
            </div>

            {/* Email */}
            <div className='space-y-1.5'>
              <Label
                htmlFor='jira-email'
                className='text-sm font-medium text-brand-blue dark:text-white'
              >
                Email <span className='text-red-500'>*</span>
              </Label>
              <Input
                id='jira-email'
                type='email'
                value={formData.email}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, email: e.target.value }))
                }
                placeholder='user@yourcompany.com'
                className='text-sm'
                disabled={isConnected}
              />
              <p className='text-xs text-muted-foreground'>
                Email address associated with your JIRA account
              </p>
            </div>

            {/* API Token */}
            <div className='space-y-1.5'>
              <Label
                htmlFor='jira-api-token'
                className='text-sm font-medium text-brand-blue dark:text-white'
              >
                API Token <span className='text-red-500'>*</span>
              </Label>
              <Input
                id='jira-api-token'
                type='password'
                value={formData.api_token}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    api_token: e.target.value,
                  }))
                }
                placeholder='Enter your JIRA API token'
                className='font-mono text-sm'
                disabled={isConnected}
              />
              <p className='text-xs text-muted-foreground'>
                API token generated from your Atlassian account settings
              </p>
            </div>

            {/* Verify Immediately Checkbox */}
            <div className='flex items-center gap-3 pt-2'>
              <input
                id='jira-verify-immediately'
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
                htmlFor='jira-verify-immediately'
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
