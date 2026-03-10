# Super Admin Dashboard - Visual Design Guide

## Complete Visual Specification

This document provides detailed visual specifications for implementing the Super Admin Dashboard based on the JSON specification.

---

## 🎨 Color Palette Reference

### Brand Colors (From globals.css)
```css
--brand-blue: #1e3a8a;      /* Primary headings, text */
--brand-teal: #0d9488;      /* Accents, CTAs, links */
--action-orange: #FF6B35;   /* Conversion elements */
```

### Semantic Colors
```css
/* Success */
--success-bg: #22c55e;
--success-light: #86efac;
--success-dark: #15803d;

/* Warning */
--warning-bg: #f59e0b;
--warning-light: #fcd34d;
--warning-dark: #b45309;

/* Error */
--error-bg: #ef4444;
--error-light: #fca5a5;
--error-dark: #b91c1c;

/* Info */
--info-bg: #3b82f6;
--info-light: #93c5fd;
--info-dark: #1e40af;
```

---

## 📐 Section 1: Hero Metrics (KPIs)

### Layout Specification
```
┌────────────────────────────────────────────────────────────────┐
│                     HERO METRICS ROW                           │
│  Gap: 1.5rem (24px) between cards                             │
│                                                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌────────┐│
│  │ Card 1      │  │ Card 2      │  │ Card 3      │  │ Card 4 ││
│  │ (Blue)      │  │ (Orange)    │  │ (Green)     │  │ (Teal) ││
│  │             │  │             │  │             │  │        ││
│  │  [Icon]     │  │  [Icon]     │  │  [Icon]     │  │ [Icon] ││
│  │             │  │             │  │             │  │        ││
│  │    147      │  │   3,842     │  │   2,156     │  │  82%   ││
│  │             │  │             │  │             │  │        ││
│  │ Total Scans │  │Issues Found │  │Issues Resolv│  │Avg Comp││
│  │             │  │             │  │             │  │        ││
│  │  ↑ +12%     │  │  ↓ -8%      │  │  ↑ +15%     │  │ ↑ +5%  ││
│  └─────────────┘  └─────────────┘  └─────────────┘  └────────┘│
└────────────────────────────────────────────────────────────────┘
```

### Card Anatomy
```
┌──────────────────────────────────┐
│  Padding: 1.5rem (24px)          │ ← Card Container
│                                   │
│  ┌──────┐                         │
│  │ ICON │  ← 48x48px, colored     │
│  └──────┘                         │
│                                   │
│      147     ← Value (36px bold)  │
│                                   │
│  Total Scans ← Title (14px)      │
│                                   │
│  ┌─────────┐                      │
│  │↑ +12%   │ ← Trend Badge        │
│  └─────────┘                      │
│                                   │
└──────────────────────────────────┘
```

### Detailed Specifications

#### Card 1: Total Scans
```tsx
Background: bg-blue-50/50 dark:bg-blue-950/30
Border: border border-blue-200 dark:border-blue-800
Icon: Activity (48x48, text-blue-600 dark:text-blue-400)
Value: 147 (text-4xl, text-blue-600)
Title: "Total Scans" (text-sm, text-muted-foreground)
Trend: +12% (bg-green-100, text-green-700, Arrow Up icon)
Hover: scale-[1.02] shadow-lg
```

#### Card 2: Issues Found
```tsx
Background: bg-orange-50/50 dark:bg-orange-950/30
Border: border border-orange-200 dark:border-orange-800
Icon: AlertCircle (48x48, text-orange-600 dark:text-orange-400)
Value: 3,842 (text-4xl, text-orange-600)
Title: "Issues Found" (text-sm, text-muted-foreground)
Trend: -8% (bg-red-100, text-red-700, Arrow Down icon)
Hover: scale-[1.02] shadow-lg
```

#### Card 3: Issues Resolved
```tsx
Background: bg-green-50/50 dark:bg-green-950/30
Border: border border-green-200 dark:border-green-800
Icon: CheckCircle2 (48x48, text-green-600 dark:text-green-400)
Value: 2,156 (text-4xl, text-green-600)
Title: "Issues Resolved" (text-sm, text-muted-foreground)
Trend: +15% (bg-green-100, text-green-700, Arrow Up icon)
Hover: scale-[1.02] shadow-lg
```

