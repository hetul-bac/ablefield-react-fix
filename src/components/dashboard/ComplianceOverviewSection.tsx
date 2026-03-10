import { useQuery } from "@tanstack/react-query";
import { Card } from "../ui/card";
import { ShieldCheck, FileText, AlertCircle, TrendingUp } from "lucide-react";
import { useAppSelector } from "../../store/hooks";
import { getComplianceOverview } from "../../lib/api/dashboard";

export function ComplianceOverviewSection() {
  const userInfo = useAppSelector((state) => state.user.userInfo);
  const companyMembership = userInfo?.company_memberships?.[0];
  const organizationId = companyMembership?.id ?? companyMembership?.company_id ?? "";
  const userId = userInfo?.id ?? "";

  const {
    data: complianceOverview,
    isLoading: isOverviewLoading,
  } = useQuery({
    queryKey: ["dashboard", "compliance-overview", organizationId, userId],
    queryFn: () => getComplianceOverview(organizationId, userId),
    enabled: !!organizationId && !!userId,
  });

  const overview = complianceOverview?.overview;
  const domains = complianceOverview?.domains ?? [];

  const complianceStats = {
    activeModules: overview?.active_modules?.length ?? 0,
    avgCompliance: overview?.avg_compliance ?? 0,
    criticalIssues: overview?.critical_issues ?? 0,
    openIssues: domains.reduce((sum, d) => sum + (d.open_issues ?? 0), 0),
  };

  return (
    <div>
      {/* Section Title and Description */}
      <div className="mb-6">
        <h2 className="text-2xl text-brand-blue dark:text-white mb-2">
          Compliance Overview
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Monitor your organization's compliance posture across all active modules, track critical issues, and maintain regulatory standards
        </p>
      </div>

      {/* Compliance Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-6 bg-gradient-to-br from-brand-blue/5 to-brand-teal/5 dark:from-brand-blue/10 dark:to-brand-teal/10 border-brand-blue/10 dark:border-brand-teal/20">
          <div className="flex items-start justify-between mb-3">
            <div className="p-2 rounded-lg bg-brand-blue/10 dark:bg-brand-teal/20">
              <ShieldCheck className="w-5 h-5 text-brand-blue dark:text-brand-teal" />
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground uppercase tracking-wide">Active Modules</p>
            <div className="text-3xl text-brand-blue dark:text-white">
              {isOverviewLoading ? "—" : complianceStats.activeModules}
            </div>
          </div>
        </Card>

        <Card className="p-6 bg-gradient-to-br from-brand-teal/5 to-brand-cyan/5 dark:from-brand-teal/10 dark:to-brand-cyan/10 border-brand-teal/10 dark:border-brand-teal/20">
          <div className="flex items-start justify-between mb-3">
            <div className="p-2 rounded-lg bg-brand-teal/10 dark:bg-brand-teal/20">
              <FileText className="w-5 h-5 text-brand-teal" />
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground uppercase tracking-wide">Avg Compliance</p>
            <div className="text-3xl text-brand-teal dark:text-brand-teal">
              {isOverviewLoading ? "—" : `${complianceStats.avgCompliance}%`}
            </div>
          </div>
        </Card>

        <Card className="p-6 bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950/20 dark:to-red-950/20 border-orange-200 dark:border-orange-800">
          <div className="flex items-start justify-between mb-3">
            <div className="p-2 rounded-lg bg-orange-100 dark:bg-orange-900/40">
              <AlertCircle className="w-5 h-5 text-orange-600 dark:text-orange-400" />
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground uppercase tracking-wide">Critical Issues</p>
            <div className="text-3xl text-orange-600 dark:text-orange-400">
              {isOverviewLoading ? "—" : complianceStats.criticalIssues}
            </div>
          </div>
        </Card>

        <Card className="p-6 bg-gradient-to-br from-brand-cyan/5 to-brand-blue/5 dark:from-brand-cyan/10 dark:to-brand-blue/10 border-brand-cyan/10 dark:border-brand-cyan/20">
          <div className="flex items-start justify-between mb-3">
            <div className="p-2 rounded-lg bg-brand-cyan/10 dark:bg-brand-cyan/20">
              <TrendingUp className="w-5 h-5 text-brand-blue dark:text-brand-cyan" />
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground uppercase tracking-wide">Open Issues</p>
            <div className="text-3xl text-brand-blue dark:text-white">
              {isOverviewLoading ? "—" : complianceStats.openIssues}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
