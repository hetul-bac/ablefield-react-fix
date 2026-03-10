import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAppSelector } from "../store/hooks";
import { getComplianceOverview } from "../lib/api/dashboard";
import { PageHeader } from "./PageHeader";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Skeleton } from "./ui/skeleton";
import {
  Shield,
  FileText,
  AlertCircle,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  Building2,
  Eye,
  BookOpen,
  Activity,
} from "lucide-react";

const DOMAIN_ROUTES: Record<string, string> = {
  HIPAA: "/compliance/healthcare",
  SOX: "/compliance/financials",
  DCAA: "/compliance/workforce",
};

interface MetricCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  trend?: string;
  trendUp?: boolean;
  color?: string;
}

function MetricCard({
  title,
  value,
  icon,
  trend,
  trendUp,
  color = "brand-blue",
}: MetricCardProps) {
  return (
    <Card className='p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
      <div className='flex items-start justify-between mb-4'>
        <div className='flex-1'>
          <p className='text-sm text-gray-600 dark:text-gray-400 mb-1'>
            {title}
          </p>
          <p className='text-3xl text-brand-blue dark:text-white mb-1'>
            {value}
          </p>
          {trend && (
            <p
              className={`text-xs flex items-center gap-1 ${
                trendUp
                  ? "text-green-600 dark:text-green-400"
                  : "text-red-600 dark:text-red-400"
              }`}
            >
              <TrendingUp className={`h-3 w-3 ${!trendUp && "rotate-180"}`} />
              {trend}
            </p>
          )}
        </div>
        <div className={`p-3 rounded-lg bg-${color}/10 dark:bg-${color}/20`}>
          {icon}
        </div>
      </div>
    </Card>
  );
}

interface ToolCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  route: string;
  stats?: string;
  buttonText: string;
}

function ToolCard({
  title,
  description,
  icon,
  route,
  stats,
  buttonText,
}: ToolCardProps) {
  const navigate = useNavigate();

  return (
    <Card className='p-6 hover:shadow-lg transition-all border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)] group'>
      <div className='flex items-start gap-4'>
        <div className='p-3 rounded-lg bg-brand-teal/10 dark:bg-brand-teal/20 group-hover:bg-brand-teal/20 dark:group-hover:bg-brand-teal/30 transition-colors'>
          {icon}
        </div>
        <div className='flex-1'>
          <h3 className='text-brand-blue dark:text-white mb-2'>{title}</h3>
          <p className='text-sm text-gray-600 dark:text-gray-400 mb-3'>
            {description}
          </p>
          {stats && (
            <p className='text-xs text-muted-foreground mb-4 flex items-center gap-1'>
              <Activity className='h-3 w-3' />
              {stats}
            </p>
          )}
          <Button
            onClick={() => navigate(route)}
            variant='outline'
            className='border-brand-blue text-brand-blue hover:bg-brand-blue hover:text-white group-hover:gap-3 gap-2 transition-all'
          >
            {buttonText}
            <ArrowRight className='h-4 w-4' />
          </Button>
        </div>
      </div>
    </Card>
  );
}

interface ModuleCardProps {
  title: string;
  subtitle: string;
  description: string;
  icon: React.ReactNode;
  route: string;
  score: number;
  status: "active" | "monitoring" | "inactive";
  stats: {
    controls: number;
    evidence: number;
    issues: number;
  };
}

