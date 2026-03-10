import { Search, Filter } from "lucide-react";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { useState, useEffect, useMemo } from "react";
import {
  FileText,
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  Check,
  Trash2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getPdfScans,
  getAllPdfScans,
  deleteScan,
  PdfScanListItem,
} from "../lib/api/scans";
import { DeleteConfirmationModal } from "./ui/DeleteConfirmationModal";
import {
  showSuccessToast,
  showErrorToast,
  showLoadingToast,
  dismissToast,
} from "../lib/toast-notifications";

/** API scan status for display in list */
type ScanListStatus =
  | "pending"
  | "running"
  | "completed"
  | "failed"
  | "cancelled";

interface ScanResult {
  id: string;
  projectId: string;
  fileName: string;
  fileSize: number;
  scanDate: string;
  score: number;
  criticalIssues: number;
  warnings: number;
  passed: number;
  status: "excellent" | "good" | "fair" | "poor";
  scanStatus: ScanListStatus;
}

interface PDFScanResultsListProps {
  /** Project filter: "all" or project id (controlled by parent; dropdown is outside this section). */
  projectFilter: string;
  onViewDetails: (scanId: string, projectId?: string) => void;
  /** Called when the selected scan is deleted so the detail panel can clear */
  onSelectionClear?: () => void;
  /** When false (view-only), delete button is hidden */
  canDelete?: boolean;
}

