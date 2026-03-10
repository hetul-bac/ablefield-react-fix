import { useMemo } from "react";
import { QuickActionsSimple } from "./dashboard/QuickActionsSimple";
import { ComplianceOverviewSection } from "./dashboard/ComplianceOverviewSection";
import { ComplianceReports } from "./dashboard/ComplianceReports";
import { BillingOverview } from "./dashboard/BillingOverview";
import { RecentScansWidget } from "./RecentScansWidget";
import { IntegrationsSection } from "./dashboard/IntegrationsSection";
import { PageHeader } from "./PageHeader";
import { useUser } from "../lib/user-context";
import { shouldShowBillingNav, type UserRole } from "../lib/role-permissions";
import {
  PERMISSION_CODES,
  BILLING_VIEW_PERMISSIONS,
  BILLING_EDIT_PERMISSIONS,
} from "../lib/permissions";

function getSessionRole(): UserRole | undefined {
  try {
    const session = localStorage.getItem("ablefield_session");
    if (session) {
      const parsed = JSON.parse(session);
      if (parsed.role) return parsed.role as UserRole;
    }
  } catch {
    // ignore
  }
  return undefined;
}

export function SuperAdminDashboard() {
  const {
    isCompanyAdmin,
    isPlatformSuperAdmin,
    hasAnyPermission,
    hasPermission,
  } = useUser();
  const sessionRole = useMemo(getSessionRole, []);
  const canViewBilling = shouldShowBillingNav({
    role: sessionRole,
    isCompanyAdmin: isCompanyAdmin(),
    isPlatformSuperAdmin: isPlatformSuperAdmin(),
    hasBillingPermission: hasAnyPermission([
      ...BILLING_VIEW_PERMISSIONS,
      ...BILLING_EDIT_PERMISSIONS,
    ]),
  });

  const canViewAccessibilityTools = hasAnyPermission([
    PERMISSION_CODES.WEBSITE_CHECK_VIEW,
    PERMISSION_CODES.MANUAL_CHECK_VIEW,
    PERMISSION_CODES.PDF_CHECK_VIEW,
  ]);
  const canViewConnectors = hasPermission(PERMISSION_CODES.CONNECTORS_VIEW);
  const canViewCompliance = hasPermission(PERMISSION_CODES.COMPLIANCE_VIEW);
  const canViewReports = hasPermission(PERMISSION_CODES.REPORTS_VIEW);

  return (
    <>
      {/* Page Header */}
      <PageHeader
        title="Dashboard"
        description="Accessibility and compliance through GenAI, AI agents and Automation"
      />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Section 1: AI for Adaptive Assurance - HIDDEN (keep for later use) */}
        {/* <AIComplianceSection /> */}

        {/* Section 2: Accessibility Tools — hide if no tool permission */}
        {canViewAccessibilityTools && <QuickActionsSimple />}

        {/* Section 3: Integrations & Connectors — hide if no connectors permission */}
        {canViewConnectors && <IntegrationsSection />}

        {/* Section 4: Compliance Overview — hide if no compliance permission */}
        {canViewCompliance && <ComplianceOverviewSection />}

        {/* Section 5: Recent Activity — hide if no reports permission */}
        {canViewReports && (
          <div>
            <h2 className="text-2xl text-brand-blue dark:text-white mb-6">
              Recent Activity
            </h2>
            <RecentScansWidget />
          </div>
        )}

        {/* Section 6: Accessibility Reporting Overview — hide if no reports permission */}
        {canViewReports && <ComplianceReports />}

        {/* Section 7: Administrative & Billing Overview (hide for super admin) */}
        {canViewBilling && !isPlatformSuperAdmin() && <BillingOverview />}
      </div>
    </>
  );
}