import { Card } from "../ui/card";
import { Badge } from "../ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";
import { Info, ExternalLink } from "lucide-react";

interface FARMapping {
  farReference: string;
  title: string;
  description: string;
  link?: string;
}

interface FARMappedMetricCardProps {
  label: string;
  value: string;
  change?: string;
  trend?: "up" | "down" | "neutral";
  icon: React.ReactNode;
  color: string;
  farMappings: FARMapping[];
  lastAuditType?: string;
}

export function FARMappedMetricCard({
  label,
  value,
  change,
  trend,
  icon,
  color,
  farMappings,
  lastAuditType,
}: FARMappedMetricCardProps) {
  const getTrendColor = () => {
    if (trend === "up") return "text-green-600";
    if (trend === "down") return "text-red-600";
    return "text-gray-600 dark:text-gray-400";
  };

  return (
    <Card className={`p-4 ${color} border-l-4 border-l-brand-blue`}>
      <div className='flex items-start justify-between mb-2'>
        <div className='flex items-center gap-2'>
          {icon}
          <span className='text-sm text-muted-foreground'>{label}</span>
          {/* FAR Mapping Tooltip */}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  className='p-0.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors'
                  aria-label='View FAR/DFARS mapping'
                >
                  <Info className='w-4 h-4 text-brand-blue' />
                </button>
              </TooltipTrigger>
              <TooltipContent side='right' className='max-w-sm'>
                <div className='space-y-2'>
                  <p className='font-semibold text-sm'>FAR/DFARS Mapping:</p>
                  {farMappings.map((mapping, idx) => (
                    <div key={idx} className='text-xs space-y-1'>
                      <div className='flex items-center gap-1'>
                        <Badge variant='outline' className='text-xs font-mono'>
                          {mapping.farReference}
                        </Badge>
                        {mapping.link && (
                          <a
                            href={mapping.link}
                            target='_blank'
                            rel='noopener noreferrer'
                            className='text-brand-teal hover:underline'
                            aria-label='View FAR/DFARS mapping documentation'
                          >
                            <ExternalLink className='w-3 h-3' />
                          </a>
                        )}
                      </div>
                      <p className='font-medium'>{mapping.title}</p>
                      <p className='text-muted-foreground'>
                        {mapping.description}
                      </p>
                    </div>
                  ))}
                </div>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        {lastAuditType && (
          <Badge className='bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400 text-xs'>
            {lastAuditType}
          </Badge>
        )}
      </div>
      <div className='text-2xl mt-2 mb-1 text-brand-blue dark:text-white'>
        {value}
      </div>
      {change && <div className={`text-sm ${getTrendColor()}`}>{change}</div>}
    </Card>
  );
}
