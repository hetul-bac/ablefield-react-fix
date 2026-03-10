import { useState } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Label } from "./ui/label";
import { Checkbox } from "./ui/checkbox";
import { Sparkles, Loader2 } from "lucide-react";
import {
  showSuccessToast,
  showErrorToast,
  showLoadingToast,
  dismissToast,
} from "../lib/toast-notifications";
import { generatePolicy } from "../lib/api/healthcare";
import { generateSoxAuditReportPdf, generateDcaaAuditReportPdf } from "../lib/api/sox";
import {
  useConnectorData,
  extractConnectionIds,
} from "../hooks/useConnectorData";
import { useAppSelector } from "../store/hooks";
import { cn } from "./ui/utils";
import { CONTROL_ID_TO_NAME_MAPPING } from "../constants/hipaa-controls";

interface PolicyAdvisorProps {
  moduleType: "healthcare" | "financial" | "workforce";
}

interface PolicyOption {
  label: string;
  description: string;
}

// Healthcare policy options: built from valid HIPAA control IDs and labels (same as schedules/validation)
const HEALTHCARE_CONTROL_DESCRIPTIONS: Record<string, string> = {
  "HIPAA-164.308(a)(4)(ii)":
    "Policies for access key rotation and credential management to protect ePHI",
  "HIPAA-164.308(a)(5)(ii)(C)":
    "Procedures for monitoring login activity and detecting unauthorized access",
  "HIPAA-164.308(a)(7)(ii)(A)":
    "Procedures for data backup, disaster recovery, and emergency access to ePHI",
  "HIPAA-164.308(a)(8)":
    "Periodic evaluation of security measures and risk assessment",
  "HIPAA-164.312(a)(1)":
    "Procedures for granting and managing access to ePHI based on job functions",
  "HIPAA-164.312(a)(2)(iv)":
    "Policy for encrypting ePHI at rest to protect against unauthorized access",
  "HIPAA-164.312(b)":
    "Defines logging, monitoring, and review procedures for ePHI access and system activity",
  "HIPAA-164.312(d)":
    "Authentication and multi-factor access controls for systems that hold ePHI",
  "HIPAA-164.312(e)(1)":
    "Policy for encrypting ePHI in transit to protect against unauthorized access",
};

const healthcarePolicyOptions: PolicyOption[] = (() => {
  const options = Object.entries(CONTROL_ID_TO_NAME_MAPPING).map(
    ([controlId, label]) => ({
      label,
      description:
        HEALTHCARE_CONTROL_DESCRIPTIONS[controlId] ||
        "HIPAA compliance control policy",
    })
  );
  const accessKeyIdx = options.findIndex(
    (o) => o.label === "Access Key Rotation"
  );
  if (accessKeyIdx === -1) return options;
  const [accessKeyItem] = options.splice(accessKeyIdx, 1);
  const middle = Math.floor(options.length / 2);
  options.splice(middle, 0, accessKeyItem);
  return options;
})();

const financialPolicyOptions: PolicyOption[] = [
  {
    label: "Approvals & Authorizations",
    description:
      "Policies and controls for obtaining and documenting approvals and authorizations for financial transactions and changes",
  },
  {
    label: "Verifications & Reconciliations",
    description:
      "Procedures for verifying accuracy of data and performing reconciliations to ensure integrity of financial records",
  },
  {
    label: "Segregation of Duties",
    description:
      "Ensures separation of duties to prevent fraud and error; no single person controls all aspects of a critical process",
  },
  {
    label: "Supervisory Reviews",
    description:
      "Establishes supervisory review and oversight procedures for financial transactions and control activities",
  },
  {
    label: "Physical & Custodial Controls",
    description:
      "Controls over physical assets, inventory, and custody of sensitive financial documents and materials",
  },
  {
    label: "Logical Access Controls",
    description:
      "Policies for user access management, authentication, and authorization to financial systems and data",
  },
  {
    label: "Change Management Controls",
    description:
      "Procedures for approving, testing, and deploying changes to financial systems and applications",
  },
  {
    label: "IT Operations Controls",
    description:
      "Controls over IT operations, monitoring, incident management, and system availability for financial systems",
  },
  {
    label: "Application Input Controls",
    description:
      "Controls to ensure accuracy, completeness, and validity of data entered into financial applications",
  },
  {
    label: "Application Processing & Output Controls",
    description:
      "Controls over processing logic and output validation to ensure accurate and complete financial reporting",
  },
  {
    label: "Policies & Procedures",
    description:
      "Documented policies and procedures governing financial controls and SOX compliance activities",
  },
  {
    label: "Procedure Deployment",
    description:
      "Process for deploying, updating, and communicating procedures across the organization",
  },
  {
    label: "Training & Communication",
    description:
      "Training and communication programs to ensure personnel understand and follow financial control procedures",
  },
  {
    label: "Exception Handling",
    description:
      "Procedures for identifying, documenting, approving, and resolving exceptions to standard control procedures",
  },
];

