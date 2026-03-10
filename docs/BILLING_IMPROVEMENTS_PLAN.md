# 💳 Billing & Plans Improvements - Implementation Plan

## Overview
This plan addresses 5 major client feedback items related to the Billing & Plans system, focusing on dual accessibility/compliance billing, pricing consistency, Enterprise Plus tier visibility, add-ons structure, and billing history access controls with auto-renewal features.

---

## 📋 Issues to Address

### 14. Accessibility-Only Billing ⚠️ HIGH PRIORITY
**Current Issue:** Only shows accessibility billing  
**Client Request:** Show both accessibility + compliance billing on same page

### 15. Pricing Calculator Issues ⚠️ HIGH PRIORITY
**Current Issue:** Same as #14 - only accessibility focused  
**Additional:** Check pricing consistency across all pages

### 16. Missing Enterprise Plus Pricing ⚠️ MEDIUM PRIORITY
**Current Issue:** Enterprise Plus tier not shown prominently  
**Missing Detail:** Enterprise Plus has unlimited scans

### 17. Add-ons Mismatch ⚠️ MEDIUM PRIORITY
**Current Issue:** Only shows compliance add-ons, not accessibility add-ons  
**Client Request:** Mirror Connectors page structure but without duplication

### 18. Billing History Access Control 🔒 HIGH PRIORITY
**Current Issue:** No access restrictions  
**Requested Restrictions:**
- Only viewable by Billing Administrator
- Only viewable by Client ID
**New Feature Request:**
- Auto-renewal capability
- Automated expiration reports with Client ID, Plan start/end dates, Auto-renewal date
- Send to Account Executive/Manager before expiration

---

## 🎯 Implementation Strategy

### Phase 1: Unified Billing System (Issues #14, #15)
**Goal:** Create a dual accessibility + compliance billing system

#### 1.1 Update BillingPage.tsx Structure
**Current File:** `/components/BillingPage.tsx`

**Changes Required:**
- Add new state for product type selection: `accessibility` | `compliance` | `both`
- Update "My Plan" tab to show:
  - **Accessibility Plan** section (current scans-based plan)
  - **Compliance Plan** section (new - compliance modules)
  - **Combined Total** section
- Update pricing breakdown to show both products separately
- Add toggle/selector to view pricing by product type

**New Components to Show:**
```
┌─────────────────────────────────────────┐
│ My Plan Tab                             │
├─────────────────────────────────────────┤
│ ┌─────────────────────────────────┐    │
│ │ Accessibility Plan              │    │
│ │ Advanced - $15,000/year         │    │
│ │ 1,500 scans/month              │    │
│ └─────────────────────────────────┘    │
│                                         │
│ ┌─────────────────────────────────┐    │
│ │ Compliance Modules              │    │
│ │ • Healthcare/HIPAA - $8,000/yr  │    │
│ │ • Financial/SOX - $8,000/yr     │    │
│ │ • Workforce/DCAA - $8,000/yr    │    │
│ └─────────────────────────────────┘    │
│                                         │
│ ┌─────────────────────────────────┐    │
│ │ Connector Add-ons (5)           │    │
│ │ $145/year                       │    │
│ └─────────────────────────────────┘    │
│                                         │
│ ┌─────────────────────────────────┐    │
│ │ Total Annual Cost               │    │
│ │ $39,145/year                    │    │
│ └─────────────────────────────────┘    │
└─────────────────────────────────────────┘
```

#### 1.2 Update BillingPricingPlans.tsx
**Current File:** `/components/BillingPricingPlans.tsx`

**Changes Required:**
- Add product type selector at top: "Accessibility Plans" | "Compliance Modules" | "Bundles"
- Create three separate plan displays:
  1. **Accessibility Plans** (current structure)
  2. **Compliance Modules** (Healthcare, Financial, Workforce)
  3. **Bundle Deals** (Accessibility + Compliance discounts)

