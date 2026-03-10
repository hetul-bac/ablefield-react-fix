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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./ui/popover";
import { Calendar as CalendarComponent } from "./ui/calendar";
import {
  FileText,
  Download,
  Mail,
  Calendar,
  TrendingUp,
  FileSpreadsheet,
  FileJson,
  Shield,
  Archive,
} from "lucide-react";
import { SparkleIcon } from "./ui/sparkle-icon";
import { showSuccessToast } from "../lib/toast-notifications";
import { motion } from "motion/react";
import { format } from "date-fns";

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
    id: "quarterly-sox-package",
    name: "Quarterly SOX Certification Package",
    description: "Complete ITGC control test results with evidence catalog and management assertion",
    icon: <Shield className="w-5 h-5 text-blue-600" />,
    format: "pdf",
    pages: "40-60 pages",
    useCase: "CFO certification, SOX compliance",
  },
  {
    id: "external-auditor-package",
    name: "External Auditor Package",
    description: "Control narratives, testing methodology, exception reports, and remediation status",
    icon: <FileText className="w-5 h-5 text-purple-600" />,
    format: "pdf",
    pages: "60-80 pages",
    useCase: "Big 4 auditors, annual SOX audit",
  },
  {
    id: "management-dashboard",
    name: "Management Dashboard Report",
    description: "Executive summary with compliance trends, controls by domain, and high-risk findings",
    icon: <TrendingUp className="w-5 h-5 text-green-600" />,
    format: "pdf",
    pages: "5-8 pages",
    useCase: "Executive team, board meetings",
  },
  {
    id: "sod-conflict-report",
    name: "SOD Conflict Analysis",
    description: "Excel spreadsheet of all segregation of duties violations with remediation plans",
    icon: <FileSpreadsheet className="w-5 h-5 text-orange-600" />,
    format: "excel",
    useCase: "IT security teams, access reviews",
  },
  {
    id: "change-management-log",
    name: "Change Management Validation Log",
    description: "Complete log of all production changes with approval status and AI validation results",
    icon: <FileText className="w-5 h-5 text-cyan-600" />,
    format: "excel",
    useCase: "IT operations, change control board",
  },
  {
    id: "ai-validation-export",
    name: "AI Validation Data Export",
    description: "JSON export of all AI validation results for integration with GRC platforms",
    icon: <SparkleIcon className="w-5 h-5 text-pink-600" />,
    format: "json",
    useCase: "Data integration, GRC tools",
  },
];

interface ArchivedReport {
  id: string;
  name: string;
  quarter: string;
  year: number;
  date: string;
  type: string;
  size: string;
  status: "certified" | "draft" | "under-review";
}

const archivedReports: ArchivedReport[] = [
  {
    id: "1",
    name: "Q3 2024 SOX Certification Package",
    quarter: "Q3",
    year: 2024,
    date: "Oct 15, 2024",
    type: "PDF",
    size: "52.3 MB",
    status: "certified",
  },
  {
    id: "2",
    name: "Q2 2024 SOX Certification Package",
    quarter: "Q2",
    year: 2024,
    date: "Jul 15, 2024",
    type: "PDF",
    size: "48.7 MB",
    status: "certified",
  },
  {
    id: "3",
    name: "Q1 2024 SOX Certification Package",
    quarter: "Q1",
    year: 2024,
    date: "Apr 15, 2024",
    type: "PDF",
    size: "45.2 MB",
    status: "certified",
  },
  {
    id: "4",
    name: "Q4 2023 SOX Certification Package",
    quarter: "Q4",
    year: 2023,
    date: "Jan 15, 2024",
    type: "PDF",
    size: "50.1 MB",
    status: "certified",
  },
];

export function FinancialAuditReports() {
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [emailRecipients, setEmailRecipients] = useState<string>("");
  const [showEmailDialog, setShowEmailDialog] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedYear, setSelectedYear] = useState<string>("2024");
  const [controlDetail, setControlDetail] = useState<string>("summary");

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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "certified":
        return (
          <Badge className="bg-green-100 text-green-700 border-0 text-xs">
            Certified
          </Badge>
        );
      case "under-review":
        return (
          <Badge className="bg-yellow-100 text-yellow-700 border-0 text-xs">
            Under Review
          </Badge>
        );
      case "draft":
        return (
          <Badge className="bg-gray-100 text-gray-700 border-0 text-xs">
            Draft
          </Badge>
        );
      default:
        return null;
    }
  };

  const filteredReports = archivedReports.filter(
    (report) => report.year.toString() === selectedYear
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl mb-2">SOX Audit Reports Archive</h2>
        <p className="text-sm text-muted-foreground">
          Generate and manage quarterly SOX compliance reports for auditors and regulatory reviews
        </p>
      </div>

      {/* Report Configuration */}
      <Card className="p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          {/* Title on the left */}
          <h3 className="text-lg">Report Configuration</h3>

          {/* Filters on the right */}
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Date Range Picker */}
            <div className="flex flex-col gap-2">
              <Label className="text-sm">Reporting Period</Label>
              <div className="flex gap-2">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-[140px] justify-start text-left"
                    >
                      <Calendar className="mr-2 h-4 w-4" />
                      {startDate ? format(startDate, "MMM dd, yyyy") : "Start Date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <CalendarComponent
                      mode="single"
                      selected={startDate}
                      onSelect={setStartDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>

                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-[140px] justify-start text-left"
                    >
                      <Calendar className="mr-2 h-4 w-4" />
                      {endDate ? format(endDate, "MMM dd, yyyy") : "End Date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <CalendarComponent
                      mode="single"
                      selected={endDate}
                      onSelect={setEndDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            {/* Control Detail Level */}
            <div className="flex flex-col gap-2">
              <Label htmlFor="control-detail" className="text-sm">
                Control Detail Level
              </Label>
              <Select value={controlDetail} onValueChange={setControlDetail}>
                <SelectTrigger id="control-detail" className="w-[200px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="summary">Summary Only</SelectItem>
                  <SelectItem value="detailed">Detailed with Evidence</SelectItem>
                  <SelectItem value="full">Full Testing Documentation</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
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
                  onClick={() =>
                    showSuccessToast("Report scheduling dialog would open here")
                  }
                >
                  <Calendar className="w-4 h-4 mr-2" />
                  Schedule
                </Button>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Archived Reports */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Archive className="w-6 h-6 text-brand-blue" />
            <div>
              <h3 className="text-lg">Quarterly Report Archive</h3>
              <p className="text-sm text-muted-foreground">
                Historical SOX certification packages with version control
              </p>
            </div>
          </div>
          <Select value={selectedYear} onValueChange={setSelectedYear}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2024">2024</SelectItem>
              <SelectItem value="2023">2023</SelectItem>
              <SelectItem value="2022">2022</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-3">
          {filteredReports.map((report) => (
            <div
              key={report.id}
              className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium">{report.name}</p>
                    {getStatusBadge(report.status)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {report.date} • {report.type} • {report.size}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="ghost">
                  <Download className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="ghost">
                  <Mail className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        {filteredReports.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <Archive className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p>No reports found for {selectedYear}</p>
          </div>
        )}
      </Card>

      {/* Email Dialog */}
      <Dialog open={showEmailDialog} onOpenChange={setShowEmailDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Email Report</DialogTitle>
            <DialogDescription>
              Send this report to auditors, CFO, or audit committee members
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
                Report will be sent as a secure download link valid for 30 days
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