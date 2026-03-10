# PageHeader Component Rollout Plan

## Overview
This document outlines the plan to apply the standardized PageHeader component across all pages in the Ablefield application.

## PageHeader Variations Available
1. **Basic**: Title only
2. **Basic with Description**: Title + description
3. **With Actions**: Title + description + action buttons
4. **With Breadcrumb**: Breadcrumb + title + description + actions
5. **With Tabs**: Title + description + tabs
6. **Full Featured**: Breadcrumb + title + description + actions + tabs

---

## Implementation Plan by Category

### ✅ Already Completed (2 pages)
- [x] SuperAdminDashboard.tsx - With Actions
- [x] BillingDashboard.tsx - With Actions

---

### 🔵 Admin & Management Pages (8 pages)

#### 1. UserManagementPageWithTabs.tsx
- **Variation**: With Tabs
- **Title**: "User Management"
- **Description**: "Manage users, teams, and access permissions across your organization"
- **Tabs**: Users | Teams | Roles
- **Actions**: + Invite User

#### 2. TeamManagementPage.tsx
- **Variation**: With Actions
- **Title**: "Team Management"
- **Description**: "Organize users into teams and manage team permissions"
- **Actions**: + Create Team

#### 3. OrgTreeView.tsx
- **Variation**: With Actions
- **Title**: "Organization Structure"
- **Description**: "Visualize and manage your organizational hierarchy"
- **Actions**: Expand All, Collapse All

#### 4. PermissionsPage.tsx
- **Variation**: Basic with Description
- **Title**: "Role Permissions"
- **Description**: "View and manage permission settings for each role in the system"

#### 5. RoleAccessPage.tsx
- **Variation**: Basic with Description
- **Title**: "Role Access Control"
- **Description**: "Define what each role can access within the application"

#### 6. FeatureFlagsPage.tsx
- **Variation**: With Actions
- **Title**: "Feature Flags"
- **Description**: "Enable or disable features across the platform"
- **Actions**: Reset All

#### 7. AuditLogPage.tsx
- **Variation**: With Actions
- **Title**: "Audit Log"
- **Description**: "Track all user actions and system events for compliance and security"
- **Actions**: Export Log

#### 8. PHIPolicyPage.tsx
- **Variation**: With Actions
- **Title**: "PHI Policy Management"
- **Description**: "Configure Protected Health Information handling policies and data retention rules"
- **Actions**: Save Changes

---

### 🏥 Healthcare Compliance Pages (3 pages)

#### 9. ComplianceHealthcarePage.tsx
- **Variation**: With Tabs
- **Title**: "Healthcare Compliance (HIPAA)"
- **Description**: "Manage HIPAA compliance with AI-generated policies and evidence tracking"
- **Tabs**: Dashboard | Evidence Library | Policy Advisor | Reports | Settings

#### 10. HealthcareAuditReports.tsx
- **Variation**: With Breadcrumb
- **Breadcrumb**: Compliance > Healthcare
- **Title**: "HIPAA Audit Reports"
- **Description**: "Generate and review audit-ready reports for HIPAA compliance"
- **Actions**: + Generate Report

#### 11. EvidenceLibrary.tsx (when used standalone)
- **Variation**: With Breadcrumb
- **Breadcrumb**: Compliance > Healthcare
- **Title**: "Evidence Library"
- **Description**: "Manage evidence documentation for regulatory audits"
- **Actions**: + Add Evidence

---

### 💼 Financial Compliance Pages (3 pages)

#### 12. ComplianceFinancialsPage.tsx
- **Variation**: With Tabs
- **Title**: "Financial Compliance (SOX)"
- **Description**: "Navigate SOX IT General Controls with automated policy advisors"
- **Tabs**: Dashboard | Evidence Library | Policy Advisor | Reports | Settings

#### 13. FinancialAuditReports.tsx
- **Variation**: With Breadcrumb
- **Breadcrumb**: Compliance > Financial
- **Title**: "SOX Audit Reports"
- **Description**: "Review and generate SOX IT General Controls audit reports"
- **Actions**: + Generate Report

#### 14. FinancialAuditReportsArchive.tsx
- **Variation**: With Breadcrumb
- **Breadcrumb**: Compliance > Financial > Audit Reports
- **Title**: "Report Archive"
- **Description**: "Access historical SOX audit reports and documentation"
- **Actions**: Filter, Export

---

### 👷 Workforce Compliance Pages (2 pages)

#### 15. ComplianceWorkforcePage.tsx
- **Variation**: With Tabs
- **Title**: "Workforce Compliance (DCAA)"
- **Description**: "Ensure DCAA compliance with timekeeping verification and audit documentation"
- **Tabs**: Dashboard | Evidence Library | Policy Advisor | Reports | Settings

#### 16. WorkforceReadinessReports.tsx
- **Variation**: With Breadcrumb
- **Breadcrumb**: Compliance > Workforce
- **Title**: "DCAA Readiness Reports"
- **Description**: "Track workforce compliance and generate DCAA audit reports"
- **Actions**: + Generate Report