**New Pricing Structure:**
```typescript
interface ComplianceModule {
  id: string;
  name: string;
  description: string;
  monthlyPrice: number;
  annualPrice: number;
  features: string[];
  frameworks: string[];
}

const complianceModules: ComplianceModule[] = [
  {
    id: "healthcare",
    name: "Healthcare/HIPAA",
    description: "Complete HIPAA compliance monitoring",
    monthlyPrice: 799,
    annualPrice: 8000,
    features: [
      "HIPAA Security Rule monitoring",
      "PHI access tracking",
      "Evidence library",
      "AI Rule Interpreter",
      "Policy Advisor",
      "Healthcare connectors"
    ],
    frameworks: ["HIPAA", "HITECH"]
  },
  {
    id: "financial",
    name: "Financial/SOX_ITGC",
    description: "SOX IT General Controls compliance",
    monthlyPrice: 799,
    annualPrice: 8000,
    features: [
      "SOX ITGC monitoring",
      "Control testing",
      "Evidence library",
      "AI Rule Interpreter",
      "Policy Advisor",
      "Financial connectors"
    ],
    frameworks: ["SOX", "ITGC", "SOC2"]
  },
  {
    id: "workforce",
    name: "Workforce/DCAA",
    description: "DCAA compliance for government contractors",
    monthlyPrice: 799,
    annualPrice: 8000,
    features: [
      "DCAA compliance monitoring",
      "Timekeeping validation",
      "Evidence library",
      "AI Rule Interpreter",
      "Policy Advisor",
      "DCAA connectors"
    ],
    frameworks: ["DCAA", "FAR", "DFARS"]
  }
];

interface BundlePackage {
  id: string;
  name: string;
  description: string;
  annualPrice: number;
  includes: {
    accessibility: string;
    compliance: string[];
  };
  discount: number;
  savingsAmount: number;
}
```

#### 1.3 Update PricingCalculator.tsx
**Current File:** `/components/PricingCalculator.tsx`

**Changes Required:**
- Add product type selector: "Accessibility" | "Compliance" | "Combined"
- For **Accessibility**:
  - Keep current scan-based calculator
  - Show recommended accessibility tier
- For **Compliance**:
  - Add module selector checkboxes (Healthcare, Financial, Workforce)
  - Show per-module pricing
  - Calculate total based on selected modules
- For **Combined**:
  - Show both accessibility scan selector AND compliance module checkboxes
  - Display bundle discount opportunities
  - Show combined total with savings

**New Calculator Layout:**
```
┌──────────────────────────────────────────────┐
│ Product Type: [Accessibility] [Compliance]   │
│                                              │
│ === ACCESSIBILITY ===                        │
│ Monthly Scans: [slider] 1,500               │
│ Recommended: Advanced - $15,000/year         │
│                                              │
│ === COMPLIANCE MODULES ===                   │
│ ☑ Healthcare/HIPAA - $8,000/year            │
│ ☑ Financial/SOX - $8,000/year               │
│ ☐ Workforce/DCAA - $8,000/year              │
│                                              │
│ === CONNECTORS ===                           │
│ Active: 5 connectors - $145/year            │
│                                              │
│ ─────────────────────────────────────────   │
│ Subtotal: $31,145/year                      │
│ Bundle Discount (15%): -$4,672              │
│ ─────────────────────────────────────────   │
│ Total: $26,473/year                         │
│ Average: $2,206/month                       │
└──────────────────────────────────────────────┘
```

---

### Phase 2: Enterprise Plus Visibility (Issue #16)
**Goal:** Ensure Enterprise Plus tier is prominently displayed with unlimited scans feature

#### 2.1 Update BillingPricingPlans.tsx
**Changes:**
- Verify Enterprise Plus is in pricingTiers array ✅ (already exists)
- Update display to show "Unlimited scans" feature prominently
- Add visual distinction (e.g., "Most Powerful" badge)
- Ensure it appears in all pricing views

#### 2.2 Update PricingCalculator.tsx
**Changes:**
- Add Enterprise Plus to calculator
- Show it automatically when scan slider reaches maximum (2000+)
- Display "Consider Enterprise Plus for unlimited scans" message
- Add direct "Contact Sales" CTA

#### 2.3 Update PricingPage.tsx
**Changes:**
- Ensure Enterprise Plus card is equal height and prominence
- Add "Unlimited" badge on scan limits
- Highlight unlimited AI credits
- Make "Contact Sales" button prominent

---

### Phase 3: Add-ons Structure (Issue #17)
**Goal:** Mirror Connectors page structure, show both accessibility and compliance add-ons

#### 3.1 Create New Add-ons Tab Structure
**Current:** Only shows compliance connector add-ons  
**New:** Show both accessibility features AND compliance connectors

