# UI Component Improvement Plan

## 📋 Overview
This document outlines the comprehensive plan to standardize button hierarchy, badge styling, input fields, and component sizes across the entire Ablefield Web Accessibility Checker application.

---

## 🎨 Button Hierarchy & Classification

### 1. **CTA Button (Orange #FF6B35)** - RESTRICTED USE ONLY
**Usage:** Landing page hero sections, primary conversion points
**Locations to KEEP:**
- ✅ Landing page hero section (HeroSection.tsx)
- ✅ Website Scan page - "Scan Website" button (ScannerForm.tsx)
- ✅ Manual Entry Page - "Save Manual Check" button (ManualCheckFormTab.tsx)
- ✅ PDF Scan - "Scan PDF" button (PDFScanTab.tsx)
- ✅ JAWS Import - "Upload" button (JawsImportTab.tsx)

**Locations to CHANGE (currently using orange, should be Primary Blue or Secondary Teal):**
- ❌ AcademyPage.tsx - "Start Module" button → Change to Primary Blue
- ❌ BillingPricingPlans.tsx - Tier CTA buttons → Change to Primary Blue
- ❌ BookDemoDialog.tsx - Submit button → Change to Primary Blue
- ❌ ComplianceFinancialsPage.tsx - "Add Control", "Run Access Review" → Change to Primary Blue
- ❌ ComplianceHealthcarePage.tsx - "Add BAA" button → Change to Primary Blue
- ❌ ComplianceWorkforcePage.tsx - "Generate Compliance Matrix" → Change to Primary Blue
- ❌ ComplianceDashboardLayout.tsx - "Generate Report" → Change to Primary Blue
- ❌ ConnectorsPageEnhanced.tsx - "Buy Addon" buttons → Change to Primary Blue
- ❌ EditManualRecordSheet.tsx - "Save Changes" → Change to Primary Blue
- ❌ EvidenceLibrary.tsx - "Upload Evidence" → Change to Primary Blue
- ❌ FinancialAuditReports.tsx - "Generate Report" → Change to Primary Blue
- ❌ FinancialAuditReportsArchive.tsx - "Generate Report" → Change to Primary Blue
- ❌ HealthcareAuditReports.tsx - "Generate Report" → Change to Primary Blue
- ❌ PaymentDialog.tsx - Payment submit → Change to Primary Blue
- ❌ PaymentGatewayPage.tsx - Payment submit → Change to Primary Blue
- ❌ PolicyAdvisor.tsx - "Generate Policy" → Change to Primary Blue
- ❌ PurchaseAddonDialog.tsx - Purchase button → Change to Primary Blue
- ❌ RequestIntegrationDialog.tsx - Submit button → Change to Primary Blue
- ❌ WorkforceReadinessReports.tsx - "Generate Report" → Change to Primary Blue
- ❌ academy/CertificatesPage.tsx - "Start Course" → Change to Primary Blue
- ❌ academy/CourseDetailPage.tsx - "Download Certificate" → Change to Primary Blue
- ❌ landing/CIOSnapshotCard.tsx - CTA button → Keep Orange (landing page)
- ❌ PDFScanDetailPage.tsx - "Download Report" → Change to Primary Blue

**Total Files to Update:** 24 files

---

### 2. **Primary Button (Brand Blue #1e3a8a)**
**Usage:** Main actions throughout the application
**Current Implementation:** `bg-brand-blue hover:bg-brand-blue/90 text-white`
**Locations (Sample - already correct):**
- ✅ Header.tsx - Various action buttons
- ✅ ProjectsPage.tsx - "Create Project"
- ✅ WorkspaceSettingsPage.tsx - Save buttons
- ✅ UserManagementPageWithTabs.tsx - "Add User"
- ✅ PolicyAdvisor.tsx - "Apply Remediation"
- ✅ AcademyPage.tsx - "Contact Support"
- ✅ DocsPage.tsx - "Contact Support"
- ✅ PricingPage.tsx - "Schedule a Call"

**Standard Sizes:**
- Small: `h-8` (32px)
- Default: `h-10` (40px)
- Large: `h-12` (48px)
- Extra Large: `h-14` (56px)

