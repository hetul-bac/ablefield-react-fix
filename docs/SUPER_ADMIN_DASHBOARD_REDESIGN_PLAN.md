# Super Admin Dashboard Redesign Plan

## Overview
Complete redesign of the Organization/Super Admin Dashboard to provide comprehensive oversight with high-level operational metrics, quick actions, structured reports, and administrative controls in a single cohesive view.

---

## Target Audience
- **Organization Admin (orgAdmin)**
- **Super Admin (superAdmin)**
- Full-scope oversight with all features accessible

---

## Layout Structure

```
┌─────────────────────────────────────────────────────────────────┐
│                        HERO METRICS (KPIs)                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐       │
│  │  Total   │  │  Issues  │  │  Issues  │  │   Avg.   │       │
│  │  Scans   │  │  Found   │  │ Resolved │  │Compliance│       │
│  │   147    │  │  3,842   │  │  2,156   │  │   82%    │       │
│  │  +12%    │  │   -8%    │  │  +15%    │  │   +5%    │       │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘       │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                        QUICK ACTIONS                            │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐       │
│  │ Website  │  │  Manual  │  │   PDF    │  │  Setup   │       │
│  │ Scanner  │  │ Testing  │  │ Checker  │  │Connectors│       │
│  │  [Icon]  │  │  [Icon]  │  │  [Icon]  │  │[5 Icons] │       │
│  │  Start → │  │  Start → │  │  Start → │  │  Start → │       │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘       │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│              COMPLIANCE REPORTING OVERVIEW                      │
│  ┌────────────────┐  ┌────────────────┐                        │
│  │ Website Checks │  │ Manual Checks  │                        │
│  │    Report      │  │     Report     │                        │
│  │   [Chart]      │  │   [Summary]    │                        │
│  └────────────────┘  └────────────────┘                        │
│  ┌────────────────┐  ┌────────────────┐                        │
│  │  PDF Checks    │  │   Companies    │                        │
│  │    Report      │  │Check Reports   │                        │
│  │   [Summary]    │  │   [Chart]      │                        │
│  └────────────────┘  └────────────────┘                        │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│           ADMINISTRATIVE & BILLING OVERVIEW                     │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │         User and Billing Overview                         │  │
│  │  • Active Users: 47 / 50 seats                           │  │
│  │  • Current Plan: Enterprise                              │  │
│  │  • Billing Status: Active                                │  │
│  │  • Next Billing: Dec 15, 2025                            │  │
│  │  [Manage Billing →]                                       │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Section 1: Hero Metrics (KPIs)

### Design Specifications
- **Layout**: 4-column grid, fully responsive
- **Card Style**: Elevated cards with hover effects
- **Icons**: Each metric has a relevant icon
- **Trend Indicators**: Color-coded arrows (green = positive, red = negative)

### Metrics Data

| Metric | Value | Trend | Icon | Color |
|--------|-------|-------|------|-------|
| Total Scans | 147 | +12% | Activity | Blue |
| Issues Found | 3,842 | -8% | AlertCircle | Orange |
| Issues Resolved | 2,156 | +15% | CheckCircle | Green |
| Avg. Compliance | 82% | +5% | Target | Teal |

### Visual Features
- Large metric value (3xl font)
- Metric title (medium font, muted)
- Trend badge with arrow icon
- Subtle gradient background per metric type
- Smooth hover animation (scale + shadow)

---

## Section 2: Quick Actions

### Design Specifications
- **Layout**: 4-column grid, fully responsive
- **Card Style**: Interactive cards with icons and descriptions
- **CTA**: Clear "Start" button on each card
- **Hover State**: Elevated shadow, icon animation

### Actions Data

#### Action 1: Website Scanner
- **Icon**: Globe
- **Color**: Brand Teal
- **Description**: Scan websites for WCAG compliance
- **Route**: `/tools/website-checker`

#### Action 2: Manual Testing
- **Icon**: ClipboardCheck
- **Color**: Brand Blue
- **Description**: Perform manual accessibility checks
- **Route**: `/tools/manual-testing`

#### Action 3: PDF Checker
- **Icon**: FileText
- **Color**: Purple
- **Description**: Check PDF documents for accessibility
- **Route**: `/tools/pdf-checker`

#### Action 4: Setup Connectors
- **Icon Gallery**: 5 application icons
  - Azure DevOps (Blue cloud icon)
  - Jira Cloud (Blue J icon)
  - JAWS Inspect (Red eye icon)
  - Microsoft (Windows logo)
  - Power BI (Yellow chart icon)
- **Color**: Orange
- **Description**: Integrate with your favorite tools
- **Route**: `/connectors`

### Visual Features
- Icon in colored circle at top
- Action title (large, bold)
- Short description (muted text)
- "Start" button with arrow
- Connector icons in grid (2x3 or horizontal row)

---

## Section 3: Compliance Reporting Overview

### Design Specifications
- **Layout**: 2x2 grid
- **Card Style**: Report cards with mini charts/summaries
- **Interactivity**: Click to view full report
- **Data Visualization**: Mix of charts and summary stats

### Widget 1: Website Checks Report
- **Title**: Website Compliance
- **Chart Type**: Donut chart
- **Data**:
  - Passed: 68 scans (85%)
  - Failed: 12 scans (15%)
- **Summary Stats**:
  - Total Scans: 80
  - Last Scan: 2 hours ago
- **CTA**: View Full Report →
- **Route**: `/reports/website-checks`

### Widget 2: Manual Checks Report
- **Title**: Manual Testing Progress
- **Display Type**: Progress bar with stats
- **Data**:
  - Completed: 145 checks
  - Pending: 23 checks
  - In Progress: 8 checks
- **Summary Stats**:
  - Completion Rate: 82%
  - Avg. Time: 12 min/check
- **CTA**: View Details →
- **Route**: `/reports/manual-checks`

### Widget 3: PDF Checks Report
- **Title**: PDF Accessibility
- **Display Type**: Status summary
- **Data**:
  - Compliant: 34 PDFs
  - Issues Found: 12 PDFs
  - Not Checked: 5 PDFs
- **Summary Stats**:
  - Total PDFs: 51
  - Compliance Rate: 67%
- **CTA**: View PDF Reports →
- **Route**: `/reports/pdf-checks`

### Widget 4: Companies Check Reports
- **Title**: Multi-Company Overview
- **Chart Type**: Horizontal bar chart
- **Data**:
  - Acme Corp: 92% compliance
  - TechStart Inc: 78% compliance
  - Global Solutions: 85% compliance
  - Innovation Labs: 71% compliance
- **Summary Stats**:
  - Total Companies: 4
  - Avg. Compliance: 81.5%
- **CTA**: View All Companies →
- **Route**: `/reports/companies`

---

## Section 4: Administrative & Billing Overview

### Design Specifications
- **Layout**: Single wide card
- **Style**: Information-dense panel
- **Sections**: User stats, Plan info, Billing status
- **CTA**: Primary button to billing management

### Widget 5: User and Billing Overview

#### User Stats
- **Active Users**: 47 / 50 seats
- **Usage %**: 94% (with progress bar)
- **Icon**: Users icon

#### Plan Information
- **Plan Name**: Enterprise
- **Badge**: "Active" (green)
- **Features**: Unlimited scans, API access, Priority support

#### Billing Status
- **Status**: Active (green indicator)
- **Next Billing Date**: December 15, 2025
- **Amount**: $1,499/month
- **Payment Method**: •••• 4242 (Visa)

#### Quick Actions
- **Primary Button**: "Manage Billing" → `/billing`
- **Secondary Link**: "Upgrade Seats" → Modal

### Visual Features
- Split layout: left (user stats), right (billing info)
- Progress bar for seat usage
- Status badges with colors
- Card icons for payment method
- Prominent CTA button

---

## Color System

### KPI Cards
- **Total Scans**: `bg-blue-50/50`, `text-blue-600`, `border-blue-200`
- **Issues Found**: `bg-orange-50/50`, `text-orange-600`, `border-orange-200`
- **Issues Resolved**: `bg-green-50/50`, `text-green-600`, `border-green-200`
- **Avg. Compliance**: `bg-teal-50/50`, `text-brand-teal`, `border-teal-200`

### Trend Indicators
- **Positive**: `bg-green-100`, `text-green-700`, Arrow Up
- **Negative**: `bg-red-100`, `text-red-700`, Arrow Down
- **Neutral**: `bg-gray-100`, `text-gray-700`, Minus

### Quick Action Cards
- **Website Scanner**: Brand Teal
- **Manual Testing**: Brand Blue
- **PDF Checker**: Purple (`#9333EA`)
- **Connectors**: Orange (`#FF6B35`)

