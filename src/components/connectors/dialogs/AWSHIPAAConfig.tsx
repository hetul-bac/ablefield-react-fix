import { useState, useEffect } from "react";
import { useAppSelector } from "../../../store/hooks";
import { Card } from "../../ui/card";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Button } from "../../ui/button";
import { Badge } from "../../ui/badge";
import { Shield, Copy, Loader2, AlertCircle } from "lucide-react";
import {
  showSuccessToast,
  showErrorToast,
} from "../../../lib/toast-notifications";
import { copyToClipboard as copyToClipboardUtil } from "../../utils/clipboard";
import {
  useCreateAWSConnection,
  type AWSExternalIdResponse,
} from "../../../hooks/useAWSExternalId";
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

interface AWSHIPAAConfigProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  connector: Connector | null;
  connectionId?: string | null;
  connectorDetails?: ConnectorConnection["details"] | null;
  awsExternalIdData?: AWSExternalIdResponse | null;
  isLoadingExternalId?: boolean;
  onConfigurationComplete: (connectorId: string, config: any) => void;
  onConnectorDelete?: (connectorId: string) => void;
}

export function AWSHIPAAConfig({
  open,
  onOpenChange,
  connector,
  connectionId,
  connectorDetails,
  awsExternalIdData,
  isLoadingExternalId = false,
  onConfigurationComplete,
  onConnectorDelete,
}: AWSHIPAAConfigProps) {
  const [isConfiguring, setIsConfiguring] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Get organization ID from Redux
  const { userInfo } = useAppSelector((state) => state.user);
  const companyMembership = userInfo?.company_memberships?.[0];
  const organizationId = companyMembership?.id || companyMembership?.company_id || "";

  // Form state
  const [roleArn, setRoleArn] = useState("");
  const [awsExternalId, setAwsExternalId] = useState("");
  const [verifyImmediately, setVerifyImmediately] = useState(true);

  // Mutations
  const createAWSConnectionMutation = useCreateAWSConnection();
  const deleteConnectorMutation = useDeleteConnector();

  // Set external ID from awsExternalIdData when available
  useEffect(() => {
    if (awsExternalIdData?.external_id) {
      setAwsExternalId(awsExternalIdData.external_id);
    }
  }, [awsExternalIdData]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      setRoleArn("");
      setAwsExternalId("");
      setVerifyImmediately(true);
      setShowDeleteConfirm(false);
      setIsDeleting(false);
    }
  }, [open]);

  const copyToClipboard = async (text: string) => {
    if (!text?.trim()) {
      showErrorToast("Nothing to copy");
      return;
    }
    const ok = await copyToClipboardUtil(text);
    if (ok) showSuccessToast("Copied to clipboard");
    else showErrorToast("Failed to copy. Please select and copy manually.");
  };

  const handleSave = async () => {
    if (!connector) return;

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
      title='AWS HIPAA Configuration'
      description='Configure secure AWS connection for HIPAA compliance'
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
        <Card className='p-4 border-2 border-orange-500/30 bg-gradient-to-br from-orange-500/5 to-transparent'>
          <div className='flex items-center gap-2 mb-4'>
            <Shield className='h-5 w-5 text-orange-500' />
            <h4 className='font-medium text-brand-blue dark:text-white'>
              AWS Configuration Setup
            </h4>
          </div>

          {isLoadingExternalId ? (
            <div className='flex items-center gap-2 py-4'>
              <Loader2 className='h-4 w-4 animate-spin text-orange-500' />
              <span className='text-sm text-muted-foreground'>
                Generating external ID...
              </span>
            </div>
          ) : awsExternalIdData ? (
            <div className='space-y-4'>
              {/* Trust Account ID */}
              <div className='space-y-1.5'>
                <Label className='text-sm font-medium text-brand-blue dark:text-white'>
                  Trust Account ID
                </Label>
                <div className='flex items-center gap-2'>
                  <code className='flex-1 p-2 bg-muted rounded text-sm font-mono'>
                    {awsExternalIdData.trust_account_id}
                  </code>
                  <Button
                    type='button'
                    variant='outline'
                    size='sm'
                    onClick={() =>
                      copyToClipboard(awsExternalIdData.trust_account_id)
                    }
                  >
                    <Copy className='h-4 w-4' />
                  </Button>
                </div>
              </div>

              {/* Setup Instructions */}
              {awsExternalIdData.instructions && (
                <div className='space-y-2'>
                  <Label className='text-sm font-medium text-brand-blue dark:text-white'>
                    Setup Instructions
                  </Label>
                  <div className='bg-muted/50 rounded-lg p-3 space-y-2'>
                    {Object.entries(awsExternalIdData.instructions).map(
                      ([key, value]) => (
                        <div key={key} className='flex gap-2 text-sm'>
                          <Badge
                            variant='outline'
                            className='shrink-0 h-5 w-5 p-0 flex items-center justify-center text-xs'
                          >
                            {key.replace("step_", "")}
                          </Badge>
                          <span className='text-muted-foreground'>{value}</span>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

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
                Failed to generate external ID. Please close and try again.
              </span>
            </div>
          )}
        </Card>
      </div>
    </ConnectorSideDialog>
  );
}
