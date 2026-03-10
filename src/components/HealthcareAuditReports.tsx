import { useState } from "react";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import {
  FileText,
  Download,
  Mail,
  Calendar,
  CheckCircle2,
  FileSpreadsheet,
  FileJson,
  Sparkles,
  Shield,
} from "lucide-react";
import { showSuccessToast } from "../lib/toast-notifications";
import { motion } from "motion/react";

interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  format: "pdf" | "excel" | "json";
  pages?: string;
  useCase: string;
}

const reportTemplates: ReportTemplate[] = [
  {
    id: "executive-summary",
    name: "Executive Summary Report",
    description: "2-page PDF for C-suite with overall compliance score and high-priority risks",
    icon: <Shield className="w-5 h-5 text-purple-600" />,
    format: "pdf",
    pages: "2 pages",
    useCase: "Board meetings, executive briefings",
  },
  {
    id: "full-audit-package",
    name: "Full HIPAA Audit Package",
    description: "Complete 50-100 page PDF with all control validations and evidence catalog",
    icon: <FileText className="w-5 h-5 text-blue-600" />,
    format: "pdf",
    pages: "50-100 pages",
    useCase: "External auditors, OCR compliance reviews",
  },
  {
    id: "gap-analysis",
    name: "Gap Analysis Spreadsheet",
    description: "Excel spreadsheet with failed controls, evidence gaps, and remediation actions",
    icon: <FileSpreadsheet className="w-5 h-5 text-green-600" />,
    format: "excel",
    useCase: "Compliance teams, remediation planning",
  },
  {
    id: "baa-status-report",
    name: "BAA Status Report",
    description: "PDF report of all vendor BAAs with expiration dates and missing agreements",
    icon: <FileText className="w-5 h-5 text-orange-600" />,
    format: "pdf",
    pages: "5-10 pages",
    useCase: "Vendor management, compliance tracking",
  },
  {
    id: "ai-validation-summary",
    name: "AI Validation Summary",
    description: "JSON export of all AI validation results with reasoning and confidence scores",
    icon: <Sparkles className="w-5 h-5 text-cyan-600" />,
    format: "json",
    useCase: "Technical teams, data integration",
  },
];

export function HealthcareAuditReports() {
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");
  const [dateRange, setDateRange] = useState<string>("last-30-days");
  const [emailRecipients, setEmailRecipients] = useState<string>("");
  const [showEmailDialog, setShowEmailDialog] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerateReport = (templateId: string) => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      const template = reportTemplates.find((t) => t.id === templateId);
      showSuccessToast(
        `Generating ${template?.name}... Download will start shortly.`
      );
    }, 2000);
  };

  const handleEmailReport = () => {
    if (!emailRecipients.trim()) return;
    
    const template = reportTemplates.find((t) => t.id === selectedTemplate);
    showSuccessToast(
      `Sending ${template?.name} to ${emailRecipients.split(",").length} recipient(s)...`
    );
    setShowEmailDialog(false);
    setEmailRecipients("");
  };

  const handleScheduleReport = (templateId: string) => {
    showSuccessToast(
      "Report scheduling dialog would open here. Configure frequency and recipients."
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl mb-2">HIPAA Audit Reports</h2>
        <p className="text-sm text-muted-foreground">
          Generate comprehensive compliance reports for auditors, executives, and regulatory
          reviews
        </p>
      </div>

      {/* Report Configuration */}
      <Card className="p-6">
        <h3 className="text-lg mb-4">Report Configuration</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <Label htmlFor="date-range" className="mb-2 block">
              Date Range
            </Label>
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger id="date-range">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="last-7-days">Last 7 Days</SelectItem>
                <SelectItem value="last-30-days">Last 30 Days</SelectItem>
                <SelectItem value="last-90-days">Last 90 Days (Quarter)</SelectItem>
                <SelectItem value="last-year">Last Year</SelectItem>
                <SelectItem value="all-time">All Time</SelectItem>
                <SelectItem value="custom">Custom Range</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="include-evidence" className="mb-2 block">
              Include Evidence Attachments
            </Label>
            <Select defaultValue="summary">
              <SelectTrigger id="include-evidence">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="summary">Summary Only</SelectItem>
                <SelectItem value="links">Evidence Links</SelectItem>
                <SelectItem value="full">Full Attachments</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
          <Sparkles className="w-5 h-5 text-blue-600 flex-shrink-0" />
          <p className="text-sm text-blue-900 dark:text-blue-100">
            All reports include AI validation reasoning and confidence scores for each control
          </p>
        </div>
      </Card>

      {/* Report Templates Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {reportTemplates.map((template, index) => (
          <motion.div
            key={template.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Card className="p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/30 dark:to-purple-950/30 flex items-center justify-center flex-shrink-0">
                  {template.icon}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-medium">{template.name}</h3>
                    {template.pages && (
                      <Badge variant="outline" className="text-xs">
                        {template.pages}
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">
                    {template.description}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    <span className="font-medium">Use case:</span> {template.useCase}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <Button
                  size="sm"
                  onClick={() => handleGenerateReport(template.id)}
                  disabled={isGenerating}
                  className="bg-brand-blue hover:bg-brand-blue/90 text-white"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download {template.format.toUpperCase()}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSelectedTemplate(template.id);
                    setShowEmailDialog(true);
                  }}
                >
                  <Mail className="w-4 h-4 mr-2" />
                  Email
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleScheduleReport(template.id)}
                >
                  <Calendar className="w-4 h-4 mr-2" />
                  Schedule
                </Button>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Recent Reports */}
      <Card className="p-6">
        <h3 className="text-lg mb-4">Recent Reports</h3>
        <div className="space-y-3">
          {[
            {
              name: "HIPAA Q4 2024 Audit Package",
              date: "Nov 1, 2024",
              type: "PDF",
              size: "24.5 MB",
            },
            {
              name: "Executive Summary - October",
              date: "Oct 15, 2024",
              type: "PDF",
              size: "1.2 MB",
            },
            {
              name: "Gap Analysis Spreadsheet",
              date: "Oct 8, 2024",
              type: "XLSX",
              size: "450 KB",
            },
          ].map((report, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium">{report.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {report.date} • {report.type} • {report.size}
                  </p>
                </div>
              </div>
              <Button size="sm" variant="ghost">
                <Download className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      </Card>

      {/* Email Dialog */}
      <Dialog open={showEmailDialog} onOpenChange={setShowEmailDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Email Report</DialogTitle>
            <DialogDescription>
              Send this report to auditors, executives, or compliance team members
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="email-recipients">
                Email Recipients (comma-separated)
              </Label>
              <Input
                id="email-recipients"
                placeholder="auditor@example.com, cfo@example.com"
                value={emailRecipients}
                onChange={(e) => setEmailRecipients(e.target.value)}
                className="mt-2"
              />
            </div>

            <div className="p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <p className="text-sm text-blue-900 dark:text-blue-100">
                Report will be sent as a secure download link valid for 7 days
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowEmailDialog(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleEmailReport}
              disabled={!emailRecipients.trim()}
              className="bg-brand-blue hover:bg-brand-blue/90 text-white"
            >
              <Mail className="w-4 h-4 mr-2" />
              Send Report
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}