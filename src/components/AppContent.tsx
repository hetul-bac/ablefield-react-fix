import { useEffect } from "react";
import { Route, Routes, Navigate } from "react-router-dom";
import { ComplianceLandingPage } from "./ComplianceLandingPage";
import { UIComponentShowcase } from "./UIComponentShowcase";
import { PageHeaderShowcase } from "./PageHeaderShowcase";
import { DesignSystemPage } from "./DesignSystemPage";
import { Header } from "./Header";
import { BillingAdminHeader } from "./BillingAdminHeader";
import { SuperAdminDashboard } from "./SuperAdminDashboard";
import { BillingDashboard } from "./BillingDashboard";
import { ComplianceOfficerDashboard } from "./ComplianceOfficerDashboard";
import { AccessibilityDashboard } from "./AccessibilityDashboard";
import { ScannerForm } from "./ScannerForm";
import { WebsiteCheckPage } from "./WebsiteCheckPage";
import { ReportsPage } from "./ReportsPage";
import { ScanReportDetailPage } from "./ScanReportDetailPage";
import { DocsPage } from "./DocsPage";
import { AcademyPage } from "./AcademyPage";
import { CertificatesPage } from "./academy/CertificatesPage";
import { CourseDetailPage } from "./academy/CourseDetailPage";
import { VideoDetailPage } from "./academy/VideoDetailPage";
import { DocumentationDetailPage } from "./academy/DocumentationDetailPage";
import { HelpArticlePage } from "./academy/HelpArticlePage";
import { BillingPage } from "./BillingPage";
import { BillingPageV2 } from "./BillingPageV2Restructured";
import { UserManagementPage } from "./UserManagementPage";
import { TeamManagementPage } from "./TeamManagementPage";
import { ConnectorsPageEnhanced } from "./ConnectorsPageEnhanced";
import { ManualCheckPage } from "./ManualCheckPage";
import { PDFCheckPage } from "./PDFCheckPage";
import { ComplianceHealthcarePage } from "./ComplianceHealthcarePage";
import { ComplianceFinancialsPage } from "./ComplianceFinancialsPage";
import { ComplianceWorkforcePage } from "./ComplianceWorkforcePage";
import { ComplianceWCAG508Page } from "./ComplianceWCAG508";
import { PermissionsPage } from "./PermissionsPage";
import { SitemapPage } from "./SitemapPage";
import { RoleAccessPage } from "./RoleAccessPage";
import { ProtectedRoute } from "./ProtectedRoute";
import { ProtectedRouteByPath } from "../lib/route-helpers";
import { PERMISSION_CODES } from "../lib/permissions";
import { ProjectsPage } from "./ProjectsPage";
import { SettingsPage } from "./SettingsPage";
import { ProfileSettingsPage } from "./ProfileSettingsPage";
import { WorkspaceSettingsPage } from "./WorkspaceSettingsPage";
import { AccessibilityAuditPage } from "./AccessibilityAuditPage";
import { SidebarNavigationWireframe } from "./SidebarNavigationWireframe";
import {
  useProject,
  mockComplianceOfficerProjects,
} from "../lib/project-context";
import { useUser } from "../lib/user-context";
import { ResultsPage } from "./results/ResultsPage";
import { PrivacyBanner } from "./privacy/PrivacyBanner";
import { Toaster } from "./ui/sonner";
import { PricingPage } from "./PricingPage";
import { PricingSelectionView } from "./PricingSelectionView";
import { ReportDetailPage } from "./ReportDetailPage";
import AuditLogPage from "./AuditLogPage";
import FeatureFlagsPage from "./FeatureFlagsPage";
import { PDFScanDetailPage } from "./PDFScanDetailPage";
import { FloatingAIAssistant } from "./FloatingAIAssistant";
import { PaymentGatewayPage } from "./PaymentGatewayPage";
import { AdminPanelPage } from "./admin-panel/AdminPanelPage";

interface UserData {
  name: string;
  email: string;
}

interface AppContentProps {
  username: string;
  userRole: string;
  userData: UserData;
  onLogout: () => void;
  onUpdateProfile: (data: UserData) => void;
}

