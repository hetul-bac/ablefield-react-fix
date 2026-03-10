import { useState, useEffect } from "react";
import { useAppSelector } from "../../../store/hooks";
import { Card } from "../../ui/card";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Globe } from "lucide-react";
import {
  showSuccessToast,
  showErrorToast,
  showJiraErrorToast,
} from "../../../lib/toast-notifications";
import { ConnectorSideDialog } from "./ConnectorSideDialog";
import {
  useDeleteConnector,
  getConnectorApiPath,
} from "../../../hooks/useDeleteConnector";
import { useCreateJiraTicketConnection } from "../../../hooks/useJiraTicket";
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

interface JiraAutomationConfigProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  connector: Connector | null;
  connectionId?: string | null;
  connectorDetails?: ConnectorConnection["details"] | null;
  onConfigurationComplete: (connectorId: string, config: any) => void;
  onConnectorDelete?: (connectorId: string) => void;
}

export function JiraAutomationConfig({
  open,
  onOpenChange,
  connector,
  connectionId,
  connectorDetails,
  onConfigurationComplete,
  onConnectorDelete,
}: JiraAutomationConfigProps) {
  const [isConfiguring, setIsConfiguring] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Get organization ID and user ID from Redux
  const { userInfo } = useAppSelector((state) => state.user);
  const companyMembership = userInfo?.company_memberships?.[0];
  const organizationId = companyMembership?.id || companyMembership?.company_id || "";
  const userId = userInfo?.id || "";

  // Form state (connection_name is "jira_ticket", set in code only)
  const [formData, setFormData] = useState({
    server_url: "",
    email: "",
    api_token: "",
    verify_immediately: true,
  });

  // Mutations
  const deleteConnectorMutation = useDeleteConnector();
  const createJiraTicketMutation = useCreateJiraTicketConnection();

  // Pre-fill form from connectorDetails when available
  useEffect(() => {
    if (connectorDetails && open) {
      setFormData({
        server_url: connectorDetails.server_url || "",
        email: connectorDetails.email || "",
        api_token: connectorDetails.api_token ? "••••••••••••••••" : "", // Mask API token
        verify_immediately: true,
      });
    } else if (!open) {
      setFormData({
        server_url: "",
        email: "",
        api_token: "",
        verify_immediately: true,
      });
      setShowDeleteConfirm(false);
      setIsDeleting(false);
    }
  }, [connectorDetails, open, connector]);

  const handleSave = async () => {
    if (!connector) return;

    if (!formData.server_url.trim()) {
      showErrorToast("Please enter the Server URL");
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
      const response = await createJiraTicketMutation.mutateAsync({
        server_url: formData.server_url,
        email: formData.email,
        api_token: formData.api_token,
        connection_name: "jira_ticket",
        verify_immediately: formData.verify_immediately,
        organization_id: organizationId,
        created_by: userId,
      });

      if (response.success) {
        showSuccessToast(`${connector.name} configured successfully!`);
        onConfigurationComplete(connector.id, {
          ...formData,
          connection_name: "jira_ticket",
          connection_id: response.connection_id,
        });
        onOpenChange(false);
      } else {
        showJiraErrorToast(response, "Failed to configure connector");
      }
    } catch (error: unknown) {
      const data = (error as { response?: { data?: unknown } })?.response?.data;
      showJiraErrorToast(
        data as Parameters<typeof showJiraErrorToast>[0],
        error instanceof Error ? error.message : "Failed to configure connector"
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
      title='JIRA Automation Configuration'
      description='Configure JIRA automation for automatic ticket creation'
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
              JIRA Automation Configuration
            </h4>
          </div>

          <div className='space-y-4'>
            {/* Server URL */}
            <div className='space-y-1.5'>
              <Label
                htmlFor='jira-auto-server-url'
                className='text-sm font-medium text-brand-blue dark:text-white'
              >
                Server URL <span className='text-red-500'>*</span>
              </Label>
              <Input
                id='jira-auto-server-url'
                value={formData.server_url}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    server_url: e.target.value,
                  }))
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
                htmlFor='jira-auto-email'
                className='text-sm font-medium text-brand-blue dark:text-white'
              >
                Email <span className='text-red-500'>*</span>
              </Label>
              <Input
                id='jira-auto-email'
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
                htmlFor='jira-auto-api-token'
                className='text-sm font-medium text-brand-blue dark:text-white'
              >
                API Token <span className='text-red-500'>*</span>
              </Label>
              <Input
                id='jira-auto-api-token'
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
                id='jira-auto-verify-immediately'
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
                htmlFor='jira-auto-verify-immediately'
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
