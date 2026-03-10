# Pages Still Needing PageHeader Implementation

## ✅ Already Completed (7 pages)
1. ✅ SuperAdminDashboard.tsx
2. ✅ BillingDashboard.tsx
3. ✅ ComplianceOfficerDashboard.tsx
4. ✅ AccessibilityDashboard.tsx
5. ✅ ProjectsPage.tsx
6. ✅ UIComponentShowcase.tsx (showcase)
7. ✅ PageHeaderShowcase.tsx (showcase)

---

## 🔴 HIGH PRIORITY - Need PageHeader ASAP (12 pages)

### User Management & Settings
1. **UserManagementPage.tsx** - User management table
2. **TeamManagementPage.tsx** - Team management 
3. **ProfileSettingsPage.tsx** - User profile settings with tabs
4. **WorkspaceSettingsPage.tsx** - Workspace settings
5. **SettingsPage.tsx** - General settings with tabs

### Tools & Testing
6. **ManualCheckPage.tsx** - Manual accessibility testing
7. **PDFCheckPage.tsx** - PDF checker tool
8. **ConnectorsPageEnhanced.tsx** - Integrations & connectors

### Reporting
9. **ReportsPage.tsx** - Reports listing and filters
10. **ScanResultsPage.tsx** - Scan results detail
11. **ReportDetailPage.tsx** - Individual report detail
12. **AccessibilityAuditPage.tsx** - Audit report page

---

## 🟡 MEDIUM PRIORITY - Important Pages (8 pages)

### Compliance & Documentation  
13. **ComplianceLandingPage.tsx** - Compliance hub
14. **ComplianceHealthcarePage.tsx** - HIPAA compliance
15. **ComplianceWorkforcePage.tsx** - Workforce compliance
16. **DocsPage.tsx** - Documentation
17. **AcademyPage.tsx** - Training/academy

### Admin & Configuration
18. **PermissionsPage.tsx** - Permission matrix
19. **RoleAccessPage.tsx** - Role access control
20. **BillingPage.tsx** - Billing & invoices

---

## 🟢 LOW PRIORITY - Secondary Pages (4 pages)

21. **SitemapPage.tsx** - Sitemap navigation
22. **InfoPage.tsx** - Info/about page
23. **PDFScanDetailPage.tsx** - PDF scan detail view
24. **UserFlowsPage.tsx** - User flows (if used)

---

## ❌ Pages That DON'T Need PageHeader

These are special pages with their own layouts:
- **LandingPage.tsx** - Marketing landing page
- **LoginPage.tsx** - Login form
- **OrgAdminLoginPage.tsx** - Admin login
- **BillingAdminLoginPage.tsx** - Billing admin login
- **RoleSelectionPage.tsx** - Role picker
- **OTPVerificationPage.tsx** - OTP entry
- **PaymentGatewayPage.tsx** - Payment flow
- **NoAccessPage.tsx** - Access denied
- **PageHeader.tsx** - The component itself
- **PageHeaderExamples.tsx** - Example/demo page

---

## 📊 Implementation Priority Queue

### Batch 1 - Critical User Pages (5 pages - ~90 min)
1. ReportsPage.tsx
2. UserManagementPage.tsx
3. TeamManagementPage.tsx
4. ProfileSettingsPage.tsx
5. SettingsPage.tsx

### Batch 2 - Core Tools (4 pages - ~60 min)
6. ManualCheckPage.tsx
7. PDFCheckPage.tsx
8. ConnectorsPageEnhanced.tsx
9. AccessibilityAuditPage.tsx

### Batch 3 - Detail Views (3 pages - ~45 min)
10. ScanResultsPage.tsx
11. ReportDetailPage.tsx
12. PDFScanDetailPage.tsx

### Batch 4 - Compliance Pages (3 pages - ~45 min)
13. ComplianceLandingPage.tsx
14. ComplianceHealthcarePage.tsx
15. ComplianceWorkforcePage.tsx

### Batch 5 - Admin & Config (5 pages - ~75 min)
16. WorkspaceSettingsPage.tsx
17. PermissionsPage.tsx
18. RoleAccessPage.tsx
19. BillingPage.tsx
20. UserFlowsPage.tsx

### Batch 6 - Documentation (4 pages - ~60 min)
21. DocsPage.tsx
22. AcademyPage.tsx
23. SitemapPage.tsx
24. InfoPage.tsx

---

## 🎯 Total Remaining

**Total Pages Needing PageHeader**: 24 pages
**Estimated Total Time**: ~6 hours for all batches

---

## 📝 Standard Implementation Pattern

For each page, follow these steps:

### 1. Add Import
```tsx
import { PageHeader } from "./PageHeader";
```

### 2. Find and Remove Old Header
Look for patterns like:
```tsx
{/* OLD - REMOVE */}
<div className="mb-8">
  <h1 className="text-3xl...">Title</h1>
  <p className="text-lg...">Description</p>
</div>
```

### 3. Add PageHeader Component
```tsx
<PageHeader
  title="Page Title"
  description="Page description"
  actions={<Button>Optional Action</Button>}
/>
```

### 4. Wrap Content in Container
```tsx
export function PageName() {
  return (
    <>
      <PageHeader ... />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Page content */}
      </div>
    </>
  );
}
```

---

## ✅ Quick Checklist Per Page

- [ ] Import PageHeader
- [ ] Remove old header div/markup
- [ ] Add PageHeader component
- [ ] Wrap content in max-w-7xl container
- [ ] Move action buttons to PageHeader actions prop
- [ ] Test responsive layout
- [ ] Verify dark mode
- [ ] Check alignment with Header navigation
