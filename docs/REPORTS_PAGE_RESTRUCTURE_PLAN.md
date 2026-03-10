# Reports Page Restructure Plan

## 📋 OVERVIEW

Restructure the Reports page with a tabbed interface to separate Overview analytics, Compliance Reports, and Accessibility Reports, addressing the current limitation of showing only accessibility reports.

---

## 🎯 OBJECTIVES

1. **Add Tabbed Navigation** - Organize reports into logical categories
2. **Separate Report Types** - Distinguish between Compliance and Accessibility reports
3. **Improve Filtering** - Add user/group assignment filters
4. **Add Metadata** - Include timestamps and save functionality
5. **Maintain PageHeader** - Keep existing PageHeader component with actions

---

## 📐 NEW TAB STRUCTURE

### Tab 1: Overview (Default)
**Purpose**: High-level analytics and trends across all report types

**Content**:
- **Progress Trends Section** (existing charts):
  - Stats Overview Cards:
    - Average Score (Last 5 Scans)
    - Total Issues (Last 5 Scans)
    - Score Trend (+/- percentage)
    - Status (Improving/Declining indicator)
  - Accessibility Score Over Time (Line Chart)
  - Issues Found Over Time (Area Chart)
  - Download Trend Report button

- **Combined Summary Statistics**:
  - Total Accessibility Reports
  - Total Compliance Reports (HIPAA, SOX, DCAA)
  - Recent Activity Timeline
  - Top Issues by Category

- **Quick Filters** (Apply to all tabs):
  - Date Range selector
  - Assigned To (User/Group filter)
  - Search across all report types

---

### Tab 2: Accessibility Reports
**Purpose**: Web accessibility scan reports (existing functionality)

**Content**:
- **Filter Bar**:
  - Search by URL
  - WCAG Level filter (AA, AAA, All)
  - Status filter (Pass, Warning, Fail, All)
  - Assigned To filter (NEW)
  - Date Range filter (NEW)

- **Reports Table**:
  - Columns:
    - URL/Page
    - Scan Date (with timestamp - NEW)
    - WCAG Level
    - Score
    - Issues Found
    - Status Badge
    - Tester/Assigned To
    - Actions (View, Download, Delete, Save - NEW)
  
- **Saved Reports Section** (NEW):
  - Bookmarked/saved reports for quick access
  - User can save reports for future reference
  - Show saved indicator badge

- **Pagination**: (existing)
  - 10 items per page
  - Next/Previous navigation

---

### Tab 3: Compliance Reports
**Purpose**: Healthcare (HIPAA), Financial (SOX/ITGC), and Workforce (DCAA) compliance reports

**Content**:
- **Filter Bar**:
  - Search by Project/Title
  - Compliance Type filter:
    - HIPAA (Healthcare)
    - SOX/ITGC (Financial)
    - DCAA (Workforce)
    - All
  - Status filter (Compliant, Non-Compliant, In Progress, Review Required)
  - Assigned To filter (NEW)
  - Date Range filter (NEW)

- **Reports Table**:
  - Columns:
    - Project Name
    - Compliance Type (HIPAA/SOX/DCAA badge)
    - Report Date (with timestamp - NEW)
    - Compliance Score/Status
    - Findings Count
    - Risk Level (Critical, High, Medium, Low)
    - Assigned To (User/Group)
    - Actions (View, Download, Delete, Save - NEW)

- **Compliance Report Types**:
  
  **HIPAA Reports**:
  - Evidence Library audit reports
  - HIPAA Gap Analysis reports
  - PHI Security Assessment reports
  - Connector integration audit logs

  **SOX/ITGC Reports**:
  - Internal Controls audit reports
  - SOX Compliance Gap Analysis
  - Financial Systems Security reports
  - Access Control audit reports

  **DCAA Reports**:
  - Timekeeping System audit reports
  - DCAA Compliance Gap Analysis
  - Labor Charging compliance reports
  - Government Contract audit reports

- **Saved Reports Section** (NEW):
  - Bookmarked compliance reports
  - Quick access to frequently reviewed reports

---

## 🔧 NEW FEATURES TO IMPLEMENT

### 1. User/Group Assignment Filtering
**Location**: All tabs
**Features**:
- Filter dropdown: "Assigned To"
  - Show All
  - Assigned to Me
  - My Team
  - Unassigned
  - Specific User (dropdown)
  - Specific Group (dropdown)

**Data Structure Addition**:
```typescript
interface Report {
  // ... existing fields
  assignedTo?: {
    userId: string;
    userName: string;
    userGroup?: string;
  };
  assignedDate?: Date;
}
```

---

### 2. Timestamps Enhancement
**Current**: Shows only date (e.g., "Oct 23, 2025")
**New**: Show full timestamp with time

**Format Options**:
- Relative: "2 hours ago", "3 days ago"
- Absolute: "Oct 23, 2025 at 2:30 PM"
- Toggle between formats