export function PDFScanResultsList({
  projectFilter,
  onViewDetails,
  onSelectionClear,
  canDelete = true,
}: PDFScanResultsListProps) {
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [scanToDelete, setScanToDelete] = useState<ScanResult | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    data: pdfScans,
    isLoading,
    isError,
    refetch,
  } = useQuery<PdfScanListItem[]>({
    queryKey: ["pdfScans", projectFilter],
    queryFn: () =>
      projectFilter === "all"
        ? getAllPdfScans()
        : getPdfScans(projectFilter, { ordering: "-created_at" }),
    enabled: projectFilter === "all" || !!projectFilter,
    refetchOnMount: "always",
    staleTime: 0,
  });

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffHours < 24) {
      return `${diffHours} hours ago`;
    } else if (diffDays === 1) {
      return "Yesterday";
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    }
  };

  const mapScoreToStatus = (score: number): ScanResult["status"] => {
    if (score >= 90) return "excellent";
    if (score >= 70) return "good";
    if (score >= 50) return "fair";
    return "poor";
  };

  const scanResults: ScanResult[] = useMemo(
    () =>
      (pdfScans ?? []).map((scan) => {
        const passRate = scan.result_summary?.pass_rate ?? 0;
        const raw = (scan.status?.toLowerCase() ?? "pending") as string;
        const scanStatus: ScanListStatus =
          raw === "pending" ||
          raw === "running" ||
          raw === "completed" ||
          raw === "failed" ||
          raw === "cancelled"
            ? raw
            : "pending";
        return {
          id: scan.id,
          projectId: scan.project,
          fileName: scan.scan_config?.pdf_filename ?? scan.target_url,
          fileSize: 0,
          scanDate: scan.created_at,
          score: passRate,
          criticalIssues: scan.result_summary?.failed ?? 0,
          warnings: 0,
          passed: scan.result_summary?.passed ?? 0,
          status: mapScoreToStatus(passRate),
          scanStatus,
        };
      }),
    [pdfScans]
  );

  // Select first completed scan by default when data loads, so we don't
  // auto-select a new pending scan that has no results yet.
  useEffect(() => {
    if (scanResults.length > 0) {
      const firstCompleted = scanResults.find(
        (r) => r.scanStatus === "completed"
      );
      const defaultItem = firstCompleted ?? scanResults[0];
      const defaultId = defaultItem.id;
      setSelectedId((current) => {
        if (current === defaultId) return current;
        onViewDetails(defaultId, defaultItem.projectId);
        return defaultId;
      });
    } else {
      setSelectedId(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scanResults.length]);

  // Handle item selection (pass projectId so detail page can load when filter is "all")
  const handleSelectScan = (result: ScanResult) => {
    setSelectedId(result.id);
    onViewDetails(result.id, result.projectId);
  };

  // Filter results based on search and status
  const filteredResults = scanResults.filter((result) => {
    const matchesSearch = result.fileName
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || result.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleDeleteConfirm = async () => {
    if (!scanToDelete) return;
    const projectId = scanToDelete.projectId;
    setIsDeleting(true);
    const toastId = showLoadingToast("Deleting scan...");
    const deletedId = scanToDelete.id;
    try {
      await deleteScan(projectId, deletedId);
      dismissToast(toastId);
      showSuccessToast("Scan deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["pdfScans", projectFilter] });
      if (deletedId === selectedId) {
        const remaining = filteredResults.filter((r) => r.id !== deletedId);
        if (remaining.length > 0) {
          setSelectedId(remaining[0].id);
          onViewDetails(remaining[0].id);
        } else {
          setSelectedId(null);
          onSelectionClear?.();
        }
      }
    } catch (err: unknown) {
      dismissToast(toastId);
      showErrorToast(
        err instanceof Error ? err.message : "Failed to delete scan"
      );
    } finally {
      setIsDeleting(false);
      setScanToDelete(null);
    }
  };

  return (
    <Card className='h-full flex flex-col overflow-hidden bg-white border-gray-200'>
      {/* Header: Scan History title only (project filter is outside this section) */}
      <div className='border-b p-4 flex-shrink-0'>
        <h3 className='text-2xl text-brand-blue dark:text-white'>
          Scan History
        </h3>
      </div>

      {/* Search and Filter */}
      <div className='px-4 pb-4 border-b flex-shrink-0'>
        <div className='flex items-center gap-2'>
          <div className='relative flex-1 h-9 flex items-center'>
            <span className='absolute left-0 pl-3 flex items-center h-full pointer-events-none'>
              <Search className='w-4 h-4 text-muted-foreground' />
            </span>
            <Input
              type='text'
              placeholder='Search...'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className='pl-9 h-9 rounded-md'
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant='outline'
                size='sm'
                className='h-9 px-3 flex-shrink-0'
              >
                <Filter className='w-4 h-4 mr-2' />
                {statusFilter === "all"
                  ? "All"
                  : statusFilter === "excellent"
                  ? "Excellent"
                  : statusFilter === "good"
                  ? "Good"
                  : statusFilter === "fair"
                  ? "Fair"
                  : "Poor"}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='w-[160px]'>
              <DropdownMenuItem
                onClick={() => setStatusFilter("all")}
                className='cursor-pointer'
              >
                <Check
                  className={`w-4 h-4 mr-2 ${
                    statusFilter === "all" ? "opacity-100" : "opacity-0"
                  }`}
                />
                All
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setStatusFilter("excellent")}
                className='cursor-pointer'
              >
                <Check
                  className={`w-4 h-4 mr-2 ${
                    statusFilter === "excellent" ? "opacity-100" : "opacity-0"
                  }`}
                />
                Excellent
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setStatusFilter("good")}
                className='cursor-pointer'
              >
                <Check
                  className={`w-4 h-4 mr-2 ${
                    statusFilter === "good" ? "opacity-100" : "opacity-0"
                  }`}
                />
                Good
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setStatusFilter("fair")}
                className='cursor-pointer'
              >
                <Check
                  className={`w-4 h-4 mr-2 ${
                    statusFilter === "fair" ? "opacity-100" : "opacity-0"
                  }`}
                />
                Fair
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setStatusFilter("poor")}
                className='cursor-pointer'
              >
                <Check
                  className={`w-4 h-4 mr-2 ${
                    statusFilter === "poor" ? "opacity-100" : "opacity-0"
                  }`}
                />
                Poor
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Results List - Scrollable */}
      <div className='flex-1 overflow-y-auto'>
        {isLoading ? (
          <div className='flex flex-col items-center justify-center h-full text-center p-8'>
            <div className='mx-auto w-12 h-12 rounded-full bg-brand-teal/10 flex items-center justify-center mb-3'>
              <FileText className='w-6 h-6 text-brand-teal animate-pulse' />
            </div>
            <h4 className='text-sm text-brand-blue dark:text-white mb-1'>
              Loading scan history...
            </h4>
          </div>
        ) : isError ? (
          <div className='flex flex-col items-center justify-center h-full text-center p-8'>
            <div className='mx-auto w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mb-3'>
              <AlertCircle className='w-6 h-6 text-red-500' />
            </div>
            <h4 className='text-sm text-brand-blue dark:text-white mb-1'>
              Failed to load scan history
            </h4>
            <p className='text-xs text-muted-foreground'>
              Please try again or check your connection.
            </p>
          </div>
        ) : filteredResults.length > 0 ? (
          <div>
            {filteredResults.map((result) => {
              const isSelected = selectedId === result.id;

              return (
                <div
                  key={result.id}
                  onClick={() => handleSelectScan(result)}
                  className={`group p-3 border-b cursor-pointer transition-colors hover:bg-muted/50 ${
                    isSelected
                      ? "bg-brand-teal/10 border-l-4 border-l-brand-teal"
                      : ""
                  }`}
                >
                  <div className='flex items-start gap-3'>
                    {/* File Icon */}
                    <div className='flex-shrink-0 w-8 h-8 rounded bg-brand-teal/10 flex items-center justify-center'>
                      <FileText className='w-4 h-4 text-brand-teal' />
                    </div>

                    {/* Main Content */}
                    <div className='flex-1 min-w-0'>
                      <h4 className='text-sm text-brand-blue dark:text-white truncate mb-1.5'>
                        {result.fileName}
                      </h4>
                      {/* Bottom row: Status + issue counts, delete on hover */}
                      <div className='flex items-center justify-between gap-2'>
                        <div className='flex items-center gap-2 flex-wrap'>
                          <Badge
                            variant={
                              result.scanStatus === "completed"
                                ? "default"
                                : result.scanStatus === "failed"
                                ? "destructive"
                                : result.scanStatus === "running" ||
                                  result.scanStatus === "pending"
                                ? "secondary"
                                : "outline"
                            }
                            className='text-xs capitalize'
                          >
                            {result.scanStatus}
                          </Badge>
                          {result.scanStatus === "completed" && (
                            <>
                              <div className='flex items-center gap-1 text-xs text-muted-foreground'>
                                <AlertCircle className='w-3 h-3 text-red-600 dark:text-red-400' />
                                <span>{result.criticalIssues}</span>
                              </div>
                              <div className='flex items-center gap-1 text-xs text-muted-foreground'>
                                <AlertTriangle className='w-3 h-3 text-yellow-600 dark:text-yellow-400' />
                                <span>{result.warnings}</span>
                              </div>
                              <div className='flex items-center gap-1 text-xs text-muted-foreground'>
                                <CheckCircle className='w-3 h-3 text-green-600 dark:text-green-400' />
                                <span>{result.passed}</span>
                              </div>
                            </>
                          )}
                          {result.scanStatus !== "completed" && (
                            <span className='text-xs text-muted-foreground'>
                              {result.scanStatus === "failed"
                                ? "Scan failed"
                                : result.scanStatus === "pending" ||
                                  result.scanStatus === "running"
                                ? "In progress..."
                                : "Cancelled"}
                            </span>
                          )}
                        </div>
                        {canDelete && (
                          <button
                            type='button'
                            onClick={(e) => {
                              e.stopPropagation();
                              setScanToDelete(result);
                            }}
                            className='flex-shrink-0 p-1.5 rounded text-muted-foreground hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-900/30 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity'
                            title='Delete scan'
                            aria-label='Delete scan'
                          >
                            <Trash2 className='w-4 h-4' />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Empty State */
          <div className='flex flex-col items-center justify-center h-full text-center p-8'>
            <div className='mx-auto w-12 h-12 rounded-full bg-brand-teal/10 flex items-center justify-center mb-3'>
              <FileText className='w-6 h-6 text-brand-teal' />
            </div>
            <h4 className='text-sm text-brand-blue dark:text-white mb-1'>
              No Results Found
            </h4>
            <p className='text-xs text-muted-foreground'>
              Try adjusting your search or filter
            </p>
          </div>
        )}
      </div>

      <DeleteConfirmationModal
        open={!!scanToDelete}
        onCancel={() => setScanToDelete(null)}
        onConfirm={handleDeleteConfirm}
        isDeleting={isDeleting}
        title='Delete Scan'
        itemName={scanToDelete?.fileName}
        description='This action cannot be undone. All scan results and data will be permanently deleted.'
        deleteButtonLabel='Delete Scan'
      />
    </Card>
  );
}
