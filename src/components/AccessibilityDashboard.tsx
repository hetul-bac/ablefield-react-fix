import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import {
  Globe,
  FileCheck,
  FileText,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Activity,
  Clock,
  Plus,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "./PageHeader";
import { useAppSelector } from "../store/hooks";
import {
  getWebsiteComplianceDashboard,
  getPdfAccessibilityDashboard,
} from "../lib/api/companies";
import { ComplianceReports } from "./dashboard/ComplianceReports";

interface MetricCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  trend?: string;
  trendUp?: boolean;
  color?: string;
}

function MetricCard({
  title,
  value,
  icon,
  trend,
  trendUp,
  color = "brand-teal",
}: MetricCardProps) {
  return (
    <Card className='p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
      <div className='flex items-start justify-between mb-4'>
        <div className='flex-1'>
          <p className='text-sm text-gray-600 dark:text-gray-400 mb-1'>
            {title}
          </p>
          <p className='text-3xl text-brand-blue dark:text-white mb-1'>
            {value}
          </p>
          {trend && (
            <p
              className={`text-xs flex items-center gap-1 ${
                trendUp
                  ? "text-green-600 dark:text-green-400"
                  : "text-red-600 dark:text-red-400"
              }`}
            >
              <TrendingUp className={`h-3 w-3 ${!trendUp && "rotate-180"}`} />
              {trend}
            </p>
          )}
        </div>
        <div className={`p-3 rounded-lg bg-${color}/10 dark:bg-${color}/20`}>
          {icon}
        </div>
      </div>
    </Card>
  );
}

interface ToolCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  route: string;
  stats?: string;
  buttonText: string;
}

function ToolCard({
  title,
  description,
  icon,
  route,
  stats,
  buttonText,
}: ToolCardProps) {
  const navigate = useNavigate();

  return (
    <Card className='p-6 hover:shadow-lg transition-all border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)] group'>
      <div className='flex items-start gap-4'>
        <div className='p-3 rounded-lg bg-brand-teal/10 dark:bg-brand-teal/20 group-hover:bg-brand-teal/20 dark:group-hover:bg-brand-teal/30 transition-colors'>
          {icon}
        </div>
        <div className='flex-1'>
          <h3 className='text-brand-blue dark:text-white mb-2'>{title}</h3>
          <p className='text-sm text-gray-600 dark:text-gray-400 mb-3'>
            {description}
          </p>
          {stats && (
            <p className='text-xs text-muted-foreground mb-4 flex items-center gap-1'>
              <Activity className='h-3 w-3' />
              {stats}
            </p>
          )}
          <Button
            onClick={() => navigate(route)}
            className='bg-brand-teal hover:bg-brand-teal/90 text-white group-hover:gap-3 gap-2 transition-all'
          >
            {buttonText}
            <ArrowRight className='h-4 w-4' />
          </Button>
        </div>
      </div>
    </Card>
  );
}

