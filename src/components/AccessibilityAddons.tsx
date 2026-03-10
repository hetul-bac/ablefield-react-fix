import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import {
  Check,
  Zap,
  Plug,
  Headphones,
  GraduationCap,
  Sparkles,
  Code,
} from "lucide-react";
import { useState } from "react";
import { PurchaseScanCreditsDialog } from "./PurchaseScanCreditsDialog";
import { toast } from "sonner";
import type { AccessibilityAddon } from "../types/billing";

const accessibilityAddons: AccessibilityAddon[] = [
  {
    id: "scan-credits-500",
    name: "500 Scan Credits",
    description: "Add 500 one-time scan credits to your account",
    category: "credits",
    type: "one-time",
    price: 500,
    benefits: [
      "500 additional scans",
      "Credits never expire",
      "Use anytime",
      "Perfect for seasonal peaks",
    ],
    icon: "zap",
  },
  {
    id: "scan-credits-1000",
    name: "1,000 Scan Credits",
    description: "Add 1,000 one-time scan credits with 10% discount",
    category: "credits",
    type: "one-time",
    price: 900,
    benefits: [
      "1,000 additional scans",
      "10% discount vs 500 package",
      "Credits never expire",
      "Best value for high volume",
    ],
    icon: "zap",
  },
  {
    id: "scan-credits-2500",
    name: "2,500 Scan Credits",
    description: "Bulk scan credits with maximum savings",
    category: "credits",
    type: "one-time",
    price: 2000,
    benefits: [
      "2,500 additional scans",
      "20% discount per scan",
      "Credits never expire",
      "Enterprise-grade volume",
    ],
    icon: "zap",
  },
  {
    id: "ai-credits-10k",
    name: "10K AI Credits",
    description: "Add 10,000 AI remediation credits",
    category: "credits",
    type: "one-time",
    price: 249,
    benefits: [
      "10,000 AI credits",
      "Auto-fix suggestions",
      "Code generation",
      "Powered by latest AI models",
    ],
    icon: "sparkles",
  },
  {
    id: "ai-credits-50k",
    name: "50K AI Credits",
    description: "Bulk AI credits for large projects",
    category: "credits",
    type: "one-time",
    price: 999,
    benefits: [
      "50,000 AI credits",
      "20% discount vs 10K package",
      "Bulk remediation support",
      "Priority AI processing",
    ],
    icon: "sparkles",
  },
  {
    id: "api-access-enhanced",
    name: "Enhanced API Access",
    description: "10,000 API calls per month with webhooks",
    category: "features",
    type: "recurring",
    price: 199,
    period: "month",
    benefits: [
      "10,000 calls/month",
      "Webhook support",
      "Priority rate limits",
      "Advanced endpoints",
    ],
    icon: "code",
  },
  {
    id: "api-access-enterprise",
    name: "Enterprise API Access",
    description: "50,000 API calls per month",
    category: "features",
    type: "recurring",
    price: 799,
    period: "month",
    benefits: [
      "50,000 calls/month",
      "All webhook features",
      "Dedicated rate limits",
      "Custom endpoints available",
    ],
    icon: "code",
  },
  {
    id: "priority-support",
    name: "Priority Support",
    description: "24/7 priority support with 1-hour SLA",
    category: "support",
    type: "recurring",
    price: 499,
    period: "month",
    benefits: [
      "24/7 availability",
      "1-hour response SLA",
      "Dedicated support channel",
      "Screen sharing sessions",
    ],
    icon: "headphones",
  },
  {
    id: "custom-training",
    name: "Team Training Session",
    description: "4-hour custom accessibility training",
    category: "support",
    type: "one-time",
    price: 2499,
    benefits: [
      "4-hour live training",
      "Custom materials",
      "Recording provided",
      "Q&A session included",
    ],
    icon: "graduation",
  },
];