function ModuleCard({
  title,
  subtitle,
  description,
  icon,
  route,
  score,
  status,
  stats,
}: ModuleCardProps) {
  const navigate = useNavigate();

  const getStatusBadge = () => {
    switch (status) {
      case "active":
        return (
          <Badge className='bg-green-100 text-green-700 border-0'>
            Monitoring Active
          </Badge>
        );
      case "monitoring":
        return (
          <Badge className='bg-blue-100 text-blue-700 border-0'>
            Monitoring
          </Badge>
        );
      default:
        return (
          <Badge className='bg-gray-100 text-gray-700 border-0'>Inactive</Badge>
        );
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return "text-green-600";
    if (score >= 70) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <Card className='p-6 hover:shadow-lg transition-all border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)] group'>
      <div className='flex items-start gap-4 mb-4'>
        <div className='p-3 rounded-lg bg-brand-blue/10 dark:bg-brand-blue/20 group-hover:bg-brand-blue/20 dark:group-hover:bg-brand-blue/30 transition-colors'>
          {icon}
        </div>
        <div className='flex-1'>
          <div className='flex items-start justify-between mb-2'>
            <div>
              <h3 className='text-brand-blue dark:text-white mb-1'>{title}</h3>
              <p className='text-sm text-gray-600 dark:text-gray-400'>
                {subtitle}
              </p>
            </div>
            {getStatusBadge()}
          </div>
          <p className='text-sm text-gray-600 dark:text-gray-400 mb-4'>
            {description}
          </p>

          {/* Stats Grid */}
          <div className='grid grid-cols-3 gap-4 mb-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg'>
            <div>
              <p className='text-xs text-muted-foreground mb-1'>
                Compliance Score
              </p>
              <p className={`text-2xl ${getScoreColor(score)}`}>{score}%</p>
            </div>
            <div>
              <p className='text-xs text-muted-foreground mb-1'>Controls</p>
              <p className='text-2xl text-brand-blue dark:text-white'>
                {stats.controls}
              </p>
            </div>
            <div>
              <p className='text-xs text-muted-foreground mb-1'>Evidence</p>
              <p className='text-2xl text-brand-blue dark:text-white'>
                {stats.evidence}
              </p>
            </div>
          </div>

          {stats.issues > 0 && (
            <div className='flex items-center gap-2 mb-4 p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg'>
              <AlertCircle className='h-4 w-4 text-orange-600' />
              <p className='text-sm text-orange-800 dark:text-orange-300'>
                {stats.issues} open issues requiring attention
              </p>
            </div>
          )}

          <Button
            onClick={() => navigate(route)}
            className='w-full bg-brand-blue hover:bg-brand-blue/90 text-white group-hover:gap-3 gap-2 transition-all'
          >
            View {title} Dashboard
            <ArrowRight className='h-4 w-4' />
          </Button>
        </div>
      </div>
    </Card>
  );
}

export function ComplianceLandingPage() {
  const navigate = useNavigate();
  const userInfo = useAppSelector((state) => state.user.userInfo);
  const companyMembership = userInfo?.company_memberships?.[0];
  const organizationId =
    companyMembership?.id ?? companyMembership?.company_id ?? "";
  const userId = userInfo?.id ?? "";

  const { data: complianceOverview, isLoading: isOverviewLoading } = useQuery({
    queryKey: ["dashboard", "compliance-overview", organizationId, userId],
    queryFn: () => getComplianceOverview(organizationId, userId),
    enabled: !!organizationId && !!userId,
  });

  const overview = complianceOverview?.overview;
  const domains = complianceOverview?.domains ?? [];

  const activeModulesCount = overview?.active_modules?.length ?? 0;
  const activeModulesLabel = overview?.active_modules?.join(", ") ?? "";
  const criticalIssues = overview?.critical_issues ?? 0;
  const avgCompliance = overview?.avg_compliance ?? 0;

  if (!organizationId || !userId) {
    return (
      <>
        <PageHeader
          title='Compliance Dashboard'
          description='Unified view of your compliance posture across Healthcare (HIPAA), Financial (SOX), and Workforce (DCAA) frameworks'
        />
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
          <p className='text-muted-foreground'>
            Sign in and select a workspace to view compliance overview.
          </p>
        </div>
      </>
    );
  }

  if (isOverviewLoading) {
    return (
      <>
        <PageHeader
          title='Compliance Dashboard'
          description='Unified view of your compliance posture across Healthcare (HIPAA), Financial (SOX), and Workforce (DCAA) frameworks'
        />
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8'>
          {/* Overview skeleton */}
          <div>
            <Skeleton className='h-8 w-40 mb-6' />
            <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
              {[1, 2, 3].map((i) => (
                <Card
                  key={i}
                  className='p-6 border-gray-200 dark:border-[oklch(0.269_0_0)]'
                >
                  <div className='flex items-start justify-between mb-4'>
                    <div className='flex-1 space-y-3'>
                      <Skeleton className='h-4 w-24' />
                      <Skeleton className='h-9 w-16' />
                      <Skeleton className='h-3 w-20' />
                    </div>
                    <Skeleton className='h-12 w-12 rounded-lg shrink-0' />
                  </div>
                </Card>
              ))}
            </div>
          </div>
          {/* Compliance Tools skeleton */}
          <div>
            <Skeleton className='h-8 w-48 mb-6' />
            <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
              {[1, 2, 3].map((i) => (
                <Card
                  key={i}
                  className='p-6 border-gray-200 dark:border-[oklch(0.269_0_0)]'
                >
                  <div className='flex items-start gap-4'>
                    <Skeleton className='h-12 w-12 rounded-lg shrink-0' />
                    <div className='flex-1 space-y-3'>
                      <Skeleton className='h-5 w-32' />
                      <Skeleton className='h-4 w-full' />
                      <Skeleton className='h-4 w-3/4' />
                      <Skeleton className='h-3 w-28' />
                      <Skeleton className='h-10 w-36' />
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
          {/* Compliance Modules skeleton */}
          <div>
            <Skeleton className='h-8 w-52 mb-6' />
            <div className='space-y-6'>
              {[1, 2].map((i) => (
                <Card
                  key={i}
                  className='p-6 border-gray-200 dark:border-[oklch(0.269_0_0)]'
                >
                  <div className='flex items-start gap-4 mb-4'>
                    <Skeleton className='h-12 w-12 rounded-lg shrink-0' />
                    <div className='flex-1 space-y-3'>
                      <div className='flex items-start justify-between'>
                        <div className='space-y-2'>
                          <Skeleton className='h-5 w-36' />
                          <Skeleton className='h-4 w-48' />
                        </div>
                        <Skeleton className='h-5 w-24 rounded-full' />
                      </div>
                      <Skeleton className='h-4 w-full max-w-md' />
                      <div className='grid grid-cols-3 gap-4 p-4 rounded-lg bg-gray-50 dark:bg-gray-800/50'>
                        <div className='space-y-2'>
                          <Skeleton className='h-3 w-20' />
                          <Skeleton className='h-8 w-12' />
                        </div>
                        <div className='space-y-2'>
                          <Skeleton className='h-3 w-14' />
                          <Skeleton className='h-8 w-10' />
                        </div>
                        <div className='space-y-2'>
                          <Skeleton className='h-3 w-14' />
                          <Skeleton className='h-8 w-10' />
                        </div>
                      </div>
                      <Skeleton className='h-10 w-full' />
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </>
    );
  }

  // Default framework cards when API returns no domains (show navigation/actions)
  const frameworkTools: Array<{
    title: string;
    description: string;
    icon: React.ReactNode;
    route: string;
    stats?: string;
    buttonText: string;
  }> = [
    {
      title: "Healthcare (HIPAA)",
      description:
        "Manage HIPAA compliance, evidence, and controls for healthcare data.",
      route: DOMAIN_ROUTES.HIPAA,
      icon: <FileText className='h-6 w-6 text-brand-teal' />,
      buttonText: "Open dashboard",
    },
    {
      title: "Financial (SOX)",
      description:
        "SOX controls, audits, and financial reporting compliance.",
      route: DOMAIN_ROUTES.SOX,
      icon: <Eye className='h-6 w-6 text-brand-teal' />,
      buttonText: "Open dashboard",
    },
    {
      title: "Workforce (DCAA)",
      description:
        "DCAA timekeeping, labor compliance, and workforce controls.",
      route: DOMAIN_ROUTES.DCAA,
      icon: <BookOpen className='h-6 w-6 text-brand-teal' />,
      buttonText: "Open dashboard",
    },
  ];

  const toolsToShow =
    domains.length > 0
      ? domains.map((d) => ({
          title: d.name,
          description: d.subtitle,
          route: DOMAIN_ROUTES[d.compliance_type] ?? "/compliance/healthcare",
          stats: `${d.controls} controls • ${d.open_issues} open issues`,
          buttonText: `Open ${d.name} Dashboard`,
          icon:
            d.compliance_type === "HIPAA" ? (
              <FileText className='h-6 w-6 text-brand-teal' />
            ) : d.compliance_type === "SOX" ? (
              <Eye className='h-6 w-6 text-brand-teal' />
            ) : (
              <BookOpen className='h-6 w-6 text-brand-teal' />
            ),
        }))
      : frameworkTools;

  return (
    <>
      <PageHeader
        title='Compliance Dashboard'
        description='Unified view of your compliance posture across Healthcare (HIPAA), Financial (SOX), and Workforce (DCAA) frameworks'
      />

      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8'>
        {/* Overview – API only */}
        <div>
          <h2 className='text-2xl text-brand-blue dark:text-white mb-6'>
            Overview
          </h2>
          <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
            <MetricCard
              title='Active Modules'
              value={String(activeModulesCount)}
              icon={<Shield className='h-5 w-5 text-brand-blue' />}
              trend={activeModulesLabel || undefined}
              trendUp={true}
            />
            <MetricCard
              title='Critical Issues'
              value={String(criticalIssues)}
              icon={<AlertCircle className='h-5 w-5 text-orange-600' />}
              trend={undefined}
              trendUp={true}
              color='orange-600'
            />
            <MetricCard
              title='Avg Compliance'
              value={`${avgCompliance}%`}
              icon={<CheckCircle2 className='h-5 w-5 text-green-600' />}
              trend={undefined}
              trendUp={true}
              color='green-600'
            />
          </div>
        </div>

        {/* Compliance Tools – always show; use API domains or default framework cards */}
        <div>
          <h2 className='text-2xl text-brand-blue dark:text-white mb-6'>
            Compliance Tools
          </h2>
          <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
            {toolsToShow.map((tool) => (
              <ToolCard
                key={tool.title}
                title={tool.title}
                description={tool.description}
                icon={tool.icon}
                route={tool.route}
                stats={tool.stats}
                buttonText={tool.buttonText}
              />
            ))}
          </div>
        </div>

        {/* Graph / Compliance overview section – always show */}
        <div>
          <h2 className='text-2xl text-brand-blue dark:text-white mb-6'>
            Compliance overview
          </h2>
          <Card className='p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
            {domains.length > 0 ? (
              <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
                {domains.map((domain) => (
                  <div
                    key={domain.compliance_type}
                    className='flex flex-col gap-1 p-4 rounded-lg bg-gray-50 dark:bg-gray-800/50'
                  >
                    <p className='text-sm font-medium text-brand-blue dark:text-white'>
                      {domain.name}
                    </p>
                    <p className='text-2xl font-semibold text-brand-teal'>
                      {domain.compliance_score}%
                    </p>
                    <p className='text-xs text-muted-foreground'>
                      Compliance score
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className='flex flex-col items-center justify-center py-12 text-center'>
                <div className='p-4 rounded-full bg-brand-teal/10 dark:bg-brand-teal/20 mb-4'>
                  <TrendingUp className='h-10 w-10 text-brand-teal' />
                </div>
                <p className='text-brand-blue dark:text-white font-medium mb-1'>
                  No compliance data yet
                </p>
                <p className='text-sm text-gray-600 dark:text-gray-400 max-w-md mb-6'>
                  Connect a framework and run validations to see compliance
                  scores and trends here.
                </p>
                <div className='flex flex-wrap gap-3 justify-center'>
                  <Button
                    variant='outline'
                    className='border-brand-teal text-brand-teal hover:bg-brand-teal hover:text-white'
                    onClick={() => navigate(DOMAIN_ROUTES.HIPAA)}
                  >
                    Healthcare (HIPAA)
                  </Button>
                  <Button
                    variant='outline'
                    className='border-brand-teal text-brand-teal hover:bg-brand-teal hover:text-white'
                    onClick={() => navigate(DOMAIN_ROUTES.SOX)}
                  >
                    Financial (SOX)
                  </Button>
                  <Button
                    variant='outline'
                    className='border-brand-teal text-brand-teal hover:bg-brand-teal hover:text-white'
                    onClick={() => navigate(DOMAIN_ROUTES.DCAA)}
                  >
                    Workforce (DCAA)
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* Compliance Modules – API only when domains exist */}
        {domains.length > 0 && (
          <div>
            <h2 className='text-2xl text-brand-blue dark:text-white mb-6'>
              Compliance Modules
            </h2>
            <div className='space-y-6'>
              {domains.map((domain) => (
                <ModuleCard
                  key={domain.compliance_type}
                  title={domain.name}
                  subtitle={domain.subtitle}
                  description={domain.subtitle}
                  icon={<Building2 className='h-6 w-6 text-brand-blue' />}
                  route={
                    DOMAIN_ROUTES[domain.compliance_type] ??
                    "/compliance/healthcare"
                  }
                  score={domain.compliance_score}
                  status='active'
                  stats={{
                    controls: domain.controls,
                    evidence: domain.controls,
                    issues: domain.open_issues,
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
