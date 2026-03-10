import { ComplianceFinancialsPage } from "./components/ComplianceFinancialsPage";
import { ComplianceHealthcarePage } from "./components/ComplianceHealthcarePage";
import { ComplianceWorkforcePage } from "./components/ComplianceWorkforcePage";
import { ComplianceWCAG508Page } from "./components/ComplianceWCAG508";
import { WebsiteCheckPage } from "./components/WebsiteCheckPage";
import { ManualCheckPage } from "./components/ManualCheckPage";
import { PDFCheckPage } from "./components/PDFCheckPage";
import { ScanResultsPage } from "./components/ScanResultsPage";
import { AccessibilityAuditPage } from "./components/AccessibilityAuditPage";
import { ConnectorsPageEnhanced } from "./components/ConnectorsPageEnhanced";
import { ReportsPage } from "./components/ReportsPage";
import { SettingsPage } from "./components/SettingsPage";
import { BillingPageV2 } from "./components/BillingPageV2Restructured";
import { DocsPage } from "./components/DocsPage";
import { AcademyPage } from "./components/AcademyPage";
import { UserFlowsPage } from "./components/UserFlowsPage";
import { InfoPage } from "./components/InfoPage";
import { PermissionsPage } from "./components/PermissionsPage";
import { SitemapPage } from "./components/SitemapPage";
import { RoleAccessPage } from "./components/RoleAccessPage";
import AuditLogPage from "./components/AuditLogPage";
import PHIPolicyPage from "./components/PHIPolicyPage";
import { UserManagementPage } from "./components/UserManagementPage";
import { TeamManagementPage } from "./components/TeamManagementPage";
import OrgTreeView from "./components/OrgTreeView";
import FeatureFlagsPage from "./components/FeatureFlagsPage";
import { ProjectsPage } from "./components/ProjectsPage";

export interface RouteConfig {
  path: string;
  label: string;
  component: React.ComponentType<any>;
  requiresAuth: boolean;
  showInHeader?: boolean;
  headerCategory?: "main" | "compliance" | "tools" | "settings";
  pageTitle?: string;
  pageDescription?: string;
  features?: string[];
  // Permission requirements
  permission?: string; // Single permission code required
  anyPermissions?: string[]; // Any of these permissions required
  allPermissions?: string[]; // All of these permissions required
  featureKey?: string; // Feature key from FEATURES config
  featureAction?: "view" | "edit"; // Action type for feature
  requiresCompanyAdmin?: boolean; // Company admin only
  requiresPlatformAdmin?: boolean; // Platform super admin only
}

