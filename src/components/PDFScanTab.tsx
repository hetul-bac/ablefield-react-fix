import { useState, useRef } from "react";
import { Button } from "./ui/button";
import {
  Upload,
  FileText,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { Card } from "./ui/card";
import {
  showSuccessToast,
  showErrorToast,
  showInfoToast,
} from "../lib/toast-notifications";
import { createPdfScan } from "../lib/api/scans";
import { useQueryClient } from "@tanstack/react-query";
import { useAppSelector, useAppDispatch } from "../store/hooks";
import { setSelectedProjectId } from "../store/slices/projectsSlice";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Label } from "./ui/label";

interface PDFScanTabProps {
  projectId: string | null;
  onScanComplete: (fileName: string, fileSize: number, scanId?: string) => void;
  useAiRemediation?: boolean;
  sendNotificationEmail?: boolean;
  /** When false (view-only), upload and scan are disabled */
  canScan?: boolean;
}

export function PDFScanTab({
  projectId,
  onScanComplete,
  useAiRemediation = false,
  sendNotificationEmail = true,
  canScan = true,
}: PDFScanTabProps) {
  const dispatch = useAppDispatch();
  const { projects = [], isLoading: isLoadingProjects } = useAppSelector(
    (state) => state.projects
  );
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const validateFile = (file: File): boolean => {
    if (file.type !== "application/pdf") {
      showErrorToast("Please upload a PDF file");
      return false;
    }

    const maxSize = 100 * 1024 * 1024; // 100MB
    if (file.size > maxSize) {
      showErrorToast("File size exceeds 100MB limit");
      return false;
    }

    return true;
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (validateFile(file)) {
        setUploadedFile(file);
        showSuccessToast(`File "${file.name}" uploaded successfully`);
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (validateFile(file)) {
        setUploadedFile(file);
        showSuccessToast(`File "${file.name}" uploaded successfully`);
      }
    }
  };

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  const handleRemoveFile = () => {
    setUploadedFile(null);
    setIsScanning(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    showInfoToast("File removed");
  };

  const handleScanPDF = async () => {
    if (!uploadedFile) return;
    if (!projectId) {
      showErrorToast("Select a project to run a PDF scan");
      return;
    }

    setIsScanning(true);
    showInfoToast(`Uploading and starting scan for ${uploadedFile.name}...`);

    try {
      const scan = await createPdfScan(projectId, {
        pdf_file: uploadedFile,
        use_ai_remediation: useAiRemediation,
        send_notification_email: sendNotificationEmail,
      });
      showSuccessToast("PDF scan started successfully");
      // Refresh PDF scans list for this project after successful creation
      queryClient.invalidateQueries({ queryKey: ["pdfScans", projectId] });
      onScanComplete(uploadedFile.name, uploadedFile.size, scan.id);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to start PDF scan";
      showErrorToast(message);
    } finally {
      setIsScanning(false);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  return (
    <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
      {/* Left Column - Upload Form */}
      <div className='bg-card rounded-lg border border-border p-6 lg:p-8 input-card-shadow'>
        <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6'>
          <h3 className='text-2xl text-brand-blue dark:text-white'>
            Upload PDF Document
          </h3>
          <div className='flex items-center gap-2'>
            <Label
              htmlFor='scan-pdf-project'
              className='text-sm font-medium text-muted-foreground shrink-0'
            >
              Project
            </Label>
            <Select
              value={projectId ?? ""}
              onValueChange={(v) => dispatch(setSelectedProjectId(v))}
              disabled={isLoadingProjects}
            >
              <SelectTrigger id='scan-pdf-project' className='h-9 w-[200px]'>
                <SelectValue placeholder='Select project' />
              </SelectTrigger>
              <SelectContent>
                {projects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* File Upload Area - disabled when view-only (canScan false) */}
        <div
          className={`
            relative border-2 border-dashed rounded-lg p-8 lg:p-12 text-center transition-all
            ${
              dragActive && canScan
                ? "border-brand-blue bg-brand-blue/5"
                : "border-brand-teal/40 hover:border-brand-teal/60"
            }
            ${uploadedFile ? "bg-muted/20" : "bg-white dark:bg-card"}
            ${!canScan ? "pointer-events-none opacity-70" : ""}
          `}
          onDragEnter={canScan ? handleDrag : undefined}
          onDragLeave={canScan ? handleDrag : undefined}
          onDragOver={canScan ? handleDrag : undefined}
          onDrop={canScan ? handleDrop : undefined}
        >
          {!uploadedFile ? (
            <>
              {/* Cloud Upload Icon */}
              <div className='mb-6'>
                <div className='mx-auto w-16 h-16 bg-brand-teal/10 rounded-full flex items-center justify-center'>
                  <Upload className='w-8 h-8 text-brand-teal' />
                </div>
              </div>

              {/* Upload Text */}
              <div className='mb-6'>
                <p className='text-brand-blue dark:text-white mb-2'>
                  Drag and drop file here
                </p>
                {!canScan && (
                  <p className='text-sm text-amber-600 dark:text-amber-400 mt-2'>
                    View only – upload and scan are disabled
                  </p>
                )}
              </div>

              {/* Browse Files Button */}
              <div className='flex justify-center'>
                <Button
                  variant='outline'
                  onClick={handleBrowseClick}
                  disabled={!canScan}
                  className='w-[200px] text-brand-teal hover:text-brand-blue hover:border-brand-blue dark:text-brand-teal dark:hover:text-white dark:hover:bg-card/50 disabled:opacity-60'
                  title={!canScan ? "View only – you cannot upload or scan" : undefined}
                >
                  Browse files
                </Button>
              </div>

              {/* Hidden File Input */}
              <input
                ref={fileInputRef}
                type='file'
                accept='.pdf,application/pdf'
                onChange={handleFileChange}
                className='hidden'
                aria-label='Upload PDF file'
                disabled={!canScan}
              />
            </>
          ) : (
            /* Uploaded File Display */
            <div className='space-y-6'>
              <div className='flex items-start gap-4'>
                <div className='flex-shrink-0 w-12 h-12 bg-red-500/10 rounded-lg flex items-center justify-center'>
                  <FileText className='w-6 h-6 text-red-500' />
                </div>
                <div className='flex-1 text-left min-w-0'>
                  <p className='text-brand-blue dark:text-white truncate mb-1'>
                    {uploadedFile.name}
                  </p>
                  <p className='text-sm text-muted-foreground'>
                    {formatFileSize(uploadedFile.size)}
                  </p>
                </div>
                <Button
                  variant='ghost'
                  size='sm'
                  onClick={handleRemoveFile}
                  disabled={isScanning}
                  className='text-muted-foreground hover:text-destructive flex-shrink-0'
                >
                  Remove
                </Button>
              </div>

              {/* Scan Button - disabled when view-only */}
              <div className='pt-4 border-t dark:border-border'>
                <Button
                  onClick={handleScanPDF}
                  disabled={!canScan || isScanning}
                  className='w-full bg-action hover:bg-action/90 text-action-foreground disabled:opacity-60'
                  size='lg'
                  title={!canScan ? "View only – you cannot run scans" : undefined}
                >
                  {isScanning ? (
                    <>
                      <Loader2 className='w-5 h-5 mr-2 animate-spin' />
                      Uploading & starting scan...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className='w-5 h-5 mr-2' />
                      Scan PDF for Accessibility
                    </>
                  )}
                </Button>
              </div>

              {isScanning && (
                <p className='text-xs text-center text-muted-foreground pt-2'>
                  Uploading and starting scan. Results will appear in Scan
                  Results.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Info Notice */}
        <div className='mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-brand-teal/20 dark:border-brand-teal/30'>
          <div className='flex gap-3'>
            <AlertCircle className='w-5 h-5 text-brand-teal dark:text-brand-teal flex-shrink-0 mt-0.5' />
            <div>
              <p className='text-sm text-brand-blue dark:text-blue-200'>
                <strong>Note:</strong> Your uploaded files are processed
                securely and are not stored on our servers. All analysis happens
                in real-time and results are only visible to you.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column - Scoring & Standards Preview */}
      <div className='space-y-6'>
        {/* Combined Info Card */}
        <Card className='p-5 bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-800'>
          <h4 className='text-gray-900 dark:text-white mb-4 flex items-center gap-2'>
            <CheckCircle2 className='w-5 h-5 text-brand-teal' />
            How We Evaluate Your PDF
          </h4>

          {/* Scoring Scale - Compact */}
          <div className='mb-4 pb-4 border-b border-gray-200 dark:border-gray-800'>
            <p className='text-sm text-gray-600 dark:text-gray-400 mb-3'>
              Accessibility Score Ranges
            </p>
            <div className='grid grid-cols-2 gap-2'>
              <div className='flex items-center gap-2'>
                <div className='w-12 h-6 rounded bg-green-600 flex items-center justify-center flex-shrink-0'>
                  <span className='text-white text-xs'>90+</span>
                </div>
                <span className='text-sm text-gray-700 dark:text-gray-300'>
                  Excellent
                </span>
              </div>
              <div className='flex items-center gap-2'>
                <div className='w-12 h-6 rounded bg-blue-600 flex items-center justify-center flex-shrink-0'>
                  <span className='text-white text-xs'>70-89</span>
                </div>
                <span className='text-sm text-gray-700 dark:text-gray-300'>
                  Good
                </span>
              </div>
              <div className='flex items-center gap-2'>
                <div className='w-12 h-6 rounded bg-yellow-600 flex items-center justify-center flex-shrink-0'>
                  <span className='text-white text-xs'>50-69</span>
                </div>
                <span className='text-sm text-gray-700 dark:text-gray-300'>
                  Fair
                </span>
              </div>
              <div className='flex items-center gap-2'>
                <div className='w-12 h-6 rounded bg-red-600 flex items-center justify-center flex-shrink-0'>
                  <span className='text-white text-xs'>0-49</span>
                </div>
                <span className='text-sm text-gray-700 dark:text-gray-300'>
                  Poor
                </span>
              </div>
            </div>
          </div>

          {/* What We Check */}
          <div>
            <p className='text-sm text-gray-600 dark:text-gray-400 mb-3'>
              What We Check
            </p>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-2'>
              <div className='flex items-center gap-2'>
                <CheckCircle2 className='w-4 h-4 text-brand-teal flex-shrink-0' />
                <span className='text-sm text-gray-700 dark:text-gray-300'>
                  Document structure
                </span>
              </div>
              <div className='flex items-center gap-2'>
                <CheckCircle2 className='w-4 h-4 text-brand-teal flex-shrink-0' />
                <span className='text-sm text-gray-700 dark:text-gray-300'>
                  Semantic tags
                </span>
              </div>
              <div className='flex items-center gap-2'>
                <CheckCircle2 className='w-4 h-4 text-brand-teal flex-shrink-0' />
                <span className='text-sm text-gray-700 dark:text-gray-300'>
                  Alternative text
                </span>
              </div>
              <div className='flex items-center gap-2'>
                <CheckCircle2 className='w-4 h-4 text-brand-teal flex-shrink-0' />
                <span className='text-sm text-gray-700 dark:text-gray-300'>
                  Language & metadata
                </span>
              </div>
              <div className='flex items-center gap-2'>
                <CheckCircle2 className='w-4 h-4 text-brand-teal flex-shrink-0' />
                <span className='text-sm text-gray-700 dark:text-gray-300'>
                  Reading order
                </span>
              </div>
              <div className='flex items-center gap-2'>
                <CheckCircle2 className='w-4 h-4 text-brand-teal flex-shrink-0' />
                <span className='text-sm text-gray-700 dark:text-gray-300'>
                  Color contrast
                </span>
              </div>
            </div>
          </div>

          {/* Note */}
          <div className='mt-4 pt-4 border-t border-gray-200 dark:border-gray-800'>
            <p className='text-sm text-gray-600 dark:text-gray-400'>
              Score based on WCAG 2.1 Level AA compliance, PDF/UA standards, and
              accessibility best practices.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
