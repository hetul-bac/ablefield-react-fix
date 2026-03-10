# Billing & Pricing - Implementation Plan
## Missing Features & Fixes

**Date:** Based on client feedback and codebase verification  
**Status:** Ready for Implementation

---

## 📋 Issues Identified

### ✅ **CLARIFICATION - Add-ons Tab**
- Add-ons tab correctly routes to Connectors page ✓
- This is working as designed
- **No changes needed**

### ❌ **NEW REQUIREMENT - Buy AI Credits Missing**
- Users have no way to purchase additional AI Remediation Credits
- Only available as part of plan upgrades
- Need standalone purchase option

---

## 🎯 Implementation Tasks

### **TASK 1: Fix Pricing Calculator - Enterprise Plus Support**
**Priority:** 🔴 CRITICAL  
**Effort:** 1 hour  
**File:** `/components/BillingPageV2.tsx`

#### Issues:
1. Enterprise Plus shows 5,000 scan limit instead of "Unlimited"
2. Slider maxes at 2,000, preventing Enterprise Plus recommendation
3. Enterprise Plus shows $60,000 instead of "Custom pricing"

#### Changes Required:

**Location: Lines 896-902**
```tsx
// BEFORE (INCORRECT)
const getRecommendedPlan = (scans: number) => {
  if (scans <= 100) return { name: "Starter", scansMax: 100, yearlyPrice: 1200 };
  if (scans <= 250) return { name: "Expansion", scansMax: 250, yearlyPrice: 2500 };
  if (scans <= 1500) return { name: "Advanced", scansMax: 1500, yearlyPrice: 14400 };
  if (scans <= 2000) return { name: "Enterprise", scansMax: 2000, yearlyPrice: 36000 };
  return { name: "Enterprise Plus", scansMax: 5000, yearlyPrice: 60000 };
};

// AFTER (CORRECT)
const getRecommendedPlan = (scans: number) => {
  if (scans <= 100) return { 
    name: "Starter", 
    scansMax: 100, 
    yearlyPrice: 510,  // ✅ FIX: Was 1200
    monthlyPrice: 49
  };
  if (scans <= 250) return { 
    name: "Expansion", 
    scansMax: 250, 
    yearlyPrice: 2500,  // ✅ CORRECT
    monthlyPrice: 249
  };
  if (scans <= 1500) return { 
    name: "Advanced", 
    scansMax: 1500, 
    yearlyPrice: 15000,  // ✅ FIX: Was 14400
    monthlyPrice: 1499
  };
  if (scans <= 5000) return { 
    name: "Enterprise", 
    scansMax: "Unlimited",  // ✅ FIX: Enterprise has unlimited
    yearlyPrice: "Custom",  // ✅ FIX: Custom pricing
    monthlyPrice: null
  };
  return { 
    name: "Enterprise Plus", 
    scansMax: "Unlimited",  // ✅ FIX: Was 5000
    yearlyPrice: "Custom",  // ✅ FIX: Was 60000
    monthlyPrice: null
  };
};
```

**Location: Line 935 - Increase slider maximum**
```tsx
// BEFORE
<input 
  type="range" 
  min="10" 
  max="2000"  // ❌ Too low
  step="10"
  value={estimatedScans}
  onChange={(e) => setEstimatedScans(Number(e.target.value))}
  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-brand-blue"
/>

// AFTER
<input 
  type="range" 
  min="10" 
  max="5000"  // ✅ Allow selecting up to 5000+
  step="50"   // ✅ Larger steps for better UX
  value={estimatedScans}
  onChange={(e) => setEstimatedScans(Number(e.target.value))}
  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-brand-blue"
/>
```

**Location: Lines 942-947 - Update slider labels**
```tsx
// BEFORE
<div className="flex items-center justify-between text-xs text-muted-foreground">
  <span>10</span>
  <span>500</span>
  <span>1,000</span>
  <span>1,500</span>
  <span>2,000+</span>  // ❌ Misleading
</div>

// AFTER
<div className="flex items-center justify-between text-xs text-muted-foreground">
  <span>10</span>
  <span>500</span>
  <span>1,500</span>
  <span>3,000</span>
  <span>5,000+</span>  // ✅ Correct maximum
</div>
```

