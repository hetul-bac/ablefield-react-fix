import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Card } from "./ui/card";
import {
  Check,
  Lock,
  CreditCard,
  Info,
  Star,
  Shield,
  Loader2,
} from "lucide-react";
import { showSuccessToast, showErrorToast } from "../lib/toast-notifications";
import { TrustBadges } from "./TrustBadges";
import { ConnectorLogo } from "./connectors/ui/ConnectorLogo";
import { getBillingOverview, postBillingCheckout } from "../lib/api/billing";
import { useAppSelector } from "../store/hooks";
import { formatUsd } from "../utils/formatCurrency";

interface Connector {
  id: string;
  name: string;
  description: string;
  logo: string;
  logoType: "image" | "text" | "icon";
  connected: boolean;
  purchased: boolean;
  category: string;
  rating?: number;
  totalReviews?: number;
  securityCompliance?: ("HIPAA" | "SOC2" | "FedRAMP" | "GDPR" | "ISO27001")[];
  dataHandling?: string;
  trustScore?: number;
}

interface PurchaseAddonDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  connector: Connector | null;
  onPurchaseComplete: (connectorId: string) => void;
  onOpenConfiguration?: (connector: Connector) => void;
}

// Pricing tiers for different connector categories - All connectors are $29/year
const connectorPricing: Record<
  string,
  { price: number; period: string; features: string[] }
> = {
  cloud: {
    price: 29,
    period: "/year",
    features: [
      "Cloud infrastructure compliance data",
      "Real-time resource monitoring",
      "Security posture tracking",
      "Automated evidence collection",
      "Unlimited API calls",
    ],
  },
  identity: {
    price: 29,
    period: "/year",
    features: [
      "Identity & access management data",
      "User activity logs",
      "Role-based access tracking",
      "Compliance audit trails",
      "SSO integration support",
    ],
  },
  erp: {
    price: 29,
    period: "/year",
    features: [
      "ERP system integration",
      "Financial compliance data",
      "Role exports & permissions",
      "Transaction audit trails",
      "Custom data mappings",
    ],
  },
  healthcare: {
    price: 29,
    period: "/year",
    features: [
      "HIPAA compliance tracking",
      "PHI/PII classification",
      "Healthcare data integration",
      "Patient data audit logs",
      "Regulatory reporting",
    ],
  },
  financial: {
    price: 29,
    period: "/year",
    features: [
      "DCAA compliance monitoring",
      "Government contracting support",
      "Financial audit trails",
      "Cost allocation tracking",
      "Regulatory compliance reporting",
    ],
  },
  analytics: {
    price: 29,
    period: "/year",
    features: [
      "Business intelligence integration",
      "Custom dashboard exports",
      "Data visualization support",
      "Real-time analytics",
      "Report scheduling",
    ],
  },
  automation: {
    price: 29,
    period: "/year",
    features: [
      "RPA integration",
      "Workflow automation",
      "Process compliance tracking",
      "Automated evidence generation",
      "Bot activity monitoring",
    ],
  },
  ai: {
    price: 29,
    period: "/year",
    features: [
      "AI-powered automation",
      "Machine learning capabilities",
      "Intelligent remediation suggestions",
      "Advanced analytics & insights",
      "24/7 autonomous operation",
    ],
  },
  default: {
    price: 29,
    period: "/year",
    features: [
      "Full integration access",
      "Data synchronization",
      "API access",
      "Support included",
      "Regular updates",
    ],
  },
};

