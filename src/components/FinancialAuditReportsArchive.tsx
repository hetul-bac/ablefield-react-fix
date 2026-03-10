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
  CheckCircle2,
  FileCheck,
  AlertTriangle,
  Sparkles,
  FileBarChart,
  TrendingUp,
  Filter,
  Search,
} from "lucide-react";
import { showSuccessToast } from "../lib/toast-notifications";
import { motion } from "motion/react";

interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  type: "sox-quarterly" | "external-auditor" | "management";
  icon: any;
  estimatedPages: string;
  format: string[];
  generationTime: string;
}

const reportTemplates: ReportTemplate[] = [
  {
    id: "sox-quarterly",
    name: "Quarterly SOX Certification Package",
    description: "Complete ITGC control test results, evidence catalog with AI validation, and management assertion letter draft",
    type: "sox-quarterly",
    icon: FileCheck,
    estimatedPages: "40-60 pages",
    format: ["PDF", "ZIP"],
    generationTime: "~90 seconds",
  },
  {
    id: "external-auditor",
    name: "External Auditor Package",
    description: "Control narratives, testing methodology, exception reports, and remediation status for external audit teams",
    type: "external-auditor",
    icon: FileBarChart,
    estimatedPages: "75-120 pages",
    format: ["PDF", "ZIP"],
    generationTime: "~2 minutes",
  },
  {
    id: "management-dashboard",
    name: "Management Dashboard Report",
    description: "Compliance trend analysis, controls by domain charts, and high-risk findings summary for leadership review",
    type: "management",
    icon: TrendingUp,
    estimatedPages: "8-12 pages",
    format: ["PDF", "PowerPoint"],
    generationTime: "~45 seconds",
  },
];

interface ArchivedReport {
  id: string;
  templateId: string;
  name: string;
  quarter: string;
  generatedDate: string;
  version: string;
  format: string;
  fileSize: string;
  status: "ready" | "generating" | "archived";
  complianceScore: number;
}

const mockArchivedReports: ArchivedReport[] = [
  {
    id: "RPT-SOX-Q4-2024",
    templateId: "sox-quarterly",
    name: "Q4 2024 SOX Certification Package",
    quarter: "Q4 2024",
    generatedDate: "Nov 5, 2024",
    version: "v1.2",
    format: "PDF",
    fileSize: "6.2 MB",
    status: "ready",
    complianceScore: 91,
  },
  {
    id: "RPT-SOX-Q3-2024",
    templateId: "sox-quarterly",
    name: "Q3 2024 SOX Certification Package",
    quarter: "Q3 2024",
    generatedDate: "Oct 1, 2024",
    version: "v1.1",
    format: "PDF",
    fileSize: "5.8 MB",
    status: "archived",
    complianceScore: 88,
  },
  {
    id: "RPT-EXT-Q4-2024",
    templateId: "external-auditor",
    name: "External Auditor Package - Q4 2024",
    quarter: "Q4 2024",
    generatedDate: "Oct 28, 2024",
    version: "v2.0",
    format: "ZIP",
    fileSize: "14.3 MB",
    status: "ready",
    complianceScore: 91,
  },
  {
    id: "RPT-MGT-OCT-2024",
    templateId: "management-dashboard",
    name: "Management Dashboard - October 2024",
    quarter: "Oct 2024",
    generatedDate: "Nov 1, 2024",
    version: "v1.0",
    format: "PDF",
    fileSize: "3.1 MB",
    status: "ready",
    complianceScore: 91,
  },
  {
    id: "RPT-SOX-Q2-2024",
    templateId: "sox-quarterly",
    name: "Q2 2024 SOX Certification Package",
    quarter: "Q2 2024",
    generatedDate: "Jul 1, 2024",
    version: "v1.0",
    format: "PDF",
    fileSize: "5.5 MB",
    status: "archived",
    complianceScore: 85,
  },
];

