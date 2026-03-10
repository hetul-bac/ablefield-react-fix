import { useState, useEffect } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from "./ui/sheet";
import { Button } from "./ui/button";
import { DeleteConfirmationModal } from "./ui/DeleteConfirmationModal";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { useAppSelector } from "../store/hooks";
import {
  Settings,
  Server,
  Key,
  CheckCircle2,
  AlertCircle,
  Database,
  Globe,
  User,
  Shield,
  Loader2,
  Copy,
  Trash2,
} from "lucide-react";
import {
  showSuccessToast,
  showErrorToast,
  showJiraErrorToast,
} from "../lib/toast-notifications";
import { copyToClipboard as copyToClipboardUtil } from "./utils/clipboard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import {
  useCreateAWSConnection,
  type AWSExternalIdResponse,
} from "../hooks/useAWSExternalId";
import { useCreateMicrosoftGraphConnection } from "../hooks/useMicrosoftGraph";
import { useCreateJiraCloudConnection } from "../hooks/useJiraCloud";
import {
  useDeleteConnector,
  getConnectorApiPath,
} from "../hooks/useDeleteConnector";
import { GitHubConfig } from "./connectors/dialogs/GitHubConfig";
import { ConnectorLogo } from "./connectors/ui/ConnectorLogo";
import type { ConnectorConnection } from "../hooks/useConnectorData";
import { updateUserMicrosoftEmail } from "../lib/api/users";

interface Connector {
  id: string;
  name: string;
  description: string;
  logo: string;
  logoType: "image" | "text" | "icon";
  category: string;
  connected?: boolean;
}

interface ConnectorConfigurationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  connector: Connector | null;
  connectionId?: string | null;
  connectorDetails?: ConnectorConnection["details"] | null;
  onConfigurationComplete: (connectorId: string, config: any) => void;
  onConnectorDelete?: (connectorId: string) => void;
  awsExternalIdData?: AWSExternalIdResponse | null;
  isLoadingExternalId?: boolean;
  /** When true, GitHub config opens in update-credentials mode (e.g. expired .pem) */
  isUpdateCredentialsMode?: boolean;
}

