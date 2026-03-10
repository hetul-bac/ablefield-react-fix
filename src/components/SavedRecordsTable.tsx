import { useState } from "react";
import {
  RefreshCw,
  Trash2,
  Pencil,
  Eye,
  AlertCircle,
  AlertTriangle,
  Info as InfoIcon,
  Download,
  FileSpreadsheet,
  FileText,
} from "lucide-react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { format as formatDate } from "date-fns";
import {
  exportManualScans,
  getManualScan,
  type ManualScanResponse,
} from "../lib/api/scans";
import { showSuccessToast, showErrorToast } from "../lib/toast-notifications";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";

export type Severity = "critical" | "major" | "minor";

export interface ManualTestRecord {
  id: string;
  criterionId: string;
  criterionName: string;
  criterionLevel: string;
  pageUrl: string;
  dateTested: Date;
  rating: number;
  violations: number;
  severity: Severity;
  testerName: string;
  testerTitle: string;
  testTools: string;
  browsers: string[];
  notes: string;
  projectId?: string; // Project ID for the record
  // Optional project metadata fields (Phase 1 enhancement)
  assignedGroup?: string;
  approvalRequired?: boolean;
  approverName?: string;
}

interface ProjectOption {
  id: string;
  name: string;
}

interface SavedRecordsTableProps {
  records: ManualTestRecord[];
  isLoadingRecords: boolean;
  onDeleteRecord: (record: ManualTestRecord) => void;
  onEditRecord: (record: ManualTestRecord) => void;
  onRefreshRecords?: () => void;
  projectId?: string;
  projectFilter?: string;
  onProjectFilterChange?: (value: string) => void;
  projects?: ProjectOption[];
  isLoadingProjects?: boolean;
}

// Same order as form: 1 = Not Applicable, 2 = Non-Compliant, 3 = Partially Compliant, 4 = Compliant
const ratingLabels = [
  "Not Applicable",
  "Non-Compliant",
  "Partially Compliant",
  "Compliant",
];

const getSeverityConfig = (severity: Severity) => {
  switch (severity) {
    case "critical":
      return {
        label: "Critical",
        icon: AlertCircle,
        color: "bg-red-100 text-red-800 border-red-300",
        dotColor: "bg-red-600",
        priority: 1,
      };
    case "major":
      return {
        label: "Major",
        icon: AlertTriangle,
        color: "bg-orange-100 text-orange-800 border-orange-300",
        dotColor: "bg-orange-600",
        priority: 2,
      };
    case "minor":
      return {
        label: "Minor",
        icon: InfoIcon,
        color: "bg-yellow-100 text-yellow-800 border-yellow-300",
        dotColor: "bg-yellow-600",
        priority: 3,
      };
  }
};

