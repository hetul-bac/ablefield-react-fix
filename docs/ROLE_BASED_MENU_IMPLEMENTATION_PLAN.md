# Role-Based Menu & Access Control Implementation Plan

## 🎯 Overview
Implement dynamic role-based menu filtering and page-level permission controls so users only see features they have access to, with visual indicators for their access level (view/edit/full).

---

## 📋 Phase 1: Login Page Redesign (Two-Column Layout)

### Current State
- Single centered login card with all elements stacked vertically
- Quick role login buttons hidden at bottom inside the card
- User needs to scroll to see role buttons

### Target State
- **Two-column layout on desktop** (tablet/desktop only)
- **Left Column**: Standard login form (Microsoft SSO + Username/Password)
- **Right Column**: Quick Role Login box (Demo access)
- **Mobile**: Stack vertically (demo box below main login)

### Changes Required

**File**: `/components/LoginPage.tsx`

#### Layout Structure
```
┌─────────────────────────────────────────────────────┐
│                   Ablefield Logo                     │
└─────────────────────────────────────────────────────┘

┌─────────────────────────┬───────────────────────────┐
│   MAIN LOGIN BOX        │   QUICK DEMO LOGIN        │
│                         │                           │
│ ┌─────────────────────┐ │ ┌───────────────────────┐│
│ │ Corporate Account   │ │ │  Quick Login (Demo)   ││
│ │ [Microsoft SSO Btn] │ │ │                       ││
│ │                     │ │ │  ┌────┐  ┌────┐       ││
│ │       OR            │ │ │  │Org │  │Bill│       ││
│ │                     │ │ │  │Adm │  │Adm │       ││
│ │ Existing Account    │ │ │  └────┘  └────┘       ││
│ │ [Username Input]    │ │ │                       ││
│ │ [Password Input]    │ │ │  ┌────┐  ┌────┐       ││
│ │ [Next Button]       │ │ │  │Team│  │Team│       ││
│ │                     │ │ │  │Lead│  │Mem │       ││
│ │ Need help?          │ │ │  └────┘  └────┘       ││
│ │ View Features Link  │ │ │                       ││
│ └─────────────────────┘ │ │  ┌────┐  ┌────┐       ││
│                         │ │  │Comp│  │Audit│      ││
│                         │ │  │    │  │     │      ││
│                         │ │  └────┘  └────┘       ││
│                         │ │                       ││
│                         │ │  ┌─────────┐          ││
│                         │ │  │   Dev   │          ││
│                         │ │  └─────────┘          ││
│                         │ └───────────────────────┘│
└─────────────────────────┴───────────────────────────┘
```

#### Implementation Details
- Use CSS Grid/Flexbox for responsive 2-column layout
- Breakpoint: `lg:grid-cols-2` (stack on mobile/tablet)
- Gap between boxes: `gap-6`
- Background: Dark blue (`#1F3A5A`)
- Both boxes: White cards with rounded corners and shadow
- Quick login box should have distinct styling:
  - Header: "Quick Demo Login"
  - Subtext: "Skip login and explore as different roles"
  - Larger, more prominent role buttons (3 columns on larger screens)

---

## 📋 Phase 2: Dynamic Menu Permission System

### Current State
- All menu items visible to all users
- No filtering based on role permissions
- Header already imports `shouldShowInHeader` but doesn't use it

### Target State
- Menu items dynamically filtered based on logged-in user role
- Only show menu items user has access to
- Visual indicators for access level (view-only badge)

### Menu Items to Filter

#### Desktop Navigation
1. **Dashboard Dropdown**
   - Dashboard A (Executive) - `/`
   - Dashboard B (Operational) - `/dashboard/operational`

2. **Compliance Dropdown**
   - Financials - `/compliance/financials`
   - Healthcare - `/compliance/healthcare`
   - Workforce - `/compliance/workforce`

3. **Tools Dropdown**
   - Website Checker - `/tools/website-checker`
   - Manual Testing - `/tools/manual-testing`
   - PDF Checker - `/tools/pdf-checker`
   - Accessibility Audit - `/tools/accessibility-audit`

4. **Top-Level Items**
   - Reports - `/reports`
   - Connectors - `/connectors`
   - Billing - `/settings/billing`
   - Permissions - `/permissions`
   - Sitemap - `/sitemap`
   - Features - `/role-access`
   - Docs - `/docs` (always visible)

#### Mobile Navigation
- Same filtering logic applies to mobile sheet menu

### Implementation Strategy

**File**: `/components/Header.tsx`