**New Structure:**
```
┌─────────────────────────────────────────────────┐
│ Add-ons Tab                                     │
├─────────────────────────────────────────────────┤
│ [Accessibility Features] [Compliance Connectors] │
├─────────────────────────────────────────────────┤
│                                                 │
│ === ACCESSIBILITY FEATURES ===                  │
│                                                 │
│ ┌──────────────┐ ┌──────────────┐             │
│ │ Scan Credits │ │ API Access   │             │
│ │ Add 500      │ │ 10K calls/mo │             │
│ │ $500/package │ │ $199/month   │             │
│ │ [Purchase]   │ │ [Activate]   │             │
│ └──────────────┘ └──────────────┘             │
│                                                 │
│ ┌──────────────┐ ┌──────────────┐             │
│ │ AI Credits   │ │ Priority     │             │
│ │ 10K credits  │ │ Support      │             │
│ │ $249/package │ │ $499/month   │             │
│ │ [Purchase]   │ │ [Activate]   │             │
│ └──────────────┘ └──────────────┘             │
│                                                 │
│ === COMPLIANCE CONNECTORS ===                   │
│                                                 │
│ [Filtered View matching ConnectorsPageEnhanced] │
│ - Healthcare Connectors (5 active)              │
│ - Financial Connectors (3 active)               │
│ - Infrastructure Connectors (2 active)          │
│                                                 │
│ [+ Add More Connectors] button                  │
│                                                 │
└─────────────────────────────────────────────────┘
```

#### 3.2 Define Accessibility Add-ons
**New Types:**
```typescript
interface AccessibilityAddon {
  id: string;
  name: string;
  description: string;
  category: "credits" | "features" | "support";
  type: "one-time" | "recurring";
  price: number;
  period?: "month" | "year";
  benefits: string[];
  icon: LucideIcon;
}

const accessibilityAddons: AccessibilityAddon[] = [
  {
    id: "scan-credits-500",
    name: "Scan Credits Package",
    description: "Add 500 one-time scan credits",
    category: "credits",
    type: "one-time",
    price: 500,
    benefits: ["500 additional scans", "Never expire", "Use anytime"],
    icon: Zap
  },
  {
    id: "scan-credits-1000",
    name: "Scan Credits Package",
    description: "Add 1,000 one-time scan credits",
    category: "credits",
    type: "one-time",
    price: 900,
    benefits: ["1,000 additional scans", "Never expire", "10% discount"],
    icon: Zap
  },
  {
    id: "ai-credits-10k",
    name: "AI Remediation Credits",
    description: "Add 10,000 AI credits",
    category: "credits",
    type: "one-time",
    price: 249,
    benefits: ["10,000 AI credits", "Auto-fix suggestions", "Code generation"],
    icon: SparkleIcon
  },
  {
    id: "api-access-enhanced",
    name: "Enhanced API Access",
    description: "10,000 API calls per month",
    category: "features",
    type: "recurring",
    price: 199,
    period: "month",
    benefits: ["10,000 calls/month", "Webhook support", "Priority rate limits"],
    icon: Plug
  },
  {
    id: "priority-support",
    name: "Priority Support",
    description: "24/7 priority support with 1-hour SLA",
    category: "support",
    type: "recurring",
    price: 499,
    period: "month",
    benefits: ["24/7 availability", "1-hour response SLA", "Dedicated support"],
    icon: Headphones
  },
  {
    id: "custom-training",
    name: "Custom Team Training",
    description: "Custom accessibility training for your team",
    category: "support",
    type: "one-time",
    price: 2499,
    benefits: ["4-hour training session", "Custom materials", "Recording provided"],
    icon: GraduationCap
  }
];
```

#### 3.3 Mirror ConnectorsPageEnhanced Structure
**Reference:** `/components/ConnectorsPageEnhanced.tsx`

**Features to Mirror:**
- Category filtering (Healthcare, Financial, Infrastructure, etc.)
- Active/Available status badges
- Search functionality
- Grid card layout
- Subscription management per connector
- "Configure" and "Cancel" actions
- Pricing display per connector

**Integration Points:**
- Link "Add More Connectors" button to `/connectors` page
- Show active connector count and total cost
- Allow cancellation from billing page
- Sync state between BillingPage and ConnectorsPageEnhanced

