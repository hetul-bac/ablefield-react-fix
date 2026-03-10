import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Check, Loader2, Plug, X, ShoppingCart } from "lucide-react";
import { postBillingCheckout, type BillingOverviewAddon } from "../lib/api/billing";
import { showErrorToast } from "../lib/toast-notifications";

interface PurchaseConnectorDialogProps {
  isOpen: boolean;
  onClose: () => void;
  availableConnectors: BillingOverviewAddon[];
  activeConnectors: BillingOverviewAddon[];
  companyId?: string;
}

export function PurchaseConnectorDialog({
  isOpen,
  onClose,
  availableConnectors,
  activeConnectors,
  companyId,
}: PurchaseConnectorDialogProps) {
  const [selectedConnectorId, setSelectedConnectorId] = useState<string | null>(null);
  const [isPurchasing, setIsPurchasing] = useState(false);

  // Only show connectors the user has not purchased yet (match by addon id or code; support nested a.addon)
  const connectorsToShow = availableConnectors.filter((c) => {
    const isPurchased = activeConnectors.some((entry) => {
      const a = (entry as { addon?: BillingOverviewAddon }).addon || entry;
      return a.id === c.id || a.code === c.code;
    });
    return !isPurchased;
  });

  const handleSelectConnector = (connectorId: string) => {
    setSelectedConnectorId(connectorId);
  };

  const handlePurchase = async () => {
    if (!selectedConnectorId) {
      showErrorToast("Please select a connector to purchase");
      return;
    }

    setIsPurchasing(true);
    try {
      const baseUrl = window.location.origin;
      let finalBaseUrl = baseUrl;

      if (baseUrl.includes('localhost') || baseUrl.includes('127.0.0.1')) {
        finalBaseUrl = 'https://test.ablefield.io';
      }
      // Preserve original protocol (http stays http, https stays https)

      const payload = {
        type: "addon" as const,
        item_id: selectedConnectorId,
        success_url: `${finalBaseUrl}/billing?checkout=success`,
        cancel_url: `${finalBaseUrl}/billing?checkout=cancel`,
        ...(companyId && { company_id: companyId }),
      };

      console.log('[PurchaseConnector] Checkout payload:', payload);

      const response = await postBillingCheckout(payload);

      if (response.checkout_url) {
        window.location.href = response.checkout_url;
      } else {
        throw new Error("No checkout URL received");
      }
    } catch (err: any) {
      console.error("Connector purchase error:", err);
      const errorMessage =
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        "Failed to start checkout. Please try again.";
      showErrorToast(errorMessage);
      setIsPurchasing(false);
    }
  };

  const selectedConnector = availableConnectors.find((c) => c.id === selectedConnectorId);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Plug className="h-6 w-6 text-brand-blue" />
            Purchase Connector
          </DialogTitle>
          <DialogDescription>
            Select a connector to integrate with your compliance workflow
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          {/* Connectors not yet purchased */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {connectorsToShow.map((connector) => {
              const isSelected = selectedConnectorId === connector.id;
              const price = parseFloat(connector.price_amount);
              const interval = connector.interval === "monthly" ? "month" : 
                             connector.interval === "annual" ? "year" : 
                             "one-time";

              return (
                <Card
                  key={connector.id}
                  className={`cursor-pointer transition-all ${
                    isSelected
                      ? "border-brand-blue border-2 bg-brand-blue/5 shadow-md"
                      : "border-border hover:border-brand-blue/50 hover:shadow-sm"
                  }`}
                  onClick={() => handleSelectConnector(connector.id)}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Plug className="h-5 w-5 text-brand-blue" />
                          {connector.name}
                        </CardTitle>
                      </div>
                      <div
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                          isSelected ? "border-brand-blue bg-brand-blue" : "border-muted-foreground"
                        }`}
                      >
                        {isSelected && <Check className="w-4 h-4 text-white" />}
                      </div>
                    </div>
                    <div className="mt-2">
                      <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-bold text-brand-blue">
                          ${price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {interval === "one-time" ? " one-time" : ` / ${interval}`}
                        </span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      {(
                        {
                          connector_aws_hipaa: "Integrate with AWS for HIPAA compliance monitoring and automated evidence collection.",
                          connector_azure: "Integrate with Microsoft Azure for identity management and cloud services.",
                          connector_jira_cloud: "Connect Jira Cloud for issue and project management.",
                          connector_jira_ticket: "Create Jira tickets automatically for accessibility issues.",
                          connector_ms_teams: "Microsoft Outlook integration for email and calendar.",
                          connector_github: "Track code changes and version control for SOX compliance.",
                          connector_peoplesoft: "Oracle PeopleSoft / ERP integration for financial compliance.",
                          connector_service_now: "Connect ServiceNow ITSM for change control and incident management.",
                          connector_uipath: "UiPath RPA integration for robotic process automation.",
                          connector_ai_remediation: "Enable AI-powered learning for automated accessibility fix suggestions.",
                          connector_aws: "Integrate with AWS for automated compliance monitoring.",
                          connector_jira: "Connect Jira for issue tracking and remediation workflows.",
                          connector_ms_graph: "Integrate with Microsoft Graph for Azure AD and Office 365.",
                          connector_okta: "Connect Okta for identity and access management.",
                        } as Record<string, string>
                      )[connector.code] ?? (connector.code?.startsWith("connector_") ? "Premium connector integration." : "Add-on integration.")}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {connectorsToShow.length === 0 && (
            <div className="text-center py-8">
              <Plug className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">
                {activeConnectors.length > 0
                  ? "You have purchased all available connectors."
                  : "No connectors available"}
              </p>
            </div>
          )}

          {/* Selection Summary */}
          {selectedConnectorId && selectedConnector && (
            <div className="border-t pt-4">
              <div className="bg-brand-blue/5 rounded-lg p-4 border border-brand-blue/20">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground">Selected connector</p>
                    <p className="font-semibold text-lg">{selectedConnector?.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-brand-blue">
                      ${parseFloat(selectedConnector?.price_amount || "0").toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {selectedConnector?.interval === "monthly" ? "per month" : 
                       selectedConnector?.interval === "annual" ? "per year" : 
                       "one-time payment"}
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={onClose}
                    disabled={isPurchasing}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handlePurchase}
                    className="flex-1 bg-brand-blue hover:bg-brand-blue/90 text-white"
                    disabled={isPurchasing}
                  >
                    {isPurchasing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="mr-2 h-4 w-4" />
                        Continue to Checkout
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* No Selection Message */}
          {!selectedConnectorId && connectorsToShow.length > 0 && (
            <div className="text-center py-4 text-muted-foreground text-sm">
              Select a connector above to continue
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
