# Landing Page Implementation Plan
## Ablefield Compliance Intelligence - Pre-Login Landing Page

---

## 📋 Overview

Creating a high-converting, fully responsive landing page for Ablefield Compliance Intelligence that serves as the pre-login experience with direct purchase capability and comprehensive product showcase.

---

## 🎯 Key Requirements

### Core Functionality
- **Pre-login page** - First page users see before authentication
- **Fully responsive** - Desktop, tablet, and mobile optimized
- **Purchase capability** - Direct client purchase flow from landing page
- **Navigation integration** - Logo on login page redirects to landing page

### Brand & Design
- **Colors**: Dark blue/teal/cyan primary + #FF6B35 (orange) for CTAs
- **Consistent design system** - Following existing Ablefield design patterns
- **High contrast** - Action elements use orange (#FF6B35) for conversion optimization

---

## 📐 Page Structure & Components

### 1. **Hero Section** (Above the fold)
```
┌─────────────────────────────────────────────────┐
│ [Logo]                    [Login] [Get Started] │
├─────────────────────────────────────────────────┤
│                                                 │
│   Ablefield Compliance Intelligence             │
│   Continuous, AI-driven validation for          │
│   HIPAA, SOX/ITGC and DCAA                     │
│                                                 │
│   Automate evidence collection, validate        │
│   controls with explainable GenAI, and deliver  │
│   audit-ready reports—so your CIO gets          │
│   continuous visibility, not surprise audits.   │
│                                                 │
│   [🔍 See My Compliance Posture] (Primary)     │
│   [📄 Request Audit Pack] (Secondary)          │
│   [📅 Schedule a Demo] [💰 View Pricing]       │
│                                                 │
│   ┌─────────────────────────────────┐          │
│   │ Environment Selector:            │          │
│   │ ○ Use Ablefield's Environment    │          │
│   │ ○ Bring Your Own Data            │          │
│   └─────────────────────────────────┘          │
│                                                 │
└─────────────────────────────────────────────────┘
```

**Components to build:**
- `LandingPageHero.tsx` - Main hero section with headline, sub-headline, CTAs
- Environment toggle widget (impacts onboarding flow messaging)

---

### 2. **CIO Overview Card** (Snapshot Section)
```
┌─────────────────────────────────────────────────┐
│  Compliance Score Dashboard                     │
│  ┌───────────────────────────────────────┐     │
│  │  Overall Score: 87/100  [Trend ↗️]    │     │
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   │     │
│  │                                        │     │
│  │  HIPAA: 92  SOX: 85  DCAA: 84         │     │
│  │                                        │     │
│  │  Top 3 Risks:                          │     │
│  │  🔴 SAP SOD conflict detected          │     │
│  │  🟡 AWS CloudTrail gaps                │     │
│  │  🟡 Okta MFA compliance at 87%         │     │
│  └───────────────────────────────────────┘     │
└─────────────────────────────────────────────────┘
```

**Components to build:**
- `CIOSnapshotCard.tsx` - Aggregate score display with sparkline trend
- Mock data showing realistic compliance scores
- Interactive drill-down preview (links to demo compliance overview)

---

### 3. **Continuous Validation Section**
```
┌─────────────────────────────────────────────────┐
│  Continuous, Automated Compliance Validation     │
│                                                  │
│  • Automated evidence ingestion from 15+ sources │
│  • GenAI validation with explainable results     │
│  • Real-time confidence scoring                  │
│  • Zero manual evidence collection               │
│                                                  │
│  [Confidence Meter Visualization: 94%]           │
└─────────────────────────────────────────────────┘
```

**Components to build:**
- `ContinuousValidationSection.tsx`
- Confidence meter visual with animation
- Bullet points with icons

---

### 4. **Controls & Evidence Viewer**
```
┌─────────────────────────────────────────────────┐
│  Control Status Example                          │
│  ┌──────────────────────────────────────┐       │
│  │ AC-2: Account Management                     │
│  │ Status: ✅ PASS                              │
│  │ Evidence: 12 artifacts collected             │
│  │ Last validated: 2 hours ago                  │
│  └──────────────────────────────────────┘       │
│  ┌──────────────────────────────────────┐       │
│  │ AC-6: Least Privilege                        │
│  │ Status: ⚠️ PARTIAL                          │
│  │ Evidence: 8/10 artifacts                     │
│  │ Action required: Review AWS IAM roles        │
│  └──────────────────────────────────────┘       │
│  ┌──────────────────────────────────────┐       │
│  │ AU-2: Audit Events                           │
│  │ Status: ❌ FAIL                              │
│  │ Evidence: Missing CloudTrail config          │
│  │ [Fix Now]                                    │
│  └──────────────────────────────────────┘       │
│                                                  │
│  [View Full Evidence Viewer →]                  │
└─────────────────────────────────────────────────┘
```

**Components to build:**
- `ControlsEvidenceSection.tsx`
- Sample control cards with PASS/PARTIAL/FAIL states
- Link to Evidence Viewer skeleton

---

### 5. **Drift & Alerts Timeline**
```
┌─────────────────────────────────────────────────┐
│  Recent Compliance Drifts                        │
│  ┌──────────────────────────────────────┐       │
│  │ 🔴 2 hours ago                               │
│  │ SAP role change triggered SOD alert          │
│  │ User "jsmith" granted conflicting roles      │
│  │ [Review] [Approve] [Escalate]                │
│  └──────────────────────────────────────┘       │
│  ┌──────────────────────────────────────┐       │
│  │ 🟡 5 hours ago                               │
│  │ AWS Security Group modified                  │
│  │ Port 22 opened on production instance        │
│  │ [Review] [Approve] [Escalate]                │
│  └──────────────────────────────────────┘       │
└─────────────────────────────────────────────────┘
```

**Components to build:**
- `DriftAlertsSection.tsx`
- Alert timeline with quick-action buttons
- Mock drift examples

---

### 6. **Audit Pack & Reports Generator**
```
┌─────────────────────────────────────────────────┐
│  Audit-Ready Reports in One Click               │
│                                                  │
│  Schedule automated exports:                     │
│  ☑️ Weekly compliance summary                   │
│  ☑️ Monthly SOX/ITGC report                     │
│  ☑️ Quarterly audit pack                        │
│                                                  │
│  [Generate Audit Pack Now]                      │
│  [Schedule Exports]                              │
└─────────────────────────────────────────────────┘
```

**Components to build:**
- `AuditPackSection.tsx`
- Modal: `GenerateAuditPackDialog.tsx`
- Report scheduling interface

---

### 7. **Integrations / Connectors Showcase**
```
┌─────────────────────────────────────────────────┐
│  Supported Integrations & Data Sources          │
│                                                  │
│  [AWS]  [Okta]  [SAP]  [Deltek]  [Salesforce]  │
│  [Azure] [Jira] [UiPath] [Teams] [QuickBooks]  │
│  [PeopleSoft] [Power BI] [OpenAI]              │
│                                                  │
│  + 15 more integrations                         │
│  [View All Connectors →]                        │
└─────────────────────────────────────────────────┘
```

**Components to build:**
- `IntegrationShowcase.tsx`
- Logo grid with existing connector logos
- Link to full connectors page

---

### 8. **How It Works (3-Step Process)**
```
┌─────────────────────────────────────────────────┐
│  How Ablefield Works                             │
│                                                  │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐  │
│  │ 1. INGEST│ →  │2.VALIDATE│ →  │  3. ACT  │  │
│  │          │    │          │    │          │  │
│  │ Connect  │    │ AI-driven│    │  Policy  │  │
│  │ your     │    │ control  │    │  Advisor │  │
│  │ systems  │    │ validation│   │  fixes   │  │
│  └──────────┘    └──────────┘    └──────────┘  │
│                                                  │
│  Automated evidence from 15+ sources             │
│  → GenAI validates against HIPAA/SOX/DCAA       │
│  → Get actionable recommendations                │
└─────────────────────────────────────────────────┘
```

**Components to build:**
- `HowItWorksSection.tsx`
- 3-step visual flow with icons
- Expandable details for each step

---

### 9. **Security & Compliance Posture**
```
┌─────────────────────────────────────────────────┐
│  Enterprise-Grade Security                      │
│                                                  │
│  ✓ FedRAMP Li-SaaS development practices        │
│  ✓ SOC 2 Type II certified                      │
│  ✓ HIPAA compliant infrastructure               │
│  ✓ End-to-end encryption (AES-256)              │
│  ✓ Role-based access control (RBAC)             │
│                                                  │
│  [View Security Documentation →]                │
└─────────────────────────────────────────────────┘
```

**Components to build:**
- `SecurityPostureSection.tsx`
- Security badges/certifications
- Link to security documentation

---

### 10. **Pricing Teaser**
```
┌─────────────────────────────────────────────────┐
│  Choose Your Plan                                │
│                                                  │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐  │
│  │Starter │ │Expansion│ │Advanced│ │Enterprise│ │
│  │        │ │        │ │        │ │         │  │
│  │ $XXX/mo│ │ $XXX/mo│ │ $XXX/mo│ │ Custom  │  │
│  │        │ │        │ │        │ │         │  │
│  │[Select]│ │[Select]│ │[Select]│ │[Contact]│  │
│  └────────┘ └────────┘ └────────┘ └────────┘  │
│                                                  │
│  [View Full Pricing Details →]                  │
└─────────────────────────────────────────────────┘
```

**Components to build:**
- `PricingTeaserSection.tsx`
- Plan cards with basic info
- Link to full pricing page (already exists)
- Purchase flow integration

---

### 11. **Footer with CTAs**
```
┌─────────────────────────────────────────────────┐
│  Ready to Transform Your Compliance?             │
│                                                  │
│  [Get Started Free] [Schedule Demo]              │
│                                                  │
│  ────────────────────────────────────────────    │
│                                                  │
│  Product        Company        Resources         │
│  Features       About          Docs              │
│  Pricing        Careers        Blog              │
│  Integrations   Contact        Support           │
│                                                  │
│  © 2025 Ablefield. All rights reserved.         │
└─────────────────────────────────────────────────┘
```

**Components to build:**
- `LandingPageFooter.tsx`
- Final CTA section
- Footer navigation

---

## 🎨 Component Architecture

### New Components to Create

1. **Main Landing Page**
   - `/components/LandingPage.tsx` - Main container component

2. **Hero & Navigation**
   - `/components/landing/LandingPageHero.tsx`
   - `/components/landing/LandingPageNav.tsx`
   - `/components/landing/EnvironmentSelector.tsx`

3. **Feature Sections**
   - `/components/landing/CIOSnapshotCard.tsx`
   - `/components/landing/ContinuousValidationSection.tsx`
   - `/components/landing/ControlsEvidenceSection.tsx`
   - `/components/landing/DriftAlertsSection.tsx`
   - `/components/landing/AuditPackSection.tsx`
   - `/components/landing/IntegrationShowcase.tsx`
   - `/components/landing/HowItWorksSection.tsx`
   - `/components/landing/SecurityPostureSection.tsx`
   - `/components/landing/PricingTeaserSection.tsx`
   - `/components/landing/LandingPageFooter.tsx`

4. **Modals & Interactions**
   - `/components/landing/GenerateAuditPackDialog.tsx`
   - `/components/landing/EvidenceViewerSkeleton.tsx`
   - `/components/landing/ComplianceOverviewPreview.tsx`

---

## 🔄 Navigation & Routing

### Route Updates Needed

```typescript
// App.tsx additions
<Route path="/" element={<LandingPage />} />
<Route path="/login" element={<LoginPage />} />
<Route path="/get-started" element={<Navigate to="/login" />} />
```

### Login Page Updates
- Update logo click handler to navigate to `/` (landing page)
- Add "Back to Home" link
- Ensure login redirects to appropriate dashboard after auth

---

## 💾 Mock Data Structure

### Compliance Scores Mock Data
```typescript
const mockComplianceData = {
  overallScore: 87,
  trend: "up", // up, down, stable
  frameworks: {
    hipaa: 92,
    sox: 85,
    dcaa: 84,
  },
  topRisks: [
    {
      severity: "high",
      title: "SAP SOD conflict detected",
      description: "User 'jsmith' granted conflicting roles",
      framework: "SOX",
    },
    {
      severity: "medium",
      title: "AWS CloudTrail gaps",
      description: "3 regions without CloudTrail enabled",
      framework: "HIPAA",
    },
    {
      severity: "medium",
      title: "Okta MFA compliance at 87%",
      description: "23 users without MFA enabled",
      framework: "DCAA",
    },
  ],
};
```

### Control Status Mock Data
```typescript
const mockControls = [
  {
    id: "AC-2",
    name: "Account Management",
    status: "pass",
    evidenceCount: 12,
    lastValidated: "2 hours ago",
  },
  {
    id: "AC-6",
    name: "Least Privilege",
    status: "partial",
    evidenceCount: 8,
    totalRequired: 10,
    action: "Review AWS IAM roles",
  },
  {
    id: "AU-2",
    name: "Audit Events",
    status: "fail",
    issue: "Missing CloudTrail configuration",
  },
];
```

### Drift Alerts Mock Data
```typescript
const mockDrifts = [
  {
    severity: "high",
    timestamp: "2 hours ago",
    title: "SAP role change triggered SOD alert",
    description: "User 'jsmith' granted conflicting roles",
    actions: ["Review", "Approve", "Escalate"],
  },
  {
    severity: "medium",
    timestamp: "5 hours ago",
    title: "AWS Security Group modified",
    description: "Port 22 opened on production instance",
    actions: ["Review", "Approve", "Escalate"],
  },
];
```

---

## 🎯 Call-to-Action Flow

### Primary CTA: "See My Compliance Posture"
```
Click → Check if logged in
  ├─ Yes → Navigate to dashboard
  └─ No → Navigate to login with redirect to dashboard
```

### Secondary CTA: "Request Audit Pack"
```
Click → Open GenerateAuditPackDialog
  → Show demo/sample audit pack
  → Require email for download
  → (Optional) Prompt to sign up for full access
```

### Tertiary CTAs
- **"Schedule a Demo"** → Opens BookDemoDialog (already exists)
- **"View Pricing"** → Navigate to /pricing (already exists)

---

## 📱 Responsive Design Breakpoints

### Desktop (≥1024px)
- Multi-column layouts
- Full-width hero with side-by-side CTAs
- 3-column "How It Works" section
- 4-column pricing grid

### Tablet (768px - 1023px)
- 2-column layouts where appropriate
- Stacked hero content
- 2-column "How It Works" section
- 2-column pricing grid

### Mobile (< 768px)
- Single column layouts
- Stacked CTAs (full width)
- Vertical "How It Works" flow
- Stacked pricing cards
- Collapsible sections for feature details

---

## 🛒 Purchase Flow Integration

### Purchase Entry Points
1. Pricing teaser section → "Select" button
2. Top navigation → "Get Started" button
3. Hero section → Primary CTA (if user wants to start paid plan)

### Purchase Flow
```
Select Plan → Payment Dialog (already exists: PaymentDialog.tsx)
  → Collect payment info
  → Create account (or link to existing)
  → Redirect to onboarding
  → Dashboard with selected plan features
```

**Integration Points:**
- Use existing `PaymentDialog.tsx`
- Use existing `PaymentGatewayPage.tsx`
- Link to billing system (already exists)

---

## ✅ Implementation Checklist

### Phase 1: Foundation (Must-have)
- [ ] Create `/components/LandingPage.tsx` main component
- [ ] Build `LandingPageHero.tsx` with headline, sub-headline, CTAs
- [ ] Build `LandingPageNav.tsx` with logo, login, get started
- [ ] Update routing in `App.tsx` to make `/` the landing page
- [ ] Update `LoginPage.tsx` logo to link back to landing page

### Phase 2: Core Sections (Must-have)
- [ ] Build `CIOSnapshotCard.tsx` with mock compliance data
- [ ] Build `HowItWorksSection.tsx` (3-step process)
- [ ] Build `IntegrationShowcase.tsx` with connector logos
- [ ] Build `PricingTeaserSection.tsx` with plan cards
- [ ] Build `LandingPageFooter.tsx`

### Phase 3: Feature Sections (Must-have)
- [ ] Build `ContinuousValidationSection.tsx`
- [ ] Build `ControlsEvidenceSection.tsx` with sample controls
- [ ] Build `DriftAlertsSection.tsx` with mock alerts
- [ ] Build `AuditPackSection.tsx`
- [ ] Build `SecurityPostureSection.tsx`

### Phase 4: Interactive Elements (Nice-to-have)
- [ ] Build `EnvironmentSelector.tsx` (toggle widget)
- [ ] Build `GenerateAuditPackDialog.tsx`
- [ ] Build `EvidenceViewerSkeleton.tsx`
- [ ] Build `ComplianceOverviewPreview.tsx`

### Phase 5: Polish & Optimization
- [ ] Responsive design testing (mobile, tablet, desktop)
- [ ] CTA click tracking setup
- [ ] Page load performance optimization
- [ ] Animations and micro-interactions
- [ ] SEO meta tags and Open Graph
- [ ] Analytics integration

---

## 🎨 Design Tokens & Styling

### Colors (from existing brand)
```css
--brand-blue: /* Dark blue for headings */
--brand-teal: /* Teal for accents */
--brand-cyan: /* Cyan for highlights */
--cta-orange: #FF6B35 /* High-contrast CTAs */
```

### Typography
- Follow existing `globals.css` typography system
- Hero headline: Largest heading size
- Section headlines: h2 equivalent
- Body text: Default paragraph styling

### Components to Reuse
- Button (from `/components/ui/button.tsx`)
- Card (from `/components/ui/card.tsx`)
- Badge (from `/components/ui/badge.tsx`)
- Dialog (for modals)
- All existing UI components

---

## 🚀 Next Steps

1. **Get approval** on overall structure and sections
2. **Start with Phase 1** - Create foundation and hero
3. **Build incrementally** - One section at a time
4. **Test responsiveness** - At each phase
5. **Integrate purchase flow** - Connect to existing payment system
6. **Launch and iterate** - Based on user feedback

---

## 📊 Success Metrics (Post-Launch)

- Click-through rate on primary CTA
- Conversion rate from landing → signup
- Time on page / scroll depth
- Mobile vs. desktop engagement
- Purchase flow completion rate

---

**Ready to begin implementation?** Let me know and I'll start building the components!