// DCAA (workforce) policy options: label and description only, same control set as SOX with DCAA-specific labels
const workforcePolicyOptions: PolicyOption[] = [
  { label: "Approvals & Authorizations", description: "Controls that ensure transactions and significant changes are approved by authorized personnel before execution." },
  { label: "Verifications & Reconciliations", description: "Controls that verify accuracy of financial data through reconciliation procedures and independent verification." },
  { label: "Segregation of Duties", description: "Ensures separation of duties to prevent fraud and error; no single person controls all aspects of a critical process." },
  { label: "Supervisory Reviews", description: "Establishes supervisory review and oversight procedures for financial transactions and control activities." },
  { label: "Physical & Custodial Controls", description: "Controls over physical assets, inventory, and custody of sensitive documents and materials." },
  { label: "Logical Access Controls", description: "Policies for user access management, authentication, and authorization to systems and data." },
  { label: "Change Management", description: "Procedures for approving, testing, and deploying changes to systems and applications." },
  { label: "IT Operations Controls", description: "Controls over IT operations, monitoring, incident management, and system availability." },
  { label: "Application Input Controls", description: "IT controls that validate, authenticate, and ensure completeness and accuracy of data entered into applications." },
  { label: "Processing & Output Controls", description: "Controls over processing logic and output validation to ensure accurate and complete reporting." },
  { label: "Policies & Procedures", description: "Documented policies and procedures governing controls and DCAA compliance activities." },
  { label: "Procedure Deployment", description: "Process for deploying, updating, and communicating procedures across the organization." },
  { label: "Training & Communication", description: "Training and communication programs to ensure personnel understand and follow control procedures." },
  { label: "Exception Handling", description: "Procedures for identifying, documenting, approving, and resolving exceptions to standard control procedures." },
];

/** DCAA: gaps analysis enabled only for these automated controls */
const DCAA_AUTOMATED_CONTROLS = ["P10A", "P10B", "P11D", "P11E", "P12C"];

// Map display names to DCAA/SOX control IDs (workforce uses same IDs, labels match user list)
const mapWorkforcePolicyTypeToControlId = (displayName: string): string => {
  const mapping: Record<string, string> = {
    "Approvals & Authorizations": "P10A",
    "Verifications & Reconciliations": "P10B",
    "Segregation of Duties": "P10C",
    "Supervisory Reviews": "P10D",
    "Physical & Custodial Controls": "P10E",
    "Logical Access Controls": "P11A",
    "Change Management": "P11B",
    "IT Operations Controls": "P11C",
    "Application Input Controls": "P11D",
    "Processing & Output Controls": "P11E",
    "Policies & Procedures": "P12A",
    "Procedure Deployment": "P12B",
    "Training & Communication": "P12C",
    "Exception Handling": "P12D",
  };
  return mapping[displayName] ?? "P10A";
};

// Map display names (labels) to HIPAA control IDs – uses same valid IDs as schedules/validation
const mapHealthcarePolicyTypeToControlId = (displayName: string): string => {
  const labelToId = Object.fromEntries(
    Object.entries(CONTROL_ID_TO_NAME_MAPPING).map(([id, label]) => [label, id])
  );
  return (
    labelToId[displayName] ||
    Object.keys(CONTROL_ID_TO_NAME_MAPPING)[0] ||
    "HIPAA-164.312(a)(1)"
  );
};