**Location: Lines 952-963 - Handle unlimited display**
```tsx
// BEFORE
<div className="bg-blue-50 dark:bg-blue-950/20 rounded-lg p-3 border border-blue-200">
  <p className="text-xs text-brand-blue mb-1">RECOMMENDED PLAN</p>
  <div className="flex items-end justify-between">
    <div>
      <p className="text-lg text-brand-blue dark:text-white">{recommendedPlan.name}</p>
      <p className="text-xs text-muted-foreground">Up to {recommendedPlan.scansMax.toLocaleString()} scans/month</p>
    </div>
    <div className="text-right">
      <p className="text-2xl text-brand-blue dark:text-white">${recommendedPlan.yearlyPrice.toLocaleString()}</p>
      <p className="text-xs text-muted-foreground">/year</p>
    </div>
  </div>
</div>

// AFTER
<div className="bg-blue-50 dark:bg-blue-950/20 rounded-lg p-3 border border-blue-200">
  <p className="text-xs text-brand-blue mb-1">RECOMMENDED PLAN</p>
  <div className="flex items-end justify-between">
    <div>
      <p className="text-lg text-brand-blue dark:text-white">{recommendedPlan.name}</p>
      <p className="text-xs text-muted-foreground">
        {typeof recommendedPlan.scansMax === 'number' 
          ? `Up to ${recommendedPlan.scansMax.toLocaleString()} scans/month`
          : `${recommendedPlan.scansMax} scans`}
      </p>
    </div>
    <div className="text-right">
      <p className="text-2xl text-brand-blue dark:text-white">
        {typeof recommendedPlan.yearlyPrice === 'number' 
          ? `$${recommendedPlan.yearlyPrice.toLocaleString()}`
          : recommendedPlan.yearlyPrice}
      </p>
      <p className="text-xs text-muted-foreground">
        {typeof recommendedPlan.yearlyPrice === 'number' ? '/year' : 'pricing'}
      </p>
    </div>
  </div>
</div>
```

**Location: Lines 1033-1065 - Update total calculation**
```tsx
// BEFORE
const complianceCost = selectedCompliance.length * 8000;
const connectorCost = connectorCount * 149 * 12;
const totalYearlyCost = recommendedPlan.yearlyPrice + complianceCost + connectorCost;

// AFTER
const complianceCost = selectedCompliance.length * 8000;
const connectorCost = connectorCount * 149 * 12;
const basePrice = typeof recommendedPlan.yearlyPrice === 'number' 
  ? recommendedPlan.yearlyPrice 
  : 0;
const totalYearlyCost = basePrice + complianceCost + connectorCost;

// Update display section
<div className="pt-4 border-t space-y-3">
  <h3>Cost Summary</h3>
  
  <div className="flex items-center justify-between text-sm">
    <span className="text-muted-foreground">Base Plan ({recommendedPlan.name})</span>
    <span className="text-brand-blue dark:text-white">
      {typeof recommendedPlan.yearlyPrice === 'number' 
        ? `$${recommendedPlan.yearlyPrice.toLocaleString()}`
        : 'Custom Pricing'}
    </span>
  </div>
  
  {selectedCompliance.length > 0 && (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">Compliance Modules ({selectedCompliance.length})</span>
      <span className="text-brand-blue dark:text-white">${complianceCost.toLocaleString()}</span>
    </div>
  )}
  
  {connectorCount > 0 && (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">Connectors ({connectorCount})</span>
      <span className="text-brand-blue dark:text-white">${connectorCost.toLocaleString()}</span>
    </div>
  )}
  
  <div className="flex items-center justify-between pt-3 border-t">
    <span className="font-semibold text-brand-blue dark:text-white">Total Annual Cost</span>
    <span className="text-2xl font-semibold text-brand-blue dark:text-white">
      {typeof recommendedPlan.yearlyPrice === 'number'
        ? `$${totalYearlyCost.toLocaleString()}`
        : 'Contact Sales'}
    </span>
  </div>
  
  {typeof recommendedPlan.yearlyPrice !== 'number' && (
    <p className="text-xs text-muted-foreground text-center pt-2">
      * Enterprise and Enterprise Plus plans require custom pricing
    </p>
  )}
</div>
```