export const routes: RouteConfig[] = [
  // Landing / overview routes (for permission lookup)
  {
    path: "/compliance",
    label: "Compliance",
    component: ComplianceFinancialsPage, // placeholder for config
    requiresAuth: true,
    showInHeader: false,
    featureKey: "COMPLIANCE",
    featureAction: "view",
  },
  {
    path: "/accessibility",
    label: "Accessibility",
    component: ComplianceWCAG508Page, // placeholder for config
    requiresAuth: true,
    showInHeader: false,
    anyPermissions: [
      "website_check_view",
      "manual_check_view",
      "pdf_check_view",
      "compliance_financial_view",
      "compliance_healthcare_view",
      "compliance_update_view",
      "compliance_workforce_view",
    ],
  },
  // Compliance Routes
  {
    path: "/compliance/financials",
    label: "Financials",
    component: ComplianceFinancialsPage,
    requiresAuth: true,
    showInHeader: true,
    headerCategory: "compliance",
    pageTitle: "Compliance for Financials",
    pageDescription:
      "Ensure your financial applications meet accessibility standards",
    features: [
      "Financial sector compliance tracking",
      "WCAG 2.1 Level AA validation",
      "ADA Section 508 checks",
      "Automated scan scheduler",
      "Compliance reports",
      "Remediation tracking",
    ],
    featureKey: "COMPLIANCE",
    featureAction: "view",
  },
  {
    path: "/compliance/healthcare",
    label: "Healthcare",
    component: ComplianceHealthcarePage,
    requiresAuth: true,
    showInHeader: true,
    headerCategory: "compliance",
    pageTitle: "Compliance for Healthcare",
    pageDescription:
      "Ensure your healthcare applications meet accessibility standards",
    features: [
      "HIPAA compliance integration",
      "PHI data protection checks",
      "Screen reader compatibility",
      "Medical device interface testing",
      "Patient portal accessibility",
      "Healthcare-specific WCAG criteria",
    ],
    featureKey: "COMPLIANCE",
    featureAction: "view",
  },
  {
    path: "/compliance/workforce",
    label: "Workforce",
    component: ComplianceWorkforcePage,
    requiresAuth: true,
    showInHeader: true,
    headerCategory: "compliance",
    pageTitle: "Compliance for Workforce",
    pageDescription:
      "Ensure your workforce applications meet accessibility standards",
    features: [
      "Employee portal accessibility",
      "Time tracking system checks",
      "HR system compliance",
      "Benefits portal testing",
      "Internal tools validation",
      "Multi-language support testing",
    ],
    featureKey: "COMPLIANCE",
    featureAction: "view",
  },
  {
    path: "/accessibility/ci-cd",
    label: "CI/CD",
    component: ComplianceWCAG508Page,
    requiresAuth: true,
    showInHeader: true,
    headerCategory: "tools",
    pageTitle: "CI/CD",
    pageDescription:
      "Run accessibility and compliance checks as part of your CI/CD pipeline",
    features: [
      "WCAG 2.1 Level AA validation",
      "Section 508 compliance checks",
      "Automated accessibility scanning",
      "Screen reader compatibility testing",
      "Keyboard navigation validation",
      "Color contrast analysis",
    ],
    anyPermissions: ["website_check_view", "manual_check_view"], // Requires website or manual check access
  },

  // Tools Routes
  {
    path: "/tools/website-checker",
    label: "Website Scanner",
    component: WebsiteCheckPage,
    requiresAuth: true,
    showInHeader: true,
    headerCategory: "tools",
    pageTitle: "Website Accessibility Scanner",
    pageDescription:
      "Scan any website for WCAG compliance and get instant, actionable results",
    features: [
      "URL scanning",
      "Real-time validation",
      "WCAG 2.1 compliance check",
      "Live preview panel",
      "Detailed issue reporting",
      "Export scan results",
      "Schedule recurring scans",
    ],
    featureKey: "WEBSITE_CHECK",
    featureAction: "view",
  },
  {
    path: "/tools/manual-testing",
    label: "Manual Check",
    component: ManualCheckPage,
    requiresAuth: true,
    showInHeader: true,
    headerCategory: "tools",
    pageTitle: "Manual Accessibility Testing",
    pageDescription:
      "Record manual WCAG compliance checks with detailed evidence and notes",
    features: [
      "Manual test case creation",
      "JAWS screen reader import",
      "Evidence attachment",
      "Test result recording",
      "Saved records management",
      "Custom test scenarios",
      "Annotation tools",
    ],
    featureKey: "MANUAL_CHECK",
    featureAction: "view",
  },
  {
    path: "/tools/pdf-checker",
    label: "PDF Check",
    component: PDFCheckPage,
    requiresAuth: true,
    showInHeader: true,
    headerCategory: "tools",
    pageTitle: "PDF Accessibility Checker",
    pageDescription: "Upload and analyze PDF documents for WCAG compliance",
    features: [
      "PDF upload and analysis",
      "Document structure validation",
      "Reading order verification",
      "Alternative text checking",
      "Color contrast analysis",
      "PDF/UA compliance",
      "Remediation guidance",
    ],
    featureKey: "PDF_CHECK",
    featureAction: "view",
  },
  {
    path: "/tools/accessibility-audit",
    label: "Accessibility Audit",
    component: AccessibilityAuditPage,
    requiresAuth: true,
    showInHeader: false,
    pageTitle: "Accessibility Audit",
    pageDescription:
      "Manual testing for keyboard navigation, focus management, and screen reader compatibility",
    features: [
      "Keyboard navigation testing",
      "Focus management validation",
      "Screen reader compatibility",
      "ARIA implementation review",
      "Interactive element testing",
      "Custom audit templates",
    ],
  },

  // Data & Reports
  {
    path: "/reports",
    label: "Reports",
    component: ReportsPage,
    requiresAuth: true,
    showInHeader: true,
    headerCategory: "main",
    pageTitle: "Reports",
    pageDescription: "View and analyze past accessibility scan results",
    features: [
      "Historical scan data",
      "Trend analysis",
      "Compliance score tracking",
      "Detailed report viewer",
      "Export to PDF/CSV",
      "Custom date ranges",
      "Comparative analysis",
    ],
    featureKey: "REPORTS",
    featureAction: "view",
  },
  {
    path: "/scan-results",
    label: "Scan Results",
    component: ScanResultsPage,
    requiresAuth: true,
    showInHeader: false,
    pageTitle: "Scan Results",
    pageDescription: "Detailed accessibility report with actionable insights",
    features: [
      "Issue categorization",
      "Severity ranking",
      "Remediation suggestions",
      "Code snippets",
      "Visual highlighting",
      "Issue tracking",
      "Team assignment",
    ],
  },
  {
    path: "/results",
    label: "Results",
    component: ScanResultsPage,
    requiresAuth: true,
    showInHeader: false,
    featureKey: "REPORTS",
    featureAction: "view",
  },

  // Integration & Config
  {
    path: "/connectors",
    label: "Connectors",
    component: ConnectorsPageEnhanced,
    requiresAuth: true,
    showInHeader: true,
    headerCategory: "main",
    pageTitle: "Connectors",
    pageDescription: "Integrate with your existing tools and platforms",
    features: [
      "Third-party integrations",
      "API key management",
      "Webhook configuration",
      "Connection testing",
      "Sync status monitoring",
      "Custom connector setup",
      "Integration templates",
    ],
    featureKey: "CONNECTORS",
    featureAction: "view",
  },

  // Admin & Role Management
  {
    path: "/permissions",
    label: "Permissions",
    component: PermissionsPage,
    requiresAuth: true,
    showInHeader: true,
    headerCategory: "main",
    pageTitle: "Permissions Matrix",
    pageDescription:
      "Comprehensive permission matrix showing feature access across all user roles",
    features: [
      "Role permission overview",
      "Feature access matrix",
      "Access level indicators",
      "Full/View/Limited permissions",
      "7 user role types",
      "28 feature permissions",
    ],
  },
  {
    path: "/sitemap",
    label: "Sitemap",
    component: SitemapPage,
    requiresAuth: true,
    showInHeader: true,
    headerCategory: "main",
    pageTitle: "Application Sitemap",
    pageDescription: "Complete overview of accessible pages for each user role",
    features: [
      "Role-based page access",
      "Application structure",
      "Navigation hierarchy",
      "Page availability by role",
      "Clean card layout",
    ],
  },
  {
    path: "/role-access",
    label: "Features",
    component: RoleAccessPage,
    requiresAuth: true,
    showInHeader: true,
    headerCategory: "main",
    pageTitle: "Role-Based Access",
    pageDescription:
      "Detailed feature breakdown by user role with access level indicators",
    features: [
      "Role-based feature tabs",
      "Feature category breakdown",
      "Access level visualization",
      "Role descriptions",
      "Interactive role selection",
    ],
  },

  // Settings & Admin
  {
    path: "/settings",
    label: "Settings",
    component: SettingsPage,
    requiresAuth: true,
    showInHeader: false,
    featureKey: "PROFILE_SETTINGS",
    featureAction: "view",
  },
  {
    path: "/settings/profile",
    label: "Settings",
    component: SettingsPage,
    requiresAuth: true,
    showInHeader: false,
    pageTitle: "Settings",
    pageDescription: "Manage your account settings and preferences",
    features: [
      "Personal information",
      "Email preferences",
      "Notification settings",
      "Password management",
      "Two-factor authentication",
      "Session management",
      "Account deletion",
    ],
    featureKey: "PROFILE_SETTINGS",
    featureAction: "view",
  },
  {
    path: "/billing",
    label: "Billing",
    component: BillingPageV2,
    requiresAuth: true,
    showInHeader: true,
    headerCategory: "settings",
    pageTitle: "Billing & Subscription",
    pageDescription: "Manage your subscription and payment methods",
    features: [
      "Subscription management",
      "Payment method updates",
      "Invoice history",
      "Seat allocation",
      "Usage metrics",
      "Plan upgrades/downgrades",
      "Billing notifications",
    ],
    featureKey: "BILLING",
    featureAction: "view",
  },
  {
    path: "/settings/user-flows",
    label: "User Flows & Access",
    component: UserFlowsPage,
    requiresAuth: true,
    showInHeader: false,
    pageTitle: "User Flows & Role-Based Access",
    pageDescription:
      "View user permissions, workflows, and role-based access controls",
    features: [
      "Permission matrix viewer",
      "Role-based access details",
      "User type documentation",
      "Platform sitemap",
      "Admin feature overview",
      "Access control policies",
      "Role management guide",
    ],
  },

  // Documentation
  {
    path: "/docs",
    label: "Documentation",
    component: DocsPage,
    requiresAuth: true,
    showInHeader: false,
    pageTitle: "Documentation",
    pageDescription: "Access detailed documentation and guides",
    features: [
      "API documentation",
      "User guides",
      "Video tutorials",
      "Best practices",
      "WCAG guidelines",
      "Integration guides",
      "Troubleshooting",
    ],
    featureKey: "DOCS",
    featureAction: "view",
  },
  {
    path: "/academy",
    label: "Academy",
    component: AcademyPage,
    requiresAuth: true,
    showInHeader: false,
    pageTitle: "Academy",
    pageDescription:
      "Learn about accessibility and compliance through interactive courses",
    features: [
      "Interactive courses",
      "Certification programs",
      "Expert-led training",
      "Course progress tracking",
      "Assessments and quizzes",
      "Community forums",
    ],
    // No featureKey/featureAction: accessible to all roles
  },

  // Projects
  {
    path: "/projects",
    label: "Projects",
    component: ProjectsPage,
    requiresAuth: true,
    showInHeader: false,
    pageTitle: "Projects",
    pageDescription: "Organize your accessibility scans by project and team",
    features: [
      "Project creation and management",
      "Team assignment",
      "Project status tracking",
      "Scan organization",
      "Project filtering and search",
      "Project analytics",
    ],
  },
  {
    path: "/info",
    label: "Information",
    component: InfoPage,
    requiresAuth: true,
    showInHeader: false,
    pageTitle: "Information",
    pageDescription: "WCAG compliance criteria and accessibility guidelines",
    features: [
      "WCAG 2.1 guidelines",
      "Compliance criteria",
      "Accessibility principles",
      "Success criteria details",
      "Technique references",
      "Understanding documents",
    ],
  },

  // Additional Admin Pages
  {
    path: "/audit-log",
    label: "Audit Log",
    component: AuditLogPage,
    requiresAuth: true,
    showInHeader: false,
    pageTitle: "Audit Log",
    pageDescription: "View and manage audit logs for system activities",
    features: [
      "Activity tracking",
      "User actions",
      "Timestamps",
      "Event details",
      "Search and filter",
      "Export to CSV",
    ],
  },
  {
    path: "/phi-policy",
    label: "PHI Policy",
    component: PHIPolicyPage,
    requiresAuth: true,
    showInHeader: false,
    pageTitle: "PHI Policy",
    pageDescription: "Review and manage PHI data protection policies",
    features: [
      "PHI data handling guidelines",
      "Compliance requirements",
      "Data protection measures",
      "Policy updates",
      "Training resources",
      "Compliance checks",
    ],
  },
  {
    path: "/user-management",
    label: "User Management",
    component: UserManagementPage,
    requiresAuth: true,
    showInHeader: false,
    pageTitle: "User Management",
    pageDescription: "Manage user accounts and permissions",
    features: [
      "User creation and deletion",
      "Role assignment",
      "Access level management",
      "User activity monitoring",
      "Password reset",
      "Account lockout",
    ],
  },
  {
    path: "/users",
    label: "Users",
    component: UserManagementPage,
    requiresAuth: true,
    showInHeader: false,
    requiresCompanyAdmin: true,
  },
  {
    path: "/team",
    label: "Team",
    component: TeamManagementPage,
    requiresAuth: true,
    showInHeader: false,
    requiresCompanyAdmin: true,
  },
  {
    path: "/team-management",
    label: "Team Management",
    component: TeamManagementPage,
    requiresAuth: true,
    showInHeader: false,
    pageTitle: "Team Management",
    pageDescription: "Manage team members and their roles",
    features: [
      "Team member addition and removal",
      "Role assignment",
      "Access level management",
      "Team activity monitoring",
      "Password reset",
      "Account lockout",
    ],
  },
  {
    path: "/org-tree-view",
    label: "Org Tree View",
    component: OrgTreeView,
    requiresAuth: true,
    showInHeader: false,
    pageTitle: "Org Tree View",
    pageDescription: "Visualize and manage your organization's hierarchy",
    features: [
      "Hierarchical view of organization",
      "Role assignment",
      "Access level management",
      "User activity monitoring",
      "Password reset",
      "Account lockout",
    ],
  },
  {
    path: "/feature-flags",
    label: "Feature Flags",
    component: FeatureFlagsPage,
    requiresAuth: true,
    showInHeader: false,
    pageTitle: "Feature Flags",
    pageDescription: "Manage feature flags for different environments",
    features: [
      "Feature flag management",
      "Environment-specific flags",
      "Flag activation/deactivation",
      "User role access",
      "Feature documentation",
      "Testing and validation",
    ],
  },
];

// Helper function to get route by path (exact match)
export const getRouteByPath = (path: string): RouteConfig | undefined => {
  return routes.find((route) => route.path === path);
};

/**
 * Get route config for a path, using longest segment match (e.g. /reports/scan/1/2 -> /reports config)
 */
export const getRouteConfigForPath = (path: string): RouteConfig | undefined => {
  let current = path.replace(/\/$/, "") || "/";
  while (current) {
    const config = getRouteByPath(current);
    if (config) return config;
    const parts = current.split("/").filter(Boolean);
    if (parts.length === 0) break;
    parts.pop();
    current = parts.length > 0 ? "/" + parts.join("/") : "";
  }
  return undefined;
};

// Helper function to get all routes for a specific category
export const getRoutesByCategory = (category: string): RouteConfig[] => {
  return routes.filter(
    (route) => route.headerCategory === category && route.showInHeader
  );
};