// Map display names to SOX control IDs (financial) – labels have no P10A/P10B prefix
const mapFinancialPolicyTypeToControlId = (displayName: string): string => {
  const mapping: Record<string, string> = {
    "Approvals & Authorizations": "P10A",
    "Verifications & Reconciliations": "P10B",
    "Segregation of Duties": "P10C",
    "Supervisory Reviews": "P10D",
    "Physical & Custodial Controls": "P10E",
    "Logical Access Controls": "P11A",
    "Change Management Controls": "P11B",
    "IT Operations Controls": "P11C",
    "Application Input Controls": "P11D",
    "Application Processing & Output Controls": "P11E",
    "Policies & Procedures": "P12A",
    "Procedure Deployment": "P12B",
    "Training & Communication": "P12C",
    "Exception Handling": "P12D",
  };
  return mapping[displayName] ?? "P10A";
};

// Only these SOX control IDs allow "Include gaps" to be editable; for others it is false and disabled
const SOX_CONTROL_IDS_WITH_GAPS = [
  "P10A",
  "P10B",
  "P10C",
  "P10D",
  "P11D",
  "P11E",
];

type PolicyConfig = {
  options: PolicyOption[];
  mapToControlId: (displayName: string) => string;
  connectorKey: "aws-hipaa" | "peoplesoft-oracle" | "peoplesoft-dcaa";
  subtitle: string;
  automatedControlsForGaps: string[];
};

// Helper to get policy options and control ID mapper by module type
const getPolicyConfig = (
  moduleType: "healthcare" | "financial" | "workforce"
): PolicyConfig => {
  if (moduleType === "financial") {
    return {
      options: financialPolicyOptions,
      mapToControlId: mapFinancialPolicyTypeToControlId,
      connectorKey: "peoplesoft-oracle",
      subtitle: "Generate SOX compliance policies using AI",
      automatedControlsForGaps: SOX_CONTROL_IDS_WITH_GAPS,
    };
  }
  if (moduleType === "workforce") {
    return {
      options: workforcePolicyOptions,
      mapToControlId: mapWorkforcePolicyTypeToControlId,
      connectorKey: "peoplesoft-dcaa",
      subtitle: "Generate DCAA compliance policies using AI",
      automatedControlsForGaps: DCAA_AUTOMATED_CONTROLS,
    };
  }
  return {
    options: healthcarePolicyOptions,
    mapToControlId: mapHealthcarePolicyTypeToControlId,
    connectorKey: "aws-hipaa",
    subtitle: "Generate HIPAA compliance policies using AI",
    automatedControlsForGaps: [] as string[],
  };
};

// Helper to get policy option by label (works for both healthcare and financial)
const getPolicyOptionByLabel = (
  label: string,
  options: PolicyOption[]
): PolicyOption | undefined => options.find((option) => option.label === label);