---

### Phase 4: Billing History Access Control (Issue #18)
**Goal:** Implement role-based access control and auto-renewal features

#### 4.1 Update RoleAccessMatrix
**File:** `/components/RoleAccessPage.tsx` (update permission matrix)

**New Permission:**
```typescript
{
  feature: "Billing History",
  category: "Financial",
  orgAdmin: false,
  projectOwner: false,
  projectEditor: false,
  projectViewer: false,
  teamMember: false,
  billingAdmin: true, // ✅ Only Billing Admin
  compliance: false
}
```

#### 4.2 Add Client ID Field to Billing History
**Update:** `/components/BillingPage.tsx` - History Tab

**Changes:**
- Add "Client ID" column to billing history table
- Filter billing history by current user's Client ID
- Add role check to hide history tab for non-Billing Admins

**New Table Structure:**
```typescript
interface BillingHistoryItem {
  invoiceId: string;
  clientId: string; // NEW
  description: string;
  date: string;
  amount: number;
  status: "paid" | "pending" | "failed" | "refunded";
  planName: string;
  productType: "accessibility" | "compliance" | "connector" | "credits";
  downloadUrl: string;
  autoRenewal: boolean; // NEW
  renewalDate?: string; // NEW
  expirationDate: string; // NEW
}
```

**Access Control Logic:**
```typescript
// In BillingPage component
const currentUserClientId = "CLIENT-12345"; // From auth context
const currentUserRole = "billingAdmin"; // From auth context

// Filter history by Client ID
const filteredHistory = billingHistory.filter(
  item => item.clientId === currentUserClientId
);

// Hide history tab if not Billing Admin
const showHistoryTab = currentUserRole === "billingAdmin";
```

#### 4.3 Auto-Renewal Feature
**New Component:** `/components/AutoRenewalSettings.tsx`

**Features:**
- Toggle auto-renewal on/off per subscription
- View upcoming renewal dates
- Set renewal preferences (same plan, upgrade, downgrade)
- Configure payment method for auto-renewal
- Email notifications before renewal

**UI Design:**
```
┌───────────────────────────────────────────────┐
│ Auto-Renewal Settings                         │
├───────────────────────────────────────────────┤
│                                               │
│ Advanced Plan (Accessibility)                 │
│ Next Renewal: Dec 31, 2025                   │
│ Amount: $15,000                               │
│ [Toggle: ON]  Auto-renew this subscription   │
│                                               │
│ Healthcare Module (Compliance)                │
│ Next Renewal: Jan 15, 2026                   │
│ Amount: $8,000                                │
│ [Toggle: ON]  Auto-renew this subscription   │
│                                               │
│ ─────────────────────────────────────────────│
│ Email notifications:                          │
│ ☑ 30 days before renewal                     │
│ ☑ 7 days before renewal                      │
│ ☑ 1 day before renewal                       │
│                                               │
│ Send renewal reports to:                      │
│ ☑ Billing Administrator                      │
│ ☑ Account Executive                          │
│ ☑ Account Manager                            │
│                                               │
│ [Save Settings]                               │
└───────────────────────────────────────────────┘
```

#### 4.4 Automated Expiration Reports
**New Component:** `/components/ExpirationReportsDialog.tsx`

**Report Structure:**
```typescript
interface ExpirationReport {
  reportId: string;
  generatedDate: string;
  clientId: string;
  subscriptions: {
    planName: string;
    productType: string;
    startDate: string;
    endDate: string;
    autoRenewalEnabled: boolean;
    autoRenewalDate?: string;
    status: "active" | "expiring-soon" | "expired";
    daysUntilExpiration: number;
  }[];
  totalAnnualValue: number;
  recipients: {
    role: "billingAdmin" | "accountExecutive" | "accountManager";
    email: string;
    name: string;
  }[];
}
```

**Report Features:**
- Auto-generate 30 days before expiration
- Send to Billing Admin, Account Executive, Account Manager
- Include Client ID, Plan details, Renewal status
- Provide renewal action buttons in email
- Track report delivery and open rates