**Data Structure Addition**:
```typescript
interface Report {
  // ... existing fields
  scanDate: string; // Keep for display
  timestamp: Date; // NEW - full datetime
  lastModified?: Date; // NEW - when report was last updated
}
```

---

### 3. Save Reports Feature
**Purpose**: Allow users to bookmark/save reports for quick access

**Features**:
- **Save Button**: Star/bookmark icon in Actions column
- **Saved Indicator**: Badge showing "Saved" status
- **Saved Reports Section**: 
  - Separate section at top of each tab
  - Quick access to saved reports
  - Remove from saved action

**Data Structure Addition**:
```typescript
interface Report {
  // ... existing fields
  isSaved: boolean;
  savedBy?: string[]; // Array of user IDs who saved this report
  savedDate?: Date;
}
```

**UI Elements**:
- Star icon (outline when not saved, filled when saved)
- "Saved Reports" collapsible section
- Count badge showing number of saved reports

---

### 4. Report Type Badge
**Purpose**: Visual indicator of report category

**Badges**:
- **Accessibility**: Blue badge with "WCAG" icon
- **HIPAA**: Purple badge with Shield icon
- **SOX**: Green badge with Dollar icon
- **DCAA**: Orange badge with Clock icon

---

## 📊 MOCK DATA STRUCTURE

### Accessibility Reports (Enhanced)
```typescript
const accessibilityReports = [
  {
    id: 1,
    type: 'accessibility',
    url: "example.com/products",
    scanDate: "Oct 23, 2025",
    timestamp: new Date("2025-10-23T14:30:00"),
    lastModified: new Date("2025-10-23T15:45:00"),
    wcagLevel: "AA",
    score: 92,
    issuesFound: 12,
    status: "Pass",
    tester: "Abel",
    assignedTo: {
      userId: "user-001",
      userName: "Abel Smith",
      userGroup: "QA Team"
    },
    assignedDate: new Date("2025-10-20T09:00:00"),
    isSaved: true,
    savedBy: ["user-001", "user-003"],
    savedDate: new Date("2025-10-23T16:00:00"),
  },
  // ... more reports
];
```

### Compliance Reports (New)
```typescript
const complianceReports = [
  {
    id: 101,
    type: 'compliance',
    complianceType: 'HIPAA',
    projectName: "PatientPortal",
    reportTitle: "HIPAA Gap Analysis - Q4 2025",
    reportDate: "Nov 01, 2025",
    timestamp: new Date("2025-11-01T10:00:00"),
    lastModified: new Date("2025-11-02T14:20:00"),
    complianceScore: 87,
    findingsCount: 8,
    status: "Review Required",
    riskLevel: "Medium",
    assignedTo: {
      userId: "user-002",
      userName: "Carrie Johnson",
      userGroup: "Compliance Team"
    },
    assignedDate: new Date("2025-10-28T09:00:00"),
    isSaved: false,
    evidenceItems: 45,
    controlsTested: 32,
  },
  {
    id: 102,
    type: 'compliance',
    complianceType: 'SOX',
    projectName: "FinanceApp",
    reportTitle: "SOX ITGC Audit - Q4 2025",
    reportDate: "Nov 03, 2025",
    timestamp: new Date("2025-11-03T11:30:00"),
    complianceScore: 94,
    findingsCount: 3,
    status: "Compliant",
    riskLevel: "Low",
    assignedTo: {
      userId: "user-004",
      userName: "Devin Lee",
      userGroup: "Finance Audit"
    },
    assignedDate: new Date("2025-10-30T09:00:00"),
    isSaved: true,
  },
  {
    id: 103,
    type: 'compliance',
    complianceType: 'DCAA',
    projectName: "TimekeepingPro",
    reportTitle: "DCAA Compliance Audit - Oct 2025",
    reportDate: "Oct 28, 2025",
    timestamp: new Date("2025-10-28T13:15:00"),
    complianceScore: 78,
    findingsCount: 12,
    status: "Non-Compliant",
    riskLevel: "High",
    assignedTo: {
      userId: "user-005",
      userName: "KT Williams",
      userGroup: "Contract Compliance"
    },
    assignedDate: new Date("2025-10-25T09:00:00"),
    isSaved: false,
  },
  // ... more compliance reports
];
```

---

## 🎨 UI COMPONENT STRUCTURE

