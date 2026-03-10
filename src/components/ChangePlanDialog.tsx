import { useState, useEffect, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  getBillingPlans,
  postBillingCheckout,
  type BillingPlan,
} from "../lib/api/billing";

interface ChangePlanDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentPlan: string;
  /** Optional: pass to checkout payload (super admin can act for another company). */
  companyId?: string | null;
  onPlanChange?: (plan: string) => void;
  /** Optional: callback for Enterprise plan selection */
  onEnterprisePlanSelect?: (plan: { name: string; description?: string }) => void;
}

function planPrice(plan: BillingPlan): number | null {
  if (plan.amount != null && typeof plan.amount === "number")
    return plan.amount;
  if (plan.price_amount != null) {
    const n =
      typeof plan.price_amount === "string"
        ? parseFloat(plan.price_amount)
        : plan.price_amount;
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

function planInterval(plan: BillingPlan): string {
  const i = plan.interval ?? "year";
  if (i === "annual" || i === "year") return "year";
  if (i === "monthly" || i === "month") return "month";
  return String(i);
}

export function ChangePlanDialog({
  open,
  onOpenChange,
  currentPlan,
  companyId,
  onPlanChange,
  onEnterprisePlanSelect,
}: ChangePlanDialogProps) {
  const [plans, setPlans] = useState<BillingPlan[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checkoutPlanId, setCheckoutPlanId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    setError(null);
    getBillingPlans()
      .then((plansList) => {
        setPlans(plansList);
      })
      .catch((err) => {
        console.error("Failed to load plans:", err);
        setError("Failed to load plans. Please try again.");
        setPlans([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [open]);

  const handlePlanSelect = async (planId: string) => {
    if (planId === currentPlan) return;
    const plan = plans.find((p) => p.id === planId || p.code === planId);
    const planName = plan?.name ?? plan?.display_name ?? planId;
    const isEnterprise = 
      planName?.toLowerCase().includes("enterprise") ||
      plan?.code?.toLowerCase().includes("enterprise");
    const isCustom = plan && (planPrice(plan) == null || planPrice(plan) === 0 || isEnterprise);

    if (isCustom) {
      if (isEnterprise && onEnterprisePlanSelect && plan) {
        // Open Enterprise sales dialog
        onEnterprisePlanSelect({
          name: planName,
          description: plan.description as string | undefined,
        });
        onOpenChange(false);
        return;
      }
      toast.success("Our sales team will contact you shortly!");
      onOpenChange(false);
      return;
    }

    if (!plan?.id) {
      toast.error("Invalid plan selection.");
      return;
    }

    // Use production URL for Stripe redirects (Stripe requires HTTPS)
    let baseUrl = typeof window !== "undefined" ? window.location.origin : "";

    // If running on localhost, use production URL instead
    if (baseUrl.includes("localhost") || baseUrl.includes("127.0.0.1")) {
      baseUrl = "https://test.ablefield.io";
      console.log(
        `[ChangePlan] Localhost detected, using production URL: ${baseUrl}`
      );
    }
    // Preserve original protocol (http stays http, https stays https)

    const successUrl = `${baseUrl}/billing?checkout=success`;
    const cancelUrl = `${baseUrl}/billing?checkout=cancel`;

    console.log("[ChangePlan] Checkout URLs:", { successUrl, cancelUrl });

    setCheckoutPlanId(planId);
    try {
      const payload: Parameters<typeof postBillingCheckout>[0] = {
        type: "plan",
        item_id: plan.id,
        success_url: successUrl,
        cancel_url: cancelUrl,
      };
      if (companyId) payload.company_id = companyId;

      const res = await postBillingCheckout(payload);
      if (res?.checkout_url) {
        window.location.href = res.checkout_url;
        return;
      }
      toast.error("No checkout URL received.");
    } catch (err) {
      console.error("Checkout failed:", err);
      toast.error("Failed to start checkout. Please try again.");
    } finally {
      setCheckoutPlanId(null);
    }
  };

  const getPlanAction = (plan: BillingPlan) => {
    const planId = plan.id ?? plan.code ?? "";
    const isCurrent =
      planId === currentPlan ||
      plan.name?.toLowerCase().replace(/\s+/g, "-") === currentPlan ||
      plan.code === currentPlan;

    if (isCurrent) {
      return {
        text: "Current Plan",
        variant: "secondary" as const,
        disabled: true,
      };
    }

    const price = planPrice(plan);
    const name = plan.name ?? plan.display_name ?? planId;
    const isEnterprise = 
      name?.toLowerCase().includes("enterprise") ||
      plan.code?.toLowerCase().includes("enterprise");
    const isCustom = price == null || price === 0 || isEnterprise;

    if (isCustom) {
      return {
        text: "Contact Sales",
        variant: "default" as const,
        disabled: false,
      };
    }
    return {
      text: `Switch to ${name}`,
      variant: "default" as const,
      disabled: false,
    };
  };

  const displayPlans = useMemo(() => {
    if (plans.length === 0) return [];
    const yearlyOnly = plans.filter((p) => {
      const i = (p.interval ?? "year").toString().toLowerCase();
      return i === "year" || i === "annual";
    });
    return [...yearlyOnly].sort((a, b) => {
      const priceA = planPrice(a) ?? 0;
      const priceB = planPrice(b) ?? 0;
      if (priceA === 0 && priceB === 0) return 0;
      if (priceA === 0) return 1;
      if (priceB === 0) return -1;
      return priceA - priceB;
    });
  }, [plans]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='w-[98vw] min-w-[1280px] max-w-[1800px] max-h-[95vh] overflow-x-auto overflow-y-auto bg-white dark:bg-[oklch(0.205_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)] p-4 sm:p-4'>
        <DialogHeader className='mb-4'>
          <DialogTitle className='text-3xl text-brand-blue dark:text-white'>
            Change Your Plan
          </DialogTitle>
          <DialogDescription className='text-base text-gray-600 dark:text-gray-400 mt-2'>
            Choose the plan that best fits your needs.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className='flex items-center justify-center py-16'>
            <Loader2 className='w-10 h-10 animate-spin text-brand-blue dark:text-brand-blue/90' />
            <span className='ml-3 text-muted-foreground dark:text-gray-400'>Loading plans...</span>
          </div>
        ) : error ? (
          <div className='text-center py-8 text-destructive dark:text-red-400'>{error}</div>
        ) : displayPlans.length === 0 ? (
          <div className='text-center py-8 text-muted-foreground dark:text-gray-400'>
            No plans available.
          </div>
        ) : (
          <div className='overflow-x-auto -mx-6 px-6'>
            <div
              className='grid gap-4 min-w-[1216px]'
              style={{
                gridTemplateColumns: `repeat(${Math.min(
                  displayPlans.length,
                  5
                )}, minmax(0, 1fr))`,
              }}
            >
              {displayPlans.map((plan) => {
                const action = getPlanAction(plan);
                const planId = plan.id ?? plan.code ?? "";
                const isCurrent =
                  planId === currentPlan ||
                  plan.name?.toLowerCase().replace(/\s+/g, "-") ===
                    currentPlan ||
                  plan.code === currentPlan;
                const price = planPrice(plan);
                const interval = planInterval(plan);
                const displayName = plan.name ?? plan.display_name ?? planId;
                const isEnterprise = 
                  displayName?.toLowerCase().includes("enterprise") ||
                  plan.code?.toLowerCase().includes("enterprise");
                const isCustom = price == null || price === 0 || isEnterprise;
                const features = Array.isArray(plan.features)
                  ? plan.features
                  : [];
                const isBest = Boolean((plan as { is_best?: boolean }).is_best);

                return (
                  <div
                    key={plan.id}
                    className={`relative rounded-lg border p-3 flex flex-col bg-white dark:bg-gray-800/80 min-h-[380px] ${
                      isCurrent
                        ? "border-brand-blue dark:border-brand-blue/70 shadow-md"
                        : isBest
                        ? "border-action-orange dark:border-action-orange/70 shadow-lg"
                        : "border-gray-200 dark:border-[oklch(0.269_0_0)]"
                    }`}
                  >
                    {isBest && (
                      <div className='absolute -top-3 left-1/2 -translate-x-1/2'>
                        <Badge className='bg-action-orange text-white border-0 px-3 py-1 text-xs'>
                          ⭐ Best
                        </Badge>
                      </div>
                    )}

                    <div className='mb-4'>
                      <h3 className='text-lg text-brand-blue dark:text-white mb-2'>
                        {displayName}
                      </h3>
                      <p className='text-xs text-muted-foreground dark:text-gray-400 mb-4 leading-snug min-h-[32px]'>
                        {(plan.description as string) ?? ""}
                      </p>

                      {isCustom ? (
                        <div>
                          <div className='text-brand-blue dark:text-white mb-1'>
                            <span className='text-3xl'>Custom</span>
                          </div>
                          <div className='text-xs text-muted-foreground dark:text-gray-400'>
                            pricing
                          </div>
                        </div>
                      ) : price != null ? (
                        <div>
                          <div className='mb-1'>
                            <span className='text-3xl text-brand-blue dark:text-white'>
                              $
                              {Number(price) % 1 === 0
                                ? Number(price).toLocaleString("en-US")
                                : Number(price).toLocaleString("en-US", {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                  })}
                            </span>
                            <span className='text-sm text-muted-foreground dark:text-gray-400'>
                              {" "}/ {interval === "year" ? "year" : "month"}
                            </span>
                          </div>
                        </div>
                      ) : null}
                    </div>

                    <Button
                      onClick={() => handlePlanSelect(planId)}
                      disabled={action.disabled || checkoutPlanId != null}
                      className={`w-full mb-4 h-8 text-xs ${
                        isCurrent
                          ? "bg-gray-400 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-600 text-white cursor-not-allowed"
                          : isCustom
                          ? "bg-brand-blue hover:bg-brand-blue/90 text-white"
                          : "bg-brand-blue hover:bg-brand-blue/90 text-white"
                      }`}
                    >
                      {checkoutPlanId === planId ? (
                        <>
                          <Loader2 className='w-3 h-3 mr-1.5 animate-spin' />
                          Redirecting…
                        </>
                      ) : (
                        action.text
                      )}
                    </Button>

                    {features.length > 0 && (
                      <ul className='space-y-2 text-xs flex-1'>
                        {features.slice(0, 8).map((feature, index) => (
                          <li key={index} className='flex items-start gap-2'>
                            <Check className='w-4 h-4 text-green-600 dark:text-green-400 shrink-0 mt-0.5' />
                            <span className='text-gray-700 dark:text-gray-300 leading-snug'>
                              {typeof feature === "string"
                                ? feature
                                : String(feature)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {Array.isArray(plan.entitlements) && plan.entitlements.length > 0 && (
                      <div className='mt-3 pt-3 border-t border-gray-100 dark:border-gray-600 space-y-1.5'>
                        {plan.entitlements.map((ent) => (
                          <div
                            key={ent.key}
                            className='flex justify-between text-xs text-muted-foreground dark:text-gray-400'
                          >
                            <span>{ent.label}</span>
                            <span className='text-gray-700 dark:text-gray-300 font-medium'>{ent.display}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