---

### **TASK 2: Implement Buy AI Credits Feature**
**Priority:** 🔴 CRITICAL  
**Effort:** 3 hours  
**Files:** New dialog component + BillingPageV2 integration

#### Create New Component: `/components/PurchaseAICreditsDialog.tsx`

```tsx
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Card, CardContent } from "./ui/card";
import { Zap, Check, Sparkles, TrendingUp } from "lucide-react";
import { toast } from "sonner@2.0.3";

interface AICreditsPackage {
  id: string;
  credits: number;
  price: number;
  savings?: number;
  popular?: boolean;
  features: string[];
}

const aiCreditPackages: AICreditsPackage[] = [
  {
    id: "starter",
    credits: 1000,
    price: 49,
    features: [
      "1,000 AI remediation credits",
      "Valid for 12 months",
      "Rollover unused credits",
      "Email support",
    ],
  },
  {
    id: "professional",
    credits: 5000,
    price: 199,
    savings: 46,
    popular: true,
    features: [
      "5,000 AI remediation credits",
      "Valid for 12 months",
      "Rollover unused credits",
      "Priority support",
      "Advanced analytics",
    ],
  },
  {
    id: "business",
    credits: 10000,
    price: 349,
    savings: 106,
    features: [
      "10,000 AI remediation credits",
      "Valid for 12 months",
      "Rollover unused credits",
      "Priority support",
      "Advanced analytics",
      "Dedicated account manager",
    ],
  },
  {
    id: "enterprise",
    credits: 25000,
    price: 749,
    savings: 376,
    features: [
      "25,000 AI remediation credits",
      "Valid for 18 months",
      "Rollover unused credits",
      "24/7 premium support",
      "Advanced analytics",
      "Dedicated account manager",
      "Custom ML model training",
    ],
  },
];

interface PurchaseAICreditsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPurchaseComplete?: (packageId: string, credits: number) => void;
}

export function PurchaseAICreditsDialog({
  open,
  onOpenChange,
  onPurchaseComplete,
}: PurchaseAICreditsDialogProps) {
  const [selectedPackage, setSelectedPackage] = useState<string>("professional");
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePurchase = () => {
    setIsProcessing(true);
    
    const pkg = aiCreditPackages.find(p => p.id === selectedPackage);
    
    // Simulate payment processing
    setTimeout(() => {
      setIsProcessing(false);
      toast.success("AI Credits Purchased!", {
        description: `${pkg?.credits.toLocaleString()} credits added to your account`,
      });
      onPurchaseComplete?.(selectedPackage, pkg?.credits || 0);
      onOpenChange(false);
    }, 1500);
  };

  const selectedPkg = aiCreditPackages.find(p => p.id === selectedPackage);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Zap className="w-6 h-6 text-purple-600" />
            <DialogTitle className="text-2xl">Purchase AI Remediation Credits</DialogTitle>
          </div>
          <DialogDescription>
            Choose a credits package to power AI-driven accessibility fixes
          </DialogDescription>
        </DialogHeader>

        {/* Current Balance */}
        <Card className="bg-gradient-to-br from-purple-50 to-blue-50 border-purple-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Current Balance</p>
                <p className="text-3xl font-semibold text-purple-600">2,347 credits</p>
              </div>
              <Sparkles className="w-12 h-12 text-purple-400" />
            </div>
          </CardContent>
        </Card>

        {/* Package Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {aiCreditPackages.map((pkg) => (
            <Card
              key={pkg.id}
              className={`cursor-pointer transition-all relative ${
                selectedPackage === pkg.id
                  ? "border-purple-500 border-2 shadow-lg"
                  : "border-gray-200 hover:border-purple-300"
              } ${pkg.popular ? "ring-2 ring-purple-400" : ""}`}
              onClick={() => setSelectedPackage(pkg.id)}
            >
              {pkg.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-purple-600 text-white border-0 px-3 py-1">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    Most Popular
                  </Badge>
                </div>
              )}

              <CardContent className={`pt-6 ${pkg.popular ? "pt-8" : ""}`}>
                {/* Header */}
                <div className="mb-4">
                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="text-3xl font-bold text-purple-600">
                      {pkg.credits.toLocaleString()}
                    </span>
                    <span className="text-sm text-muted-foreground">credits</span>
                  </div>
                  
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-semibold text-brand-blue dark:text-white">
                      ${pkg.price}
                    </span>
                    <span className="text-sm text-muted-foreground">one-time</span>
                  </div>

                  {pkg.savings && (
                    <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                      Save ${pkg.savings} vs. smaller packages
                    </p>
                  )}
                </div>

                {/* Features */}
                <div className="space-y-2 mb-4">
                  {pkg.features.map((feature, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-muted-foreground">{feature}</span>
                    </div>
                  ))}
                </div>

                {/* Selection Indicator */}
                {selectedPackage === pkg.id && (
                  <div className="mt-4 p-2 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200">
                    <p className="text-sm text-center text-purple-700 dark:text-purple-300 font-medium">
                      ✓ Selected
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Summary & Purchase */}
        <div className="mt-6 pt-6 border-t">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-muted-foreground">You're purchasing:</p>
              <p className="text-lg font-semibold text-brand-blue dark:text-white">
                {selectedPkg?.credits.toLocaleString()} AI Remediation Credits
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Total:</p>
              <p className="text-2xl font-bold text-brand-blue dark:text-white">
                ${selectedPkg?.price}
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
              disabled={isProcessing}
            >
              Cancel
            </Button>
            <Button
              onClick={handlePurchase}
              className="flex-1 bg-purple-600 hover:bg-purple-700 text-white"
              disabled={isProcessing}
            >
              {isProcessing ? (
                <>
                  <span className="animate-spin mr-2">⏳</span>
                  Processing...
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 mr-2" />
                  Purchase Credits
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Info Note */}
        <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200">
          <p className="text-sm text-muted-foreground">
            <strong className="text-brand-blue dark:text-white">How it works:</strong> AI credits are used to generate 
            automated accessibility fixes for your website. Each fix consumes 1-10 credits depending on complexity. 
            Credits never expire and roll over month-to-month.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
```

