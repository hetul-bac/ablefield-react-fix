import { LucideIcon, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Card } from "../ui/card";

interface ReportWidgetProps {
  title: string;
  icon: LucideIcon;
  children: React.ReactNode;
  cta?: {
    text: string;
    route: string;
  };
}

export function ReportWidget({
  title,
  icon: Icon,
  children,
  cta,
}: ReportWidgetProps) {
  const navigate = useNavigate();

  return (
    <Card className='flex flex-col p-6 rounded-xl border bg-card hover:shadow-md transition-all duration-200 hover:border-brand-teal/50 h-full'>
      {/* Header */}
      <div className='flex items-center gap-2 mb-4 shrink-0'>
        <Icon className='w-5 h-5 text-brand-teal' />
        <h3 className='text-lg text-brand-blue dark:text-white'>{title}</h3>
      </div>

      {/* Content */}
      <div className='flex-1 min-h-0 mb-4'>{children}</div>

      {/* CTA - pinned to bottom so all cards align */}
      {cta && (
        <button
          onClick={() => navigate(cta.route)}
          className='shrink-0 text-brand-teal hover:text-brand-teal/80 flex items-center gap-2 text-sm font-medium group'
          aria-label={cta.text + " button"}
          aria-describedby={cta.text + " button"}
        >
          {cta.text}
          <ArrowRight className='w-4 h-4 group-hover:translate-x-1 transition-transform' />
        </button>
      )}
    </Card>
  );
}
