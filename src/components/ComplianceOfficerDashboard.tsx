import { useQuery } from "@tanstack/react-query";
import { useAppSelector } from "../store/hooks";
import { getComplianceOverview } from "../lib/api/dashboard";
import { EnhancedMetrics } from "./dashboard/EnhancedMetrics";
import { AIComplianceSection } from "./dashboard/AIComplianceSection";
import { RecentScansWidget } from "./RecentScansWidget";
import { ComplianceReports } from "./dashboard/ComplianceReports";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, FileText, Users, TrendingUp, AlertCircle, CheckCircle2, FileDown, Plus, ArrowRight, Building2, Shield, Briefcase } from "lucide-react";
import { PageHeader } from "./PageHeader";

const DOMAIN_ROUTES: Record<string, string> = {
  HIPAA: "/compliance/healthcare",
  SOX: "/compliance/financials",
  DCAA: "/compliance/workforce",
};

interface ModuleActionCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  route: string;
}

function ModuleActionCard({
  title,
  description,
  icon,
  route,
}: ModuleActionCardProps) {
  const navigate = useNavigate();

  return (
    <Card className="p-6 hover:shadow-lg transition-all border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)] group">
      <div className="flex items-start gap-4">
        <div className="p-3 rounded-lg bg-brand-teal/10 dark:bg-brand-teal/20 group-hover:bg-brand-teal/20 dark:group-hover:bg-brand-teal/30 transition-colors">
          {icon}
        </div>
        <div className="flex-1">
          <h3 className="text-brand-blue dark:text-white mb-2">
            {title}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            {description}
          </p>
          <Button
            onClick={() => navigate(route)}
            className="bg-brand-teal hover:bg-brand-teal/90 text-white group-hover:gap-3 gap-2 transition-all"
          >
            Open Module
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}

export function ComplianceOfficerDashboard() {
  const navigate = useNavigate();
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
    <>
      {/* Page Header */}
      <PageHeader
        title="Compliance Dashboard"
        description="Monitor compliance controls, investigations, and audit preparation"
        actions={
          <>
            <Button variant="outline" size="default">
              <FileDown className="h-4 w-4" />
              Export
            </Button>
            <Button size="default" className="bg-brand-blue hover:bg-brand-blue/90 text-white">
              <Plus className="h-4 w-4" />
              New Project
            </Button>
          </>
        }
      />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Section 1: Compliance Overview Stats (from API) */}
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

        {/* Section 2: Compliance Modules Quick Access (from API domains) */}
        <div>
          <h2 className="text-2xl text-brand-blue dark:text-white mb-6">
            Overview
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {domains.length > 0
              ? domains.map((domain) => (
                  <ModuleActionCard
                    key={domain.compliance_type}
                    title={`${domain.name} (${domain.compliance_type})`}
                    description={domain.subtitle}
                    icon={
                      domain.compliance_type === "HIPAA" ? (
                        <Shield className="h-6 w-6 text-brand-teal" />
                      ) : domain.compliance_type === "SOX" ? (
                        <Briefcase className="h-6 w-6 text-brand-teal" />
                      ) : (
                        <FileText className="h-6 w-6 text-brand-teal" />
                      )
                    }
                    route={DOMAIN_ROUTES[domain.compliance_type] ?? "/compliance/healthcare"}
                  />
                ))
              : (
                <>
                  <ModuleActionCard
                    title="Healthcare (HIPAA)"
                    description="Manage HIPAA compliance with AI-generated policies, evidence tracking, and audit-ready dashboards"
                    icon={<Shield className="h-6 w-6 text-brand-teal" />}
                    route="/compliance/healthcare"
                  />
                  <ModuleActionCard
                    title="Financial (SOX)"
                    description="Navigate SOX IT General Controls with automated policy advisors and compliance reporting"
                    icon={<Briefcase className="h-6 w-6 text-brand-teal" />}
                    route="/compliance/financials"
                  />
                  <ModuleActionCard
                    title="Government (DCAA)"
                    description="Ensure DCAA workforce compliance with timekeeping verification and audit documentation"
                    icon={<FileText className="h-6 w-6 text-brand-teal" />}
                    route="/compliance/workforce"
                  />
                </>
              )}
          </div>
        </div>

        {/* Section 3: Detailed Compliance Modules (from API domains with scores) */}
        <div>
          <h2 className="text-2xl text-brand-blue dark:text-white mb-6">
            Compliance Modules
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(domains.length > 0 ? domains : [
              { name: "Healthcare", subtitle: "HIPAA Compliance", compliance_type: "HIPAA", compliance_score: 0, controls: 0, open_issues: 0 },
              { name: "Financial", subtitle: "SOX IT General Controls", compliance_type: "SOX", compliance_score: 0, controls: 0, open_issues: 0 },
              { name: "Workforce", subtitle: "DCAA Labor Standards", compliance_type: "DCAA", compliance_score: 0, controls: 0, open_issues: 0 },
            ]).map((domain) => {
              const route = DOMAIN_ROUTES[domain.compliance_type] ?? "/compliance/healthcare";
              const isHipaa = domain.compliance_type === "HIPAA";
              const isSox = domain.compliance_type === "SOX";
              return (
                <Card
                  key={domain.compliance_type}
                  className="p-6 hover:shadow-lg transition-shadow cursor-pointer border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]"
                  onClick={() => navigate(route)}
                >
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-lg ${
                      isHipaa ? "bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20" :
                      isSox ? "bg-gradient-to-br from-teal-50 to-green-50 dark:from-teal-950/20 dark:to-green-950/20" :
                      "bg-gradient-to-br from-cyan-50 to-blue-50 dark:from-cyan-950/20 dark:to-blue-950/20"
                    }`}>
                      <ShieldCheck className={`w-6 h-6 ${isHipaa ? "text-brand-blue dark:text-brand-cyan" : isSox ? "text-brand-teal" : "text-brand-cyan dark:text-brand-blue"}`} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-brand-blue dark:text-white mb-1">
                        {domain.name} ({domain.compliance_type})
                      </h3>
                      <p className="text-sm text-muted-foreground mb-2">
                        {domain.subtitle}
                      </p>
                      {complianceOverview && (
                        <p className="text-xs text-muted-foreground mb-3">
                          Score: {domain.compliance_score}% · {domain.controls} controls · {domain.open_issues} open issues
                        </p>
                      )}
                      <Button
                        className="w-full bg-brand-blue hover:bg-brand-blue/90 text-white"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(route);
                        }}
                      >
                        Open Module
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Section 4: AI for Inclusive Compliance */}
        <AIComplianceSection />

        {/* Section 5: Recent Activity */}
        <div>
          <h2 className="text-2xl text-brand-blue dark:text-white mb-6">
            Recent Scan Activity
          </h2>
          <RecentScansWidget />
        </div>

        {/* Section 6: Compliance Reporting Overview */}
        <ComplianceReports />

        {/* Section 7: Quick Actions for Compliance Officers */}
        <div>
          <h2 className="text-2xl text-brand-blue dark:text-white mb-6">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="p-6">
              <div className="flex items-start gap-3 mb-4">
                <div className="p-2 rounded-lg bg-brand-blue/10 dark:bg-brand-teal/20">
                  <FileText className="w-5 h-5 text-brand-blue dark:text-brand-teal" />
                </div>
                <div>
                  <h3 className="text-brand-blue dark:text-white mb-1">
                    View Reports
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Access compliance and audit reports
                  </p>
                </div>
              </div>
              <Button 
                className="w-full bg-brand-blue hover:bg-brand-blue/90 text-white"
                onClick={() => navigate("/reports")}
              >
                Go to Reports
              </Button>
            </Card>

            <Card className="p-6">
              <div className="flex items-start gap-3 mb-4">
                <div className="p-2 rounded-lg bg-brand-teal/10 dark:bg-brand-teal/20">
                  <CheckCircle2 className="w-5 h-5 text-brand-teal" />
                </div>
                <div>
                  <h3 className="text-brand-blue dark:text-white mb-1">
                    Run Accessibility Audit
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Perform comprehensive accessibility testing
                  </p>
                </div>
              </div>
              <Button 
                className="w-full bg-brand-teal hover:bg-brand-teal/90 text-white"
                onClick={() => navigate("/tools/accessibility-audit")}
              >
                Start Audit
              </Button>
            </Card>

            <Card className="p-6">
              <div className="flex items-start gap-3 mb-4">
                <div className="p-2 rounded-lg bg-brand-cyan/10 dark:bg-brand-cyan/20">
                  <FileText className="w-5 h-5 text-brand-blue dark:text-brand-cyan" />
                </div>
                <div>
                  <h3 className="text-brand-blue dark:text-white mb-1">
                    Documentation
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Access compliance guidelines and procedures
                  </p>
                </div>
              </div>
              <Button 
                className="w-full bg-brand-cyan hover:bg-brand-cyan/90 text-white"
                onClick={() => navigate("/docs")}
              >
                View Docs
              </Button>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}