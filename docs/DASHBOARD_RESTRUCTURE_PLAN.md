# Dashboard & Navigation Restructure Plan

## 🎯 Objective
Transform the current two-variant navigation system (Variant A with header, Variant B with sidebar) into a single, unified header-only navigation with two distinct dashboard concepts.

---

## 📋 Current State Analysis

### Variant A (App.tsx)
- **Navigation**: Header-based (top navigation)
- **Pages**: website-check, website-check-v2, manual-check, pdf-check, scan-results, accessibility-audit, info, connectors, profile
- **Dashboard Access**: Via user dropdown menu (not implemented, just linked)
- **Historical Reports**: Via user dropdown menu (not implemented, just linked)

### Variant B (AppVariantB.tsx)
- **Navigation**: Sidebar-based (left navigation)
- **Pages**: dashboard, website-scan, scan-results, manual-check, pdf-check, info, historical-reports, connectors, profile
- **Dashboard**: Fully implemented with QuickStatsCards, RecentScansWidget, QuickActions
- **Historical Reports**: Placeholder "Coming Soon" page

### Current Header.tsx Issues
- ✗ Icons present in all navigation items
- ✗ Dashboard & Historical Reports only in user dropdown (not main navigation)
- ✗ Uses brand-teal (#12B5A0) for inactive items instead of #717182

---

## 🎨 Target Design Requirements

### Navigation Structure
```
Header (Top Navigation Only - No Sidebar)
├── Logo (left)
├── Main Navigation (center)
│   ├── Dashboard ↓ (dropdown with A/B options)
│   │   ├── Dashboard A (Operational)
│   │   └── Dashboard B (Report-Focused)
│   ├── Website Check
│   ├── Manual Check
│   ├── PDF Check
│   ├── Info
│   ├── Connectors
│   └── Historical Reports
└── User Menu + Accessibility Toggles (right)
    ├── Font Size Toggle
    ├── High Contrast Toggle
    ├── Dark Mode Toggle
    └── User Dropdown ↓
        ├── Profile Settings
        └── Logout
```

### Visual Requirements
- **Remove ALL icons** from main navigation items (Dashboard, Website Check, Manual Check, etc.)
- **Keep icons** only for accessibility toggles (Font, Contrast, Dark Mode)
- **Inactive menu color**: #717182 (currently using brand-teal)
- **Active menu color**: brand-blue with bg-card (keep current active state)
- **Header-only navigation**: No sidebar structure

---

## 🏗️ Implementation Phases

### **PHASE 1: Create Dashboard Components** ⏱️ 2 hours

#### 1.1 Create Dashboard A (Operational Focus)
**File**: `/components/DashboardA.tsx`

**Purpose**: Day-to-day operational dashboard for quick actions and monitoring

**Key Features**:
- Welcome section with personalized greeting
- Quick stats cards (Total Scans, Issues Found, Pass Rate, Recent Activity)
- Quick action cards for Website Scan, Manual Check, PDF Check, Connectors
- Recent activity widget showing last 5-10 scans
- CTA buttons using brand colors (teal/blue)

**Components to Reuse**:
- Adapt `/components/variantB/QuickStatsCards.tsx` 
- Adapt `/components/variantB/RecentScansWidget.tsx`
- Similar structure to `/components/variantB/DashboardHome.tsx` but standalone

**Sample Structure**:
```typescript
interface DashboardAProps {
  userName: string;
  onNavigate: (page: Page) => void;
}

export function DashboardA({ userName, onNavigate }: DashboardAProps) {
  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      {/* Quick Stats Cards */}
      {/* Quick Actions Grid */}
      {/* Recent Activity Table/Widget */}
    </div>
  );
}
```

---

#### 1.2 Create Dashboard B (Report-Focused)
**File**: `/components/DashboardB.tsx`

**Purpose**: Report-focused dashboard emphasizing historical data, trends, and compliance

**Key Features**:
- Compliance score overview (large metric display)
- Trend charts (accessibility score over time using recharts)
- Issue breakdown by category (pie chart or bar chart)
- Historical reports quick access (table with filters)
- Export/download options
- Comparison view (compare reports across dates)

**New Components to Create**:
- Compliance trend chart (recharts LineChart)
- Issue distribution chart (recharts PieChart or BarChart)
- Quick filters for date range, WCAG level
- Historical reports data table

**Sample Structure**:
```typescript
interface DashboardBProps {
  userName: string;
  onNavigate: (page: Page) => void;
}

export function DashboardB({ userName, onNavigate }: DashboardBProps) {
  return (
    <div className="space-y-8">
      {/* Compliance Overview Section */}
      {/* Trend Charts (Line chart showing score over time) */}
      {/* Issue Breakdown (Pie/Bar chart) */}
      {/* Recent Reports Table with filters */}
      {/* Quick Links to Historical Reports page */}
    </div>
  );
}
```

---

### **PHASE 2: Create Historical Reports Page** ⏱️ 1.5 hours

#### 2.1 Create Historical Reports Component
**File**: `/components/HistoricalReportsPage.tsx`

**Purpose**: Comprehensive view of all past scan reports with filtering, search, and export

**Key Features**:
- Data table with all historical reports
- Filters: Date range, WCAG level, Pass/Fail status, URL
- Search functionality
- Sort by date, score, issues count
- Actions: View report, Export as PDF, Delete
- Pagination
- Empty state when no reports

**Sample Structure**:
```typescript
export function HistoricalReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [filters, setFilters] = useState({
    dateRange: null,
    wcagLevel: 'all',
    status: 'all',
    searchQuery: ''
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      {/* Filters Bar (Date Range, WCAG Level, Status, Search) */}
      {/* Reports Table */}
      {/* Pagination */}
    </div>
  );
}
```

---

### **PHASE 3: Update Header Component** ⏱️ 2 hours

#### 3.1 Modify Header.tsx
**File**: `/components/Header.tsx`

**Changes Required**:

**A. Update Page Type**:
```typescript
type Page = 
  | "dashboard-a" 
  | "dashboard-b"
  | "website-check-v2" 
  | "manual-check" 
  | "pdf-check" 
  | "info" 
  | "connectors" 
  | "historical-reports"
  | "profile";
```

**B. Add Dashboard Dropdown Menu**:
```typescript
// Add dropdown for Dashboard A/B selection
<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button variant="ghost" size="sm" 
      className={currentPage.startsWith("dashboard") 
        ? "text-brand-blue bg-card" 
        : "text-[#717182] hover:text-brand-blue"}>
      Dashboard
      <ChevronDown className="w-4 h-4 ml-1" />
    </Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem onClick={() => onNavigate("dashboard-a")}>
      Dashboard A (Operational)
    </DropdownMenuItem>
    <DropdownMenuItem onClick={() => onNavigate("dashboard-b")}>
      Dashboard B (Reports)
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

**C. Remove Icons from Navigation**:
```typescript
// BEFORE:
<Sparkles className="w-4 h-4 mr-2" />
Website Check

// AFTER:
Website Check
```

**D. Update Inactive Color**:
```typescript
// BEFORE:
className="text-brand-teal hover:text-brand-blue"

// AFTER:
className="text-[#717182] hover:text-brand-blue"
```

**E. Add Historical Reports to Main Nav**:
```typescript
<Button 
  variant="ghost" 
  size="sm" 
  onClick={() => onNavigate("historical-reports")}
  className={
    currentPage === "historical-reports"
      ? "text-brand-blue bg-card dark:bg-card dark:text-white"
      : "text-[#717182] hover:text-brand-blue hover:bg-card/50"
  }
>
  Historical Reports
</Button>
```

**F. Update User Dropdown (Remove Dashboard & Historical Reports)**:
```typescript
// REMOVE these items from dropdown:
// ✗ Dashboard
// ✗ Historical Reports

// KEEP only these:
// ✓ Profile Settings
// ✓ Logout
```

---

### **PHASE 4: Update App.tsx** ⏱️ 1.5 hours

#### 4.1 Modify Main App Component
**File**: `/App.tsx`

**Changes Required**:

**A. Update Imports**:
```typescript
import { DashboardA } from "./components/DashboardA";
import { DashboardB } from "./components/DashboardB";
import { HistoricalReportsPage } from "./components/HistoricalReportsPage";
```

**B. Update Page Type**:
```typescript
type Page =
  | "dashboard-a"
  | "dashboard-b"
  | "website-check-v2"
  | "manual-check"
  | "pdf-check"
  | "scan-results"
  | "accessibility-audit"
  | "info"
  | "connectors"
  | "historical-reports"
  | "profile";
```

**C. Update Default Page**:
```typescript
// Change from:
const [currentPage, setCurrentPage] = useState<Page>("website-check-v2");

// To:
const [currentPage, setCurrentPage] = useState<Page>("dashboard-a");
```

**D. Add Dashboard & Historical Reports Routes**:
```typescript
{currentPage === "dashboard-a" && (
  <>
    <div className="mb-8">
      <h1 className="text-3xl lg:text-4xl text-brand-blue dark:text-white mb-2">
        Dashboard
      </h1>
      <p className="text-lg text-muted-foreground">
        Operational overview and quick actions
      </p>
    </div>
    <DashboardA userName={username} onNavigate={setCurrentPage} />
  </>
)}

{currentPage === "dashboard-b" && (
  <>
    <div className="mb-8">
      <h1 className="text-3xl lg:text-4xl text-brand-blue dark:text-white mb-2">
        Dashboard
      </h1>
      <p className="text-lg text-muted-foreground">
        Reports and compliance trends
      </p>
    </div>
    <DashboardB userName={username} onNavigate={setCurrentPage} />
  </>
)}

{currentPage === "historical-reports" && (
  <>
    <div className="mb-8">
      <h1 className="text-3xl lg:text-4xl text-brand-blue dark:text-white mb-2">
        Historical Reports
      </h1>
      <p className="text-lg text-muted-foreground">
        View and manage all past accessibility scan reports
      </p>
    </div>
    <HistoricalReportsPage />
  </>
)}
```

---

### **PHASE 5: Remove Variant B** ⏱️ 30 minutes

#### 5.1 Clean Up Variant B Files
Since we're consolidating to header-only navigation:

**Files to Keep** (will be adapted/moved):
- ✓ `/components/variantB/QuickStatsCards.tsx` → Move to `/components/`
- ✓ `/components/variantB/RecentScansWidget.tsx` → Move to `/components/`

**Files to Remove**:
- ✗ `/AppVariantB.tsx` (no longer needed)
- ✗ `/components/variantB/SidebarNav.tsx`
- ✗ `/components/variantB/HeaderMinimal.tsx`
- ✗ `/components/variantB/DashboardHome.tsx` (replaced by DashboardA)
- ✗ `/components/variantB/WizardScanFlow.tsx` (or move to main components)
- ✗ `/components/variantB/ScanResultsPageVariantB.tsx`
- ✗ `/components/VariantToggle.tsx` (no longer needed)

**Update App.tsx**:
```typescript
// REMOVE:
import { AppVariantB } from "./AppVariantB";
import { VariantToggle } from "./components/VariantToggle";
const [activeVariant, setActiveVariant] = useState<VariantType>("A");

// REMOVE the variant toggle logic and rendering
```

---

### **PHASE 6: Mobile Navigation Updates** ⏱️ 1 hour

#### 6.1 Update Mobile Sheet Menu in Header.tsx

**Changes Required**:
- Add Dashboard with A/B submenu items
- Add Historical Reports
- Remove icons
- Update inactive color to #717182
- Keep user info section at bottom

**Sample Mobile Menu Structure**:
```typescript
<SheetContent side="left">
  <SheetHeader>
    <SheetTitle>
      <img src={currentLogo} alt="Ablefield" className="h-8" />
    </SheetTitle>
  </SheetHeader>
  <nav className="flex flex-col gap-2 mt-6">
    {/* Dashboard Section with Sub-items */}
    <div className="mb-2">
      <p className="text-xs uppercase text-muted-foreground px-3 mb-2">
        Dashboard
      </p>
      <Button onClick={() => handleMobileNavigate("dashboard-a")}>
        Dashboard A (Operational)
      </Button>
      <Button onClick={() => handleMobileNavigate("dashboard-b")}>
        Dashboard B (Reports)
      </Button>
    </div>
    
    {/* Main Navigation Items */}
    <Button onClick={() => handleMobileNavigate("website-check-v2")}>
      Website Check
    </Button>
    <Button onClick={() => handleMobileNavigate("manual-check")}>
      Manual Check
    </Button>
    <Button onClick={() => handleMobileNavigate("pdf-check")}>
      PDF Check
    </Button>
    <Button onClick={() => handleMobileNavigate("info")}>
      Info
    </Button>
    <Button onClick={() => handleMobileNavigate("connectors")}>
      Connectors
    </Button>
    <Button onClick={() => handleMobileNavigate("historical-reports")}>
      Historical Reports
    </Button>
    
    {/* User Section */}
    <div className="border-t mt-4 pt-4">
      <div className="px-3 mb-4">
        <p className="text-sm font-medium">{user.firstName}</p>
        <p className="text-xs text-muted-foreground">{user.email}</p>
      </div>
      <Button onClick={handleProfileSettings}>
        Profile Settings
      </Button>
      <Button onClick={handleLogout} className="text-destructive">
        Logout
      </Button>
    </div>
  </nav>
</SheetContent>
```

---

## 📊 Component Architecture

### New Component Structure
```
/components/
├── DashboardA.tsx                    [NEW] Operational dashboard
├── DashboardB.tsx                    [NEW] Report-focused dashboard
├── HistoricalReportsPage.tsx         [NEW] Full reports page
├── QuickStatsCards.tsx               [MOVED] from variantB/
├── RecentScansWidget.tsx             [MOVED] from variantB/
├── Header.tsx                        [MODIFIED] Updated navigation
├── ScannerFormV2.tsx                 [EXISTING] Keep as-is
├── ManualCheckPage.tsx               [EXISTING] Keep as-is
├── PDFCheckPage.tsx                  [EXISTING] Keep as-is
├── ConnectorsPage.tsx                [EXISTING] Keep as-is
├── ConnectorsPageEnhanced.tsx        [EXISTING] Keep as-is
└── ProfileSettingsPage.tsx           [EXISTING] Keep as-is

/components/variantB/                 [TO BE REMOVED]
```

---

## 🎨 Design Specifications

### Color Palette
```css
/* Main Navigation Colors */
--inactive-menu: #717182;           /* NEW - Inactive menu items */
--active-menu: #0F2A71;             /* brand-blue - Active menu items */
--hover-menu: #0F2A71;              /* brand-blue - Hover state */
--active-bg: #FFFFFF;               /* bg-card - Active background */

/* Accent Colors (unchanged) */
--brand-teal: #12B5A0;
--brand-cyan: #00D9FF;
--action-orange: #FF6B35;
```

### Typography (unchanged)
- Dashboard Headers: text-3xl lg:text-4xl
- Section Headers: text-xl
- Body Text: text-base
- Muted Text: text-muted-foreground

---

## ✅ Testing Checklist

### Functionality Testing
- [ ] Dashboard A loads with all widgets
- [ ] Dashboard B loads with charts and reports
- [ ] Dashboard dropdown switches between A and B
- [ ] Historical Reports page displays correctly
- [ ] All navigation items work (Website Check, Manual Check, etc.)
- [ ] Mobile menu includes all items correctly
- [ ] User dropdown only shows Profile Settings and Logout
- [ ] Logout functionality works from both desktop and mobile
- [ ] Page state persists on refresh (localStorage)

### Visual Testing
- [ ] No icons in main navigation items
- [ ] Inactive menu color is #717182
- [ ] Active menu item has correct blue color and background
- [ ] Dashboard dropdown has chevron icon
- [ ] Mobile menu has proper spacing and grouping
- [ ] Dark mode works correctly for all new pages
- [ ] High contrast mode works correctly
- [ ] Font size adjustments work correctly

### Accessibility Testing
- [ ] All navigation items are keyboard accessible
- [ ] Dashboard dropdown is accessible (Arrow keys work)
- [ ] Screen reader announces menu items correctly
- [ ] Focus indicators are visible
- [ ] ARIA labels are present where needed
- [ ] Skip to main content works

### Responsive Testing
- [ ] Desktop view (1920px+): Full navigation visible
- [ ] Laptop view (1280px-1919px): Full navigation visible
- [ ] Tablet view (768px-1279px): Mobile menu appears
- [ ] Mobile view (320px-767px): Mobile menu works correctly
- [ ] Large font sizes trigger mobile menu earlier

---

## 📈 Mock Data Requirements

### Dashboard A Mock Data
```typescript
// Quick Stats
const mockStats = {
  totalScans: 142,
  issuesFound: 23,
  passRate: 89,
  recentActivity: 8
};

// Recent Scans
const mockRecentScans = [
  {
    id: 1,
    url: "example.com/products",
    date: "2025-10-23",
    score: 92,
    status: "pass",
    tester: "Abel"
  },
  // ... more scans
];
```

### Dashboard B Mock Data
```typescript
// Trend Data (for charts)
const mockTrendData = [
  { date: "Oct 1", score: 85, issues: 32 },
  { date: "Oct 8", score: 88, issues: 28 },
  { date: "Oct 15", score: 91, issues: 21 },
  { date: "Oct 22", score: 89, issues: 23 },
];

// Issue Distribution
const mockIssueBreakdown = [
  { category: "Color Contrast", count: 8, severity: "serious" },
  { category: "Missing Alt Text", count: 6, severity: "critical" },
  { category: "Keyboard Navigation", count: 5, severity: "moderate" },
  { category: "Form Labels", count: 4, severity: "serious" },
];
```

### Historical Reports Mock Data
```typescript
const mockHistoricalReports = [
  {
    id: 1,
    url: "example.com/products",
    scanDate: "2025-10-23",
    wcagLevel: "AA",
    score: 92,
    issuesFound: 12,
    status: "Pass",
    tester: "Abel"
  },
  // ... 20+ more reports for pagination testing
];
```

---

## 🚀 Implementation Order

### Day 1 (4 hours)
1. ✅ Create `/components/QuickStatsCards.tsx` (move from variantB)
2. ✅ Create `/components/RecentScansWidget.tsx` (move from variantB)
3. ✅ Create `/components/DashboardA.tsx` with mock data
4. ✅ Test Dashboard A in isolation

### Day 2 (4 hours)
5. ✅ Create `/components/DashboardB.tsx` with charts
6. ✅ Create `/components/HistoricalReportsPage.tsx`
7. ✅ Test both dashboards in isolation

### Day 3 (4 hours)
8. ✅ Update `/components/Header.tsx`:
   - Remove icons
   - Change inactive color to #717182
   - Add Dashboard dropdown
   - Add Historical Reports
   - Update user dropdown
9. ✅ Update mobile menu in Header.tsx

### Day 4 (3 hours)
10. ✅ Update `/App.tsx`:
    - Add new imports
    - Update Page type
    - Add routes for dashboard-a, dashboard-b, historical-reports
    - Set default page to dashboard-a
11. ✅ Remove Variant B toggle logic

### Day 5 (2 hours)
12. ✅ Test all functionality
13. ✅ Clean up variantB files
14. ✅ Test responsive behavior
15. ✅ Test accessibility
16. ✅ Final QA

**Total Estimated Time**: 17 hours (~3 working days)

---

## 📝 Notes for Implementation

### Important Considerations
1. **Preserve Existing Functionality**: All current pages (Website Check, Manual Check, PDF Check, Connectors) must continue working
2. **Mock Data**: Use realistic mock data until backend is ready
3. **Accessibility**: Maintain WCAG AA compliance throughout
4. **Dark Mode**: Ensure all new components support dark mode
5. **Responsive**: Test on multiple screen sizes
6. **Standard Testers**: Use Abel, Carrie, KT, and Devin in mock data

### Files to Update
- ✏️ `/App.tsx` - Main routing and page management
- ✏️ `/components/Header.tsx` - Navigation structure
- ➕ `/components/DashboardA.tsx` - New operational dashboard
- ➕ `/components/DashboardB.tsx` - New report-focused dashboard
- ➕ `/components/HistoricalReportsPage.tsx` - New reports page
- ➕ `/components/QuickStatsCards.tsx` - Moved from variantB
- ➕ `/components/RecentScansWidget.tsx` - Moved from variantB

### Files to Remove (After Migration)
- 🗑️ `/AppVariantB.tsx`
- 🗑️ `/components/VariantToggle.tsx`
- 🗑️ `/components/variantB/` (entire folder after moving reusable components)

---

## 🎯 Success Criteria

### Functional
- ✅ Two distinct dashboards (A and B) accessible from header dropdown
- ✅ Historical Reports page accessible from main navigation
- ✅ No icons in main navigation items
- ✅ Inactive menu color is #717182
- ✅ User dropdown only has Profile Settings and Logout
- ✅ Mobile menu includes all navigation items
- ✅ All existing pages continue to work

### Visual
- ✅ Clean, professional header design
- ✅ Consistent spacing and typography
- ✅ Proper color usage (brand colors)
- ✅ Responsive on all screen sizes

### Performance
- ✅ Fast navigation between pages
- ✅ Smooth animations
- ✅ No console errors
- ✅ Charts render quickly

---

## 📚 Reference Documentation

### Related Files to Review
- `/IMPLEMENTATION_PLAN.md` - Original roadmap (Weeks 1-12)
- `/VARIANT_COMPARISON.md` - Variant A vs B differences
- `/CONNECTORS_COMPARISON_GUIDE.md` - Connectors page patterns
- `/guidelines/Guidelines.md` - Design system guidelines

### Design Tokens (from globals.css)
```css
--brand-blue: #0F2A71;
--brand-teal: #12B5A0;
--brand-cyan: #00D9FF;
--action-orange: #FF6B35;
```

---

## 🔄 Migration Strategy

### Step-by-Step User Flow
1. User logs in → Lands on Dashboard A (default)
2. User clicks "Dashboard" dropdown → Sees "Dashboard A (Operational)" and "Dashboard B (Reports)"
3. User can switch between dashboards without losing context
4. User can access Historical Reports from main navigation
5. User can access profile settings from user dropdown (top right)
6. All other navigation works as before

### Data Persistence
- Save last viewed dashboard (A or B) to localStorage
- Restore dashboard preference on next login
- Save filter preferences for Historical Reports

### Backward Compatibility
- None required (new feature, not replacing existing)
- All existing URLs continue to work
- Variant B will be fully deprecated

---

## ❓ Open Questions for Client

1. **Dashboard Default**: Should users land on Dashboard A or B by default?
   - Recommendation: Dashboard A (operational focus)

2. **Dashboard Persistence**: Should we remember which dashboard (A/B) the user last viewed?
   - Recommendation: Yes, save to localStorage

3. **Charts Library**: Confirm recharts for Dashboard B charts?
   - Recommendation: Yes, already used elsewhere

4. **Historical Reports Export**: What format for report exports? PDF, CSV, JSON?
   - Recommendation: PDF for now, CSV in future

5. **Mobile Navigation**: Should Dashboard A/B be separate items or collapsible section?
   - Recommendation: Separate items with clear labels

---

## 📅 Timeline Summary

| Phase | Duration | Dependencies |
|-------|----------|--------------|
| Phase 1: Dashboards | 2 hours | None |
| Phase 2: Historical Reports | 1.5 hours | Phase 1 |
| Phase 3: Header Updates | 2 hours | Phase 1, 2 |
| Phase 4: App.tsx Updates | 1.5 hours | Phase 1, 2, 3 |
| Phase 5: Remove Variant B | 0.5 hours | Phase 4 |
| Phase 6: Mobile Updates | 1 hour | Phase 3 |
| **Testing & QA** | 2 hours | All phases |
| **Total** | **~10.5 hours** | **~2 working days** |

---

## ✨ Expected Outcome

After implementation, users will have:
1. ✅ Single, consistent header-based navigation
2. ✅ Two purpose-built dashboards (operational vs. reports)
3. ✅ Easy access to historical reports from main menu
4. ✅ Cleaner navigation without icons (except accessibility)
5. ✅ Improved visual hierarchy with proper inactive color (#717182)
6. ✅ Simpler architecture (no variant switching needed)

This restructure simplifies the user experience while providing powerful dashboard capabilities for different use cases.
