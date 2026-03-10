/**
 * Shown when GET /api/auth/me returns onboarding_required: true (user has no company).
 * Flow: Sign up → no company → choose plan → enter company name → pay → company + subscription created.
 * Uses GET /api/billing/plans and POST /api/billing/first-time-checkout.
 */

import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAppDispatch } from "../store/hooks";
import { fetchUserInfo } from "../store/slices/userSlice";
import { getBillingPlans, postBillingFirstTimeCheckout, BillingPlan } from "../lib/api/billing";
import { getApi2ErrorMessage } from "../lib/api/errors";
import { queryClient } from "../lib/react-query";
import { showErrorToast, showSuccessToast } from "../lib/toast-notifications";
import { optionalDomainSchema } from "../lib/validation";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Building2, Check, Loader2, Sparkles, ArrowRight } from "lucide-react";
import { Badge } from "./ui/badge";

type OnboardingStep = "plan-selection" | "company-details" | "processing";

export function OnboardingPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [searchParams] = useSearchParams();
  
  const [step, setStep] = useState<OnboardingStep>("plan-selection");
  const [plans, setPlans] = useState<BillingPlan[]>([]);
  const [isLoadingPlans, setIsLoadingPlans] = useState(true);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [companyName, setCompanyName] = useState("");
  const [companyDomain, setCompanyDomain] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load plans on mount
  useEffect(() => {
    const loadPlans = async () => {
      try {
        const fetchedPlans = await getBillingPlans();
        // Sort plans: Enterprise plans go to the end
        const sortedPlans = [...fetchedPlans].sort((a, b) => {
          const aIsEnterprise = a.name.toLowerCase().includes('enterprise') || a.code?.toLowerCase().includes('enterprise');
          const bIsEnterprise = b.name.toLowerCase().includes('enterprise') || b.code?.toLowerCase().includes('enterprise');
          
          // If both are enterprise or both are not, keep original order
          if (aIsEnterprise === bIsEnterprise) return 0;
          // Move enterprise to end (return 1 to put a after b)
          return aIsEnterprise ? 1 : -1;
        });
        setPlans(sortedPlans);
      } catch (error) {
        console.error("Error loading plans:", error);
        showErrorToast("Failed to load plans. Please refresh the page.");
      } finally {
        setIsLoadingPlans(false);
      }
    };
    loadPlans();
  }, []);

  // Check if returning from Stripe checkout (success or cancel)
  useEffect(() => {
    const checkoutStatus = searchParams.get("checkout");
    if (checkoutStatus === "success") {
      setStep("processing");
      handleCheckoutSuccess();
    } else if (checkoutStatus === "cancel") {
      showErrorToast("Checkout was cancelled. Please try again.");
      setStep("plan-selection");
      navigate("/onboarding", { replace: true });
    }
  }, [searchParams]);

  const handleCheckoutSuccess = async () => {
    try {
      showSuccessToast("Payment successful! Setting up your workspace...");
      await new Promise((resolve) => setTimeout(resolve, 2000));
      queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      await dispatch(fetchUserInfo()).unwrap();
    } catch (error) {
      console.error("Error after checkout:", error);
      showErrorToast("Payment successful, but there was an error loading your workspace. Please refresh.");
    }
  };

  const handleSelectPlan = (planId: string) => {
    setSelectedPlanId(planId);
  };

  const handleContinueToCompanyDetails = () => {
    if (!selectedPlanId) {
      showErrorToast("Please select a plan to continue");
      return;
    }
    setStep("company-details");
  };

  const handleBackToPlanSelection = () => {
    setStep("plan-selection");
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedPlanId) {
      showErrorToast("Please select a plan");
      return;
    }
    
    if (!companyName.trim()) {
      showErrorToast("Please enter a company name");
      return;
    }

    const domainParsed = optionalDomainSchema.safeParse(companyDomain);
    if (!domainParsed.success) {
      const msg = domainParsed.error.errors[0]?.message ?? "Please enter a valid domain (e.g., acme.com) or leave it empty";
      showErrorToast(msg);
      return;
    }

    setIsSubmitting(true);
    try {
      // Use production URL for Stripe redirects (Stripe requires HTTPS)
      const originalUrl = window.location.origin;
      let baseUrl = originalUrl;

      // If running on localhost, use production URL instead
      if (baseUrl.includes("localhost") || baseUrl.includes("127.0.0.1")) {
        baseUrl = "https://test.ablefield.io";
        console.log(`[Checkout] Localhost detected, using production URL: ${baseUrl}`);
      }

      console.log(`[Checkout] Original URL: ${originalUrl}, Final URL: ${baseUrl}`);

      const payload = {
        plan_id: selectedPlanId,
        company_name: companyName.trim(),
        ...(companyDomain.trim() && { company_domain: companyDomain.trim() }),
        success_url: `${baseUrl}/onboarding?checkout=success`,
        cancel_url: `${baseUrl}/onboarding?checkout=cancel`,
      };

      console.log("[Checkout] Payload:", JSON.stringify(payload, null, 2));

      const response = await postBillingFirstTimeCheckout(payload);

      if (response.checkout_url) {
        window.location.href = response.checkout_url;
      } else {
        throw new Error("No checkout URL received");
      }
    } catch (err: unknown) {
      console.error("Checkout error:", err);
      const axiosError = err as { response?: { data?: unknown }; message?: string };
      const data = axiosError?.response?.data;
      const api2Message = data ? getApi2ErrorMessage(data) : null;
      const message: string =
        api2Message ??
        (typeof axiosError?.message === "string" ? axiosError.message : null) ??
        "Failed to start checkout. Please try again.";
      showErrorToast(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedPlan = plans.find((p) => p.id === selectedPlanId);

  // Processing state (after successful payment)
  if (step === "processing") {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardContent className="pt-6 pb-6">
            <div className="flex justify-center mb-4">
              <div className="relative">
                <Loader2 className="h-16 w-16 text-brand-blue animate-spin" />
                <Sparkles className="h-8 w-8 text-brand-teal absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
              </div>
            </div>
            <h2 className="text-2xl font-semibold mb-2">Setting up your workspace</h2>
            <p className="text-muted-foreground">
              Please wait while we create your company and activate your subscription...
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Company details step
  if (step === "company-details") {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center">
            <h1 className="text-2xl font-semibold tracking-tight">Company details</h1>
            <p className="text-muted-foreground mt-1">
              Enter your company information to complete checkout
            </p>
          </div>

          {selectedPlan && (
            <Card className="border-brand-blue/50 bg-brand-blue/5">
              <CardContent className="pt-4 pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Selected plan</p>
                    <p className="font-semibold text-lg">{selectedPlan.name}</p>
                  </div>
                  <div className="text-right">
                    {(() => {
                      const p =
                        typeof selectedPlan.price_amount === "string"
                          ? parseFloat(selectedPlan.price_amount)
                          : Number(selectedPlan.price_amount ?? selectedPlan.amount ?? 0);
                      const isCustom = !Number.isFinite(p) || p === 0;
                      const interval =
                        selectedPlan.interval === "annual" || selectedPlan.interval === "year"
                          ? "year"
                          : "month";
                      return isCustom ? (
                        <p className="text-2xl font-bold text-brand-blue">Custom pricing</p>
                      ) : (
                        <>
                          <p className="text-2xl font-bold text-brand-blue">
                            $
                            {p % 1 === 0
                              ? p.toLocaleString()
                              : p.toLocaleString("en-US", {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                })}
                          </p>
                          <p className="text-xs text-muted-foreground">/{interval}</p>
                        </>
                      );
                    })()}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Company information
              </CardTitle>
              <CardDescription>
                This will be used to create your company and billing account
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCheckout} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="company-name">
                    Company name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="company-name"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Acme Inc"
                    disabled={isSubmitting}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="company-domain">
                    Company domain <span className="text-muted-foreground text-xs">(optional)</span>
                  </Label>
                  <Input
                    id="company-domain"
                    value={companyDomain}
                    onChange={(e) => setCompanyDomain(e.target.value)}
                    placeholder="acme.com"
                    disabled={isSubmitting}
                  />
                  <p className="text-xs text-muted-foreground">
                    Used for email domain verification and team invitations
                  </p>
                </div>
                <div className="flex gap-3 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={handleBackToPlanSelection}
                    disabled={isSubmitting}
                  >
                    Back
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 bg-brand-blue hover:bg-brand-blue/90"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        Continue to payment
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Plan selection step (default)
  return (
    <div className="min-h-screen bg-muted/30 p-4 py-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight">Choose your plan</h1>
          <p className="text-muted-foreground mt-2">
            Select a plan to get started with your workspace
          </p>
        </div>

        {isLoadingPlans ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-brand-blue" />
          </div>
        ) : plans.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">No plans available at the moment.</p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => window.location.reload()}
              >
                Refresh
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {plans.map((plan) => {
                const isSelected = selectedPlanId === plan.id;
                const price = typeof plan.price_amount === "string"
                  ? parseFloat(plan.price_amount)
                  : Number(plan.price_amount ?? plan.amount ?? 0);
                const isCustomPricing = !Number.isFinite(price) || price === 0;
                const interval = plan.interval === "annual" || plan.interval === "year" ? "year" : "month";
                const isPopular = plan.code === "expansion" || plan.code === "advanced";
                const entitlements = Array.isArray(plan.entitlements) ? plan.entitlements : [];

                return (
                  <Card
                    key={plan.id}
                    className={`relative cursor-pointer transition-all ${
                      isSelected
                        ? "border-brand-blue border-2 bg-brand-blue/5 shadow-lg"
                        : "border-border hover:border-brand-blue/50 hover:shadow-md"
                    } ${isPopular ? "ring-2 ring-brand-teal" : ""}`}
                    onClick={() => handleSelectPlan(plan.id)}
                  >
                    {isPopular && (
                      <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-brand-teal text-white">
                        Popular
                      </Badge>
                    )}
                    <CardHeader>
                      <div className="flex items-start justify-between mb-2">
                        <CardTitle className="text-xl">{plan.display_name || plan.name}</CardTitle>
                        <div
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                            isSelected
                              ? "border-brand-blue bg-brand-blue"
                              : "border-muted-foreground"
                          }`}
                        >
                          {isSelected && <Check className="w-4 h-4 text-white" />}
                        </div>
                      </div>
                      <div className="mb-4">
                        {isCustomPricing ? (
                          <>
                            <span className="text-2xl font-bold text-brand-blue">Custom</span>
                            <p className="text-xs text-muted-foreground mt-1">Contact sales</p>
                          </>
                        ) : (
                          <>
                            <div className="flex items-baseline gap-1">
                              <span className="text-3xl font-bold text-brand-blue">
                                $
                                {price % 1 === 0
                                  ? price.toLocaleString()
                                  : price.toLocaleString("en-US", {
                                      minimumFractionDigits: 2,
                                      maximumFractionDigits: 2,
                                    })}
                              </span>
                              <span className="text-muted-foreground"> / {interval}</span>
                            </div>
                            {interval === "year" && (
                              <p className="text-xs text-muted-foreground mt-1">
                                ~${Math.round(price / 12).toLocaleString("en-US")} / month
                              </p>
                            )}
                          </>
                        )}
                      </div>
                      {plan.description && (
                        <CardDescription className="min-h-[40px]">
                          {plan.description}
                        </CardDescription>
                      )}
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {plan.features && plan.features.length > 0 && (
                        <div className="space-y-2">
                          {plan.features.map((feature, index) => (
                            <div key={index} className="flex items-start gap-2 text-sm">
                              <Check className="w-4 h-4 text-brand-teal flex-shrink-0 mt-0.5" />
                              <span className="text-muted-foreground">{feature}</span>
                            </div>
                          ))}
                        </div>
                      )}
                      {entitlements.length > 0 && (
                        <div className="pt-3 border-t border-border space-y-1.5">
                          {entitlements.map((ent) => (
                            <div
                              key={ent.key}
                              className="flex justify-between text-xs"
                            >
                              <span className="text-muted-foreground">{ent.label}</span>
                              <span className="font-medium text-foreground">{ent.display}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {selectedPlanId && (
              <div className="sticky bottom-4 flex justify-center">
                <Card className="border-2 border-brand-blue bg-white dark:bg-card shadow-xl">
                  <CardContent className="py-4 px-6">
                    <div className="flex items-center gap-4">
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground">Selected plan</p>
                        <p className="font-semibold">{selectedPlan?.name}</p>
                      </div>
                      <Button
                        onClick={handleContinueToCompanyDetails}
                        className="bg-brand-blue hover:bg-brand-blue/90"
                      >
                        Continue
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
