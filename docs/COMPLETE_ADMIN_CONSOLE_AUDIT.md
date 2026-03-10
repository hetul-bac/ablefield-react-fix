# Complete Admin Console Features Audit & Implementation Plan

## Comprehensive Status Review - All 6 Admin Console Sections

---

# 1. USERS & ROLES (Admin Nav) ✅ 85% Complete

## ✅ FULLY IMPLEMENTED

### 1.1 Create/Delete Users
- **Status**: ✅ FULLY IMPLEMENTED
- **File**: `UserManagementPage.tsx`
- **Lines**: 279-323 (Create), 342-353 (Delete)
- **Features**:
  - Full add user dialog with form validation
  - Delete with confirmation
  - Toast notifications
  - Role and status assignment

### 1.2 Assign Roles/Groups
- **Status**: ✅ FULLY IMPLEMENTED
- **File**: `UserManagementPage.tsx`
- **Lines**: 566-588, 790-801
- **Features**:
  - 7 roles supported (orgAdmin, billingAdmin, teamLead, teamMember, compliance, auditor, dev)
  - Individual role assignment
  - Bulk role change
  - Role filtering

### 1.3 View Seat Usage (User Management Page)
- **Status**: ✅ FULLY IMPLEMENTED
- **File**: `UserManagementPage.tsx`
- **Lines**: 667-714
- **Features**:
  - Seat usage card with progress bar
  - Total, used, available seats
  - Licensed vs Trial seat breakdown
  - Color-coded availability badge
  - "Manage Seats" button → Billing

### 1.4 Enforce Seat Limits When Adding Users
- **Status**: ✅ FULLY IMPLEMENTED
- **File**: `UserManagementPage.tsx`
- **Lines**: 280-291
- **Features**:
  - Pre-validation before user creation
  - Error toast when limit reached
  - Upgrade CTA with navigation to billing

### 1.5 Team Assignment (in User Management)
- **Status**: ✅ FULLY IMPLEMENTED
- **File**: `UserManagementPage.tsx`
- **Lines**: 590-626, 409-422
- **Features**:
  - Multi-team selection via checkboxes
  - Available in both Add and Edit dialogs
  - Bulk team assignment

### 1.6 Bulk Actions
- **Status**: ✅ FULLY IMPLEMENTED
- **File**: `UserManagementPage.tsx`
- **Lines**: 766-833
- **Features**:
  - Bulk selection mode
  - Select all/deselect all
  - Bulk role change
  - Bulk team assignment
  - Bulk deactivate

## ⚠️ PARTIALLY IMPLEMENTED

### 1.7 Bulk Upload (Users)
- **Status**: ⚠️ PARTIAL - Export exists, Import missing
- **File**: `UserManagementPage.tsx`
- **Lines**: 490-497 (Export button), 462-467 (handleExportUsers)
- **What's Missing**:
  - ❌ No CSV upload button
  - ❌ No file upload dialog
  - ❌ No bulk user creation from CSV
  - ❌ No validation/preview before import
- **Action Required**: ✅ **IMPLEMENT BULK UPLOAD**

## ❌ NOT IMPLEMENTED

### 1.8 View Seat Quota in Billing Page (for Org Admin)
- **Status**: ❌ NOT IMPLEMENTED
- **File**: `BillingPage.tsx`
- **Current State**: Only shows current plan and billing history
- **What's Missing**:
  - ❌ No seat usage/quota display
  - ❌ No seat management options
  - ❌ No upgrade CTA for seats
- **Action Required**: ✅ **ADD SEAT QUOTA SECTION TO BILLING PAGE**

---

# 2. TEAM MANAGEMENT (Admin Nav) ✅ 90% Complete

## ✅ FULLY IMPLEMENTED