```
ReportsPage
├── PageHeader (existing)
│   ├── Title: "Reports"
│   ├── Description: "View and analyze accessibility scan reports and compliance trends"
│   └── Actions: Export All button
│
├── Main Content Container (max-w-7xl mx-auto px-4 sm:px-6 lg:px-8)
│   │
│   ├── Tabs Component
│   │   ├── TabsList (3 tabs)
│   │   │   ├── Overview
│   │   │   ├── Accessibility Reports (badge with count)
│   │   │   └── Compliance Reports (badge with count)
│   │   │
│   │   ├── TabsContent: Overview
│   │   │   ├── Quick Filters Card (Date Range, Assigned To)
│   │   │   ├── Trend Analysis Card (existing charts)
│   │   │   ├── Combined Summary Stats Cards
│   │   │   └── Recent Activity Timeline
│   │   │
│   │   ├── TabsContent: Accessibility Reports
│   │   │   ├── Saved Reports Section (collapsible)
│   │   │   ├── Filters Bar Card
│   │   │   ├── Reports Table Card
│   │   │   └── Pagination
│   │   │
│   │   └── TabsContent: Compliance Reports
│   │       ├── Saved Reports Section (collapsible)
│   │       ├── Filters Bar Card
│   │       ├── Reports Table Card
│   │       └── Pagination
```

---

## 🔨 IMPLEMENTATION CHECKLIST

### Phase 1: Data Structure & Mock Data
- [ ] Create enhanced `Report` interface with new fields
- [ ] Create `ComplianceReport` interface
- [ ] Add mock accessibility reports with new fields
- [ ] Add mock compliance reports (HIPAA, SOX, DCAA)
- [ ] Create report type constants/enums

### Phase 2: Tabs Implementation
- [ ] Import Tabs components from shadcn/ui
- [ ] Wrap existing content in Tabs structure
- [ ] Create 3 tab triggers (Overview, Accessibility, Compliance)
- [ ] Move existing charts to Overview tab
- [ ] Add report count badges to tab labels

### Phase 3: Overview Tab
- [ ] Keep existing Trend Analysis section
- [ ] Add Combined Summary Stats component
- [ ] Create Recent Activity Timeline component
- [ ] Add Quick Filters section
- [ ] Wire up filters to affect all tabs

### Phase 4: Accessibility Reports Tab
- [ ] Move existing reports table to this tab
- [ ] Add "Assigned To" filter dropdown
- [ ] Add "Date Range" filter
- [ ] Add timestamp display to table
- [ ] Add "Save Report" action button
- [ ] Create Saved Reports section component
- [ ] Update pagination to work within tab

### Phase 5: Compliance Reports Tab (NEW)
- [ ] Create ComplianceReportsTable component
- [ ] Add compliance-specific filters
- [ ] Add compliance type badges (HIPAA, SOX, DCAA)
- [ ] Add risk level indicators
- [ ] Add "Save Report" action button
- [ ] Create Saved Reports section
- [ ] Implement pagination

### Phase 6: New Features
- [ ] Implement Save/Unsave functionality
- [ ] Create SavedReportsSection component
- [ ] Add timestamp formatting utilities
- [ ] Implement Assigned To filtering logic
- [ ] Add Date Range picker component
- [ ] Create export functions for each report type

### Phase 7: Polish & Testing
- [ ] Ensure all cards have white backgrounds & grey borders
- [ ] Test tab navigation
- [ ] Test all filters work correctly
- [ ] Verify pagination works in all tabs
- [ ] Test save/unsave functionality
- [ ] Verify responsive design on mobile
- [ ] Add loading states
- [ ] Add empty states for each tab

---

## 🎯 SUCCESS CRITERIA

1. ✅ Reports page has 3 working tabs
2. ✅ Overview tab shows analytics charts and summary stats
3. ✅ Accessibility Reports tab shows existing scan reports with enhancements
4. ✅ Compliance Reports tab shows HIPAA, SOX, and DCAA reports
5. ✅ Users can filter reports by assignment (Me, Team, User, Group)
6. ✅ Reports display full timestamps, not just dates
7. ✅ Users can save/bookmark reports for quick access
8. ✅ Saved reports appear in dedicated section
9. ✅ All filters work correctly across tabs
10. ✅ Pagination works independently for each tab
11. ✅ Export functionality works for each report type
12. ✅ Consistent white cards with grey borders throughout

---

## 📝 NOTES

- Keep existing ReportDetailPage component for viewing individual reports
- Maintain current button hierarchy (Primary Blue for main actions)
- Use existing PageHeader component pattern
- Follow standard page width (`max-w-7xl`) for content
- Ensure all new components follow the existing design system
- Add proper TypeScript types for all new interfaces
- Use existing toast notifications for user feedback
- Consider adding keyboard navigation for tabs (already built into shadcn/ui Tabs)

---

## 🔄 FUTURE ENHANCEMENTS (Post-MVP)

1. Advanced filtering with multiple criteria combination
2. Custom report scheduling and automated generation
3. Report comparison view (side-by-side)
4. Export reports in multiple formats (PDF, Excel, JSON)
5. Report sharing with team members
6. Comments/annotations on reports
7. Report versioning and history
8. Bulk actions (delete, export, assign multiple reports)
9. Dashboard widgets showing key metrics
10. Integration with notification system for new reports

---

**Document Version**: 1.0  
**Last Updated**: Current Session  
**Status**: Ready for Implementation
