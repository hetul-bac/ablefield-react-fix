import { useState, useCallback } from "react";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import { Label } from "../ui/label";
import {
  useConnectorData,
  extractConnectionIds,
} from "../../hooks/useConnectorData";
import { collectHIPAAEvidence } from "../../lib/api/healthcare";
import {
  showSuccessToast,
  showErrorToast,
  showLoadingToast,
  dismissToast,
} from "../../lib/toast-notifications";
import { Send } from "lucide-react";

interface SafeguardsTabsViewProps {
  onEvidenceCollected?: () => void;
}

export function SafeguardsTabsView({
  onEvidenceCollected,
}: SafeguardsTabsViewProps = {}) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Get AWS HIPAA connection ID
  const { data: connectorData } = useConnectorData();
  const connectionIds = connectorData
    ? extractConnectionIds(connectorData)
    : {};
  const awsHipaaConnectionId = connectionIds["aws-hipaa"];

  // Unified state for all checkboxes
  const [checkboxStates, setCheckboxStates] = useState({
    // Administrative tab checkboxes
    accessManagement: false,
    dataBackupPlan: false,
    loginMonitoring: false,
    evaluation: false,
    // Technical tab checkboxes
    accessControl: false,
    auditControls: false,
    authentication: false,
    transmissionSecurity: false,
  });

  // Submit checkbox selections to API (only called manually via button)
  const submitSelections = useCallback(async () => {
    if (!awsHipaaConnectionId) {
      showErrorToast("AWS HIPAA connection not found", {
        description: "Please configure AWS HIPAA connector first",
      });
      return;
    }

    setIsSubmitting(true);
    const loadingToastId = showLoadingToast("Collecting evidence...");

    try {
      const payload = {
        selections: {
          collect_access_mgmt: checkboxStates.accessManagement,
          collect_backup: checkboxStates.dataBackupPlan,
          collect_login_mon: checkboxStates.loginMonitoring,
          collect_evaluation: checkboxStates.evaluation,
          collect_access_ctrl: checkboxStates.accessControl,
          collect_audit: checkboxStates.auditControls,
          collect_auth: checkboxStates.authentication,
          collect_transmission: checkboxStates.transmissionSecurity,
        },
      };

      await collectHIPAAEvidence(awsHipaaConnectionId, payload);

      dismissToast(loadingToastId);
      showSuccessToast("Evidence collection started", {
        description: "Evidence collection has been initiated successfully",
      });

      // Redirect to AI Rule Interpreter tab after successful API call
      if (onEvidenceCollected) {
        onEvidenceCollected();
      }
    } catch (error: any) {
      dismissToast(loadingToastId);
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to collect evidence";
      showErrorToast(errorMessage, {
        description:
          "Please try again or contact support if the issue persists",
      });
      console.error("Error submitting HIPAA evidence collection:", error);
    } finally {
      setIsSubmitting(false);
    }
  }, [awsHipaaConnectionId, checkboxStates]);

  // Handle checkbox change - only update state, no API call
  const handleCheckboxChange = useCallback(
    (key: keyof typeof checkboxStates, checked: boolean) => {
      setCheckboxStates((prev) => ({
        ...prev,
        [key]: checked,
      }));
    },
    []
  );

  // Administrative checkbox handlers
  const handleAdminCheckboxChange = (
    key:
      | "accessManagement"
      | "dataBackupPlan"
      | "loginMonitoring"
      | "evaluation",
    checked: boolean
  ) => {
    handleCheckboxChange(key, checked);
  };

  // Technical checkbox handlers
  const handleTechnicalCheckboxChange = (
    key:
      | "accessControl"
      | "auditControls"
      | "authentication"
      | "transmissionSecurity",
    checked: boolean
  ) => {
    handleCheckboxChange(key, checked);
  };

  return (
    <div className='space-y-6'>
      {/* Administrative Controls Checkboxes */}
      <Card className='p-6'>
        <h3 className='text-lg font-semibold text-brand-blue dark:text-white mb-4'>
          Administrative Controls
        </h3>
        <div className='space-y-4'>
          <div className='flex items-center space-x-3'>
            <Checkbox
              id='admin-access-management'
              checked={checkboxStates.accessManagement}
              onCheckedChange={(checked) =>
                handleAdminCheckboxChange(
                  "accessManagement",
                  checked as boolean
                )
              }
              disabled={isSubmitting}
            />
            <Label
              htmlFor='admin-access-management'
              className='text-sm font-normal cursor-pointer text-brand-blue dark:text-white'
            >
              Access Management (164.308(a)(4))
            </Label>
          </div>
          <div className='flex items-center space-x-3'>
            <Checkbox
              id='admin-data-backup-plan'
              checked={checkboxStates.dataBackupPlan}
              onCheckedChange={(checked) =>
                handleAdminCheckboxChange("dataBackupPlan", checked as boolean)
              }
              disabled={isSubmitting}
            />
            <Label
              htmlFor='admin-data-backup-plan'
              className='text-sm font-normal cursor-pointer text-brand-blue dark:text-white'
            >
              Data Backup Plan (164.308(a)(7))
            </Label>
          </div>
          <div className='flex items-center space-x-3'>
            <Checkbox
              id='admin-login-monitoring'
              checked={checkboxStates.loginMonitoring}
              onCheckedChange={(checked) =>
                handleAdminCheckboxChange("loginMonitoring", checked as boolean)
              }
              disabled={isSubmitting}
            />
            <Label
              htmlFor='admin-login-monitoring'
              className='text-sm font-normal cursor-pointer text-brand-blue dark:text-white'
            >
              Log-in Monitoring (164.308(a)(5))
            </Label>
          </div>
          <div className='flex items-center space-x-3'>
            <Checkbox
              id='admin-evaluation'
              checked={checkboxStates.evaluation}
              onCheckedChange={(checked) =>
                handleAdminCheckboxChange("evaluation", checked as boolean)
              }
              disabled={isSubmitting}
            />
            <Label
              htmlFor='admin-evaluation'
              className='text-sm font-normal cursor-pointer text-brand-blue dark:text-white'
            >
              Evaluation (164.308(a)(8))
            </Label>
          </div>
        </div>
      </Card>

      {/* Technical Controls Checkboxes */}
      <Card className='p-6'>
        <h3 className='text-lg font-semibold text-brand-blue dark:text-white mb-4'>
          Technical Controls
        </h3>
        <div className='space-y-4'>
          <div className='flex items-center space-x-3'>
            <Checkbox
              id='tech-access-control'
              checked={checkboxStates.accessControl}
              onCheckedChange={(checked) =>
                handleTechnicalCheckboxChange(
                  "accessControl",
                  checked as boolean
                )
              }
              disabled={isSubmitting}
            />
            <Label
              htmlFor='tech-access-control'
              className='text-sm font-normal cursor-pointer text-brand-blue dark:text-white'
            >
              Access Control (164.312(a)(1))
            </Label>
          </div>
          <div className='flex items-center space-x-3'>
            <Checkbox
              id='tech-audit-controls'
              checked={checkboxStates.auditControls}
              onCheckedChange={(checked) =>
                handleTechnicalCheckboxChange(
                  "auditControls",
                  checked as boolean
                )
              }
              disabled={isSubmitting}
            />
            <Label
              htmlFor='tech-audit-controls'
              className='text-sm font-normal cursor-pointer text-brand-blue dark:text-white'
            >
              Audit Controls (164.312(b))
            </Label>
          </div>
          <div className='flex items-center space-x-3'>
            <Checkbox
              id='tech-authentication'
              checked={checkboxStates.authentication}
              onCheckedChange={(checked) =>
                handleTechnicalCheckboxChange(
                  "authentication",
                  checked as boolean
                )
              }
              disabled={isSubmitting}
            />
            <Label
              htmlFor='tech-authentication'
              className='text-sm font-normal cursor-pointer text-brand-blue dark:text-white'
            >
              Authentication (164.312(d))
            </Label>
          </div>
          <div className='flex items-center space-x-3'>
            <Checkbox
              id='tech-transmission-security'
              checked={checkboxStates.transmissionSecurity}
              onCheckedChange={(checked) =>
                handleTechnicalCheckboxChange(
                  "transmissionSecurity",
                  checked as boolean
                )
              }
              disabled={isSubmitting}
            />
            <Label
              htmlFor='tech-transmission-security'
              className='text-sm font-normal cursor-pointer text-brand-blue dark:text-white'
            >
              Transmission Security (164.312(e))
            </Label>
          </div>
        </div>
      </Card>

      {/* Collect Evidence Button */}
      <div className='flex items-center justify-end'>
        <Button
          onClick={submitSelections}
          disabled={isSubmitting || !awsHipaaConnectionId}
          className='gap-2 bg-brand-blue hover:bg-brand-blue/90 text-white shadow-sm hover:shadow-md transition-all'
          aria-label='Collect Evidence'
        >
          <Send className='w-4 h-4' />
          {isSubmitting ? "Collecting..." : "Collect Evidence"}
        </Button>
      </div>
    </div>
  );
}
