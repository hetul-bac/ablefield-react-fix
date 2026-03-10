import { useState } from "react";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Checkbox } from "./ui/checkbox";
import { Alert, AlertDescription } from "./ui/alert";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "./ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  Combine,
  Download,
  FileText,
  FileCheck,
  Users,
  Eye,
  AlertCircle,
} from "lucide-react";

interface UnifiedReportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (config: ReportConfig) => void;
  stats: {
    total: number;
    pass: number;
    fail: number;
    warning: number;
    untested: number;
  };
  manualTestCount: number;
}

export interface ReportConfig {
  includes: {
    automated: boolean;
    manual: boolean;
    jaws: boolean;
  };
  format: string;
  metadata: {
    projectName: string;
    reportTitle: string;
    companyName: string;
    author: string;
    includeExecutiveSummary: boolean;
    includeRemediation: boolean;
    includeScreenshots: boolean;
  };
}

export function UnifiedReportDialog({
  isOpen,
  onClose,
  onGenerate,
  stats,
  manualTestCount,
}: UnifiedReportDialogProps) {
  const [reportIncludes, setReportIncludes] = useState({
    automated: true,
    manual: true,
    jaws: false,
  });

  const [reportFormat, setReportFormat] = useState("pdf");

  const [reportMetadata, setReportMetadata] = useState({
    projectName: "",
    reportTitle: "Accessibility Compliance Report",
    companyName: "",
    author: "",
    includeExecutiveSummary: true,
    includeRemediation: true,
    includeScreenshots: false,
  });

  const handleGenerate = () => {
    onGenerate({
      includes: reportIncludes,
      format: reportFormat,
      metadata: reportMetadata,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-brand-blue flex items-center gap-2">
            <Combine className="w-5 h-5" />
            Generate Unified Accessibility Report
          </DialogTitle>
          <DialogDescription>
            Combine automated, manual, and JAWS reports into one comprehensive
            document
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-4 overflow-y-auto max-h-[60vh]">
          {/* Report Metadata Section */}
          <div className="space-y-3 pb-4 border-b">
            <h4 className="text-sm text-brand-blue dark:text-white">
              Report Information
            </h4>

            <div className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="report-title">Report Title</Label>
                <Input
                  id="report-title"
                  placeholder="Accessibility Compliance Report"
                  value={reportMetadata.reportTitle}
                  onChange={(e) =>
                    setReportMetadata({
                      ...reportMetadata,
                      reportTitle: e.target.value,
                    })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="project-name-report">Project Name</Label>
                  <Input
                    id="project-name-report"
                    placeholder="e.g., MainSite"
                    value={reportMetadata.projectName}
                    onChange={(e) =>
                      setReportMetadata({
                        ...reportMetadata,
                        projectName: e.target.value.replace(/\s/g, ""),
                      })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="author-name">Author</Label>
                  <Input
                    id="author-name"
                    placeholder="Your name"
                    value={reportMetadata.author}
                    onChange={(e) =>
                      setReportMetadata({
                        ...reportMetadata,
                        author: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="company-name">Company/Organization</Label>
                <Input
                  id="company-name"
                  placeholder="e.g., Acme Corporation"
                  value={reportMetadata.companyName}
                  onChange={(e) =>
                    setReportMetadata({
                      ...reportMetadata,
                      companyName: e.target.value,
                    })
                  }
                />
              </div>
            </div>
          </div>

          {/* Include Sections */}
          <div className="space-y-3 pb-4 border-b">
            <h4 className="text-sm text-brand-blue dark:text-white">
              Test Data to Include
            </h4>

            <div className="space-y-2">
              <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-muted/30">
                <Checkbox
                  id="include-automated"
                  checked={reportIncludes.automated}
                  onCheckedChange={(checked) =>
                    setReportIncludes({
                      ...reportIncludes,
                      automated: checked as boolean,
                    })
                  }
                />
                <Label
                  htmlFor="include-automated"
                  className="cursor-pointer flex-1"
                >
                  <div className="flex items-center gap-2">
                    <FileCheck className="w-4 h-4 text-green-600" />
                    <span>Automated Tests</span>
                    <Badge variant="secondary" className="text-xs">
                      86 checks
                    </Badge>
                  </div>
                </Label>
              </div>

              <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-muted/30">
                <Checkbox
                  id="include-manual"
                  checked={reportIncludes.manual}
                  onCheckedChange={(checked) =>
                    setReportIncludes({
                      ...reportIncludes,
                      manual: checked as boolean,
                    })
                  }
                />
                <Label htmlFor="include-manual" className="cursor-pointer flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Users className="w-4 h-4 text-brand-blue" />
                    <span>Manual Tests</span>
                    <Badge variant="secondary" className="text-xs">
                      {manualTestCount} checks
                    </Badge>
                    <Badge
                      variant="secondary"
                      className="text-xs bg-green-100 text-green-700"
                    >
                      {stats.pass} passed
                    </Badge>
                    <Badge
                      variant="secondary"
                      className="text-xs bg-red-100 text-red-700"
                    >
                      {stats.fail} failed
                    </Badge>
                  </div>
                </Label>
              </div>

              <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-muted/30">
                <Checkbox
                  id="include-jaws"
                  checked={reportIncludes.jaws}
                  onCheckedChange={(checked) =>
                    setReportIncludes({
                      ...reportIncludes,
                      jaws: checked as boolean,
                    })
                  }
                />
                <Label htmlFor="include-jaws" className="cursor-pointer flex-1">
                  <div className="flex items-center gap-2">
                    <Eye className="w-4 h-4 text-purple-600" />
                    <span>JAWS Screen Reader Tests</span>
                  </div>
                </Label>
              </div>
            </div>
          </div>

          {/* Report Options */}
          <div className="space-y-3 pb-4 border-b">
            <h4 className="text-sm text-brand-blue dark:text-white">
              Report Options
            </h4>

            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="include-executive-summary"
                  checked={reportMetadata.includeExecutiveSummary}
                  onCheckedChange={(checked) =>
                    setReportMetadata({
                      ...reportMetadata,
                      includeExecutiveSummary: checked as boolean,
                    })
                  }
                />
                <Label
                  htmlFor="include-executive-summary"
                  className="cursor-pointer"
                >
                  Include Executive Summary
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="include-remediation"
                  checked={reportMetadata.includeRemediation}
                  onCheckedChange={(checked) =>
                    setReportMetadata({
                      ...reportMetadata,
                      includeRemediation: checked as boolean,
                    })
                  }
                />
                <Label htmlFor="include-remediation" className="cursor-pointer">
                  Include Remediation Recommendations
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="include-screenshots"
                  checked={reportMetadata.includeScreenshots}
                  onCheckedChange={(checked) =>
                    setReportMetadata({
                      ...reportMetadata,
                      includeScreenshots: checked as boolean,
                    })
                  }
                />
                <Label htmlFor="include-screenshots" className="cursor-pointer">
                  Include Screenshots (if available)
                </Label>
              </div>
            </div>
          </div>

          {/* Format Selection */}
          <div className="space-y-3">
            <h4 className="text-sm text-brand-blue dark:text-white">
              Export Format
            </h4>

            <Select value={reportFormat} onValueChange={setReportFormat}>
              <SelectTrigger id="report-format" aria-label="Select export format">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pdf">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    <span>PDF Document (Recommended)</span>
                  </div>
                </SelectItem>
                <SelectItem value="html">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    <span>HTML Report (Interactive)</span>
                  </div>
                </SelectItem>
                <SelectItem value="csv">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    <span>CSV Spreadsheet (Data Only)</span>
                  </div>
                </SelectItem>
                <SelectItem value="json">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    <span>JSON Data (API Export)</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Report Preview Summary */}
          <Alert className="bg-blue-50 border-brand-blue/20">
            <AlertCircle className="h-4 w-4 text-brand-blue" />
            <AlertDescription className="text-brand-blue text-sm">
              <strong>Report will include:</strong>
              <ul className="list-disc list-inside mt-2 space-y-1">
                {reportIncludes.automated && <li>86 automated test results</li>}
                {reportIncludes.manual && (
                  <li>
                    {manualTestCount} manual test results ({stats.pass} passed,{" "}
                    {stats.fail} failed, {stats.warning} warnings)
                  </li>
                )}
                {reportIncludes.jaws && <li>JAWS screen reader test data</li>}
                {reportMetadata.includeExecutiveSummary && (
                  <li>Executive summary with key findings</li>
                )}
                {reportMetadata.includeRemediation && (
                  <li>Remediation recommendations</li>
                )}
                {reportMetadata.includeScreenshots && (
                  <li>Screenshots and visual examples</li>
                )}
              </ul>
            </AlertDescription>
          </Alert>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handleGenerate}
            className="bg-brand-blue hover:bg-brand-blue/90"
          >
            <Download className="w-4 h-4 mr-2" />
            Generate Report
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
