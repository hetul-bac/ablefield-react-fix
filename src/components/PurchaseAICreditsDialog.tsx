import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Zap, CreditCard, Loader2 } from "lucide-react";
import { getBillingOverview, postBillingCheckout } from "../lib/api/billing";
import { showErrorToast } from "../lib/toast-notifications";
import { useAppSelector } from "../store/hooks";
import type { BillingOverviewAddon } from "../lib/api/billing";

interface PurchaseAICreditsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPurchaseComplete: () => void;
}

export function PurchaseAICreditsDialog({
  open,
  onOpenChange,
  onPurchaseComplete,
}: PurchaseAICreditsDialogProps) {
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [addonDetails, setAddonDetails] = useState<BillingOverviewAddon | null>(
    null
  );

  const { userInfo } = useAppSelector((state) => state.user);
  const companyMembership = userInfo?.company_memberships?.[0];
  const companyId =
    companyMembership?.id ||
    (companyMembership as { company_id?: string })?.company_id ||
    "";

  const { data: billingOverview, isLoading: isLoadingBilling } = useQuery({
    queryKey: ["billing-overview", companyId],
    queryFn: () => getBillingOverview(companyId || undefined),
    enabled: !!companyId && open,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (billingOverview?.available_addons) {
      const aiAddon =
        billingOverview.available_addons.find(
          (a) => a.code === "ai_credits_pack"
        ) ??
        billingOverview.available_addons.find(
          (a) => a.category === "ai_credits"
        );
      setAddonDetails(aiAddon ?? null);
    } else {
      setAddonDetails(null);
    }
  }, [billingOverview]);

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

      const payload = {
        type: "addon" as const,
        item_id: addonDetails.id,
        success_url: `${finalBaseUrl}/billing?checkout=success`,
        cancel_url: `${finalBaseUrl}/billing?checkout=cancel`,
        ...(companyId && { company_id: companyId }),
      };

      const response = await postBillingCheckout(payload);

      if (response.checkout_url) {
        window.location.href = response.checkout_url;
      } else {
        throw new Error("No checkout URL received");
      }
    } catch (err: unknown) {
      const errorMessage =
        (
          err as {
            response?: {
              data?: { error?: string; message?: string };
              message?: string;
            };
          }
        )?.response?.data?.error ||
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ||
        (err as Error)?.message ||
        "Failed to start checkout. Please try again.";
      showErrorToast(errorMessage);
      setIsPurchasing(false);
    }
  };

  const priceAmount = addonDetails?.price_amount
    ? parseFloat(String(addonDetails.price_amount))
    : 0;
  const currency = addonDetails?.currency ?? "USD";
  const features = addonDetails?.features ?? [];
  const intervalLabel =
    addonDetails?.interval === "one_time"
      ? "one-time"
      : addonDetails?.interval === "monthly"
      ? "/month"
      : addonDetails?.interval === "annual"
      ? "/year"
      : "";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-2xl max-h-[90vh] overflow-y-auto'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2 text-2xl'>
            <Zap className='w-6 h-6 text-purple-600' />
            Purchase AI Credits
          </DialogTitle>
          <DialogDescription>
            Add-on AI credit packs from your billing overview. Payment uses your
            saved payment method.
          </DialogDescription>
        </DialogHeader>

        <div className='space-y-6 py-4'>
          {isLoadingBilling ? (
            <div className='flex items-center justify-center py-8'>
              <Loader2 className='h-8 w-8 animate-spin text-muted-foreground' />
            </div>
          ) : !addonDetails ? (
            <p className='text-muted-foreground py-4'>
              No AI Credits add-on is available. Please try again later or
              contact support.
            </p>
          ) : (
            <>
              <div className='p-6 bg-muted/30 rounded-lg border border-border space-y-4'>
                <div className='flex items-start justify-between gap-4'>
                  <div>
                    <h3 className='text-lg font-semibold text-foreground'>
                      {addonDetails.name}
                    </h3>
                    {features.length > 0 && (
                      <ul
                        className='mt-2 space-y-1 text-sm text-muted-foreground'
                        aria-label='Add-on features'
                      >
                        {features.map((f, i) => (
                          <li key={`feature-${i}`}>{f}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className='text-right shrink-0'>
                    <span className='text-2xl font-semibold text-brand-blue dark:text-white'>
                      {currency === "USD" && "$"}
                      {priceAmount.toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                </div>
              </div>

              <Button
                onClick={handlePurchase}
                className='w-full bg-[#FF6B35] hover:bg-[#FF6B35]/90 text-white h-12'
                disabled={isPurchasing || !addonDetails}
              >
                {isPurchasing ? (
                  <>
                    <Loader2 className='h-4 w-4 mr-2 animate-spin' />
                    Processing...
                  </>
                ) : (
                  <>
                    <CreditCard className='h-4 w-4 mr-2' />
                    {`Purchase ${addonDetails.name} (${
                      currency === "USD" && "$"
                    }${priceAmount.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}`}
                  </>
                )}
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