### 2.1 Create Teams
- **Status**: ✅ FULLY IMPLEMENTED
- **File**: `TeamManagementPage.tsx`
- **Lines**: 216-248
- **Features**:
  - Create team dialog
  - Team name, description
  - Team lead selection
  - Member assignment
  - Max team size
  - Visibility policy

### 2.2 Assign Members
- **Status**: ✅ FULLY IMPLEMENTED
- **File**: `TeamManagementPage.tsx`
- **Lines**: 716-787
- **Features**:
  - Searchable user list
  - Checkbox selection
  - Avatar display
  - Real-time member count
  - Search functionality

### 2.3 Set Team Limits
- **Status**: ✅ FULLY IMPLEMENTED
- **File**: `TeamManagementPage.tsx`
- **Lines**: 649-670
- **Features**:
  - Maximum team size input
  - Optional (unlimited if empty)
  - Validation (min="1")
  - Displayed in team cards

### 2.4 Set Team Member Visibility Policy
- **Status**: ✅ FULLY IMPLEMENTED
- **File**: `TeamManagementPage.tsx`
- **Lines**: 672-713
- **Features**:
  - **Option A - Personal Dashboard**: Members only see their own data
  - **Option B - Team Dashboard**: Members see aggregated team data
  - Radio button selection
  - Clear descriptions
  - Displayed in team cards

### 2.5 Team Management Operations
- **Status**: ✅ FULLY IMPLEMENTED
- **Features**:
  - Edit teams
  - Archive teams
  - Delete teams
  - View team members
  - Statistics dashboard

## ❌ NOT IMPLEMENTED

### 2.6 Org + Team Tree UI for Org Admins
- **Status**: ❌ NOT IMPLEMENTED
- **What's Missing**:
  - ❌ No hierarchical tree view
  - ❌ No org → teams → members structure
  - ❌ No expandable/collapsible nodes
  - ❌ Currently just a flat grid of team cards
- **Action Required**: ✅ **CREATE ORG TREE UI COMPONENT**

---

# 3. CONNECTORS & MARKETPLACE (Admin Nav) ⚠️ 70% Complete

## ✅ FULLY IMPLEMENTED

### 3.1 Configure Connectors
- **Status**: ✅ FULLY IMPLEMENTED
- **File**: `ConnectorsPageEnhanced.tsx`
- **Lines**: 719-923 (various config forms)
- **Features**:
  - AWS Compliance Config (Access keys, region, CloudTrail bucket, KMS)
  - Okta Config (Domain, API token, log retention)
  - SAP Config (Host, client, username, password)
  - Salesforce Health Config (Instance URL, Client ID, secrets)
  - UiPath, Azure, Adobe configs
  - Credential input fields (password type)

### 3.2 View Connector Status
- **Status**: ✅ FULLY IMPLEMENTED
- **File**: `ConnectorsPageEnhanced.tsx`
- **Features**:
  - Connected / Disconnected badges
  - Connection status indicators
  - Last sync timestamp
  - Error states

### 3.3 Connection Testing
- **Status**: ✅ PARTIAL - Test button exists but no actual test
- **File**: `ConnectorsPageEnhanced.tsx`
- **Features**:
  - Test Connection button present
  - Mock test responses
  - Connection logs display

## ⚠️ PARTIALLY IMPLEMENTED

### 3.4 Store Connector Secrets Securely
- **Status**: ⚠️ PARTIAL - UI shows password fields, but no actual KMS/Secrets Manager integration
- **Current State**:
  - Password input fields present
  - KMS Key ID field exists
  - No actual encryption/storage implementation
- **What's Missing**:
  - ❌ No actual Secrets Manager integration
  - ❌ No KMS encryption implementation
  - ❌ Credentials stored in plain state (not secure)
- **Action Required**: ✅ **INTEGRATE SECRETS MANAGER / KMS**

### 3.5 Enable/Disable Scheduling
- **Status**: ⚠️ PARTIAL - UI elements present but no actual scheduler
- **Current State**:
  - Schedule configuration fields exist
  - Sync frequency options