---

## Typography Scale

### Hero Metrics
- **Value**: `text-4xl font-bold` (36px)
- **Title**: `text-sm font-medium text-muted-foreground` (14px)
- **Trend**: `text-xs font-semibold` (12px)

### Quick Actions
- **Title**: `text-xl font-semibold` (20px)
- **Description**: `text-sm text-muted-foreground` (14px)
- **Button**: `text-sm font-medium` (14px)

### Report Widgets
- **Widget Title**: `text-lg font-semibold` (18px)
- **Stats**: `text-2xl font-bold` (24px)
- **Labels**: `text-sm text-muted-foreground` (14px)

---

## Responsive Breakpoints

### Desktop (1280px+)
- KPIs: 4 columns
- Quick Actions: 4 columns
- Reports: 2x2 grid
- Billing: Single wide card

### Tablet (768px - 1279px)
- KPIs: 2 columns
- Quick Actions: 2 columns
- Reports: 2 columns
- Billing: Single card

### Mobile (<768px)
- KPIs: 1 column (stacked)
- Quick Actions: 1 column (stacked)
- Reports: 1 column (stacked)
- Billing: Single card (stacked content)

---

## Interactive States

### Hover Effects
- **KPI Cards**: Scale 1.02, shadow-lg
- **Quick Action Cards**: Scale 1.03, shadow-xl, icon bounce
- **Report Widgets**: Shadow-md, border color change
- **Buttons**: Background darken, translate-x arrow

