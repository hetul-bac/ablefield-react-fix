import { useState } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { useUser } from "../lib/user-context";
import {
  getPagePermissions,
  primaryRoleDisplayToUserRole,
} from "../lib/role-permissions";
import { Badge } from "./ui/badge";
import { Checkbox } from "./ui/checkbox";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import {
  Loader2,
  Play,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  HelpCircle,
  Clock,
  Info,
} from "lucide-react";
import {
  showErrorToast,
  showLoadingToast,
  showSuccessToast,
  dismissToast,
} from "../lib/toast-notifications";
import {
  runValidation,
  type ValidationRunResponse,
  type ValidationResult,
} from "../lib/api/healthcare";
import {
  useConnectorData,
  extractConnectionIds,
  extractConnectorDetails,
} from "../hooks/useConnectorData";
import { EVIDENCE_TO_CONTROL_MAPPING } from "../constants/hipaa-controls";
import { runPeopleSoftValidation, runDcaaValidation } from "../lib/api/sox";
import { useAppSelector } from "../store/hooks";
import { Alert, AlertDescription } from "./ui/alert";

/** DCAA control to query mapping – required connector queries per control */
const DCAA_CONTROL_QUERIES: Record<string, string[]> = {
  P10A: ["QRY_DCAA_TRANSFER_ACTIVITY"],
  P10B: ["QRY_DCAA_PC_TO_GL_TRACE", "QRY_DCAA_PC_COST_DETAIL"],
  P11D: ["QRY_DCAA_PC_COST_DETAIL"],
  P11E: [
    "QRY_DCAA_INDIRECT_BASE_ACTIVIT",
    "QRY_DCAA_INDIRECT_POOL_ACTIVIT",
    "QRY_DCAA_BASE_DISCOVERY",
  ],
  P12C: ["QRY_DCAA_TIMESHEET_STATUS", "QRY_DCAA_TIMESHEET_EDITS"],
};

/** A-123/SOX control to query mapping – required connector queries per control */
const SOX_CONTROL_QUERIES: Record<string, string[]> = {
  P10A: [
    "GL_JOURNAL_A123_STANDARD",
    "ABF_BI_INVOICE_HDR_2",
    "AP_VOUCHER_ACCTG__PS_NVISION_",
    "EX4500_NO_PROMPT",
  ],
  P10B: [
    "GL_JOURNAL_A123_STANDARD",
    "ABF_BI_INVOICE_HDR_2",
    "AP_VOUCHER_ACCTG__PS_NVISION_",
  ],
  P10C: [
    "GL_JOURNAL_A123_STANDARD",
    "QRY_SOX_USER_ROLES",
    "QRY_SOX_ROLE_PERMISSIONLISTS",
    "QRY_SOX_PERMLIST_AUTH_ITEMS",
  ],
  P10D: ["GL_JOURNAL_A123_STANDARD"],
  P11A: ["QRY_SOX_USER_LIST", "QRY_SOX_USER_ROLE_ASSIGNMENTS"],
  P11D: [
    "GL_JOURNAL_A123_STANDARD",
    "ABF_BI_INVOICE_HDR_2",
    "AP_VOUCHER_ACCTG__PS_NVISION_",
    "EX4500_NO_PROMPT",
  ],
  P11E: [
    "GL_JOURNAL_A123_STANDARD",
    "ABF_BI_INVOICE_HDR_2",
    "AP_VOUCHER_ACCTG__PS_NVISION_",
    "EX4500_NO_PROMPT",
  ],
};

// Descriptions for each HIPAA safeguard
const safeguardDescriptions: Record<string, string> = {
  encryptionAtRest:
    "Ensures that all electronic protected health information (ePHI) stored on systems and devices is encrypted using industry-standard encryption algorithms. This protects data from unauthorized access even if physical storage is compromised.",
  encryptionInTransit:
    "Requires encryption of ePHI when it is transmitted over electronic communications networks. This protects data from interception during transmission between systems or users.",
  auditControls:
    "Implements hardware, software, and procedural mechanisms to record and examine activity in information systems that contain or use ePHI. This enables tracking of access and modifications to protected data.",
  accessControl:
    "Implements technical policies and procedures for electronic information systems that maintain ePHI to allow access only to those persons or software programs that have been granted access rights. This ensures only authorized users can access sensitive data.",
  authentication:
    "Implements procedures to verify that a person or entity seeking access to ePHI is the one claimed. This includes multi-factor authentication and secure credential management.",
  accessManagement:
    "Implements procedures for the authorization and/or supervision of workforce members who work with ePHI or in locations where it might be accessed. Includes regular rotation of access keys and credentials.",
  dataBackupPlan:
    "Establishes and implements procedures to create and maintain retrievable exact copies of ePHI. This ensures data can be recovered in case of system failure, disaster, or data corruption.",
  loginMonitoring:
    "Implements procedures for monitoring log-in attempts and reporting discrepancies. This helps detect unauthorized access attempts and security incidents.",
  evaluation:
    "Performs periodic technical and non-technical evaluations to ensure security policies and procedures meet HIPAA requirements. This includes regular security assessments and compliance reviews.",
};

// SOX controls for Financial (AI Rule Interpreter) – no change for finance
const SOX_CONTROLS_FINANCIAL = [
  "P10A",
  "P10B",
  "P10C",
  "P10D",
  "P11A",
  "P11D",
  "P11E",
] as const;

// SOX controls for Workforce (AI Rule Interpreter) – subset for DCAA
const SOX_CONTROLS_WORKFORCE = [
  "P10A",
  "P10B",
  "P11D",
  "P11E",
  "P12C",
] as const;

// All SOX control IDs used by either module (for checkbox state init)
const ALL_SOX_CONTROL_IDS = [
  ...new Set([...SOX_CONTROLS_FINANCIAL, ...SOX_CONTROLS_WORKFORCE]),
];

