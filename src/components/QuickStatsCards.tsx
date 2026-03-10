import {
  Activity,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
} from "lucide-react";
import { Card } from "./ui/card";

interface StatsCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  trend?: string;
  trendUp?: boolean;
}

function StatsCard({
  title,
  value,
  icon,
  trend,
  trendUp,
}: StatsCardProps) {
  return (
    <Card className="p-4 hover:shadow-md transition-shadow border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
            {title}
          </p>
          <p className="text-2xl text-brand-blue dark:text-white">
            {value}
          </p>
          {trend && (
            <p
              className={`text-xs mt-2 flex items-center gap-1 ${trendUp ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}
            >
              <TrendingUp
                className={`h-3 w-3 ${!trendUp && "rotate-180"}`}
              />
              {trend}
            </p>
          )}
        </div>
        <div className="p-3 rounded-lg bg-brand-teal/10 dark:bg-brand-teal/20">
          {icon}
        </div>
      </div>
    </Card>
  );
}

export function QuickStatsCards() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <StatsCard
        title="Total Scans"
        value="147"
        icon={<Activity className="h-5 w-5 text-brand-teal" />}
        trend="+12% this month"
        trendUp={true}
      />
      <StatsCard
        title="Issues Found"
        value="3,842"
        icon={
          <AlertCircle className="h-5 w-5 text-brand-teal" />
        }
        trend="-8% this month"
        trendUp={true}
      />
      <StatsCard
        title="Issues Resolved"
        value="2,156"
        icon={
          <CheckCircle2 className="h-5 w-5 text-brand-teal" />
        }
        trend="+15% this month"
        trendUp={true}
      />
      <StatsCard
        title="Avg. Compliance"
        value="82%"
        icon={
          <TrendingUp className="h-5 w-5 text-brand-teal" />
        }
        trend="+5% this month"
        trendUp={true}
      />
    </div>
  );
}