---

### 🎯 Compliance Officer & General (3 pages)

#### 17. ComplianceOfficerDashboard.tsx
- **Variation**: With Actions
- **Title**: "Compliance Officer Dashboard"
- **Description**: "Monitor compliance status across all regulatory frameworks"
- **Actions**: View All Reports

#### 18. ComplianceLandingPage.tsx
- **Variation**: Basic with Description
- **Title**: "Compliance Center"
- **Description**: "Choose your compliance framework to begin managing regulatory requirements"

#### 19. PolicyAdvisor.tsx (when used standalone)
- **Variation**: With Breadcrumb
- **Breadcrumb**: Compliance > [Framework]
- **Title**: "AI Policy Advisor"
- **Description**: "Generate compliance policies using AI-driven recommendations"
- **Actions**: Generate Policy

---

### ♿ Accessibility Pages (6 pages)

#### 20. AccessibilityDashboard.tsx
- **Variation**: With Actions
- **Title**: "Accessibility Dashboard"
- **Description**: "Monitor WCAG compliance across all your digital properties"
- **Actions**: Start New Scan

#### 21. AccessibilityAuditPage.tsx
- **Variation**: With Breadcrumb
- **Title**: "Accessibility Audit"
- **Description**: "Comprehensive WCAG compliance audit results and recommendations"
- **Breadcrumb**: Accessibility > Audits

#### 22. AccessibilitySettings.tsx
- **Variation**: With Tabs
- **Title**: "Accessibility Settings"
- **Description**: "Configure scanning preferences and compliance standards"
- **Tabs**: General | WCAG Standards | Notifications

#### 23. ManualCheckPage.tsx
- **Variation**: With Tabs
- **Title**: "Manual Testing"
- **Description**: "Record manual accessibility checks with evidence and tester notes"
- **Tabs**: New Check | Saved Records | JAWS Import

#### 24. PDFCheckPage.tsx
- **Variation**: With Tabs
- **Title**: "PDF Accessibility Checker"
- **Description**: "Scan PDF documents for accessibility compliance and remediation guidance"
- **Tabs**: Scan | Results | Standards | Analytics

#### 25. PDFScanDetailPage.tsx
- **Variation**: With Breadcrumb
- **Breadcrumb**: Tools > PDF Checker > Scans
- **Title**: "PDF Scan Details"
- **Description**: "Detailed accessibility analysis and remediation recommendations"
- **Actions**: Export Report, Re-scan

---

### 📊 Reports & Results Pages (4 pages)

#### 26. ReportsPage.tsx
- **Variation**: With Actions
- **Title**: "Reports"
- **Description**: "Access all generated compliance and accessibility reports"
- **Actions**: + Generate Report, Filter

#### 27. ReportDetailPage.tsx
- **Variation**: With Breadcrumb
- **Breadcrumb**: Reports > [Report Name]
- **Title**: [Dynamic Report Name]
- **Description**: [Dynamic based on report type]
- **Actions**: Export, Share, Email

#### 28. ScanResultsPage.tsx
- **Variation**: With Breadcrumb
- **Breadcrumb**: Scans > [Scan ID]
- **Title**: "Scan Results"
- **Description**: "Detailed WCAG compliance findings and remediation guidance"
- **Actions**: Export, Re-scan

#### 29. ResultsPage.tsx (nested component)
- **Variation**: With Breadcrumb
- **Breadcrumb**: Scans > Results
- **Title**: "Scan Results"
- **Description**: "View and filter accessibility issues discovered in your scan"
- **Actions**: Export, Filter

---

### 🔧 Projects & Settings Pages (5 pages)

#### 30. ProjectsPage.tsx
- **Variation**: With Actions
- **Title**: "Projects"
- **Description**: "Manage your projects and organize compliance scans by project"
- **Actions**: + New Project

#### 31. SettingsPage.tsx
- **Variation**: With Tabs
- **Title**: "Settings"
- **Description**: "Configure your application preferences and account settings"
- **Tabs**: General | Notifications | API | Integrations

#### 32. ProfileSettingsPage.tsx
- **Variation**: With Tabs
- **Title**: "Profile Settings"
- **Description**: "Manage your profile information and preferences"
- **Tabs**: Profile | Security | Notifications | Preferences

#### 33. WorkspaceSettingsPage.tsx
- **Variation**: With Tabs
- **Title**: "Workspace Settings"
- **Description**: "Configure workspace-wide settings and preferences"
- **Tabs**: General | Members | Billing | Security

#### 34. SitemapPage.tsx
- **Variation**: Basic with Description
- **Title**: "Sitemap"
- **Description**: "Navigate through all available pages and features"

---

### 💰 Billing Pages (1 page)

#### 35. BillingPage.tsx
- **Variation**: With Tabs
- **Title**: "Billing & Subscription"
- **Description**: "Manage your subscription, payment methods, and usage"
- **Tabs**: Overview | Plans | Payment Methods | Invoices