export function AccessibilityAddons() {
  const [selectedCategory, setSelectedCategory] = useState<
    "all" | "credits" | "features" | "support"
  >("all");
  const [isPurchaseCreditsDialogOpen, setPurchaseCreditsDialogOpen] =
    useState(false);
  const [selectedAddon, setSelectedAddon] = useState<AccessibilityAddon | null>(
    null
  );

  const filteredAddons =
    selectedCategory === "all"
      ? accessibilityAddons
      : accessibilityAddons.filter(
          (addon) => addon.category === selectedCategory
        );

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case "zap":
        return Zap;
      case "sparkles":
        return Sparkles;
      case "code":
        return Code;
      case "headphones":
        return Headphones;
      case "graduation":
        return GraduationCap;
      default:
        return Plug;
    }
  };

  const handlePurchaseAddon = (addon: AccessibilityAddon) => {
    setSelectedAddon(addon);

    if (addon.id.startsWith("scan-credits")) {
      setPurchaseCreditsDialogOpen(true);
    } else {
      // Handle other addon types
      if (addon.type === "recurring") {
        toast.success("Subscription Activated", {
          description: `${
            addon.name
          } has been added to your account. You'll be charged $${addon.price.toLocaleString(
            "en-US",
            { minimumFractionDigits: 2, maximumFractionDigits: 2 }
          )} / ${addon.period}.`,
        });
      } else {
        toast.success("Add-on Purchased", {
          description: `${
            addon.name
          } has been added to your account for $${addon.price.toLocaleString(
            "en-US",
            { minimumFractionDigits: 2, maximumFractionDigits: 2 }
          )}.`,
        });
      }
    }
  };

  const handlePurchaseCreditsComplete = (credits: number) => {
    toast.success("Credits Added Successfully", {
      description: `${credits.toLocaleString()} scan credits have been added to your account.`,
    });
  };

  return (
    <>
      <div className='space-y-6'>
        {/* Header */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2 text-brand-blue dark:text-white'>
              <Plug className='h-5 w-5' />
              Accessibility Add-ons
            </CardTitle>
            <CardDescription>
              Extend your accessibility platform with additional features,
              credits, and support
            </CardDescription>
          </CardHeader>
        </Card>

        {/* Category Filter */}
        <div className='flex gap-2 flex-wrap'>
          <Button
            variant={selectedCategory === "all" ? "default" : "outline"}
            onClick={() => setSelectedCategory("all")}
            className={
              selectedCategory === "all"
                ? "bg-brand-blue hover:bg-brand-blue/90 text-white"
                : ""
            }
            aria-label='All Add-ons'
          >
            All Add-ons
          </Button>
          <Button
            variant={selectedCategory === "credits" ? "default" : "outline"}
            onClick={() => setSelectedCategory("credits")}
            className={
              selectedCategory === "credits"
                ? "bg-brand-blue hover:bg-brand-blue/90 text-white"
                : ""
            }
            aria-label='Credits'
          >
            <Zap className='h-4 w-4 mr-2' />
            Credits
          </Button>
          <Button
            variant={selectedCategory === "features" ? "default" : "outline"}
            onClick={() => setSelectedCategory("features")}
            className={
              selectedCategory === "features"
                ? "bg-brand-blue hover:bg-brand-blue/90 text-white"
                : ""
            }
            aria-label='Features'
          >
            <Code className='h-4 w-4 mr-2' />
            Features
          </Button>
          <Button
            variant={selectedCategory === "support" ? "default" : "outline"}
            onClick={() => setSelectedCategory("support")}
            className={
              selectedCategory === "support"
                ? "bg-brand-blue hover:bg-brand-blue/90 text-white"
                : ""
            }
            aria-label='Support'
          >
            <Headphones className='h-4 w-4 mr-2' />
            Support
          </Button>
        </div>

        {/* Add-on Cards */}
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
          {filteredAddons.map((addon) => {
            const IconComponent = getIcon(addon.icon);

            return (
              <Card
                key={addon.id}
                className='border border-border bg-white dark:bg-card flex flex-col'
              >
                {/* Header */}
                <CardHeader className='pb-4'>
                  <div className='flex items-start justify-between mb-3'>
                    <div className='w-10 h-10 rounded-lg bg-brand-teal/10 flex items-center justify-center'>
                      <IconComponent className='w-5 h-5 text-brand-teal' />
                    </div>
                    <Badge
                      variant={
                        addon.type === "recurring" ? "default" : "secondary"
                      }
                      className={
                        addon.type === "recurring"
                          ? "bg-brand-teal/10 text-brand-teal border-0"
                          : ""
                      }
                    >
                      {addon.type === "recurring" ? "Subscription" : "One-time"}
                    </Badge>
                  </div>
                  <CardTitle className='text-lg text-brand-blue dark:text-white'>
                    {addon.name}
                  </CardTitle>
                  <CardDescription className='text-sm'>
                    {addon.description}
                  </CardDescription>
                </CardHeader>

                {/* Pricing */}
                <CardContent className='space-y-4 flex-1 flex flex-col'>
                  <div className='flex items-baseline gap-2 pb-3 border-b border-border'>
                    <span className='text-3xl text-brand-blue dark:text-white'>
                      $
                      {addon.price.toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </span>
                    {addon.period && (
                      <span className='text-sm text-muted-foreground'>
                        {" "}
                        / {addon.period}
                      </span>
                    )}
                  </div>

                  {/* Benefits */}
                  <div className='flex-1'>
                    <ul
                      className='space-y-2'
                      aria-label={addon.name + " benefits"}
                    >
                      {addon.benefits.map((benefit, index) => (
                        <li key={index} className='flex items-start gap-2'>
                          <Check className='w-4 h-4 text-brand-teal mt-0.5 flex-shrink-0' />
                          <span className='text-sm text-muted-foreground'>
                            {benefit}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* CTA Button */}
                  <Button
                    onClick={() => handlePurchaseAddon(addon)}
                    className='w-full bg-brand-blue hover:bg-brand-blue/90 text-white mt-4'
                    aria-label={
                      addon.type === "recurring"
                        ? "Subscribe to " + addon.name
                        : "Purchase " + addon.name
                    }
                  >
                    {addon.type === "recurring" ? "Subscribe" : "Purchase"}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Info Box */}
        <div className='p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800'>
          <p className='text-sm text-muted-foreground' aria-label='Info'>
            <strong>Note:</strong> All one-time credits never expire and can be
            used across any project. Recurring subscriptions can be canceled
            anytime with no penalties. Volume discounts available for bulk
            purchases.
          </p>
        </div>
      </div>

      {/* Purchase Scan Credits Dialog */}
      <PurchaseScanCreditsDialog
        open={isPurchaseCreditsDialogOpen}
        onOpenChange={() => {
          setPurchaseCreditsDialogOpen(false);
          setSelectedAddon(null);
        }}
        onPurchaseComplete={() =>
          handlePurchaseCreditsComplete(selectedAddon?.price ?? 0)
        }
      />
    </>
  );
}