#### Update BillingPageV2.tsx to integrate AI Credits

**Location: Line 100 - Add state**
```tsx
const [isPurchaseAICreditsDialogOpen, setIsPurchaseAICreditsDialogOpen] = useState(false);
```

**Location: Line 52 - Add import**
```tsx
import { PurchaseAICreditsDialog } from "./PurchaseAICreditsDialog";
```

**Location: Around line 470 - Add to sidebar navigation**
```tsx
<Button
  variant={activeView === "ai-credits" ? "default" : "ghost"}
  onClick={() => setActiveView("ai-credits")}
  className={cn(
    "justify-start",
    activeView === "ai-credits"
      ? "bg-brand-blue text-white"
      : "hover:bg-gray-100"
  )}
>
  <Zap className="w-4 h-4 mr-3" />
  AI Credits
</Button>
```

**Location: After line 890 - Add AI Credits view**
```tsx
{/* AI CREDITS VIEW */}
{activeView === "ai-credits" && (
  <div className="space-y-6">
    {/* Current Balance Card */}
    <Card className="bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-950/20 dark:to-blue-950/20 border-purple-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-brand-blue dark:text-white">
          <Zap className="w-5 h-5 text-purple-600" />
          AI Remediation Credits
        </CardTitle>
        <CardDescription>
          Use credits to generate automated accessibility fixes
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground mb-1">Available Credits</p>
            <p className="text-4xl font-bold text-purple-600">2,347</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground mb-1">Used This Month</p>
            <p className="text-2xl font-semibold text-brand-blue dark:text-white">1,653</p>
          </div>
        </div>
        
        <Progress value={41} className="h-2" />
        <p className="text-xs text-muted-foreground">
          41% of monthly allocation used • Resets on Jan 1, 2026
        </p>
      </CardContent>
    </Card>

    {/* Usage History */}
    <Card className="bg-white border-gray-200">
      <CardHeader>
        <CardTitle>Recent Usage</CardTitle>
        <CardDescription>Last 30 days of AI credit consumption</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {[
            { date: "Dec 15, 2025", project: "CorporateSite", credits: 245, type: "Image Alt Text" },
            { date: "Dec 14, 2025", project: "CustomerPortal", credits: 189, type: "ARIA Labels" },
            { date: "Dec 12, 2025", project: "MarketingLP", credits: 312, type: "Color Contrast" },
            { date: "Dec 10, 2025", project: "CorporateSite", credits: 156, type: "Heading Structure" },
          ].map((item, index) => (
            <div key={index} className="flex items-center justify-between p-3 rounded-lg border bg-gray-50">
              <div className="flex-1">
                <p className="text-sm font-medium text-brand-blue dark:text-white">{item.project}</p>
                <p className="text-xs text-muted-foreground">{item.type} • {item.date}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-purple-600">-{item.credits} credits</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>

    {/* Purchase More Credits */}
    <Card className="bg-white border-gray-200">
      <CardHeader>
        <CardTitle>Purchase Additional Credits</CardTitle>
        <CardDescription>
          One-time credit packages with no expiration
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="p-4 border rounded-lg">
            <p className="text-sm text-muted-foreground mb-1">Quick Add</p>
            <p className="text-2xl font-semibold text-brand-blue dark:text-white mb-2">1,000 credits</p>
            <p className="text-lg text-purple-600 mb-3">$49</p>
            <Button 
              variant="outline" 
              onClick={() => setIsPurchaseAICreditsDialogOpen(true)}
              className="w-full"
            >
              Buy Now
            </Button>
          </div>
          
          <div className="p-4 border rounded-lg bg-purple-50 dark:bg-purple-950/20 border-purple-200">
            <Badge className="bg-purple-600 text-white mb-2">Best Value</Badge>
            <p className="text-sm text-muted-foreground mb-1">Most Popular</p>
            <p className="text-2xl font-semibold text-brand-blue dark:text-white mb-2">5,000 credits</p>
            <p className="text-lg text-purple-600 mb-1">$199</p>
            <p className="text-xs text-green-600 mb-3">Save $46</p>
            <Button 
              onClick={() => setIsPurchaseAICreditsDialogOpen(true)}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white"
            >
              Buy Now
            </Button>
          </div>
        </div>
        
        <Button 
          variant="outline" 
          onClick={() => setIsPurchaseAICreditsDialogOpen(true)}
          className="w-full"
        >
          <Zap className="w-4 h-4 mr-2" />
          View All Credit Packages
        </Button>
      </CardContent>
    </Card>

    {/* Credits Info */}
    <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200">
      <CardContent className="pt-6">
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-brand-blue mt-0.5" />
            <div>
              <p className="font-medium text-brand-blue dark:text-white mb-1">How AI Credits Work</p>
              <p className="text-sm text-muted-foreground">
                Credits are consumed when the AI generates accessibility fixes. Simple fixes (1-5 credits) 
                include alt text and labels. Complex fixes (5-10 credits) include color contrast adjustments 
                and structural changes.
              </p>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <Check className="w-5 h-5 text-green-600 mt-0.5" />
            <div>
              <p className="font-medium text-brand-blue dark:text-white mb-1">Never Expire</p>
              <p className="text-sm text-muted-foreground">
                Purchased credits never expire and automatically roll over month-to-month.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
)}
```

