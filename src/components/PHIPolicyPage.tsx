import React, { useState } from "react";
import {
  Shield,
  Eye,
  EyeOff,
  Calendar,
  Database,
  FileText,
  DollarSign,
  Upload,
  Save,
  AlertTriangle,
  Check,
  Info,
} from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Label } from "./ui/label";
import { Switch } from "./ui/switch";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Alert, AlertDescription } from "./ui/alert";
import { toast } from "sonner@2.0.3";
import {
  getPHIPolicy,
  updatePHIPolicy,
  updatePHIPermission,
  getRetentionPolicies,
  updateRetentionPolicy,
  getDataTypeLabel,
  getDataTypeDescription,
  type RetentionPolicy,
  type PHIPolicy,
  type DataType,
} from "../lib/phi-policy";
import { logAudit } from "../lib/audit-logger";

const dataTypeIcons: Record<DataType, React.ReactNode> = {
  phi: <Shield className="h-5 w-5" />,
  pii: <Eye className="h-5 w-5" />,
  financial: <DollarSign className="h-5 w-5" />,
  manualUploads: <Upload className="h-5 w-5" />,
};

export default function PHIPolicyPage() {
  const [phiPolicy, setPHIPolicy] = useState<PHIPolicy>(getPHIPolicy());
  const [retentionPolicies, setRetentionPolicies] = useState<RetentionPolicy[]>(
    getRetentionPolicies()
  );
  const [hasChanges, setHasChanges] = useState(false);

  // Current user (mock)
  const currentUser = {
    id: "1",
    name: "Sarah Johnson",
    email: "sarah.johnson@ablefield.com",
    role: "Super Admin",
  };

  const handlePHIPolicyToggle = (
    field: keyof Omit<PHIPolicy, "id" | "permissions" | "lastUpdated" | "updatedBy">
  ) => {
    setPHIPolicy((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
    setHasChanges(true);
  };

  const handlePermissionToggle = (
    roleId: string,
    field: keyof Pick<typeof phiPolicy.permissions[0], "canViewPHI" | "requiresOptIn" | "canUnmaskPHI" | "canExportPHI">
  ) => {
    setPHIPolicy((prev) => ({
      ...prev,
      permissions: prev.permissions.map((p) =>
        p.roleId === roleId ? { ...p, [field]: !p[field] } : p
      ),
    }));
    setHasChanges(true);
  };

  const handleRetentionPolicyChange = (
    dataType: DataType,
    field: keyof Omit<RetentionPolicy, "id" | "dataType" | "lastUpdated" | "updatedBy">,
    value: any
  ) => {
    setRetentionPolicies((prev) =>
      prev.map((policy) =>
        policy.dataType === dataType ? { ...policy, [field]: value } : policy
      )
    );
    setHasChanges(true);
  };

  const handleSaveChanges = () => {
    try {
      // Save PHI policy
      updatePHIPolicy(
        {
          enablePHIClassification: phiPolicy.enablePHIClassification,
          defaultMasked: phiPolicy.defaultMasked,
          auditAllAccess: phiPolicy.auditAllAccess,
          requireJustification: phiPolicy.requireJustification,
          permissions: phiPolicy.permissions,
        },
        currentUser.name
      );

      // Save retention policies
      retentionPolicies.forEach((policy) => {
        updateRetentionPolicy(
          policy.dataType,
          {
            retentionPeriodDays: policy.retentionPeriodDays,
            autoDelete: policy.autoDelete,
            archiveBeforeDelete: policy.archiveBeforeDelete,
          },
          currentUser.name
        );
      });

      // Log audit events
      logAudit(
        currentUser,
        "phi.policy.updated",
        "phi",
        "Updated PHI access policies and data retention settings",
        {
          status: "success",
        }
      );

      toast.success("Changes saved successfully", {
        description: "PHI policies and retention settings have been updated",
      });

      setHasChanges(false);
    } catch (error) {
      toast.error("Failed to save changes", {
        description: error instanceof Error ? error.message : "Unknown error",
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl lg:text-4xl text-brand-blue dark:text-white mb-2">
            PHI Policy & Data Retention
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Configure PHI access controls and data retention policies for compliance
          </p>
        </div>
        {hasChanges && (
          <Button
            onClick={handleSaveChanges}
            className="bg-brand-teal hover:bg-brand-teal/90 text-white"
          >
            <Save className="h-4 w-4 mr-2" />
            Save Changes
          </Button>
        )}
      </div>

      {/* Warning Alert */}
      <Alert className="border-orange-200 bg-orange-50 dark:bg-orange-900/20 dark:border-orange-800">
        <AlertTriangle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
        <AlertDescription className="text-orange-800 dark:text-orange-200">
          <strong>Important:</strong> Changes to PHI policies affect data visibility
          and access controls across your organization. Ensure compliance with HIPAA
          regulations before making changes.
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="phi-access" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="phi-access">PHI Access Control</TabsTrigger>
          <TabsTrigger value="retention">Data Retention Policies</TabsTrigger>
        </TabsList>

        {/* PHI Access Control Tab */}
        <TabsContent value="phi-access" className="space-y-6">
          {/* Global PHI Settings */}
          <Card className="p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]">
            <h3 className="text-brand-blue dark:text-white mb-4 flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Global PHI Settings
            </h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-[oklch(0.269_0_0)] rounded-lg">
                <div className="flex-1">
                  <Label className="text-brand-blue dark:text-white">
                    Enable PHI Classification
                  </Label>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Automatically classify and tag PHI data across all sources
                  </p>
                </div>
                <Switch
                  checked={phiPolicy.enablePHIClassification}
                  onCheckedChange={() =>
                    handlePHIPolicyToggle("enablePHIClassification")
                  }
                />
              </div>

              <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-[oklch(0.269_0_0)] rounded-lg">
                <div className="flex-1">
                  <Label className="text-brand-blue dark:text-white">
                    Mask PHI by Default
                  </Label>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Show masked values by default. Users must explicitly unmask to view
                  </p>
                </div>
                <Switch
                  checked={phiPolicy.defaultMasked}
                  onCheckedChange={() => handlePHIPolicyToggle("defaultMasked")}
                />
              </div>

              <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-[oklch(0.269_0_0)] rounded-lg">
                <div className="flex-1">
                  <Label className="text-brand-blue dark:text-white">
                    Audit All PHI Access
                  </Label>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Log all PHI viewing and unmasking events to audit trail
                  </p>
                </div>
                <Switch
                  checked={phiPolicy.auditAllAccess}
                  onCheckedChange={() => handlePHIPolicyToggle("auditAllAccess")}
                />
              </div>

              <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-[oklch(0.269_0_0)] rounded-lg">
                <div className="flex-1">
                  <Label className="text-brand-blue dark:text-white">
                    Require Access Justification
                  </Label>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Users must provide a reason when accessing unmasked PHI
                  </p>
                </div>
                <Switch
                  checked={phiPolicy.requireJustification}
                  onCheckedChange={() =>
                    handlePHIPolicyToggle("requireJustification")
                  }
                />
              </div>
            </div>
          </Card>

          {/* Role-Based PHI Access Permissions */}
          <Card className="border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]">
            <div className="p-6 border-b border-gray-200 dark:border-[oklch(0.269_0_0)]">
              <h3 className="text-brand-blue dark:text-white flex items-center gap-2">
                <Eye className="h-5 w-5" />
                Role-Based Access Permissions
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Configure PHI access permissions for each user role
              </p>
            </div>

            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-gray-200 dark:border-[oklch(0.269_0_0)]">
                    <TableHead>Role</TableHead>
                    <TableHead className="text-center">Can View PHI</TableHead>
                    <TableHead className="text-center">Requires Opt-In</TableHead>
                    <TableHead className="text-center">Can Unmask</TableHead>
                    <TableHead className="text-center">Can Export</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {phiPolicy.permissions.map((permission) => (
                    <TableRow
                      key={permission.roleId}
                      className="border-b border-gray-200 dark:border-[oklch(0.269_0_0)]"
                    >
                      <TableCell className="font-medium text-brand-blue dark:text-white">
                        {permission.roleName}
                      </TableCell>
                      <TableCell className="text-center">
                        <Switch
                          checked={permission.canViewPHI}
                          onCheckedChange={() =>
                            handlePermissionToggle(permission.roleId, "canViewPHI")
                          }
                        />
                      </TableCell>
                      <TableCell className="text-center">
                        <Switch
                          checked={permission.requiresOptIn}
                          onCheckedChange={() =>
                            handlePermissionToggle(permission.roleId, "requiresOptIn")
                          }
                          disabled={!permission.canViewPHI}
                        />
                      </TableCell>
                      <TableCell className="text-center">
                        <Switch
                          checked={permission.canUnmaskPHI}
                          onCheckedChange={() =>
                            handlePermissionToggle(permission.roleId, "canUnmaskPHI")
                          }
                          disabled={!permission.canViewPHI}
                        />
                      </TableCell>
                      <TableCell className="text-center">
                        <Switch
                          checked={permission.canExportPHI}
                          onCheckedChange={() =>
                            handlePermissionToggle(permission.roleId, "canExportPHI")
                          }
                          disabled={!permission.canViewPHI}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border-t border-gray-200 dark:border-[oklch(0.269_0_0)]">
              <div className="flex items-start gap-2">
                <Info className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-blue-800 dark:text-blue-200">
                  <strong>Permission Guidelines:</strong>
                  <ul className="list-disc list-inside mt-2 space-y-1">
                    <li>
                      <strong>Can View PHI:</strong> Role can access PHI data (may be
                      masked)
                    </li>
                    <li>
                      <strong>Requires Opt-In:</strong> User must explicitly opt-in to
                      view raw evidence containing PHI
                    </li>
                    <li>
                      <strong>Can Unmask:</strong> Role can view unmasked/raw PHI values
                    </li>
                    <li>
                      <strong>Can Export:</strong> Role can export PHI data to external
                      files
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </Card>

          {/* Last Updated Info */}
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Last updated: {new Date(phiPolicy.lastUpdated).toLocaleString()} by{" "}
            {phiPolicy.updatedBy}
          </div>
        </TabsContent>

        {/* Data Retention Policies Tab */}
        <TabsContent value="retention" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {retentionPolicies.map((policy) => (
              <Card
                key={policy.id}
                className="p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]"
              >
                <div className="flex items-start gap-3 mb-4">
                  <div className="p-3 rounded-lg bg-brand-teal/10 dark:bg-brand-teal/20 text-brand-teal">
                    {dataTypeIcons[policy.dataType]}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-brand-blue dark:text-white">
                      {getDataTypeLabel(policy.dataType)}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {getDataTypeDescription(policy.dataType)}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor={`retention-${policy.dataType}`}>
                      Retention Period (Days)
                    </Label>
                    <Input
                      id={`retention-${policy.dataType}`}
                      type="number"
                      min="1"
                      value={policy.retentionPeriodDays}
                      onChange={(e) =>
                        handleRetentionPolicyChange(
                          policy.dataType,
                          "retentionPeriodDays",
                          parseInt(e.target.value) || 0
                        )
                      }
                    />
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      Data will be flagged for deletion after{" "}
                      {policy.retentionPeriodDays} days (
                      {Math.floor(policy.retentionPeriodDays / 30)} months)
                    </p>
                  </div>

                  <div className="flex items-center justify-between p-3 border border-gray-200 dark:border-[oklch(0.269_0_0)] rounded-lg">
                    <div className="flex-1">
                      <Label className="text-sm">Auto-Delete Expired Data</Label>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
                        Automatically delete data after retention period
                      </p>
                    </div>
                    <Switch
                      checked={policy.autoDelete}
                      onCheckedChange={(checked) =>
                        handleRetentionPolicyChange(
                          policy.dataType,
                          "autoDelete",
                          checked
                        )
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between p-3 border border-gray-200 dark:border-[oklch(0.269_0_0)] rounded-lg">
                    <div className="flex-1">
                      <Label className="text-sm">Archive Before Delete</Label>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
                        Create backup archive before deletion
                      </p>
                    </div>
                    <Switch
                      checked={policy.archiveBeforeDelete}
                      onCheckedChange={(checked) =>
                        handleRetentionPolicyChange(
                          policy.dataType,
                          "archiveBeforeDelete",
                          checked
                        )
                      }
                    />
                  </div>

                  <div className="pt-3 border-t border-gray-200 dark:border-[oklch(0.269_0_0)]">
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      Last updated:{" "}
                      {new Date(policy.lastUpdated).toLocaleDateString()} by{" "}
                      {policy.updatedBy}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Retention Policy Info */}
          <Alert className="border-blue-200 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-800">
            <Info className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <AlertDescription className="text-blue-800 dark:text-blue-200">
              <strong>Retention Compliance:</strong> These policies help maintain
              compliance with regulations like HIPAA, GDPR, and SOC 2. Ensure your
              retention periods meet regulatory requirements for your industry.
            </AlertDescription>
          </Alert>
        </TabsContent>
      </Tabs>

      {/* Unsaved Changes Warning */}
      {hasChanges && (
        <div className="fixed bottom-6 right-6 z-50">
          <Card className="p-4 shadow-lg border-orange-200 bg-orange-50 dark:bg-orange-900/20 dark:border-orange-800">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 text-orange-600 dark:text-orange-400" />
              <div>
                <p className="font-medium text-orange-800 dark:text-orange-200">
                  You have unsaved changes
                </p>
                <p className="text-sm text-orange-700 dark:text-orange-300">
                  Click "Save Changes" to apply your updates
                </p>
              </div>
              <Button
                onClick={handleSaveChanges}
                className="bg-brand-teal hover:bg-brand-teal/90 text-white"
              >
                <Save className="h-4 w-4 mr-2" />
                Save
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