// Configuration fields for different connector categories
const getConfigFields = (category: string, connectorId: string) => {
  // Healthcare/HIPAA connectors
  if (
    category === "healthcare" ||
    connectorId.includes("epic") ||
    connectorId.includes("cerner") ||
    connectorId.includes("salesforce-health")
  ) {
    return {
      title: "HIPAA-Compliant Server Configuration",
      description:
        "Configure secure server connection for healthcare data integration",
      tabs: [
        {
          id: "server",
          label: "Server Details",
          icon: Server,
          fields: [
            {
              id: "serverUrl",
              label: "Server URL",
              type: "text",
              placeholder: "https://server.example.com",
              required: true,
              description: "Primary server endpoint URL",
            },
            {
              id: "serverPort",
              label: "Port",
              type: "text",
              placeholder: "443",
              required: true,
              description: "Server port (typically 443 for HTTPS)",
            },
            {
              id: "apiEndpoint",
              label: "API Endpoint",
              type: "text",
              placeholder: "/api/fhir/r4",
              required: false,
              description: "Specific API endpoint path",
            },
            {
              id: "environment",
              label: "Environment",
              type: "select",
              options: ["Production", "Staging", "Development"],
              required: true,
              description: "Server environment type",
            },
          ],
        },
        {
          id: "authentication",
          label: "Authentication",
          icon: Key,
          fields: [
            {
              id: "authType",
              label: "Authentication Type",
              type: "select",
              options: ["OAuth 2.0", "API Key", "Certificate", "SAML"],
              required: true,
              description: "Authentication method",
            },
            {
              id: "clientId",
              label: "Client ID",
              type: "text",
              placeholder: "your-client-id",
              required: true,
              description: "OAuth client identifier",
            },
            {
              id: "clientSecret",
              label: "Client Secret",
              type: "password",
              placeholder: "••••••••••••••••",
              required: true,
              description: "OAuth client secret (encrypted)",
            },
            {
              id: "tenantId",
              label: "Tenant/Organization ID",
              type: "text",
              placeholder: "org-12345",
              required: false,
              description: "Healthcare organization identifier",
            },
          ],
        },
        {
          id: "compliance",
          label: "Compliance",
          icon: Shield,
          fields: [
            {
              id: "encryptionEnabled",
              label: "Enable End-to-End Encryption",
              type: "checkbox",
              required: false,
              description: "Enforce TLS 1.2+ encryption",
            },
            {
              id: "hipaaCompliant",
              label: "HIPAA Compliance Mode",
              type: "checkbox",
              required: true,
              description: "Enable HIPAA audit logging and controls",
            },
            {
              id: "dataClassification",
              label: "Data Classification",
              type: "select",
              options: ["PHI/PII", "De-identified", "Aggregated Only"],
              required: true,
              description: "Type of data being accessed",
            },
            {
              id: "auditLogRetention",
              label: "Audit Log Retention (days)",
              type: "text",
              placeholder: "2555",
              required: true,
              description: "HIPAA requires minimum 6 years (2190 days)",
            },
          ],
        },
      ],
    };
  }

  // Cloud/Infrastructure connectors (AWS, Azure, GCP)
  if (
    category === "cloud" ||
    connectorId.includes("aws") ||
    connectorId.includes("azure") ||
    connectorId.includes("gcp")
  ) {
    return {
      title: "Cloud Platform Configuration",
      description: "Configure secure access to your cloud infrastructure",
      tabs: [
        {
          id: "credentials",
          label: "Credentials",
          icon: Key,
          fields: [
            {
              id: "accessKeyId",
              label: "Access Key ID / Client ID",
              type: "text",
              placeholder: "AKIA...",
              required: true,
              description: "Cloud provider access key",
            },
            {
              id: "secretAccessKey",
              label: "Secret Access Key / Client Secret",
              type: "password",
              placeholder: "••••••••••••••••",
              required: true,
              description: "Cloud provider secret key",
            },
            {
              id: "region",
              label: "Primary Region",
              type: "text",
              placeholder: "us-east-1",
              required: true,
              description: "Default cloud region",
            },
            {
              id: "accountId",
              label: "Account/Subscription ID",
              type: "text",
              placeholder: "123456789012",
              required: false,
              description: "Cloud account identifier",
            },
          ],
        },
        {
          id: "resources",
          label: "Resources",
          icon: Database,
          fields: [
            {
              id: "scanScope",
              label: "Scan Scope",
              type: "select",
              options: [
                "All Resources",
                "Tagged Resources Only",
                "Specific Services",
              ],
              required: true,
              description: "Resource scanning scope",
            },
            {
              id: "resourceTags",
              label: "Resource Tags (comma-separated)",
              type: "text",
              placeholder: "compliance:true, environment:prod",
              required: false,
              description: "Filter resources by tags",
            },
            {
              id: "excludedServices",
              label: "Excluded Services",
              type: "textarea",
              placeholder: "EC2, S3, Lambda",
              required: false,
              description: "Services to exclude from scanning",
            },
          ],
        },
        {
          id: "security",
          label: "Security",
          icon: Shield,
          fields: [
            {
              id: "readOnlyAccess",
              label: "Read-Only Access",
              type: "checkbox",
              required: false,
              description: "Restrict to read-only permissions",
            },
            {
              id: "mfaRequired",
              label: "Require MFA",
              type: "checkbox",
              required: false,
              description: "Enforce multi-factor authentication",
            },
            {
              id: "ipWhitelist",
              label: "IP Whitelist",
              type: "textarea",
              placeholder: "192.168.1.0/24\n10.0.0.0/8",
              required: false,
              description: "Allowed IP addresses (one per line)",
            },
          ],
        },
      ],
    };
  }

  // Identity & Access Management (Okta, Azure AD, etc.)
  if (
    category === "identity" ||
    connectorId.includes("okta") ||
    connectorId.includes("azure-ad") ||
    connectorId.includes("auth0")
  ) {
    return {
      title: "Identity Provider Configuration",
      description: "Configure identity and access management integration",
      tabs: [
        {
          id: "connection",
          label: "Connection",
          icon: Globe,
          fields: [
            {
              id: "domain",
              label: "Identity Provider Domain",
              type: "text",
              placeholder: "your-company.okta.com",
              required: true,
              description: "Your identity provider domain",
            },
            {
              id: "apiToken",
              label: "API Token",
              type: "password",
              placeholder: "••••••••••••••••",
              required: true,
              description: "API access token",
            },
            {
              id: "apiVersion",
              label: "API Version",
              type: "select",
              options: ["v1", "v2", "Latest"],
              required: true,
              description: "API version to use",
            },
          ],
        },
        {
          id: "sync",
          label: "Sync Settings",
          icon: User,
          fields: [
            {
              id: "syncUsers",
              label: "Sync User Accounts",
              type: "checkbox",
              required: false,
              description: "Import user data",
            },
            {
              id: "syncGroups",
              label: "Sync Groups/Roles",
              type: "checkbox",
              required: false,
              description: "Import group and role assignments",
            },
            {
              id: "syncFrequency",
              label: "Sync Frequency",
              type: "select",
              options: ["Real-time", "Hourly", "Daily", "Weekly"],
              required: true,
              description: "How often to sync data",
            },
            {
              id: "excludedGroups",
              label: "Excluded Groups",
              type: "text",
              placeholder: "test-users, contractors",
              required: false,
              description: "Groups to exclude from sync",
            },
          ],
        },
        {
          id: "compliance",
          label: "Compliance",
          icon: Shield,
          fields: [
            {
              id: "auditLogs",
              label: "Enable Audit Logging",
              type: "checkbox",
              required: true,
              description: "Track all access and changes",
            },
            {
              id: "accessReview",
              label: "Access Review Frequency (days)",
              type: "text",
              placeholder: "90",
              required: true,
              description: "Regular access certification period",
            },
            {
              id: "inactiveThreshold",
              label: "Inactive User Threshold (days)",
              type: "text",
              placeholder: "90",
              required: false,
              description: "Flag inactive accounts",
            },
          ],
        },
      ],
    };
  }

  // ERP & Financial Systems (SAP, Oracle, Deltek, etc.)
  if (
    category === "erp" ||
    category === "financial" ||
    connectorId.includes("sap") ||
    connectorId.includes("oracle") ||
    connectorId.includes("deltek")
  ) {
    return {
      title: "ERP/Financial System Configuration",
      description: "Configure integration with your financial system",
      tabs: [
        {
          id: "server",
          label: "Server",
          icon: Server,
          fields: [
            {
              id: "serverUrl",
              label: "Server URL",
              type: "text",
              placeholder: "https://erp.company.com",
              required: true,
              description: "ERP server address",
            },
            {
              id: "systemId",
              label: "System ID / Instance",
              type: "text",
              placeholder: "PRD",
              required: true,
              description: "System identifier",
            },
            {
              id: "client",
              label: "Client Number",
              type: "text",
              placeholder: "100",
              required: false,
              description: "SAP client number (if applicable)",
            },
          ],
        },
        {
          id: "authentication",
          label: "Authentication",
          icon: Key,
          fields: [
            {
              id: "username",
              label: "Service Account Username",
              type: "text",
              placeholder: "svc_compliance",
              required: true,
              description: "Service account for API access",
            },
            {
              id: "password",
              label: "Password",
              type: "password",
              placeholder: "••••••••••••••••",
              required: true,
              description: "Service account password",
            },
            {
              id: "authMethod",
              label: "Authentication Method",
              type: "select",
              options: ["Basic Auth", "OAuth 2.0", "SAP Token", "Certificate"],
              required: true,
              description: "Authentication type",
            },
          ],
        },
        {
          id: "compliance",
          label: "Compliance Data",
          icon: Shield,
          fields: [
            {
              id: "dcaaMode",
              label: "DCAA Compliance Mode",
              type: "checkbox",
              required: false,
              description: "Enable DCAA-specific audit trails",
            },
            {
              id: "soxMode",
              label: "SOX/ITGC Compliance Mode",
              type: "checkbox",
              required: false,
              description: "Enable SOX internal controls tracking",
            },
            {
              id: "timesheetIntegration",
              label: "Import Timesheet Data",
              type: "checkbox",
              required: false,
              description: "Sync timesheet records",
            },
            {
              id: "expenseIntegration",
              label: "Import Expense Data",
              type: "checkbox",
              required: false,
              description: "Sync expense records",
            },
            {
              id: "glIntegration",
              label: "Import General Ledger",
              type: "checkbox",
              required: false,
              description: "Sync GL transactions",
            },
          ],
        },
      ],
    };
  }

  // Default/Generic configuration for other connectors
  return {
    title: "Integration Configuration",
    description: "Configure connection settings for this integration",
    tabs: [
      {
        id: "basic",
        label: "Basic Settings",
        icon: Settings,
        fields: [
          {
            id: "apiUrl",
            label: "API URL",
            type: "text",
            placeholder: "https://api.service.com",
            required: true,
            description: "Service API endpoint",
          },
          {
            id: "apiKey",
            label: "API Key",
            type: "password",
            placeholder: "••••••••••••••••",
            required: true,
            description: "Your API authentication key",
          },
          {
            id: "organizationId",
            label: "Organization ID",
            type: "text",
            placeholder: "org-123456",
            required: false,
            description: "Your organization identifier",
          },
        ],
      },
      {
        id: "advanced",
        label: "Advanced",
        icon: Database,
        fields: [
          {
            id: "timeout",
            label: "Request Timeout (seconds)",
            type: "text",
            placeholder: "30",
            required: false,
            description: "API request timeout",
          },
          {
            id: "retries",
            label: "Max Retry Attempts",
            type: "text",
            placeholder: "3",
            required: false,
            description: "Number of retry attempts",
          },
          {
            id: "rateLimitPerMinute",
            label: "Rate Limit (requests/min)",
            type: "text",
            placeholder: "60",
            required: false,
            description: "Maximum requests per minute",
          },
        ],
      },
    ],
  };
};

