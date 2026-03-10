import { Card } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Progress } from "../ui/progress";
import {
  FileText,
  CheckCircle2,
  AlertCircle,
  Clock,
  ExternalLink,
  Info,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";

interface FARClause {
  id: string;
  reference: string;
  title: string;
  description: string;
  status: "compliant" | "warning" | "review-needed";
  lastReviewed: string;
  nextReview: string;
  applicability: string;
  compliance: number;
  link?: string;
}

const farClauses: FARClause[] = [
  {
    id: "1",
    reference: "FAR 31.201-2",
    title: "Determining Allowability",
    description:
      "A cost is allowable only when the cost complies with all of the following requirements: reasonableness, allocability, and standards.",
    status: "compliant",
    lastReviewed: "2024-10-15",
    nextReview: "2025-01-15",
    applicability: "All Cost-Type Contracts",
    compliance: 98,
    link: "https://www.acquisition.gov/far/31.201-2",
  },
  {
    id: "2",
    reference: "FAR 31.201-4",
    title: "Timekeeping Standards",
    description:
      "Labor costs charged to Government contracts must be based on documented, contemporaneous time records.",
    status: "warning",
    lastReviewed: "2024-11-01",
    nextReview: "2024-12-01",
    applicability: "All Labor-Hour Contracts",
    compliance: 87,
    link: "https://www.acquisition.gov/far/31.201-4",
  },
  {
    id: "3",
    reference: "CAS 418",
    title: "Allocation of Direct and Indirect Costs",
    description:
      "Establishes criteria for proper segregation of direct costs from indirect costs and consistency in accounting.",
    status: "compliant",
    lastReviewed: "2024-10-20",
    nextReview: "2025-04-20",
    applicability: "CAS-Covered Contracts",
    compliance: 95,
    link: "https://www.ecfr.gov/current/title-48/chapter-99/part-9904/section-9904.418",
  },
  {
    id: "4",
    reference: "DFARS 252.242-7006",
    title: "Accounting System Requirements",
    description:
      "Contractor shall maintain an adequate accounting system that complies with GAAP and provides for proper segregation of costs.",
    status: "review-needed",
    lastReviewed: "2024-09-15",
    nextReview: "2024-12-15",
    applicability: "Cost-Plus DoD Contracts",
    compliance: 78,
    link: "https://www.acquisition.gov/dfars/252.242-7006-accounting-system-approval.",
  },
  {
    id: "5",
    reference: "FAR 31.205-6(m)",
    title: "Compensation for Personal Services",
    description:
      "Costs of compensation for personal services are allowable subject to specific limitations and allocation rules.",
    status: "compliant",
    lastReviewed: "2024-10-28",
    nextReview: "2025-01-28",
    applicability: "All Government Contracts",
    compliance: 92,
    link: "https://www.acquisition.gov/far/31.205-6",
  },
  {
    id: "6",
    reference: "FAR 52.232-7",
    title: "Payments under Time-and-Materials Contracts",
    description:
      "Establishes payment terms and invoice requirements for T&M contracts including labor hour documentation.",
    status: "compliant",
    lastReviewed: "2024-11-05",
    nextReview: "2025-02-05",
    applicability: "T&M Contracts",
    compliance: 94,
    link: "https://www.acquisition.gov/far/52.232-7",
  },
];

export function FARClauseTracker() {
  const getStatusBadge = (status: FARClause["status"]) => {
    switch (status) {
      case "compliant":
        return (
          <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 border-0">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Compliant
          </Badge>
        );
      case "warning":
        return (
          <Badge className="bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300 border-0">
            <AlertCircle className="w-3 h-3 mr-1" />
            Warning
          </Badge>
        );
      case "review-needed":
        return (
          <Badge className="bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300 border-0">
            <Clock className="w-3 h-3 mr-1" />
            Review Needed
          </Badge>
        );
    }
  };

  const compliantCount = farClauses.filter(
    (c) => c.status === "compliant"
  ).length;
  const warningCount = farClauses.filter((c) => c.status === "warning").length;
  const reviewCount = farClauses.filter(
    (c) => c.status === "review-needed"
  ).length;

  const overallCompliance = Math.round(
    farClauses.reduce((sum, clause) => sum + clause.compliance, 0) /
      farClauses.length
  );

  return (
    <Card className="p-6">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 className="flex items-center gap-2 mb-2">
            <FileText className="w-5 h-5 text-brand-blue" />
            FAR Clause Compliance Tracker
          </h3>
          <p className="text-sm text-muted-foreground">
            Monitor compliance with Federal Acquisition Regulation clauses
          </p>
        </div>
        <div className="text-right">
          <div className="text-2xl text-brand-blue mb-1">
            {overallCompliance}%
          </div>
          <p className="text-xs text-muted-foreground">Overall Compliance</p>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
          <div className="text-2xl text-green-700 dark:text-green-300 mb-1">
            {compliantCount}
          </div>
          <p className="text-xs text-muted-foreground">Compliant</p>
        </div>
        <div className="text-center p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
          <div className="text-2xl text-yellow-700 dark:text-yellow-300 mb-1">
            {warningCount}
          </div>
          <p className="text-xs text-muted-foreground">Warnings</p>
        </div>
        <div className="text-center p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
          <div className="text-2xl text-red-700 dark:text-red-300 mb-1">
            {reviewCount}
          </div>
          <p className="text-xs text-muted-foreground">Review Needed</p>
        </div>
      </div>

      {/* FAR Clauses List */}
      <div className="space-y-4">
        {farClauses.map((clause) => (
          <div
            key={clause.id}
            className="border dark:border-[oklch(0.269_0_0)] rounded-lg p-4 hover:bg-accent/50 transition-colors"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-brand-blue">{clause.reference}</span>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger>
                        <Info className="w-4 h-4 text-muted-foreground" />
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs">
                        <p className="text-xs">{clause.description}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                  {clause.link && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-5 w-5 p-0"
                      onClick={() => window.open(clause.link, "_blank")}
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span className="sr-only">
                        View {clause.reference} documentation
                      </span>
                    </Button>
                  )}
                </div>
                <p className="text-sm mb-2">{clause.title}</p>
                <p className="text-xs text-muted-foreground">
                  Applicability: {clause.applicability}
                </p>
              </div>
              {getStatusBadge(clause.status)}
            </div>

            {/* Compliance Progress */}
            <div className="mb-3">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-muted-foreground">Compliance</span>
                <span className="text-brand-blue">{clause.compliance}%</span>
              </div>
              <Progress value={clause.compliance} className="h-2" />
            </div>

            {/* Review Dates */}
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Last reviewed: {clause.lastReviewed}</span>
              <span>Next review: {clause.nextReview}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="mt-6 flex gap-3">
        <Button variant="outline" size="sm" className="flex-1">
          <FileText className="w-4 h-4 mr-2" />
          Generate Compliance Report
        </Button>
        <Button variant="outline" size="sm" className="flex-1">
          <Clock className="w-4 h-4 mr-2" />
          Schedule Review
        </Button>
      </div>
    </Card>
  );
}