export function SavedRecordsTable({
  records,
  isLoadingRecords,
  onDeleteRecord,
  onEditRecord,
  onRefreshRecords,
  projectId,
  projectFilter = "all",
  onProjectFilterChange,
  projects = [],
  isLoadingProjects = false,
}: SavedRecordsTableProps) {
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [testerFilter, setTesterFilter] = useState<string>("all");
  const [isExporting, setIsExporting] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [viewDetail, setViewDetail] = useState<ManualScanResponse | null>(null);
  const [isLoadingView, setIsLoadingView] = useState(false);
  const [viewError, setViewError] = useState<string | null>(null);

  const handleViewRecord = async (record: ManualTestRecord) => {
    const effectiveProjectId = record.projectId ?? projectId;
    if (!effectiveProjectId) {
      showErrorToast("Project is required to view record details");
      return;
    }
    setIsViewOpen(true);
    setViewDetail(null);
    setViewError(null);
    setIsLoadingView(true);
    try {
      const data = await getManualScan(effectiveProjectId, record.id);
      setViewDetail(data);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to load record details";
      setViewError(message);
      showErrorToast(message);
    } finally {
      setIsLoadingView(false);
    }
  };

  // Get unique testers from records
  const uniqueTesters = Array.from(
    new Set(records.map((r) => r.testerName).filter(Boolean))
  ).sort();

  // Filter records based on severity and tester
  const filteredRecords = records.filter((record) => {
    const matchesSeverity =
      severityFilter === "all" || record.severity === severityFilter;
    const matchesTester =
      testerFilter === "all" || record.testerName === testerFilter;
    return matchesSeverity && matchesTester;
  });

  // Calculate severity counts from all records (not filtered)
  const severityCounts = {
    critical: records.filter((r) => r.severity === "critical").length,
    major: records.filter((r) => r.severity === "major").length,
    minor: records.filter((r) => r.severity === "minor").length,
  };

  const downloadCSV = () => {
    const headers = [
      "WCAG Criterion",
      "Level",
      "Page URL",
      "Date Tested",
      "Rating",
      "Violations",
      "Tester Name",
      "Tester Title",
      "Test Tools",
      "Browsers",
      "Notes",
    ];

    const csvContent = [
      headers.join(","),
      ...records.map((record) =>
        [
          `"${record.criterionId} - ${record.criterionName}"`,
          record.criterionLevel,
          `"${record.pageUrl}"`,
          formatDate(record.dateTested, "yyyy-MM-dd"),
          ratingLabels[record.rating - 1],
          record.violations,
          `"${record.testerName}"`,
          `"${record.testerTitle}"`,
          `"${record.testTools}"`,
          `"${record.browsers.join(", ")}"`,
          `"${record.notes.replace(/"/g, '""')}"`,
        ].join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `manual-test-records-${formatDate(
      new Date(),
      "yyyy-MM-dd"
    )}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const downloadJSON = () => {
    const jsonContent = JSON.stringify(
      records.map((record) => ({
        criterionId: record.criterionId,
        criterionName: record.criterionName,
        criterionLevel: record.criterionLevel,
        pageUrl: record.pageUrl,
        dateTested: formatDate(record.dateTested, "yyyy-MM-dd"),
        rating: ratingLabels[record.rating - 1],
        violations: record.violations,
        testerName: record.testerName,
        testerTitle: record.testerTitle,
        testTools: record.testTools,
        browsers: record.browsers,
        notes: record.notes,
      })),
      null,
      2
    );

    const blob = new Blob([jsonContent], { type: "application/json" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `manual-test-records-${formatDate(
      new Date(),
      "yyyy-MM-dd"
    )}.json`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const downloadPDF = () => {
    // Mock PDF download - in real app, use library like jsPDF or pdfmake
    console.log("PDF download would be implemented here");
    alert("PDF download functionality will be implemented with a PDF library");
  };

  const handleExport = async (exportFormat: "csv" | "xlsx") => {
    if (!projectId) {
      showErrorToast("Project ID is required for export");
      return;
    }

    setIsExporting(true);
    try {
      const blob = await exportManualScans(projectId, exportFormat);

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const fileExtension = exportFormat === "xlsx" ? "xlsx" : "csv";
      a.download = `manual-test-records-${formatDate(
        new Date(),
        "yyyy-MM-dd"
      )}.${fileExtension}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      showSuccessToast(
        `Manual checks exported as ${exportFormat.toUpperCase()} successfully`
      );
    } catch (error: any) {
      console.error("Error exporting manual scans:", error);
      showErrorToast(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to export manual checks. Please try again."
      );
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className='space-y-4'>
      {/* Header with Title, Filters, and Download Button */}
      <div className='flex flex-col lg:flex-row lg:items-center gap-4 mb-4'>
        <h3 className='text-2xl text-brand-blue dark:text-white'>
          Saved Manual Test Records ({records.length})
        </h3>

        <div className='flex flex-col sm:flex-row gap-3 lg:ml-auto'>
          {/* Project Filter */}
          {onProjectFilterChange && (
            <Select
              value={projectFilter}
              onValueChange={onProjectFilterChange}
              disabled={isLoadingProjects}
            >
              <SelectTrigger className='w-full sm:w-[180px] bg-gray-100 border-gray-300' aria-label='Project filter'>
                <SelectValue placeholder='Project' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='all'>All projects</SelectItem>
                {projects.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {/* Severity Filter */}
          <Select
            value={severityFilter}
            onValueChange={setSeverityFilter}
          >
            <SelectTrigger className='w-full sm:w-[180px] bg-gray-100 border-gray-300' aria-label='Severity filter'>
              <SelectValue placeholder='Filter by severity' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>
                All Severities ({records.length})
              </SelectItem>
              <SelectItem value='critical'>
                Critical ({severityCounts.critical})
              </SelectItem>
              <SelectItem value='major'>
                Major ({severityCounts.major})
              </SelectItem>
              <SelectItem value='minor'>
                Minor ({severityCounts.minor})
              </SelectItem>
            </SelectContent>
          </Select>

          {/* Tester Filter */}
          <Select value={testerFilter} onValueChange={setTesterFilter}>
            <SelectTrigger className='w-full sm:w-[180px] bg-gray-100 border-gray-300' aria-label='Filter by tester'>
              <SelectValue placeholder='Filter by tester' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>All Testers</SelectItem>
              {uniqueTesters.map((tester) => {
                const testerCount = records.filter(
                  (r) => r.testerName === tester
                ).length;
                return (
                  <SelectItem key={tester} value={tester}>
                    {tester} ({testerCount})
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>

          {/* Export Button - Hidden per requirements */}
          {/* <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant='outline'
                size='default'
                disabled={isExporting || !projectId || records.length === 0}
                className='border-brand-teal text-brand-teal hover:bg-brand-teal/10'
              >
                <Download
                  className={`w-4 h-4 mr-2 ${
                    isExporting ? "animate-spin" : ""
                  }`}
                />
                {isExporting ? "Exporting..." : "Export"}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => handleExport("csv")}
                disabled={isExporting}
              >
                <FileText className="w-4 h-4 mr-2" />
                Export as CSV
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleExport("xlsx")}
                disabled={isExporting}
              >
                <FileSpreadsheet className="w-4 h-4 mr-2" />
                Export as Excel
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu> */}

          {/* Refresh Button */}
          {onRefreshRecords && (
            <Button
              variant='outline'
              size='default'
              onClick={() => onRefreshRecords()}
              disabled={isLoadingRecords}
              className='border-brand-teal text-brand-teal hover:bg-brand-teal/10'
            >
              <RefreshCw
                className={`w-4 h-4 mr-2 ${
                  isLoadingRecords ? "animate-spin" : ""
                }`}
              />
              Refresh
            </Button>
          )}
        </div>
      </div>

      {/* Manual Records Table */}
      <div className='border border-gray-200 rounded-lg bg-white overflow-hidden shadow-sm'>
        <div className='overflow-x-auto'>
          <Table className='w-full' style={{ minWidth: 1100 }}>
            <TableHeader>
              <TableRow>
                <TableHead className='min-w-[220px]'>WCAG Criterion</TableHead>
                <TableHead className='min-w-[100px]'>Severity</TableHead>
                <TableHead className='min-w-[220px]'>Page URL</TableHead>
                <TableHead className='min-w-[110px]'>Date Tested</TableHead>
                <TableHead className='min-w-[90px]'>Violations</TableHead>
                <TableHead className='min-w-[200px]'>Tester</TableHead>
                <TableHead className='min-w-[100px]'>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRecords.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className='text-center py-8 text-muted-foreground'
                  >
                    No manual test records found
                  </TableCell>
                </TableRow>
              ) : (
                filteredRecords.map((record) => {
                  const severityConfig = getSeverityConfig(record.severity);
                  const SeverityIcon = severityConfig.icon;

                  // Get dot color based on severity
                  const dotColor =
                    record.severity === "critical"
                      ? "bg-red-500"
                      : record.severity === "major"
                      ? "bg-orange-500"
                      : "bg-yellow-500";

                  return (
                    <TableRow key={record.id} className='hover:bg-gray-50'>
                      <TableCell className='font-medium'>
                        <div className='flex items-center gap-4'>
                          {/* Colored dot indicator - vertically centered */}
                          <div
                            className={`w-2 h-2 rounded-full ${dotColor} flex-shrink-0`}
                          />
                          <div className='flex flex-col gap-1'>
                            <div className='flex items-center gap-2 flex-wrap'>
                              <Badge
                                variant='outline'
                                className='text-xs bg-gray-100 border-gray-300'
                              >
                                {record.criterionId}
                              </Badge>
                              <Badge
                                variant='outline'
                                className='text-xs bg-gray-100 border-gray-300'
                              >
                                Level {record.criterionLevel}
                              </Badge>
                            </div>
                            <span className='text-sm text-gray-700'>
                              {record.criterionName}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={severityConfig.color}>
                          <SeverityIcon className='w-3 h-3 mr-1' />
                          {severityConfig.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <a
                          href={record.pageUrl}
                          target='_blank'
                          rel='noopener noreferrer'
                          className='text-brand-teal hover:text-brand-teal/80 hover:underline'
                        >
                          {record.pageUrl}
                        </a>
                      </TableCell>
                      <TableCell>
                        {record.dateTested &&
                        !Number.isNaN(new Date(record.dateTested).getTime())
                          ? formatDate(
                              new Date(record.dateTested),
                              "MMM dd, yyyy"
                            )
                          : "-"}
                      </TableCell>
                      <TableCell>
                        {record.violations > 0 ? (
                          <Badge className='bg-red-100 text-red-700 border-red-200'>
                            {record.violations}
                          </Badge>
                        ) : (
                          <span className='text-gray-600'>0</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className='flex flex-col'>
                          <span className='text-sm font-semibold'>
                            {record.testerName}
                          </span>
                          <span className='text-xs text-muted-foreground'>
                            {record.testerTitle}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className='flex items-center gap-2'>
                          <Button
                            variant='ghost'
                            size='sm'
                            onClick={() => handleViewRecord(record)}
                            className='text-brand-teal hover:text-brand-teal/80 hover:bg-brand-teal/10'
                            title='View details'
                          >
                            <Eye className='w-4 h-4' />
                          </Button>
                          <Button
                            variant='ghost'
                            size='sm'
                            onClick={() => onEditRecord(record)}
                            className='text-brand-teal hover:text-brand-teal/80 hover:bg-brand-teal/10'
                          >
                            <Pencil className='w-4 h-4' />
                          </Button>
                          <Button
                            variant='ghost'
                            size='sm'
                            onClick={() => onDeleteRecord(record)}
                            className='text-red-600 hover:text-red-700 hover:bg-red-50'
                          >
                            <Trash2 className='w-4 h-4' />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Footer Summary */}
      <div className='text-sm text-muted-foreground mt-4'>
        Total records: {filteredRecords.length} • Total violations:{" "}
        {filteredRecords.reduce((sum, r) => sum + r.violations, 0)}
      </div>

      {/* View record details dialog */}
      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent
          className='max-h-[90vh] overflow-y-auto'
          style={{
            position: "fixed",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: "min(90vw, 64rem)",
            maxWidth: "min(90vw, 64rem)",
          }}
        >
          <DialogHeader>
            <DialogTitle className='text-xl font-semibold text-brand-blue'>
              Manual Scan Details
            </DialogTitle>
            <DialogDescription>
              Comprehensive view of this manual test record
            </DialogDescription>
          </DialogHeader>
          {isLoadingView ? (
            <div className='py-12 text-center text-muted-foreground'>
              Loading details…
            </div>
          ) : viewError ? (
            <div className='py-6 text-destructive text-sm bg-red-50 dark:bg-red-900/10 rounded-lg p-4 border border-red-200 dark:border-red-800'>
              {viewError}
            </div>
          ) : viewDetail ? (
            <div className='space-y-6'>
              {/* Page URL Section */}
              <div className='bg-gray-50 dark:bg-gray-900 p-4 rounded-lg border border-gray-200 dark:border-gray-700'>
                <span className='text-xs font-semibold text-muted-foreground uppercase tracking-wide'>
                  Page URL
                </span>
                <a
                  href={viewDetail.page_url}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='block mt-2 text-brand-teal hover:text-brand-blue hover:underline break-all font-medium'
                >
                  {viewDetail.page_url}
                </a>
              </div>

              {/* WCAG Information */}
              <div className='border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden'>
                <div className='bg-gray-100 dark:bg-gray-800 px-4 py-2 border-b border-gray-200 dark:border-gray-700'>
                  <h3 className='font-semibold text-sm'>WCAG Criterion</h3>
                </div>
                <div className='p-4 space-y-3'>
                  <div className='flex items-center gap-4'>
                    <Badge
                      variant='outline'
                      className='text-sm bg-gray-100 border-gray-300'
                    >
                      {viewDetail.wcag_id}
                    </Badge>
                    <Badge
                      variant='outline'
                      className='text-sm bg-gray-100 border-gray-300'
                    >
                      Level {viewDetail.wcag_level}
                    </Badge>
                  </div>
                  <p className='text-sm font-medium'>{viewDetail.wcag_name}</p>
                </div>
              </div>

              {/* Test Results */}
              <div className='border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden'>
                <div className='bg-gray-100 dark:bg-gray-800 px-4 py-2 border-b border-gray-200 dark:border-gray-700'>
                  <h3 className='font-semibold text-sm'>Test Results</h3>
                </div>
                <div className='p-4 grid grid-cols-3 gap-4'>
                  <div className='space-y-1'>
                    <span className='text-xs font-medium text-muted-foreground uppercase tracking-wide'>
                      Rating
                    </span>
                    <div className='flex items-center gap-2'>
                      <Badge className='bg-blue-100 text-blue-700 border-blue-300 text-base px-3 py-1'>
                        {viewDetail.rating} -{" "}
                        {ratingLabels[viewDetail.rating - 1] ?? "—"}
                      </Badge>
                    </div>
                  </div>
                  <div className='space-y-1'>
                    <span className='text-xs font-medium text-muted-foreground uppercase tracking-wide'>
                      Violations
                    </span>
                    <div className='flex items-center gap-2'>
                      <Badge
                        className={
                          viewDetail.violations > 0
                            ? "bg-red-100 text-red-700 border-red-300 text-base px-3 py-1"
                            : "bg-green-100 text-green-700 border-green-300 text-base px-3 py-1"
                        }
                      >
                        {viewDetail.violations}
                      </Badge>
                    </div>
                  </div>
                  <div className='space-y-1'>
                    <span className='text-xs font-medium text-muted-foreground uppercase tracking-wide'>
                      Result
                    </span>
                    <div className='flex items-center gap-2'>
                      <Badge
                        className={
                          viewDetail.test_result === "Pass"
                            ? "bg-green-100 text-green-700 border-green-300"
                            : "bg-red-100 text-red-700 border-red-300"
                        }
                      >
                        {viewDetail.test_result}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tester Information */}
              <div className='border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden'>
                <div className='bg-gray-100 dark:bg-gray-800 px-4 py-2 border-b border-gray-200 dark:border-gray-700'>
                  <h3 className='font-semibold text-sm'>Tester Information</h3>
                </div>
                <div className='p-4 grid grid-cols-2 gap-4'>
                  <div className='space-y-1'>
                    <span className='text-xs font-medium text-muted-foreground uppercase tracking-wide'>
                      Name
                    </span>
                    <p className='text-sm font-medium'>
                      {viewDetail.tester_name}
                    </p>
                  </div>
                  <div className='space-y-1'>
                    <span className='text-xs font-medium text-muted-foreground uppercase tracking-wide'>
                      Title
                    </span>
                    <p className='text-sm font-medium'>
                      {viewDetail.tester_title}
                    </p>
                  </div>
                </div>
              </div>

              {/* Testing Environment */}
              <div className='border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden'>
                <div className='bg-gray-100 dark:bg-gray-800 px-4 py-2 border-b border-gray-200 dark:border-gray-700'>
                  <h3 className='font-semibold text-sm'>Testing Environment</h3>
                </div>
                <div className='p-4 space-y-3'>
                  <div className='space-y-1'>
                    <span className='text-xs font-medium text-muted-foreground uppercase tracking-wide'>
                      Tools Used
                    </span>
                    <p className='text-sm'>{viewDetail.tools_used || "—"}</p>
                  </div>
                  <div className='space-y-1'>
                    <span className='text-xs font-medium text-muted-foreground uppercase tracking-wide'>
                      Browsers Used
                    </span>
                    <p className='text-sm'>{viewDetail.browsers_used || "—"}</p>
                  </div>
                  <div className='space-y-1'>
                    <span className='text-xs font-medium text-muted-foreground uppercase tracking-wide'>
                      Date Tested
                    </span>
                    <p className='text-sm'>
                      {viewDetail.date_tested
                        ? formatDate(new Date(viewDetail.date_tested), "PPP")
                        : "—"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Notes Section */}
              {viewDetail.notes && (
                <div className='border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden'>
                  <div className='bg-gray-100 dark:bg-gray-800 px-4 py-2 border-b border-gray-200 dark:border-gray-700'>
                    <h3 className='font-semibold text-sm'>Notes</h3>
                  </div>
                  <div className='p-4'>
                    <p className='text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed'>
                      {viewDetail.notes}
                    </p>
                  </div>
                </div>
              )}

              {/* Timestamps */}
              <div className='grid grid-cols-2 gap-4 pt-4 border-t border-gray-200 dark:border-gray-700 text-xs text-muted-foreground'>
                <div className='space-y-1'>
                  <span className='font-medium uppercase tracking-wide'>
                    Created
                  </span>
                  <p>
                    {viewDetail.created_at
                      ? formatDate(new Date(viewDetail.created_at), "PPP p")
                      : "—"}
                  </p>
                </div>
                <div className='space-y-1'>
                  <span className='font-medium uppercase tracking-wide'>
                    Last Updated
                  </span>
                  <p>
                    {viewDetail.updated_at
                      ? formatDate(new Date(viewDetail.updated_at), "PPP p")
                      : "—"}
                  </p>
                </div>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