- **What's Missing**:
  - ❌ No actual scheduling engine
  - ❌ No cron job setup
  - ❌ No automated sync execution
- **Action Required**: ✅ **IMPLEMENT SCHEDULER**

## ❌ NOT IMPLEMENTED

### 3.6 Toggle Integrations Per Org (Feature Flags)
- **Status**: ❌ NOT IMPLEMENTED
- **What's Missing**:
  - ❌ No org-level feature flag system
  - ❌ No integration enable/disable per org
  - ❌ No feature flag management UI
- **Action Required**: ✅ **CREATE FEATURE FLAGS SYSTEM**

### 3.7 Set Default Role Permissions for Each Connector
- **Status**: ❌ NOT IMPLEMENTED
- **What's Missing**:
  - ❌ No connector-specific role permissions
  - ❌ No default permission configuration UI
  - ❌ No role mapping for connectors
- **Action Required**: ✅ **CREATE CONNECTOR PERMISSION MAPPING**

### 3.8 Toggle Org Feature Flags (e.g., DCAA Module)
- **Status**: ❌ NOT IMPLEMENTED
- **What's Missing**:
  - ❌ No DCAA module toggle
  - ❌ No org-level feature management
  - ❌ No module enable/disable UI
- **Action Required**: ✅ **CREATE ORG FEATURE FLAGS PAGE**

---

# 4. BILLING & SEATS (Admin Nav) ⚠️ 60% Complete

## ✅ FULLY IMPLEMENTED

### 4.1 View Current Plan
- **Status**: ✅ FULLY IMPLEMENTED
- **File**: `BillingPage.tsx`
- **Lines**: 97-128
- **Features**:
  - Shows current plan (Enterprise)
  - Plan price ($499/month)
  - Plan description
  - Active status badge
  - Upgrade button

### 4.2 Manage Billing (Invoices)
- **Status**: ✅ FULLY IMPLEMENTED
- **File**: `BillingPage.tsx`
- **Lines**: 131-223
- **Features**:
  - Billing history table
  - Invoice list with dates
  - Invoice amounts
  - Payment status badges
  - Download invoice buttons

## ❌ NOT IMPLEMENTED

### 4.3 View Seat Usage and Limits (in Billing Page)
- **Status**: ❌ NOT IMPLEMENTED
- **File**: `BillingPage.tsx`
- **Current State**: No seat information on billing page
- **What's Missing**:
  - ❌ No seat usage display
  - ❌ No seat limit information
  - ❌ No seat allocation breakdown
- **Note**: Seat usage EXISTS in UserManagementPage.tsx but NOT in BillingPage.tsx
- **Action Required**: ✅ **ADD SEAT USAGE TO BILLING PAGE**

### 4.4 Upgrade Modal (Seat Limit Exceeded)
- **Status**: ❌ NOT IMPLEMENTED
- **What's Missing**:
  - ❌ No modal dialog when adding users beyond limit
  - ❌ No upgrade CTA in modal
  - ❌ No seat purchase workflow
  - ❌ Currently just shows toast with "Upgrade" action (line 283-289 in UserManagementPage)
- **Action Required**: ✅ **CREATE UPGRADE MODAL WITH SEAT PURCHASE**

### 4.5 Allocate Temporary Trial Seats
- **Status**: ❌ NOT IMPLEMENTED
- **What's Missing**:
  - ❌ No trial seat allocation UI
  - ❌ No temporary seat assignment
  - ❌ No trial seat expiration tracking
  - ❌ No trial-to-licensed conversion
- **Note**: Trial seats are tracked (line 177-181 in UserManagementPage) but not allocatable
- **Action Required**: ✅ **CREATE TRIAL SEAT ALLOCATION FEATURE**

---

# 5. AUDIT LOG (Admin Nav) ❌ 0% Complete

## ❌ NOT IMPLEMENTED - COMPLETE FEATURE MISSING

