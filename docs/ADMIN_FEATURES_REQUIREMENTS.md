# Admin Features & Requirements - Complete Guidelines

## Table of Contents
1. [User Types & Roles Overview](#user-types--roles-overview)
2. [Permission Matrix](#permission-matrix)
3. [Admin Features by Category](#admin-features-by-category)
4. [Required Pages for Admin](#required-pages-for-admin)
5. [User Management System](#user-management-system)
6. [Workflow Diagrams](#workflow-diagrams)
7. [Technical Requirements](#technical-requirements)

---

## User Types & Roles Overview

### 1. Org Admin (Organization/Tenant Admin)
**Primary Role:** Full tenant-level administrator with complete access to all features and settings.

**Key Responsibilities:**
- Complete system configuration and maintenance
- User lifecycle management (create, modify, delete users)
- Connector setup and management
- Billing and subscription oversight
- Security policy enforcement
- Audit log monitoring

**Access Level:** Full access to all platform features

---

### 2. Billing Admin
**Primary Role:** Specialized administrator focused on financial and subscription management.

**Key Responsibilities:**
- Subscription plan management
- Invoice viewing and payment processing
- Seat allocation and usage monitoring
- Cost center reporting
- Payment method updates

**Access Level:** Full billing access + view-only dashboard access

---

### 3. Team Lead
**Primary Role:** Manager of a specific team with elevated permissions for team operations.

**Key Responsibilities:**
- Team dashboard oversight
- Scan execution and ticket creation
- Team-level audit pack generation
- View raw PHI data (opt-in with audit logging)
- Team member coordination

**Access Level:** Full team access + limited org visibility

---

### 4. Team Member
**Primary Role:** Standard user executing compliance checks and scans.

**Key Responsibilities:**
- Run scans and create tickets
- View personal dashboard (or team dashboard per config)
- Limited audit pack generation
- Restricted PHI access (opt-in with restrictions)

**Access Level:** Limited to assigned tasks and personal data

---

### 5. Compliance Officer
**Primary Role:** Regulatory compliance specialist conducting investigations and audits.

**Key Responsibilities:**
- Deep investigation into compliance violations
- Run scans and create remediation tickets
- View raw PHI data (opt-in with full audit logging)
- Generate comprehensive audit packs
- Override validation results (with audit trail)
- Access compliance dashboards across all domains

**Access Level:** Full compliance feature access + audit capabilities

---

### 6. Auditor
**Primary Role:** Read-only oversight role for external or internal audit purposes.

**Key Responsibilities:**
- View tenant and team dashboards
- Generate audit packs
- Read-only access to raw evidence (sanitized PHI)
- Review compliance posture

**Access Level:** Read-only across most features with audit pack generation

---

### 7. Dev (Developer/Engineer)
**Primary Role:** Technical troubleshooting and integration testing.

**Key Responsibilities:**
- Access developer console and test harness
- Diagnose connector failures
- View sanitized data for integration testing
- Review technical logs and system health
- API testing and validation

**Access Level:** Technical tooling + sanitized data access

---

## Permission Matrix

| Permission / Area | Org Admin | Billing Admin | Team Lead | Team Member | Compliance Officer | Auditor | Dev |
|-------------------|-----------|---------------|-----------|-------------|-------------------|---------|-----|
| **Configure connectors** | ✓ | - | - | - | - | - | - |
| **View tenant dashboard** | ✓ | ✓ | ✓ | (own) | ✓ | ✓ | ✓ |
| **View team dashboards** | ✓ | - | ✓ | (own or team per config) | ✓ | ✓ | ✓ |
| **Run scans / create tickets** | ✓ | - | ✓ | ✓ | ✓ | - | - |
| **View raw evidence (unmasked PHI)** | opt-in + audit | - | opt-in | opt-in (restricted) | opt-in + audit | read-only (restricted) | sanitised / dev test only |
| **Generate audit pack** | ✓ | ✓ | ✓ (team-level) | maybe | ✓ | ✓ | - |
| **Override validation result** | ✓ (with audit) | - | - | - | ✓ (with audit) | - | - |
| **Access developer console** | - | - | - | - | - | - | ✓ |
| **Manage users & roles** | ✓ | - | - | - | - | - | - |
| **Configure billing** | ✓ | ✓ | - | - | - | - | - |
| **View audit logs** | ✓ | - | - | - | ✓ (own actions) | ✓ (read-only) | - |
| **Export audit logs** | ✓ | - | - | - | ✓ | - | - |
| **Configure feature flags** | ✓ | - | - | - | - | - | - |
| **Set PII/PHI policies** | ✓ | - | - | - | - | - | - |
| **Trigger re-ingestion** | ✓ | - | - | - | - | - | ✓ |
| **Test harness access** | ✓ | - | - | - | - | - | ✓ |

### Legend:
- **✓** = Full access
- **opt-in** = Requires explicit permission grant + audit logging
- **read-only** = View-only access
- **restricted** = Limited scope or sanitized data
- **(own)** = Personal data only
- **(team-level)** = Limited to assigned team scope
- **maybe** = Configurable per organization policy
- **-** = No access

---

## Admin Features by Category

### Category 1: User, Role, and Team Management

#### 1.1 User Lifecycle Management
**Page:** User Management Dashboard (`/admin/users`)

**Features:**
- Create new users with email invitation
- Assign roles from predefined list (Org Admin, Billing Admin, Team Lead, Team Member, Compliance Officer, Auditor, Dev)
- Assign users to groups/teams
- Edit user profiles and permissions
- Deactivate/delete users
- Reset user passwords
- Resend invitation emails

**UI Components:**
- User list table with search/filter
- "Add User" button → Modal form
- User detail panel with role assignment
- Bulk actions (assign to team, change role)

**Data Fields:**
- Email (required, unique)
- Full Name
- Role (single select)
- Teams (multi-select)
- Status (Active, Inactive, Pending Invitation)
- Last Login
- Created Date
- Created By

---

#### 1.2 Seat Usage & Quota Management
**Page:** Billing Page - Seat Management Section (`/billing#seats`)

**Features:**
- View total licensed seats
- View active users count
- View available seats remaining
- Seat usage chart/visualization
- Allocate temporary trial seats (with expiry date)
- Alert when approaching seat limit (80%, 90%, 100%)

**UI Components:**
- Seat usage progress bar
- "Active Users: X / Y Total Seats"
- List of users with seat status
- "Buy More Seats" CTA button

---

#### 1.3 Team Creation & Management
**Page:** Team Management Dashboard (`/admin/teams`)

**Features:**
- Create new teams
- Assign team leads
- Add/remove team members
- Set team size limits
- Configure team visibility settings:
  - Personal Dashboard (default) - Members see only their own data
  - Team Dashboard - Members see aggregated team data
- Set team permissions and access scope
- Archive/delete teams

**UI Components:**
- Team list cards/table
- "Create Team" button → Modal form
- Team detail page with member list
- Team settings panel
- Member assignment interface (drag-drop or multi-select)

**Data Fields:**
- Team Name (required)
- Team Lead (user select)
- Team Members (multi-user select)
- Max Team Size (number, optional)
- Visibility Policy (radio: Personal / Team)
- Access Scope (checkboxes: Financials, Healthcare, Workforce, etc.)
- Status (Active, Archived)

---

### Category 2: Connector and Feature Configuration

#### 2.1 Connector Setup & Configuration
**Page:** Connectors Page (`/connectors`)

**Features:**
- Browse 50+ available connectors
- Search and filter connectors by category
- Configure connector credentials:
  - API Keys
  - OAuth 2.0 tokens
  - Connection strings
  - Service account credentials
- Test connection via Test Harness
- Enable/disable connectors
- Set sync schedule (hourly, daily, weekly, custom cron)
- Configure connector-specific settings
- View connector documentation

**UI Components:**
- Connector grid/list view with status badges
- "Configure" button → Configuration modal
- Credential input form (masked passwords)
- "Test Connection" button with status indicator
- Schedule picker/dropdown
- Advanced settings accordion

**Data Fields per Connector:**
- Connector Name
- Status (Connected, Error, Config Required, Disabled)
- Credentials (encrypted storage)
- Schedule (cron expression or preset)
- Last Sync Time
- Next Sync Time
- Sync Status (Success, Failed, In Progress)
- Error Messages (if any)

---

#### 2.2 Integration Toggles per Organization
**Page:** Admin Settings - Integrations (`/admin/settings#integrations`)

**Features:**
- Enable/disable entire integration categories per org
- Set which connectors are visible to users
- Configure default connector permissions
- Bulk enable/disable by category (Financial, Healthcare, HR, etc.)

**UI Components:**
- Toggle switches for each integration category
- Connector category cards with enable/disable toggle
- "Apply to All Teams" option

---

#### 2.3 Per-Connector Settings & Role Permissions
**Page:** Connector Detail Page (`/connectors/:id/settings`)

**Features:**
- Set default role permissions for connector:
  - Which roles can view data from this connector
  - Which roles can trigger re-sync
  - Which roles can modify settings
- Configure data sync scope (full sync, incremental, selective)
- Set data retention period
- Configure error notification recipients
- Enable/disable audit logging for this connector

**UI Components:**
- Role permission matrix (checkboxes)
- Sync scope selector
- Retention period input (days)
- Email list for notifications
- Audit logging toggle

---

#### 2.4 Organization Feature Flags
**Page:** Admin Settings - Feature Flags (`/admin/settings#features`)

**Features:**
- Toggle DCAA module (Defense Contract Audit Agency)
- Toggle other compliance modules:
  - SOC 2
  - PCI DSS
  - HIPAA
  - GDPR
  - ISO 27001
  - NIST 800-53
- Enable beta features
- Configure feature availability per team

**UI Components:**
- Feature flag list with toggle switches
- Description for each feature
- "Beta" badges
- Team-level override options

---

#### 2.5 System-Wide Feature Toggles
**Page:** Admin Settings - Platform Features (`/admin/settings#platform`)

**Features:**
- Enable/disable accessibility scanning
- Toggle manual check workflows
- Enable PDF accessibility checking
- Configure dashboard variants (A vs B)
- Enable/disable developer console
- Toggle audit pack generation
- Configure notification channels (email, Slack, Teams)

---

### Category 3: Billing and Licensing

#### 3.1 Billing Management & Invoices
**Page:** Billing Dashboard (`/billing`)

**Features:**
- View current subscription plan details
- View billing cycle (monthly, annual)
- Download invoices (PDF)
- View invoice history table
- View payment history
- Update payment method
- View next billing date and amount
- Set billing contact email
- Configure automatic payment

**UI Components:**
- Current plan card with highlights
- Invoice table (date, amount, status, download link)
- Payment method card with edit button
- Billing contact form
- Auto-pay toggle

**Invoice Table Columns:**
- Invoice Date
- Invoice Number
- Description
- Amount
- Status (Paid, Pending, Failed)
- Download (PDF icon)

---

#### 3.2 Plan, Seat Usage & License Expiry
**Page:** Billing Dashboard - Plan Details (`/billing#plan`)

**Features:**
- Display current plan tier (Starter, Professional, Business, Enterprise, Custom)
- Show all included features for current plan
- Display seat count (used / total)
- Show license expiry date with countdown
- Alert for expiring licenses (30 days, 7 days, expired)
- Display overage charges (if applicable)
- Show feature limits (API calls, storage, etc.)

**UI Components:**
- Plan tier badge
- Feature list with checkmarks
- Seat usage progress bar
- License expiry countdown
- Overage warning banner
- Usage metrics (API calls, storage used)

---

#### 3.3 Upgrade Modal & Seat Purchase
**Page:** Upgrade Modal (overlay on `/billing`)

**Features:**
- Compare all available plans side-by-side
- Highlight current plan
- Show price difference when upgrading
- Add additional seats to current plan
- Purchase add-on features
- Apply promo codes
- Preview prorated charges
- Confirm upgrade with payment

**UI Components:**
- Plan comparison table
- Seat quantity selector (+ / - buttons)
- Add-on checkboxes (extra storage, API calls, etc.)
- Promo code input field
- Price summary panel
- "Upgrade Now" CTA button

---

#### 3.4 Temporary Trial Seats
**Page:** User Management - Trial Seats (`/admin/users#trials`)

**Features:**
- Allocate temporary trial seats to specific users
- Set trial expiry date (calendar picker)
- Extend trial periods
- Convert trial users to paid seats
- View list of active trial users
- Receive notifications before trial expiry (7 days, 1 day)

**UI Components:**
- "Grant Trial Seat" button
- Trial user list table
- Expiry date column
- "Convert to Paid" button per user
- "Extend Trial" button

**Data Fields:**
- User Email
- Trial Start Date
- Trial Expiry Date
- Days Remaining
- Status (Active, Expired, Converted)
- Actions (Extend, Convert, Revoke)

---

#### 3.5 Feature Gating Configuration
**Page:** Admin Settings - Feature Gating (`/admin/settings#gating`)

**Features:**
- Enable/disable plan-to-feature enforcement
- Configure soft vs hard limits:
  - Soft limit: Warning message but allow access
  - Hard limit: Block access with upgrade prompt
- Set feature access by plan tier
- Configure API rate limits per plan
- Set storage quotas per plan

**UI Components:**
- Feature gating toggle (enable/disable enforcement)
- Feature-to-plan mapping table
- Limit type selector (soft/hard)
- Rate limit input fields
- Storage quota input fields

---

### Category 4: Operational Health and Auditing

#### 4.1 Audit Log Viewer
**Page:** Dashboard B - Audit Logs Tab (`/dashboard?view=logs`)

**Features:**
- View all user actions and system events
- Filter by:
  - User/Actor
  - Action type (Login, User Created, PHI Unmasked, Override, etc.)
  - Date range
  - Resource type
  - Team
- Search audit logs by keyword
- View detailed event metadata
- Real-time log streaming option
- Severity levels (Info, Warning, Critical)

**UI Components:**
- Audit log table with expandable rows
- Filter panel with multiple criteria
- Search bar
- Date range picker
- "Export Logs" button
- Real-time toggle switch
- Event detail modal

**Audit Log Columns:**
- Timestamp
- Actor (User)
- Action Type
- Resource
- Status (Success, Failed)
- IP Address
- Severity
- Details (expand icon)

**Logged Events:**
- User login/logout
- User created/modified/deleted
- Role assignment changes
- PHI data unmasked
- Validation override
- Connector configured
- Connector sync triggered
- Audit pack generated
- Settings changed
- Payment processed
- Seat allocated

---

#### 4.2 Export Audit Logs
**Page:** Audit Log Viewer (export function)

**Features:**
- Export audit logs to CSV
- Export audit logs to JSON
- Export audit logs to PDF report
- Select date range for export
- Filter before export
- Include/exclude columns
- Schedule automated exports (daily, weekly, monthly)
- Email export to specified recipients

**UI Components:**
- "Export" button with dropdown (CSV, JSON, PDF)
- Export configuration modal
- Date range selector
- Column selector (checkboxes)
- Email recipients input
- Schedule selector

---

#### 4.3 Connector Status Monitoring
**Page:** Connectors Page - Status Dashboard (`/connectors?view=status`)

**Features:**
- Real-time connector status display
- Status indicators:
  - ✅ Connected (green)
  - ⚠️ Warning (yellow) - partial sync, slow response
  - ❌ Error (red) - failed connection, auth error
  - ⚙️ Configuration Required (gray)
  - 🔌 Disabled (dark gray)
- View error messages per connector
- Connection test on-demand
- Historical uptime chart
- Average sync duration

**UI Components:**
- Status grid/cards with color-coded badges
- Error message panel (collapsible)
- "Test Connection" button per connector
- Uptime chart (last 30 days)
- Sync duration metrics

---

#### 4.4 Ingestion Job Monitoring
**Page:** Dashboard B - Ingestion Queue (`/dashboard?view=ingestion`)

**Features:**
- View all active ingestion jobs
- View queued jobs waiting to run
- View completed jobs history
- View failed jobs with error details
- Job status tracking:
  - Queued
  - In Progress (with % complete)
  - Completed
  - Failed
  - Cancelled
- View job duration
- View records processed count
- Retry failed jobs
- Cancel running jobs

**UI Components:**
- Ingestion queue table
- Status filter tabs (All, Active, Completed, Failed)
- Progress bars for in-progress jobs
- "Retry" button for failed jobs
- "Cancel" button for running jobs
- Job detail modal with logs

**Ingestion Job Table Columns:**
- Job ID
- Connector Name
- Status
- Progress (%)
- Records Processed
- Started At
- Duration
- Actions (Retry, Cancel, View Logs)

---

#### 4.5 Trigger Re-ingestion / Replay
**Page:** Connector Detail Page - Actions (`/connectors/:id/actions`)

**Features:**
- Manual trigger full re-ingestion
- Replay ingestion from specific date
- Selective re-ingestion (by record type, date range)
- View re-ingestion history
- Schedule future re-ingestion
- Bulk re-ingestion for multiple connectors

**UI Components:**
- "Trigger Re-ingestion" button
- Re-ingestion type selector (Full, Partial, Replay)
- Date range picker (for replay)
- Record type selector (checkboxes)
- Schedule option (immediate or scheduled)
- Confirmation modal with impact summary

---

#### 4.6 Auditability Settings
**Page:** Admin Settings - Auditability (`/admin/settings#auditability`)

**Features:**
- Enable/disable audit logging per event type
- Configure what to log:
  - Validation runs and results
  - Model prompts and outputs (for AI-driven checks)
  - User overrides of validation results
  - PHI access events
  - Configuration changes
- Set audit log retention period (30, 60, 90, 365 days, forever)
- Configure immutable audit logs (WORM - Write Once Read Many)
- Enable cryptographic log signing for compliance

**UI Components:**
- Event type checkboxes
- Retention period dropdown
- Immutability toggle
- Cryptographic signing toggle
- "Save Auditability Settings" button

---

### Category 5: Data and Security Policy

#### 5.1 PII/PHI Policy Configuration
**Page:** Admin Settings - Data Privacy (`/admin/settings#privacy`)

**Features:**
- Define who can view unmasked PHI:
  - By role (Org Admin, Compliance Officer, etc.)
  - Opt-in system (users must request access)
  - Approval workflow for PHI access requests
- Set data retention policy:
  - Automatic deletion after X days
  - Archive to cold storage after X days
  - Retention by data type (patient records, financial data, etc.)
- Configure data anonymization rules
- Set PHI access expiry (temporary access grants)

**UI Components:**
- Role-based PHI access matrix (checkboxes)
- Opt-in approval workflow toggle
- Retention policy form (days input per data type)
- Anonymization rules builder
- Access expiry selector (hours, days, permanent)

**Data Retention Fields:**
- Patient Records: [X days] → Archive / Delete
- Financial Data: [X days] → Archive / Delete
- Audit Logs: [X days] → Archive / Delete (compliance requirement: min 7 years)
- Scan Results: [X days] → Archive / Delete

---

#### 5.2 Data Classification & Auto-Masking
**Page:** Admin Settings - Data Classification (`/admin/settings#classification`)

**Features:**
- Configure automatic PHI detection and masking
- Set masking rules by data type:
  - SSN: XXX-XX-1234
  - Email: j***@example.com
  - Phone: (XXX) XXX-1234
  - Medical Record Number: MRN-***1234
  - Credit Card: XXXX-XXXX-XXXX-1234
- Enable/disable masking per user role
- Configure masking exceptions (unmasked for specific roles)
- Set redaction vs masking (redaction = removed entirely)

**UI Components:**
- Data type list with masking pattern input
- Masking example preview
- Role exception checkboxes
- Redaction vs masking toggle per data type
- "Test Masking" button with sample data preview

**Masking Patterns:**
- SSN: `XXX-XX-####`
- Email: `X***@domain.com`
- Phone: `(XXX) XXX-####`
- Name: `First X.`
- Address: `[REDACTED]`

---

### Category 6: Core Platform Capabilities

#### 6.1 Tenant Dashboard Access
**Page:** Dashboard A (Reports) or Dashboard B (Operational) (`/dashboard`)

**Features:**
- View organization-wide metrics:
  - Total scans run (all-time, this month)
  - Active compliance violations count
  - Compliance score trend
  - Team performance summary
  - Connector health overview
  - User activity summary
- Filter by date range
- Filter by team
- Export dashboard data
- Schedule dashboard email reports

**UI Components:**
- KPI cards (total scans, violations, compliance score)
- Trend charts (line/area charts)
- Team performance table
- Connector status widget
- User activity heatmap
- Date range picker
- "Export" and "Schedule Report" buttons

---

#### 6.2 Generate Audit Pack
**Page:** Reports Page - Generate Audit Pack (`/reports?action=generate`)

**Features:**
- Select audit pack scope:
  - Organization-wide
  - Team-specific
  - Compliance domain-specific (Financials, Healthcare, Workforce)
  - Date range
- Select included sections:
  - Executive Summary
  - Compliance Findings
  - Risk Assessment
  - Remediation Plan
  - Evidence Attachments
  - Audit Trail
- Choose format (PDF, ZIP with attachments)
- Add custom notes/annotations
- Include raw data (optional, requires PHI access)
- Generate and download

**UI Components:**
- Scope selector (org, team, domain)
- Date range picker
- Section checkboxes
- Format selector (PDF, ZIP)
- Custom notes textarea
- "Include Raw Data" checkbox (with warning)
- "Generate Audit Pack" button
- Progress indicator during generation
- Download link after completion

---

#### 6.3 Override Validation Result
**Page:** Compliance Detail Page - Validation Override (`/compliance/:domain/:control-id`)

**Features:**
- View current validation result (Pass, Fail, Warning)
- Override result with justification
- Select new status (Pass, Fail, Warning, Not Applicable)
- Provide detailed justification (required field, min 50 characters)
- Attach supporting documentation
- Preview audit log entry before submitting
- Require second approval for critical overrides (optional)
- Full audit trail of all overrides

**UI Components:**
- Current validation result badge
- "Override Result" button
- Override form modal:
  - New status selector (radio buttons)
  - Justification textarea (required, character count)
  - File upload for supporting docs
  - Audit trail preview
  - "Require Approval" checkbox (if org policy)
  - "Submit Override" button

**Audit Trail Entry:**
- Timestamp
- User (who performed override)
- Original Result
- New Result
- Justification
- Supporting Documents (links)
- Approver (if required)
- Approval Status (Pending, Approved, Rejected)

---

## Required Pages for Admin

### 1. Admin Dashboard (`/admin` or `/admin/dashboard`)
**Purpose:** Central hub for all administrative functions

**Sections:**
- Quick stats (total users, active connectors, license status)
- Recent admin activity feed
- System health indicators
- Quick action buttons (Add User, Configure Connector, View Logs)
- Pending approvals (if approval workflows enabled)

---

### 2. User Management (`/admin/users`)
**Purpose:** Manage all users in the organization

**Features:**
- User list table with search/filter
- Add/edit/delete users
- Role assignment
- Team assignment
- Seat status
- Trial seat management
- Bulk actions

---

### 3. Team Management (`/admin/teams`)
**Purpose:** Create and manage teams

**Features:**
- Team list/cards
- Create team
- Assign team leads and members
- Configure team settings
- Set team limits
- Archive teams

---

### 4. Connector Management (`/connectors` and `/admin/connectors`)
**Purpose:** Configure and monitor all data integrations

**Features:**
- Connector grid/list
- Configure credentials
- Test connections
- Set sync schedules
- View sync status
- Access test harness
- Request new integrations

---

### 5. Billing & Subscription (`/billing`)
**Purpose:** Manage billing, invoices, and subscription

**Features:**
- Current plan display
- Seat usage
- Invoice history
- Payment methods
- Upgrade/downgrade plans
- Add seats
- Download invoices

---

### 6. Admin Settings (`/admin/settings`)
**Purpose:** Configure all platform settings

**Tabs/Sections:**
- Organization Profile
- Integrations (enable/disable)
- Feature Flags
- Platform Features
- Auditability
- Data Privacy (PII/PHI policies)
- Data Classification
- Notification Settings
- Security Settings
- API Keys

---

### 7. Audit Logs (`/admin/audit-logs` or `/dashboard?view=logs`)
**Purpose:** View and export all audit logs

**Features:**
- Audit log table
- Advanced filtering
- Search
- Export functionality
- Real-time log streaming

---

### 8. Ingestion Queue (`/admin/ingestion` or `/dashboard?view=ingestion`)
**Purpose:** Monitor data ingestion jobs

**Features:**
- Job queue table
- Status tracking
- Retry/cancel actions
- Job logs
- Performance metrics

---

### 9. System Health (`/admin/health` or `/dashboard?view=health`)
**Purpose:** Monitor overall system health

**Features:**
- System status indicators
- API response times
- Error rates
- Uptime metrics
- Resource usage (CPU, memory, storage)
- Recent errors/warnings

---

### 10. API Keys & Developer Console (`/admin/api-keys` or `/dev/console`)
**Purpose:** Manage API access and developer tools (Dev role only)

**Features:**
- Generate API keys
- View API key usage
- Set API key permissions
- Test API endpoints
- View API documentation
- Access logs for API calls

---

## User Management System

### User Creation Flow

1. **Admin clicks "Add User" button**
2. **Modal form opens with fields:**
   - Email (required)
   - Full Name (optional, can be filled by user on first login)
   - Role (required, dropdown)
   - Teams (optional, multi-select)
   - Send Invitation Email (checkbox, default: checked)
3. **Admin submits form**
4. **System performs validation:**
   - Email format valid?
   - Email unique (not already in system)?
   - Seats available (if adding paid user)?
5. **System creates user record:**
   - Status: "Pending Invitation"
   - Generates secure invitation token
6. **System sends invitation email:**
   - Subject: "You've been invited to Ablefield Web Accessibility Checker"
   - Body: Personalized message with "Accept Invitation" button/link
   - Link format: `https://app.ablefield.com/accept-invite?token={secure_token}`
   - Token expiry: 7 days
7. **User clicks invitation link**
8. **User lands on "Complete Registration" page:**
   - Email (pre-filled, read-only)
   - Create Password (required, strength meter)
   - Confirm Password (required)
   - Full Name (if not provided by admin)
   - Terms & Conditions (checkbox)
9. **User submits registration**
10. **System validates:**
    - Token valid and not expired?
    - Password meets requirements (min 8 chars, upper, lower, number, special)?
11. **System activates user:**
    - Status: "Active"
    - Consumes one seat (if paid user)
12. **User redirected to login page or auto-logged in**
13. **Admin receives notification:**
    - "New user {Name} has completed registration"

---

### User Roles Assignment

**Single Role Model (Recommended):**
- Each user has exactly one primary role
- Simplifies permission logic
- Clear responsibility

**Role Dropdown Options:**
- Org Admin
- Billing Admin
- Team Lead
- Team Member
- Compliance Officer
- Auditor
- Dev

**Role Change:**
- Admin can change user's role at any time
- Immediate effect (user may need to re-login)
- Audit logged

---

### Team Assignment

**Multi-Team Support:**
- Users can belong to multiple teams
- Useful for matrix organizations

**Team Assignment UI:**
- Multi-select dropdown or tag input
- "Add to Team" button in user detail panel
- Drag-and-drop in team management page

**Team Lead Assignment:**
- When assigning "Team Lead" role, prompt to select which team they lead
- One user can be Team Lead of multiple teams

---

### Seat Management Logic

**Seat Types:**
- **Paid Seats:** Part of subscription plan, consume license
- **Trial Seats:** Temporary access, do not consume license, expire after set period
- **Inactive Seats:** Deactivated users, seat released for reuse

**Seat Consumption Rules:**
- Creating a new active user consumes one seat
- Deactivating a user releases the seat
- Converting trial to paid consumes one seat
- Deleting a user releases the seat

**Seat Limit Enforcement:**
- When seats are full, "Add User" button shows "No Seats Available"
- Admin must either:
  - Deactivate an existing user
  - Purchase more seats (redirect to billing)
  - Assign a trial seat (if available)

---

## Workflow Diagrams

### Connector Configuration Workflow

```
[Admin] → Navigate to Connectors page
    ↓
Select desired connector (e.g., "QuickBooks Online")
    ↓
Click "Configure" button
    ↓
[Configuration Modal Opens]
    ↓
Enter credentials:
    - Client ID
    - Client Secret
    - Redirect URI (for OAuth)
    ↓
Click "Test Connection"
    ↓
[System performs connection test]
    ↓
    ├─→ Success ✅
    │   ├─→ "Connection Successful" message
    │   ├─→ Enable "Save & Enable" button
    │   └─→ Admin clicks "Save & Enable"
    │       ↓
    │       System saves credentials (encrypted)
    │       System enables connector
    │       System schedules first sync
    │       ↓
    │       [Confirmation] "Connector enabled and sync scheduled"
    │
    └─→ Failure ❌
        ├─→ Display error message (e.g., "Invalid credentials")
        ├─→ Keep modal open
        └─→ Admin corrects credentials and retries
```

---

### PHI Access Request Workflow (if opt-in with approval)

```
[User] → Attempts to view unmasked PHI
    ↓
[System checks] Does user have PHI access permission?
    ↓
    ├─→ Yes → Display unmasked data + Log event
    │
    └─→ No → Display masked data + "Request Access" button
            ↓
            User clicks "Request Access"
            ↓
            [Request Form Modal]
                - Justification (required)
                - Duration (1 hour, 1 day, 1 week, permanent)
            ↓
            User submits request
            ↓
            [System creates access request]
                - Status: Pending
                - Sends notification to Org Admin & Compliance Officer
            ↓
            [Approver receives notification]
            ↓
            Approver reviews request
            ↓
                ├─→ Approve
                │   ├─→ Grant temporary PHI access to user
                │   ├─→ Send approval notification to user
                │   ├─→ Set expiry timer (if temporary)
                │   └─→ Log approval event
                │
                └─→ Reject
                    ├─→ Send rejection notification to user with reason
                    └─→ Log rejection event
```

---

### Audit Pack Generation Workflow

```
[User with permission] → Navigate to Reports page
    ↓
Click "Generate Audit Pack" button
    ↓
[Configuration Modal Opens]
    ↓
Select scope:
    - [ ] Organization-wide
    - [ ] Specific Team(s): [dropdown]
    - [ ] Compliance Domain: [Financial / Healthcare / Workforce]
    ↓
Select date range: [Start Date] to [End Date]
    ↓
Select included sections:
    - [x] Executive Summary
    - [x] Compliance Findings
    - [x] Risk Assessment
    - [x] Remediation Plan
    - [x] Evidence Attachments
    - [x] Audit Trail
    ↓
Optional: Add custom notes [textarea]
    ↓
Optional: [x] Include raw evidence (requires PHI access)
    ↓
Select format: ( ) PDF  ( ) ZIP
    ↓
Click "Generate"
    ↓
[System processes request]
    - Collects data per scope and date range
    - Aggregates findings
    - Generates charts/graphs
    - Compiles evidence
    - Renders PDF or assembles ZIP
    - [Progress indicator shown: "Generating... 45%"]
    ↓
[Generation Complete]
    ↓
Display download link: "Your audit pack is ready. Download"
    ↓
User clicks download
    ↓
File downloads: `Ablefield_Audit_Pack_2025-10-28.pdf`
    ↓
[System logs event] "Audit Pack generated by {User}"
```

---

## Technical Requirements

### Authentication & Authorization
- **Authentication:** JWT tokens (access + refresh tokens)
- **Authorization:** Role-Based Access Control (RBAC)
- **Session Management:** 24-hour access token, 30-day refresh token
- **Multi-Factor Authentication (MFA):** Optional, configurable per org
- **Single Sign-On (SSO):** Support SAML 2.0, OAuth 2.0 (Google, Microsoft, Okta)

### Data Storage
- **User Data:** PostgreSQL or MySQL
- **Audit Logs:** Time-series database (InfluxDB) or append-only tables
- **Credentials:** Encrypted at rest using AES-256, key management via AWS KMS or HashiCorp Vault
- **PHI Data:** Separate encrypted storage with access logging

### API Design
- **RESTful APIs** for all CRUD operations
- **GraphQL** for complex queries (optional)
- **Webhook Support** for real-time notifications
- **Rate Limiting:** Per-plan tier (Starter: 100 req/min, Professional: 500 req/min, etc.)

### Security Requirements
- **Encryption:** TLS 1.3 for all connections
- **Credential Storage:** Never store plaintext passwords or API keys
- **API Key Rotation:** Support automated rotation
- **Audit Logging:** Immutable, tamper-evident logs
- **Compliance:** SOC 2 Type II, HIPAA, GDPR compliant

### Performance Requirements
- **Page Load Time:** < 2 seconds for dashboard
- **Connector Test:** < 5 seconds for connection test
- **Audit Pack Generation:** < 30 seconds for standard pack (< 1000 findings)
- **Real-Time Logs:** < 1 second latency for streaming logs

### Scalability
- **Multi-Tenant Architecture:** Data isolation per organization
- **Horizontal Scaling:** Support load-balanced web servers
- **Database Sharding:** Support for large enterprise deployments (10,000+ users)

---

## Implementation Priority

### Phase 1: Core Admin Features (MVP)
1. User Management (create, edit, delete users)
2. Role Assignment (basic RBAC)
3. Connector Configuration (top 10 connectors)
4. Billing Page (view plan, seats, invoices)
5. Audit Logs (basic viewing)

### Phase 2: Team Management
1. Create/manage teams
2. Team-level dashboards
3. Team visibility policies
4. Team Lead role support

### Phase 3: Advanced Security
1. PHI access policies
2. Data masking/anonymization
3. Opt-in approval workflows
4. Audit log export

### Phase 4: Operational Health
1. Ingestion queue monitoring
2. Connector status dashboard
3. System health metrics
4. Re-ingestion triggers

### Phase 5: Advanced Features
1. Feature flags per team
2. Temporary trial seats
3. API key management
4. Developer console

---

## Testing Checklist

### User Management Tests
- [ ] Create user with valid data
- [ ] Create user with duplicate email (should fail)
- [ ] Create user when seats are full (should fail or prompt)
- [ ] Edit user role
- [ ] Deactivate user (seat released)
- [ ] Delete user (seat released)
- [ ] Invite user (email sent)
- [ ] User accepts invitation
- [ ] User accepts expired invitation (should fail)

### Role Permission Tests
- [ ] Org Admin can access all features
- [ ] Billing Admin can only access billing
- [ ] Team Lead can view team dashboards
- [ ] Team Member can view only own dashboard (per config)
- [ ] Compliance Officer can override validation
- [ ] Auditor has read-only access
- [ ] Dev can access developer console

### Connector Tests
- [ ] Configure connector with valid credentials
- [ ] Test connection (success)
- [ ] Test connection (failure, displays error)
- [ ] Enable connector and schedule sync
- [ ] Disable connector
- [ ] View connector status
- [ ] Trigger manual re-ingestion
- [ ] View ingestion job progress

### Billing Tests
- [ ] View current plan
- [ ] View invoice history
- [ ] Download invoice PDF
- [ ] Update payment method
- [ ] Upgrade plan (simulate payment)
- [ ] Add seats to plan
- [ ] Allocate trial seat
- [ ] View seat usage

### Audit Log Tests
- [ ] View audit logs
- [ ] Filter by user
- [ ] Filter by action type
- [ ] Filter by date range
- [ ] Search logs by keyword
- [ ] Export logs to CSV
- [ ] Verify PHI access logged
- [ ] Verify override logged

### PHI Access Tests
- [ ] User with permission views unmasked PHI
- [ ] User without permission sees masked PHI
- [ ] User requests PHI access
- [ ] Admin approves PHI access request
- [ ] Admin rejects PHI access request
- [ ] Temporary PHI access expires

### Audit Pack Tests
- [ ] Generate org-wide audit pack
- [ ] Generate team-specific audit pack
- [ ] Generate domain-specific audit pack
- [ ] Include custom notes
- [ ] Include raw evidence (requires PHI access)
- [ ] Download PDF format
- [ ] Download ZIP format

---

## Appendix: Default Test Data

### Test Users (for development/staging)
- **Org Admin:** admin@ablefield.com / password: Admin123!
- **Billing Admin:** billing@ablefield.com / password: Billing123!
- **Team Lead:** teamlead@ablefield.com / password: Lead123!
- **Team Member:** member@ablefield.com / password: Member123!
- **Compliance Officer:** compliance@ablefield.com / password: Compliance123!
- **Auditor:** auditor@ablefield.com / password: Auditor123!
- **Dev:** dev@ablefield.com / password: Dev123!

### Test Teams
- **Finance Team** (Lead: Carrie, Members: Abel, KT)
- **Healthcare Team** (Lead: KT, Members: Devin)
- **Operations Team** (Lead: Abel, Members: Carrie, Devin)

### Test Connectors
- QuickBooks Online (Status: Connected)
- Salesforce (Status: Config Required)
- Workday (Status: Error - Invalid credentials)
- BambooHR (Status: Connected)

---

**Document Version:** 1.0  
**Last Updated:** October 28, 2025  
**Author:** Ablefield Product Team
