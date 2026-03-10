import {
  Activity,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  ArrowRight,
  Shield,
  FileText,
} from "lucide-react";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { useNavigate } from "react-router-dom";

interface EnhancedMetricCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  trend?: string;
  trendUp?: boolean;
  actionLabel: string;
  actionRoute: string;
  color?: string;
  description?: string;
}

function EnhancedMetricCard({
  title,
  value,
  icon,
  trend,
  trendUp,
  actionLabel,
  actionRoute,
  color = "brand-teal",
  description,
}: EnhancedMetricCardProps) {
  const navigate = useNavigate();

  return (
    <Card className='p-5 hover:shadow-lg transition-all border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)] group'>
      <div className='flex items-start justify-between mb-4'>
        <div className='flex-1'>
          <p className='text-sm text-gray-600 dark:text-gray-400 mb-1'>
            {title}
          </p>
          <p className='text-3xl text-brand-blue dark:text-white mb-1'>
            {value}
          </p>
          {description && (
            <p className='text-xs text-muted-foreground mb-2'>{description}</p>
          )}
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
        <div
          className={`p-3 rounded-lg bg-${color}/10 dark:bg-${color}/20 group-hover:bg-${color}/20 dark:group-hover:bg-${color}/30 transition-colors`}
        >
          {icon}
        </div>
      </div>
      <Button
        variant='ghost'
        size='sm'
        onClick={() => navigate(actionRoute)}
        className='w-full justify-between text-brand-teal hover:text-brand-blue hover:bg-brand-teal/5 dark:text-brand-teal dark:hover:text-white dark:hover:bg-brand-teal/10 group-hover:gap-3 gap-2 transition-all'
        aria-label={actionLabel + " button"}
        aria-describedby={actionLabel + " button"}
      >
        {actionLabel}
        <ArrowRight className='h-4 w-4' />
      </Button>
    </Card>
  );
}

export function EnhancedMetrics() {
  return (
    <div className='grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6'>
      <EnhancedMetricCard
        title='Active Scans'
        value='117'
        icon={<Activity className='h-5 w-5 text-brand-teal' />}
        trend='+12% this month'
        trendUp={true}
        actionLabel='View All Scans'
        actionRoute='/tools/website-checker'
        description='Across all projects'
      />
      <EnhancedMetricCard
        title='Open Issues'
        value='3,842'
        icon={<AlertCircle className='h-5 w-5 text-orange-600' />}
        trend='-8% from last month'
        trendUp={true}
        actionLabel='View Issue Reports'
        actionRoute='/reports'
        color='orange-600'
        description='Pending resolution'
      />
      <EnhancedMetricCard
        title='Compliance Modules'
        value='3'
        icon={<Shield className='h-5 w-5 text-blue-600' />}
        trend='HIPAA, SOX, DCAA'
        trendUp={true}
        actionLabel='View Compliance'
        actionRoute='/compliance/healthcare'
        color='blue-600'
        description='Active monitoring'
      />
      <EnhancedMetricCard
        title='Evidence Items'
        value='1,247'
        icon={<FileText className='h-5 w-5 text-purple-600' />}
        trend='+34 this week'
        trendUp={true}
        actionLabel='View Evidence'
        actionRoute='/compliance/healthcare'
        color='purple-600'
        description='Validated artifacts'
      />
    </div>
  );
}
