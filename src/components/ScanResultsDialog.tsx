import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getScanResults } from "../lib/api/scans";
import {
  isStringDetail,
  isFullViolationDetail,
  isSimpleViolationDetail,
} from "../utils/scanResultsUtils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "./ui/dialog";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import {
  AlertCircle,
  Info,
  Loader2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Code,
  FileImage,
} from "lucide-react";
import { useAppSelector } from "../store/hooks";
import { useIsAIRemediationEnabled } from "../hooks/useConnectorData";

interface ScanResultsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
  scanId: string;
}

const getTestResultConfig = (result: string | undefined | null) => {
  if (!result) {
    return {
      label: "Unknown",
      icon: Info,
      color: "bg-gray-100 text-gray-800 border-gray-300",
    };
  }
  switch (result.toLowerCase()) {
    case "pass":
      return {
        label: "Pass",
        icon: CheckCircle2,
        color:
          "bg-green-100 text-green-800 border-green-300 dark:bg-green-900/30 dark:text-green-400",
      };
    case "fail":
      return {
        label: "Fail",
        icon: XCircle,
        color:
          "bg-red-100 text-red-800 border-red-300 dark:bg-red-900/30 dark:text-red-400",
      };
    default:
      return {
        label: result,
        icon: Info,
        color: "bg-gray-100 text-gray-800 border-gray-300",
      };
  }
};

