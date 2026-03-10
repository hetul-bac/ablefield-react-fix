import {
  ExternalLink,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  ArrowRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { useAppSelector } from "../store/hooks";
import { getWebsiteComplianceTrends } from "../lib/api/companies";
import type { WebsiteComplianceTrendScan } from "../lib/api/companies";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";

type ScanStatus = "completed" | "in-progress" | "failed";

function mapApiStatusToWidget(status: string | undefined): ScanStatus {
  if (!status) return "completed";
  const s = status.toLowerCase();
  if (s === "completed" || s === "success" || s === "done") return "completed";
  if (s === "failed" || s === "error" || s === "failure") return "failed";
  return "in-progress";
}

function scanToDisplayItem(scan: WebsiteComplianceTrendScan) {
  const completedAt = scan.completed_at ?? scan.created_at ?? "";
  const dateLabel = completedAt
    ? formatDistanceToNow(new Date(completedAt), { addSuffix: true })
    : "";
  const score = Math.round(scan.result_summary?.pass_rate ?? 0);
  const issues = scan.result_summary?.total_violations ?? scan.result_summary?.failed ?? 0;
  return {
    id: scan.id,
    url: scan.target_url ?? "",
    date: dateLabel,
    status: mapApiStatusToWidget(scan.status),
    score,
    issues,
  };
}

function getStatusIcon(status: ScanStatus) {
  switch (status) {
    case "completed":
      return (
        <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
      );
    case "in-progress":
      return (
        <Clock className="h-4 w-4 text-blue-600 dark:text-blue-400" />
      );
    case "failed":
      return (
        <XCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
      );
  }
}

function getScoreBadgeVariant(
  score: number,
): "default" | "secondary" | "destructive" {
  if (score >= 80) return "default";
  if (score >= 60) return "secondary";
  return "destructive";
}

export function RecentScansWidget() {
  const navigate = useNavigate();
  const userInfo = useAppSelector((state) => state.user.userInfo);
  const companyId =
    userInfo?.company_memberships?.[0]?.id ||
    userInfo?.company_memberships?.[0]?.company_id ||
    "";

  const { data: trendScans = [], isLoading } = useQuery({
    queryKey: ["website-compliance-trends", companyId],
    queryFn: () => getWebsiteComplianceTrends(companyId, 5),
    enabled: !!companyId,
  });

  const scans = trendScans.map(scanToDisplayItem);

  return (
    <Card className="p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]">
      <div className="flex items-center justify-between">
        <h2 className="text-lg text-brand-blue dark:text-white">
          Recent Scans
        </h2>
        {!isLoading && scans.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            className="text-brand-teal hover:text-brand-teal hover:bg-brand-teal/10 dark:hover:bg-brand-teal/20"
            onClick={() => navigate("/reports/website-checks")}
          >
            View All
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-brand-teal" />
        </div>
      ) : scans.length === 0 ? (
        <div className="py-8 text-center space-y-4">
          <div className="text-muted-foreground">
            <p className="mb-2">No recent website scans yet.</p>
            <p className="text-sm">Start checking your website for accessibility compliance.</p>
          </div>
          <Button
            onClick={() => navigate("/tools/website-checker")}
            className="bg-brand-blue hover:bg-brand-blue/90 text-white"
          >
            Start Website Scan
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      ) : (
        <div className="space-y-1">
          {scans.map((scan) => (
            <div
              key={scan.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-lg border border-gray-200 dark:border-[oklch(0.269_0_0)] hover:bg-gray-50 dark:hover:bg-[oklch(0.269_0_0)] transition-colors group gap-3"
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                {getStatusIcon(scan.status)}
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900 dark:text-white truncate">
                    {scan.url}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {scan.date}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 sm:ml-auto">
                {scan.status === "completed" && (
                  <>
                    <Badge
                      variant={getScoreBadgeVariant(scan.score)}
                      className="text-xs"
                    >
                      {scan.score}%
                    </Badge>
                    <span className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
                      {scan.issues} issues
                    </span>
                  </>
                )}
                {scan.status === "failed" && (
                  <span className="text-xs text-red-600 dark:text-red-400">
                    Failed
                  </span>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-200 dark:hover:bg-[oklch(0.145_0_0)]"
                  onClick={() => navigate("/reports/website-checks")}
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
