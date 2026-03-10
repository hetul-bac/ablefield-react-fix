import { useState, Fragment, useMemo, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAppSelector } from "../store/hooks";
import {
  getScan,
  getScanResults,
  exportReportCsv,
  type WCAGRuleResult,
} from "../lib/api/scans";
import {
  getWebsiteComplianceTrends,
  getPdfAccessibilityTrends,
  exportPdfAccessibilityTrendsCsv,
  exportWebsiteComplianceTrendsCsv,
} from "../lib/api/companies";
import {
  showSuccessToast,
  showErrorToast,
  showLoadingToast,
  dismissToast,
} from "../lib/toast-notifications";
import { Button } from "./ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Badge } from "./ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import {
  ArrowLeft,
  ExternalLink,
  Download,
  FileText,
  Printer,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  BarChart3,
  Clock,
  Globe,
  TrendingUp,
  TrendingDown,
  LineChart,
  Calendar,
  List,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart as RechartsLineChart,
  Line,
  AreaChart,
  Area,
} from "recharts";
import { BackToTopButton } from "./BackToTopButton";
import { PageHeader } from "./PageHeader";

// Mock data for historical scans
const historicalScans = [
  {
    id: "scan-001",
    url: "https://www.headshotpro.com/",
    timestamp: "2025-10-17 04:50",
    started: "2025-10-17 04:50:42.126486+00:00",
    finished: "2025-10-17 04:50:42.582370+00:00",
    status: "completed",
    score: 67,
    violations: 135,
    passed: 4,
    failed: 2,
  },
  {
    id: "scan-002",
    url: "https://www.headshotpro.com/",
    timestamp: "2025-10-16 14:23",
    started: "2025-10-16 14:23:15.234567+00:00",
    finished: "2025-10-16 14:23:16.891234+00:00",
    status: "completed",
    score: 72,
    violations: 120,
    passed: 5,
    failed: 3,
  },
  {
    id: "scan-003",
    url: "https://www.headshotpro.com/",
    timestamp: "2025-10-15 09:12",
    started: "2025-10-15 09:12:33.456789+00:00",
    finished: "2025-10-15 09:12:34.123456+00:00",
    status: "completed",
    score: 65,
    violations: 145,
    passed: 3,
    failed: 4,
  },
  {
    id: "scan-004",
    url: "https://www.headshotpro.com/",
    timestamp: "2025-10-14 16:05",
    started: "2025-10-14 16:05:22.345678+00:00",
    finished: "2025-10-14 16:05:23.456789+00:00",
    status: "completed",
    score: 60,
    violations: 158,
    passed: 3,
    failed: 5,
  },
  {
    id: "scan-005",
    url: "https://www.headshotpro.com/",
    timestamp: "2025-10-13 11:30",
    started: "2025-10-13 11:30:10.123456+00:00",
    finished: "2025-10-13 11:30:11.234567+00:00",
    status: "completed",
    score: 58,
    violations: 165,
    passed: 2,
    failed: 5,
  },
];

// Mock WCAG test results
interface WCAGResult {
  criteria: string;
  result: "Pass" | "Fail";
  violations: number;
  details: string;
  description?: string;
}

const wcagResults: WCAGResult[] = [
  {
    criteria: "1.1.1",
    result: "Fail",
    violations: 134,
    details:
      'Fix all of the following: Invalid ARIA attribute name: aria-controls="mobile-menu"',
    description:
      "Non-text Content - All non-text content must have text alternatives",
  },
  {
    criteria: "1.4.3",
    result: "Pass",
    violations: 0,
    details: "No issues found.",
    description:
      "Contrast (Minimum) - Text must have sufficient contrast ratio",
  },
  {
    criteria: "1.4.11",
    result: "Pass",
    violations: 0,
    details: "No issues found.",
    description:
      "Non-text Contrast - UI components must have sufficient contrast",
  },
  {
    criteria: "2.1.1",
    result: "Pass",
    violations: 0,
    details: "No issues found.",
    description: "Keyboard - All functionality must be available via keyboard",
  },
  {
    criteria: "2.2.2",
    result: "Pass",
    violations: 0,
    details: "No issues found.",
    description: "Pause, Stop, Hide - Moving content can be paused or stopped",
  },
  {
    criteria: "3.3.2",
    result: "Fail",
    violations: 1,
    details:
      'Item: "<button aria-controls="mobile-menu" class="inline-flex items-center justify-center p-1.5 px-2 rounded',
    description: "Labels or Instructions - Form inputs must have labels",
  },
];

// Data for Pass/Fail Breakdown chart
const passFailData = [
  { name: "Pass", value: 4, color: "#14B8A6" }, // brand-teal
  { name: "Fail", value: 2, color: "#FF6B35" }, // orange
];

// Data for WCAG Ratings Summary
const ratingsData = [
  { criteria: "2.2.2", rating: 5.0 },
  { criteria: "2.1.1", rating: 5.0 },
  { criteria: "1.4.3", rating: 5.0 },
  { criteria: "1.4.11", rating: 5.0 },
  { criteria: "3.3.2", rating: 1.0 },
  { criteria: "1.1.1", rating: 0.5 },
];

interface ReportDetailPageProps {
  scanId?: string;
  onBack?: () => void;
}

type HistoricalScanItem = {
  id: string;
  url: string;
  timestamp: string;
  started: string;
  finished: string;
  status: string;
  score: number;
  violations: number;
  passed: number;
  failed: number;
};

function formatScanTimestamp(iso: string | undefined): string {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    return d.toISOString().slice(0, 19).replace("T", " ");
  } catch {
    return "";
  }
}

type PassFailSlice = { name: string; value: number; color: string };