### 5.1 View Audit Logs
- **Status**: ❌ NOT IMPLEMENTED
- **No File Exists**
- **What's Missing**:
  - ❌ No AuditLogPage component
  - ❌ No audit log data model
  - ❌ No log collection system
  - ❌ No log display UI
- **What Should Be Logged**:
  - User/role management actions
  - Connector configuration changes
  - PHI unmasking events
  - Policy overrides
  - Data access events
  - Authentication events
  - Permission changes
- **Action Required**: ✅ **CREATE COMPLETE AUDIT LOG SYSTEM**

### 5.2 Filter by User/Action/Date
- **Status**: ❌ NOT IMPLEMENTED
- **What's Missing**:
  - ❌ No user filter
  - ❌ No action type filter
  - ❌ No date range picker
  - ❌ No search functionality
- **Action Required**: ✅ **ADD FILTERING TO AUDIT LOG**

### 5.3 Exportable Audit Logs
- **Status**: ❌ NOT IMPLEMENTED
- **What's Missing**:
  - ❌ No export to CSV functionality
  - ❌ No export to JSON functionality
  - ❌ No export to PDF functionality
  - ❌ No date range export
- **Action Required**: ✅ **ADD EXPORT FUNCTIONALITY**

---

# 6. PHI POLICY / SETTINGS (Admin Nav) ❌ 0% Complete

## ❌ NOT IMPLEMENTED - COMPLETE FEATURE MISSING

### 6.1 Set Who Can View Unmasked PHI
- **Status**: ❌ NOT IMPLEMENTED
- **No File Exists**
- **What's Missing**:
  - ❌ No PHIPolicyPage component
  - ❌ No role-based PHI access configuration
  - ❌ No opt-in/opt-out mechanism
  - ❌ No PHI masking/unmasking logic
  - ❌ No "view raw evidence" permission system
- **Note**: PHI classification mentioned in ConnectorsPageEnhanced.tsx (line 918) but no policy management
- **Action Required**: ✅ **CREATE PHI POLICY MANAGEMENT PAGE**

### 6.2 Set Retention Policy for PII/Financial Data/Manual Uploads
- **Status**: ❌ NOT IMPLEMENTED
- **What's Missing**:
  - ❌ No retention policy configuration UI
  - ❌ No data type selection (PII, Financial, Manual Uploads)
  - ❌ No retention period settings (days, months, years)
  - ❌ No auto-deletion implementation
  - ❌ No data lifecycle management
  - ❌ No retention compliance reporting
- **Note**: Log retention exists for Okta connector (line 812-819) but no general policy
- **Action Required**: ✅ **CREATE RETENTION POLICY MANAGEMENT**

---

# OVERALL IMPLEMENTATION STATUS

| Section | Status | % Complete | Files |
|---------|--------|------------|-------|
| 1. Users & Roles | ✅ Mostly Complete | 85% | UserManagementPage.tsx |
| 2. Team Management | ✅ Mostly Complete | 90% | TeamManagementPage.tsx |
| 3. Connectors & Marketplace | ⚠️ Partial | 70% | ConnectorsPageEnhanced.tsx |
| 4. Billing & Seats | ⚠️ Partial | 60% | BillingPage.tsx |
| 5. Audit Log | ❌ Not Started | 0% | **MISSING** |
| 6. PHI Policy / Settings | ❌ Not Started | 0% | **MISSING** |

**Overall Progress: 51% Complete**

---

# IMPLEMENTATION PLAN - PRIORITY ORDER

## 🔴 HIGH PRIORITY (Core Missing Features)

### P1: Create Audit Log System (Section 5)
**Files to Create**:
- `/components/AuditLogPage.tsx`
- `/lib/audit-logger.ts`