**Location: After line 1269 - Add dialog**
```tsx
<PurchaseAICreditsDialog
  open={isPurchaseAICreditsDialogOpen}
  onOpenChange={setIsPurchaseAICreditsDialogOpen}
  onPurchaseComplete={(packageId, credits) => {
    console.log(`Purchased ${credits} credits`);
    // Update state/backend
  }}
/>
```

---

### **TASK 3: Add Billing History Access Control**
**Priority:** 🔴 CRITICAL  
**Effort:** 30 minutes  
**File:** `/components/BillingPageV2.tsx`

#### Create access control utility (if not exists)

**File:** `/components/utils/billingPermissions.ts`
```tsx
export type UserRole = 
  | "superAdmin"
  | "orgAdmin" 
  | "billingAdmin"
  | "complianceOfficer"
  | "accessibilityManager"
  | "developer"
  | "viewer";

export const canViewBillingHistory = (role: UserRole): boolean => {
  return ["superAdmin", "billingAdmin"].includes(role);
};

export const canConfigureAutoRenewal = (role: UserRole): boolean => {
  return ["superAdmin", "billingAdmin"].includes(role);
};

export const canChangePlan = (role: UserRole): boolean => {
  return ["superAdmin", "orgAdmin", "billingAdmin"].includes(role);
};
```