#### Step 1: Add Helper Function
```typescript
// Filter menu items based on role permissions
const getVisibleMenuItems = (role: UserRole) => {
  return {
    showDashboardA: shouldShowInHeader("/", role),
    showDashboardB: shouldShowInHeader("/dashboard/operational", role),
    showFinancials: shouldShowInHeader("/compliance/financials", role),
    showHealthcare: shouldShowInHeader("/compliance/healthcare", role),
    showWorkforce: shouldShowInHeader("/compliance/workforce", role),
    showWebsiteChecker: shouldShowInHeader("/tools/website-checker", role),
    showManualTesting: shouldShowInHeader("/tools/manual-testing", role),
    showPDFChecker: shouldShowInHeader("/tools/pdf-checker", role),
    showAccessibilityAudit: shouldShowInHeader("/tools/accessibility-audit", role),
    showReports: shouldShowInHeader("/reports", role),
    showConnectors: shouldShowInHeader("/connectors", role),
    showBilling: shouldShowInHeader("/settings/billing", role),
    showPermissions: shouldShowInHeader("/permissions", role),
    showSitemap: shouldShowInHeader("/sitemap", role),
    showFeatures: shouldShowInHeader("/role-access", role),
  };
};
```

#### Step 2: Conditional Rendering
- Wrap each menu item with conditional check
- Hide dropdown entirely if all children are hidden
- Example:
```tsx
{visibleItems.showDashboardA && (
  <DropdownMenuItem onClick={() => navigate("/")}>
    Dashboard A (Executive)
  </DropdownMenuItem>
)}
```

#### Step 3: Access Level Indicators
For "view-only" access, add badge:
```tsx
{getRouteAccess("/", currentRole) === "view" && (
  <Badge variant="secondary" className="ml-2 text-xs">View Only</Badge>
)}
```

---

## 📋 Phase 3: Page-Level Permission Controls

### Current State
- Pages don't respect access levels
- All actions available to all users
- No visual indication of read-only mode

### Target State
- Pages adapt based on user's access level:
  - **Full**: All features enabled
  - **View**: Read-only mode, disable edit/create/delete actions
  - **Limited**: Show subset of features
  - **No**: Redirect to NoAccessPage

### Implementation Strategy

**File**: `/lib/role-permissions.ts` (extend existing)

#### Add Hook for Page-Level Permissions
```typescript
export function usePagePermissions(path: string, role: UserRole) {
  const accessLevel = getRouteAccess(path, role);
  
  return {
    canView: accessLevel !== "no",
    canEdit: accessLevel === "full" || accessLevel === "limited",
    canCreate: accessLevel === "full",
    canDelete: accessLevel === "full",
    canExport: accessLevel !== "no" && accessLevel !== "limited",
    isReadOnly: accessLevel === "view",
    accessLevel,
  };
}
```

### Page Components to Update

#### 1. Dashboard A (`/components/DashboardA.tsx`)
- **View-only users**: Disable data export buttons
- **Full access**: All actions enabled
- Add banner: "You are viewing in read-only mode" for view-only users

#### 2. Dashboard B (`/components/DashboardB.tsx`)
- **Billing Admin**: No access (redirect)
- **View/Limited**: Disable action buttons
- **Full**: All features enabled

#### 3. Reports Page (`/components/ReportsPage.tsx`)
- **View-only**: Show reports, disable "Generate New Report" button
- **Full access**: All actions enabled

#### 4. Billing Page (`/components/BillingPage.tsx`)
- **Org Admin + Billing Admin**: Full access
- **All others**: No access (redirect)

#### 5. Connectors Page (`/components/ConnectorsPageEnhanced.tsx`)
- **Dev + Org Admin**: Full access (edit/connect)
- **Team Lead**: View only
- **Others**: No access

#### 6. Tools Pages
- **Auditor**: View-only mode for Website Checker & PDF Checker
- **All others with access**: Full testing capabilities

### Visual Indicators for Read-Only Mode

#### Banner Component
**New File**: `/components/ReadOnlyBanner.tsx`
```tsx
<Alert className="mb-4 border-amber-500 bg-amber-50">
  <Eye className="h-4 w-4" />
  <AlertTitle>Read-Only Access</AlertTitle>
  <AlertDescription>
    You can view this page but cannot make changes. Contact your administrator for full access.
  </AlertDescription>
</Alert>
```

#### Button States
- Disabled buttons with tooltips explaining why
- Replace "Create" buttons with "Request Access" for no-access users

---

## 📋 Phase 4: Role-Specific Features Summary

### Billing Admin (Your Example)

#### What Billing Admin SEES in Menu:
- ✅ Dashboard A (Executive) - View Only
- ❌ Dashboard B (Operational) - Hidden
- ✅ **Billing** - Full Access (PRIMARY FEATURE)
- ✅ Permissions - View Only
- ✅ Sitemap - View Only
- ✅ Features - View Only
- ✅ Docs - Full Access
- ✅ Profile Settings - Full Access

#### What Billing Admin CANNOT See:
- ❌ Dashboard B
- ❌ All Compliance pages
- ❌ All Tools (Website/PDF/Manual/Audit)
- ❌ Reports
- ❌ Connectors
- ❌ Scan Results