**Features**:
1. Audit log data model (timestamp, user, action, resource, details, ip)
2. Log collection hooks for all admin actions
3. Audit log viewer with table
4. Real-time log updates
5. Filter by user/action/date
6. Export to CSV/JSON
7. Pagination and search
8. Role-based access (Org Admin, Auditor full; others limited)

**Estimated Complexity**: 🔴 High (8-10 hours)

---

### P2: Create PHI Policy Management Page (Section 6)
**Files to Create**:
- `/components/PHIPolicyPage.tsx`
- `/lib/phi-policy.ts`

**Features**:
1. **PHI Access Control**:
   - Role-based PHI viewing permissions
   - Opt-in mechanism for raw evidence access
   - PHI masking/unmasking controls
   - Audit logging of PHI access

2. **Data Retention Policies**:
   - Retention period configuration by data type
   - Data types: PII, PHI, Financial Data, Manual Uploads
   - Auto-deletion scheduling
   - Retention compliance dashboard
   - Export/archive before deletion

**Estimated Complexity**: 🔴 High (8-10 hours)

---

### P3: Add Seat Management to Billing Page (Section 4.3)
**Files to Update**:
- `/components/BillingPage.tsx`

**Features**:
1. Add seat usage card (copy from UserManagementPage)
2. Display total, used, available seats
3. Licensed vs Trial seat breakdown
4. Upgrade/purchase seats button
5. Seat allocation by team (optional)
6. Seat usage history graph

**Estimated Complexity**: 🟡 Medium (3-4 hours)

---

### P4: Create Upgrade Modal for Seat Limits (Section 4.4)
**Files to Create**:
- `/components/UpgradeSeatModal.tsx`

**Features**:
1. Modal dialog when seat limit exceeded
2. Current plan and seat count display
3. Upgrade options (add 5, 10, 20 seats)
4. Pricing calculator
5. Payment integration
6. Confirmation and success states

**Estimated Complexity**: 🟡 Medium (4-5 hours)

---

## 🟡 MEDIUM PRIORITY (Enhanced Features)

### P5: Implement Bulk User Upload (Section 1.7)
**Files to Update**:
- `/components/UserManagementPage.tsx`

**Features**:
1. Upload CSV button next to Export
2. File upload dialog
3. CSV template download
4. Preview uploaded users before import
5. Validation (email format, duplicate check)
6. Bulk role and team assignment
7. Error handling and reporting
8. Progress indicator for large uploads

**Estimated Complexity**: 🟡 Medium (4-5 hours)

---

### P6: Create Org + Team Tree UI (Section 2.6)
**Files to Create**:
- `/components/OrgTreeView.tsx`

**Features**:
1. Hierarchical tree component
2. Organization → Teams → Members structure
3. Expandable/collapsible nodes
4. Search and filter in tree
5. Drag-and-drop team reassignment (optional)
6. Visual indicators (icons, colors)
7. Only visible to Org Admins

**Estimated Complexity**: 🟡 Medium (5-6 hours)

---

### P7: Allocate Trial Seats Feature (Section 4.5)
**Files to Update**:
- `/components/UserManagementPage.tsx`
- `/components/BillingPage.tsx`

**Features**:
1. Trial seat allocation dialog
2. Set trial expiration date
3. Trial-to-licensed conversion
4. Expiration notifications
5. Auto-deactivation on expiry
6. Trial seat usage tracking

**Estimated Complexity**: 🟡 Medium (3-4 hours)

---

## 🟢 LOW PRIORITY (Nice-to-Have)

### P8: Feature Flags System (Section 3.6, 3.8)
**Files to Create**:
- `/components/FeatureFlagsPage.tsx`
- `/lib/feature-flags.ts`

**Features**:
1. Org-level feature flags
2. Enable/disable integrations per org
3. Module toggles (DCAA, HIPAA, etc.)
4. Feature flag management UI
5. Default state configuration
6. Feature flag audit logging

**Estimated Complexity**: 🟡 Medium (4-5 hours)

---