**Email Template Content:**
```
Subject: Subscription Expiring Soon - [Client Name] - [Client ID]

Dear [Recipient Name],

This is an automated reminder that the following subscription(s) are 
expiring soon for [Client Name] (Client ID: CLIENT-12345):

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ADVANCED PLAN (Accessibility)
• Start Date: Jan 1, 2025
• End Date: Dec 31, 2025
• Days Remaining: 30 days
• Annual Value: $15,000
• Auto-Renewal: ENABLED ✓
• Renewal Date: Dec 31, 2025

HEALTHCARE MODULE (Compliance)
• Start Date: Jan 15, 2025
• End Date: Jan 15, 2026
• Days Remaining: 45 days
• Annual Value: $8,000
• Auto-Renewal: DISABLED ✗
• Action Required: Enable auto-renewal or manual renewal

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

TOTAL ANNUAL VALUE: $23,000

[Manage Subscriptions] [Enable Auto-Renewal] [Contact Support]

This report is sent to: Billing Administrator, Account Executive, 
Account Manager
```

---

## 📁 File Structure Changes

### New Files to Create
1. `/components/ComplianceBillingPlans.tsx` - Compliance module pricing cards
2. `/components/BundlePricingPlans.tsx` - Combined accessibility + compliance bundles
3. `/components/AccessibilityAddons.tsx` - Accessibility-specific add-ons grid
4. `/components/ComplianceAddons.tsx` - Compliance connector add-ons (mirrors ConnectorsPageEnhanced)
5. `/components/AutoRenewalSettings.tsx` - Auto-renewal configuration UI
6. `/components/ExpirationReportsDialog.tsx` - View expiration reports
7. `/components/BillingAccessControl.tsx` - Role-based access wrapper for billing features
8. `/utils/billingPermissions.ts` - Billing permission helper functions
9. `/types/billing.ts` - TypeScript interfaces for billing entities

### Files to Update
1. `/components/BillingPage.tsx` - Main billing page restructure
2. `/components/BillingPricingPlans.tsx` - Add compliance modules and bundles
3. `/components/PricingCalculator.tsx` - Dual product calculator
4. `/components/PricingPage.tsx` - Ensure Enterprise Plus visibility
5. `/components/RoleAccessPage.tsx` - Update permission matrix
6. `/components/BillingDashboard.tsx` - Add auto-renewal widgets

---

## 🎨 UI/UX Design Patterns

### Color Coding
- **Accessibility Products:** Primary Blue (`#1E3A8A`)
- **Compliance Modules:** Brand Teal (`#0D9488`)
- **Bundles:** Purple gradient (`#7C3AED` to `#0D9488`)
- **Add-ons:** Orange accent (`#FF6B35`) for CTAs only

### Card Design Standards
- White background with grey borders (existing standard)
- Consistent padding: `p-6` for cards
- Border radius: `rounded-lg`
- Hover effects: `hover:shadow-md transition-all`

### Tab Structure
- Use existing TabsList component (38px height)
- Icons + Labels for all tabs
- Badge counts where applicable

---

## 🔄 Data Flow & State Management

### New State Variables
```typescript
// BillingPage.tsx
const [productType, setProductType] = useState<"accessibility" | "compliance" | "both">("both");
const [accessibilityPlan, setAccessibilityPlan] = useState<Plan | null>(null);
const [complianceModules, setComplianceModules] = useState<ComplianceModule[]>([]);
const [accessibilityAddons, setAccessibilityAddons] = useState<Addon[]>([]);
const [complianceAddons, setComplianceAddons] = useState<Connector[]>([]);
const [autoRenewalSettings, setAutoRenewalSettings] = useState<AutoRenewalConfig>({});
const [billingHistory, setBillingHistory] = useState<BillingHistoryItem[]>([]);
const [clientId, setClientId] = useState<string>("");
```

### API Integration Points (Mock for now)
```typescript
// Future API endpoints
- GET /api/billing/plans?type=accessibility|compliance
- GET /api/billing/history?clientId=CLIENT-12345
- POST /api/billing/auto-renewal/toggle
- GET /api/billing/expiration-reports
- POST /api/billing/purchase-addon
- POST /api/billing/cancel-subscription
```

---

## ✅ Testing Checklist

### Phase 1 Testing
- [ ] Accessibility plan displays correctly with scan usage
- [ ] Compliance modules display with proper pricing
- [ ] Combined total calculates correctly (accessibility + compliance + connectors)
- [ ] Product type selector switches between views
- [ ] Calculator shows recommendations for both product types
- [ ] Bundle discounts calculate correctly
- [ ] All pricing is consistent across Billing, Pricing, and Calculator pages