---

### 🔌 Integrations & Connectors (1 page)

#### 36. ConnectorsPageEnhanced.tsx
- **Variation**: With Actions
- **Title**: "Integrations"
- **Description**: "Connect your compliance tools and external data sources"
- **Actions**: + Request Integration

---

### 📚 Academy & Learning (3 pages)

#### 37. AcademyPage.tsx
- **Variation**: With Tabs
- **Title**: "Compliance Academy"
- **Description**: "Learn about accessibility and compliance best practices"
- **Tabs**: Courses | Certificates | Resources

#### 38. CertificatesPage.tsx
- **Variation**: With Breadcrumb
- **Breadcrumb**: Academy > Certificates
- **Title**: "My Certificates"
- **Description**: "View and download your earned compliance certificates"

#### 39. CourseDetailPage.tsx
- **Variation**: With Breadcrumb
- **Breadcrumb**: Academy > Courses > [Course Name]
- **Title**: [Dynamic Course Name]
- **Description**: [Dynamic Course Description]
- **Actions**: Continue Learning, Mark Complete

---

### 📖 Documentation & Info (2 pages)

#### 40. DocsPage.tsx
- **Variation**: With Tabs
- **Title**: "Documentation"
- **Description**: "API documentation, guides, and technical resources"
- **Tabs**: Getting Started | API Reference | Guides | Examples

#### 41. InfoPage.tsx
- **Variation**: Basic with Description
- **Title**: "Information"
- **Description**: "Learn more about the platform and available features"

---

## Implementation Priority

### Phase 1: High-Traffic User Pages (Priority 1) - 10 pages
1. AccessibilityDashboard.tsx
2. ProjectsPage.tsx
3. ReportsPage.tsx
4. UserManagementPageWithTabs.tsx
5. ProfileSettingsPage.tsx
6. ManualCheckPage.tsx
7. PDFCheckPage.tsx
8. ConnectorsPageEnhanced.tsx
9. SettingsPage.tsx
10. ComplianceOfficerDashboard.tsx

### Phase 2: Compliance Framework Pages (Priority 2) - 9 pages
11. ComplianceHealthcarePage.tsx
12. ComplianceFinancialsPage.tsx
13. ComplianceWorkforcePage.tsx
14. HealthcareAuditReports.tsx
15. FinancialAuditReports.tsx
16. WorkforceReadinessReports.tsx
17. EvidenceLibrary.tsx
18. PolicyAdvisor.tsx
19. ComplianceLandingPage.tsx

### Phase 3: Admin & Management (Priority 3) - 7 pages
20. TeamManagementPage.tsx
21. OrgTreeView.tsx
22. PermissionsPage.tsx
23. RoleAccessPage.tsx
24. FeatureFlagsPage.tsx
25. AuditLogPage.tsx
26. PHIPolicyPage.tsx

### Phase 4: Secondary Pages (Priority 4) - 14 pages
27. AccessibilityAuditPage.tsx
28. AccessibilitySettings.tsx
29. PDFScanDetailPage.tsx
30. ScanResultsPage.tsx
31. ResultsPage.tsx
32. ReportDetailPage.tsx
33. BillingPage.tsx
34. WorkspaceSettingsPage.tsx
35. AcademyPage.tsx
36. CertificatesPage.tsx
37. CourseDetailPage.tsx
38. DocsPage.tsx
39. InfoPage.tsx
40. SitemapPage.tsx
41. FinancialAuditReportsArchive.tsx

---

## Technical Implementation Notes

### Standard Import
```tsx
import { PageHeader } from "./PageHeader";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "./ui/breadcrumb";
import { Tabs, TabsList, TabsTrigger } from "./ui/tabs";
import { Button } from "./ui/button";
```

### Breadcrumb Pattern
```tsx
<PageHeader
  breadcrumb={
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/parent">Parent</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Current Page</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  }
  title="Page Title"
  description="Description"
/>
```

### Actions Pattern
```tsx
<PageHeader
  title="Page Title"
  description="Description"
  actions={
    <>
      <Button variant="outline">Secondary Action</Button>
      <Button>Primary Action</Button>
    </>
  }
/>
```

### Tabs Pattern
```tsx
<PageHeader
  title="Page Title"
  description="Description"
  tabs={
    <Tabs value={activeTab} onValueChange={setActiveTab}>
      <TabsList>
        <TabsTrigger value="tab1">Tab 1</TabsTrigger>
        <TabsTrigger value="tab2">Tab 2</TabsTrigger>
      </TabsList>
    </Tabs>
  }
/>
```

---

## Total Pages: 41 pages
- ✅ Completed: 2
- 🔄 Remaining: 39

## Estimated Time
- Phase 1: ~2-3 hours (10 pages × 15 min)
- Phase 2: ~2 hours (9 pages × 15 min)
- Phase 3: ~1.5 hours (7 pages × 13 min)
- Phase 4: ~3 hours (14 pages × 13 min)
- **Total: ~8-10 hours**
