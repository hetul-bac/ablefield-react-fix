import { Badge } from "../ui/badge";
import { Progress } from "../ui/progress";

interface ProgressStatsProps {
  data: {
    completed: {
      value: number;
      label: string;
      color: string;
    };
    pending: {
      value: number;
      label: string;
      color: string;
    };
    inProgress: {
      value: number;
      label: string;
      color: string;
    };
  };
  summary: {
    completionRate: number;
    avgTime: string;
  };
}

export function ProgressStats({ data, summary }: ProgressStatsProps) {
  return (
    <div className="space-y-4">
      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-3">
        <div className="text-center p-3 rounded-lg bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800">
          <div className="text-2xl text-green-600 dark:text-green-400">
            {data.completed.value}
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            {data.completed.label}
          </div>
        </div>
        <div className="text-center p-3 rounded-lg bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-800">
          <div className="text-2xl text-orange-600 dark:text-orange-400">
            {data.pending.value}
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            {data.pending.label}
          </div>
        </div>
        <div className="text-center p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
          <div className="text-2xl text-blue-600 dark:text-blue-400">
            {data.inProgress.value}
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            {data.inProgress.label}
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Completion Rate</span>
          <span className="text-brand-teal">{summary.completionRate}%</span>
        </div>
        <Progress value={summary.completionRate} className="h-2" />
      </div>

      {/* Summary Stats */}
      <div className="text-sm text-muted-foreground">
        <div className="flex items-center justify-between">
          <span>Avg. Time per Check</span>
          <span className="text-foreground">{summary.avgTime}</span>
        </div>
      </div>
    </div>
  );
}