export function ScanResultsDialog({
  isOpen,
  onClose,
  projectId,
  scanId,
}: ScanResultsDialogProps) {
  const [expandedRules, setExpandedRules] = useState<Set<string>>(new Set());
  const { userInfo } = useAppSelector((state) => state.user);
  const companyMembership = userInfo?.company_memberships?.[0];
  const organizationId =
    companyMembership?.id ?? companyMembership?.company_id ?? "";
  const isAIRemediationEnabled = useIsAIRemediationEnabled(
    organizationId || undefined
  );

  const { data, isLoading, error } = useQuery({
    queryKey: ["scanResults", projectId, scanId],
    queryFn: () => getScanResults(projectId, scanId),
    enabled: isOpen && !!projectId && !!scanId,
  });

  const toggleRule = (ruleId: string) => {
    setExpandedRules((prev) => {
      const next = new Set(prev);
      if (next.has(ruleId)) {
        next.delete(ruleId);
      } else {
        next.add(ruleId);
      }
      return next;
    });
  };

  // Calculate summary statistics
  const summary = data
    ? {
        totalRules: data.length,
        totalViolations: data.reduce(
          (sum, rule) => sum + (rule.violations || 0),
          0
        ),
        failedRules: data.filter(
          (rule) =>
            rule.test_result && rule.test_result.toLowerCase() === "fail"
        ).length,
        passedRules: data.filter(
          (rule) =>
            rule.test_result && rule.test_result.toLowerCase() === "pass"
        ).length,
        criticalViolations: data.reduce(
          (sum, rule) =>
            sum +
            (rule.test_result === "Fail" && rule.rating <= 2
              ? rule.violations
              : 0),
          0
        ),
        moderateViolations: data.reduce(
          (sum, rule) =>
            sum +
            (rule.test_result === "Fail" && rule.rating === 3
              ? rule.violations
              : 0),
          0
        ),
        minorViolations: data.reduce(
          (sum, rule) =>
            sum +
            (rule.test_result === "Fail" && rule.rating >= 4
              ? rule.violations
              : 0),
          0
        ),
      }
    : null;

  const scanInfo = data && data.length > 0 ? data[0] : null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='max-w-[95vw] lg:max-w-5xl max-h-[90vh] flex flex-col p-0 overflow-hidden'>
        <DialogHeader className='px-6 pt-6 pb-4 flex-shrink-0'>
          <DialogTitle className='text-2xl'>Scan Results</DialogTitle>
          {scanInfo && (
            <DialogDescription className='space-y-2'>
              <div className='flex items-center gap-2'>
                <span className='font-medium'>Target URL:</span>
                <a
                  href={scanInfo.scan_target_url}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='text-brand-teal hover:underline flex items-center gap-1'
                  aria-label='Open target URL'
                >
                  {scanInfo.scan_target_url}
                  <ExternalLink className='w-3 h-3' />
                </a>
              </div>
              <div className='flex items-center gap-2'>
                <span className='font-medium'>Status:</span>
                <Badge variant='default' className='capitalize'>
                  {scanInfo.scan_status}
                </Badge>
              </div>
            </DialogDescription>
          )}
        </DialogHeader>

        <div className='flex-1 overflow-y-auto px-6 pb-6 min-h-0'>
          {isLoading && (
            <div className='flex items-center justify-center py-12'>
              <Loader2 className='w-8 h-8 animate-spin text-brand-teal' />
              <span className='ml-3 text-muted-foreground'>
                Loading results...
              </span>
            </div>
          )}

          {error && (
            <div className='text-center py-8'>
              <AlertCircle className='w-12 h-12 mx-auto mb-4 text-red-500' />
              <p className='text-red-600'>Failed to load scan results</p>
              <p className='text-sm text-muted-foreground mt-2'>
                {error instanceof Error
                  ? error.message
                  : "Unknown error occurred"}
              </p>
            </div>
          )}

          {data && summary && (
            <div className='space-y-6'>
              {/* Summary Cards */}
              <div className='grid grid-cols-2 sm:grid-cols-4 gap-4'>
                <div className='border rounded-lg p-4 bg-blue-50 dark:bg-blue-900/20'>
                  <div className='text-sm text-muted-foreground mb-1'>
                    Total Rules
                  </div>
                  <div className='text-2xl font-bold text-blue-900 dark:text-blue-400'>
                    {summary.totalRules}
                  </div>
                </div>
                <div className='border rounded-lg p-4 bg-red-50 dark:bg-red-900/20'>
                  <div className='text-sm text-muted-foreground mb-1'>
                    Total Violations
                  </div>
                  <div className='text-2xl font-bold text-red-900 dark:text-red-400'>
                    {summary.totalViolations}
                  </div>
                </div>
                <div className='border rounded-lg p-4 bg-green-50 dark:bg-green-900/20'>
                  <div className='text-sm text-muted-foreground mb-1'>
                    Passed
                  </div>
                  <div className='text-2xl font-bold text-green-900 dark:text-green-400'>
                    {summary.passedRules}
                  </div>
                </div>
                <div className='border rounded-lg p-4 bg-orange-50 dark:bg-orange-900/20'>
                  <div className='text-sm text-muted-foreground mb-1'>
                    Failed
                  </div>
                  <div className='text-2xl font-bold text-orange-900 dark:text-orange-400'>
                    {summary.failedRules}
                  </div>
                </div>
              </div>

              {/* Impact Breakdown */}
              <div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
                <div className='border rounded-lg p-4 bg-red-50 dark:bg-red-900/20'>
                  <div className='text-sm text-muted-foreground mb-1'>
                    Critical
                  </div>
                  <div className='text-2xl font-bold text-red-900 dark:text-red-400'>
                    {summary.criticalViolations}
                  </div>
                </div>
                <div className='border rounded-lg p-4 bg-orange-50 dark:bg-orange-900/20'>
                  <div className='text-sm text-muted-foreground mb-1'>
                    Moderate
                  </div>
                  <div className='text-2xl font-bold text-orange-900 dark:text-orange-400'>
                    {summary.moderateViolations}
                  </div>
                </div>
                <div className='border rounded-lg p-4 bg-yellow-50 dark:bg-yellow-900/20'>
                  <div className='text-sm text-muted-foreground mb-1'>
                    Minor
                  </div>
                  <div className='text-2xl font-bold text-yellow-900 dark:text-yellow-400'>
                    {summary.minorViolations}
                  </div>
                </div>
              </div>

              {/* WCAG Rules List */}
              <div>
                <h3 className='text-lg font-semibold mb-3'>
                  WCAG Rule Results
                </h3>
                {data.length === 0 ? (
                  <div className='text-center py-8 text-muted-foreground border rounded-lg'>
                    <p>No rule results found</p>
                  </div>
                ) : (
                  <div className='space-y-3'>
                    {data.map((ruleResult) => {
                      const isExpanded = expandedRules.has(ruleResult.id);
                      const testResultConfig = getTestResultConfig(
                        ruleResult.test_result
                      );
                      const TestResultIcon = testResultConfig.icon;

                      return (
                        <div
                          key={ruleResult.id}
                          className='border rounded-lg overflow-hidden bg-white dark:bg-gray-950'
                        >
                          {/* Rule Header */}
                          <div
                            className='p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors'
                            onClick={() => toggleRule(ruleResult.id)}
                          >
                            <div className='flex items-center justify-between'>
                              <div className='flex items-center gap-3 flex-1'>
                                <Button
                                  variant='ghost'
                                  size='sm'
                                  className='h-6 w-6 p-0'
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleRule(ruleResult.id);
                                  }}
                                  aria-label='Toggle rule details'
                                >
                                  {isExpanded ? (
                                    <ChevronDown className='w-4 h-4' />
                                  ) : (
                                    <ChevronRight className='w-4 h-4' />
                                  )}
                                </Button>
                                <div className='flex items-center gap-2'>
                                  {ruleResult.wcag_id && (
                                    <Badge
                                      variant='outline'
                                      className='font-mono text-xs'
                                    >
                                      {ruleResult.wcag_id}
                                    </Badge>
                                  )}
                                  <Badge
                                    variant='outline'
                                    className={`${testResultConfig.color} border text-xs flex items-center gap-1.5`}
                                  >
                                    <TestResultIcon className='w-3.5 h-3.5' />
                                    {testResultConfig.label}
                                  </Badge>
                                  {(ruleResult.violations || 0) > 0 && (
                                    <Badge
                                      variant='destructive'
                                      className='text-xs'
                                    >
                                      {ruleResult.violations || 0} violation
                                      {(ruleResult.violations || 0) !== 1
                                        ? "s"
                                        : ""}
                                    </Badge>
                                  )}
                                </div>
                              </div>
                              <div className='flex items-center gap-4 text-sm text-muted-foreground'>
                                <span>
                                  Rating: {ruleResult.rating ?? "N/A"}/5
                                </span>
                              </div>
                            </div>
                            {ruleResult.remediation_suggestion && (
                              <div className='mt-3 ml-9 text-sm text-muted-foreground'>
                                <strong>Remediation:</strong>{" "}
                                {ruleResult.remediation_suggestion}
                              </div>
                            )}
                          </div>

                          {/* Expanded Details */}
                          {isExpanded && ruleResult.details && (
                            <div className='border-t bg-gray-50 dark:bg-gray-900/50'>
                              <div className='p-4 space-y-4'>
                                {/* Summary Information */}
                                <div className='flex items-center gap-4 text-sm'>
                                  <div className='flex items-center gap-2'>
                                    <span className='text-muted-foreground'>
                                      Total Pages Scanned:
                                    </span>
                                    <Badge
                                      variant='outline'
                                      className='font-semibold'
                                    >
                                      {ruleResult.details.total_pages}
                                    </Badge>
                                  </div>
                                  <div className='flex items-center gap-2'>
                                    <span className='text-muted-foreground'>
                                      Pages with Violations:
                                    </span>
                                    <Badge
                                      variant={
                                        ruleResult.details
                                          .pages_with_violations > 0
                                          ? "destructive"
                                          : "secondary"
                                      }
                                      className='font-semibold'
                                    >
                                      {ruleResult.details.pages_with_violations}
                                    </Badge>
                                  </div>
                                </div>

                                {/* Page Details */}
                                {ruleResult.details.page_details &&
                                ruleResult.details.page_details.length > 0 ? (
                                  <div className='space-y-4'>
                                    <h4 className='font-semibold text-sm'>
                                      Violation Details by Page (
                                      {ruleResult.details.page_details.length})
                                    </h4>
                                    {ruleResult.details.page_details.map(
                                      (pageDetail, pageIndex) => (
                                        <div
                                          key={pageIndex}
                                          className='border rounded-lg bg-white dark:bg-gray-950 overflow-hidden'
                                        >
                                          {/* Page Header */}
                                          <div className='p-3 bg-gray-100 dark:bg-gray-900 border-b'>
                                            <div className='flex items-center justify-between gap-2'>
                                              <div className='flex items-center gap-1 min-w-0'>
                                                <a
                                                  href={pageDetail.page_url}
                                                  target='_blank'
                                                  rel='noopener noreferrer'
                                                  className='text-sm font-medium text-brand-teal hover:underline shrink-0'
                                                  aria-label='Open page URL'
                                                >
                                                  Page {pageDetail.page_index}
                                                </a>
                                                <a
                                                  href={pageDetail.page_url}
                                                  target='_blank'
                                                  rel='noopener noreferrer'
                                                  className='text-brand-teal hover:text-brand-teal/80 inline-flex shrink-0'
                                                  aria-label='Open page URL'
                                                >
                                                  <ExternalLink className='w-3 h-3' />
                                                </a>
                                              </div>
                                              <Badge
                                                variant='destructive'
                                                className='text-xs'
                                              >
                                                {pageDetail.violations}{" "}
                                                violation
                                                {pageDetail.violations !== 1
                                                  ? "s"
                                                  : ""}
                                              </Badge>
                                            </div>
                                            <p className='text-xs text-muted-foreground mt-1 break-all'>
                                              {pageDetail.page_url}
                                            </p>
                                          </div>

                                          {/* Violation Details */}
                                          <div className='p-3 space-y-2'>
                                            {Array.isArray(
                                              pageDetail.details
                                            ) &&
                                            pageDetail.details.length > 0 ? (
                                              pageDetail.details.map(
                                                (detail, detailIndex) => {
                                                  // FORMAT 3: String summaries only
                                                  if (isStringDetail(detail)) {
                                                    return (
                                                      <div
                                                        key={detailIndex}
                                                        className='flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-900 border rounded-lg'
                                                      >
                                                        <div className='flex-shrink-0 w-6 h-6 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mt-0.5'>
                                                          <span className='text-xs font-semibold text-red-600 dark:text-red-400'>
                                                            {detailIndex + 1}
                                                          </span>
                                                        </div>
                                                        <p className='text-sm text-gray-700 dark:text-gray-300 flex-1'>
                                                          {detail}
                                                        </p>
                                                      </div>
                                                    );
                                                  }

                                                  // FORMAT 1: Full node info (most detailed)
                                                  if (
                                                    isFullViolationDetail(
                                                      detail
                                                    )
                                                  ) {
                                                    return (
                                                      <div
                                                        key={detailIndex}
                                                        className='p-3 bg-gray-50 dark:bg-gray-900 border rounded-lg space-y-2'
                                                      >
                                                        <div className='flex items-start gap-2'>
                                                          <div className='flex-shrink-0 w-6 h-6 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mt-0.5'>
                                                            <span className='text-xs font-semibold text-red-600 dark:text-red-400'>
                                                              {detailIndex + 1}
                                                            </span>
                                                          </div>
                                                          <div className='flex-1 space-y-2'>
                                                            {/* Rule and Impact */}
                                                            <div className='flex items-center gap-2 flex-wrap'>
                                                              <Badge
                                                                variant='outline'
                                                                className='text-xs font-mono'
                                                              >
                                                                {detail.rule}
                                                              </Badge>
                                                              {detail.impact && (
                                                                <Badge
                                                                  variant={
                                                                    detail.impact ===
                                                                      "critical" ||
                                                                    detail.impact ===
                                                                      "serious"
                                                                      ? "destructive"
                                                                      : "secondary"
                                                                  }
                                                                  className='text-xs capitalize'
                                                                >
                                                                  {
                                                                    detail.impact
                                                                  }
                                                                </Badge>
                                                              )}
                                                            </div>

                                                            {/* Failure Summary */}
                                                            <p className='text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap break-words min-w-0'>
                                                              {
                                                                detail.failureSummary
                                                              }
                                                            </p>

                                                            {/* Image Source (if available) */}
                                                            {detail.img_src && (
                                                              <div className='flex items-center gap-2 text-xs text-muted-foreground'>
                                                                <FileImage className='w-3 h-3' />
                                                                <span>
                                                                  Image:{" "}
                                                                  {
                                                                    detail.img_src
                                                                  }
                                                                </span>
                                                              </div>
                                                            )}

                                                            {/* HTML Element */}
                                                            <div className='mt-2'>
                                                              <div className='flex items-center gap-1 text-xs text-muted-foreground mb-1'>
                                                                <Code className='w-3 h-3' />
                                                                <span>
                                                                  HTML Element:
                                                                </span>
                                                              </div>
                                                              <pre className='text-xs bg-gray-900 dark:bg-gray-950 text-gray-100 p-2 rounded overflow-x-auto'>
                                                                <code>
                                                                  {detail.html}
                                                                </code>
                                                              </pre>
                                                            </div>

                                                            {/* CSS Selectors */}
                                                            {detail.target
                                                              .length > 0 && (
                                                              <div className='mt-2'>
                                                                <div className='text-xs text-muted-foreground mb-1'>
                                                                  CSS Selector
                                                                  {detail.target
                                                                    .length > 1
                                                                    ? "s"
                                                                    : ""}
                                                                  :
                                                                </div>
                                                                <div className='flex flex-wrap gap-1'>
                                                                  {detail.target.map(
                                                                    (
                                                                      selector,
                                                                      selectorIndex
                                                                    ) => (
                                                                      <Badge
                                                                        key={
                                                                          selectorIndex
                                                                        }
                                                                        variant='outline'
                                                                        className='text-xs font-mono'
                                                                      >
                                                                        {
                                                                          selector
                                                                        }
                                                                      </Badge>
                                                                    )
                                                                  )}
                                                                </div>
                                                              </div>
                                                            )}
                                                          </div>
                                                        </div>
                                                      </div>
                                                    );
                                                  }

                                                  // FORMAT 2: Simple details
                                                  if (
                                                    isSimpleViolationDetail(
                                                      detail
                                                    )
                                                  ) {
                                                    return (
                                                      <div
                                                        key={detailIndex}
                                                        className='p-3 bg-gray-50 dark:bg-gray-900 border rounded-lg space-y-2'
                                                      >
                                                        <div className='flex items-start gap-2'>
                                                          <div className='flex-shrink-0 w-6 h-6 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mt-0.5'>
                                                            <span className='text-xs font-semibold text-red-600 dark:text-red-400'>
                                                              {detailIndex + 1}
                                                            </span>
                                                          </div>
                                                          <div className='flex-1 space-y-2'>
                                                            {/* Failure Summary */}
                                                            <p className='text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap break-words min-w-0'>
                                                              {
                                                                detail.failureSummary
                                                              }
                                                            </p>

                                                            {/* HTML Element */}
                                                            <div className='mt-2'>
                                                              <div className='flex items-center gap-1 text-xs text-muted-foreground mb-1'>
                                                                <Code className='w-3 h-3' />
                                                                <span>
                                                                  HTML Element:
                                                                </span>
                                                              </div>
                                                              <pre className='text-xs bg-gray-900 dark:bg-gray-950 text-gray-100 p-2 rounded overflow-x-auto'>
                                                                <code>
                                                                  {detail.html}
                                                                </code>
                                                              </pre>
                                                            </div>
                                                          </div>
                                                        </div>
                                                      </div>
                                                    );
                                                  }

                                                  // Fallback for unknown formats
                                                  return null;
                                                }
                                              )
                                            ) : (
                                              <p className='text-sm text-muted-foreground italic'>
                                                No detailed violation
                                                information available
                                              </p>
                                            )}
                                          </div>
                                        </div>
                                      )
                                    )}
                                  </div>
                                ) : (
                                  <p className='text-sm text-muted-foreground italic'>
                                    No violations found on any pages
                                  </p>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
