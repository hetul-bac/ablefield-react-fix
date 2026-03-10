import React, { useState } from "react";
import {
  Flag,
  Save,
  AlertTriangle,
  Check,
  Plug,
  Shield,
  TrendingUp,
  Database,
} from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Switch } from "./ui/switch";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Alert, AlertDescription } from "./ui/alert";
import { toast } from "sonner@2.0.3";
import {
  getFeatureFlags,
  getIntegrationFlags,
  updateFeatureFlag,
  updateIntegrationFlag,
  getEnabledFeatureCount,
  getEnabledIntegrationCount,
  type FeatureFlag,
  type IntegrationFlag,
} from "../lib/feature-flags";
import { logAudit } from "../lib/audit-logger";

const moduleIcons: Record<string, React.ReactNode> = {
  dcaa: <Shield className="h-5 w-5" />,
  hipaa: <Shield className="h-5 w-5" />,
  soc2: <Shield className="h-5 w-5" />,
  gdpr: <Shield className="h-5 w-5" />,
  advancedAnalytics: <TrendingUp className="h-5 w-5" />,
  apiAccess: <Plug className="h-5 w-5" />,
  customReports: <Database className="h-5 w-5" />,
  whiteLabel: <Flag className="h-5 w-5" />,
  sso: <Shield className="h-5 w-5" />,
  auditLog: <Database className="h-5 w-5" />,
};

export default function FeatureFlagsPage() {
  const [featureFlags, setFeatureFlags] = useState<FeatureFlag[]>(
    getFeatureFlags()
  );
  const [integrationFlags, setIntegrationFlags] = useState<IntegrationFlag[]>(
    getIntegrationFlags()
  );
  const [hasChanges, setHasChanges] = useState(false);

  // Current user (mock)
  const currentUser = {
    id: "1",
    name: "Sarah Johnson",
    email: "sarah.johnson@ablefield.com",
    role: "Super Admin",
  };

  const handleFeatureToggle = (module: string) => {
    setFeatureFlags((prev) =>
      prev.map((flag) =>
        flag.module === module
          ? { ...flag, enabled: !flag.enabled }
          : flag
      )
    );
    setHasChanges(true);
  };

  const handleIntegrationToggle = (type: string) => {
    setIntegrationFlags((prev) =>
      prev.map((flag) =>
        flag.type === type ? { ...flag, enabled: !flag.enabled } : flag
      )
    );
    setHasChanges(true);
  };

  const handleSaveChanges = () => {
    try {
      // Save feature flags
      featureFlags.forEach((flag) => {
        updateFeatureFlag(flag.module, flag.enabled, currentUser.name);
      });

      // Save integration flags
      integrationFlags.forEach((flag) => {
        updateIntegrationFlag(flag.type, flag.enabled, currentUser.name);
      });

      // Log audit event
      logAudit(
        currentUser,
        "feature.flag.toggled",
        "settings",
        "Updated organization feature flags and integrations",
        {
          metadata: {
            enabledFeatures: getEnabledFeatureCount(),
            enabledIntegrations: getEnabledIntegrationCount(),
          },
          status: "success",
        }
      );

      toast.success("Changes saved successfully", {
        description: "Feature flags and integrations have been updated",
      });

      setHasChanges(false);
    } catch (error) {
      toast.error("Failed to save changes", {
        description: error instanceof Error ? error.message : "Unknown error",
      });
    }
  };

  const stats = {
    totalFeatures: featureFlags.length,
    enabledFeatures: featureFlags.filter((f) => f.enabled).length,
    totalIntegrations: integrationFlags.length,
    enabledIntegrations: integrationFlags.filter((f) => f.enabled).length,
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl lg:text-4xl text-brand-blue dark:text-white mb-2">
            Feature Flags & Integrations
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Enable or disable features and integrations for your organization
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
          <strong>Important:</strong> Disabling features or integrations may
          affect user access and system functionality. Ensure you understand
          the impact before making changes.
        </AlertDescription>
      </Alert>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                Total Features
              </p>
              <p className="text-3xl text-brand-blue dark:text-white">
                {stats.totalFeatures}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-brand-teal/10 dark:bg-brand-teal/20">
              <Flag className="h-5 w-5 text-brand-teal" />
            </div>
          </div>
        </Card>

        <Card className="p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                Enabled Features
              </p>
              <p className="text-3xl text-brand-blue dark:text-white">
                {stats.enabledFeatures}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900/20">
              <Check className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </Card>

        <Card className="p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                Total Integrations
              </p>
              <p className="text-3xl text-brand-blue dark:text-white">
                {stats.totalIntegrations}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900/20">
              <Plug className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </Card>

        <Card className="p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                Enabled Integrations
              </p>
              <p className="text-3xl text-brand-blue dark:text-white">
                {stats.enabledIntegrations}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900/20">
              <Check className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </Card>
      </div>

      <Tabs defaultValue="features" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="features">Feature Modules</TabsTrigger>
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
        </TabsList>

        {/* Feature Modules Tab */}
        <TabsContent value="features" className="space-y-4">
          {featureFlags.map((flag) => (
            <Card
              key={flag.id}
              className="p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]"
            >
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-brand-teal/10 dark:bg-brand-teal/20 text-brand-teal">
                  {moduleIcons[flag.module] || <Flag className="h-5 w-5" />}
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-medium text-brand-blue dark:text-white">
                        {flag.name}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        {flag.description}
                      </p>
                    </div>
                    <Switch
                      checked={flag.enabled}
                      onCheckedChange={() => handleFeatureToggle(flag.module)}
                    />
                  </div>
                  <div className="flex items-center gap-3 mt-3">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={flag.enabled ? "default" : "outline"}
                        className={
                          flag.enabled
                            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                            : ""
                        }
                      >
                        {flag.enabled ? "Enabled" : "Disabled"}
                      </Badge>
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">
                      Available in: {flag.availableIn.join(", ")}
                    </div>
                  </div>
                  <div className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                    Last updated: {new Date(flag.lastUpdated).toLocaleString()}{" "}
                    by {flag.updatedBy}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </TabsContent>

        {/* Integrations Tab */}
        <TabsContent value="integrations" className="space-y-4">
          {integrationFlags.map((flag) => (
            <Card
              key={flag.id}
              className="p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]"
            >
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400">
                  <Plug className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-medium text-brand-blue dark:text-white">
                        {flag.name}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        {flag.description}
                      </p>
                    </div>
                    <Switch
                      checked={flag.enabled}
                      onCheckedChange={() => handleIntegrationToggle(flag.type)}
                    />
                  </div>
                  <div className="flex items-center gap-3 mt-3">
                    <Badge
                      variant={flag.enabled ? "default" : "outline"}
                      className={
                        flag.enabled
                          ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                          : ""
                      }
                    >
                      {flag.enabled ? "Enabled" : "Disabled"}
                    </Badge>
                    {flag.connectorCount !== undefined && (
                      <Badge variant="outline" className="text-xs">
                        {flag.connectorCount} connector(s)
                      </Badge>
                    )}
                  </div>
                  <div className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                    Last updated: {new Date(flag.lastUpdated).toLocaleString()}{" "}
                    by {flag.updatedBy}
                  </div>
                </div>
              </div>
            </Card>
          ))}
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