export function PolicyAdvisor({ moduleType }: PolicyAdvisorProps) {
  const { data: connectorData } = useConnectorData();
  const connectionIds = connectorData
    ? extractConnectionIds(connectorData)
    : {};
  const config = getPolicyConfig(moduleType);
  const connectorId = connectionIds[config.connectorKey];
  const { userInfo } = useAppSelector((state) => state.user);

  const [selectedPolicy, setSelectedPolicy] = useState<string>("");
  const [includeGaps, setIncludeGaps] = useState<boolean>(true);
  const [isGenerating, setIsGenerating] = useState(false);

  const connectorName =
    config.connectorKey === "peoplesoft-oracle"
      ? "PeopleSoft"
      : config.connectorKey === "peoplesoft-dcaa"
        ? "PeopleSoft Production (DCAA)"
        : "AWS HIPAA";

  const selectedControlId = selectedPolicy
    ? config.mapToControlId(selectedPolicy)
    : "";
  const automatedControls = config.automatedControlsForGaps ?? [];
  const isGapsEnabledForControl =
    selectedControlId && automatedControls.includes(selectedControlId);
  const includeGapsEditable =
    moduleType === "healthcare" || isGapsEnabledForControl;
  const effectiveIncludeGaps = includeGapsEditable ? includeGaps : false;

  const handlePolicyChange = (value: string) => {
    setSelectedPolicy(value);
    if ((moduleType === "financial" || moduleType === "workforce") && value) {
      const controlId = config.mapToControlId(value);
      if (!automatedControls.includes(controlId)) {
        setIncludeGaps(false);
      }
    }
  };

  const handleGeneratePolicy = async () => {
    if (!connectorId) {
      showErrorToast(
        `${connectorName} connector is not configured. Please configure it first.`
      );
      return;
    }

    setIsGenerating(true);
    const toastId = showLoadingToast("Generating policy...");

    try {
      const controlId = config.mapToControlId(selectedPolicy);
      const organizationName =
        userInfo?.company_memberships?.[0]?.company_name ?? "";

      if (moduleType === "financial") {
        await generateSoxAuditReportPdf({
          connector_id: connectorId,
          control_ids: [controlId],
          include_gaps: effectiveIncludeGaps,
          organization_name: organizationName,
        });
      } else if (moduleType === "workforce") {
        await generateDcaaAuditReportPdf({
          connector_id: connectorId,
          control_ids: [controlId],
          include_gaps: effectiveIncludeGaps,
          organization_name: organizationName,
        });
      } else {
        await generatePolicy({
          control_id: controlId,
          include_gaps: includeGaps,
          connector_id: connectorId,
          organization_name: organizationName,
        });
      }

      dismissToast(toastId);
      showSuccessToast("Policy generated and downloaded successfully!");
    } catch (error: any) {
      dismissToast(toastId);
      console.error("Error generating policy:", error);
      showErrorToast(error.message || "Failed to generate policy");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className='space-y-6'>
      <Card className='p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
        <div className='flex items-center gap-3 mb-6'>
          <div className='w-10 h-10 rounded-full bg-brand-teal flex items-center justify-center'>
            <Sparkles className='w-5 h-5 text-white' />
          </div>
          <div>
            <h3 className='text-lg font-semibold text-brand-blue dark:text-white'>
              Policy Advisor
            </h3>
            <p className='text-sm text-gray-600 dark:text-gray-400'>
              {config.subtitle}
            </p>
          </div>
        </div>

        <div className='space-y-4'>
          <div className='space-y-2'>
            <Label
              htmlFor='policy-type'
              className='text-sm font-medium text-brand-blue dark:text-white'
            >
              Policy Type <span className='text-red-500'>*</span>
            </Label>
            <Select value={selectedPolicy} onValueChange={handlePolicyChange}>
              <SelectTrigger id='policy-type' className='w-full'>
                <SelectValue placeholder='Select a policy type'>
                  {selectedPolicy
                    ? getPolicyOptionByLabel(selectedPolicy, config.options)
                        ?.label
                    : undefined}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {config.options.map((option) => (
                  <SelectItem
                    key={option.label}
                    value={option.label}
                    className='py-3'
                  >
                    <div className='flex flex-col gap-1'>
                      <span className='font-medium text-sm leading-tight'>
                        {option.label}
                      </span>
                      <span className='text-xs text-muted-foreground leading-relaxed'>
                        {option.description}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className='flex items-center space-x-2'>
            <Checkbox
              id='include-gaps'
              checked={effectiveIncludeGaps}
              disabled={!includeGapsEditable}
              onCheckedChange={(checked) => setIncludeGaps(checked === true)}
            />
            <Label
              htmlFor='include-gaps'
              className={cn(
                "text-sm font-medium text-brand-blue dark:text-white",
                includeGapsEditable && "cursor-pointer"
              )}
            >
              Include gaps analysis
            </Label>
          </div>

          <Button
            onClick={handleGeneratePolicy}
            disabled={isGenerating}
            className='w-full bg-brand-blue hover:bg-brand-blue/90 text-white'
          >
            {isGenerating ? (
              <>
                <Loader2 className='w-4 h-4 mr-2 animate-spin' />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className='w-4 h-4 mr-2' />
                Generate Policy
              </>
            )}
          </Button>
        </div>
      </Card>
    </div>
  );
}
