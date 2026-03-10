# Page Features Documentation

Complete reference guide for all pages in the Ablefield Web Accessibility Checker application with their URL slugs and available features.

---

## Table of Contents
1. [Main Pages](#main-pages)
2. [Compliance Pages](#compliance-pages)
3. [Tool Pages](#tool-pages)
4. [Data & Reports](#data--reports)
5. [Integration & Configuration](#integration--configuration)
6. [Settings & Administration](#settings--administration)
7. [Documentation](#documentation)

---

## Main Pages

### 1. Dashboard A (Operational Dashboard)
**URL:** `/` or `/dashboard`

**Purpose:** Executive view with high-level trends and KPIs for accessibility compliance

**Available Features:**
- **Compliance Score Overview**
  - Overall accessibility score with trend indicators
  - Score breakdown by WCAG levels (A, AA, AAA)
  - Historical score comparison
  
- **Recent Scan Results**
  - Latest 5-10 scans with quick status
  - One-click access to detailed reports
  - Scan type indicators (Website, PDF, Manual)
  
- **Quick Stats Cards**
  - Total scans performed
  - Active issues count
  - Resolved issues count
  - Average compliance score
  
- **Team Activity Feed**
  - Real-time updates on team member actions
  - Scan completions and issue assignments
  - Audit pack generations
  
- **Upcoming Tasks**
  - Scheduled scans
  - Pending manual checks
  - Due date tracking
  
- **Scan History Timeline**
  - Visual timeline of all scanning activity
  - Filterable by date range and scan type

**User Roles with Access:** All authenticated users

---

### 2. Dashboard B (Reports Dashboard)
**URL:** `/dashboard/operational`

**Purpose:** Compliance Workbench for triaging, remediation, and operational health monitoring

**Available Features:**
- **System Health Monitoring**
  - Real-time platform status
  - API response times
  - Service availability indicators
  
- **Ingestion Queue Status**
  - Current queue length
  - Processing rate
  - Queue age indicators
  - Failed ingestion alerts
  
- **Connector Health Status**
  - Active connector list
  - Connection status for each integration
  - Last sync timestamps
  - Error notifications
  
- **Audit Log Viewer**
  - User activity tracking
  - System events logging
  - Filter by date, user, or action type
  - Export audit logs
  
- **Performance Metrics**
  - Scan completion times
  - System resource usage
  - Database performance
  
- **Error Tracking**
  - Recent errors and warnings
  - Error frequency analysis
  - Quick resolution links

**User Roles with Access:** 
- Org Admin (Full)
- Billing Admin (View-only)
- Team Lead
- Compliance Officer
- Auditor (Read-only)
- Dev

---

## Compliance Pages

### 3. Compliance for Financials
**URL:** `/compliance/financials`

**Purpose:** Financial sector compliance tracking and validation

**Available Features:**
- **Financial Sector Compliance Tracking**
  - SOC 2 compliance monitoring
  - PCI DSS requirements tracking
  - Financial regulatory standards
  
- **WCAG 2.1 Level AA Validation**
  - Automated compliance checks
  - Success criteria tracking
  - Conformance level reporting
  
- **ADA Section 508 Checks**
  - Section 508 specific testing
  - Federal accessibility standards
  - Government compliance reporting
  
- **Automated Scan Scheduler**
  - Set up recurring scans
  - Custom frequency (daily, weekly, monthly)
  - Time zone support
  
- **Compliance Reports**
  - Executive summary reports
  - Detailed technical reports
  - Trend analysis reports
  
- **Remediation Tracking**
  - Issue assignment and tracking
  - Progress monitoring
  - Resolution verification

**User Roles with Access:** 
- Org Admin
- Team Lead
- Team Member
- Compliance Officer
- Auditor (Read-only)

---

### 4. Compliance for Healthcare
**URL:** `/compliance/healthcare`

**Purpose:** Healthcare-specific accessibility and data protection compliance

**Available Features:**
- **HIPAA Compliance Integration**
  - PHI protection validation
  - Healthcare data security checks
  - HIPAA-specific audit trails
  
- **PHI Data Protection Checks**
  - Data encryption validation
  - Access control verification
  - PHI masking checks
  
- **Screen Reader Compatibility**
  - Medical terminology pronunciation
  - Healthcare form accessibility
  - Patient portal testing
  
- **Medical Device Interface Testing**
  - Connected device accessibility
  - Medical equipment interface checks
  - Healthcare IoT validation
  
- **Patient Portal Accessibility**
  - Patient-facing interface testing
  - Appointment scheduling accessibility
  - Medical records access validation
  
- **Healthcare-Specific WCAG Criteria**
  - Medical form accessibility
  - Emergency information display
  - Healthcare-specific success criteria

**User Roles with Access:** 
- Org Admin
- Team Lead
- Team Member
- Compliance Officer
- Auditor (Read-only with sanitized PHI)

---

### 5. Compliance for Workforce
**URL:** `website.com/compliance/workforce`

**Purpose:** Workforce and HR system accessibility compliance

**Available Features:**
- **Employee Portal Accessibility**
  - Login and authentication flows
  - Self-service portal testing
  - Employee dashboard validation
  
- **Time Tracking System Checks**
  - Clock-in/out interface testing
  - Timesheet accessibility
  - Shift scheduling validation
  
- **HR System Compliance**
  - Onboarding process testing
  - Performance review accessibility
  - Benefits enrollment validation
  
- **Benefits Portal Testing**
  - Benefits selection interface
  - Open enrollment accessibility
  - Benefits comparison tools
  
- **Internal Tools Validation**
  - Company intranet testing
  - Internal communication tools
  - Document management systems
  
- **Multi-language Support Testing**
  - Language switcher validation
  - RTL (Right-to-Left) language support
  - Translation accuracy checks

**User Roles with Access:** 
- Org Admin
- Team Lead
- Team Member
- Compliance Officer
- Auditor (Read-only)

---

## Tool Pages

### 6. Website Accessibility Checker
**URL:** `website.com/tools/website-checker`

**Purpose:** Automated website scanning for WCAG compliance

**Available Features:**
- **URL Scanning**
  - Single page scanning
  - Enter URL and scan instantly
  - Support for authenticated pages
  
- **Real-time Validation**
  - Live scan progress indicator
  - Instant issue detection
  - Real-time compliance scoring
  
- **WCAG 2.1 Compliance Check**
  - Level A, AA, AAA testing
  - Success criteria validation
  - Conformance level reporting
  
- **Live Preview Panel**
  - Side-by-side view of scanned page
  - Visual issue highlighting
  - Interactive preview navigation
  
- **Detailed Issue Reporting**
  - Issue severity classification
  - WCAG success criteria mapping
  - Code location identification
  
- **Export Scan Results**
  - PDF report generation
  - CSV data export
  - JSON API response
  
- **Schedule Recurring Scans**
  - Automated scan scheduling
  - Email notifications
  - Trend tracking over time

**User Roles with Access:** 
- Org Admin
- Team Lead
- Team Member
- Compliance Officer

---

### 7. Website Accessibility Checker V2
**URL:** `website.com/tools/website-checker/v2`

**Purpose:** Enhanced website scanner with advanced multi-page capabilities

**Available Features:**
- **Enhanced URL Scanning**
  - Improved scanning engine
  - Faster processing
  - Better error handling
  
- **Multi-page Scanning**
  - Crawl entire website
  - Sitemap-based scanning
  - Custom page list input
  
- **Advanced Preview Options**
  - Multiple viewport sizes
  - Device simulation
  - Dark mode preview
  
- **Batch URL Processing**
  - Upload CSV of URLs
  - Bulk scanning
  - Progress tracking
  
- **Custom Rule Configuration**
  - Enable/disable specific rules
  - Custom severity levels
  - Organization-specific rules
  
- **AI-powered Suggestions**
  - Intelligent remediation suggestions
  - Context-aware recommendations
  - Best practice guidance

**User Roles with Access:** 
- Org Admin
- Team Lead
- Compliance Officer

---

### 8. Manual Accessibility Testing
**URL:** `website.com/tools/manual-testing`

**Purpose:** Record and manage manual WCAG compliance checks

**Available Features:**
- **Manual Test Case Creation**
  - Custom test scenario builder
  - WCAG criteria selection
  - Step-by-step test recording
  
- **JAWS Screen Reader Import**
  - Import JAWS test results
  - Automated parsing of JAWS logs
  - Integration with screen reader testing
  
- **Evidence Attachment**
  - Screenshot upload
  - Video recording
  - Audio file attachment
  - Document upload
  
- **Test Result Recording**
  - Pass/Fail/Not Applicable status
  - Detailed notes and observations
  - Tester identification
  
- **Saved Records Management**
  - Search and filter test records
  - Export test results
  - Archive old tests
  
- **Custom Test Scenarios**
  - Create reusable test templates
  - Organization-specific test cases
  - Compliance framework mapping
  
- **Annotation Tools**
  - Highlight issues in screenshots
  - Add text annotations
  - Draw attention to specific elements

**User Roles with Access:** 
- Org Admin
- Team Lead
- Team Member
- Compliance Officer

---

### 9. PDF Accessibility Checker
**URL:** `website.com/tools/pdf-checker`

**Purpose:** Analyze PDF documents for accessibility compliance

**Available Features:**
- **PDF Upload and Analysis**
  - Drag-and-drop upload
  - Bulk PDF processing
  - File size limits and validation
  
- **Document Structure Validation**
  - Heading hierarchy check
  - Document outline verification
  - Table structure analysis
  
- **Reading Order Verification**
  - Logical reading sequence check
  - Tab order validation
  - Content flow analysis
  
- **Alternative Text Checking**
  - Image alt text verification
  - Figure descriptions
  - Non-text content validation
  
- **Color Contrast Analysis**
  - Text contrast ratios
  - Background/foreground analysis
  - WCAG contrast requirements
  
- **PDF/UA Compliance**
  - ISO 14289-1 standard checking
  - Universal Accessibility validation
  - Tagged PDF verification
  
- **Remediation Guidance**
  - Step-by-step fix instructions
  - Adobe Acrobat Pro tips
  - Best practices guide

**User Roles with Access:** 
- Org Admin
- Team Lead
- Team Member
- Compliance Officer

---

### 10. Accessibility Audit
**URL:** `website.com/tools/accessibility-audit`

**Purpose:** Comprehensive manual accessibility auditing

**Available Features:**
- **Keyboard Navigation Testing**
  - Tab order verification
  - Keyboard trap detection
  - Focus indicator validation
  
- **Focus Management Validation**
  - Focus state testing
  - Modal dialog focus
  - Dynamic content focus handling
  
- **Screen Reader Compatibility**
  - NVDA testing support
  - JAWS testing support
  - VoiceOver testing
  - Narrator testing
  
- **ARIA Implementation Review**
  - ARIA role validation
  - ARIA property checking
  - Live region testing
  
- **Interactive Element Testing**
  - Form control accessibility
  - Button and link testing
  - Custom widget validation
  
- **Custom Audit Templates**
  - Pre-built audit checklists
  - Customizable audit criteria
  - Template library

**User Roles with Access:** 
- Org Admin
- Team Lead
- Compliance Officer
- Auditor (Read-only)

---

## Data & Reports

### 11. Reports (Historical Reports)
**URL:** `website.com/reports`

**Purpose:** View and analyze historical accessibility scan data

**Available Features:**
- **Historical Scan Data**
  - Complete scan history
  - Filter by date, type, status
  - Search functionality
  
- **Trend Analysis**
  - Compliance score trends
  - Issue frequency trends
  - Resolution time tracking
  
- **Compliance Score Tracking**
  - Score over time graphs
  - Improvement tracking
  - Goal progress monitoring
  
- **Detailed Report Viewer**
  - Individual scan reports
  - Issue drill-down
  - Evidence viewing
  
- **Export to PDF/CSV**
  - PDF report generation
  - CSV data export
  - Batch export options
  
- **Custom Date Ranges**
  - Date picker
  - Preset ranges (7 days, 30 days, etc.)
  - Custom range selection
  
- **Comparative Analysis**
  - Compare scan results
  - Before/after comparison
  - Multi-scan comparison

**User Roles with Access:** 
- Org Admin
- Billing Admin (View-only)
- Team Lead
- Team Member (Own reports)
- Compliance Officer
- Auditor (Read-only)

---

### 12. Scan Results
**URL:** `website.com/scan-results`

**Purpose:** Detailed view of individual scan results

**Available Features:**
- **Issue Categorization**
  - Group by WCAG principle
  - Group by severity
  - Group by element type
  
- **Severity Ranking**
  - Critical/High/Medium/Low
  - Impact assessment
  - Priority indicators
  
- **Remediation Suggestions**
  - Fix recommendations
  - Code examples
  - Best practice guidance
  
- **Code Snippets**
  - Problematic code display
  - Fixed code examples
  - Syntax highlighting
  
- **Visual Highlighting**
  - In-page issue visualization
  - Element selector
  - Visual overlay
  
- **Issue Tracking**
  - Mark issues as resolved
  - Add notes to issues
  - Track remediation progress
  
- **Team Assignment**
  - Assign issues to team members
  - Set due dates
  - Email notifications

**User Roles with Access:** 
- Org Admin
- Team Lead
- Team Member
- Compliance Officer
- Auditor (Read-only)

---

## Integration & Configuration

### 13. Connectors
**URL:** `website.com/connectors`

**Purpose:** Integrate with third-party tools and platforms

**Available Features:**
- **Third-party Integrations**
  - Jira integration
  - GitHub integration
  - Slack integration
  - Microsoft Teams integration
  - ServiceNow integration
  
- **API Key Management**
  - Generate API keys
  - Revoke API keys
  - Key expiration settings
  
- **Webhook Configuration**
  - Set up webhook endpoints
  - Event subscription
  - Webhook testing
  
- **Connection Testing**
  - Test connector connection
  - Validate credentials
  - Connection status monitoring
  
- **Sync Status Monitoring**
  - Last sync timestamp
  - Sync frequency
  - Failed sync alerts
  
- **Custom Connector Setup**
  - Custom API configuration
  - OAuth setup
  - Credential management
  
- **Integration Templates**
  - Pre-built integration templates
  - Common use case templates
  - Template customization

**User Roles with Access:** 
- Org Admin (Full)
- Dev (Technical access)

---

## Settings & Administration

### 14. Profile Settings
**URL:** `website.com/settings/profile`

**Purpose:** Manage personal account settings and preferences

**Available Features:**
- **Personal Information**
  - Name, email, phone
  - Profile photo upload
  - Bio/description
  
- **Email Preferences**
  - Notification email settings
  - Email frequency
  - Unsubscribe options
  
- **Notification Settings**
  - In-app notifications
  - Email notifications
  - Slack/Teams notifications
  - Notification categories
  
- **Password Management**
  - Change password
  - Password strength indicator
  - Password history
  
- **Two-Factor Authentication**
  - Enable/disable 2FA
  - TOTP app setup
  - Backup codes
  
- **Session Management**
  - Active session list
  - Device management
  - Force logout all sessions
  
- **Account Deletion**
  - Request account deletion
  - Data export before deletion
  - Deletion confirmation

**User Roles with Access:** All authenticated users

---

### 15. Billing & Subscription
**URL:** `website.com/settings/billing`

**Purpose:** Manage subscription and payment information

**Available Features:**
- **Subscription Management**
  - Current plan details
  - Plan features overview
  - Renewal date
  
- **Payment Method Updates**
  - Add/remove payment methods
  - Set default payment method
  - Update billing address
  
- **Invoice History**
  - Past invoices list
  - Download invoices as PDF
  - Invoice search and filter
  
- **Seat Allocation**
  - Current seat usage
  - Add/remove seats
  - Seat assignment to users
  
- **Usage Metrics**
  - Scan count by month
  - Storage usage
  - API call usage
  
- **Plan Upgrades/Downgrades**
  - Compare plans
  - Upgrade to higher tier
  - Downgrade with proration
  
- **Billing Notifications**
  - Payment success/failure alerts
  - Upcoming renewal reminders
  - Usage limit warnings

**User Roles with Access:** 
- Org Admin
- Billing Admin

---

### 16. User Flows & Role-Based Access
**URL:** `website.com/settings/user-flows`

**Purpose:** View user permissions, workflows, and role documentation

**Available Features:**
- **Permission Matrix Viewer**
  - Visual permission table
  - All 7 user types
  - 17 permission categories
  - Color-coded access levels
  
- **Role-Based Access Details**
  - Org Admin details
  - Billing Admin details
  - Team Lead details
  - Team Member details
  - Compliance Officer details
  - Auditor details
  - Developer details
  
- **User Type Documentation**
  - Role descriptions
  - Primary responsibilities
  - Key capabilities
  - Access levels
  
- **Platform Sitemap**
  - All pages and subpages
  - Navigation structure
  - Page descriptions
  
- **Admin Feature Overview**
  - User management features
  - Billing features
  - Connector features
  - Security features
  - Audit features
  
- **Access Control Policies**
  - PHI/PII access policies
  - Audit logging requirements
  - Opt-in permissions
  
- **Role Management Guide**
  - Assigning roles
  - Permission inheritance
  - Custom role creation

**User Roles with Access:** 
- Org Admin (Full)
- All users (Read-only for their role)

---

## Documentation

### 17. Documentation
**URL:** `website.com/docs`

**Purpose:** Comprehensive platform documentation and guides

**Available Features:**
- **API Documentation**
  - REST API reference
  - Authentication
  - Endpoint documentation
  - Code examples
  
- **User Guides**
  - Getting started guide
  - Feature walkthroughs
  - Best practices
  
- **Video Tutorials**
  - Platform overview videos
  - Feature-specific tutorials
  - Training videos
  
- **Best Practices**
  - Accessibility testing best practices
  - Compliance workflow optimization
  - Team collaboration tips
  
- **WCAG Guidelines**
  - WCAG 2.1 reference
  - Success criteria explanations
  - Technique documentation
  
- **Integration Guides**
  - Third-party integration setup
  - API integration examples
  - Webhook configuration guides
  
- **Troubleshooting**
  - Common issues and solutions
  - FAQ
  - Support contact information

**User Roles with Access:** All authenticated users

---

### 18. Information
**URL:** `website.com/info`

**Purpose:** WCAG compliance criteria and accessibility principles

**Available Features:**
- **WCAG 2.1 Guidelines**
  - Four principles (POUR)
  - 13 guidelines
  - 78 success criteria
  
- **Compliance Criteria**
  - Level A criteria
  - Level AA criteria
  - Level AAA criteria
  
- **Accessibility Principles**
  - Perceivable
  - Operable
  - Understandable
  - Robust
  
- **Success Criteria Details**
  - Criterion descriptions
  - How to meet
  - Understanding documents
  
- **Technique References**
  - Sufficient techniques
  - Advisory techniques
  - Failure techniques
  
- **Understanding Documents**
  - Intent of each criterion
  - Benefits explanation
  - Examples and resources

**User Roles with Access:** All authenticated users

---

## URL Structure Summary

### Standard URL Patterns

1. **Root Level:**
   - `website.com/` - Dashboard (default)

2. **Main Sections:**
   - `website.com/dashboard` - Dashboard pages
   - `website.com/compliance` - Compliance pages
   - `website.com/tools` - Tool pages
   - `website.com/settings` - Settings pages

3. **Nested Pages:**
   - `website.com/section/subsection` - Two-level structure
   - Example: `website.com/compliance/healthcare`

4. **Query Parameters (when needed):**
   - `website.com/reports?date=2025-10-28&type=website`
   - `website.com/scan-results?id=12345`

5. **Hash Navigation (within page):**
   - `website.com/settings/user-flows#permissions`
   - `website.com/docs#api-reference`

### Navigation Hierarchy

```
website.com/
├── dashboard/
│   ├── (default - Dashboard A)
│   └── operational (Dashboard B)
├── compliance/
│   ├── financials
│   ├── healthcare
│   └── workforce
├── tools/
│   ├── website-checker
│   ├── website-checker/v2
│   ├── manual-testing
│   ├── pdf-checker
│   └── accessibility-audit
├── reports
├── scan-results
├── connectors
├── settings/
│   ├── profile
│   ├── billing
│   └── user-flows
├── docs
└── info
```

---

## Feature Access Matrix by User Type

| Page/Feature | Org Admin | Billing Admin | Team Lead | Team Member | Compliance Officer | Auditor | Dev |
|--------------|-----------|---------------|-----------|-------------|-------------------|---------|-----|
| Dashboard A | ✓ Full | ✓ Full | ✓ Full | ✓ Own | ✓ Full | ✓ Read-only | ✓ Full |
| Dashboard B | ✓ Full | ✓ View-only | ✓ Full | ✓ Own | ✓ Full | ✓ Read-only | ✓ Full |
| Compliance Pages | ✓ Full | - | ✓ Full | ✓ Limited | ✓ Full | ✓ Read-only | ✓ Sanitized |
| Website Checker | ✓ Full | - | ✓ Full | ✓ Full | ✓ Full | - | - |
| Manual Testing | ✓ Full | - | ✓ Full | ✓ Full | ✓ Full | - | - |
| PDF Checker | ✓ Full | - | ✓ Full | ✓ Full | ✓ Full | - | - |
| Reports | ✓ Full | ✓ View-only | ✓ Team | ✓ Own | ✓ Full | ✓ Read-only | ✓ Full |
| Connectors | ✓ Full | - | - | - | - | - | ✓ Technical |
| Billing | ✓ Full | ✓ Full | - | - | - | - | - |
| Profile Settings | ✓ Full | ✓ Full | ✓ Full | ✓ Full | ✓ Full | ✓ Full | ✓ Full |
| User Flows | ✓ Full | ✓ Read | ✓ Read | ✓ Read | ✓ Read | ✓ Read | ✓ Read |
| Documentation | ✓ Full | ✓ Full | ✓ Full | ✓ Full | ✓ Full | ✓ Full | ✓ Full |

---

## Page Load Times & Performance

All pages are optimized for fast loading and smooth user experience:

- **Dashboard pages:** < 1.5 seconds
- **Tool pages:** < 2 seconds
- **Reports pages:** < 2.5 seconds (data-heavy)
- **Settings pages:** < 1 second
- **Documentation:** < 1 second

---

## Mobile Responsiveness

All pages are fully responsive with:
- Mobile-first design
- Touch-optimized interfaces
- Collapsible menus on mobile
- Responsive data tables
- Mobile-friendly forms
- Dropdown navigation for tabs (on mobile)

---

## Accessibility Features

Every page includes:
- Keyboard navigation support
- Screen reader compatibility
- ARIA labels and roles
- Focus management
- Skip to content links
- High contrast mode support
- Resizable text support

---

*Last Updated: October 28, 2025*
