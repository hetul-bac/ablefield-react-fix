import { useState, useEffect } from "react";
import { Card } from "../../ui/card";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Globe } from "lucide-react";
import {
  showSuccessToast,
  showErrorToast,
} from "../../../lib/toast-notifications";
import { useCreateServiceNowConnection } from "../../../hooks/useServiceNow";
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

interface ServiceNowConfigProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  connector: Connector | null;
  connectionId?: string | null;
  connectorDetails?: ConnectorConnection["details"] | null;
  onConfigurationComplete: (connectorId: string, config: Record<string, unknown>) => void;
  onConnectorDelete?: (connectorId: string) => void;
}

export function ServiceNowConfig({
  open,
  onOpenChange,
  connector,
  connectionId,
  connectorDetails,
  onConfigurationComplete,
  onConnectorDelete,
}: ServiceNowConfigProps) {
  const [isConfiguring, setIsConfiguring] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [formData, setFormData] = useState({
    instance_url: "",
    client_id: "",
    client_secret: "",
    verify_immediately: true,
  });

  const createServiceNowMutation = useCreateServiceNowConnection();
  const deleteConnectorMutation = useDeleteConnector();

  useEffect(() => {
    if (connectorDetails && open) {
      setFormData({
        instance_url:
          (connectorDetails as Record<string, string>).instance_url ||
          (connectorDetails as Record<string, string>).server_url ||
          "",
        client_id: (connectorDetails as Record<string, string>).client_id || "",
        client_secret: (connectorDetails as Record<string, string>).client_secret
          ? "••••••••••••••••"
          : "",
        verify_immediately: true,
      });
    } else if (!open) {
      setFormData({
        instance_url: "",
        client_id: "",
        client_secret: "",
        verify_immediately: true,
      });
      setShowDeleteConfirm(false);
      setIsDeleting(false);
    }
  }, [connectorDetails, open]);

  const handleSave = async () => {
    if (!connector) return;

    const instanceUrl = formData.instance_url.trim();
    if (!instanceUrl) {
      showErrorToast("Please enter the Instance URL");
      return;
    }
    if (!formData.client_id.trim()) {
      showErrorToast("Please enter the Client ID");
      return;
    }
    if (!formData.client_secret.trim()) {
      showErrorToast("Please enter the Client Secret");
      return;
    }
    // If masked, user didn't change it - we can't re-submit masked secret; backend would need an "update" flow
    if (formData.client_secret === "••••••••••••••••" && connectionId) {
      showErrorToast("Please enter a new Client Secret to update the connection");
      return;
    }

    setIsConfiguring(true);

    try {
      const response = await createServiceNowMutation.mutateAsync({
        instance_url: instanceUrl.startsWith("http") ? instanceUrl : `https://${instanceUrl}`,
        client_id: formData.client_id.trim(),
        client_secret: formData.client_secret,
        verify_immediately: formData.verify_immediately,
      });

      if (response.success) {
        showSuccessToast(`${connector.name} connected successfully!`);
        onConfigurationComplete(connector.id, {
          ...formData,
          connection_name: "servicenow",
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

  const setupSteps: Array<{ emoji: string; text: string }> = [
    { emoji: "1️⃣", text: "Log in to ServiceNow and copy your base instance URL (e.g., https://yourcompany.service-now.com) without any /api path." },
    { emoji: "2️⃣", text: "In the left navigation, go to System OAuth → Application Registry." },
    { emoji: "3️⃣", text: "Click New and select Create an OAuth API endpoint for external clients." },
    { emoji: "4️⃣", text: "Enter an application name, keep Generate client secret enabled, and submit the form." },
    { emoji: "5️⃣", text: "After saving, copy the generated Client ID." },
    { emoji: "6️⃣", text: "Copy the generated Client Secret (it may be shown only once)." },
    { emoji: "7️⃣", text: "Open the application record and assign required roles (e.g., rest_service or relevant API access roles)." },
    { emoji: "8️⃣", text: "Paste the instance_url, client_id, and client_secret into our setup form to complete the connection." },
  ];

  return (
    <ConnectorSideDialog
      open={open}
      onOpenChange={onOpenChange}
      connector={connector}
      title="ServiceNow Configuration"
      description="Connect your ServiceNow instance using instance URL and OAuth client credentials"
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
      <div className="px-6 pt-4 pb-4 space-y-4">
        {/* Setup Instructions */}
        <Card className="p-4 border-2 border-blue-500/20 bg-blue-500/5 dark:bg-blue-950/20">
          <h4 className="font-medium text-brand-blue dark:text-white mb-3">
            Setup Instructions
          </h4>
          <ol className="space-y-2 text-sm text-muted-foreground list-none pl-0">
            {setupSteps.map((step, index) => (
              <li key={index} className="leading-relaxed flex gap-2">
                <span className="shrink-0">{step.emoji}</span>
                <span>{step.text}</span>
              </li>
            ))}
          </ol>
        </Card>

        <Card className="p-4 border-2 border-blue-500/30 bg-gradient-to-br from-blue-500/5 to-transparent">
          <div className="flex items-center gap-2 mb-4">
            <Globe className="h-5 w-5 text-blue-500" />
            <h4 className="font-medium text-brand-blue dark:text-white">
              ServiceNow instance & credentials
            </h4>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label
                htmlFor="sn-instance-url"
                className="text-sm font-medium text-brand-blue dark:text-white"
              >
                Instance URL <span className="text-red-500">*</span>
              </Label>
              <Input
                id="sn-instance-url"
                type="text"
                value={formData.instance_url}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    instance_url: e.target.value,
                  }))
                }
                placeholder="https://yourcompany.service-now.com"
                className="text-sm"
                disabled={isConnected}
              />
              <p className="text-xs text-muted-foreground">
                Base instance URL without any /api path (e.g. https://yourcompany.service-now.com)
              </p>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="sn-client-id"
                className="text-sm font-medium text-brand-blue dark:text-white"
              >
                Client ID <span className="text-red-500">*</span>
              </Label>
              <Input
                id="sn-client-id"
                type="text"
                value={formData.client_id}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, client_id: e.target.value }))
                }
                placeholder="Client ID from OAuth / API credentials"
                className="text-sm font-mono"
                disabled={isConnected}
              />
              <p className="text-xs text-muted-foreground">
                OAuth 2.0 or API client ID from ServiceNow
              </p>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="sn-client-secret"
                className="text-sm font-medium text-brand-blue dark:text-white"
              >
                Client Secret <span className="text-red-500">*</span>
              </Label>
              <Input
                id="sn-client-secret"
                type="password"
                value={formData.client_secret}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    client_secret: e.target.value,
                  }))
                }
                placeholder="Enter your client secret"
                className="font-mono text-sm"
                disabled={isConnected}
              />
              <p className="text-xs text-muted-foreground">
                Client secret for the OAuth / API client
              </p>
            </div>

            {/* Verify immediately */}
            <div className="flex items-center gap-3 pt-2">
              <input
                id="sn-verify-immediately"
                type="checkbox"
                checked={formData.verify_immediately}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    verify_immediately: e.target.checked,
                  }))
                }
                className="h-4 w-4 rounded border-gray-300 text-brand-blue focus:ring-brand-teal"
                disabled={isConnected}
              />
              <Label
                htmlFor="sn-verify-immediately"
                className="text-sm text-foreground cursor-pointer"
              >
                Verify connection now
              </Label>
            </div>
          </div>
        </Card>
      </div>
    </ConnectorSideDialog>
  );
}
