import { Shield, Clock, DollarSign, FileText, Users, TrendingUp } from "lucide-react";
import { FARMappedMetricCard } from "./FARMappedMetricCard";

export function DCAARegulatoryMetrics() {
  const metrics = [
    {
      label: "DCAA Readiness Score",
      value: "83%",
      change: "+5% from last month",
      trend: "up" as const,
      icon: <Shield className="w-5 h-5 text-green-600" />,
      color: "bg-green-100 dark:bg-green-900/30",
      lastAuditType: "Forward Pricing",
      farMappings: [
        {
          farReference: "FAR 31.201-2",
          title: "Determining Allowability",
          description:
            "Costs must be reasonable, allocable, and comply with CAS and FAR",
        },
        {
          farReference: "DFARS 252.242-7006",
          title: "Accounting System Requirements",
          description: "Adequate accounting system required for cost-plus contracts",
        },
      ],
    },
    {
      label: "Timekeeping Accuracy",
      value: "97.2%",
      change: "23 late entries flagged",
      trend: "neutral" as const,
      icon: <Clock className="w-5 h-5 text-blue-600" />,
      color: "bg-blue-100 dark:bg-blue-900/30",
      lastAuditType: "Incurred Cost",
      farMappings: [
        {
          farReference: "FAR 31.201-4",
          title: "Timekeeping Standards",
          description:
            "Labor costs must be supported by contemporaneous time records",
        },
        {
          farReference: "CAS 418",
          title: "Allocation of Direct and Indirect Costs",
          description: "Accurate time charging for proper cost pool allocation",
        },
      ],
    },
    {
      label: "Indirect Rate Variance",
      value: "2.3%",
      change: "Within acceptable range",
      trend: "up" as const,
      icon: <DollarSign className="w-5 h-5 text-purple-600" />,
      color: "bg-purple-100 dark:bg-purple-900/30",
      lastAuditType: "Forward Pricing",
      farMappings: [
        {
          farReference: "FAR 31.203(b)",
          title: "Indirect Costs",
          description:
            "Costs incurred for common objectives that cannot be directly identified with a final cost objective",
        },
        {
          farReference: "CAS 410",
          title: "Allocation of Business Unit General & Administrative Expenses",
          description: "Proper allocation methodology for G&A expenses",
        },
      ],
    },
    {
      label: "Unallowable Costs Flagged",
      value: "12",
      change: "Down from 18 last quarter",
      trend: "up" as const,
      icon: <FileText className="w-5 h-5 text-orange-600" />,
      color: "bg-orange-100 dark:bg-orange-900/30",
      lastAuditType: "Incurred Cost",
      farMappings: [
        {
          farReference: "FAR 31.205",
          title: "Selected Costs",
          description:
            "Specific guidance on allowability of common cost categories",
        },
        {
          farReference: "FAR 31.205-6(a)",
          title: "Compensation for Personal Services",
          description: "Restrictions on executive compensation and bonuses",
        },
      ],
    },
    {
      label: "Labor Hour Compliance",
      value: "94.8%",
      change: "132 exceptions reviewed",
      trend: "neutral" as const,
      icon: <Users className="w-5 h-5 text-cyan-600" />,
      color: "bg-cyan-100 dark:bg-cyan-900/30",
      lastAuditType: "Incurred Cost",
      farMappings: [
        {
          farReference: "FAR 52.216-7",
          title: "Allowable Cost and Payment",
          description: "Labor hours must be properly documented and allowable",
        },
        {
          farReference: "DCAA CAM 6-000",
          title: "Estimating System Review",
          description: "Labor hour estimates must be based on historical data",
        },
      ],
    },
    {
      label: "Material Cost Variance",
      value: "+1.8%",
      change: "Tracking to budget",
      trend: "neutral" as const,
      icon: <TrendingUp className="w-5 h-5 text-indigo-600" />,
      color: "bg-indigo-100 dark:bg-indigo-900/30",
      lastAuditType: "Forward Pricing",
      farMappings: [
        {
          farReference: "FAR 31.205-26",
          title: "Material Costs",
          description: "Costs of materials must be reasonable and properly allocated",
        },
        {
          farReference: "CAS 411",
          title: "Cost Accounting Standard for Material Costs",
          description: "Accounting for acquisition costs of material",
        },
      ],
    },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl text-brand-blue dark:text-white mb-2">
          Regulatory Compliance Metrics
        </h2>
        <p className="text-muted-foreground text-sm">
          Hover over the info icons to view FAR/DFARS regulatory mappings for each metric
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {metrics.map((metric, idx) => (
          <FARMappedMetricCard key={idx} {...metric} />
        ))}
      </div>
    </div>
  );
}