### Click/Active States
- **Cards**: Scale 0.98, brief press effect
- **Buttons**: Scale 0.95, background darker

### Loading States
- **KPI Values**: Skeleton shimmer
- **Charts**: Spinning loader
- **Lists**: Pulse animation

---

## Accessibility Requirements

### Keyboard Navigation
- Tab order: Top to bottom, left to right
- Focus indicators: 2px solid ring in brand color
- Skip links: "Skip to metrics", "Skip to actions", "Skip to reports"

### Screen Reader Support
- Descriptive labels for all metrics
- Trend announcements: "12 percent increase this month"
- Chart data tables as fallback
- ARIA labels for icon-only buttons

### Color Contrast
- All text: Minimum 4.5:1 contrast ratio
- Large text: Minimum 3:1 contrast ratio
- Icons: Minimum 3:1 contrast ratio
- Interactive elements: Clear focus states

---

## Performance Considerations

### Data Loading
- KPIs: Load immediately (cache for 5 min)
- Charts: Lazy load when in viewport
- Widgets: Progressive loading (top to bottom)

### Optimization
- Use React.memo for static widgets
- Debounce chart re-renders
- Virtual scrolling for company list (if >20)
- Image optimization for connector icons

---

## Implementation Files

### New File
- `/components/SuperAdminDashboard.tsx` - Main dashboard component

### New Sub-Components
- `/components/dashboard/HeroMetrics.tsx`
- `/components/dashboard/QuickActions.tsx`
- `/components/dashboard/ComplianceReports.tsx`
- `/components/dashboard/BillingOverview.tsx`
- `/components/dashboard/MetricCard.tsx`
- `/components/dashboard/ActionCard.tsx`
- `/components/dashboard/ReportWidget.tsx`

### Updated Files
- `/App.tsx` - Route integration
- `/components/Header.tsx` - Dashboard link (if needed)

---

## Testing Checklist

### Visual Testing
- [ ] All sections render correctly on desktop
- [ ] All sections render correctly on tablet
- [ ] All sections render correctly on mobile
- [ ] Dark mode support for all sections
- [ ] Color contrast meets WCAG AA standards

### Functional Testing
- [ ] All KPIs display correct data
- [ ] Trend indicators show correct direction
- [ ] Quick action buttons navigate correctly
- [ ] Report widgets load data properly
- [ ] Billing overview displays accurate info
- [ ] All CTAs work as expected

### Accessibility Testing
- [ ] Keyboard navigation works
- [ ] Screen reader announces all content
- [ ] Focus indicators are visible
- [ ] Color is not the only indicator
- [ ] Alt text for all icons/images

### Performance Testing
- [ ] Page loads in <2 seconds
- [ ] Charts render smoothly
- [ ] No layout shift on data load
- [ ] Animations are smooth (60fps)

---

## Future Enhancements

### Phase 2 Features
- Real-time data updates (WebSocket)
- Customizable dashboard layout (drag & drop)
- Widget preferences (show/hide)
- Export dashboard as PDF
- Dashboard templates per role

### Phase 3 Features
- AI-powered insights
- Predictive analytics
- Custom KPI builder
- Advanced filtering
- Historical data comparison

---

## Timeline Estimate

| Phase | Tasks | Time |
|-------|-------|------|
| Planning | Design review, data mapping | 2 hours |
| Component Structure | Create base components | 3 hours |
| Hero Metrics | Build KPI cards with trends | 2 hours |
| Quick Actions | Build action cards | 2 hours |
| Compliance Reports | Build report widgets + charts | 4 hours |
| Billing Overview | Build billing widget | 1.5 hours |
| Responsive Design | Mobile/tablet optimization | 2 hours |
| Dark Mode | Dark theme support | 1.5 hours |
| Testing & Polish | Accessibility, performance | 2 hours |
| **TOTAL** | | **20 hours** |

---

## Dependencies

### External Libraries
- `lucide-react` - Icons ✅ (already installed)
- `recharts` - Charts ✅ (already installed)
- `motion/react` - Animations ✅ (already installed)

### Internal Components
- UI components from `/components/ui` ✅
- Role permissions from `/lib/role-permissions.ts` ✅
- Toast notifications from `/lib/toast-notifications.ts` ✅

### Data Sources (Mock for now)
- KPI metrics API
- Reports API
- Billing API
- User stats API

---

## Success Metrics

### User Experience
- Dashboard loads in <2 seconds
- All actions accessible within 2 clicks
- 100% keyboard navigable
- WCAG 2.1 AA compliant

### Business Impact
- Reduced time to access key metrics (from 5+ clicks to 0)
- Increased feature discovery (Quick Actions visible)
- Better visibility into compliance status
- Faster billing management access

---

**Next Step**: Review this plan and approve JSON specification format →