#### Card 4: Avg. Compliance
```tsx
Background: bg-teal-50/50 dark:bg-teal-950/30
Border: border border-teal-200 dark:border-teal-800
Icon: Target (48x48, text-brand-teal dark:text-teal-400)
Value: 82% (text-4xl, text-brand-teal)
Title: "Avg. Compliance" (text-sm, text-muted-foreground)
Trend: +5% (bg-green-100, text-green-700, Arrow Up icon)
Hover: scale-[1.02] shadow-lg
```

---

## 🚀 Section 2: Quick Actions

### Layout Specification
```
┌────────────────────────────────────────────────────────────────┐
│                    QUICK ACTIONS ROW                           │
│  Gap: 1.5rem (24px) between cards                             │
│                                                                 │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐      │
│  │          │  │          │  │          │  │          │      │
│  │  ┌────┐  │  │  ┌────┐  │  │  ┌────┐  │  │ ┌─┐┌─┐┌─┐│      │
│  │  │Icon│  │  │  │Icon│  │  │  │Icon│  │  │ │ ││ ││ ││      │
│  │  └────┘  │  │  └────┘  │  │  └────┘  │  │ └─┘└─┘└─┘│      │
│  │          │  │          │  │          │  │ ┌─┐┌─┐   │      │
│  │ Website  │  │  Manual  │  │   PDF    │  │ │ ││ │   │      │
│  │ Scanner  │  │ Testing  │  │ Checker  │  │ └─┘└─┘   │      │
│  │          │  │          │  │          │  │          │      │
│  │ Scan...  │  │ Perform..│  │ Check... │  │ Setup... │      │
│  │          │  │          │  │          │  │Connectors│      │
│  │ [Start→] │  │ [Start→] │  │ [Start→] │  │ [Start→] │      │
│  │          │  │          │  │          │  │          │      │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘      │
└────────────────────────────────────────────────────────────────┘
```

### Card Anatomy
```
┌──────────────────────────────────┐
│  Padding: 1.5rem (24px)          │
│                                   │
│     ┌────────────┐                │
│     │   64x64    │ ← Icon Circle  │
│     │    Icon    │   (colored bg) │
│     └────────────┘                │
│                                   │
│   Website Scanner  ← Title (20px) │
│                                   │
│   Scan websites for               │
│   WCAG compliance  ← Description  │
│                    (14px, muted)  │
│                                   │
│   ┌────────────────┐              │
│   │   Start  →     │ ← Button     │
│   └────────────────┘              │
│                                   │
└──────────────────────────────────┘
```

### Detailed Specifications

#### Action 1: Website Scanner
```tsx
Icon Container: w-16 h-16 rounded-full bg-brand-teal/10
Icon: Globe (32x32, text-brand-teal)
Title: "Website Scanner" (text-xl font-semibold)
Description: "Scan websites for WCAG compliance"
Button: bg-brand-teal hover:bg-brand-teal/90 text-white
Route: /tools/website-checker
```

#### Action 2: Manual Testing
```tsx
Icon Container: w-16 h-16 rounded-full bg-brand-blue/10
Icon: ClipboardCheck (32x32, text-brand-blue)
Title: "Manual Testing" (text-xl font-semibold)
Description: "Perform manual accessibility checks"
Button: bg-brand-blue hover:bg-brand-blue/90 text-white
Route: /tools/manual-testing
```

#### Action 3: PDF Checker
```tsx
Icon Container: w-16 h-16 rounded-full bg-purple-500/10
Icon: FileText (32x32, text-purple-600)
Title: "PDF Checker" (text-xl font-semibold)
Description: "Check PDF documents for accessibility"
Button: bg-purple-600 hover:bg-purple-600/90 text-white
Route: /tools/pdf-checker
```

#### Action 4: Setup Connectors
```tsx
Icon Container: Grid of 5 mini icons (2x3 layout)
  - Azure: Cloud icon (blue-600)
  - Jira: Boxes icon (blue-500)
  - JAWS: Eye icon (red-600)
  - Microsoft: Square icon (blue-700)
  - Power BI: BarChart3 icon (yellow-600)
Title: "Setup Connectors" (text-xl font-semibold)
Description: "Integrate with your favorite tools"
Button: bg-action-orange hover:bg-action-orange/90 text-white
Route: /connectors
```

