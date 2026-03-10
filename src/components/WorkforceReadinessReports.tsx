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
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip";
import {
  FileText,
  Download,
  Mail,
  Calendar,
  TrendingUp,
  FileSpreadsheet,
  AlertTriangle,
  Sparkles,
  Shield,
  DollarSign,
  Info,
} from "lucide-react";
import { showSuccessToast } from "../lib/toast-notifications";
import { motion } from "motion/react";

interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  format: "pdf" | "excel";
  pages?: string;
  useCase: string;
  reportType: "dcaa-required" | "internal" | "optional";
  auditPurpose: string;
  complianceMapping: string[];
}

const reportTemplates: ReportTemplate[] = [
  {
    id: "dcaa-adequacy-report",
    name: "DCAA Adequacy Report",
    description: "Complete system adequacy documentation with control test results and evidence catalog",
    icon: <Shield className="w-5 h-5 text-blue-600" />,
    format: "pdf",
    pages: "30-50 pages",
    useCase: "DCAA auditor submission, adequacy reviews",
    reportType: "dcaa-required",
    auditPurpose: "Required for DCAA adequacy audits to demonstrate accounting system compliance with FAR 31.2 and CAS requirements. Essential for maintaining approved status.",
    complianceMapping: ["FAR 31.201-2", "DFARS 252.242-7006", "CAS 401-418"],
  },
  {
    id: "pre-award-survey-package",
    name: "Pre-Award Survey Package",
    description: "New contract readiness package with accounting system description and timekeeping controls",
    icon: <FileText className="w-5 h-5 text-green-600" />,
    format: "pdf",
    pages: "25-40 pages",
    useCase: "New government contract proposals",
    reportType: "dcaa-required",
    auditPurpose: "Mandatory submission for new government contract awards. Demonstrates contractor readiness and accounting system adequacy before contract execution.",
    complianceMapping: ["FAR 16.301-3", "DFARS 252.242-7006", "SF 1408"],
  },
  {
    id: "executive-readiness-dashboard",
    name: "Executive Readiness Dashboard",
    description: "CFO/CEO summary with compliance trends, high-risk findings, and estimated audit risk ($)",
    icon: <TrendingUp className="w-5 h-5 text-purple-600" />,
    format: "pdf",
    pages: "5-8 pages",
    useCase: "Executive briefings, board meetings",
    reportType: "internal",
    auditPurpose: "Internal management tool for tracking DCAA audit readiness and identifying high-risk areas. Helps executives make informed compliance decisions.",
    complianceMapping: ["Internal KPIs", "Risk Assessment", "Audit Preparedness"],
  },
  {
    id: "labor-charging-analysis",
    name: "Labor Charging Accuracy Report",
    description: "Detailed analysis of timekeeping accuracy, late entries, and labor distribution validation",
    icon: <FileSpreadsheet className="w-5 h-5 text-cyan-600" />,
    format: "excel",
    useCase: "HR teams, project managers",
    reportType: "optional",
    auditPurpose: "Proactive monitoring of timekeeping practices to prevent audit findings. Recommended for ongoing compliance validation but not required for submission.",
    complianceMapping: ["FAR 31.201-4", "Timekeeping Best Practices"],
  },
  {
    id: "unallowable-costs-report",
    name: "Unallowable Costs Analysis",
    description: "Complete list of unallowable costs with FAR citations and recommended journal entries",
    icon: <DollarSign className="w-5 h-5 text-orange-600" />,
    format: "excel",
    useCase: "Accounting teams, contract pricing",
    reportType: "internal",
    auditPurpose: "Internal control report for identifying and segregating unallowable costs before DCAA audits. Critical for avoiding disallowances and penalties.",
    complianceMapping: ["FAR 31.205", "Cost Principle Compliance"],
  },
  {
    id: "indirect-rate-calculation",
    name: "Indirect Rate Calculation Workbook",
    description: "Detailed indirect cost pool calculations with AI-verified cost segregation",
    icon: <FileSpreadsheet className="w-5 h-5 text-green-600" />,
    format: "excel",
    useCase: "Rate proposal preparation, DCAA submissions",
    reportType: "dcaa-required",
    auditPurpose: "Required for annual indirect rate submissions (ICE Model). Must demonstrate proper cost allocation and pool segregation per CAS standards.",
    complianceMapping: ["FAR 42.704", "CAS 410", "DCAA ICE Model"],
  },
];