export function PurchaseAddonDialog({
  open,
  onOpenChange,
  connector,
  onPurchaseComplete,
  onOpenConfiguration,
}: PurchaseAddonDialogProps) {
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [addonDetails, setAddonDetails] = useState<any>(null);

  // Get company ID from Redux
  const { userInfo } = useAppSelector((state) => state.user);
  const companyMembership = userInfo?.company_memberships?.[0];
  const companyId =
    companyMembership?.id || companyMembership?.company_id || "";

  // Fetch billing overview to get addon details
  const { data: billingOverview, isLoading: isLoadingBilling } = useQuery({
    queryKey: ["billing-overview", companyId],
    queryFn: () => getBillingOverview(companyId),
    enabled: !!companyId && open,
    staleTime: 5 * 60 * 1000,
  });

  // Map connector IDs to billing addon codes (must match overview available_addons codes)
  const connectorIdToCode: Record<string, string> = {
    "aws-hipaa": "connector_aws_hipaa",
    "jira-cloud": "connector_jira_cloud",
    "jira-automation": "connector_jira_ticket",
    azure: "connector_azure",
    teams: "connector_ms_teams",
    okta: "connector_okta",
    github: "connector_github",
    "peoplesoft-oracle": "connector_peoplesoft",
    servicenow: "connector_service_now",
    uipath: "connector_uipath",
    "ai-remediation": "connector_ai_remediation",
  };

  // Find the addon details from billing API (by code; fallback to first connector addon if no code map)
  useEffect(() => {
    if (connector && billingOverview?.available_addons) {
      const addonCode = connectorIdToCode[connector.id];
      const addon = addonCode
        ? billingOverview.available_addons.find((a) => a.code === addonCode)
        : billingOverview.available_addons.find(
            (a) => a.category === "connector" && a.name === connector.name
          );
      setAddonDetails(addon ?? null);
    }
  }, [connector, billingOverview]);

  if (!connector) return null;

  const pricing =
    connectorPricing[connector.category] || connectorPricing.cloud;

  // Use actual pricing from billing API if available
  const actualPrice = addonDetails
    ? parseFloat(addonDetails.price_amount)
    : pricing.price;
  const actualInterval = addonDetails?.interval || "annual";
  const displayPeriod =
    actualInterval === "monthly"
      ? " / month"
      : actualInterval === "annual"
      ? " / year"
      : actualInterval === "one_time" || actualInterval === "one-time"
      ? " one-time"
      : "";

  const handlePurchase = async () => {
    if (!addonDetails) {
      showErrorToast("Unable to load addon details. Please try again.");
      return;
    }

    setIsPurchasing(true);
    try {
      const baseUrl = window.location.origin;
      let finalBaseUrl = baseUrl;

      if (baseUrl.includes("localhost") || baseUrl.includes("127.0.0.1")) {
        finalBaseUrl = "https://test.ablefield.io";
      }
      // Preserve original protocol (http stays http, https stays https)

      const payload = {
        type: "addon" as const,
        item_id: addonDetails.id,
        success_url: `${finalBaseUrl}/connectors?checkout=success`,
        cancel_url: `${finalBaseUrl}/connectors?checkout=cancel`,
        ...(companyId && { company_id: companyId }),
      };

      console.log("[PurchaseAddon] Checkout payload:", payload);

      const response = await postBillingCheckout(payload);

      if (response.checkout_url) {
        window.location.href = response.checkout_url;
      } else {
        throw new Error("No checkout URL received");
      }
    } catch (err: any) {
      console.error("Addon purchase error:", err);
      const errorMessage =
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        "Failed to start checkout. Please try again.";
      showErrorToast(errorMessage);
      setIsPurchasing(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-2xl max-h-[90vh] flex flex-col'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-3 text-2xl'>
            <div className='shrink-0'>
              <ConnectorLogo
                logo={connector.logo}
                logoType={connector.logoType}
                name={connector.name}
                size='md'
              />
            </div>
            Purchase {connector.name} Connector
          </DialogTitle>
          <DialogDescription>
            Enable compliance data integration with {connector.name}
          </DialogDescription>
        </DialogHeader>

        <div className='space-y-6 py-4 overflow-y-auto flex-1'>
          {/* Security & Trust Badges */}
          <div className='space-y-3'>
            <h3 className='text-sm font-medium'>Security & Compliance</h3>
            {/* <TrustBadges variant='compact' layout='horizontal' /> */}
          </div>

          {/* Connector Info */}
          <Card className='p-4 bg-gradient-to-br from-brand-blue/5 to-brand-teal/5 border-brand-blue/20'>
            <div className='flex items-start gap-4'>
              <div className='shrink-0'>
                <ConnectorLogo
                  logo={connector.logo}
                  logoType={connector.logoType}
                  name={connector.name}
                  size='lg'
                />
              </div>
              <div className='flex-1'>
                <h3 className='text-xl text-brand-blue dark:text-white mb-1'>
                  {connector.name}
                </h3>
                <p className='text-sm text-muted-foreground'>
                  {connector.description}
                </p>
              </div>
            </div>
          </Card>

          {/* Data Handling & Security Note */}
          {connector.dataHandling && (
            <Card className='p-4 border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/20'>
              <div className='flex items-start gap-3'>
                <Info className='w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0' />
                <div className='flex-1'>
                  <h4 className='text-sm text-blue-800 dark:text-blue-300 mb-1'>
                    Data Handling & Security
                  </h4>
                  <p className='text-sm text-blue-700 dark:text-blue-300'>
                    {connector.dataHandling}
                  </p>
                </div>
              </div>
            </Card>
          )}

          {/* Pricing */}
          <div className='text-center py-4 border-y border-border'>
            {isLoadingBilling ? (
              <div className='flex items-center justify-center gap-2 py-4'>
                <Loader2 className='w-5 h-5 animate-spin text-brand-blue' />
                <span className='text-muted-foreground'>
                  Loading pricing...
                </span>
              </div>
            ) : (
              <>
                <div className='flex items-baseline justify-center gap-2 mb-2'>
                  <span className='text-4xl text-brand-blue dark:text-white'>
                    ${formatUsd(actualPrice)}
                  </span>
                  {displayPeriod && (
                    <span className='text-muted-foreground'>{displayPeriod}</span>
                  )}
                </div>
                <Badge className='bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-0'>
                  Billed {actualInterval === "monthly" ? "Monthly" : "Annually"}
                </Badge>
              </>
            )}
          </div>

          {/* Features */}
          <div>
            <h4 className='text-brand-blue dark:text-white mb-3'>
              What's Included:
            </h4>
            <div className='space-y-2'>
              {pricing.features.map((feature, index) => (
                <div key={index} className='flex items-start gap-2'>
                  <Check className='w-5 h-5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0' />
                  <span className='text-sm text-muted-foreground'>
                    {feature}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter className='flex flex-col sm:flex-row gap-3 border-t pt-4 bg-background shrink-0'>
          <Button
            variant='outline'
            onClick={() => onOpenChange(false)}
            disabled={isPurchasing || isLoadingBilling}
            className='w-full sm:w-auto'
          >
            Cancel
          </Button>
          <Button
            onClick={handlePurchase}
            disabled={isPurchasing || isLoadingBilling || !addonDetails}
            className='w-full sm:w-auto bg-brand-blue hover:bg-brand-blue/90 text-white'
          >
            {isPurchasing ? (
              <>
                <Loader2 className='h-4 w-4 mr-2 animate-spin' />
                Processing...
              </>
            ) : isLoadingBilling ? (
              <>
                <Loader2 className='h-4 w-4 mr-2 animate-spin' />
                Loading...
              </>
            ) : (
              <>
                <CreditCard className='h-4 w-4 mr-2' />
                Purchase for ${formatUsd(actualPrice)}
                {displayPeriod}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
