import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Globe, ClipboardCheck, FileText, Building2, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ReportWidget } from "./ReportWidget";
import { DonutChart } from "./DonutChart";
import { ProgressStats } from "./ProgressStats";
import { HorizontalBarChart } from "./HorizontalBarChart";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { useAppSelector } from "../../store/hooks";
import {
  getPdfAccessibilityDashboard,
  getWebsiteComplianceDashboard,
} from "../../lib/api/companies";
import {
  getMultiCompanyOverview,
  statusToColor,
} from "../../lib/api/dashboard";

function formatLastScan(lastScanAt: string | null): string {
  if (!lastScanAt) return "—";
  try {
    const date = new Date(lastScanAt);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  } catch {
    return "—";
  }
}

export function ComplianceReports() {
  const navigate = useNavigate();
  const userInfo = useAppSelector((state) => state.user.userInfo);
  const companyMembership = userInfo?.company_memberships?.[0];
  const companyId =
    companyMembership?.id || companyMembership?.company_id || "";
  const isPlatformSuperAdmin = userInfo?.is_platform_super_admin ?? false;

  const {
    data: websiteCompliance,
    isLoading: isWebsiteComplianceLoading,
    error: websiteComplianceError,
  } = useQuery({
    queryKey: ["dashboard", "website-compliance", companyId],
    queryFn: () => getWebsiteComplianceDashboard(companyId),
    enabled: !!companyId,
  });

  const {
    data: pdfAccessibility,
    isLoading: isPdfLoading,
    error: pdfError,
  } = useQuery({
    queryKey: ["dashboard", "pdf-accessibility", companyId],
    queryFn: () => getPdfAccessibilityDashboard(companyId),
    enabled: !!companyId,
  });

  const {
    data: multiCompanyOverview,
    isLoading: isMultiCompanyLoading,
    error: multiCompanyError,
  } = useQuery({
    queryKey: ["dashboard", "multi-company-overview"],
    queryFn: getMultiCompanyOverview,
    enabled: isPlatformSuperAdmin,
  });

  const pdfData = useMemo(() => {
    if (!pdfAccessibility) {
      return {
        compliant: 34,
        issuesFound: 12,
        notChecked: 5,
        totalPDFs: 51,
        complianceRate: 67,
        lastScanAt: null as string | null,
      };
    }
    const notChecked = Math.max(
      0,
      pdfAccessibility.total_pdfs -
        pdfAccessibility.compliant -
        pdfAccessibility.issues_found
    );
    return {
      compliant: pdfAccessibility.compliant,
      issuesFound: pdfAccessibility.issues_found,
      notChecked,
      totalPDFs: pdfAccessibility.total_pdfs,
      complianceRate: Math.round(pdfAccessibility.compliance_rate),
      lastScanAt: pdfAccessibility.last_scan_at,
    };
  }, [pdfAccessibility]);

  const websiteData = useMemo(() => {
    if (!websiteCompliance) {
      return {
        passed: {
          value: 68,
          percentage: 85,
          label: "Passed",
          color: "#22c55e",
        },
        failed: {
          value: 12,
          percentage: 15,
          label: "Failed",
          color: "#ef4444",
        },
      };
    }
    const passRate = Math.round(websiteCompliance.pass_rate);
    return {
      passed: {
        value: websiteCompliance.passed_checks,
        percentage: passRate,
        label: "Passed",
        color: "#22c55e",
      },
      failed: {
        value: websiteCompliance.failed_checks,
        percentage: 100 - passRate,
        label: "Failed",
        color: "#ef4444",
      },
    };
  }, [websiteCompliance]);

  // Manual Testing Data
  const manualTestingData = {
    completed: {
      value: 145,
      label: "Completed",
      color: "#22c55e",
    },
    pending: {
      value: 23,
      label: "Pending",
      color: "#f59e0b",
    },
    inProgress: {
      value: 8,
      label: "In Progress",
      color: "#3b82f6",
    },
  };

  const manualTestingSummary = {
    completionRate: 82,
    avgTime: "12 min/check",
  };

  const companiesData = useMemo(() => {
    if (!multiCompanyOverview?.companies?.length) return [];
    return multiCompanyOverview.companies.map((c) => ({
      name: c.name,
      compliance: c.compliance_score,
      color: statusToColor(c.status),
    }));
  }, [multiCompanyOverview]);

  return (
    <div className='mb-8'>
      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        {/* Widget 1: Website Compliance */}
        <ReportWidget
          title='Website Compliance'
          icon={Globe}
          cta={(websiteCompliance?.total_scans ?? 0) > 0 ? { text: "View Full Report", route: "/reports/website-checks" } : undefined}
        >
          {isWebsiteComplianceLoading && !websiteCompliance ? (
            <div className='space-y-3 py-2'>
              <div className='h-48 rounded-lg bg-muted animate-pulse' />
              <div className='space-y-1 text-sm'>
                <div className='h-4 rounded bg-muted animate-pulse' />
                <div className='h-4 rounded bg-muted animate-pulse' />
              </div>
            </div>
          ) : websiteComplianceError ? (
            <div className='py-4 text-sm text-muted-foreground'>
              Unable to load website compliance data.
            </div>
          ) : !websiteCompliance || websiteCompliance.total_scans === 0 ? (
            <div className='py-8 text-center space-y-4'>
              <div className='text-muted-foreground'>
                <p className='mb-2'>No website scans yet.</p>
                <p className='text-sm'>Start checking your website for accessibility compliance.</p>
              </div>
              <Button
                onClick={() => navigate("/tools/website-checker")}
                className='bg-brand-blue hover:bg-brand-blue/90 text-white'
              >
                Start Website Scan
                <ArrowRight className='ml-2 h-4 w-4' />
              </Button>
            </div>
          ) : (
            <>
              <DonutChart data={websiteData} />
              <div className='mt-4 space-y-1 text-sm text-muted-foreground'>
                <div className='flex items-center justify-between'>
                  <span>Total Scans</span>
                  <span className='text-foreground font-medium'>
                    {websiteCompliance?.total_scans ?? "—"}
                  </span>
                </div>
                <div className='flex items-center justify-between'>
                  <span>Passed Scans</span>
                  <span className='text-foreground font-medium text-green-600 dark:text-green-400'>
                    {websiteCompliance?.passed_checks ?? "—"}
                  </span>
                </div>
                <div className='flex items-center justify-between'>
                  <span>Failed Scans</span>
                  <span className='text-foreground font-medium text-red-600 dark:text-red-400'>
                    {websiteCompliance?.failed_checks ?? "—"}
                  </span>
                </div>
                <div className='flex items-center justify-between pt-1 border-t'>
                  <span>Last Scan</span>
                  <span className='text-foreground'>
                    {formatLastScan(websiteCompliance?.last_scan_at ?? null)}
                  </span>
                </div>
              </div>
            </>
          )}
        </ReportWidget>

        {/* Widget 2: Manual Testing Progress */}
        {/* <ReportWidget
          title="Manual Testing Progress"
          icon={ClipboardCheck}
          cta={{ text: "View Details", route: "/reports/manual-checks" }}
        >
          <ProgressStats
            data={manualTestingData}
            summary={manualTestingSummary}
          />
        </ReportWidget> */}

        {/* Widget 3: PDF Accessibility */}
        <ReportWidget
          title='PDF Accessibility'
          icon={FileText}
          cta={(pdfAccessibility?.total_pdfs ?? 0) > 0 ? { text: "View PDF Reports", route: "/reports/pdf-checks" } : undefined}
        >
          {isPdfLoading && !pdfAccessibility ? (
            <div className='space-y-3 py-2'>
              <div className='h-12 rounded-lg bg-muted animate-pulse' />
              <div className='h-12 rounded-lg bg-muted animate-pulse' />
              <div className='h-12 rounded-lg bg-muted animate-pulse' />
              <div className='mt-4 pt-4 border-t space-y-2'>
                <div className='h-4 rounded bg-muted animate-pulse' />
                <div className='h-4 rounded bg-muted animate-pulse' />
              </div>
            </div>
          ) : pdfError ? (
            <div className='py-4 text-sm text-muted-foreground'>
              Unable to load PDF accessibility data.
            </div>
          ) : !pdfAccessibility || pdfAccessibility.total_pdfs === 0 ? (
            <div className='py-8 text-center space-y-4'>
              <div className='text-muted-foreground'>
                <p className='mb-2'>No PDF scans yet.</p>
                <p className='text-sm'>Check your PDF documents for accessibility compliance.</p>
              </div>
              <Button
                onClick={() => navigate("/tools/pdf-checker")}
                className='bg-brand-blue hover:bg-brand-blue/90 text-white'
              >
                Start PDF Check
                <ArrowRight className='ml-2 h-4 w-4' />
              </Button>
            </div>
          ) : (
            <>
              <div className='space-y-1 text-sm text-muted-foreground'>
                <div className='flex items-center justify-between'>
                  <span>Total Scans</span>
                  <span className='text-foreground font-medium'>
                    {pdfData.totalPDFs}
                  </span>
                </div>
                <div className='flex items-center justify-between'>
                  <span>Passed Scans</span>
                  <span className='text-foreground font-medium text-green-600 dark:text-green-400'>
                    {pdfData.compliant}
                  </span>
                </div>
                <div className='flex items-center justify-between'>
                  <span>Failed Scans</span>
                  <span className='text-foreground font-medium text-red-600 dark:text-red-400'>
                    {pdfData.issuesFound}
                  </span>
                </div>
              </div>
              <div className='mt-4 space-y-3'>
                <div className='flex items-center justify-between p-3 rounded-lg bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800'>
                  <span className='text-sm'>Compliant</span>
                  <Badge className='bg-green-600 text-white'>
                    {pdfData.compliant}
                  </Badge>
                </div>
                <div className='flex items-center justify-between p-3 rounded-lg bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-800'>
                  <span className='text-sm'>Issues Found</span>
                  <Badge className='bg-orange-600 text-white'>
                    {pdfData.issuesFound}
                  </Badge>
                </div>
              </div>
              <div className='mt-4 pt-4 border-t text-sm'>
                <div className='flex items-center justify-between mb-2'>
                  <span className='text-muted-foreground'>Compliance Rate</span>
                  <span className='text-brand-teal'>
                    {pdfData.complianceRate}%
                  </span>
                </div>
                {pdfAccessibility && (
                  <div className='flex items-center justify-between'>
                    <span className='text-muted-foreground'>Last Scan</span>
                    <span className='text-foreground'>
                      {formatLastScan(pdfData.lastScanAt)}
                    </span>
                  </div>
                )}
              </div>
            </>
          )}
        </ReportWidget>

        {/* Widget 4: Multi-Company Overview (platform super admin only) */}
        {isPlatformSuperAdmin && (
          <ReportWidget
            title='Multi-Company Overview'
            icon={Building2}
            // cta={{ text: "View All Companies", route: "/reports/companies" }}
          >
            {isMultiCompanyLoading && !multiCompanyOverview ? (
              <div className='space-y-3 py-2'>
                <div className='h-48 rounded-lg bg-muted animate-pulse' />
                <div className='pt-4 border-t space-y-2'>
                  <div className='h-4 rounded bg-muted animate-pulse' />
                  <div className='h-4 rounded bg-muted animate-pulse' />
                </div>
              </div>
            ) : multiCompanyError ? (
              <div className='py-4 text-sm text-muted-foreground'>
                Unable to load multi-company overview.
              </div>
            ) : (
              <>
                <HorizontalBarChart data={companiesData} />
                <div className='mt-4 pt-4 border-t text-sm'>
                  <div className='flex items-center justify-between mb-2'>
                    <span className='text-muted-foreground'>
                      Total Companies
                    </span>
                    <span className='text-foreground'>
                      {multiCompanyOverview?.total_companies ?? 0}
                    </span>
                  </div>
                  <div className='flex items-center justify-between'>
                    <span className='text-muted-foreground'>
                      Avg. Compliance
                    </span>
                    <span className='text-brand-teal'>
                      {multiCompanyOverview != null
                        ? `${Number(
                            multiCompanyOverview.avg_compliance
                          ).toFixed(1)}%`
                        : "—"}
                    </span>
                  </div>
                </div>
              </>
            )}
          </ReportWidget>
        )}
      </div>
    </div>
  );
}