#### Update BillingPageV2.tsx

**Location: Line 3 - Add import**
```tsx
import { canViewBillingHistory } from "./utils/billingPermissions";
```

**Location: Line 1077 - Wrap billing history with access control**
```tsx
// BEFORE
{activeView === "history" && (
  <div className="space-y-6">
    {/* billing history content */}
  </div>
)}

// AFTER
{activeView === "history" && (
  <>
    {canViewBillingHistory(userRole) ? (
      <div className="space-y-6">
        {/* billing history content */}
      </div>
    ) : (
      <Card className="bg-white border-gray-200 p-12">
        <div className="text-center">
          <Shield className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-brand-blue dark:text-white mb-2">
            Access Restricted
          </h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Only Billing Administrators can view billing history and payment details. 
            Please contact your organization's billing admin for access.
          </p>
        </div>
      </Card>
    )}
  </>
)}
```

---

### **TASK 4: Add Client ID Filtering to Billing History**
**Priority:** 🟡 HIGH  
**Effort:** 30 minutes  
**File:** `/components/BillingPageV2.tsx`

**Location: Lines 1113-1129 - Add Client ID column header**
```tsx
<thead>
  <tr className="border-b">
    <th className="text-left p-3 text-sm text-muted-foreground">Date</th>
    <th className="text-left p-3 text-sm text-muted-foreground">Description</th>
    <th className="text-left p-3 text-sm text-muted-foreground">Client ID</th> {/* ✅ ADD */}
    <th className="text-left p-3 text-sm text-muted-foreground">Amount</th>
    <th className="text-left p-3 text-sm text-muted-foreground">Status</th>
    <th className="text-left p-3 text-sm text-muted-foreground">Invoice</th>
  </tr>
</thead>
```

**Location: Lines 1132-1162 - Add clientId to data**
```tsx
{[
  {
    date: "Dec 15, 2025",
    description: "Advanced Plan - Monthly",
    amount: "$1,499.00",
    status: "Paid",
    clientId: "CLIENT-12345", // ✅ ADD
  },
  {
    date: "Dec 10, 2025",
    description: "500 Scan Credits",
    amount: "$500.00",
    status: "Paid",
    clientId: "CLIENT-12345", // ✅ ADD
  },
  // ... rest of entries
]
.filter(item => item.clientId === userClientId) // ✅ ADD FILTER
.map((item, index) => (
  <tr key={index} className="border-b">
    <td className="p-3 text-sm">{item.date}</td>
    <td className="p-3 text-sm">{item.description}</td>
    <td className="p-3 text-sm">
      <Badge variant="outline" className="text-xs">
        {item.clientId}
      </Badge>
    </td> {/* ✅ ADD */}
    <td className="p-3 text-sm">{item.amount}</td>
    <td className="p-3">
      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
        {item.status}
      </Badge>
    </td>
    <td className="p-3">
      <Button variant="ghost" size="sm" onClick={handleDownloadInvoice}>
        <Download className="w-4 h-4" />
      </Button>
    </td>
  </tr>
))}
```