---

## 📊 Section 3: Compliance Reporting Overview

### Layout Specification
```
┌────────────────────────────────────────────────────────────────┐
│              COMPLIANCE REPORTING OVERVIEW                     │
│  2x2 Grid, Gap: 1.5rem (24px)                                 │
│                                                                 │
│  ┌──────────────────────┐  ┌──────────────────────┐           │
│  │ Website Compliance   │  │ Manual Testing       │           │
│  │                      │  │ Progress             │           │
│  │   ┌────────────┐     │  │                      │           │
│  │   │  Donut     │     │  │  Completed: 145      │           │
│  │   │  Chart     │     │  │  Pending: 23         │           │
│  │   │  85%/15%   │     │  │  In Progress: 8      │           │
│  │   └────────────┘     │  │                      │           │
│  │                      │  │  ▓▓▓▓▓▓▓▓░░ 82%      │           │
│  │  Total: 80 scans     │  │                      │           │
│  │  View Report →       │  │  View Details →      │           │
│  └──────────────────────┘  └──────────────────────┘           │
│                                                                 │
│  ┌──────────────────────┐  ┌──────────────────────┐           │
│  │ PDF Accessibility    │  │ Multi-Company        │           │
│  │                      │  │ Overview             │           │
│  │  ✓ Compliant: 34     │  │                      │           │
│  │  ⚠ Issues: 12        │  │ Acme Corp    ▓▓▓ 92% │           │
│  │  ○ Not Checked: 5    │  │ TechStart    ▓▓░ 78% │           │
│  │                      │  │ Global Sol   ▓▓▓ 85% │           │
│  │  Compliance: 67%     │  │ Innovation   ▓▓░ 71% │           │
│  │  View PDF Reports →  │  │                      │           │
│  └──────────────────────┘  │  Avg: 81.5%          │           │
│                             │  View Companies →    │           │
│                             └──────────────────────┘           │
└────────────────────────────────────────────────────────────────┘
```

### Widget Specifications

#### Widget 1: Website Compliance (Donut Chart)
```tsx
Title: "Website Compliance" + Globe icon
Chart: Donut chart (recharts)
  - Passed: 68 (85%) - Green (#22c55e)
  - Failed: 12 (15%) - Red (#ef4444)
  - Center text: "85%"
Stats:
  - Total Scans: 80
  - Last Scan: "2 hours ago"
CTA: "View Full Report →" (text-brand-teal)
Height: h-48 for chart
```

#### Widget 2: Manual Testing Progress
```tsx
Title: "Manual Testing Progress" + ClipboardCheck icon
Display: Stacked stats with labels
  - Completed: 145 (green badge)
  - Pending: 23 (orange badge)
  - In Progress: 8 (blue badge)
Progress Bar: 82% filled (brand-teal)
Stats:
  - Completion Rate: 82%
  - Avg Time: "12 min/check"
CTA: "View Details →" (text-brand-teal)
```

#### Widget 3: PDF Accessibility
```tsx
Title: "PDF Accessibility" + FileText icon
Display: List with icons
  - ✓ Compliant: 34 (green)
  - ⚠ Issues Found: 12 (orange)
  - ○ Not Checked: 5 (gray)
Stats:
  - Total PDFs: 51
  - Compliance Rate: 67%
CTA: "View PDF Reports →" (text-brand-teal)
```

#### Widget 4: Multi-Company Overview
```tsx
Title: "Multi-Company Overview" + Building2 icon
Chart: Horizontal bar chart (recharts)
Data:
  - Acme Corp: 92% (green bar)
  - TechStart Inc: 78% (orange bar)
  - Global Solutions: 85% (green bar)
  - Innovation Labs: 71% (red bar)
Stats:
  - Total Companies: 4
  - Avg Compliance: 81.5%
CTA: "View All Companies →" (text-brand-teal)
Height: h-48 for chart
```

---

## 💳 Section 4: Administrative & Billing Overview

