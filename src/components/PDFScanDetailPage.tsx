import {
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  FileText,
  ChevronDown,
  ChevronUp,
  Tag,
  Calendar,
} from "lucide-react";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { useState } from "react";
import { getScoreBadge } from "../lib/severity-colors";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppSelector } from "../store/hooks";
import { getScanResults, PdfScanListItem } from "../lib/api/scans";

interface PDFScanDetailPageProps {
  scanId: string;
  /** When viewing a scan from "All" list, this is the scan's project id */
  projectId?: string | null;
  onBack: () => void;
}

export function PDFScanDetailPage({
  scanId,
  projectId: projectIdProp,
  onBack,
}: PDFScanDetailPageProps) {
  const [expandedIssues, setExpandedIssues] = useState<Set<number>>(new Set());

  const toggleIssue = (id: number) => {
    setExpandedIssues((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const { selectedProjectId } = useAppSelector((state) => state.projects);

  // Scan list may be cached under "all" or under a project id
  const queryClient = useQueryClient();
  const pdfScans =
    queryClient.getQueryData<PdfScanListItem[]>(["pdfScans", "all"]) ??
    queryClient.getQueryData<PdfScanListItem[]>(["pdfScans", projectIdProp]) ??
    queryClient.getQueryData<PdfScanListItem[]>([
      "pdfScans",
      selectedProjectId,
    ]) ??
    [];
  const scanSummary = pdfScans.find((scan) => scan.id === scanId) ?? null;
  const effectiveProjectId =
    projectIdProp ?? scanSummary?.project ?? selectedProjectId;

  const {
    data: scanResults,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["pdfScanResults", effectiveProjectId, scanId],
    queryFn: () => getScanResults(effectiveProjectId as string, scanId),
    enabled: !!effectiveProjectId && !!scanId,
    // Always fetch latest results when this scan is selected (e.g. new scan
    // just completed, or user clicked to refresh). Avoids stale/empty data.
    refetchOnMount: "always",
    staleTime: 0,
  });

  const score =
    scanSummary?.result_summary?.pass_rate != null
      ? Math.round(scanSummary.result_summary.pass_rate)
      : null;

  const rawPageCount = scanSummary?.scan_config?.total_pages ?? null;
  const pageCount =
    rawPageCount === null || rawPageCount === 0 ? 1 : rawPageCount;

  const createdAt = scanSummary?.created_at ?? null;

  const criticalCount =
    scanResults?.filter(
      (r) => r.test_result?.toLowerCase() === "fail" && (r.rating ?? 0) <= 2
    ).length ?? 0;
  const warningCount =
    scanResults?.filter(
      (r) => r.test_result?.toLowerCase() === "fail" && (r.rating ?? 0) === 3
    ).length ?? 0;
  const successCount =
    scanResults?.filter((r) => r.test_result?.toLowerCase() === "pass")
      .length ?? 0;

  const issues =
    scanResults?.map((rule, index) => {
      let type: "critical" | "warning" | "success" = "warning";
      if (rule.test_result?.toLowerCase() === "pass") {
        type = "success";
      } else if ((rule.rating ?? 0) <= 2) {
        type = "critical";
      }

      return {
        id: index + 1,
        type,
        title: rule.wcag_id ? `WCAG ${rule.wcag_id}` : `Rule ${index + 1}`,
        description:
          rule.remediation_suggestion || `Violations: ${rule.violations ?? 0}`,
        wcag: rule.wcag_id || "N/A",
      };
    }) ?? [];

  const formatDateTime = (dateString: string | null): string => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const scoreBadge = getScoreBadge(score ?? 0);

  return (
    <>
      {/* Header Card */}
      <Card className='p-6 border border-gray-200 dark:border-gray-800 bg-white dark:bg-card'>
        <div className='flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6'>
          <div className='flex-1'>
            <div className='flex items-center gap-3 mb-3'>
              <div className='w-12 h-12 rounded-lg bg-red-500/10 flex items-center justify-center'>
                <FileText className='w-6 h-6 text-red-500' />
              </div>
              <div className='flex-1 min-w-0'>
                <h2 className='text-brand-blue dark:text-white mb-1 truncate'>
                  {scanSummary?.scan_config?.pdf_filename ??
                    scanSummary?.target_url ??
                    "PDF Scan"}
                </h2>
                <div className='flex items-center gap-3 text-sm text-muted-foreground'>
                  <span>
                    {pageCount} {pageCount === 1 ? "page" : "pages"}
                  </span>
                  <span>•</span>
                  <span>Scan ID: {scanId}</span>
                </div>
              </div>
            </div>
            <div className='flex items-center gap-2 text-sm text-muted-foreground'>
              <Calendar className='w-4 h-4' />
              <span>Scanned on {formatDateTime(createdAt)}</span>
            </div>
          </div>

          <div className='text-left lg:text-right'>
            <div className='flex items-center gap-4 lg:flex-col lg:items-end'>
              <div>
                <div className='text-sm text-muted-foreground mb-1'>
                  Accessibility Score
                </div>
                <div className='text-5xl text-brand-blue dark:text-white mb-2'>
                  {score !== null ? score : "--"}
                </div>
                <Badge className={`${scoreBadge.color} text-white`}>
                  {scoreBadge.label}
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Issue Summary Cards */}
      <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
        <Card className='p-5 border border-gray-200 dark:border-gray-800 bg-white dark:bg-card'>
          <div className='flex items-center gap-3'>
            <div className='w-12 h-12 rounded-lg bg-red-100 dark:bg-red-900/20 flex items-center justify-center'>
              <AlertCircle className='w-6 h-6 text-red-600 dark:text-red-400' />
            </div>
            <div className='flex-1'>
              <div className='text-xs text-muted-foreground mb-1'>
                Critical Issues
              </div>
              <div className='text-3xl text-brand-blue dark:text-white'>
                {criticalCount}
              </div>
            </div>
          </div>
        </Card>

        <Card className='p-5 border border-gray-200 dark:border-gray-800 bg-white dark:bg-card'>
          <div className='flex items-center gap-3'>
            <div className='w-12 h-12 rounded-lg bg-yellow-100 dark:bg-yellow-900/20 flex items-center justify-center'>
              <AlertTriangle className='w-6 h-6 text-yellow-600 dark:text-yellow-400' />
            </div>
            <div className='flex-1'>
              <div className='text-xs text-muted-foreground mb-1'>Warnings</div>
              <div className='text-3xl text-brand-blue dark:text-white'>
                {warningCount}
              </div>
            </div>
          </div>
        </Card>

        <Card className='p-5 border border-gray-200 dark:border-gray-800 bg-white dark:bg-card'>
          <div className='flex items-center gap-3'>
            <div className='w-12 h-12 rounded-lg bg-green-100 dark:bg-green-900/20 flex items-center justify-center'>
              <CheckCircle className='w-6 h-6 text-green-600 dark:text-green-400' />
            </div>
            <div className='flex-1'>
              <div className='text-xs text-muted-foreground mb-1'>Passed</div>
              <div className='text-3xl text-brand-blue dark:text-white'>
                {successCount}
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Detailed Issues */}
      <div className='space-y-4'>
        <h3 className='text-brand-blue dark:text-white'>
          Detailed Findings ({issues.length} items)
        </h3>

        {/* Issues List */}
        <div className='space-y-3'>
          {issues.map((issue) => {
            const isExpanded = expandedIssues.has(issue.id);
            let icon = null;
            let badgeColor = "";
            let badgeText = "";

            if (issue.type === "critical") {
              icon = (
                <AlertCircle className='w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5' />
              );
              badgeColor = "bg-red-600";
              badgeText = "Critical";
            } else if (issue.type === "warning") {
              icon = (
                <AlertTriangle className='w-5 h-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5' />
              );
              badgeColor = "bg-yellow-600";
              badgeText = "Warning";
            } else {
              icon = (
                <CheckCircle className='w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5' />
              );
              badgeColor = "bg-green-600";
              badgeText = "Passed";
            }

            return (
              <Card
                key={issue.id}
                className='p-4 border border-gray-200 dark:border-gray-800 bg-white dark:bg-card cursor-pointer transition-all hover:shadow-md'
                onClick={() => toggleIssue(issue.id)}
              >
                <div className='flex items-start gap-3'>
                  {icon}
                  <div className='flex-1 min-w-0'>
                    <div className='flex items-start justify-between gap-3 mb-2'>
                      <div className='flex items-center gap-2 flex-wrap'>
                        <h5 className='text-brand-blue dark:text-white'>
                          {issue.title}
                        </h5>
                        <Badge className={`${badgeColor} text-white text-xs`}>
                          {badgeText}
                        </Badge>
                      </div>
                    </div>
                    <p className='text-sm text-muted-foreground mb-2'>
                      {issue.description}
                    </p>
                    <div className='flex flex-wrap items-center gap-4 text-xs text-muted-foreground'>
                      <span className='flex items-center gap-1'>
                        <Tag className='w-3 h-3' />
                        {issue.wcag}
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </>
  );
}