---

### 3. **Secondary Button (Teal #0d9488)** - NEEDS IMPLEMENTATION
**Usage:** Secondary actions, alternative options
**New Implementation:** `bg-brand-teal hover:bg-brand-teal/90 text-white`

**Current Locations (already using teal correctly):**
- ✅ UserManagementPageWithTabs.tsx - "Add User", "Add Team"
- ✅ BillingAdminLoginPage.tsx - Login button
- ✅ LoginPage.tsx - Login button
- ✅ OrgAdminLoginPage.tsx - Login button
- ✅ ProfileSettingsPage.tsx - Save buttons
- ✅ BillingPage.tsx - "Add Connector" buttons
- ✅ ComplianceOfficerDashboard.tsx - Action buttons
- ✅ FeatureFlagsPage.tsx - "Save Changes"
- ✅ PHIPolicyPage.tsx - "Save Changes"
- ✅ PurchaseScanCreditsDialog.tsx - Purchase button

**Standard Sizes:** Same as Primary Button

---

### 4. **Outline Buttons**
**Usage:** Tertiary actions, less emphasis
**Current Implementation Issues:** Inconsistent border thickness and hover states

**New Standard:**
- Blue Outline: `variant="outline" className="border border-brand-blue text-brand-blue hover:bg-brand-blue hover:text-white"`
- Teal Outline: `variant="outline" className="border border-brand-teal text-brand-teal hover:bg-brand-teal hover:text-white"`
- Default: `variant="outline"` (uses gray)

**Locations Using Outline (need consistency check):**
- AuditLogPage.tsx - Export buttons (teal outline)
- BillingDashboard.tsx - Action buttons (teal outline)
- PDFScanDetailPage.tsx - Secondary action (teal outline)
- ReportsPage.tsx - Export buttons (teal outline)
- SavedRecordsTable.tsx - Download button (teal outline)
- JawsImportTab.tsx - Download template (teal outline)
- ProfileSettingsPage.tsx - Logout (teal outline)
- ComplianceWorkforcePage.tsx - "View Detailed Breakdown"
- healthcare/SafeguardsTabsView.tsx - Download
- results/IssueDetailDrawer.tsx - Actions
- sox/AccessReviewPanel.tsx - Actions

**Total Files to Review:** ~15 files

---

### 5. **Ghost/Tertiary Buttons**
**Usage:** Minimal emphasis, icon buttons, menu items
**Current Implementation:** `variant="ghost"` - CORRECT

**Locations (already correct):**
- Header.tsx - Menu triggers
- ProjectsPage.tsx - Menu icons
- WorkspaceSettingsPage.tsx - Action menus
- ComplianceSidebar.tsx - Navigation items (when not active)
- Various icon-only buttons

**No changes needed** - Ghost buttons are correctly implemented

---

### 6. **Destructive Buttons**
**Usage:** Delete, remove, dangerous actions
**Current Implementation:** `variant="destructive"` or custom red styling
**No changes needed** - Keep as is

---

### 7. **Link Buttons**
**Usage:** Text links that look like buttons
**Current Issue:** Multiple inconsistent styles

**New Standard (choose ONE):**
- With icon: `variant="link" className="text-brand-blue hover:text-brand-teal gap-2"`

**Locations to Standardize:**
- UIComponentShowcase.tsx - Example link buttons
- Various "Learn more" links
- "View all" links

**Total Files:** ~8 files

---

## 🏷️ Badge Improvements

### Risk Level Badges
**Current:** Various capitalizations (high, MEDIUM, Low)
**New Standard:** "High", "Medium", "Low" (Title Case)

**Locations to Update:**
- UIComponentShowcase.tsx - Badge examples
- ScanResultsPage.tsx - Issue badges
- ComplianceFinancialsPage.tsx - Risk indicators
- ComplianceHealthcarePage.tsx - Risk levels
- ComplianceWorkforcePage.tsx - Risk indicators
- Any component displaying risk levels

**Total Files:** ~10 files

---

## 📝 Input Field Improvements

### Current Issue
- Normal state and focus state use different designs
- Need consistency with textarea