**Location: After CardHeader - Add client ID display**
```tsx
<CardHeader>
  <div className="flex items-center justify-between">
    <div>
      <CardTitle>Billing History</CardTitle>
      <CardDescription>View past invoices and payments</CardDescription>
    </div>
    <Badge className="bg-brand-teal text-white">
      Client: {userClientId}
    </Badge>
  </div>
  {/* ... rest of header */}
</CardHeader>
```

---

### **TASK 5: Integrate Auto-Renewal into BillingPageV2**
**Priority:** 🟡 HIGH  
**Effort:** 1 hour  
**Files:** `/components/BillingPageV2.tsx`

**Location: Line 25 - Add import**
```tsx
import { AutoRenewalSettings } from "./AutoRenewalSettings";
import { RefreshCw } from "lucide-react";
```

**Location: Around line 470 - Add to sidebar**
```tsx
<Button
  variant={activeView === "autorenewal" ? "default" : "ghost"}
  onClick={() => setActiveView("autorenewal")}
  className={cn(
    "justify-start",
    activeView === "autorenewal"
      ? "bg-brand-blue text-white"
      : "hover:bg-gray-100"
  )}
>
  <RefreshCw className="w-4 h-4 mr-3" />
  Auto-Renewal
</Button>
```

**Location: After line 890 - Add auto-renewal view**
```tsx
{/* AUTO-RENEWAL VIEW */}
{activeView === "autorenewal" && (
  <div className="space-y-6">
    <AutoRenewalSettings clientId={userClientId} />
  </div>
)}
```

---

## 📊 Implementation Summary

| Task | Priority | Effort | Files Modified |
|------|----------|--------|----------------|
| 1. Fix Pricing Calculator | 🔴 Critical | 1 hour | BillingPageV2.tsx |
| 2. Buy AI Credits Feature | 🔴 Critical | 3 hours | PurchaseAICreditsDialog.tsx (new), BillingPageV2.tsx |
| 3. Billing History Access Control | 🔴 Critical | 30 min | BillingPageV2.tsx, billingPermissions.ts |
| 4. Client ID Filtering | 🟡 High | 30 min | BillingPageV2.tsx |
| 5. Auto-Renewal Integration | 🟡 High | 1 hour | BillingPageV2.tsx |

**Total Effort:** ~6 hours

---

## 🎯 Implementation Order

### Phase 1: Critical Fixes (2 hours)
1. ✅ Fix pricing calculator (Enterprise Plus + pricing corrections)
2. ✅ Add billing history access control
3. ✅ Add client ID filtering

### Phase 2: Major Features (4 hours)  
4. ✅ Create and integrate Buy AI Credits feature
5. ✅ Integrate auto-renewal tab

### Phase 3: Testing (1 hour)
6. ✅ Test all pricing displays
7. ✅ Test access control for different roles
8. ✅ Test AI credits purchase flow
9. ✅ Test auto-renewal configuration

---

## ✅ Verification Checklist

After implementation, verify:

- [ ] Pricing calculator shows correct prices (510, 2500, 15000)
- [ ] Enterprise Plus shows "Unlimited" scans and "Custom" pricing
- [ ] Slider goes up to 5000
- [ ] AI Credits can be purchased from dedicated page
- [ ] AI Credits balance displays correctly
- [ ] Billing history only visible to billing admins
- [ ] Billing history filtered by client ID
- [ ] Auto-renewal tab accessible and functional
- [ ] All user roles tested (superAdmin, billingAdmin, developer, viewer)
- [ ] Add-ons tab correctly routes to Connectors page

---

**Ready for Implementation** ✓