export function ConnectorConfigurationDialog({
  open,
  onOpenChange,
  connector,
  connectionId,
  connectorDetails,
  onConfigurationComplete,
  onConnectorDelete,
  awsExternalIdData,
  isLoadingExternalId = false,
  isUpdateCredentialsMode = false,
}: ConnectorConfigurationDialogProps) {
  const [isConfiguring, setIsConfiguring] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [activeTab, setActiveTab] = useState("0");
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [roleArn, setRoleArn] = useState("");

  // AWS HIPAA form state
  const [awsExternalId, setAwsExternalId] = useState("");
  const [verifyImmediately, setVerifyImmediately] = useState(true);

  // Microsoft Teams form state
  const [msTeamsForm, setMsTeamsForm] = useState({
    client_id: "",
    client_secret: "",
    tenant_id: "",
    sender_email: "",
    verify_immediately: true,
    notify_user_email: "",
  });

  // JIRA Cloud form state
  const [jiraCloudForm, setJiraCloudForm] = useState({
    base_url: "",
    email: "",
    api_token: "",
    verify_immediately: true,
  });

  // JIRA Automation form state
  const [jiraAutomationForm, setJiraAutomationForm] = useState({
    base_url: "",
    email: "",
    api_token: "",
    verify_immediately: true,
  });

  // AWS connection mutation
  const createAWSConnectionMutation = useCreateAWSConnection();

  // Microsoft Graph connection mutation
  const createMicrosoftGraphMutation = useCreateMicrosoftGraphConnection();

  // JIRA Cloud connection mutation
  const createJiraCloudMutation = useCreateJiraCloudConnection();

  // Delete connector mutation
  const deleteConnectorMutation = useDeleteConnector();

  // Get organization ID from Redux
  const { userInfo } = useAppSelector((state) => state.user);
  const companyMembership = userInfo?.company_memberships?.[0];
  const organizationId =
    companyMembership?.id || companyMembership?.company_id || "";

  // Pre-fill form with AWS external ID when available
  useEffect(() => {
    if (awsExternalIdData && connector?.id === "aws-hipaa") {
      setFormData((prev) => ({
        ...prev,
        external_id: awsExternalIdData.external_id,
        trust_account_id: awsExternalIdData.trust_account_id,
        organization_id: organizationId,
      }));
      // Set the external ID state from the data
      if (awsExternalIdData.external_id) {
        setAwsExternalId(awsExternalIdData.external_id);
      }
    }
  }, [awsExternalIdData, connector?.id, organizationId]);

  // Pre-fill Microsoft Teams form from connectorDetails
  useEffect(() => {
    if (connectorDetails && connector?.id === "teams" && open) {
      setMsTeamsForm({
        client_id: connectorDetails.client_id || "",
        client_secret: connectorDetails.client_secret ? "••••••••••••••••" : "",
        tenant_id: connectorDetails.tenant_id || "",
        sender_email: connectorDetails.sender_email || "",
        verify_immediately: true,
        notify_user_email: "",
      });
    }
  }, [connectorDetails, connector?.id, open]);

  // Pre-fill JIRA Cloud form from connectorDetails
  useEffect(() => {
    if (connectorDetails && connector?.id === "jira-cloud" && open) {
      setJiraCloudForm({
        base_url:
          connectorDetails.server_url || connectorDetails.base_url || "",
        email: connectorDetails.email || "",
        api_token: connectorDetails.api_token ? "••••••••••••••••" : "",
        verify_immediately: true,
      });
    }
  }, [connectorDetails, connector?.id, open]);

  // Pre-fill JIRA Automation form from connectorDetails
  useEffect(() => {
    if (connectorDetails && connector?.id === "jira-automation" && open) {
      setJiraAutomationForm({
        base_url:
          connectorDetails.server_url || connectorDetails.base_url || "",
        email: connectorDetails.email || "",
        api_token: connectorDetails.api_token ? "••••••••••••••••" : "",
        verify_immediately: true,
      });
    }
  }, [connectorDetails, connector?.id, open]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      setFormData({});
      setActiveTab("0");
      setErrors({});
      setRoleArn("");
      setAwsExternalId("");
      setVerifyImmediately(true);
      setShowDeleteConfirm(false);
      setIsDeleting(false);
      setMsTeamsForm({
        client_id: "",
        client_secret: "",
        tenant_id: "",
        sender_email: "",
        connection_name: "",
        verify_immediately: true,
        notify_user_email: "",
      });
      setJiraCloudForm({
        base_url: "",
        email: "",
        api_token: "",
        verify_immediately: true,
      });
      setJiraAutomationForm({
        base_url: "",
        email: "",
        api_token: "",
        verify_immediately: true,
      });
    }
  }, [open]);

  if (!connector) return null;

  const isAWSHIPAA = connector.id === "aws-hipaa";
  const isMicrosoftTeams = connector.id === "teams";
  const isJiraCloud = connector.id === "jira-cloud";
  const isJiraAutomation = connector.id === "jira-automation";
  const isGitHub = connector.id === "github";
  const isConnected = connector.connected || !!connectionId;
  const config = getConfigFields(connector.category, connector.id);

  // If GitHub, use separate component
  if (isGitHub) {
    return (
      <GitHubConfig
        open={open}
        onOpenChange={onOpenChange}
        connector={connector}
        connectionId={connectionId}
        connectorDetails={connectorDetails}
        onConfigurationComplete={onConfigurationComplete}
        onConnectorDelete={onConnectorDelete}
        isUpdateCredentialsMode={isUpdateCredentialsMode}
      />
    );
  }

  const copyToClipboard = async (text: string) => {
    if (!text?.trim()) {
      showErrorToast("Nothing to copy");
      return;
    }
    const ok = await copyToClipboardUtil(text);
    if (ok) showSuccessToast("Copied to clipboard");
    else showErrorToast("Failed to copy. Please select and copy manually.");
  };

  const handleInputChange = (fieldId: string, value: any) => {
    setFormData((prev) => ({ ...prev, [fieldId]: value }));
    // Clear error when user starts typing
    if (errors[fieldId]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[fieldId];
        return newErrors;
      });
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    config.tabs.forEach((tab) => {
      tab.fields.forEach((field) => {
        if (field.required && !formData[field.id]) {
          newErrors[field.id] = `${field.label} is required`;
        }

        // Validate URL format
        if (field.id.toLowerCase().includes("url") && formData[field.id]) {
          try {
            new URL(formData[field.id]);
          } catch {
            newErrors[field.id] = "Please enter a valid URL";
          }
        }

        // Validate port numbers
        if (field.id.toLowerCase().includes("port") && formData[field.id]) {
          const port = parseInt(formData[field.id]);
          if (isNaN(port) || port < 1 || port > 65535) {
            newErrors[field.id] = "Please enter a valid port (1-65535)";
          }
        }

        // Validate numeric fields
        if (
          (field.id.includes("Retention") ||
            field.id.includes("Threshold") ||
            field.id.includes("timeout") ||
            field.id.includes("retries")) &&
          formData[field.id]
        ) {
          const num = parseInt(formData[field.id]);
          if (isNaN(num) || num < 0) {
            newErrors[field.id] = "Please enter a valid number";
          }
        }
      });
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleConfigure = async () => {
    // For AWS HIPAA, validate Role ARN and External ID
    if (isAWSHIPAA) {
      if (!awsExternalId.trim()) {
        showErrorToast("Please enter the External ID");
        return;
      }
      if (!roleArn.trim()) {
        showErrorToast("Please enter the Role ARN");
        return;
      }
      if (!roleArn.startsWith("arn:aws:iam::")) {
        showErrorToast("Please enter a valid AWS Role ARN");
        return;
      }

      setIsConfiguring(true);

      try {
        const response = await createAWSConnectionMutation.mutateAsync({
          role_arn: roleArn,
          external_id: awsExternalId,
          organization_id: organizationId,
          verify_immediately: verifyImmediately,
        });

        if (response.success) {
          showSuccessToast(`${connector.name} configured successfully!`);
          onConfigurationComplete(connector.id, {
            role_arn: roleArn,
            external_id: awsExternalId,
            verify_immediately: verifyImmediately,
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
      return;
    }

    // For Microsoft Teams, validate and call API
    if (isMicrosoftTeams) {
      if (!msTeamsForm.client_id.trim()) {
        showErrorToast("Please enter the Client ID");
        return;
      }
      if (!msTeamsForm.client_secret.trim()) {
        showErrorToast("Please enter the Client Secret");
        return;
      }
      if (!msTeamsForm.tenant_id.trim()) {
        showErrorToast("Please enter the Tenant ID");
        return;
      }
      if (!msTeamsForm.sender_email.trim()) {
        showErrorToast("Please enter the Sender Email");
        return;
      }
      if (
        msTeamsForm.verify_immediately &&
        !msTeamsForm.notify_user_email.trim()
      ) {
        showErrorToast("Please enter the Notify User Email");
        return;
      }

      setIsConfiguring(true);

      try {
        const response = await createMicrosoftGraphMutation.mutateAsync({
          client_id: msTeamsForm.client_id,
          client_secret: msTeamsForm.client_secret,
          tenant_id: msTeamsForm.tenant_id,
          sender_email: msTeamsForm.sender_email,
          connection_name: "microsoft_teams",
          verify_immediately: msTeamsForm.verify_immediately,
        });

        if (response.success) {
          showSuccessToast(`${connector.name} configured successfully!`);

          // If verify_immediately is true and connector is connected, call the PATCH API
          if (
            msTeamsForm.verify_immediately &&
            msTeamsForm.notify_user_email.trim()
          ) {
            try {
              const userId = userInfo?.id;
              if (userId) {
                await updateUserMicrosoftEmail(
                  userId,
                  msTeamsForm.notify_user_email
                );
                showSuccessToast("User email updated successfully!");
              }
            } catch (error) {
              console.error("Failed to update user email:", error);
              // Don't show error toast as connection was successful
            }
          }

          onConfigurationComplete(connector.id, {
            ...msTeamsForm,
            connection_name: "microsoft_teams",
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
      return;
    }

    // For JIRA Cloud, validate and call API
    if (isJiraCloud) {
      if (!jiraCloudForm.base_url.trim()) {
        showErrorToast("Please enter the Base URL");
        return;
      }
      if (!jiraCloudForm.email.trim()) {
        showErrorToast("Please enter the Email");
        return;
      }
      if (!jiraCloudForm.api_token.trim()) {
        showErrorToast("Please enter the API Token");
        return;
      }

      setIsConfiguring(true);

      try {
        const response = await createJiraCloudMutation.mutateAsync({
          base_url: jiraCloudForm.base_url,
          email: jiraCloudForm.email,
          api_token: jiraCloudForm.api_token,
          verify_immediately: jiraCloudForm.verify_immediately,
          connection_name: "jira_cloud",
        });

        if (response.success) {
          showSuccessToast(`${connector.name} configured successfully!`);
          onConfigurationComplete(connector.id, {
            ...jiraCloudForm,
            connection_id: response.connection_id,
          });
          onOpenChange(false);
        } else {
          showJiraErrorToast(response, "Failed to create connection");
        }
      } catch (error: unknown) {
        const data = (error as { response?: { data?: unknown } })?.response
          ?.data;
        showJiraErrorToast(
          data as Parameters<typeof showJiraErrorToast>[0],
          error instanceof Error ? error.message : "Failed to create connection"
        );
      } finally {
        setIsConfiguring(false);
      }
      return;
    }

    // For JIRA Automation, validate and save (no API call for now)
    if (isJiraAutomation) {
      if (!jiraAutomationForm.base_url.trim()) {
        showErrorToast("Please enter the Base URL");
        return;
      }
      if (!jiraAutomationForm.email.trim()) {
        showErrorToast("Please enter the Email");
        return;
      }
      if (!jiraAutomationForm.api_token.trim()) {
        showErrorToast("Please enter the API Token");
        return;
      }

      setIsConfiguring(true);

      // Simulate configuration process (no API call for now)
      await new Promise((resolve) => setTimeout(resolve, 1500));

      showSuccessToast(`${connector.name} configured successfully!`);
      onConfigurationComplete(connector.id, {
        ...jiraAutomationForm,
        connection_name: "jira_ticket",
      });
      setIsConfiguring(false);
      onOpenChange(false);
      return;
    }

    // For other connectors, validate the form
    if (!validateForm()) {
      showErrorToast("Please fix the validation errors before continuing");
      return;
    }

    setIsConfiguring(true);

    // Simulate configuration process for other connectors
    await new Promise((resolve) => setTimeout(resolve, 2000));

    showSuccessToast(`${connector.name} configured successfully!`);
    onConfigurationComplete(connector.id, formData);
    setIsConfiguring(false);
    onOpenChange(false);

    // Reset form
    setFormData({});
    setActiveTab("0");
    setErrors({});
    setRoleArn("arn:aws:iam::600748199510:role/external-id-test");
  };

  const handleSkip = () => {
    onOpenChange(false);
    setFormData({});
    setActiveTab("0");
    setErrors({});
  };

  const handleDelete = async () => {
    if (!connector) return;

    if (!connectionId) {
      showErrorToast(
        "Connection ID not available. Please configure the connector first."
      );
      setShowDeleteConfirm(false);
      return;
    }

    setIsDeleting(true);

    try {
      // Get the API path type based on connector ID
      const connectorType = getConnectorApiPath(connector.id);

      const response = await deleteConnectorMutation.mutateAsync({
        connectorType,
        connectionId: connectionId,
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

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side='right'
        className='w-full sm:max-w-3xl p-0 flex flex-col gap-0'
      >
        <div className='p-6 border-b'>
          <SheetHeader className='p-0'>
            <SheetTitle className='text-2xl text-brand-blue dark:text-white flex items-center gap-2 flex-wrap'>
              <Settings className='h-6 w-6 text-brand-teal' />
              {config.title}
              {(connector.connected || !!connectionId) && (
                <Badge className='bg-green-600 hover:bg-green-600 text-white border-0 text-xs font-medium shrink-0'>
                  <CheckCircle2 className='h-3 w-3 mr-1' />
                  Connected
                </Badge>
              )}
            </SheetTitle>
            <SheetDescription className='mt-2'>
              {config.description}
            </SheetDescription>
          </SheetHeader>
        </div>

        {/* Scrollable Content Area */}
        <div className='flex-1 overflow-y-auto'>
          {/* Connector Info Card */}
          <div className='px-6 pt-4'>
            <Card className='p-4 bg-gradient-to-br from-brand-blue/5 to-brand-teal/5 border-brand-blue/20'>
              <div className='flex flex-col gap-3'>
                <div className='flex items-center gap-3'>
                  <ConnectorLogo
                    logo={connector.logo}
                    logoType={connector.logoType}
                    name={connector.name}
                    size='md'
                  />
                  <div className='flex-1'>
                    <h3 className='text-brand-blue dark:text-white mb-1'>
                      {connector.name}
                    </h3>
                    <p className='text-xs text-muted-foreground'>
                      {connector.category}
                    </p>
                  </div>
                </div>
                <div className='border-t pt-3'>
                  <p className='text-sm text-muted-foreground'>
                    {connector.description}
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* AWS HIPAA External ID Section */}
          {isAWSHIPAA && (
            <div className='px-6 pt-4'>
              <Card className='p-4 border-2 border-brand-teal/30 bg-gradient-to-br from-brand-teal/5 to-transparent'>
                <div className='flex items-center gap-2 mb-3'>
                  <Key className='h-5 w-5 text-brand-teal' />
                  <h4 className='font-medium text-brand-blue dark:text-white'>
                    AWS Configuration Setup
                  </h4>
                  {awsExternalIdData?.success && (
                    <Badge className='bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-0'>
                      Ready
                    </Badge>
                  )}
                </div>

                {isLoadingExternalId ? (
                  <div className='flex items-center gap-2 py-3'>
                    <Loader2 className='h-4 w-4 animate-spin text-brand-teal' />
                    <span className='text-sm text-muted-foreground'>
                      Generating secure external ID...
                    </span>
                  </div>
                ) : awsExternalIdData ? (
                  <div className='space-y-4'>
                    {/* External ID Display */}
                    <div className='space-y-1.5'>
                      <Label className='text-xs text-muted-foreground'>
                        External ID
                      </Label>
                      <div className='flex items-center gap-2'>
                        <Input
                          value={awsExternalIdData.external_id}
                          readOnly
                          className='font-mono text-sm bg-gray-50 dark:bg-gray-900'
                        />
                        <Button
                          type='button'
                          variant='outline'
                          size='sm'
                          onClick={() =>
                            copyToClipboard(awsExternalIdData.external_id)
                          }
                          className='shrink-0'
                        >
                          <Copy className='h-4 w-4' />
                        </Button>
                      </div>
                    </div>

                    {/* Trust Account ID */}
                    <div className='space-y-1.5'>
                      <Label className='text-xs text-muted-foreground'>
                        Trust Account ID
                      </Label>
                      <div className='flex items-center gap-2'>
                        <Input
                          value={awsExternalIdData.trust_account_id}
                          readOnly
                          className='font-mono text-sm bg-gray-50 dark:bg-gray-900'
                        />
                        <Button
                          type='button'
                          variant='outline'
                          size='sm'
                          onClick={() =>
                            copyToClipboard(awsExternalIdData.trust_account_id)
                          }
                          className='shrink-0'
                        >
                          <Copy className='h-4 w-4' />
                        </Button>
                      </div>
                    </div>

                    {/* Setup Steps */}
                    <div className='space-y-2'>
                      <Label className='text-xs text-muted-foreground'>
                        Setup Instructions
                      </Label>
                      <div className='space-y-2 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg border'>
                        {Object.entries(awsExternalIdData.instructions).map(
                          ([key, value]) => (
                            <div key={key} className='flex items-start gap-2'>
                              <div className='flex-shrink-0 w-6 h-6 rounded-full bg-brand-teal/20 text-brand-teal flex items-center justify-center text-xs font-medium'>
                                {key.replace("step_", "")}
                              </div>
                              <p className='text-sm text-foreground pt-0.5'>
                                {value}
                              </p>
                            </div>
                          )
                        )}
                      </div>
                    </div>

                    {/* External ID Input */}
                    <div className='space-y-1.5 pt-2 border-t'>
                      <Label
                        htmlFor='external-id'
                        className='text-sm font-medium text-brand-blue dark:text-white'
                      >
                        External ID <span className='text-red-500'>*</span>
                      </Label>
                      <div className='flex items-center gap-2'>
                        <Input
                          id='external-id'
                          value={awsExternalId}
                          readOnly
                          className='font-mono text-sm bg-muted cursor-not-allowed'
                        />
                        <Button
                          type='button'
                          variant='outline'
                          size='sm'
                          onClick={() => copyToClipboard(awsExternalId)}
                          className='shrink-0'
                        >
                          <Copy className='h-4 w-4' />
                        </Button>
                      </div>
                      <p className='text-xs text-muted-foreground'>
                        External ID for cross-account access
                      </p>
                    </div>

                    {/* Role ARN Input */}
                    <div className='space-y-1.5'>
                      <Label
                        htmlFor='role-arn'
                        className='text-sm font-medium text-brand-blue dark:text-white'
                      >
                        Role ARN <span className='text-red-500'>*</span>
                      </Label>
                      <Input
                        id='role-arn'
                        value={roleArn}
                        onChange={(e) => setRoleArn(e.target.value)}
                        placeholder='arn:aws:iam::123456789012:role/ComplianceAssessmentRole'
                        className='font-mono text-sm'
                        disabled={isConnected}
                      />
                      <p className='text-xs text-muted-foreground'>
                        Enter the ARN of the IAM role you created in AWS
                      </p>
                    </div>

                    {/* Verify Immediately Checkbox */}
                    <div className='flex items-center gap-3 pt-2'>
                      <input
                        id='verify-immediately'
                        type='checkbox'
                        checked={verifyImmediately}
                        onChange={(e) => setVerifyImmediately(e.target.checked)}
                        className='h-4 w-4 rounded border-gray-300 text-brand-blue focus:ring-brand-teal'
                        disabled={isConnected}
                      />
                      <Label
                        htmlFor='verify-immediately'
                        className='text-sm text-foreground cursor-pointer'
                      >
                        Verify connection immediately
                      </Label>
                    </div>
                  </div>
                ) : (
                  <div className='flex items-center gap-2 py-3 text-orange-600 dark:text-orange-400'>
                    <AlertCircle className='h-4 w-4' />
                    <span className='text-sm'>
                      Failed to generate external ID. Please close and try
                      again.
                    </span>
                  </div>
                )}
              </Card>
            </div>
          )}

          {/* Microsoft Teams Configuration Section */}
          {isMicrosoftTeams && (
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
                      Client ID <span className='text-red-500'>*</span>
                    </Label>
                    <Input
                      id='client-id'
                      value={msTeamsForm.client_id}
                      onChange={(e) =>
                        setMsTeamsForm((prev) => ({
                          ...prev,
                          client_id: e.target.value,
                        }))
                      }
                      placeholder='47b9e4c8-9fd8-4129-9808-0cb81b3cac00'
                      className='font-mono text-sm'
                      disabled={isConnected}
                    />
                    <p className='text-xs text-muted-foreground'>
                      Azure AD Application (client) ID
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
                      value={msTeamsForm.client_secret}
                      onChange={(e) =>
                        setMsTeamsForm((prev) => ({
                          ...prev,
                          client_secret: e.target.value,
                        }))
                      }
                      placeholder='Enter your client secret'
                      className='font-mono text-sm'
                      disabled={isConnected}
                    />
                    <p className='text-xs text-muted-foreground'>
                      Azure AD Application client secret
                    </p>
                  </div>

                  {/* Tenant ID */}
                  <div className='space-y-1.5'>
                    <Label
                      htmlFor='tenant-id'
                      className='text-sm font-medium text-brand-blue dark:text-white'
                    >
                      Tenant ID <span className='text-red-500'>*</span>
                    </Label>
                    <Input
                      id='tenant-id'
                      value={msTeamsForm.tenant_id}
                      onChange={(e) =>
                        setMsTeamsForm((prev) => ({
                          ...prev,
                          tenant_id: e.target.value,
                        }))
                      }
                      placeholder='your-tenant-id'
                      className='font-mono text-sm'
                      disabled={isConnected}
                    />
                    <p className='text-xs text-muted-foreground'>
                      Azure AD Directory (tenant) ID
                    </p>
                  </div>

                  {/* Sender Email */}
                  <div className='space-y-1.5'>
                    <Label
                      htmlFor='sender-email'
                      className='text-sm font-medium text-brand-blue dark:text-white'
                    >
                      Sender Email <span className='text-red-500'>*</span>
                    </Label>
                    <Input
                      id='sender-email'
                      type='email'
                      value={msTeamsForm.sender_email}
                      onChange={(e) =>
                        setMsTeamsForm((prev) => ({
                          ...prev,
                          sender_email: e.target.value,
                        }))
                      }
                      placeholder='noreply@yourcompany.com'
                      className='text-sm'
                      disabled={isConnected}
                    />
                    <p className='text-xs text-muted-foreground'>
                      Email address used for sending notifications
                    </p>
                  </div>

                  {/* Verify Immediately Checkbox */}
                  <div className='flex items-center gap-3 pt-2'>
                    <input
                      id='microsoft-verify-immediately'
                      type='checkbox'
                      checked={msTeamsForm.verify_immediately}
                      onChange={(e) =>
                        setMsTeamsForm((prev) => ({
                          ...prev,
                          verify_immediately: e.target.checked,
                        }))
                      }
                      className='h-4 w-4 rounded border-gray-300 text-brand-blue focus:ring-brand-teal'
                      disabled={isConnected}
                    />
                    <Label
                      htmlFor='microsoft-verify-immediately'
                      className='text-sm text-foreground cursor-pointer'
                    >
                      Verify connection immediately
                    </Label>
                  </div>

                  {/* Notify User Email - Show only when verify_immediately is checked and connector is not connected */}
                  {msTeamsForm.verify_immediately && !isConnected && (
                    <div className='space-y-1.5 pt-2'>
                      <Label
                        htmlFor='notify-user-email'
                        className='text-sm font-medium text-brand-blue dark:text-white'
                      >
                        Notify User Email{" "}
                        <span className='text-red-500'>*</span>
                      </Label>
                      <Input
                        id='notify-user-email'
                        type='email'
                        value={msTeamsForm.notify_user_email}
                        onChange={(e) =>
                          setMsTeamsForm((prev) => ({
                            ...prev,
                            notify_user_email: e.target.value,
                          }))
                        }
                        placeholder='user@microsoft.com'
                        className='text-sm'
                      />
                      <p className='text-xs text-muted-foreground'>
                        Email address to notify when connector is connected
                      </p>
                    </div>
                  )}
                </div>
              </Card>
            </div>
          )}

          {/* JIRA Cloud Configuration Section */}
          {isJiraCloud && (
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
                      value={jiraCloudForm.base_url}
                      onChange={(e) =>
                        setJiraCloudForm((prev) => ({
                          ...prev,
                          base_url: e.target.value,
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
                      htmlFor='jira-email'
                      className='text-sm font-medium text-brand-blue dark:text-white'
                    >
                      Email <span className='text-red-500'>*</span>
                    </Label>
                    <Input
                      id='jira-email'
                      type='email'
                      value={jiraCloudForm.email}
                      onChange={(e) =>
                        setJiraCloudForm((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }))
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
                      value={jiraCloudForm.api_token}
                      onChange={(e) =>
                        setJiraCloudForm((prev) => ({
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
                      checked={jiraCloudForm.verify_immediately}
                      onChange={(e) =>
                        setJiraCloudForm((prev) => ({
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
          )}

          {/* JIRA Automation Configuration Section */}
          {isJiraAutomation && (
            <div className='px-6 pt-4 pb-4'>
              <Card className='p-4 border-2 border-blue-500/30 bg-gradient-to-br from-blue-500/5 to-transparent'>
                <div className='flex items-center gap-2 mb-4'>
                  <Globe className='h-5 w-5 text-blue-500' />
                  <h4 className='font-medium text-brand-blue dark:text-white'>
                    JIRA Automation Configuration
                  </h4>
                </div>

                <div className='space-y-4'>
                  {/* Base URL */}
                  <div className='space-y-1.5'>
                    <Label
                      htmlFor='jira-auto-base-url'
                      className='text-sm font-medium text-brand-blue dark:text-white'
                    >
                      Base URL <span className='text-red-500'>*</span>
                    </Label>
                    <Input
                      id='jira-auto-base-url'
                      value={jiraAutomationForm.base_url}
                      onChange={(e) =>
                        setJiraAutomationForm((prev) => ({
                          ...prev,
                          base_url: e.target.value,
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
                      value={jiraAutomationForm.email}
                      onChange={(e) =>
                        setJiraAutomationForm((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }))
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
                      value={jiraAutomationForm.api_token}
                      onChange={(e) =>
                        setJiraAutomationForm((prev) => ({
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
                      checked={jiraAutomationForm.verify_immediately}
                      onChange={(e) =>
                        setJiraAutomationForm((prev) => ({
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
          )}

          {/* Configuration Tabs - Only show for connectors without custom forms */}
          {!isAWSHIPAA &&
            !isMicrosoftTeams &&
            !isJiraCloud &&
            !isJiraAutomation && (
              <div className='px-6 pt-4 pb-4'>
                <Tabs
                  value={activeTab}
                  onValueChange={setActiveTab}
                  className='flex flex-col'
                >
                  <TabsList
                    className='grid w-full'
                    style={{
                      gridTemplateColumns: `repeat(${config.tabs.length}, 1fr)`,
                    }}
                  >
                    {config.tabs.map((tab, index) => {
                      const Icon = tab.icon;
                      return (
                        <TabsTrigger
                          key={tab.id}
                          value={index.toString()}
                          className='gap-2'
                        >
                          <Icon className='h-4 w-4' />
                          <span className='hidden sm:inline'>{tab.label}</span>
                        </TabsTrigger>
                      );
                    })}
                  </TabsList>

                  <div className='flex-1 overflow-y-auto mt-4 pr-2'>
                    {config.tabs.map((tab, index) => (
                      <TabsContent
                        key={tab.id}
                        value={index.toString()}
                        className='space-y-4 mt-0'
                      >
                        {tab.fields.map((field) => (
                          <div key={field.id} className='space-y-2'>
                            <Label
                              htmlFor={field.id}
                              className='text-brand-blue dark:text-white'
                            >
                              {field.label}
                              {field.required && (
                                <span className='text-[#FF6B35] ml-1'>*</span>
                              )}
                            </Label>

                            {field.type === "text" ||
                            field.type === "password" ? (
                              <Input
                                id={field.id}
                                type={field.type}
                                placeholder={field.placeholder}
                                value={formData[field.id] || ""}
                                onChange={(e) =>
                                  handleInputChange(field.id, e.target.value)
                                }
                                className={
                                  errors[field.id] ? "border-red-500" : ""
                                }
                                disabled={isConnected}
                              />
                            ) : field.type === "textarea" ? (
                              <Textarea
                                id={field.id}
                                placeholder={field.placeholder}
                                value={formData[field.id] || ""}
                                onChange={(e) =>
                                  handleInputChange(field.id, e.target.value)
                                }
                                rows={3}
                                className={
                                  errors[field.id] ? "border-red-500" : ""
                                }
                                disabled={isConnected}
                              />
                            ) : field.type === "select" ? (
                              <select
                                id={field.id}
                                value={formData[field.id] || ""}
                                onChange={(e) =>
                                  handleInputChange(field.id, e.target.value)
                                }
                                className={`flex h-10 w-full rounded-md border-2 ${
                                  errors[field.id]
                                    ? "border-red-500"
                                    : "border-gray-300 dark:border-gray-600"
                                } bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal focus-visible:ring-offset-2 hover:border-brand-teal/50 transition-colors`}
                                disabled={isConnected}
                              >
                                <option value=''>
                                  Select {field.label}...
                                </option>
                                {field.options?.map((option) => (
                                  <option key={option} value={option}>
                                    {option}
                                  </option>
                                ))}
                              </select>
                            ) : field.type === "checkbox" ? (
                              <div className='flex items-center gap-2'>
                                <input
                                  id={field.id}
                                  type='checkbox'
                                  checked={formData[field.id] || false}
                                  onChange={(e) =>
                                    handleInputChange(
                                      field.id,
                                      e.target.checked
                                    )
                                  }
                                  className='h-4 w-4 rounded border-gray-300 text-brand-blue focus:ring-brand-teal'
                                  disabled={isConnected}
                                />
                                <Label
                                  htmlFor={field.id}
                                  className='text-sm text-muted-foreground font-normal cursor-pointer'
                                >
                                  {field.description}
                                </Label>
                              </div>
                            ) : null}

                            {field.type !== "checkbox" && field.description && (
                              <p className='text-xs text-muted-foreground'>
                                {field.description}
                              </p>
                            )}

                            {errors[field.id] && (
                              <p className='text-xs text-red-500 flex items-center gap-1'>
                                <AlertCircle className='h-3 w-3' />
                                {errors[field.id]}
                              </p>
                            )}
                          </div>
                        ))}
                      </TabsContent>
                    ))}
                  </div>
                </Tabs>
              </div>
            )}
        </div>

        <div className='p-6 border-t mt-auto'>
          <SheetFooter className='p-0'>
            {showDeleteConfirm ? (
              <DeleteConfirmationModal
                open={showDeleteConfirm}
                onCancel={() => setShowDeleteConfirm(false)}
                onConfirm={handleDelete}
                message='Are you sure you want to delete this connector? This action cannot be undone.'
                deleteButtonLabel='Confirm Delete'
                isDeleting={isDeleting}
                variant='inline'
                asModal={false}
              />
            ) : (
              <div className='flex flex-col sm:flex-row gap-3 w-full justify-between'>
                <div className='flex flex-col sm:flex-row gap-3'>
                  <Button
                    onClick={handleConfigure}
                    disabled={isConfiguring || isDeleting}
                    className='w-full sm:w-auto bg-brand-blue hover:bg-brand-blue/90 text-white'
                  >
                    {isConfiguring ? (
                      <>
                        <Loader2 className='h-4 w-4 mr-2 animate-spin' />
                        Configuring...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className='h-4 w-4 mr-2' />
                        Save Configuration
                      </>
                    )}
                  </Button>
                  <Button
                    variant='outline'
                    onClick={handleSkip}
                    disabled={isConfiguring || isDeleting}
                    className='w-full sm:w-auto'
                  >
                    Skip for Now
                  </Button>
                </div>
                {(connector?.connected || connectionId) && (
                  <Button
                    variant='outline'
                    onClick={() => setShowDeleteConfirm(true)}
                    disabled={isConfiguring || isDeleting}
                    className='w-full sm:w-auto text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 border-red-200 dark:border-red-800'
                  >
                    <Trash2 className='h-4 w-4 mr-2' />
                    Delete
                  </Button>
                )}
              </div>
            )}
          </SheetFooter>
        </div>
      </SheetContent>
    </Sheet>
  );
}