### New Standard
**Normal State:** Current style (as is)
```tsx
className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2"
```

**Focus State:** Match textarea (teal border, no double border)
```tsx
focus-visible:outline-none focus-visible:border-brand-teal focus-visible:ring-0
```

**Locations Using Input:**
- All form components across the app
- LoginPage.tsx
- ProfileSettingsPage.tsx
- WorkspaceSettingsPage.tsx
- BookDemoDialog.tsx
- RequestIntegrationDialog.tsx
- Manual entry forms
- Settings pages

**Total Files:** ~30+ files

---

## 📏 Button Size Standards (Following Tailwind/React Guidelines)

### Height Standards
- **Extra Small:** `h-6` (24px) - Rare use
- **Small:** `h-8` (32px) - Compact areas
- **Default:** `h-10` (40px) - Standard button
- **Medium:** `h-11` (44px) - Slightly larger
- **Large:** `h-12` (48px) - Prominent actions
- **Extra Large:** `h-14` (56px) - Hero CTAs

### Width Standards
- **Icon Only:** `w-8`, `w-10`, `w-12` (matches height)
- **Auto Width:** `w-auto` with `px-4`, `px-6`, `px-8`
- **Full Width:** `w-full`
- **Fixed Width:** `min-w-[100px]`, `min-w-[150px]`

### Current Button Component Sizes
Update `/components/ui/button.tsx` variants:
```tsx
size: {
  sm: "h-8 px-3 text-xs",      // 32px height
  default: "h-10 px-4 py-2",    // 40px height
  lg: "h-12 px-8",              // 48px height
  icon: "h-10 w-10",            // 40px square
}
```

---

## 📋 Implementation Checklist

### Phase 1: Button Hierarchy (Priority: HIGH)
- [ ] Update UIComponentShowcase.tsx with correct categories
- [ ] Change 24 files from Orange CTA to Primary Blue
- [ ] Verify all Primary Blue buttons use consistent styling
- [ ] Verify all Secondary Teal buttons use consistent styling
- [ ] Standardize all Outline buttons to 1px border
- [ ] Standardize all Link buttons to single style

### Phase 2: Button Sizes (Priority: HIGH)
- [ ] Update button.tsx size variants
- [ ] Audit all button sizes across app
- [ ] Replace custom heights with standard sizes
- [ ] Ensure icon buttons are square (h-10 w-10)

### Phase 3: Input Fields (Priority: MEDIUM)
- [ ] Update input.tsx with consistent focus state
- [ ] Verify textarea focus matches input focus
- [ ] Test all form components
- [ ] Update UIComponentShowcase.tsx examples

### Phase 4: Badges (Priority: LOW)
- [ ] Update all risk badges to Title Case
- [ ] Standardize badge sizes
- [ ] Update UIComponentShowcase.tsx examples

### Phase 5: Documentation (Priority: LOW)
- [ ] Update UIComponentShowcase.tsx as source of truth
- [ ] Add usage guidelines
- [ ] Create visual examples

---

## 🎯 Summary of Changes

| Component Type | Files to Update | Complexity |
|---------------|----------------|------------|
| CTA Buttons (Orange → Blue) | 24 | Medium |
| Outline Buttons (1px border) | 15 | Low |
| Link Buttons (standardize) | 8 | Low |
| Risk Badges (Title Case) | 10 | Low |
| Input Focus States | 30+ | Medium |
| Button Sizes | All button files | High |

**Total Estimated Files:** ~90+ files
**Estimated Time:** 3-4 hours for complete implementation

---

## 📌 Notes

1. **CTA Button (Orange)** should be rare - only 5 locations in entire app
2. **Primary Blue** is the new standard for most action buttons
3. **Secondary Teal** for alternative/secondary actions
4. All outline buttons must have exactly **1px border**
5. Button heights must follow standard scale: 24, 32, 40, 44, 48, 56px
6. Input focus states must match textarea (teal border, no ring)
7. Risk badges must always be Title Case: "High", "Medium", "Low"

---

*Last Updated: Generated for Ablefield Web Accessibility Checker*