#### Default Landing Page
When Billing Admin logs in → Redirect to `/settings/billing`

#### Page Behavior Examples

**Dashboard A**:
- Can VIEW all data
- Cannot EXPORT data
- Banner: "Read-Only Access"

**Billing Page**:
- Full access to payment methods
- Can update billing info
- Can view invoices and payment history
- Can upgrade/downgrade plans

**Permissions Page**:
- Can VIEW permission matrix
- Cannot EDIT user roles
- Banner: "Read-Only Access"

---

## 📋 Phase 5: Testing & Validation

### Testing Checklist

#### Login Page
- [ ] Two-column layout displays correctly on desktop
- [ ] Stacks properly on mobile/tablet
- [ ] All 7 role buttons visible and functional
- [ ] Each role button logs in correctly

#### Menu Filtering
- [ ] Test each role (7 roles × all menu items)
- [ ] Dropdowns hide when all children hidden
- [ ] Mobile menu matches desktop filtering
- [ ] "View Only" badges display correctly

#### Page-Level Access
- [ ] Billing Admin can access `/settings/billing` but not `/dashboard/operational`
- [ ] Team Member can view Dashboard A but cannot export
- [ ] Auditor has read-only access to reports
- [ ] Developer can access connectors but not compliance pages

#### Visual Indicators
- [ ] Read-only banners display on appropriate pages
- [ ] Disabled buttons have tooltips
- [ ] Access level badges visible in menu

#### Edge Cases
- [ ] User with no permissions redirected properly
- [ ] Dropdown menus hide when empty
- [ ] Mobile navigation respects permissions
- [ ] Direct URL access blocked for no-access routes

---

## 📋 Phase 6: Rollout Order

### Step 1: Login Page Redesign (1-2 hours)
- Redesign LoginPage.tsx with 2-column layout
- Move role buttons to separate card
- Test responsive behavior

### Step 2: Menu Filtering (2-3 hours)
- Update Header.tsx with permission checks
- Add conditional rendering for all menu items
- Test with all 7 roles

### Step 3: Access Level Indicators (1 hour)
- Add "View Only" badges to menu items
- Create ReadOnlyBanner component
- Style disabled buttons

### Step 4: Page-Level Controls (3-4 hours)
- Update high-priority pages (Dashboard, Reports, Billing)
- Add usePagePermissions hook
- Implement read-only modes

### Step 5: Testing & Refinement (2 hours)
- Comprehensive testing with each role
- Fix edge cases
- Validate user experience

---

## 🎨 Design Specifications

### Colors
- **Primary Action**: `#FF6B35` (orange)
- **Brand Blue**: `#1F3A5A`
- **Brand Teal**: `#2DD4BF`
- **View-Only Badge**: `bg-amber-100 text-amber-800`
- **Read-Only Banner**: `bg-amber-50 border-amber-500`

### Typography
- **Role Button Labels**: `text-sm font-medium`
- **Menu Item Labels**: Follow existing Shadcn styles
- **Badge Text**: `text-xs`

### Spacing
- **Login Columns Gap**: `gap-6`
- **Role Button Grid**: `grid-cols-3 gap-3` (desktop), `grid-cols-2 gap-2` (mobile)
- **Banner Margin**: `mb-4`

---

## 📝 Example: Billing Admin Complete Flow

### 1. Login Experience
User clicks "Billing Admin" button on right side of login page
→ Immediately logged in with `role: "billingAdmin"`

### 2. Landing Page
Redirected to `/settings/billing` (their primary page)

### 3. Navigation Menu Shows:
**Desktop Header**:
- Dashboard ▼
  - Dashboard A (Executive) 📊 View Only
- Billing 💳
- Permissions 🔐 View Only
- Sitemap 🗺️ View Only
- Features 👥 View Only
- Docs 📚

**Hidden Items**:
- Dashboard B (Operational)
- Compliance (entire dropdown)
- Tools (entire dropdown)
- Reports
- Connectors

### 4. Page Interactions

**Billing Page** (`/settings/billing`):
- ✅ View payment methods
- ✅ Add/edit payment methods
- ✅ View invoices
- ✅ Download invoices
- ✅ Update billing email
- ✅ Upgrade/downgrade plan

**Dashboard A** (if they navigate there):
- ✅ View all charts and data
- ❌ Export to CSV (button disabled)
- 🔔 Banner: "You are viewing in read-only mode"

**Dashboard B** (if they try to access via URL):
- 🚫 Redirected to NoAccessPage
- Message: "You don't have permission to access this page"

---

## 🚀 Ready to Implement?

Would you like me to proceed with:
1. **Option A**: Implement everything step-by-step (Phases 1-5)
2. **Option B**: Start with Login Page redesign first (Phase 1)
3. **Option C**: Start with Menu Filtering first (Phase 2)
4. **Option D**: Custom approach (tell me what to prioritize)

Please confirm if this plan matches your vision, and I'll begin implementation!