interface RiskMetric {
  label: string;
  value: string;
  severity: "high" | "medium" | "low";
  description: string;
}

const riskMetrics: RiskMetric[] = [
  {
    label: "Potential Disallowances",
    value: "$47,324",
    severity: "high",
    description: "Unallowable costs detected in indirect pools",
  },
  {
    label: "Late Time Entries",
    value: "23 entries",
    severity: "medium",
    description: "Timesheets submitted >3 days after work period",
  },
  {
    label: "Missing Documentation",
    value: "5 policies",
    severity: "medium",
    description: "Required procedures not documented",
  },
  {
    label: "DCAA Readiness Score",
    value: "83%",
    severity: "low",
    description: "Overall system adequacy assessment",
  },
];

export function WorkforceReadinessReports() {
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");
  const [dateRange, setDateRange] = useState<string>("current-year");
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

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high":
        return "text-red-600 bg-red-50 dark:bg-red-950/20";
      case "medium":
        return "text-yellow-600 bg-yellow-50 dark:bg-yellow-950/20";
      case "low":
        return "text-green-600 bg-green-50 dark:bg-green-950/20";
      default:
        return "text-gray-600 bg-gray-50 dark:bg-gray-950/20";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl mb-2">DCAA Readiness Reports</h2>
        <p className="text-sm text-muted-foreground">
          Generate comprehensive compliance reports for DCAA audits and government contract proposals
        </p>
      </div>

      {/* Risk Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {riskMetrics.map((metric, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-muted-foreground">{metric.label}</p>
                <Badge
                  className={`text-xs ${
                    metric.severity === "high"
                      ? "bg-red-100 text-red-700 border-0"
                      : metric.severity === "medium"
                      ? "bg-yellow-100 text-yellow-700 border-0"
                      : "bg-green-100 text-green-700 border-0"
                  }`}
                >
                  {metric.severity.toUpperCase()}
                </Badge>
              </div>
              <p className="text-2xl mb-1">{metric.value}</p>
              <p className="text-xs text-muted-foreground">{metric.description}</p>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Report Configuration */}
      <Card className="p-6">
        <h3 className="text-lg mb-4">Report Configuration</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <Label htmlFor="date-range" className="mb-2 block">
              Reporting Period
            </Label>
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger id="date-range">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="current-year">Current Fiscal Year 2024</SelectItem>
                <SelectItem value="last-quarter">Last Quarter</SelectItem>
                <SelectItem value="last-6-months">Last 6 Months</SelectItem>
                <SelectItem value="full-year-2023">Full Year 2023</SelectItem>
                <SelectItem value="custom">Custom Range</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="include-data" className="mb-2 block">
              Detail Level
            </Label>
            <Select defaultValue="standard">
              <SelectTrigger id="include-data">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="executive">Executive Summary</SelectItem>
                <SelectItem value="standard">Standard Detail</SelectItem>
                <SelectItem value="comprehensive">Comprehensive (Full Evidence)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
          <Sparkles className="w-5 h-5 text-blue-600 flex-shrink-0" />
          <p className="text-sm text-blue-900 dark:text-blue-100">
            All reports include AI validation reasoning aligned with FAR 31.2 and DFARS requirements
          </p>
        </div>
      </Card>

      {/* Report Templates Grid */}
      <TooltipProvider>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {reportTemplates.map((template, index) => (
            <motion.div
              key={template.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="p-6 hover:shadow-md transition-shadow border border-gray-200 dark:border-gray-800 bg-white dark:bg-card">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-50 to-green-50 dark:from-blue-950/30 dark:to-green-950/30 flex items-center justify-center flex-shrink-0">
                    {template.icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start gap-2 mb-2 flex-wrap">
                      <h3 className="font-medium">{template.name}</h3>
                      <Tooltip>
                        <TooltipTrigger>
                          <Info className="w-4 h-4 text-muted-foreground hover:text-brand-blue" />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs">
                          <p className="font-medium mb-2">Audit Purpose:</p>
                          <p className="text-sm mb-3">{template.auditPurpose}</p>
                          <p className="font-medium mb-1">Compliance Mapping:</p>
                          <div className="flex flex-wrap gap-1">
                            {template.complianceMapping.map((mapping, i) => (
                              <Badge key={i} variant="outline" className="text-xs">
                                {mapping}
                              </Badge>
                            ))}
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                    
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      {template.pages && (
                        <Badge variant="outline" className="text-xs">
                          {template.pages}
                        </Badge>
                      )}
                      {template.reportType === "dcaa-required" && (
                        <Badge className="bg-blue-600 text-white border-0 text-xs">
                          DCAA Required
                        </Badge>
                      )}
                      {template.reportType === "internal" && (
                        <Badge className="bg-purple-600 text-white border-0 text-xs">
                          Internal
                        </Badge>
                      )}
                      {template.reportType === "optional" && (
                        <Badge className="bg-gray-600 text-white border-0 text-xs">
                          Optional
                        </Badge>
                      )}
                    </div>

                    <p className="text-sm text-muted-foreground mb-2">
                      {template.description}
                    </p>
                    <p className="text-xs text-muted-foreground mb-3">
                      <span className="font-medium">Use case:</span> {template.useCase}
                    </p>

                    {/* Compliance Mapping Pills */}
                    <div className="flex flex-wrap gap-1 mb-3">
                      {template.complianceMapping.slice(0, 2).map((mapping, i) => (
                        <Badge key={i} variant="outline" className="text-xs bg-blue-50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800">
                          {mapping}
                        </Badge>
                      ))}
                      {template.complianceMapping.length > 2 && (
                        <Tooltip>
                          <TooltipTrigger>
                            <Badge variant="outline" className="text-xs">
                              +{template.complianceMapping.length - 2} more
                            </Badge>
                          </TooltipTrigger>
                          <TooltipContent>
                            <div className="flex flex-wrap gap-1">
                              {template.complianceMapping.slice(2).map((mapping, i) => (
                                <Badge key={i} variant="outline" className="text-xs">
                                  {mapping}
                                </Badge>
                              ))}
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      )}
                    </div>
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
      </TooltipProvider>

      {/* Recent Reports */}
      <Card className="p-6">
        <h3 className="text-lg mb-4">Recent Reports</h3>
        <div className="space-y-3">
          {[
            {
              name: "DCAA Pre-Award Survey Package - Contract FA8750-25-001",
              date: "Nov 2, 2024",
              type: "PDF",
              size: "32.1 MB",
              status: "submitted",
            },
            {
              name: "FY 2024 Adequacy Report",
              date: "Oct 15, 2024",
              type: "PDF",
              size: "45.7 MB",
              status: "approved",
            },
            {
              name: "Q3 Unallowable Costs Analysis",
              date: "Oct 8, 2024",
              type: "XLSX",
              size: "1.2 MB",
              status: "draft",
            },
          ].map((report, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium">{report.name}</p>
                    <Badge
                      className={`text-xs ${
                        report.status === "approved"
                          ? "bg-green-100 text-green-700 border-0"
                          : report.status === "submitted"
                          ? "bg-blue-100 text-blue-700 border-0"
                          : "bg-gray-100 text-gray-700 border-0"
                      }`}
                    >
                      {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                    </Badge>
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
              </div>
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
              Send this report to DCAA auditor, CFO, or contracting officers
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="email-recipients">
                Email Recipients (comma-separated)
              </Label>
              <Input
                id="email-recipients"
                placeholder="dcaa.auditor@dcaa.mil, cfo@example.com"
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