### Phase 2 Testing
- [ ] Enterprise Plus appears in all pricing views
- [ ] "Unlimited scans" feature is prominent
- [ ] Calculator recommends Enterprise Plus for high scan volumes
- [ ] Contact Sales CTA works for Enterprise Plus

### Phase 3 Testing
- [ ] Accessibility add-ons display in separate section
- [ ] Compliance connectors display with correct active count
- [ ] "Add More Connectors" links to /connectors page
- [ ] Purchase dialogs work for one-time add-ons
- [ ] Subscription management works for recurring add-ons
- [ ] Add-on cancellation updates total cost

### Phase 4 Testing
- [ ] Non-Billing Admin users cannot access History tab
- [ ] Billing history filters by Client ID correctly
- [ ] Auto-renewal toggle saves settings
- [ ] Email notifications send before renewal dates
- [ ] Expiration reports generate correctly
- [ ] Reports include all required fields (Client ID, dates, renewal status)
- [ ] Reports send to correct recipients (Billing Admin, AE, AM)

---

## 📊 Success Metrics

### User Experience
- Billing Admin can see complete billing picture (accessibility + compliance)
- Easy to compare pricing across product types
- Clear understanding of total costs including all add-ons
- Auto-renewal reduces manual renewal work

### Business Metrics
- Increased bundle package purchases (15% discount incentive)
- Higher add-on attachment rate (separate accessibility features visible)
- Reduced churn through auto-renewal feature
- Better renewal conversion with expiration reports

---

## 🚀 Deployment Plan

### Phase 1: Core Billing Restructure (Est. 8-10 hours)
1. Update TypeScript interfaces
2. Create new components for compliance billing
3. Restructure BillingPage.tsx with dual product display
4. Update PricingCalculator.tsx
5. Test all pricing calculations

### Phase 2: Enterprise Plus Visibility (Est. 2-3 hours)
1. Update all pricing displays
2. Add calculator recommendations
3. Verify consistency across pages

### Phase 3: Add-ons Structure (Est. 5-6 hours)
1. Create accessibility add-ons component
2. Integrate connectors mirror view
3. Implement purchase flows
4. Test subscription management

### Phase 4: Access Control & Auto-Renewal (Est. 6-8 hours)
1. Implement role-based access control
2. Add Client ID filtering
3. Create auto-renewal settings UI
4. Build expiration report system
5. Set up email notification templates

**Total Estimated Time:** 21-27 hours

---

## 🔒 Security Considerations

- Client ID must be validated server-side
- Billing history access restricted by role AND Client ID
- Auto-renewal payment methods encrypted
- Expiration reports sent via secure email
- All subscription changes logged for audit trail
- PCI compliance for payment method storage

---

## 📝 Documentation Updates Needed

1. Update user guide with new billing structure
2. Document dual product billing model
3. Create auto-renewal setup guide
4. Document expiration report format
5. Update role permissions documentation
6. Create troubleshooting guide for billing issues

---

## 🤝 Stakeholder Communication

**Before Implementation:**
- Review this plan with client for approval
- Confirm pricing structure for compliance modules
- Validate bundle discount percentages
- Clarify expiration report recipient list

**During Implementation:**
- Daily progress updates
- Share screenshots of new UI components
- Request feedback on intermediate builds

**After Implementation:**
- Demo all new features
- Provide training on auto-renewal management
- Share updated documentation

---

## ❓ Open Questions for Client

1. **Compliance Module Pricing:** Confirm pricing for Healthcare ($8,000), Financial ($8,000), Workforce ($8,000) annual
2. **Bundle Discounts:** What discount percentage for accessibility + compliance bundles? (Suggested: 15%)
3. **Expiration Report Timing:** Send at 30, 7, and 1 day before expiration? Or different schedule?
4. **Account Executive Assignment:** How to determine which AE/AM to send reports to? (Client ID mapping?)
5. **Auto-Renewal Defaults:** Should auto-renewal be ON or OFF by default for new subscriptions?
6. **Grace Period:** How many days grace period after expiration before access is revoked?

---

**This plan is ready for client approval. Upon approval, implementation will begin following the phased approach outlined above.**