### P9: Connector Permission Mapping (Section 3.7)
**Files to Update**:
- `/components/ConnectorsPageEnhanced.tsx`

**Features**:
1. Default role permissions per connector
2. Permission configuration UI
3. Read/Write/Execute permissions
4. Role-based connector access
5. Permission inheritance

**Estimated Complexity**: 🟢 Low (2-3 hours)

---

### P10: Secrets Manager Integration (Section 3.4)
**Files to Update**:
- `/components/ConnectorsPageEnhanced.tsx`
- `/lib/secrets-manager.ts` (new)

**Features**:
1. AWS Secrets Manager or KMS integration
2. Encrypt credentials before storage
3. Secure credential retrieval
4. Credential rotation
5. Access logging

**Note**: This requires backend integration and may not be suitable for frontend-only app
**Estimated Complexity**: 🔴 High (Backend required)

---

### P11: Connector Scheduler (Section 3.5)
**Files to Update**:
- `/components/ConnectorsPageEnhanced.tsx`
- `/lib/scheduler.ts` (new)

**Features**:
1. Cron-like scheduling UI
2. Sync frequency configuration
3. Automated sync execution
4. Sync history and logs
5. Error handling and retry logic

**Note**: This requires backend scheduling service
**Estimated Complexity**: 🔴 High (Backend required)

---

# RECOMMENDED IMPLEMENTATION ORDER

## Phase 1: Critical Missing Features (Weeks 1-2)
1. ✅ **P1: Audit Log System** (8-10h)
2. ✅ **P2: PHI Policy Management** (8-10h)
3. ✅ **P3: Seat Management in Billing** (3-4h)
4. ✅ **P4: Upgrade Seat Modal** (4-5h)

**Phase 1 Total**: ~25-30 hours

## Phase 2: Enhanced Features (Week 3)
5. ✅ **P5: Bulk User Upload** (4-5h)
6. ✅ **P6: Org Tree UI** (5-6h)
7. ✅ **P7: Trial Seat Allocation** (3-4h)

**Phase 2 Total**: ~12-15 hours

## Phase 3: Optional Enhancements (Week 4)
8. ⚠️ **P8: Feature Flags System** (4-5h)
9. ⚠️ **P9: Connector Permission Mapping** (2-3h)
10. ⚠️ **P10: Secrets Manager** (Backend required - defer)
11. ⚠️ **P11: Connector Scheduler** (Backend required - defer)

**Phase 3 Total**: ~6-8 hours (excluding backend items)

---

# TOTAL ESTIMATED TIME: 43-53 hours

**After Full Implementation**: ~98-100% Complete Admin Console

---

# FILES TO CREATE

## New Components Needed
1. `/components/AuditLogPage.tsx`
2. `/components/PHIPolicyPage.tsx`
3. `/components/UpgradeSeatModal.tsx`
4. `/components/OrgTreeView.tsx`
5. `/components/FeatureFlagsPage.tsx`

## New Library Files Needed
1. `/lib/audit-logger.ts`
2. `/lib/phi-policy.ts`
3. `/lib/feature-flags.ts`

## Files to Update
1. `/components/UserManagementPage.tsx` (bulk upload, trial seats)
2. `/components/BillingPage.tsx` (seat usage, trial management)
3. `/components/ConnectorsPageEnhanced.tsx` (permissions, scheduler UI)
4. `/routes.tsx` (add new routes for new pages)
5. `/components/Header.tsx` (add links to new admin pages)

---

# NEXT STEPS

**Ready to implement? Which phase would you like to start with?**

1. 🔴 **Phase 1 (Critical)**: Audit Log + PHI Policy + Billing Seats?
2. 🟡 **Phase 2 (Enhanced)**: Bulk Upload + Org Tree + Trial Seats?
3. 🟢 **Phase 3 (Optional)**: Feature Flags + Permissions?

Or would you like me to implement all missing features in priority order?
