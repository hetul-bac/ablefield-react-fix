import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import {
  Settings as SettingsIcon,
  Headphones,
  GraduationCap,
  Code,
  UserCog,
  Check,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { postBillingCheckout } from "../lib/api/billing";
import { formatUsd } from "../utils/formatCurrency";
import type { BillingOverviewAddon } from "../lib/api/billing";

interface PurchaseFeaturesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  serviceType?: string;
  /** When provided, dialog shows these add-ons from API and uses real checkout. */
  addons?: BillingOverviewAddon[];
  companyId?: string | null;
  onPurchaseComplete?: () => void;
}

const serviceOptions = {
  "priority-support": {
    icon: Headphones,
    title: "Priority Support Package",
    description: "Get faster response times and dedicated support channels",
    options: [
      {
        name: "Business Support",
        price: 499,
        period: "month",
        features: [
          "4-hour response time",
          "Email & chat support",
          "Business hours coverage",
        ],
      },
      {
        name: "Enterprise Support",
        price: 999,
        period: "month",
        features: [
          "1-hour response time",
          "24/7 phone support",
          "Dedicated Slack channel",
        ],
      },
      {
        name: "Premium Support",
        price: 1999,
        period: "month",
        features: [
          "30-min response time",
          "24/7 priority support",
          "Named support engineer",
        ],
      },
    ],
  },
  training: {
    icon: GraduationCap,
    title: "Training & Onboarding",
    description: "Comprehensive training sessions for your team",
    options: [
      {
        name: "Quick Start Session",
        price: 500,
        period: "one-time",
        features: [
          "2-hour onboarding",
          "Up to 5 participants",
          "Recording included",
        ],
      },
      {
        name: "Team Training",
        price: 1500,
        period: "one-time",
        features: [
          "Full-day workshop",
          "Up to 15 participants",
          "Custom materials",
        ],
      },
      {
        name: "Enterprise Onboarding",
        price: 5000,
        period: "one-time",
        features: [
          "Multi-day program",
          "Unlimited participants",
          "Ongoing support",
        ],
      },
    ],
  },
  "custom-development": {
    icon: Code,
    title: "Custom Feature Development",
    description: "Build custom features and integrations for your needs",
    options: [
      {
        name: "Small Feature",
        price: 5000,
        period: "one-time",
        features: [
          "Minor customization",
          "2-week delivery",
          "1 revision included",
        ],
      },
      {
        name: "Medium Feature",
        price: 15000,
        period: "one-time",
        features: [
          "Moderate complexity",
          "4-week delivery",
          "3 revisions included",
        ],
      },
      {
        name: "Large Feature",
        price: 35000,
        period: "one-time",
        features: [
          "Complex integration",
          "8-week delivery",
          "Unlimited revisions",
        ],
      },
    ],
  },
  "account-manager": {
    icon: UserCog,
    title: "Dedicated Account Manager",
    description: "Personal account manager for strategic guidance",
    options: [
      {
        name: "Quarterly Check-ins",
        price: 2000,
        period: "quarter",
        features: [
          "Monthly strategy calls",
          "Quarterly reviews",
          "Email support",
        ],
      },
      {
        name: "Monthly Engagement",
        price: 5000,
        period: "month",
        features: [
          "Weekly check-ins",
          "Proactive optimization",
          "Direct phone line",
        ],
      },
      {
        name: "Full-Time Dedicated",
        price: 15000,
        period: "month",
        features: [
          "Daily availability",
          "Strategic planning",
          "Executive reporting",
        ],
      },
    ],
  },
  "professional-services": {
    icon: SettingsIcon,
    title: "Professional Services",
    description: "Consulting hours for implementation and optimization",
    options: [
      {
        name: "10 Hours",
        price: 2000,
        period: "one-time",
        features: [
          "Expert consultation",
          "Valid for 3 months",
          "No expiration",
        ],
      },
      {
        name: "25 Hours",
        price: 4500,
        period: "one-time",
        features: [
          "Discounted rate",
          "Valid for 6 months",
          "Priority scheduling",
        ],
      },
      {
        name: "50 Hours",
        price: 8000,
        period: "one-time",
        features: ["Best value", "Valid for 12 months", "Dedicated consultant"],
      },
    ],
  },
};

