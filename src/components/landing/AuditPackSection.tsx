import { Card } from "../ui/card";
import { Badge } from "../ui/badge";
import { 
  FileText, 
  Download, 
  Calendar, 
  CheckCircle2, 
  FileCheck, 
  Shield,
  TrendingUp
} from "lucide-react";

export function AuditPackSection() {

  const reportTypes = [
    {
      name: "Weekly Compliance Summary",
      description: "Executive summary of compliance status across all frameworks",
      icon: TrendingUp,
      enabled: true,
    },
    {
      name: "Monthly SOX/ITGC Report",
      description: "Detailed control testing results and evidence for SOX compliance",
      icon: Shield,
      enabled: true,
    },
    {
      name: "Quarterly Audit Pack",
      description: "Comprehensive audit-ready package with all evidence and validations",
      icon: FileCheck,
      enabled: true,
    },
    {
      name: "Ad-hoc Control Reports",
      description: "On-demand reports for specific controls or frameworks",
      icon: FileText,
      enabled: false,
    },
  ];

  const exportFeatures = [
    {
      icon: FileText,
      title: "Instant Export Generation",
      description: "Generate complete audit packages in under 30 seconds with all evidence organized",
    },
    {
      icon: Calendar,
      title: "Scheduled Automation",
      description: "Set up weekly, monthly, or quarterly exports delivered automatically to your team",
    },
    {
      icon: Shield,
      title: "Audit-Ready Formatting",
      description: "Pre-formatted documents that meet auditor requirements with proper evidence trails",
    },
    {
      icon: Download,
      title: "Multiple Export Formats",
      description: "Download as PDF, Excel, CSV, or JSON to fit your workflow and tools",
    },
  ];

  return (
    <div className="py-16 px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-950">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-block px-4 py-1.5 rounded-full bg-brand-teal/10 dark:bg-brand-teal/20 border border-brand-teal/20 mb-4">
            <span className="text-sm text-brand-teal dark:text-brand-teal">Features</span>
          </div>
          <h2 className="text-4xl font-bold text-brand-blue dark:text-white mb-4">
            Audit Pack? Done in 30 Seconds.
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            No more scrambling for evidence. One click generates a complete, audit-ready package with all evidence, validations, and documentation.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Left Column - Main Features */}
          <div className="space-y-6">
            {/* One-Click Generation */}
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 flex items-center justify-center">
                <Download className="h-6 w-6 text-brand-teal" />
              </div>
              <div>
                <h3 className="text-brand-blue dark:text-white mb-2">
                  One-Click Audit Pack Generation
                </h3>
                <p className="text-muted-foreground">
                  Generate complete audit-ready packages in under 30 seconds with all evidence and validations organized.
                </p>
              </div>
            </div>

            {/* Automated Scheduling */}
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 flex items-center justify-center">
                <Calendar className="h-6 w-6 text-brand-teal" />
              </div>
              <div>
                <h3 className="text-brand-blue dark:text-white mb-2">
                  Automated Report Scheduling
                </h3>
                <p className="text-muted-foreground">
                  Schedule weekly, monthly, or quarterly exports that deliver automatically to your compliance team.
                </p>
              </div>
            </div>

            {/* Multiple Formats */}
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 flex items-center justify-center">
                <FileText className="h-6 w-6 text-brand-teal" />
              </div>
              <div>
                <h3 className="text-brand-blue dark:text-white mb-2">
                  Multiple Export Formats
                </h3>
                <p className="text-muted-foreground">
                  Download as PDF for auditors, Excel for analysis, CSV for reporting, or JSON for system integrations.
                </p>
              </div>
            </div>

            {/* Custom Branding */}
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 flex items-center justify-center">
                <FileCheck className="h-6 w-6 text-brand-teal" />
              </div>
              <div>
                <h3 className="text-brand-blue dark:text-white mb-2">
                  Custom Branding & White-Labeling
                </h3>
                <p className="text-muted-foreground">
                  Apply your company logo and branding to all audit packages for professional client-facing reports.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column - Visual Card */}
          <div>
            <Card className="p-8 h-full bg-gradient-to-br from-gray-50 to-white dark:from-gray-900 dark:to-gray-950 border-2 border-gray-200 dark:border-gray-800 flex flex-col">
              <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
                {/* Visual Icons */}
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-blue to-brand-teal flex items-center justify-center transform hover:scale-105 transition-transform">
                    <FileText className="h-8 w-8 text-white" />
                  </div>
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-blue to-brand-teal flex items-center justify-center transform hover:scale-105 transition-transform">
                    <Shield className="h-8 w-8 text-white" />
                  </div>
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-blue to-brand-teal flex items-center justify-center transform hover:scale-105 transition-transform">
                    <CheckCircle2 className="h-8 w-8 text-white" />
                  </div>
                </div>

                {/* Title & Description */}
                <div>
                  <h3 className="text-2xl font-bold text-brand-blue dark:text-white mb-3">
                    Everything Auditors Need
                  </h3>
                  <p className="text-muted-foreground">
                    Every audit pack includes control assessments, evidence artifacts, AI validations, compliance trends, and executive summaries—all formatted for immediate submission.
                  </p>
                </div>

                {/* Feature Tags */}
                <div className="flex flex-wrap gap-2 justify-center pt-4">
                  <Badge variant="secondary" className="text-xs">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    Control Results
                  </Badge>
                  <Badge variant="secondary" className="text-xs">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    Evidence
                  </Badge>
                  <Badge variant="secondary" className="text-xs">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    AI Validations
                  </Badge>
                  <Badge variant="secondary" className="text-xs">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    Trends
                  </Badge>
                  <Badge variant="secondary" className="text-xs">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    Summary
                  </Badge>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