function PassFailBreakdownCard({
  data,
  emptyMessage,
}: {
  data: PassFailSlice[];
  emptyMessage?: string;
}) {
  const showEmpty = data.length === 0 && emptyMessage;
  return (
    <Card>
      <CardHeader className='border-b bg-muted/30'>
        <CardTitle className='flex items-center gap-2'>
          <div className='p-2 rounded-lg bg-brand-teal/10 dark:bg-brand-teal/20'>
            <BarChart3 className='h-4 w-4 text-brand-teal' />
          </div>
          Pass/Fail Breakdown
        </CardTitle>
        <p className='text-sm text-muted-foreground'>
          Overview of test results distribution
        </p>
      </CardHeader>
      <CardContent className='pt-6'>
        {showEmpty ? (
          <div className='h-[280px] flex items-center justify-center text-sm text-muted-foreground'>
            {emptyMessage}
          </div>
        ) : (
          <div className='w-full'>
            <ResponsiveContainer width='100%' height={400}>
              <PieChart margin={{ top: 56, right: 24, left: 24, bottom: 100 }}>
                <Pie
                  data={data}
                  cx='50%'
                  cy='50%'
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={2}
                  dataKey='value'
                  label={({ name, percent }) =>
                    `${name}: ${(percent * 100).toFixed(1)}%`
                  }
                  labelLine={{ strokeWidth: 1 }}
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number, name: string, props) => [
                    `${value} (${((props.payload.percent ?? 0) * 100).toFixed(
                      1
                    )}%)`,
                    name,
                  ]}
                />
                <Legend verticalAlign='bottom' height={48} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function ReportDetailPage({
  scanId = "scan-001",
  onBack,
}: ReportDetailPageProps) {
  const { reportId: reportIdParam } = useParams<{ reportId?: string }>();
  const navigate = useNavigate();
  const reportId = reportIdParam ?? null;
  const isWebsiteChecks = reportId === "website-checks";
  const isPdfChecks = reportId === "pdf-checks";

  const userInfo = useAppSelector((state) => state.user.userInfo);
  const companyId =
    userInfo?.company_memberships?.[0]?.id ||
    userInfo?.company_memberships?.[0]?.company_id ||
    "";
  const [selectedScanId, setSelectedScanId] = useState(() =>
    reportId === "website-checks" || reportId === "pdf-checks" ? "" : scanId
  );
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  const { data: trendScans = [], isLoading: isLoadingTrends } = useQuery({
    queryKey: ["website-compliance-trends", companyId],
    queryFn: () => getWebsiteComplianceTrends(companyId, 5),
    enabled: isWebsiteChecks && !!companyId,
  });

  const { data: pdfTrendScans = [], isLoading: isLoadingPdfTrends } = useQuery({
    queryKey: ["pdf-accessibility-trends", companyId],
    queryFn: () => getPdfAccessibilityTrends(companyId, 5),
    enabled: isPdfChecks && !!companyId,
  });

  const [selectedPdfScanId, setSelectedPdfScanId] = useState<string | null>(
    null
  );
  useEffect(() => {
    if (isPdfChecks && pdfTrendScans.length > 0 && !selectedPdfScanId) {
      setSelectedPdfScanId(pdfTrendScans[0].id);
    }
  }, [isPdfChecks, pdfTrendScans, selectedPdfScanId]);

  const selectedPdfScan = useMemo(
    () =>
      isPdfChecks && selectedPdfScanId
        ? pdfTrendScans.find((s) => s.id === selectedPdfScanId)
        : null,
    [isPdfChecks, selectedPdfScanId, pdfTrendScans]
  );

  const pdfTrendStats = useMemo(() => {
    if (!isPdfChecks || pdfTrendScans.length < 2)
      return { scoreTrend: 0, violationsTrend: 0, improvement: "—" as const };
    const scans = [...pdfTrendScans].reverse();
    const newest = scans[scans.length - 1];
    const oldest = scans[0];
    const newRate = newest?.result_summary?.pass_rate ?? 0;
    const oldRate = oldest?.result_summary?.pass_rate ?? 0;
    const newViol = newest?.result_summary?.total_violations ?? 0;
    const oldViol = oldest?.result_summary?.total_violations ?? 0;
    const scoreTrend = Math.round(newRate - oldRate);
    const violationsTrend = oldViol - newViol;
    let improvement: "Improving" | "Declining" | "Stable" | "—" = "—";
    if (scoreTrend > 0 && violationsTrend >= 0) improvement = "Improving";
    else if (scoreTrend < 0 && violationsTrend < 0) improvement = "Declining";
    else improvement = "Stable";
    return { scoreTrend, violationsTrend, improvement };
  }, [isPdfChecks, pdfTrendScans]);

  const pdfPassFailData = useMemo(() => {
    if (!selectedPdfScan?.result_summary) return [];
    const s = selectedPdfScan.result_summary;
    return [
      { name: "Pass", value: s.passed, color: "#14B8A6" },
      { name: "Fail", value: s.failed, color: "#FF6B35" },
    ];
  }, [selectedPdfScan]);

  const pdfWcagResultsToUse = useMemo(() => {
    if (!selectedPdfScan?.results?.length) return [];
    return selectedPdfScan.results.map((r) => ({
      criteria: r.wcag_id,
      result: (r.test_result === "Pass" ? "Pass" : "Fail") as "Pass" | "Fail",
      violations: r.violations ?? 0,
      details:
        r.remediation_suggestion ??
        (Array.isArray(r.details?.issues) ? r.details.issues.join("; ") : ""),
      description: r.remediation_suggestion,
    }));
  }, [selectedPdfScan]);

  const pdfRatingsData = useMemo(() => {
    if (!selectedPdfScan?.results?.length) return [];
    return selectedPdfScan.results.map((r) => ({
      criteria: r.wcag_id,
      rating: r.rating ?? 0,
    }));
  }, [selectedPdfScan]);

  const trendWithSummary = trendScans;

  const primaryScanId = isWebsiteChecks
    ? selectedScanId || trendWithSummary[0]?.id
    : selectedScanId;

  // Derive projectId from the selected scan
  const projectId = useMemo(() => {
    if (!isWebsiteChecks) return "";
    const selectedScan = trendWithSummary.find((s) => s.id === primaryScanId);
    return selectedScan?.project || "";
  }, [isWebsiteChecks, trendWithSummary, primaryScanId]);

  useEffect(() => {
    if (isWebsiteChecks && trendWithSummary.length > 0 && !selectedScanId) {
      setSelectedScanId(trendWithSummary[0].id);
    }
  }, [isWebsiteChecks, trendWithSummary, selectedScanId]);

  const { data: primaryScan, isLoading: isLoadingPrimary } = useQuery({
    queryKey: ["scan", projectId, primaryScanId],
    queryFn: () => getScan(projectId, primaryScanId!),
    enabled: isWebsiteChecks && !!projectId && !!primaryScanId,
  });

  const { data: scanResults = [] } = useQuery({
    queryKey: ["scan-results", projectId, primaryScanId],
    queryFn: () => getScanResults(projectId, primaryScanId!),
    enabled: isWebsiteChecks && !!projectId && !!primaryScanId,
  });

  const apiHistoricalScans: HistoricalScanItem[] = useMemo(() => {
    const seen = new Set<string>();
    return trendWithSummary.filter((s) => {
      if (seen.has(s.id)) return false;
      seen.add(s.id);
      return true;
    }).map((s) => {
      const summary = s.result_summary;
      const completed = s.completed_at ?? s.created_at ?? "";
      return {
        id: s.id,
        url: s.target_url ?? "",
        timestamp: formatScanTimestamp(completed),
        started: s.started_at ?? s.created_at ?? "",
        finished: completed,
        status: s.status ?? "completed",
        score: summary?.pass_rate ?? 0,
        violations: summary?.total_violations ?? 0,
        passed: summary?.passed ?? 0,
        failed: summary?.failed ?? 0,
      };
    });
  }, [trendWithSummary]);

  const apiCurrentScan: HistoricalScanItem | null = useMemo(() => {
    if (!primaryScan || !primaryScanId) return null;
    const summary = primaryScan.result_summary;
    const completed = primaryScan.completed_at ?? primaryScan.created_at ?? "";
    return {
      id: primaryScan.id,
      url: primaryScan.target_url ?? "",
      timestamp: formatScanTimestamp(completed),
      started: primaryScan.started_at ?? primaryScan.created_at ?? "",
      finished: completed,
      status: primaryScan.status ?? "completed",
      score: summary?.pass_rate ?? 0,
      violations: summary?.total_violations ?? 0,
      passed: summary?.passed ?? 0,
      failed: summary?.failed ?? 0,
    };
  }, [primaryScan, primaryScanId]);

  const apiWcagResults = useMemo(() => {
    return (scanResults as WCAGRuleResult[]).map((r) => ({
      criteria: r.wcag_id,
      result: (r.test_result === "Pass" ? "Pass" : "Fail") as "Pass" | "Fail",
      violations: r.violations ?? 0,
      details:
        r.remediation_suggestion ||
        (r.details?.page_details?.[0]?.details?.[0]
          ? String(r.details.page_details[0].details[0])
          : ""),
      description: r.remediation_suggestion,
    }));
  }, [scanResults]);

  const apiPassFailData = useMemo(() => {
    const passed = apiWcagResults.filter((r) => r.result === "Pass").length;
    const failed = apiWcagResults.filter((r) => r.result === "Fail").length;
    return [
      { name: "Pass", value: passed, color: "#14B8A6" },
      { name: "Fail", value: failed, color: "#FF6B35" },
    ];
  }, [apiWcagResults]);

  const apiRatingsData = useMemo(() => {
    return (scanResults as WCAGRuleResult[]).map((r) => ({
      criteria: r.wcag_id,
      rating: r.rating ?? 0,
    }));
  }, [scanResults]);

  const historicalScansToUse = isWebsiteChecks
    ? apiHistoricalScans
    : historicalScans;

  const trendStats = useMemo(() => {
    const scans = historicalScansToUse;
    if (!scans.length)
      return { scoreTrend: 0, violationsTrend: 0, improvement: "—" as const };
    const newest = scans[0];
    const oldest = scans[scans.length - 1];
    const scoreTrend = Math.round((newest.score ?? 0) - (oldest.score ?? 0));
    const violationsTrend = (oldest.violations ?? 0) - (newest.violations ?? 0);
    let improvement: "Improving" | "Declining" | "Stable" | "—" = "—";
    if (scans.length >= 2) {
      if (scoreTrend > 0 && violationsTrend >= 0) improvement = "Improving";
      else if (scoreTrend < 0 && violationsTrend < 0) improvement = "Declining";
      else improvement = "Stable";
    }
    return { scoreTrend, violationsTrend, improvement };
  }, [historicalScansToUse]);

  const currentScan = isWebsiteChecks
    ? apiCurrentScan ?? historicalScansToUse[0] ?? null
    : historicalScans.find((s) => s.id === selectedScanId) ||
      historicalScans[0];
  const wcagResultsToUse = isWebsiteChecks ? apiWcagResults : wcagResults;
  const passFailDataToUse = isWebsiteChecks ? apiPassFailData : passFailData;
  const ratingsDataToUse = isWebsiteChecks ? apiRatingsData : ratingsData;

  const handleBack = () => {
    if (onBack) onBack();
    else if (isWebsiteChecks || isPdfChecks) navigate("/reports");
  };

  const handleExportPdfTrendsCsv = async () => {
    if (!isPdfChecks || !companyId) return;
    const toastId = showLoadingToast("Exporting PDF trends...");
    try {
      const blob = await exportPdfAccessibilityTrendsCsv(companyId, 5);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `pdf-accessibility-trends-${companyId}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      dismissToast(toastId);
      showSuccessToast("PDF trends exported successfully.");
    } catch (e: unknown) {
      dismissToast(toastId);
      showErrorToast(
        e instanceof Error ? e.message : "Failed to export PDF trends."
      );
    }
  };

  const handleExportReportCsv = async () => {
    if (!isWebsiteChecks || !projectId || !primaryScanId) return;
    const toastId = showLoadingToast("Exporting report...");
    try {
      const blob = await exportReportCsv(projectId, primaryScanId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `website-compliance-report-${primaryScanId}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      dismissToast(toastId);
      showSuccessToast("Report exported successfully.");
    } catch (e: unknown) {
      dismissToast(toastId);
      showErrorToast(
        e instanceof Error ? e.message : "Failed to export report."
      );
    }
  };

  const handleExportTrendsCsv = async () => {
    if (!isWebsiteChecks || !companyId) return;
    const toastId = showLoadingToast("Exporting website compliance trends...");
    try {
      const blob = await exportWebsiteComplianceTrendsCsv(companyId, 5);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `website-compliance-trends-${companyId}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      dismissToast(toastId);
      showSuccessToast("Website compliance trends exported successfully.");
    } catch (e: unknown) {
      dismissToast(toastId);
      showErrorToast(
        e instanceof Error
          ? e.message
          : "Failed to export website compliance trends."
      );
    }
  };

  const toggleRowExpansion = (criteria: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(criteria)) {
      newExpanded.delete(criteria);
    } else {
      newExpanded.add(criteria);
    }
    setExpandedRows(newExpanded);
  };

  const handleExportPDF = () => {
    showSuccessToast("Exporting report as PDF...");
  };

  const handleExportCSV = () => {
    showSuccessToast("Exporting report as CSV...");
  };

  const handlePrint = () => {
    window.print();
  };

  // Calculate statistics (use live data for website-checks)
  const totalTests = wcagResultsToUse.length;
  const passedTests = wcagResultsToUse.filter(
    (r) => r.result === "Pass"
  ).length;
  const failedTests = wcagResultsToUse.filter(
    (r) => r.result === "Fail"
  ).length;
  const totalViolations = wcagResultsToUse.reduce(
    (sum, r) => sum + r.violations,
    0
  );

  // If loading or no data for website checks, show loading or empty state
  if (isWebsiteChecks) {
    if (isLoadingTrends || isLoadingPrimary) {
      return (
        <>
          <PageHeader
            title='Website Compliance Full Report'
            description='Detailed report for one website scan plus historical trend'
            breadcrumb={
              <Button
                variant='ghost'
                size='sm'
                onClick={handleBack}
                className='text-brand-teal hover:text-brand-blue -ml-2'
              >
                <ArrowLeft className='h-4 w-4 mr-2' />
                Back to Reports
              </Button>
            }
          />
          <div className='max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8'>
            <div className='text-center py-12'>
              <p className='text-muted-foreground'>
                Loading website compliance data...
              </p>
            </div>
          </div>
        </>
      );
    }

    if (!currentScan || trendWithSummary.length === 0) {
      return (
        <>
          <PageHeader
            title='Website Compliance Full Report'
            description='Detailed report for one website scan plus historical trend'
            breadcrumb={
              <Button
                variant='ghost'
                size='sm'
                onClick={handleBack}
                className='text-brand-teal hover:text-brand-blue -ml-2'
              >
                <ArrowLeft className='h-4 w-4 mr-2' />
                Back to Reports
              </Button>
            }
          />
          <div className='max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8'>
            <Card>
              <CardContent className='py-12'>
                <div className='text-center'>
                  <p className='text-muted-foreground'>
                    No website compliance scans found for this company.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      );
    }
  }

  // PDF Accessibility Report: same flow as website (trends + export)
  if (isPdfChecks) {
    if (isLoadingPdfTrends) {
      return (
        <>
          <PageHeader
            title='PDF Accessibility Report'
            description='Last PDF scans and compliance trends'
            breadcrumb={
              <Button
                variant='ghost'
                size='sm'
                onClick={handleBack}
                className='text-brand-teal hover:text-brand-blue -ml-2'
              >
                <ArrowLeft className='h-4 w-4 mr-2' />
                Back to Reports
              </Button>
            }
          />
          <div className='max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8'>
            <div className='text-center py-12'>
              <p className='text-muted-foreground'>
                Loading PDF accessibility data...
              </p>
            </div>
          </div>
        </>
      );
    }

    return (
      <>
        <PageHeader
          title='PDF Accessibility Report'
          description='Last PDF scans and compliance trends'
          breadcrumb={
            <Button
              variant='ghost'
              size='sm'
              onClick={handleBack}
              className='text-brand-teal hover:text-brand-blue -ml-2'
            >
              <ArrowLeft className='h-4 w-4 mr-2' />
              Back to Reports
            </Button>
          }
          actions={
            <Button
              variant='outline'
              size='sm'
              onClick={handleExportPdfTrendsCsv}
              disabled={pdfTrendScans.length === 0}
              className='text-brand-teal hover:text-brand-blue hover:border-brand-blue'
            >
              <Download className='h-4 w-4 mr-2' />
              Download Trends
            </Button>
          }
        />
        <div className='w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pb-8'>
          <div className='max-w-[1216px] mx-auto space-y-8'>
            <Card>
              <CardHeader className='border-b bg-muted/30'>
                <div className='flex items-center justify-between'>
                  <div>
                    <CardTitle className='flex items-center gap-2'>
                      <FileText className='h-4 w-4 text-brand-blue' />
                      PDF Scan Trends
                    </CardTitle>
                    <p className='text-sm text-muted-foreground mt-1'>
                      Last {pdfTrendScans.length} completed PDF scan(s)
                    </p>
                  </div>
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={handleExportPdfTrendsCsv}
                    disabled={pdfTrendScans.length === 0}
                    className='text-brand-teal hover:text-brand-blue hover:border-brand-blue'
                  >
                    <Download className='h-4 w-4 mr-2' />
                    Download Trends
                  </Button>
                </div>
              </CardHeader>
              <CardContent className='pt-6'>
                {pdfTrendScans.length === 0 ? (
                  <div className='py-12 text-center text-muted-foreground'>
                    No PDF scans found for this company.
                  </div>
                ) : (
                  <>
                    <h4 className='text-sm font-medium mb-4 flex items-center gap-2'>
                      <Calendar className='w-4 h-4 text-brand-blue' />
                      Scan Timeline History
                    </h4>
                    <div className='space-y-2'>
                      {pdfTrendScans.map((scan) => {
                        const summary = scan.result_summary;
                        const rate =
                          summary?.pass_rate ?? scan.compliance_rate ?? 0;
                        const passed = summary?.passed ?? 0;
                        const failed = summary?.failed ?? 0;
                        const violations = summary?.total_violations ?? 0;
                        const isSelected = scan.id === selectedPdfScanId;
                        return (
                          <div
                            key={scan.id}
                            role='button'
                            tabIndex={0}
                            onClick={() => setSelectedPdfScanId(scan.id)}
                            onKeyDown={(e) =>
                              e.key === "Enter" && setSelectedPdfScanId(scan.id)
                            }
                            className={`flex items-center gap-3 p-3 rounded-lg transition-colors cursor-pointer ${
                              isSelected
                                ? "bg-brand-blue/10 border border-brand-blue/30"
                                : "bg-gray-50 dark:bg-gray-900/50 hover:bg-gray-100 dark:hover:bg-gray-900"
                            }`}
                          >
                            <div className='flex-shrink-0 min-w-[7rem] text-sm text-muted-foreground whitespace-nowrap'>
                              {scan.completed_at
                                ? formatScanTimestamp(scan.completed_at).split(
                                    " "
                                  )[0]
                                : "—"}
                            </div>
                            <div className='flex-1 min-w-0'>
                              <div className='flex items-center gap-2 mb-1 min-w-0'>
                                <span
                                  className='text-sm font-medium truncate'
                                  title={scan.target_url}
                                >
                                  {scan.target_url.replace(/^pdf:\/\//, "")}
                                </span>
                                {isSelected && (
                                  <Badge className='bg-brand-blue text-white border-0 text-xs shrink-0'>
                                    Current
                                  </Badge>
                                )}
                              </div>
                              <div className='w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2'>
                                <div
                                  className={`h-2 rounded-full ${
                                    rate >= 70
                                      ? "bg-green-500"
                                      : rate >= 60
                                      ? "bg-orange-500"
                                      : "bg-red-500"
                                  }`}
                                  style={{ width: `${rate}%` }}
                                />
                              </div>
                            </div>
                            <div className='flex-shrink-0 flex items-center gap-4'>
                              <div className='text-right'>
                                <div
                                  className={`text-sm font-medium ${
                                    rate >= 70
                                      ? "text-green-600"
                                      : rate >= 60
                                      ? "text-orange-600"
                                      : "text-red-600"
                                  }`}
                                >
                                  {Number(rate).toFixed(2)}%
                                </div>
                                <div className='text-xs text-muted-foreground'>
                                  {violations} violations
                                </div>
                              </div>
                              <div className='text-right'>
                                <div className='text-sm text-green-600'>
                                  {passed} passed
                                </div>
                                <div className='text-sm text-red-600'>
                                  {failed} failed
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {selectedPdfScan && pdfTrendScans.length > 0 && (
              <>
                <Card className='border-l-4 border-l-brand-teal'>
                  <CardContent className='pt-6 pb-6'>
                    <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
                      <div className='flex items-start gap-3'>
                        <div className='p-2 rounded-lg bg-brand-teal/10 dark:bg-brand-teal/20'>
                          <FileText className='h-5 w-5 text-brand-teal' />
                        </div>
                        <div className='flex-1 min-w-0'>
                          <div className='text-sm text-muted-foreground mb-1'>
                            PDF / Target
                          </div>
                          <span className='text-brand-teal font-medium break-all'>
                            {selectedPdfScan.target_url.replace(
                              /^pdf:\/\//,
                              ""
                            )}
                          </span>
                          {selectedPdfScan.project_name && (
                            <div className='text-sm text-muted-foreground mt-1'>
                              Project: {selectedPdfScan.project_name}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className='flex items-start gap-3'>
                        <div className='p-2 rounded-lg bg-brand-blue/10 dark:bg-brand-blue/20'>
                          <Clock className='h-5 w-5 text-brand-blue dark:text-white' />
                        </div>
                        <div className='flex-1'>
                          <div className='text-sm text-muted-foreground mb-1'>
                            Started
                          </div>
                          <div className='text-sm'>
                            {selectedPdfScan.started_at
                              ? formatScanTimestamp(selectedPdfScan.started_at)
                              : "—"}
                          </div>
                        </div>
                      </div>
                      <div className='flex items-start gap-3'>
                        <div className='p-2 rounded-lg bg-green-500/10 dark:bg-green-500/20'>
                          <CheckCircle2 className='h-5 w-5 text-green-600 dark:text-green-400' />
                        </div>
                        <div className='flex-1'>
                          <div className='text-sm text-muted-foreground mb-1'>
                            Completed
                          </div>
                          <div className='text-sm'>
                            {selectedPdfScan.completed_at
                              ? formatScanTimestamp(
                                  selectedPdfScan.completed_at
                                )
                              : "—"}
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className='mb-8'>
                  <CardHeader className='border-b bg-muted/30'>
                    <CardTitle className='flex items-center gap-2'>
                      <TrendingUp className='h-4 w-4 text-brand-blue' />
                      Historical Trend Analysis
                    </CardTitle>
                    <p className='text-sm text-muted-foreground mt-1'>
                      Progress across the last {pdfTrendScans.length} PDF scans
                    </p>
                  </CardHeader>
                  <CardContent className='pt-6'>
                    <div className='grid grid-cols-1 md:grid-cols-3 gap-4 mb-6'>
                      <Card className='p-4 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20 border-brand-blue/20'>
                        <div className='flex items-center justify-between'>
                          <div>
                            <p className='text-sm text-muted-foreground mb-1'>
                              Score Trend
                            </p>
                            <p
                              className={`text-2xl ${
                                pdfTrendStats.scoreTrend >= 0
                                  ? "text-green-600"
                                  : "text-red-600"
                              }`}
                            >
                              {pdfTrendStats.scoreTrend >= 0 ? "+" : ""}
                              {pdfTrendStats.scoreTrend}%
                            </p>
                          </div>
                          {pdfTrendStats.scoreTrend >= 0 ? (
                            <TrendingUp className='w-8 h-8 text-green-500 opacity-50' />
                          ) : (
                            <TrendingDown className='w-8 h-8 text-red-500 opacity-50' />
                          )}
                        </div>
                      </Card>
                      <Card className='p-4 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 border-green-200/50'>
                        <div className='flex items-center justify-between'>
                          <div>
                            <p className='text-sm text-muted-foreground mb-1'>
                              Violations Trend
                            </p>
                            <p
                              className={`text-2xl ${
                                pdfTrendStats.violationsTrend >= 0
                                  ? "text-green-600"
                                  : "text-red-600"
                              }`}
                            >
                              {pdfTrendStats.violationsTrend >= 0 ? "-" : "+"}
                              {Math.abs(pdfTrendStats.violationsTrend)}
                            </p>
                          </div>
                          {pdfTrendStats.violationsTrend >= 0 ? (
                            <TrendingDown className='w-8 h-8 text-green-500 opacity-50' />
                          ) : (
                            <TrendingUp className='w-8 h-8 text-red-500 opacity-50' />
                          )}
                        </div>
                      </Card>
                      <Card className='p-4 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 border-purple-200/50'>
                        <div className='flex items-center justify-between'>
                          <div>
                            <p className='text-sm text-muted-foreground mb-1'>
                              Improvement
                            </p>
                            <p
                              className={`text-lg ${
                                pdfTrendStats.improvement === "Improving"
                                  ? "text-purple-600"
                                  : pdfTrendStats.improvement === "Declining"
                                  ? "text-red-600"
                                  : "text-muted-foreground"
                              }`}
                            >
                              {pdfTrendStats.improvement === "Improving" &&
                                "✓ Improving"}
                              {pdfTrendStats.improvement === "Declining" &&
                                "Declining"}
                              {pdfTrendStats.improvement === "Stable" &&
                                "Stable"}
                              {pdfTrendStats.improvement === "—" && "—"}
                            </p>
                          </div>
                        </div>
                      </Card>
                    </div>

                    <div className='grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6'>
                      <div>
                        <h4 className='text-sm font-medium mb-3 flex items-center gap-2'>
                          <LineChart className='w-4 h-4 text-brand-blue' />
                          Pass Rate Trend
                        </h4>
                        <ResponsiveContainer width='100%' height={200}>
                          <RechartsLineChart
                            data={[...pdfTrendScans].reverse().map((s) => ({
                              date: s.completed_at
                                ? formatScanTimestamp(s.completed_at).split(
                                    " "
                                  )[0]
                                : "",
                              score: s.result_summary?.pass_rate ?? 0,
                            }))}
                            margin={{ top: 5, right: 20, left: -20, bottom: 5 }}
                          >
                            <CartesianGrid
                              strokeDasharray='3 3'
                              stroke='#e0e0e0'
                            />
                            <XAxis
                              dataKey='date'
                              tick={{ fontSize: 12 }}
                              stroke='#666'
                            />
                            <YAxis
                              domain={[0, 100]}
                              tick={{ fontSize: 12 }}
                              stroke='#666'
                            />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: "rgba(255,255,255,0.95)",
                                border: "1px solid #ccc",
                                borderRadius: "4px",
                              }}
                            />
                            <Line
                              type='monotone'
                              dataKey='score'
                              stroke='#0EA5E9'
                              strokeWidth={3}
                              dot={{ fill: "#0EA5E9", r: 4 }}
                              activeDot={{ r: 6 }}
                            />
                          </RechartsLineChart>
                        </ResponsiveContainer>
                      </div>
                      <div>
                        <h4 className='text-sm font-medium mb-3 flex items-center gap-2'>
                          <BarChart3 className='w-4 h-4 text-orange-500' />
                          Violations Trend
                        </h4>
                        <ResponsiveContainer width='100%' height={200}>
                          <AreaChart
                            data={[...pdfTrendScans].reverse().map((s) => ({
                              date: s.completed_at
                                ? formatScanTimestamp(s.completed_at).split(
                                    " "
                                  )[0]
                                : "",
                              violations:
                                s.result_summary?.total_violations ?? 0,
                            }))}
                            margin={{ top: 5, right: 20, left: -20, bottom: 5 }}
                          >
                            <CartesianGrid
                              strokeDasharray='3 3'
                              stroke='#e0e0e0'
                            />
                            <XAxis
                              dataKey='date'
                              tick={{ fontSize: 12 }}
                              stroke='#666'
                            />
                            <YAxis tick={{ fontSize: 12 }} stroke='#666' />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: "rgba(255,255,255,0.95)",
                                border: "1px solid #ccc",
                                borderRadius: "4px",
                              }}
                            />
                            <Area
                              type='monotone'
                              dataKey='violations'
                              stroke='#F97316'
                              fill='rgba(249,115,22,0.2)'
                              strokeWidth={2}
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Charts Section: same 2-card layout as website report */}
                    <div className='grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8 mb-8'>
                      <PassFailBreakdownCard
                        data={pdfPassFailData}
                        emptyMessage='No result summary for selected scan'
                      />

                      {/* WCAG Criteria Ratings */}
                      <Card>
                        <CardHeader className='border-b bg-muted/30'>
                          <CardTitle className='flex items-center gap-2'>
                            <div className='p-2 rounded-lg bg-brand-blue/10 dark:bg-brand-blue/20'>
                              <BarChart3 className='h-4 w-4 text-brand-blue dark:text-white' />
                            </div>
                            WCAG Criteria Ratings
                          </CardTitle>
                          <p className='text-sm text-muted-foreground'>
                            Compliance score for each criteria (0-5 scale)
                          </p>
                        </CardHeader>
                        <CardContent className='pt-6'>
                          {pdfRatingsData.length > 0 ? (
                            <ResponsiveContainer
                              width='100%'
                              height={Math.max(280, pdfRatingsData.length * 40)}
                            >
                              <BarChart
                                data={pdfRatingsData}
                                layout='vertical'
                                margin={{
                                  top: 5,
                                  right: 30,
                                  left: 50,
                                  bottom: 5,
                                }}
                              >
                                <CartesianGrid
                                  strokeDasharray='3 3'
                                  className='stroke-muted'
                                />
                                <XAxis type='number' domain={[0, 5]} />
                                <YAxis
                                  dataKey='criteria'
                                  type='category'
                                  width={50}
                                />
                                <Tooltip />
                                <Bar
                                  dataKey='rating'
                                  fill='#1E3A8A'
                                  radius={[0, 4, 4, 0]}
                                />
                              </BarChart>
                            </ResponsiveContainer>
                          ) : (
                            <div className='h-[280px] flex items-center justify-center text-sm text-muted-foreground'>
                              No criteria ratings for selected scan
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </div>
                  </CardContent>
                </Card>

                {pdfWcagResultsToUse.length > 0 && (
                  <Card className='overflow-hidden'>
                    <CardHeader className='border-b bg-muted/30'>
                      <CardTitle>WCAG Compliance Results</CardTitle>
                      <p className='text-sm text-muted-foreground mt-1'>
                        Results for selected PDF scan
                      </p>
                    </CardHeader>
                    <CardContent className='p-0'>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Criteria</TableHead>
                            <TableHead>Result</TableHead>
                            <TableHead className='text-right'>
                              Violations
                            </TableHead>
                            <TableHead>Details</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {pdfWcagResultsToUse.map((row, idx) => (
                            <TableRow key={idx}>
                              <TableCell className='font-medium'>
                                {row.criteria}
                              </TableCell>
                              <TableCell>
                                <Badge
                                  className={
                                    row.result === "Pass"
                                      ? "bg-green-600 text-white"
                                      : "bg-red-600 text-white"
                                  }
                                >
                                  {row.result}
                                </Badge>
                              </TableCell>
                              <TableCell className='text-right'>
                                {row.violations}
                              </TableCell>
                              <TableCell className='text-muted-foreground text-sm max-w-[320px] min-w-[200px] whitespace-normal break-words align-top'>
                                {row.details || "—"}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                )}
              </>
            )}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {/* Page Header */}
      <PageHeader
        title={
          isWebsiteChecks
            ? "Website Compliance Full Report"
            : "Accessibility Report"
        }
        description='Detailed WCAG compliance analysis'
        breadcrumb={
          (onBack || isWebsiteChecks) && (
            <Button
              variant='ghost'
              size='sm'
              onClick={handleBack}
              className='text-brand-teal hover:text-brand-blue -ml-2'
            >
              <ArrowLeft className='h-4 w-4 mr-2' />
              Back to Reports
            </Button>
          )
        }
        actions={
          <div className='flex items-center gap-2'>
            {isWebsiteChecks && (
              <>
                {/* <Button
                  variant='outline'
                  size='sm'
                  onClick={handleExportReportCsv}
                  disabled={!projectId || !primaryScanId}
                  className='text-brand-teal hover:text-brand-blue hover:border-brand-blue'
                >
                  <FileText className='h-4 w-4 mr-2' />
                  Export Report CSV
                </Button> */}
                <Button
                  variant='outline'
                  size='sm'
                  onClick={handleExportTrendsCsv}
                  disabled={!companyId}
                  className='text-brand-teal hover:text-brand-blue hover:border-brand-blue'
                >
                  <Download className='h-4 w-4 mr-2' />
                  Download Trends
                </Button>
              </>
            )}
            {!isWebsiteChecks && (
              <>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={handleExportCSV}
                  className='text-brand-teal hover:text-brand-blue hover:border-brand-blue'
                >
                  <FileText className='h-4 w-4 mr-2' />
                  CSV
                </Button>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={handleExportPDF}
                  className='text-brand-teal hover:text-brand-blue hover:border-brand-blue'
                >
                  <Download className='h-4 w-4 mr-2' />
                  PDF
                </Button>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={handlePrint}
                  className='text-brand-teal hover:text-brand-blue hover:border-brand-blue'
                >
                  <Printer className='h-4 w-4 mr-2' />
                  Print
                </Button>
              </>
            )}
          </div>
        }
      />

      {/* Main Content Container */}
      <div className='w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pb-8'>
        <div className='max-w-[1216px] mx-auto space-y-8'>
          {/* Scan Timeline History - at top for website-checks */}
          <Card>
            <CardHeader className='border-b bg-muted/30'>
              <CardTitle className='flex items-center gap-2'>
                <Calendar className='w-4 h-4 text-brand-blue' />
                Scan Timeline History
              </CardTitle>
              <p className='text-sm text-muted-foreground'>
                Select a scan to view its details below
              </p>
            </CardHeader>
            <CardContent className='pt-6'>
              <div className='space-y-2'>
                {historicalScansToUse.map((scan, index) => (
                  <div
                    key={scan.id}
                    role='button'
                    tabIndex={0}
                    onClick={() => setSelectedScanId(scan.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedScanId(scan.id);
                      }
                    }}
                    className={`flex items-center gap-3 p-3 rounded-lg transition-colors min-w-0 ${
                      scan.id === selectedScanId
                        ? "bg-brand-blue/10 border border-brand-blue/30"
                        : "bg-gray-50 dark:bg-gray-900/50 hover:bg-gray-100 dark:hover:bg-gray-900"
                    } cursor-pointer`}
                  >
                    <div className='flex-shrink-0 min-w-[7rem] text-sm text-muted-foreground whitespace-nowrap'>
                      {scan.timestamp.split(" ")[0]}
                    </div>
                    <div className='flex-1 min-w-0 overflow-hidden'>
                      <div className='flex items-center gap-2 mb-1 min-w-0'>
                        <span
                          className='text-sm font-medium truncate block min-w-0'
                          title={scan.url}
                        >
                          {scan.url}
                        </span>
                        {scan.id === selectedScanId && (
                          <Badge className='bg-brand-blue text-white border-0 text-xs flex-shrink-0'>
                            Current
                          </Badge>
                        )}
                      </div>
                      <div className='w-full min-w-0 bg-gray-200 dark:bg-gray-700 rounded-full h-2'>
                        <div
                          className={`h-2 rounded-full ${
                            scan.score >= 70
                              ? "bg-green-500"
                              : scan.score >= 60
                              ? "bg-orange-500"
                              : "bg-red-500"
                          }`}
                          style={{ width: `${scan.score}%` }}
                        />
                      </div>
                    </div>
                    <div className='flex-shrink-0 flex items-center gap-4 min-w-[7.5rem]'>
                      <div className='text-right whitespace-nowrap'>
                        <div
                          className={`text-sm font-medium ${
                            scan.score >= 70
                              ? "text-green-600"
                              : scan.score >= 60
                              ? "text-orange-600"
                              : "text-red-600"
                          }`}
                        >
                          {scan.score}%
                        </div>
                        <div className='text-xs text-muted-foreground'>
                          {scan.violations} violations
                        </div>
                      </div>
                      <div className='text-right whitespace-nowrap'>
                        <div className='text-sm text-green-600'>
                          {scan.passed} passed
                        </div>
                        <div className='text-sm text-red-600'>
                          {scan.failed} failed
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Scan Details Hero Card */}
          <Card className='border-l-4 border-l-brand-teal'>
            <CardContent className='pt-6 pb-6'>
              <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
                <div className='flex items-start gap-3'>
                  <div className='p-2 rounded-lg bg-brand-teal/10 dark:bg-brand-teal/20'>
                    <Globe className='h-5 w-5 text-brand-teal' />
                  </div>
                  <div className='flex-1 min-w-0'>
                    <div className='text-sm text-muted-foreground mb-1'>
                      Target URL
                    </div>
                    <a
                      href={currentScan.url}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='text-brand-teal hover:text-brand-blue flex items-center gap-1 break-all'
                    >
                      {currentScan.url}
                      <ExternalLink className='h-3 w-3 flex-shrink-0' />
                    </a>
                  </div>
                </div>

                <div className='flex items-start gap-3'>
                  <div className='p-2 rounded-lg bg-brand-blue/10 dark:bg-brand-blue/20'>
                    <Clock className='h-5 w-5 text-brand-blue dark:text-white' />
                  </div>
                  <div className='flex-1'>
                    <div className='text-sm text-muted-foreground mb-1'>
                      Scan Started
                    </div>
                    <div className='text-sm'>
                      {formatScanTimestamp(currentScan.started) || currentScan.started}
                    </div>
                  </div>
                </div>

                <div className='flex items-start gap-3'>
                  <div className='p-2 rounded-lg bg-green-500/10 dark:bg-green-500/20'>
                    <CheckCircle2 className='h-5 w-5 text-green-600 dark:text-green-400' />
                  </div>
                  <div className='flex-1'>
                    <div className='text-sm text-muted-foreground mb-1'>
                      Scan Completed
                    </div>
                    <div className='text-sm'>
                      {formatScanTimestamp(currentScan.finished) || currentScan.finished}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Historical Trend Analysis */}
          <Card className='mb-8'>
            <CardHeader className='border-b bg-muted/30'>
              <div className='flex items-center justify-between'>
                <div>
                  <CardTitle className='flex items-center gap-2'>
                    <div className='p-2 rounded-lg bg-brand-blue/10 dark:bg-brand-blue/20'>
                      <TrendingUp className='h-4 w-4 text-brand-blue dark:text-white' />
                    </div>
                    Historical Trend Analysis
                  </CardTitle>
                  <p className='text-sm text-muted-foreground mt-1'>
                    Progress tracking across the last 5 scans
                  </p>
                </div>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={
                    isWebsiteChecks
                      ? handleExportTrendsCsv
                      : () => showSuccessToast("Trend data downloaded!")
                  }
                  disabled={isWebsiteChecks && !companyId}
                  className='text-brand-teal hover:text-brand-blue hover:border-brand-blue'
                >
                  <Download className='h-4 w-4 mr-2' />
                  Download Trends
                </Button>
              </div>
            </CardHeader>
            <CardContent className='pt-6'>
              {/* Trend Stats: from result_summary.pass_rate & total_violations of last 5 scans */}
              <div className='grid grid-cols-1 md:grid-cols-3 gap-4 mb-6'>
                <Card className='p-4 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20 border-brand-blue/20'>
                  <div className='flex items-center justify-between'>
                    <div>
                      <p className='text-sm text-muted-foreground mb-1'>
                        Score Trend
                      </p>
                      <p
                        className={`text-2xl ${
                          trendStats.scoreTrend >= 0
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {trendStats.scoreTrend >= 0 ? "+" : ""}
                        {trendStats.scoreTrend}%
                      </p>
                    </div>
                    {trendStats.scoreTrend >= 0 ? (
                      <TrendingUp className='w-8 h-8 text-green-500 opacity-50' />
                    ) : (
                      <TrendingDown className='w-8 h-8 text-red-500 opacity-50' />
                    )}
                  </div>
                </Card>

                <Card className='p-4 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 border-green-200/50'>
                  <div className='flex items-center justify-between'>
                    <div>
                      <p className='text-sm text-muted-foreground mb-1'>
                        Violations Trend
                      </p>
                      <p
                        className={`text-2xl ${
                          trendStats.violationsTrend >= 0
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {trendStats.violationsTrend >= 0 ? "-" : "+"}
                        {Math.abs(trendStats.violationsTrend)}
                      </p>
                    </div>
                    {trendStats.violationsTrend >= 0 ? (
                      <TrendingDown className='w-8 h-8 text-green-500 opacity-50' />
                    ) : (
                      <TrendingUp className='w-8 h-8 text-red-500 opacity-50' />
                    )}
                  </div>
                </Card>

                <Card className='p-4 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 border-purple-200/50'>
                  <div className='flex items-center justify-between'>
                    <div>
                      <p className='text-sm text-muted-foreground mb-1'>
                        Improvement Rate
                      </p>
                      <p
                        className={`text-lg ${
                          trendStats.improvement === "Improving"
                            ? "text-purple-600"
                            : trendStats.improvement === "Declining"
                            ? "text-red-600"
                            : "text-muted-foreground"
                        }`}
                      >
                        {trendStats.improvement === "Improving" &&
                          "✓ Improving"}
                        {trendStats.improvement === "Declining" && "Declining"}
                        {trendStats.improvement === "Stable" && "Stable"}
                        {trendStats.improvement === "—" && "—"}
                      </p>
                    </div>
                    {trendStats.improvement === "Improving" && (
                      <CheckCircle2 className='w-8 h-8 text-purple-500 opacity-50' />
                    )}
                  </div>
                </Card>
              </div>

              {/* Trend Charts */}
              <div className='grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6'>
                {/* Score Trend */}
                <div>
                  <h4 className='text-sm font-medium mb-3 flex items-center gap-2'>
                    <LineChart className='w-4 h-4 text-brand-blue' />
                    Compliance Score Trend
                  </h4>
                  <ResponsiveContainer width='100%' height={200}>
                    <RechartsLineChart
                      data={[...historicalScansToUse].reverse().map((scan) => ({
                        date: scan.timestamp.split(" ")[0],
                        score: scan.score,
                      }))}
                      margin={{ top: 5, right: 20, left: -20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray='3 3' stroke='#e0e0e0' />
                      <XAxis
                        dataKey='date'
                        tick={{ fontSize: 12 }}
                        stroke='#666'
                      />
                      <YAxis
                        domain={[0, 100]}
                        tick={{ fontSize: 12 }}
                        stroke='#666'
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "rgba(255, 255, 255, 0.95)",
                          border: "1px solid #ccc",
                          borderRadius: "4px",
                        }}
                      />
                      <Line
                        type='monotone'
                        dataKey='score'
                        stroke='#0EA5E9'
                        strokeWidth={3}
                        dot={{ fill: "#0EA5E9", r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                    </RechartsLineChart>
                  </ResponsiveContainer>
                </div>

                {/* Violations Trend */}
                <div>
                  <h4 className='text-sm font-medium mb-3 flex items-center gap-2'>
                    <BarChart3 className='w-4 h-4 text-orange-500' />
                    Violations Trend
                  </h4>
                  <ResponsiveContainer width='100%' height={200}>
                    <AreaChart
                      data={[...historicalScansToUse].reverse().map((scan) => ({
                        date: scan.timestamp.split(" ")[0],
                        violations: scan.violations,
                      }))}
                      margin={{ top: 5, right: 20, left: -20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray='3 3' stroke='#e0e0e0' />
                      <XAxis
                        dataKey='date'
                        tick={{ fontSize: 12 }}
                        stroke='#666'
                      />
                      <YAxis tick={{ fontSize: 12 }} stroke='#666' />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "rgba(255, 255, 255, 0.95)",
                          border: "1px solid #ccc",
                          borderRadius: "4px",
                        }}
                      />
                      <Area
                        type='monotone'
                        dataKey='violations'
                        stroke='#F97316'
                        fill='rgba(249, 115, 22, 0.2)'
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Results Table with Enhanced Design */}
          <Card className=' overflow-hidden'>
            <CardHeader className='border-b bg-muted/30'>
              <div className='flex items-center justify-between'>
                <div>
                  <CardTitle>WCAG Compliance Results</CardTitle>
                  <p className='text-sm text-muted-foreground mt-1'>
                    Detailed test results for each WCAG criteria
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className='p-0'>
              <div className='overflow-x-auto'>
                <Table>
                  <TableHeader>
                    <TableRow className='bg-muted/50'>
                      <TableHead className='w-[50px]'></TableHead>
                      <TableHead className='w-[140px]'>Criteria</TableHead>
                      <TableHead className='w-[120px]'>Status</TableHead>
                      <TableHead className='w-[140px]'>Violations</TableHead>
                      <TableHead>Issue Details</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {wcagResultsToUse.map((result, index) => (
                      <Fragment key={result.criteria}>
                        <TableRow
                          className='cursor-pointer hover:bg-muted/50 transition-colors'
                          onClick={() => toggleRowExpansion(result.criteria)}
                        >
                          <TableCell className='text-center'>
                            <Button
                              variant='ghost'
                              size='sm'
                              className='h-8 w-8 p-0'
                            >
                              {expandedRows.has(result.criteria) ? (
                                <ChevronDown className='h-4 w-4 text-brand-teal' />
                              ) : (
                                <ChevronRight className='h-4 w-4 text-muted-foreground' />
                              )}
                            </Button>
                          </TableCell>
                          <TableCell>
                            <div className='flex items-center gap-2'>
                              <span className='px-2 py-1 rounded bg-brand-blue/10 dark:bg-brand-blue/20 text-brand-blue dark:text-white text-sm'>
                                {result.criteria}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            {result.result === "Pass" ? (
                              <Badge className='bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-0 gap-1'>
                                <CheckCircle2 className='h-3 w-3' />
                                Pass
                              </Badge>
                            ) : (
                              <Badge className='bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-0 gap-1'>
                                <XCircle className='h-3 w-3' />
                                Fail
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className='flex items-center gap-2'>
                              {result.violations > 0 ? (
                                <>
                                  <span className='text-xl text-[#FF6B35]'>
                                    {result.violations}
                                  </span>
                                  <span className='text-sm text-muted-foreground'>
                                    {result.violations === 1
                                      ? "issue"
                                      : "issues"}
                                  </span>
                                </>
                              ) : (
                                <span className='text-sm text-muted-foreground'>
                                  No issues
                                </span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className='flex items-center justify-between gap-2'>
                              <span className='text-sm text-muted-foreground truncate max-w-md'>
                                {result.details}
                              </span>
                              <span className='text-xs text-brand-teal flex-shrink-0'>
                                {expandedRows.has(result.criteria)
                                  ? "Hide details"
                                  : "View details"}
                              </span>
                            </div>
                          </TableCell>
                        </TableRow>
                        {expandedRows.has(result.criteria) && (
                          <TableRow className='bg-muted/30 border-l-4 border-l-brand-teal'>
                            <TableCell colSpan={5} className='max-w-0'>
                              <div className='p-6 space-y-4 min-w-0'>
                                {result.description && (
                                  <div className='flex gap-3 min-w-0'>
                                    <div className='flex-shrink-0 text-brand-blue dark:text-white'>
                                      <FileText className='h-4 w-4' />
                                    </div>
                                    <div className='flex-1 min-w-0'>
                                      <div className='text-sm mb-1'>
                                        Description
                                      </div>
                                      <p className='text-sm text-muted-foreground break-words whitespace-normal'>
                                        {result.description}
                                      </p>
                                    </div>
                                  </div>
                                )}
                                <div className='flex gap-3 min-w-0'>
                                  <div className='flex-shrink-0 text-brand-blue dark:text-white'>
                                    <AlertTriangle className='h-4 w-4' />
                                  </div>
                                  <div className='flex-1 min-w-0'>
                                    <div className='text-sm mb-1'>
                                      Technical Details
                                    </div>
                                    <p className='text-sm text-muted-foreground font-mono bg-background p-3 rounded border break-words whitespace-normal'>
                                      {result.details}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </TableCell>
                          </TableRow>
                        )}
                      </Fragment>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Charts Section with Enhanced Headers */}
          <div className='grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8'>
            <PassFailBreakdownCard data={passFailDataToUse} />

            {/* WCAG Ratings Summary */}
            <Card>
              <CardHeader className='border-b bg-muted/30'>
                <CardTitle className='flex items-center gap-2'>
                  <div className='p-2 rounded-lg bg-brand-blue/10 dark:bg-brand-blue/20'>
                    <BarChart3 className='h-4 w-4 text-brand-blue dark:text-white' />
                  </div>
                  WCAG Criteria Ratings
                </CardTitle>
                <p className='text-sm text-muted-foreground'>
                  Compliance score for each criteria (0-5 scale)
                </p>
              </CardHeader>
              <CardContent className='pt-6'>
                <ResponsiveContainer width='100%' height={280}>
                  <BarChart
                    data={ratingsDataToUse}
                    layout='vertical'
                    margin={{
                      top: 5,
                      right: 30,
                      left: 50,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid
                      strokeDasharray='3 3'
                      className='stroke-muted'
                    />
                    <XAxis type='number' domain={[0, 5]} />
                    <YAxis dataKey='criteria' type='category' />
                    <Tooltip />
                    <Bar
                      dataKey='rating'
                      fill='#1E3A8A'
                      radius={[0, 4, 4, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      <BackToTopButton />
    </>
  );
}