const soxControlLabels: Record<string, string> = {
  P10A: "Approvals & Authorizations",
  P10B: "Verifications & Reconciliations",
  P10C: "Segregation of Duties",
  P10D: "Supervisory Reviews",
  P10E: "Physical & Custodial Controls",
  P11A: "Logical Access Controls",
  P11B: "Change Management Controls",
  P11C: "IT Operations Controls",
  P11D: "Application Input Controls",
  P11E: "App Processing & Output Controls",
  P12A: "Policies & Procedures",
  P12B: "Procedure Deployment",
  P12C: "Training & Communication",
  P12D: "Exception Handling",
};

const soxControlDescriptions: Record<string, string> = {
  P10A: "Controls that ensure transactions and significant changes are approved by authorized personnel before execution. This includes approval workflows and authorization matrices.",
  P10B: "Controls that verify accuracy of financial data through reconciliation procedures and independent verification. Includes balance reconciliations and exception reviews.",
  P10C: "Controls that separate conflicting duties among individuals to reduce risk of fraud or error. No single person should initiate, approve, record, and review the same transaction.",
  P10D: "Controls that require supervisory review and sign-off on significant transactions, journal entries, or changes. Ensures appropriate oversight of financial processes.",
  P11A: "IT controls that restrict access to systems, applications, and data based on user roles and permissions. Includes user access provisioning, access reviews, password policies, and segregation of duties in IT systems.",
  P11D: "IT controls that validate, authenticate, and ensure completeness and accuracy of data entered into applications. Includes input validation, edit checks, and system access at point of entry.",
  P11E: "IT controls that ensure accurate processing and review of system output and reports. Covers processing logic, output review, and distribution of reports to appropriate parties.",
  P12C: "Controls that ensure personnel are trained on policies and procedures and that compliance communication is effective. Includes training programs, awareness communications, and documentation of training completion.",
};

interface RuleInterpreterEngineProps {
  moduleType: "healthcare" | "financial" | "workforce";
  isValidating?: boolean;
  onValidationSuccess?: (runId: string) => void;
}