export function AccessibilityDashboard() {
  const navigate = useNavigate();
  const userInfo = useAppSelector((state) => state.user.userInfo);
  const companyMembership = userInfo?.company_memberships?.[0];
  const companyId =
    companyMembership?.id || companyMembership?.company_id || "";

  const { data: websiteCompliance, isLoading: isWebsiteLoading } = useQuery({
    queryKey: ["dashboard", "website-compliance", companyId],
    queryFn: () => getWebsiteComplianceDashboard(companyId),
    enabled: !!companyId,
  });

  const { data: pdfAccessibility, isLoading: isPdfLoading } = useQuery({
    queryKey: ["dashboard", "pdf-accessibility", companyId],
    queryFn: () => getPdfAccessibilityDashboard(companyId),
    enabled: !!companyId,
  });

  const scanStats = useMemo(() => {
    const totalScan =
      (websiteCompliance?.total_scans ?? 0) + (pdfAccessibility?.total_pdfs ?? 0);
    const passScan =
      (websiteCompliance?.passed_checks ?? 0) + (pdfAccessibility?.compliant ?? 0);
    const failedScan =
      (websiteCompliance?.failed_checks ?? 0) + (pdfAccessibility?.issues_found ?? 0);
    return { totalScan, passScan, failedScan };
  }, [websiteCompliance, pdfAccessibility]);

  const isLoading = isWebsiteLoading || isPdfLoading;

  return (
    <>
      {/* Page Header */}
      <PageHeader
        title='Accessibility Dashboard'
        description='Comprehensive overview of your accessibility testing, compliance status, and automated workflows'
        actions={
          <Button
            onClick={() => navigate("/tools/website-checker")}
            className='bg-brand-blue hover:bg-brand-blue/90 text-white'
          >
            <Plus className='w-4 h-4 mr-2' />
            Start New Scan
          </Button>
        }
      />

      {/* Main Content */}
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8'>
        {/* Overview - Total Scan, Pass Scan, Failed Scan from website + PDF APIs */}
        <div>
          <h2 className='text-2xl text-brand-blue dark:text-white mb-6'>
            Overview
          </h2>
          <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
            <MetricCard
              title='Total Scan'
              value={isLoading ? "—" : String(scanStats.totalScan)}
              icon={<Activity className='h-5 w-5 text-brand-teal' />}
              trend={!isLoading && scanStats.totalScan > 0 ? "Website + PDF" : undefined}
              trendUp={true}
            />
            <MetricCard
              title='Pass Scan'
              value={isLoading ? "—" : String(scanStats.passScan)}
              icon={<CheckCircle2 className='h-5 w-5 text-green-600' />}
              trend={!isLoading && scanStats.passScan > 0 ? "Passed checks" : undefined}
              trendUp={true}
              color='green-600'
            />
            <MetricCard
              title='Failed Scan'
              value={isLoading ? "—" : String(scanStats.failedScan)}
              icon={<AlertCircle className='h-5 w-5 text-orange-600' />}
              trend={!isLoading && scanStats.failedScan > 0 ? "Failed checks" : undefined}
              trendUp={false}
              color='orange-600'
            />
          </div>
        </div>

        {/* Website Compliance & PDF Accessibility graphs (same as dashboard) */}
        <ComplianceReports />

        {/* Accessibility Tools */}
        <div>
          <h2 className='text-2xl text-brand-blue dark:text-white mb-6'>
            Testing Tools
          </h2>
          <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
            <ToolCard
              title='Website Scanner'
              description='Automatically scan any website for WCAG compliance issues with intelligent automation covering 86% of testable criteria'
              icon={<Globe className='h-6 w-6 text-brand-teal' />}
              route='/tools/website-checker'
              stats='86% of WCAG criteria automated'
              buttonText='Start Website Scan'
            />
            <ToolCard
              title='Manual Testing'
              description='Record manual accessibility checks for the remaining 14% of WCAG criteria with detailed evidence and tester notes'
              icon={<FileCheck className='h-6 w-6 text-brand-teal' />}
              route='/tools/manual-testing'
              stats='14% manual verification required'
              buttonText='Start Manual Check'
            />
            <ToolCard
              title='PDF Checker'
              description='Upload and analyze PDF documents for accessibility compliance and remediation guidance'
              icon={<FileText className='h-6 w-6 text-brand-teal' />}
              route='/tools/pdf-checker/scan'
              stats='PDF/UA and Section 508 support'
              buttonText='Check PDF'
            />
            <ToolCard
              title='JAWS Report Import'
              description='Import and consolidate JAWS screen reader testing reports'
              icon={<Clock className='h-6 w-6 text-brand-teal' />}
              route='/tools/manual-testing?tab=jaws'
              stats='Upload and manage JAWS Inspect reports'
              buttonText='Import JAWS Report'
            />
          </div>
        </div>
      </div>
    </>
  );
}
