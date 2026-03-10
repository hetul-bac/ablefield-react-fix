import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react";
import { Card } from "../ui/card";

interface MetricCardProps {
  title: string;
  value: number | string;
  valueType?: "number" | "percentage";
  trend: {
    value: number;
    direction: "up" | "down";
    period?: string;
  };
  icon: LucideIcon;
  colors: {
    background: string;
    text: string;
    border: string;
    icon: string;
  };
}

export function MetricCard({
  title,
  value,
  valueType = "number",
  trend,
  icon: Icon,
  colors,
}: MetricCardProps) {
  const displayValue =
    valueType === "percentage" ? `${value}%` : value.toLocaleString();

  const trendColor =
    trend.direction === "up"
      ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
      : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";

  const TrendIcon = trend.direction === "up" ? TrendingUp : TrendingDown;

  return (
    <Card
      className={`p-6 rounded-xl border ${colors.border} ${colors.background} hover:shadow-lg transition-all duration-200 hover:scale-[1.02]`}
    >
      <div className="space-y-3">
        {/* Icon */}
        <div className="flex items-center justify-between">
          <div
            className={`p-3 rounded-lg ${colors.background.replace("/50", "/20")}`}
          >
            <Icon className={`w-6 h-6 ${colors.icon}`} />
          </div>
        </div>

        {/* Value */}
        <div>
          <div className={`text-4xl ${colors.text}`}>{displayValue}</div>
          <p className="text-sm text-muted-foreground mt-1">{title}</p>
        </div>

        {/* Trend */}
        <div className="flex items-center gap-2">
          <div
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs ${trendColor}`}
          >
            <TrendIcon className="w-3 h-3" />
            <span className="font-semibold">
              {trend.direction === "up" ? "+" : "-"}
              {Math.abs(trend.value)}%
            </span>
          </div>
          <span className="text-xs text-muted-foreground">
            {trend.period || "this month"}
          </span>
        </div>
      </div>
    </Card>
  );
}