export function RuleInterpreterEngine({
  moduleType,
  isValidating = false,
  onValidationSuccess,
}: RuleInterpreterEngineProps) {
  const { primaryRole } = useUser();
  const roleKey = primaryRoleDisplayToUserRole(primaryRole ?? null) ?? "teamMember";
  const compliancePath =
    moduleType === "healthcare"
      ? "/compliance/healthcare"
      : moduleType === "financial"
        ? "/compliance/financials"
        : "/compliance/workforce";
  const pagePerms = getPagePermissions(compliancePath, roleKey);

  // Get connector data and derived IDs / details
  const { data: connectorData } = useConnectorData();
  const connectionIds = connectorData
    ? extractConnectionIds(connectorData)
    : {};
  const connectorDetails = connectorData
    ? extractConnectorDetails(connectorData)
    : {};
  const awsHipaaConnectionId = connectionIds["aws-hipaa"];
  const peopleSoftConnectionId = connectionIds["peoplesoft-oracle"];
  const peopleSoftDcaaConnectionId = connectionIds["peoplesoft-dcaa"];

  // Available queries from connector (get connector details API). SOX can be at connection_metadata.sox_queries or connection_metadata.peoplesoft_connection_metadata.sox_queries.
  const peoplesoftOracleDetails = connectorDetails["peoplesoft-oracle"] as
    | {
        connection_metadata?: {
          sox_queries?: string[];
          peoplesoft_connection_metadata?: { sox_queries?: string[] };
        };
      }
    | undefined;
  const soxAvailableQueries: string[] =
    peoplesoftOracleDetails?.connection_metadata?.sox_queries ??
    peoplesoftOracleDetails?.connection_metadata?.peoplesoft_connection_metadata
      ?.sox_queries ??
    [];
  const dcaaAvailableQueries: string[] =
    (connectorDetails["peoplesoft-dcaa"] as any)?.connection_metadata
      ?.dcaa_queries ?? [];

  /** Returns true if all queries required for this control are present in the connector */
  const isControlSupportedByConnector = (
    controlId: string,
    availableQueries: string[],
    controlQueryMapping: Record<string, string[]>
  ): boolean => {
    const required = controlQueryMapping[controlId];
    if (!required || required.length === 0) return true;
    return required.every((q) => availableQueries.includes(q));
  };

  // Get user info from Redux to access microsoft_email
  const { userInfo } = useAppSelector((state) => state.user);

  const [checkboxStates, setCheckboxStates] = useState({
    encryptionAtRest: false,
    encryptionInTransit: false,
    auditControls: false,
    accessControl: false,
    authentication: false,
    accessManagement: false,
    dataBackupPlan: false,
    loginMonitoring: false,
    evaluation: false,
  });
  const [financialCheckboxStates, setFinancialCheckboxStates] = useState<
    Record<string, boolean>
  >(Object.fromEntries(ALL_SOX_CONTROL_IDS.map((id) => [id, false])));
  const [dcaaStartDate, setDcaaStartDate] = useState(() => "2024-01-01");
  const [dcaaEndDate, setDcaaEndDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [dcaaDateDialogOpen, setDcaaDateDialogOpen] = useState(false);
  const [isRunningValidation, setIsRunningValidation] = useState(false);
  const [validationResults, setValidationResults] =
    useState<ValidationRunResponse | null>(null);

  // Map checkboxes to HIPAA control IDs using EVIDENCE_TO_CONTROL_MAPPING
  const getControlIds = (): string[] => {
    const controls: string[] = [];

    if (checkboxStates.encryptionAtRest) {
      controls.push(EVIDENCE_TO_CONTROL_MAPPING.encryption_at_rest);
    }
    if (checkboxStates.encryptionInTransit) {
      controls.push(EVIDENCE_TO_CONTROL_MAPPING.encryption_in_transit);
    }
    if (checkboxStates.auditControls) {
      controls.push(EVIDENCE_TO_CONTROL_MAPPING.audit_logging);
    }
    if (checkboxStates.accessControl) {
      controls.push(EVIDENCE_TO_CONTROL_MAPPING.access_control);
    }
    if (checkboxStates.authentication) {
      controls.push(EVIDENCE_TO_CONTROL_MAPPING.authentication_mfa);
    }
    if (checkboxStates.accessManagement) {
      controls.push(EVIDENCE_TO_CONTROL_MAPPING.access_key_rotation);
    }
    if (checkboxStates.dataBackupPlan) {
      controls.push(EVIDENCE_TO_CONTROL_MAPPING.backup_recovery);
    }
    if (checkboxStates.loginMonitoring) {
      controls.push(EVIDENCE_TO_CONTROL_MAPPING.login_monitoring);
    }
    if (checkboxStates.evaluation) {
      controls.push(EVIDENCE_TO_CONTROL_MAPPING.evaluation);
    }

    return controls;
  };

  const handleRunValidation = async () => {
    const selectedControls = getControlIds();

    if (selectedControls.length === 0) {
      showErrorToast("No controls selected", {
        description: "Please select at least one control to validate",
      });
      return;
    }

    if (!awsHipaaConnectionId) {
      showErrorToast(
        "AWS HIPAA connector is not configured. Please configure it first."
      );
      return;
    }

    setIsRunningValidation(true);
    const loadingToastId = showLoadingToast("Running validation...");

    try {
      // Prepare validation request data
      const validationData: {
        controls: string[];
        user_email?: string;
        user_id?: string;
        organization_id?: string;
      } = {
        controls: selectedControls,
      };

      // Get organization ID from userInfo
      const companyMembership = userInfo?.company_memberships?.[0];
      const organizationId =
        companyMembership?.id || companyMembership?.company_id;

      // Add user_email if microsoft_email exists and is not empty
      if (userInfo?.microsoft_email && userInfo.microsoft_email.trim()) {
        validationData.user_email = userInfo.microsoft_email;
      }

      // Add user_id if available
      if (userInfo?.id) {
        validationData.user_id = userInfo.id;
      }

      // Add organization_id if available
      if (organizationId) {
        validationData.organization_id = organizationId;
      }

      const response = await runValidation(
        awsHipaaConnectionId,
        validationData
      );

      dismissToast(loadingToastId);

      // Handle asynchronous validation response (when user_email is provided)
      if (response.status === "PROCESSING" && response.job_id) {
        let successMessage = "Validation started successfully!";
        let description =
          response.message || "Process is running in background.";

        // Add email notification info if available
        if (response.notification_status?.will_send_email) {
          description += ` ${response.notification_status.email_message || ""}`;
        }

        showSuccessToast(successMessage, {
          description: description,
          duration: 6000,
        });

        // Call the success callback with job_id if provided
        if (onValidationSuccess && response.job_id) {
          onValidationSuccess(response.job_id);
        }

        // Don't set validation results for async processing
        // Results will be available later via job_id
        return;
      }

      // Handle synchronous validation response (when user_email is not provided)
      if (response.results && response.summary) {
        setValidationResults(response);
        showSuccessToast("Validation completed successfully", {
          description: `Validated ${response?.summary?.total || 0} control${
            (response?.summary?.total || 0) > 1 ? "s" : ""
          }`,
        });

        // Call the success callback with run_id if provided
        if (onValidationSuccess && response.run_id) {
          onValidationSuccess(response.run_id);
        }
      } else {
        // Fallback for other response formats
        showSuccessToast(
          response.message || "Validation completed successfully"
        );
        if (onValidationSuccess && (response.job_id || response.run_id)) {
          onValidationSuccess(response.job_id || response.run_id || "");
        }
      }
    } catch (error: any) {
      dismissToast(loadingToastId);
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to run validation";
      showErrorToast(errorMessage, {
        description:
          "Please try again or contact support if the issue persists",
      });
      console.error("Error running validation:", error);
    } finally {
      setIsRunningValidation(false);
    }
  };

  const handleRunFinancialValidation = async () => {
    const selectedControlIds = SOX_CONTROLS_FINANCIAL.filter(
      (id) => financialCheckboxStates[id]
    );

    if (selectedControlIds.length === 0) {
      showErrorToast("No controls selected", {
        description: "Please select at least one control to validate",
      });
      return;
    }

    if (!peopleSoftConnectionId) {
      showErrorToast(
        "PeopleSoft connector is not configured. Please configure it first."
      );
      return;
    }

    const unsupportedFinancial = selectedControlIds.filter(
      (id) =>
        !isControlSupportedByConnector(
          id,
          soxAvailableQueries,
          SOX_CONTROL_QUERIES
        )
    );
    if (unsupportedFinancial.length > 0) {
      const labels = unsupportedFinancial
        .map((id) => `${soxControlLabels[id]} (${id})`)
        .join(", ");
      showErrorToast("Update your connector for selected controls", {
        description: `The following selected controls require additional queries in your connector: ${labels}. Please update your connector to use these controls.`,
        duration: 8000,
      });
      return;
    }

    setIsRunningValidation(true);
    const loadingToastId = showLoadingToast("Running validation...");

    try {
      const payload: {
        control_ids: string[];
        user_id: string;
        user_email?: string;
      } = {
        control_ids: selectedControlIds,
        user_id: userInfo?.id ?? "",
      };

      if (userInfo?.microsoft_email?.trim()) {
        payload.user_email = userInfo.microsoft_email.trim();
      }

      const response = await runPeopleSoftValidation(
        peopleSoftConnectionId,
        payload
      );

      dismissToast(loadingToastId);
      showSuccessToast(
        response.message ?? "Validation completed successfully",
        response.job_id
          ? {
              description:
                "Process is running in background. You will be notified when complete.",
              duration: 6000,
            }
          : undefined
      );
      if (onValidationSuccess && (response.job_id ?? response.run_id)) {
        onValidationSuccess(response.job_id ?? response.run_id ?? "");
      }
    } catch (error: any) {
      dismissToast(loadingToastId);
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to run validation";
      showErrorToast(errorMessage, {
        description:
          "Please try again or contact support if the issue persists",
      });
      console.error("Error running financial validation:", error);
    } finally {
      setIsRunningValidation(false);
    }
  };

  const handleRunWorkforceValidation = async () => {
    const selectedControlIds = SOX_CONTROLS_WORKFORCE.filter(
      (id) => financialCheckboxStates[id]
    );

    if (selectedControlIds.length === 0) {
      showErrorToast("No controls selected", {
        description: "Please select at least one control to validate",
      });
      return;
    }

    if (!dcaaStartDate?.trim()) {
      showErrorToast("Start date is required", {
        description: "Please select a start date before running validation",
      });
      return;
    }
    if (!dcaaEndDate?.trim()) {
      showErrorToast("End date is required", {
        description: "Please select an end date before running validation",
      });
      return;
    }

    const workforceConnectorId = peopleSoftDcaaConnectionId || "";
    if (!workforceConnectorId) {
      showErrorToast(
        "PeopleSoft Production (DCAA) connector is not configured. Please configure it first."
      );
      return;
    }

    const unsupportedWorkforce = selectedControlIds.filter(
      (id) =>
        !isControlSupportedByConnector(
          id,
          dcaaAvailableQueries,
          DCAA_CONTROL_QUERIES
        )
    );
    if (unsupportedWorkforce.length > 0) {
      const labels = unsupportedWorkforce
        .map((id) => `${soxControlLabels[id]} (${id})`)
        .join(", ");
      showErrorToast("Update your connector for selected controls", {
        description: `The following selected controls require additional queries in your connector: ${labels}. Please update your connector to use these controls.`,
        duration: 8000,
      });
      return;
    }

    const companyMembership = userInfo?.company_memberships?.[0];
    const organizationId =
      companyMembership?.id ?? companyMembership?.company_id ?? "";
    if (!organizationId) {
      showErrorToast("Organization not found", {
        description: "Unable to determine organization. Please try again.",
      });
      return;
    }

    setIsRunningValidation(true);
    const loadingToastId = showLoadingToast("Running validation...");

    try {
      const payload: {
        control_ids: string[];
        start_date: string;
        end_date: string;
        user_id: string;
        organization_id: string;
        user_email?: string;
      } = {
        control_ids: selectedControlIds,
        start_date: dcaaStartDate,
        end_date: dcaaEndDate,
        user_id: userInfo?.id ?? "",
        organization_id: organizationId,
      };
      if (userInfo?.microsoft_email?.trim()) {
        payload.user_email = userInfo.microsoft_email.trim();
      }
      const response = await runDcaaValidation(workforceConnectorId, payload);

      dismissToast(loadingToastId);
      showSuccessToast("Validation completed successfully", {
        description: response.message ?? "Validation completed successfully.",
        ...(response.job_id ? { duration: 6000 } : {}),
      });
      // Reset workforce checkboxes after successful run
      setFinancialCheckboxStates((prev) => {
        const next = { ...prev };
        SOX_CONTROLS_WORKFORCE.forEach((id) => {
          next[id] = false;
        });
        return next;
      });
      if (onValidationSuccess && (response.job_id ?? response.run_id)) {
        onValidationSuccess(response.job_id ?? response.run_id ?? "");
      }
    } catch (error: any) {
      dismissToast(loadingToastId);
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to run validation";
      showErrorToast(errorMessage, {
        description:
          "Please try again or contact support if the issue persists",
      });
      console.error("Error running workforce validation:", error);
    } finally {
      setIsRunningValidation(false);
    }
  };

  return (
    <div className='space-y-6'>
      {/* Header Section */}

      {/* Checkboxes Section - Only for Healthcare */}
      {moduleType === "healthcare" && (
        <Card className='p-6'>
          <h3 className='text-lg font-semibold text-brand-blue dark:text-white mb-2'>
            HIPAA Safeguards for Evidence Collection
          </h3>
          <p className='text-sm text-muted-foreground mb-4'>
            Select the HIPAA safeguards you want to validate. The system will
            collect evidence for each selected safeguard and run validation to
            measure compliance with HIPAA requirements.
          </p>
          {(() => {
            const hipaaKeys = [
              "encryptionAtRest",
              "encryptionInTransit",
              "auditControls",
              "accessControl",
              "authentication",
              "accessManagement",
              "dataBackupPlan",
              "loginMonitoring",
              "evaluation",
            ] as const;
            const allChecked = hipaaKeys.every((k) => checkboxStates[k]);
            const someChecked = hipaaKeys.some((k) => checkboxStates[k]);
            return (
              <div className='flex items-center space-x-3 mb-4 pb-4 border-b'>
                <Checkbox
                  id='ai-hipaa-select-all'
                  checked={
                    allChecked ? true : someChecked ? "indeterminate" : false
                  }
                  onCheckedChange={(checked) => {
                    const value = checked === true;
                    setCheckboxStates((prev) => ({
                      ...prev,
                      ...Object.fromEntries(hipaaKeys.map((k) => [k, value])),
                    }));
                  }}
                />
                <Label
                  htmlFor='ai-hipaa-select-all'
                  className='text-sm font-semibold cursor-pointer text-brand-blue dark:text-white'
                >
                  Select all
                </Label>
              </div>
            );
          })()}
          <div className='grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-4'>
            {/* Column 1 */}
            <div className='space-y-4'>
              <div className='flex items-center space-x-3'>
                <Checkbox
                  id='ai-encryption-at-rest'
                  checked={checkboxStates.encryptionAtRest}
                  onCheckedChange={(checked) =>
                    setCheckboxStates((prev) => ({
                      ...prev,
                      encryptionAtRest: checked as boolean,
                    }))
                  }
                />
                <Label
                  htmlFor='ai-encryption-at-rest'
                  className='text-sm font-normal cursor-pointer text-brand-blue dark:text-white'
                >
                  Encryption at Rest
                </Label>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className='w-4 h-4 text-muted-foreground hover:text-brand-blue cursor-help' />
                  </TooltipTrigger>
                  <TooltipContent className='max-w-xs'>
                    <p>{safeguardDescriptions.encryptionAtRest}</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <div className='flex items-center space-x-3'>
                <Checkbox
                  id='ai-access-control'
                  checked={checkboxStates.accessControl}
                  onCheckedChange={(checked) =>
                    setCheckboxStates((prev) => ({
                      ...prev,
                      accessControl: checked as boolean,
                    }))
                  }
                />
                <Label
                  htmlFor='ai-access-control'
                  className='text-sm font-normal cursor-pointer text-brand-blue dark:text-white'
                >
                  Access Control
                </Label>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className='w-4 h-4 text-muted-foreground hover:text-brand-blue cursor-help' />
                  </TooltipTrigger>
                  <TooltipContent className='max-w-xs'>
                    <p>{safeguardDescriptions.accessControl}</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <div className='flex items-center space-x-3'>
                <Checkbox
                  id='ai-data-backup-plan'
                  checked={checkboxStates.dataBackupPlan}
                  onCheckedChange={(checked) =>
                    setCheckboxStates((prev) => ({
                      ...prev,
                      dataBackupPlan: checked as boolean,
                    }))
                  }
                />
                <Label
                  htmlFor='ai-data-backup-plan'
                  className='text-sm font-normal cursor-pointer text-brand-blue dark:text-white'
                >
                  Data Backup Plan
                </Label>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className='w-4 h-4 text-muted-foreground hover:text-brand-blue cursor-help' />
                  </TooltipTrigger>
                  <TooltipContent className='max-w-xs'>
                    <p>{safeguardDescriptions.dataBackupPlan}</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>

            {/* Column 2 */}
            <div className='space-y-4'>
              <div className='flex items-center space-x-3'>
                <Checkbox
                  id='ai-encryption-in-transit'
                  checked={checkboxStates.encryptionInTransit}
                  onCheckedChange={(checked) =>
                    setCheckboxStates((prev) => ({
                      ...prev,
                      encryptionInTransit: checked as boolean,
                    }))
                  }
                />
                <Label
                  htmlFor='ai-encryption-in-transit'
                  className='text-sm font-normal cursor-pointer text-brand-blue dark:text-white'
                >
                  Encryption in Transit
                </Label>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className='w-4 h-4 text-muted-foreground hover:text-brand-blue cursor-help' />
                  </TooltipTrigger>
                  <TooltipContent className='max-w-xs'>
                    <p>{safeguardDescriptions.encryptionInTransit}</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <div className='flex items-center space-x-3'>
                <Checkbox
                  id='ai-authentication'
                  checked={checkboxStates.authentication}
                  onCheckedChange={(checked) =>
                    setCheckboxStates((prev) => ({
                      ...prev,
                      authentication: checked as boolean,
                    }))
                  }
                />
                <Label
                  htmlFor='ai-authentication'
                  className='text-sm font-normal cursor-pointer text-brand-blue dark:text-white'
                >
                  Authentication
                </Label>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className='w-4 h-4 text-muted-foreground hover:text-brand-blue cursor-help' />
                  </TooltipTrigger>
                  <TooltipContent className='max-w-xs'>
                    <p>{safeguardDescriptions.authentication}</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <div className='flex items-center space-x-3'>
                <Checkbox
                  id='ai-login-monitoring'
                  checked={checkboxStates.loginMonitoring}
                  onCheckedChange={(checked) =>
                    setCheckboxStates((prev) => ({
                      ...prev,
                      loginMonitoring: checked as boolean,
                    }))
                  }
                />
                <Label
                  htmlFor='ai-login-monitoring'
                  className='text-sm font-normal cursor-pointer text-brand-blue dark:text-white'
                >
                  Login Monitoring
                </Label>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className='w-4 h-4 text-muted-foreground hover:text-brand-blue cursor-help' />
                  </TooltipTrigger>
                  <TooltipContent className='max-w-xs'>
                    <p>{safeguardDescriptions.loginMonitoring}</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>

            {/* Column 3 */}
            <div className='space-y-4'>
              <div className='flex items-center space-x-3'>
                <Checkbox
                  id='ai-audit-controls'
                  checked={checkboxStates.auditControls}
                  onCheckedChange={(checked) =>
                    setCheckboxStates((prev) => ({
                      ...prev,
                      auditControls: checked as boolean,
                    }))
                  }
                />
                <Label
                  htmlFor='ai-audit-controls'
                  className='text-sm font-normal cursor-pointer text-brand-blue dark:text-white'
                >
                  Audit Controls
                </Label>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className='w-4 h-4 text-muted-foreground hover:text-brand-blue cursor-help' />
                  </TooltipTrigger>
                  <TooltipContent className='max-w-xs'>
                    <p>{safeguardDescriptions.auditControls}</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <div className='flex items-center space-x-3'>
                <Checkbox
                  id='ai-access-management'
                  checked={checkboxStates.accessManagement}
                  onCheckedChange={(checked) =>
                    setCheckboxStates((prev) => ({
                      ...prev,
                      accessManagement: checked as boolean,
                    }))
                  }
                />
                <Label
                  htmlFor='ai-access-management'
                  className='text-sm font-normal cursor-pointer text-brand-blue dark:text-white'
                >
                  Access Key Rotation
                </Label>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className='w-4 h-4 text-muted-foreground hover:text-brand-blue cursor-help' />
                  </TooltipTrigger>
                  <TooltipContent className='max-w-xs'>
                    <p>{safeguardDescriptions.accessManagement}</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <div className='flex items-center space-x-3'>
                <Checkbox
                  id='ai-evaluation'
                  checked={checkboxStates.evaluation}
                  onCheckedChange={(checked) =>
                    setCheckboxStates((prev) => ({
                      ...prev,
                      evaluation: checked as boolean,
                    }))
                  }
                />
                <Label
                  htmlFor='ai-evaluation'
                  className='text-sm font-normal cursor-pointer text-brand-blue dark:text-white'
                >
                  Evaluation
                </Label>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className='w-4 h-4 text-muted-foreground hover:text-brand-blue cursor-help' />
                  </TooltipTrigger>
                  <TooltipContent className='max-w-xs'>
                    <p>{safeguardDescriptions.evaluation}</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>
          </div>
          <div className='mt-6 pt-6 border-t'>
            {pagePerms.canEdit && (
              <div className='flex items-center justify-end'>
                <Button
                  onClick={handleRunValidation}
                  disabled={isRunningValidation}
                  className='gap-2 bg-brand-blue hover:bg-brand-blue/90 text-white shadow-sm hover:shadow-md transition-all'
                >
                  {isRunningValidation ? (
                    <>
                      <Loader2 className='w-4 h-4 animate-spin' />
                      Fetching Evidence & Running Validation...
                    </>
                  ) : (
                    <>
                      <Play className='w-4 h-4' />
                      Run Validation
                    </>
                  )}
                </Button>
              </div>
            )}
            {isRunningValidation && (
              <p className='text-xs text-muted-foreground mt-3 text-right'>
                Please wait while evidence is collected first, then validation
                will run. This may take some time.
              </p>
            )}
          </div>
        </Card>
      )}

      {/* Checkboxes Section - Financial (SOX) */}
      {moduleType === "financial" && (
        <Card className='p-6'>
          <h3 className='text-lg font-semibold text-brand-blue dark:text-white mb-2'>
            SOX Controls for Evidence Collection
          </h3>
          <p className='text-sm text-muted-foreground mb-4'>
            Select the SOX controls you want to validate. The system will
            collect evidence for each selected control and run validation to
            ensure compliance with SOX requirements.
          </p>
          {(() => {
            const allChecked = SOX_CONTROLS_FINANCIAL.every(
              (id) => financialCheckboxStates[id]
            );
            const someChecked = SOX_CONTROLS_FINANCIAL.some(
              (id) => financialCheckboxStates[id]
            );
            return (
              <div className='flex items-center space-x-3 mb-4 pb-4 border-b'>
                <Checkbox
                  id='ai-sox-select-all'
                  checked={
                    allChecked ? true : someChecked ? "indeterminate" : false
                  }
                  onCheckedChange={(checked) => {
                    const value = checked === true;
                    setFinancialCheckboxStates((prev) => ({
                      ...prev,
                      ...Object.fromEntries(
                        SOX_CONTROLS_FINANCIAL.map((id) => [id, value])
                      ),
                    }));
                  }}
                />
                <Label
                  htmlFor='ai-sox-select-all'
                  className='text-sm font-semibold cursor-pointer text-brand-blue dark:text-white'
                >
                  Select all
                </Label>
              </div>
            );
          })()}
          <div className='grid grid-cols-1 md:grid-cols-3 gap-x-1 gap-y-4'>
            {SOX_CONTROLS_FINANCIAL.map((controlId) => {
              const supported = isControlSupportedByConnector(
                controlId,
                soxAvailableQueries,
                SOX_CONTROL_QUERIES
              );
              return (
                <div key={controlId} className='flex items-center space-x-3'>
                  <Checkbox
                    id={`ai-sox-${controlId}`}
                    checked={
                      supported
                        ? financialCheckboxStates[controlId] ?? false
                        : false
                    }
                    onCheckedChange={(checked) =>
                      setFinancialCheckboxStates((prev) => ({
                        ...prev,
                        [controlId]: checked as boolean,
                      }))
                    }
                    disabled={!supported}
                  />
                  <Label
                    htmlFor={`ai-sox-${controlId}`}
                    className={`text-sm font-normal cursor-pointer text-brand-blue dark:text-white ${
                      !supported ? "opacity-60 cursor-not-allowed" : ""
                    }`}
                  >
                    {soxControlLabels[controlId]}
                  </Label>
                  {!supported && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className='flex shrink-0 cursor-help'>
                          <AlertTriangle className='w-4 h-4 text-amber-600 dark:text-amber-500' />
                        </span>
                      </TooltipTrigger>
                      <TooltipContent side='right' className='max-w-sm'>
                        <p className='font-medium mb-1'>Issue</p>
                        <p className='text-sm'>
                          This control requires specific queries/datasets in
                          your PeopleSoft connector. Your connector does not
                          have them enabled yet.
                        </p>
                        <p className='font-medium mt-2 mb-1'>Fix</p>
                        <p className='text-sm'>
                          Go to Connectors, open your PeopleSoft configuration,
                          and enable the required SOX queries for this control.
                          Then return here to run validation.
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  )}
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className='w-4 h-4 text-muted-foreground hover:text-brand-blue cursor-help' />
                    </TooltipTrigger>
                    <TooltipContent className='max-w-xs'>
                      <p>{soxControlDescriptions[controlId]}</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
              );
            })}
          </div>
          {peopleSoftConnectionId &&
            (() => {
              const unsupported = SOX_CONTROLS_FINANCIAL.filter(
                (id) =>
                  !isControlSupportedByConnector(
                    id,
                    soxAvailableQueries,
                    SOX_CONTROL_QUERIES
                  )
              );
              if (unsupported.length === 0) return null;
            })()}
          <div className='mt-6 pt-6 border-t'>
            {pagePerms.canEdit && (
              <div className='flex items-center justify-end'>
                <Button
                  onClick={handleRunFinancialValidation}
                  disabled={isRunningValidation}
                  className='gap-2 bg-brand-blue hover:bg-brand-blue/90 text-white shadow-sm hover:shadow-md transition-all'
                >
                  {isRunningValidation ? (
                    <>
                      <Loader2 className='w-4 h-4 animate-spin' />
                      Fetching Evidence & Running Validation...
                    </>
                  ) : (
                    <>
                      <Play className='w-4 h-4' />
                      Run Validation
                    </>
                  )}
                </Button>
              </div>
            )}
            {isRunningValidation && (
              <p className='text-xs text-muted-foreground mt-3 text-right'>
                Please wait while evidence is collected first, then validation
                will run. This may take some time.
              </p>
            )}
          </div>
        </Card>
      )}

      {/* Checkboxes Section - Workforce (DCAA): P10A, P10B, P11D, P11E, P12C only */}
      {moduleType === "workforce" && (
        <Card className='p-6'>
          <h3 className='text-lg font-semibold text-brand-blue dark:text-white mb-2'>
            DCAA Controls for Evidence Collection
          </h3>
          <p className='text-sm text-muted-foreground mb-4'>
            Select the controls you want to validate. Click Run Validation to
            choose a date range and run validation for workforce compliance.
          </p>
          {(() => {
            const allChecked = SOX_CONTROLS_WORKFORCE.every(
              (id) => financialCheckboxStates[id]
            );
            const someChecked = SOX_CONTROLS_WORKFORCE.some(
              (id) => financialCheckboxStates[id]
            );
            return (
              <div className='flex items-center space-x-3 mb-4 pb-4 border-b'>
                <Checkbox
                  id='ai-workforce-select-all'
                  checked={
                    allChecked ? true : someChecked ? "indeterminate" : false
                  }
                  onCheckedChange={(checked) => {
                    const value = checked === true;
                    setFinancialCheckboxStates((prev) => ({
                      ...prev,
                      ...Object.fromEntries(
                        SOX_CONTROLS_WORKFORCE.map((id) => [id, value])
                      ),
                    }));
                  }}
                />
                <Label
                  htmlFor='ai-workforce-select-all'
                  className='text-sm font-semibold cursor-pointer text-brand-blue dark:text-white'
                >
                  Select all
                </Label>
              </div>
            );
          })()}
          <div className='grid grid-cols-1 md:grid-cols-3 gap-x-1 gap-y-4'>
            {SOX_CONTROLS_WORKFORCE.map((controlId) => {
              const supported = isControlSupportedByConnector(
                controlId,
                dcaaAvailableQueries,
                DCAA_CONTROL_QUERIES
              );
              return (
                <div key={controlId} className='flex items-center space-x-3'>
                  <Checkbox
                    id={`ai-workforce-${controlId}`}
                    checked={
                      supported
                        ? financialCheckboxStates[controlId] ?? false
                        : false
                    }
                    onCheckedChange={(checked) =>
                      setFinancialCheckboxStates((prev) => ({
                        ...prev,
                        [controlId]: checked as boolean,
                      }))
                    }
                    disabled={!supported}
                  />
                  <Label
                    htmlFor={`ai-workforce-${controlId}`}
                    className={`text-sm font-normal cursor-pointer text-brand-blue dark:text-white ${
                      !supported ? "opacity-60 cursor-not-allowed" : ""
                    }`}
                  >
                    {soxControlLabels[controlId]}
                  </Label>
                  {!supported && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className='flex shrink-0 cursor-help'>
                          <AlertTriangle className='w-4 h-4 text-amber-600 dark:text-amber-500' />
                        </span>
                      </TooltipTrigger>
                      <TooltipContent side='right' className='max-w-sm'>
                        <p className='font-medium mb-1'>Issue</p>
                        <p className='text-sm'>
                          This control requires specific queries in your
                          PeopleSoft Production (DCAA) connector. Your connector
                          does not have them enabled yet.
                        </p>
                        <p className='font-medium mt-2 mb-1'>Fix</p>
                        <p className='text-sm'>
                          Go to Connectors, open your PeopleSoft Production
                          (DCAA) configuration, and enable the required DCAA
                          queries for this control. Then return here to run
                          validation.
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  )}
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className='w-4 h-4 text-muted-foreground hover:text-brand-blue cursor-help' />
                    </TooltipTrigger>
                    <TooltipContent className='max-w-xs'>
                      <p>{soxControlDescriptions[controlId]}</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
              );
            })}
          </div>

          <div className='mt-6 pt-6 border-t'>
            {pagePerms.canEdit && (
              <div className='flex items-center justify-end'>
                <Button
                  onClick={() => setDcaaDateDialogOpen(true)}
                  disabled={isRunningValidation}
                  className='gap-2 bg-brand-blue hover:bg-brand-blue/90 text-white shadow-sm hover:shadow-md transition-all'
                >
                  {isRunningValidation ? (
                    <>
                      <Loader2 className='w-4 h-4 animate-spin' />
                      Fetching Evidence & Running Validation...
                    </>
                  ) : (
                    <>
                      <Play className='w-4 h-4' />
                      Run Validation
                    </>
                  )}
                </Button>
              </div>
            )}
            {isRunningValidation && (
              <p className='text-xs text-muted-foreground mt-3 text-right'>
                Please wait while evidence is collected first, then validation
                will run. This may take some time.
              </p>
            )}
          </div>
        </Card>
      )}

      {/* DCAA date range dialog – opens when Run Validation is clicked (workforce) */}
      <Dialog open={dcaaDateDialogOpen} onOpenChange={setDcaaDateDialogOpen}>
        <DialogContent className='sm:max-w-md'>
          <DialogHeader>
            <DialogTitle>Select date range</DialogTitle>
            <DialogDescription>
              Choose the start and end date for the validation period. Evidence
              will be collected for the selected DCAA controls within this
              range.
            </DialogDescription>
          </DialogHeader>
          <div className='grid grid-cols-1 sm:grid-cols-2 gap-4 py-4'>
            <div className='space-y-2'>
              <Label
                htmlFor='dcaa-dialog-start-date'
                className='text-sm font-medium text-brand-blue dark:text-white'
              >
                Start date
              </Label>
              <Input
                id='dcaa-dialog-start-date'
                type='date'
                value={dcaaStartDate}
                onChange={(e) => setDcaaStartDate(e.target.value)}
                className='w-full'
              />
            </div>
            <div className='space-y-2'>
              <Label
                htmlFor='dcaa-dialog-end-date'
                className='text-sm font-medium text-brand-blue dark:text-white'
              >
                End date
              </Label>
              <Input
                id='dcaa-dialog-end-date'
                type='date'
                value={dcaaEndDate}
                onChange={(e) => setDcaaEndDate(e.target.value)}
                className='w-full'
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant='outline'
              onClick={() => setDcaaDateDialogOpen(false)}
            >
              Cancel
            </Button>
            {pagePerms.canEdit && (
              <Button
                className='gap-2 bg-brand-blue hover:bg-brand-blue/90 text-white'
                onClick={() => {
                  setDcaaDateDialogOpen(false);
                  handleRunWorkforceValidation();
                }}
              >
                <Play className='w-4 h-4' />
                Run Validation
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Validation Results */}
      {validationResults && moduleType === "healthcare" && (
        <div className='space-y-6'>
          {/* Summary Stats */}
          <Card className='p-6'>
            <h3 className='text-lg font-semibold text-brand-blue dark:text-white mb-4'>
              Validation Results
            </h3>
            <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
              <div className='text-center'>
                <div className='text-2xl font-bold text-brand-blue dark:text-white'>
                  {validationResults?.summary?.total || 0}
                </div>
                <div className='text-sm text-muted-foreground mt-1'>Total</div>
              </div>
              <div className='text-center'>
                <div className='text-2xl font-bold text-green-600'>
                  {validationResults?.summary?.passed || 0}
                </div>
                <div className='text-sm text-muted-foreground mt-1'>Passed</div>
              </div>
              <div className='text-center'>
                <div className='text-2xl font-bold text-red-600'>
                  {validationResults?.summary?.failed || 0}
                </div>
                <div className='text-sm text-muted-foreground mt-1'>Failed</div>
              </div>
              <div className='text-center'>
                <div className='text-2xl font-bold text-yellow-600'>
                  {validationResults?.summary?.partial || 0}
                </div>
                <div className='text-sm text-muted-foreground mt-1'>
                  Partial
                </div>
              </div>
            </div>
            <div className='mt-4 pt-4 border-t flex items-center justify-between text-sm'>
              <div className='text-muted-foreground'>
                <Clock className='w-4 h-4 inline mr-1' />
                Duration: {validationResults?.summary?.duration_seconds || 0}s
              </div>
              <div className='text-muted-foreground'>
                Run ID: {validationResults?.run_id || "N/A"}
              </div>
            </div>
          </Card>

          {/* Individual Results */}
          <div className='space-y-4'>
            {(validationResults?.results || []).map((result, index) => (
              <Card key={index} className='p-6'>
                <div className='space-y-4'>
                  {/* Header */}
                  <div className='flex items-start justify-between gap-4'>
                    <div className='flex-1'>
                      <h4 className='text-lg font-semibold text-brand-blue dark:text-white mb-2'>
                        {result.controlText}
                      </h4>
                      <div className='flex items-center gap-3 mb-2'>
                        <span className='text-sm font-mono text-muted-foreground'>
                          {result.controlID}
                        </span>
                      </div>
                      <div className='flex items-center gap-4 text-sm text-muted-foreground'>
                        <span>Confidence: {result.confidence}%</span>
                      </div>
                    </div>
                    <div>
                      {result.result === "PASS" && (
                        <Badge className='bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'>
                          <CheckCircle2 className='w-3 h-3 mr-1' />
                          PASS
                        </Badge>
                      )}
                      {result.result === "FAIL" && (
                        <Badge className='bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'>
                          <XCircle className='w-3 h-3 mr-1' />
                          FAIL
                        </Badge>
                      )}
                      {result.result === "PARTIAL" && (
                        <Badge className='bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'>
                          <AlertTriangle className='w-3 h-3 mr-1' />
                          PARTIAL
                        </Badge>
                      )}
                      {result.result === "UNKNOWN" && (
                        <Badge className='bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'>
                          <HelpCircle className='w-3 h-3 mr-1' />
                          UNKNOWN
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Explanation */}
                  <div>
                    <h5 className='text-sm font-semibold text-brand-blue dark:text-white mb-2'>
                      Explanation
                    </h5>
                    <p className='text-sm text-muted-foreground'>
                      {result.explanation}
                    </p>
                  </div>

                  {/* AI Reasoning */}
                  <div>
                    <h5 className='text-sm font-semibold text-brand-blue dark:text-white mb-2'>
                      AI Reasoning
                    </h5>
                    <div className='text-sm text-muted-foreground bg-gray-50 dark:bg-gray-900/50 p-4 rounded-lg'>
                      {typeof result.reasoning === "string" ? (
                        <p className='whitespace-pre-wrap'>
                          {result.reasoning}
                        </p>
                      ) : Array.isArray(result.reasoning) ? (
                        <ul className='list-disc list-inside space-y-1'>
                          {result.reasoning.map((reason, idx) => (
                            <li key={idx}>{reason}</li>
                          ))}
                        </ul>
                      ) : (
                        <pre className='text-xs overflow-x-auto'>
                          {JSON.stringify(result.reasoning, null, 2)}
                        </pre>
                      )}
                    </div>
                  </div>

                  {/* Gaps */}
                  {result.gaps && result.gaps.length > 0 && (
                    <div>
                      <h5 className='text-sm font-semibold text-red-600 dark:text-red-400 mb-2'>
                        Gaps
                      </h5>
                      <ul className='list-disc list-inside space-y-1 text-sm text-muted-foreground'>
                        {result.gaps.map((gap, idx) => (
                          <li key={idx}>{gap}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Recommendations */}
                  {result.recommendations &&
                    result.recommendations.length > 0 && (
                      <div>
                        <h5 className='text-sm font-semibold text-brand-blue dark:text-white mb-2'>
                          Recommendations
                        </h5>
                        <ul className='list-disc list-inside space-y-1 text-sm text-muted-foreground'>
                          {result.recommendations.map((rec, idx) => (
                            <li key={idx}>{rec}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