### Layout Specification
```
┌─────────────────────────────────────────────────────────────────┐
│         ADMINISTRATIVE & BILLING OVERVIEW                       │
│                                                                  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                User and Billing Overview                  │  │
│  │                                                            │  │
│  │  ┌──────────────────────┐  ┌──────────────────────┐      │  │
│  │  │  User Statistics     │  │ Billing Information  │      │  │
│  │  │                      │  │                      │      │  │
│  │  │  👥 Active Users     │  │  💳 Plan: Enterprise │      │  │
│  │  │     47 / 50          │  │     [Active Badge]   │      │  │
│  │  │                      │  │                      │      │  │
│  │  │  ▓▓▓▓▓▓▓▓▓░ 94%     │  │  Next Billing:       │      │  │
│  │  │                      │  │  Dec 15, 2025        │      │  │
│  │  │                      │  │  $1,499/month        │      │  │
│  │  │                      │  │  •••• 4242 (Visa)    │      │  │
│  │  └──────────────────────┘  └──────────────────────┘      │  │
│  │                                                            │  │
│  │  [Manage Billing]  [Upgrade Seats]                        │  │
│  │                                                            │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### Widget Anatomy
```
┌──────────────────────────────────────────────────┐
│  Padding: 2rem (32px)                            │
│                                                   │
│  ┌──────────────────┐  ┌──────────────────┐     │
│  │ LEFT PANEL       │  │ RIGHT PANEL      │     │
│  │                  │  │                  │     │
│  │ USER STATISTICS  │  │ BILLING INFO     │     │
│  │                  │  │                  │     │
│  │ [Icon] Label     │  │ [Icon] Label     │     │
│  │ 47 / 50          │  │ Enterprise       │     │
│  │                  │  │                  │     │
│  │ [Progress Bar]   │  │ Next: Dec 15     │     │
│  │ 94%              │  │ $1,499/mo        │     │
│  │                  │  │ •••• 4242        │     │
│  └──────────────────┘  └──────────────────┘     │
│                                                   │
│  ┌──────────────────┐  ┌──────────────────┐     │
│  │ Manage Billing   │  │ Upgrade Seats    │     │
│  └──────────────────┘  └──────────────────┘     │
│                                                   │
└──────────────────────────────────────────────────┘
```

### Detailed Specifications

#### Left Panel: User Statistics
```tsx
Icon: Users (text-brand-blue)
Label: "Active Users" (text-sm uppercase tracking-wide)
Value: "47 / 50" (text-3xl font-bold)
Progress Bar:
  - Background: bg-gray-200 dark:bg-gray-700
  - Fill: bg-brand-teal (width: 94%)
  - Height: h-2
  - Rounded: rounded-full
Percentage: "94%" (text-sm text-muted-foreground)
```

#### Right Panel: Billing Information
```tsx
Icon: CreditCard (text-brand-blue)
Plan Section:
  - Label: "Current Plan"
  - Name: "Enterprise" (text-2xl font-bold)
  - Badge: "Active" (bg-green-100 text-green-700)
Billing Details:
  - Status: Active (green dot indicator)
  - Next Billing: "December 15, 2025"
  - Amount: "$1,499/month"
  - Payment: "•••• 4242 (Visa)" with card icon
Features List:
  - "Unlimited scans"
  - "API access"
  - "Priority support"
  (text-sm with checkmark icons)
```

#### Action Buttons
```tsx
Primary Button:
  - Text: "Manage Billing"
  - Icon: Settings
  - Style: bg-brand-blue hover:bg-brand-blue/90
  - Route: /billing

Secondary Button:
  - Text: "Upgrade Seats"
  - Icon: UserPlus
  - Style: border border-brand-teal text-brand-teal
  - Action: Opens UpgradeSeatModal
```

---

## 🎭 Animation & Interaction Specifications

### Hover States

#### KPI Cards
```css
transition: all 200ms ease-in-out
hover: {
  transform: scale(1.02)
  box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1)
}
```

#### Quick Action Cards
```css
transition: all 200ms ease-in-out
hover: {
  transform: scale(1.03)
  box-shadow: 0 20px 25px -5px rgba(0,0,0,0.1)
}
hover:icon {
  transform: scale(1.1)
}
```

#### Report Widgets
```css
transition: all 200ms ease-in-out
hover: {
  box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1)
  border-color: var(--brand-teal)
}
```

### Loading States

#### Skeleton Shimmer
```css
@keyframes shimmer {
  0% { background-position: -468px 0 }
  100% { background-position: 468px 0 }
}