export function AppContent({
  username,
  userRole,
  userData,
  onLogout,
  onUpdateProfile,
}: AppContentProps) {
  const { selectedProject } = useProject();
  const { getCompany, getProjects, isCompanyAdmin, isPlatformSuperAdmin, isLoading: isUserLoading } = useUser();

  // User is in company but has no role/project assigned yet (invited, pending assignment)
  const hasCompany = !!getCompany();
  const hasProjects = (getProjects()?.length ?? 0) > 0;
  const isPendingAssignment =
    !isUserLoading &&
    hasCompany &&
    !hasProjects &&
    !isCompanyAdmin() &&
    !isPlatformSuperAdmin();

  // Set compliance officer project if role is compliance
  useEffect(() => {
    if (userRole === "compliance" && !selectedProject) {
      // Default to first project for compliance officers
      const firstProject = mockComplianceOfficerProjects[0];
      if (firstProject) {
        // Would call setSelectedProject here if needed
      }
    }
  }, [userRole, selectedProject]);

  // Use same single loading screen as App.tsx (no header) until user context is ready — avoids second loading screen
  if (isUserLoading) {
    return (
      <div className='min-h-screen flex items-center justify-center bg-background'>
        <div className='text-center'>
          <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 dark:border-gray-100 mx-auto' />
          <p className='mt-4 text-gray-600 dark:text-gray-400'>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Header Component */}
      {userRole === "billingAdmin" ? (
        <BillingAdminHeader
          userName={username}
          onLogout={onLogout}
          userRole={userRole}
        />
      ) : (
        <Header userName={username} onLogout={onLogout} userRole={userRole} />
      )}

      {/* Main Content Section */}
      <main
        id='main-content'
        className='flex-1 bg-gray-50 dark:bg-gray-950/50'
        tabIndex={-1}
      >
        {isPendingAssignment ? (
          <div className='flex flex-1 min-h-0 items-center justify-center p-8'>
            <div className='max-w-md rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-sm p-8 text-center'>
              <div className='mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400'>
                <svg className='h-6 w-6' fill='none' viewBox='0 0 24 24' stroke='currentColor' aria-hidden>
                  <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' />
                </svg>
              </div>
              <h2 className='text-lg font-semibold text-gray-900 dark:text-white mb-2'>
                Pending access
              </h2>
              <p className='text-sm text-gray-600 dark:text-gray-400'>
                You’ve been invited to this workspace but don’t have a role or project assigned yet.
                A company admin needs to assign you to a project and role before you can access content here.
              </p>
              <p className='mt-4 text-xs text-muted-foreground'>
                If you believe this is an error, contact your workspace administrator.
              </p>
            </div>
          </div>
        ) : (
        <Routes>
          {/* Dashboard Routes - protected by dashboard_view */}
          <Route
            path='/'
            element={
              <ProtectedRoute permission={PERMISSION_CODES.DASHBOARD_VIEW}>
                {userRole === "billingAdmin" ? (
                  <BillingDashboard userName={username} />
                ) : userRole === "compliance" ? (
                  <ComplianceOfficerDashboard />
                ) : (
                  <SuperAdminDashboard />
                )}
              </ProtectedRoute>
            }
          />
          <Route path='/dashboard' element={<Navigate to='/' replace />} />

          {/* Landing Pages */}
          <Route
            path='/accessibility'
            element={
              <ProtectedRouteByPath path='/accessibility'>
                <AccessibilityDashboard />
              </ProtectedRouteByPath>
            }
          />
          <Route
            path='/compliance'
            element={
              <ProtectedRouteByPath path='/compliance'>
                <ComplianceLandingPage />
              </ProtectedRouteByPath>
            }
          />

          {/* Compliance Routes */}
          <Route
            path='/compliance/financials'
            element={
              <ProtectedRouteByPath path='/compliance/financials'>
                <ComplianceFinancialsPage />
              </ProtectedRouteByPath>
            }
          />
          <Route
            path='/compliance/healthcare'
            element={
              <ProtectedRouteByPath path='/compliance/healthcare'>
                <ComplianceHealthcarePage />
              </ProtectedRouteByPath>
            }
          />
          <Route
            path='/compliance/workforce'
            element={
              <ProtectedRouteByPath path='/compliance/workforce'>
                <ComplianceWorkforcePage />
              </ProtectedRouteByPath>
            }
          />
          <Route
            path='/accessibility/ci-cd'
            element={
              <ProtectedRouteByPath path='/accessibility/ci-cd'>
                <ComplianceWCAG508Page />
              </ProtectedRouteByPath>
            }
          />

          {/* Tool Routes */}
          <Route
            path='/tools/website-checker'
            element={
              <ProtectedRouteByPath path='/tools/website-checker'>
                <WebsiteCheckPage />
              </ProtectedRouteByPath>
            }
          />
          <Route
            path='/tools/manual-testing'
            element={
              <ProtectedRouteByPath path='/tools/manual-testing'>
                <ManualCheckPage />
              </ProtectedRouteByPath>
            }
          />
          <Route
            path='/tools/pdf-checker'
            element={<Navigate to='/tools/pdf-checker/scan' replace />}
          />
          <Route
            path='/tools/pdf-checker/scan'
            element={
              <ProtectedRouteByPath path='/tools/pdf-checker'>
                <PDFCheckPage />
              </ProtectedRouteByPath>
            }
          />
          <Route
            path='/tools/pdf-checker/results'
            element={
              <ProtectedRouteByPath path='/tools/pdf-checker'>
                <PDFCheckPage />
              </ProtectedRouteByPath>
            }
          />
          <Route
            path='/tools/pdf-checker/results/:scanId'
            element={
              <ProtectedRouteByPath path='/tools/pdf-checker'>
                <PDFCheckPage />
              </ProtectedRouteByPath>
            }
          />
          <Route
            path='/tools/pdf-checker/standards'
            element={
              <ProtectedRouteByPath path='/tools/pdf-checker'>
                <PDFCheckPage />
              </ProtectedRouteByPath>
            }
          />

          {/* Project Management */}
          <Route
            path='/projects'
            element={
              <ProtectedRouteByPath path='/projects'>
                <ProjectsPage />
              </ProtectedRouteByPath>
            }
          />
          <Route
            path='/projects/:projectId/audit'
            element={
              <ProtectedRouteByPath path='/projects'>
                <AccessibilityAuditPage />
              </ProtectedRouteByPath>
            }
          />

          {/* Results Page */}
          <Route
            path='/results/:scanId'
            element={
              <ProtectedRouteByPath path='/results'>
                <ResultsPage />
              </ProtectedRouteByPath>
            }
          />

          {/* Reports */}
          <Route
            path='/reports'
            element={
              <ProtectedRouteByPath path='/reports'>
                <ReportsPage />
              </ProtectedRouteByPath>
            }
          />
          <Route
            path='/reports/scan/:projectId/:scanId'
            element={
              <ProtectedRouteByPath path='/reports'>
                <ScanReportDetailPage />
              </ProtectedRouteByPath>
            }
          />
          <Route
            path='/reports/:reportId'
            element={
              <ProtectedRouteByPath path='/reports'>
                <ReportDetailPage />
              </ProtectedRouteByPath>
            }
          />

          {/* Docs and Academy */}
          <Route
            path='/docs'
            element={
              <ProtectedRouteByPath path='/docs'>
                <DocsPage />
              </ProtectedRouteByPath>
            }
          />
          <Route
            path='/academy'
            element={
              <ProtectedRouteByPath path='/academy'>
                <AcademyPage />
              </ProtectedRouteByPath>
            }
          />
          <Route
            path='/academy/course/:courseId'
            element={
              <ProtectedRouteByPath path='/academy'>
                <CourseDetailPage />
              </ProtectedRouteByPath>
            }
          />
          <Route
            path='/academy/video/:videoId'
            element={
              <ProtectedRouteByPath path='/academy'>
                <VideoDetailPage />
              </ProtectedRouteByPath>
            }
          />
          <Route
            path='/academy/documentation/:docId'
            element={
              <ProtectedRouteByPath path='/academy'>
                <DocumentationDetailPage />
              </ProtectedRouteByPath>
            }
          />
          <Route
            path='/academy/help-article/:articleId'
            element={
              <ProtectedRouteByPath path='/academy'>
                <HelpArticlePage />
              </ProtectedRouteByPath>
            }
          />
          <Route
            path='/academy/certificates'
            element={
              <ProtectedRouteByPath path='/academy'>
                <CertificatesPage />
              </ProtectedRouteByPath>
            }
          />

          {/* Integrations / Connectors */}
          <Route
            path='/connectors'
            element={
              <ProtectedRouteByPath path='/connectors'>
                <ConnectorsPageEnhanced />
              </ProtectedRouteByPath>
            }
          />
          {/* Connector detail/purchase pages removed; all actions use dialogs. Redirect any old links to main Connectors page. */}
          <Route
            path='/connectors/aws'
            element={<Navigate to='/connectors' replace />}
          />
          <Route
            path='/connectors/okta'
            element={<Navigate to='/connectors' replace />}
          />
          <Route
            path='/connectors/sap'
            element={<Navigate to='/connectors' replace />}
          />
          <Route
            path='/connectors/salesforce'
            element={<Navigate to='/connectors' replace />}
          />
          <Route
            path='/connectors/microsoft'
            element={<Navigate to='/connectors' replace />}
          />
          <Route
            path='/connectors/service-now'
            element={<Navigate to='/connectors' replace />}
          />
          <Route
            path='/connectors/workday'
            element={<Navigate to='/connectors' replace />}
          />
          <Route
            path='/connectors/ui-path'
            element={<Navigate to='/connectors' replace />}
          />
          <Route
            path='/connectors/:connectorId'
            element={<Navigate to='/connectors' replace />}
          />

          {/* Billing */}
          <Route
            path='/billing'
            element={
              <ProtectedRouteByPath path='/billing'>
                <BillingPageV2 userRole={userRole as any} />
              </ProtectedRouteByPath>
            }
          />
          <Route
            path='/settings/billing'
            element={<Navigate to='/billing' replace />}
          />
          <Route path='/admin-panel' element={<Navigate to="/admin-panel/dashboard" replace />} />
          <Route path='/admin-panel/:section' element={<AdminPanelPage />} />
          <Route
            path='/pricing'
            element={
              <ProtectedRouteByPath path='/pricing'>
                <PricingPage />
              </ProtectedRouteByPath>
            }
          />
          <Route
            path='/pricing-selection'
            element={
              <ProtectedRouteByPath path='/pricing-selection'>
                <PricingSelectionView />
              </ProtectedRouteByPath>
            }
          />
          <Route
            path='/payment-gateway'
            element={
              <ProtectedRouteByPath path='/payment-gateway'>
                <PaymentGatewayPage />
              </ProtectedRouteByPath>
            }
          />

          {/* User Management - company admin only */}
          <Route
            path='/users'
            element={
              <ProtectedRouteByPath path='/users'>
                <UserManagementPage />
              </ProtectedRouteByPath>
            }
          />
          <Route
            path='/team'
            element={
              <ProtectedRouteByPath path='/team'>
                <TeamManagementPage />
              </ProtectedRouteByPath>
            }
          />

          {/* Settings */}
          <Route
            path='/settings'
            element={
              <ProtectedRouteByPath path='/settings'>
                <SettingsPage />
              </ProtectedRouteByPath>
            }
          />
          <Route
            path='/settings/profile'
            element={
              <ProtectedRouteByPath path='/settings/profile'>
                <ProfileSettingsPage
                  userData={userData}
                  onUpdateProfile={onUpdateProfile}
                />
              </ProtectedRouteByPath>
            }
          />
          <Route
            path='/settings/workspace'
            element={
              <ProtectedRouteByPath path='/settings/workspace'>
                <WorkspaceSettingsPage />
              </ProtectedRouteByPath>
            }
          />
          <Route
            path='/settings/billing'
            element={<Navigate to='/billing' replace />}
          />

          {/* Admin Routes */}
          <Route
            path='/permissions'
            element={
              <ProtectedRouteByPath path='/permissions'>
                <PermissionsPage />
              </ProtectedRouteByPath>
            }
          />
          <Route
            path='/role-access'
            element={
              <ProtectedRouteByPath path='/role-access'>
                <RoleAccessPage />
              </ProtectedRouteByPath>
            }
          />
          <Route
            path='/sitemap'
            element={
              <ProtectedRouteByPath path='/sitemap'>
                <SitemapPage />
              </ProtectedRouteByPath>
            }
          />
          <Route
            path='/audit-log'
            element={
              <ProtectedRouteByPath path='/audit-log'>
                <AuditLogPage />
              </ProtectedRouteByPath>
            }
          />
          <Route
            path='/feature-flags'
            element={
              <ProtectedRouteByPath path='/feature-flags'>
                <FeatureFlagsPage />
              </ProtectedRouteByPath>
            }
          />

          {/* UI Component Showcase */}
          <Route
            path='/button'
            element={
              <div className='max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12'>
                <UIComponentShowcase />
              </div>
            }
          />

          {/* UI Component Library - Main Design System Page */}
          <Route path='/ui-components' element={<UIComponentShowcase />} />

          {/* Design System - Alternative Typography-Focused Page */}
          <Route path='/design-system' element={<DesignSystemPage />} />

          {/* PageHeader Showcase */}
          <Route path='/page-header' element={<PageHeaderShowcase />} />

          {/* Sidebar Navigation Wireframe - Phase 2 Preview */}
          <Route
            path='/sidebar-wireframe'
            element={<SidebarNavigationWireframe />}
          />

          {/* 404 - Redirect to home */}
          <Route path='*' element={<Navigate to='/' replace />} />
        </Routes>
        )}
      </main>

      {/* Privacy Banner */}
      <PrivacyBanner />

      {/* Toast Notifications */}
      <Toaster />

      {/* Floating AI Assistant */}
      <FloatingAIAssistant userRole={userRole} />
    </>
  );
}