export function FinancialAuditReportsArchive() {
  const [selectedTemplate, setSelectedTemplate] = useState<ReportTemplate | null>(null);
  const [showGenerateDialog, setShowGenerateDialog] = useState(false);
  const [showEmailDialog, setShowEmailDialog] = useState(false);
  const [selectedReport, setSelectedReport] = useState<ArchivedReport | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [quarter, setQuarter] = useState<string>("q4-2024");
  const [reportFormat, setReportFormat] = useState<string>("pdf");
  const [emailTo, setEmailTo] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterQuarter, setFilterQuarter] = useState<string>("all");

  const handleGenerateReport = (template: ReportTemplate) => {
    setSelectedTemplate(template);
    setShowGenerateDialog(true);
  };

  const handleConfirmGenerate = () => {
    setIsGenerating(true);
    setShowGenerateDialog(false);
    
    setTimeout(() => {
      setIsGenerating(false);
      showSuccessToast(`${selectedTemplate?.name} generated successfully! Downloading...`);
      setSelectedTemplate(null);
    }, 2000);
  };

  const handleDownloadReport = (report: ArchivedReport) => {
    showSuccessToast(`Downloading ${report.name}...`);
  };

  const handleEmailReport = (report: ArchivedReport) => {
    setSelectedReport(report);
    setShowEmailDialog(true);
  };

  const handleConfirmEmail = () => {
    if (!emailTo.trim()) {
      return;
    }
    
    showSuccessToast(`${selectedReport?.name} sent to ${emailTo}`);
    setShowEmailDialog(false);
    setEmailTo("");
    setSelectedReport(null);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ready":
        return (
          <Badge className="bg-green-100 text-green-700 border-0 text-xs">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Current
          </Badge>
        );
      case "archived":
        return (
          <Badge className="bg-gray-100 text-gray-700 border-0 text-xs">
            Archived
          </Badge>
        );
      case "generating":
        return (
          <Badge className="bg-blue-100 text-blue-700 border-0 text-xs">
            <Sparkles className="w-3 h-3 mr-1 animate-pulse" />
            Generating
          </Badge>
        );
      default:
        return null;
    }
  };

  const getComplianceScoreBadge = (score: number) => {
    if (score >= 90) {
      return <Badge className="bg-green-100 text-green-700 border-0 text-xs">{score}%</Badge>;
    } else if (score >= 80) {
      return <Badge className="bg-yellow-100 text-yellow-700 border-0 text-xs">{score}%</Badge>;
    } else {
      return <Badge className="bg-red-100 text-red-700 border-0 text-xs">{score}%</Badge>;
    }
  };

  const filteredReports = mockArchivedReports.filter((report) => {
    const matchesSearch = report.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesQuarter = filterQuarter === "all" || report.quarter.includes(filterQuarter);
    return matchesSearch && matchesQuarter;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <FileText className="w-6 h-6 text-brand-blue" />
          <h2 className="text-xl">SOX Audit Reports Archive</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          Generate and manage SOX compliance reports for quarterly certifications, external auditors, and management review
        </p>
      </div>

      {/* Report Templates */}
      <div>
        <h3 className="text-lg mb-4">Generate New Report</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {reportTemplates.map((template, index) => (
            <motion.div
              key={template.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="p-6 hover:shadow-md transition-shadow">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-lg bg-brand-blue/10 flex items-center justify-center mx-auto mb-4">
                    <template.icon className="w-8 h-8 text-brand-blue" />
                  </div>
                  <h4 className="font-medium mb-2">{template.name}</h4>
                  <p className="text-sm text-muted-foreground mb-4">
                    {template.description}
                  </p>
                  <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground mb-4">
                    <span>{template.estimatedPages}</span>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => handleGenerateReport(template)}
                    className="bg-brand-blue hover:bg-brand-blue/90 text-white w-full"
                    disabled={isGenerating}
                  >
                    {isGenerating ? (
                      <>
                        <Sparkles className="w-4 h-4 mr-2 animate-pulse" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <FileText className="w-4 h-4 mr-2" />
                        Generate
                      </>
                    )}
                  </Button>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search reports..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterQuarter} onValueChange={setFilterQuarter}>
          <SelectTrigger className="w-full md:w-[200px]">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Filter by quarter" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Quarters</SelectItem>
            <SelectItem value="Q4 2024">Q4 2024</SelectItem>
            <SelectItem value="Q3 2024">Q3 2024</SelectItem>
            <SelectItem value="Q2 2024">Q2 2024</SelectItem>
            <SelectItem value="Q1 2024">Q1 2024</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Archived Reports */}
      <div>
        <h3 className="text-lg mb-4">Report Archive</h3>
        <Card className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3 text-sm">Report Name</th>
                  <th className="text-left p-3 text-sm">Quarter</th>
                  <th className="text-left p-3 text-sm">Generated Date</th>
                  <th className="text-left p-3 text-sm">Version</th>
                  <th className="text-left p-3 text-sm">Compliance Score</th>
                  <th className="text-left p-3 text-sm">Status</th>
                  <th className="text-right p-3 text-sm">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredReports.map((report, index) => (
                  <motion.tr
                    key={report.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="border-b hover:bg-gray-50 dark:hover:bg-gray-900/50"
                  >
                    <td className="p-3">
                      <p className="font-medium">{report.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {report.format} • {report.fileSize}
                      </p>
                    </td>
                    <td className="p-3 text-sm">{report.quarter}</td>
                    <td className="p-3 text-sm">{report.generatedDate}</td>
                    <td className="p-3">
                      <Badge variant="outline" className="text-xs">
                        {report.version}
                      </Badge>
                    </td>
                    <td className="p-3">{getComplianceScoreBadge(report.complianceScore)}</td>
                    <td className="p-3">{getStatusBadge(report.status)}</td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDownloadReport(report)}
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleEmailReport(report)}
                        >
                          <Mail className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Generate Report Dialog */}
      <Dialog open={showGenerateDialog} onOpenChange={setShowGenerateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Generate {selectedTemplate?.name}</DialogTitle>
            <DialogDescription>
              Configure report parameters and generate your SOX compliance report
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="quarter">Quarter</Label>
              <Select value={quarter} onValueChange={setQuarter}>
                <SelectTrigger id="quarter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="q4-2024">Q4 2024</SelectItem>
                  <SelectItem value="q3-2024">Q3 2024</SelectItem>
                  <SelectItem value="q2-2024">Q2 2024</SelectItem>
                  <SelectItem value="q1-2024">Q1 2024</SelectItem>
                  <SelectItem value="fy-2024">Full Year 2024</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="format">Report Format</Label>
              <Select value={reportFormat} onValueChange={setReportFormat}>
                <SelectTrigger id="format">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {selectedTemplate?.format.map((format) => (
                    <SelectItem key={format} value={format.toLowerCase()}>
                      {format}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="bg-blue-50 dark:bg-blue-950/20 p-4 rounded-lg">
              <div className="flex items-center gap-2 text-sm text-blue-700 dark:text-blue-300">
                <Sparkles className="w-4 h-4" />
                <p>
                  Estimated generation time: {selectedTemplate?.generationTime}
                </p>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowGenerateDialog(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmGenerate}
              className="bg-brand-blue hover:bg-brand-blue/90 text-white"
            >
              <FileText className="w-4 h-4 mr-2" />
              Generate Report
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Email Report Dialog */}
      <Dialog open={showEmailDialog} onOpenChange={setShowEmailDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Email Report</DialogTitle>
            <DialogDescription>
              Send {selectedReport?.name} to an email address
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="email-to">Recipient Email</Label>
              <Input
                id="email-to"
                type="email"
                placeholder="external.auditor@bigfour.com"
                value={emailTo}
                onChange={(e) => setEmailTo(e.target.value)}
              />
            </div>

            <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
              <p className="text-sm text-muted-foreground">
                Report: {selectedReport?.name}
              </p>
              <p className="text-sm text-muted-foreground">
                Format: {selectedReport?.format} ({selectedReport?.fileSize})
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowEmailDialog(false);
                setEmailTo("");
                setSelectedReport(null);
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmEmail}
              className="bg-brand-blue hover:bg-brand-blue/90 text-white"
              disabled={!emailTo.trim()}
            >
              <Mail className="w-4 h-4 mr-2" />
              Send Email
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}