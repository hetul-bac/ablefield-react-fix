import { useState, useEffect, useMemo, useRef } from "react";
import { Button } from "./ui/button";
import { Upload, FileUp } from "lucide-react";
import { JawsRecordsTable } from "./JawsRecordsTable";
import { showErrorToast, showSuccessToast } from "../lib/toast-notifications";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { Label } from "./ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  deleteJawsInspectReport,
  exportJawsInspectReport,
  importJawsReport,
  linkJawsInspectReport,
  JawsInspectReportResponse,
} from "../lib/api/scans";
import { ManualTestRecord } from "./SavedRecordsTable";
import { DeleteConfirmationModal } from "./ui/DeleteConfirmationModal";

interface JawsImportTabProps {
  reports: JawsInspectReportResponse[];
  onRefreshReports: () => void;
  projectId: string | null;
  onProjectChange: (projectId: string) => void;
  projects: { id: string; name: string }[];
  isLoadingProjects?: boolean;
  manualRecords: ManualTestRecord[];
}

export function JawsImportTab({
  reports,
  onRefreshReports,
  projectId,
  onProjectChange,
  projects,
  isLoadingProjects = false,
  manualRecords,
}: JawsImportTabProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [pageUrl, setPageUrl] = useState("");
  const [selectedManualCheckId, setSelectedManualCheckId] =
    useState<string>("");
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isLinking, setIsLinking] = useState(false);
  const [isLinkDialogOpen, setIsLinkDialogOpen] = useState(false);
  const [linkReportId, setLinkReportId] = useState<string | null>(null);
  const [reportToDelete, setReportToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const availableManualRecords = useMemo(() => {
    if (!projectId) return manualRecords;
    return manualRecords.filter((record) => record.projectId === projectId);
  }, [manualRecords, projectId]);

  useEffect(() => {
    if (!isDialogOpen) {
      setSelectedManualCheckId("");
      setPageUrl("");
      setSelectedFile(null);
      setIsDragging(false);
      setIsUploading(false);
    }
  }, [isDialogOpen]);

  const extractReportId = (payload: any): string | null => {
    return (
      payload?.report_id ||
      payload?.id ||
      payload?.report?.id ||
      payload?.data?.id ||
      null
    );
  };

  const getReportFilename = (
    report: JawsInspectReportResponse | undefined,
    exportFormat: "csv" | "xlsx",
    reportId?: string
  ): string => {
    const ext = exportFormat;
    if (report?.original_filename?.trim()) {
      const base = report.original_filename.replace(/\.[^/.]+$/, "").trim();
      return base ? `${base}.${ext}` : `jaws-report-${report?.id ?? reportId ?? "export"}.${ext}`;
    }
    if (report?.id) {
      return `jaws-report-${report.id}.${ext}`;
    }
    return `jaws-report-${reportId ?? "export"}.${ext}`;
  };

  const handleFileUpload = async (file: File) => {
    if (!projectId) {
      showErrorToast("Please select a project before uploading a report.");
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      if (pageUrl.trim()) {
        formData.append("page_url", pageUrl.trim());
      }

      const importResponse = await importJawsReport(projectId, formData);
      const reportId = extractReportId(importResponse);

      if (!reportId) {
        showErrorToast(
          "Report uploaded, but the server did not return a report ID."
        );
      }

      onRefreshReports();

      showSuccessToast("JAWS report uploaded successfully!", {
        description: "Your report has been uploaded and listed below.",
      });

      setSelectedFile(null);
      setPageUrl("");
      setIsDialogOpen(false);
    } catch (error: any) {
      console.error("Error uploading or linking JAWS report:", error);
      showErrorToast(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to upload or link the JAWS report."
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleOpenLinkDialog = (reportId: string) => {
    setLinkReportId(reportId);
    setSelectedManualCheckId("");
    setIsLinkDialogOpen(true);
  };

  const handleLinkReport = async () => {
    if (!projectId || !linkReportId) {
      showErrorToast("Please select a report to link.");
      return;
    }
    if (!selectedManualCheckId) {
      showErrorToast("Please select a manual record to link.");
      return;
    }

    setIsLinking(true);
    try {
      await linkJawsInspectReport(
        projectId,
        linkReportId,
        selectedManualCheckId
      );
      onRefreshReports();
      showSuccessToast("Report linked to manual record successfully!");
      setIsLinkDialogOpen(false);
    } catch (error: any) {
      showErrorToast(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to link the report."
      );
    } finally {
      setIsLinking(false);
    }
  };

  const handleDeleteReport = async () => {
    if (!reportToDelete) return;
    if (!projectId) {
      showErrorToast("Please select a project before deleting a report.");
      return;
    }
    setIsDeleting(true);
    try {
      await deleteJawsInspectReport(projectId, reportToDelete);
      onRefreshReports();
      showSuccessToast("JAWS report deleted successfully!");
    } catch (error: any) {
      showErrorToast(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to delete the report."
      );
    } finally {
      setIsDeleting(false);
      setReportToDelete(null);
    }
  };

  const handleDeleteClick = (reportId: string) => {
    setReportToDelete(reportId);
  };

  const handleDeleteCancel = () => {
    setReportToDelete(null);
  };

  const handleExportReport = async (
    reportId: string,
    format: "csv" | "xlsx"
  ) => {
    if (!projectId) {
      showErrorToast("Please select a project before exporting a report.");
      return;
    }
    try {
      const blob = await exportJawsInspectReport(projectId, reportId, format);
      const report = reports.find((item) => item.id === reportId);
      const filename = getReportFilename(report, format as "csv" | "xlsx", reportId);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (error: any) {
      showErrorToast(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to export the report."
      );
    }
  };

  return (
    <div className='space-y-6'>
      {/* Action Buttons */}
      <div className='flex items-center justify-between'>
        <div>
          <h3 className='text-2xl text-brand-blue dark:text-white mb-1'>
            JAWS Inspect Reports
          </h3>
          <p className='text-sm text-muted-foreground'>
            Upload and manage your JAWS accessibility test reports
          </p>
        </div>

        <div className='flex flex-col sm:flex-row gap-2 sm:items-center'>
          <Select
            value={projectId || ""}
            onValueChange={onProjectChange}
            disabled={isLoadingProjects}
          >
            <SelectTrigger className='w-full sm:w-[180px] bg-gray-100 border-gray-300'>
              <SelectValue
                placeholder={
                  isLoadingProjects ? "Loading projects..." : "Project"
                }
              />
            </SelectTrigger>
            <SelectContent>
              {projects.map((project) => (
                <SelectItem key={project.id} value={project.id}>
                  {project.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {/* Upload Button */}
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className='bg-action hover:bg-action/90 text-action-foreground'>
                <Upload className='w-4 h-4 md:mr-2' />
                <span className='hidden md:inline'>Upload JAWS Report</span>
              </Button>
            </DialogTrigger>
            <DialogContent className='sm:max-w-[600px]'>
              <DialogHeader>
                <DialogTitle className='text-brand-blue dark:text-white'>
                  Upload JAWS Inspect Report
                </DialogTitle>
                <DialogDescription>
                  Upload your JAWS screen reader test report to track
                  accessibility issues
                </DialogDescription>
              </DialogHeader>

              <div className='space-y-2'>
                <Label htmlFor='jaws-page-url'>Page URL (optional)</Label>
                <input
                  id='jaws-page-url'
                  type='url'
                  value={pageUrl}
                  onChange={(event) => setPageUrl(event.target.value)}
                  placeholder='https://example.com/page'
                  className='w-full rounded-md border border-input bg-background px-3 py-2 text-sm'
                />
              </div>

              {/* Upload Area inside Dialog */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
                  isDragging
                    ? "border-brand-blue bg-blue-50 dark:bg-blue-950/20"
                    : "border-border bg-muted/20"
                }`}
              >
                <div className='max-w-md mx-auto'>
                  <Upload className='w-16 h-16 mx-auto mb-4 text-brand-teal' />
                  <h4 className='text-brand-blue dark:text-white mb-2'>
                    Drag and drop your JAWS report here
                  </h4>
                  <p className='text-sm text-muted-foreground mb-6'>
                    or click the button below to browse your files
                  </p>
                  <p className='text-xs text-muted-foreground mb-6'>
                    Supported formats:{" "}
                    <span className='text-brand-blue dark:text-brand-teal'>
                      CSV, Excel (.xlsx), JSON
                    </span>
                  </p>
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={!projectId || isUploading}
                    className='bg-action hover:bg-action/90 text-action-foreground'
                  >
                    <FileUp className='w-4 h-4 mr-2' />
                    {isUploading ? "Uploading..." : "Select File to Upload"}
                  </Button>
                  {selectedFile && (
                    <p className='mt-3 text-xs text-muted-foreground'>
                      Selected file:{" "}
                      <span className='text-brand-blue'>
                        {selectedFile.name}
                      </span>
                    </p>
                  )}
                </div>
              </div>

              <input
                ref={fileInputRef}
                type='file'
                accept='.csv,.xlsx,.json'
                className='hidden'
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) {
                    setSelectedFile(file);
                  }
                  event.currentTarget.value = "";
                }}
              />

              <div className='flex justify-end'>
                <Button
                  onClick={() => {
                    if (selectedFile) {
                      handleFileUpload(selectedFile);
                    }
                  }}
                  disabled={!projectId || isUploading || !selectedFile}
                  className='bg-action hover:bg-action/90 text-action-foreground'
                >
                  {isUploading ? "Saving..." : "Save"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* JAWS Records Table */}
      <JawsRecordsTable
        reports={reports.map((report) => ({
          id: report.id,
          pageUrl: report.page_url,
          originalFilename: report.original_filename,
          fileFormat: report.file_format,
          manualCheck: report.manual_check,
          uploadedByEmail: report.uploaded_by_email,
          uploadedAt: report.uploaded_at || report.created_at,
        }))}
        onLinkReport={handleOpenLinkDialog}
        onDeleteReport={handleDeleteClick}
        onExportReport={handleExportReport}
      />

      <Dialog open={isLinkDialogOpen} onOpenChange={setIsLinkDialogOpen}>
        <DialogContent className='sm:max-w-[500px]'>
          <DialogHeader>
            <DialogTitle className='text-brand-blue dark:text-white'>
              Link Report to Manual Record
            </DialogTitle>
            <DialogDescription>
              Choose a manual record to link this report.
            </DialogDescription>
          </DialogHeader>

          <div className='space-y-2 min-w-0'>
            <Label htmlFor='manual-record-link-select'>Manual Record</Label>
            <Select
              value={selectedManualCheckId}
              onValueChange={setSelectedManualCheckId}
              disabled={availableManualRecords.length === 0}
            >
              <SelectTrigger
                id='manual-record-link-select'
                className='min-w-0 w-full'
              >
                <SelectValue
                  placeholder={
                    availableManualRecords.length === 0
                      ? "No manual records available"
                      : "Select a manual record"
                  }
                  className='truncate'
                />
              </SelectTrigger>
              <SelectContent>
                {availableManualRecords.map((record) => (
                  <SelectItem
                    key={record.id}
                    value={record.id}
                    className='whitespace-normal'
                  >
                    {record.criterionId} - {record.criterionName} (
                    {format(record.dateTested, "MMM dd, yyyy")})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className='flex justify-end gap-2'>
            <Button
              variant='outline'
              onClick={() => setIsLinkDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleLinkReport}
              disabled={isLinking || !selectedManualCheckId}
              className='bg-action hover:bg-action/90 text-action-foreground'
            >
              {isLinking ? "Linking..." : "Link"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <DeleteConfirmationModal
        open={!!reportToDelete}
        onCancel={handleDeleteCancel}
        onConfirm={handleDeleteReport}
        isDeleting={isDeleting}
        title='Delete JAWS Report'
        itemName='this JAWS report'
        description='This action cannot be undone. The JAWS report will be permanently deleted.'
        deleteButtonLabel='Delete Report'
        cancelButtonLabel='Cancel'
      />
    </div>
  );
}