function getIntervalLabel(interval: string): string {
  if (interval === "one_time" || interval === "one-time") return "";
  if (interval === "monthly" || interval === "month") return "/ month";
  if (interval === "annual" || interval === "year") return "/ year";
  return interval ? ` / ${interval}` : "";
}

export function PurchaseFeaturesDialog({
  open,
  onOpenChange,
  serviceType = "professional-services",
  addons = [],
  companyId,
  onPurchaseComplete,
}: PurchaseFeaturesDialogProps) {
  const [selectedOption, setSelectedOption] = useState<number>(0);
  const [selectedAddonId, setSelectedAddonId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const useAddonsFromApi = addons && addons.length > 0;
  const allSupportPurchased =
    addons && addons.length === 0 && serviceType === "priority-support";
  const selectedAddon =
    useAddonsFromApi && selectedAddonId
      ? addons.find((a) => a.id === selectedAddonId) ?? addons[0]
      : null;

  // When addons change (e.g. dialog opens with new data), select first addon
  useEffect(() => {
    if (useAddonsFromApi && addons.length > 0) {
      setSelectedAddonId(addons[0].id);
    }
  }, [useAddonsFromApi, addons]);

  const service =
    serviceOptions[serviceType as keyof typeof serviceOptions] ||
    serviceOptions["professional-services"];
  const IconComponent = service.icon;
  const selectedService = !useAddonsFromApi
    ? service.options[selectedOption]
    : null;

  const handlePurchase = async () => {
    if (useAddonsFromApi && selectedAddon) {
      setIsProcessing(true);
      const baseUrl =
        window.location.origin.includes("localhost") ||
        window.location.origin.includes("127.0.0.1")
          ? "https://test.ablefield.io"
          : window.location.origin;
      const successUrl = `${baseUrl}/settings/billing?checkout=success`;
      const cancelUrl = `${baseUrl}/settings/billing?checkout=cancel`;
      try {
        const payload = {
          type: "addon" as const,
          item_id: selectedAddon.id,
          success_url: successUrl,
          cancel_url: cancelUrl,
          ...(companyId && { company_id: companyId }),
        };
        const res = await postBillingCheckout(payload);
        if (res?.checkout_url) {
          onPurchaseComplete?.();
          onOpenChange(false);
          window.location.href = res.checkout_url;
        } else {
          toast.error("No checkout URL received.");
          setIsProcessing(false);
        }
      } catch (err) {
        console.error("Support addon checkout failed:", err);
        toast.error("Failed to start checkout. Please try again.");
        setIsProcessing(false);
      }
      return;
    }

    // Static fallback (mock) when no addons provided
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      onOpenChange(false);
      toast.success(
        `Successfully purchased ${selectedService?.name ?? "package"}!`,
        {
          description: `You'll receive a confirmation email shortly.`,
        }
      );
      setSelectedOption(0);
    }, 1500);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-2xl'>
        <DialogHeader>
          <div className='flex items-center gap-3 mb-2'>
            <div className='p-2 rounded-lg bg-brand-blue/10'>
              <IconComponent className='w-5 h-5 text-brand-blue' />
            </div>
            <div>
              <DialogTitle>
                {useAddonsFromApi ? "Priority Support Package" : service.title}
              </DialogTitle>
              <DialogDescription>
                {useAddonsFromApi
                  ? "Get faster response times and dedicated support channels"
                  : service.description}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className='space-y-4 mt-4'>
          {!allSupportPurchased && <Label>Choose a Package</Label>}

          {useAddonsFromApi ? (
            <>
              <div className='space-y-3'>
                {addons.map((addon, index) => {
                  const priceAmount = parseFloat(
                    String(addon.price_amount ?? 0)
                  );
                  const intervalLabel = getIntervalLabel(addon.interval ?? "");
                  const isSelected = selectedAddonId === addon.id;
                  return (
                    <button
                      key={addon.id}
                      onClick={() => setSelectedAddonId(addon.id)}
                      className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                        isSelected
                          ? "border-brand-blue bg-brand-blue/5"
                          : "border-border hover:border-brand-blue/50"
                      }`}
                    >
                      <div className='flex items-start justify-between mb-3'>
                        <div className='flex items-start gap-3'>
                          <div
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 flex-shrink-0 ${
                              isSelected
                                ? "border-brand-blue bg-brand-blue"
                                : "border-muted-foreground"
                            }`}
                          >
                            {isSelected && (
                              <Check className='w-3 h-3 text-white' />
                            )}
                          </div>
                          <div>
                            <div className='flex items-center gap-2 mb-1'>
                              <span className='font-medium'>{addon.name}</span>
                              {index === addons.length - 1 &&
                                addons.length > 1 && (
                                  <Badge className='bg-[#FF6B35] text-white text-xs'>
                                    Best Value
                                  </Badge>
                                )}
                            </div>
                            <div className='flex items-baseline gap-1 mb-2'>
                              <span className='text-2xl text-brand-blue dark:text-white'>
                                ${formatUsd(priceAmount)}
                              </span>
                              <span className='text-sm text-muted-foreground'>
                                {intervalLabel}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                      {(addon.features?.length ?? 0) > 0 && (
                        <div className='ml-8 space-y-1'>
                          {addon.features!.map((feature, i) => (
                            <div
                              key={i}
                              className='flex items-center gap-2 text-sm'
                            >
                              <Check className='w-3 h-3 text-brand-teal flex-shrink-0' />
                              <span className='text-muted-foreground'>
                                {feature}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          ) : allSupportPurchased ? (
            <div className='rounded-lg border border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-950/20 p-6 text-center'>
              <div className='flex justify-center mb-3'>
                <div className='p-2 rounded-full bg-green-100 dark:bg-green-900/30'>
                  <Check className='w-6 h-6 text-green-600 dark:text-green-400' />
                </div>
              </div>
              <p className='font-medium text-green-800 dark:text-green-200 mb-1'>
                All support packages included
              </p>
              <p className='text-sm text-muted-foreground'>
                You have all available priority support packages in your subscription. No further action needed.
              </p>
            </div>
          ) : addons && addons.length === 0 ? (
            <p className='text-sm text-muted-foreground py-6 text-center'>
              No support packages available. Please try again later or contact
              sales.
            </p>
          ) : (
            <>
              <div className='space-y-3'>
                {service.options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedOption(index)}
                    className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                      selectedOption === index
                        ? "border-brand-blue bg-brand-blue/5"
                        : "border-border hover:border-brand-blue/50"
                    }`}
                  >
                    <div className='flex items-start justify-between mb-3'>
                      <div className='flex items-start gap-3'>
                        <div
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 flex-shrink-0 ${
                            selectedOption === index
                              ? "border-brand-blue bg-brand-blue"
                              : "border-muted-foreground"
                          }`}
                        >
                          {selectedOption === index && (
                            <Check className='w-3 h-3 text-white' />
                          )}
                        </div>
                        <div>
                          <div className='flex items-center gap-2 mb-1'>
                            <span className='font-medium'>{option.name}</span>
                            {index === service.options.length - 1 && (
                              <Badge className='bg-[#FF6B35] text-white text-xs'>
                                Best Value
                              </Badge>
                            )}
                          </div>
                          <div className='flex items-baseline gap-1 mb-2'>
                            <span className='text-2xl text-brand-blue dark:text-white'>
                              ${formatUsd(option.price)}
                            </span>
                            <span className='text-sm text-muted-foreground'>
                              {" "}
                              / {option.period}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className='ml-8 space-y-1'>
                      {option.features.map((feature, i) => (
                        <div
                          key={i}
                          className='flex items-center gap-2 text-sm'
                        >
                          <Check className='w-3 h-3 text-brand-teal flex-shrink-0' />
                          <span className='text-muted-foreground'>
                            {feature}
                          </span>
                        </div>
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </>
          )}

          {/* Action Buttons - hidden when all support is already purchased */}
          {!allSupportPurchased && (
            <div className='flex gap-3 pt-2'>
              <Button
                variant='outline'
                className='flex-1'
                onClick={() => onOpenChange(false)}
                disabled={isProcessing}
              >
                Cancel
              </Button>
              <Button
                onClick={handlePurchase}
                disabled={
                  isProcessing ||
                  (useAddonsFromApi && !selectedAddonId) ||
                  (addons && addons.length === 0)
                }
                className='flex-1 bg-brand-blue hover:bg-brand-blue/90 text-white'
              >
                {isProcessing ? (
                  <>
                    <Loader2 className='w-4 h-4 mr-2 animate-spin' />
                    Processing...
                  </>
                ) : (
                  <>
                    <Check className='w-4 h-4 mr-2' />
                    Confirm Purchase
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