.skeleton {
  background: linear-gradient(
    to right,
    #eff1f3 4%,
    #e2e5e7 25%,
    #eff1f3 36%
  )
  animation: shimmer 2s infinite linear
}
```

---

## 📱 Responsive Breakpoints

### Desktop (1280px+)
- All sections: Full 4-column layout
- Spacing: 1.5rem (24px) gaps
- Font sizes: As specified

### Tablet (768px - 1279px)
- KPIs: 2x2 grid
- Quick Actions: 2x2 grid
- Reports: 2 columns
- Billing: Single column (stacked)

### Mobile (<768px)
- All sections: Single column
- Reduced padding: 1rem (16px)
- Smaller font sizes:
  - KPI values: text-3xl
  - Action titles: text-lg
  - Widget titles: text-base

---

## ♿ Accessibility Requirements

### Focus States
```css
focus-visible: {
  outline: none
  ring: 2px solid var(--brand-teal)
  ring-offset: 2px
}
```

### ARIA Labels
```tsx
// KPI Card
aria-label="Total scans: 147, increased by 12 percent this month"

// Action Card
aria-label="Start Website Scanner"

// Chart
aria-label="Website compliance donut chart showing 85% passed and 15% failed"
role="img"

// Progress Bar
aria-valuenow={94}
aria-valuemin={0}
aria-valuemax={100}
aria-label="User seat usage at 94 percent"
```

### Skip Links
```tsx
<a href="#hero-metrics" className="sr-only focus:not-sr-only">
  Skip to metrics
</a>
```

---

## 🎯 Component File Structure

```
/components/
  SuperAdminDashboard.tsx          ← Main container
  
  /dashboard/
    HeroMetrics.tsx                ← Section 1
    MetricCard.tsx                 ← KPI card component
    
    QuickActions.tsx               ← Section 2
    ActionCard.tsx                 ← Action card component
    ConnectorGallery.tsx           ← Icon gallery for connectors
    
    ComplianceReports.tsx          ← Section 3
    ReportWidget.tsx               ← Report card component
    DonutChart.tsx                 ← Recharts donut
    ProgressStats.tsx              ← Progress display
    HorizontalBarChart.tsx         ← Company compliance chart
    
    BillingOverview.tsx            ← Section 4
    UserStats.tsx                  ← Left panel
    BillingInfo.tsx                ← Right panel
```

---

## ✅ Implementation Checklist

### Phase 1: Component Structure
- [ ] Create SuperAdminDashboard.tsx main file
- [ ] Create /dashboard subfolder
- [ ] Set up section components (4 files)
- [ ] Set up card components (4 files)

### Phase 2: Hero Metrics
- [ ] Build MetricCard component
- [ ] Implement 4 KPI cards with data
- [ ] Add trend indicators with icons
- [ ] Implement hover animations
- [ ] Add responsive grid layout

### Phase 3: Quick Actions
- [ ] Build ActionCard component
- [ ] Build ConnectorGallery component
- [ ] Implement 4 action cards
- [ ] Add routing logic
- [ ] Add hover effects

### Phase 4: Compliance Reports
- [ ] Build ReportWidget component
- [ ] Implement DonutChart (Recharts)
- [ ] Implement HorizontalBarChart (Recharts)
- [ ] Build ProgressStats component
- [ ] Add CTAs and routing

### Phase 5: Billing Overview
- [ ] Build BillingOverview component
- [ ] Build UserStats panel
- [ ] Build BillingInfo panel
- [ ] Add progress bar
- [ ] Add action buttons

### Phase 6: Polish
- [ ] Dark mode support
- [ ] Accessibility testing
- [ ] Responsive testing
- [ ] Performance optimization
- [ ] Final visual QA

---

**Status**: Ready for implementation ✅
**Estimated Time**: 20 hours
**Next Action**: Begin Phase 1 component structure
