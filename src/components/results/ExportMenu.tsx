import React, { useState } from "react";
import { Download, FileText, Share2, CheckCircle } from "lucide-react";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { toast } from "sonner";
import type { ScanResult } from "./ResultsPage";
import { exportToCSV, generatePDFReport } from "../../utils/exportUtils";
import { copyToClipboard } from "../utils/clipboard";

interface ExportMenuProps {
  scanResult: ScanResult;
  className?: string;
}

export function ExportMenu({ scanResult, className }: ExportMenuProps) {
  const [isExporting, setIsExporting] = useState(false);

  const handleExportCSV = async () => {
    try {
      setIsExporting(true);
      await exportToCSV(scanResult);
      toast.success("CSV exported successfully", {
        description: "Your scan results have been downloaded",
      });
    } catch (error) {
      toast.error("Export failed", {
        description: "There was an error exporting your results",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportPDF = async () => {
    try {
      setIsExporting(true);
      await generatePDFReport(scanResult);
      toast.success("PDF report generated successfully", {
        description: "Your report has been downloaded",
      });
    } catch (error) {
      toast.error("Export failed", {
        description: "There was an error generating your report",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyShareLink = async () => {
    const shareUrl = `${window.location.origin}/results/${scanResult.scanId}`;

    const success = await copyToClipboard(shareUrl);
    if (success) {
      toast.success("Link copied to clipboard", {
        description: "Share this link with your team",
        icon: <Share2 className='h-4 w-4' />,
      });
    } else {
      toast.error("Failed to copy link", {
        description: "Please try again",
      });
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='default'
          className={className}
          disabled={isExporting}
          aria-label='Export Results'
        >
          <Download className='h-4 w-4 mr-2' />
          {isExporting ? "Exporting..." : "Export Results"}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-56'>
        <DropdownMenuLabel>Export Options</DropdownMenuLabel>
        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={handleExportCSV} disabled={isExporting}>
          <FileText className='h-4 w-4 mr-2 text-green-600' />
          <div className='flex-1'>
            <p className='text-sm'>Export as CSV</p>
            <p className='text-xs text-gray-500'>Issues table data</p>
          </div>
        </DropdownMenuItem>

        <DropdownMenuItem onClick={handleExportPDF} disabled={isExporting}>
          <FileText className='h-4 w-4 mr-2 text-red-600' />
          <div className='flex-1'>
            <p className='text-sm'>Generate PDF Report</p>
            <p className='text-xs text-gray-500'>Full branded report</p>
          </div>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={handleCopyShareLink}>
          <Share2 className='h-4 w-4 mr-2 text-brand-blue' />
          <div className='flex-1'>
            <p className='text-sm'>Copy Shareable Link</p>
            <p className='text-xs text-gray-500'>Share with team</p>
          </div>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
