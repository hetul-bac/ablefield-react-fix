import { Activity, AlertCircle, CheckCircle2, Target } from "lucide-react";
import { MetricCard } from "./MetricCard";

export function HeroMetrics() {
  const metrics = [
    {
      id: "total-scans",
      title: "Total Scans",
      value: 147,
      valueType: "number" as const,
      trend: {
        value: 12,
        direction: "up" as const,
        period: "this month",
      },
      icon: Activity,
      colors: {
        background: "bg-blue-50/50 dark:bg-blue-950/30",
        text: "text-blue-600 dark:text-blue-400",
        border: "border-blue-200 dark:border-blue-800",
        icon: "text-blue-600 dark:text-blue-400",
      },
    },
    {
      id: "issues-found",
      title: "Issues Found",
      value: 3842,
      valueType: "number" as const,
      trend: {
        value: 8,
        direction: "down" as const,
        period: "this month",
      },
      icon: AlertCircle,
      colors: {
        background: "bg-orange-50/50 dark:bg-orange-950/30",
        text: "text-orange-600 dark:text-orange-400",
        border: "border-orange-200 dark:border-orange-800",
        icon: "text-orange-600 dark:text-orange-400",
      },
    },
    {
      id: "issues-resolved",
      title: "Issues Resolved",
      value: 2156,
      valueType: "number" as const,
      trend: {
        value: 15,
        direction: "up" as const,
        period: "this month",
      },
      icon: CheckCircle2,
      colors: {
        background: "bg-green-50/50 dark:bg-green-950/30",
        text: "text-green-600 dark:text-green-400",
        border: "border-green-200 dark:border-green-800",
        icon: "text-green-600 dark:text-green-400",
      },
    },
    {
      id: "avg-compliance",
      title: "Avg. Compliance",
      value: 82,
      valueType: "percentage" as const,
      trend: {
        value: 5,
        direction: "up" as const,
        period: "this month",
      },
      icon: Target,
      colors: {
        background: "bg-teal-50/50 dark:bg-teal-950/30",
        text: "text-brand-teal dark:text-teal-400",
        border: "border-teal-200 dark:border-teal-800",
        icon: "text-brand-teal dark:text-teal-400",
      },
    },
  ];

  return (
    <div className="mb-8">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {metrics.map((metric) => (
          <MetricCard key={metric.id} {...metric} />
        ))}
      </div>
    </div>
  );
}
