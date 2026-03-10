import { ReactNode } from "react";
import { cn } from "./ui/utils";

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  breadcrumb?: ReactNode;
  tabs?: ReactNode;
  className?: string;
  /**
   * Show border bottom - defaults to true
   */
  bordered?: boolean;
  icon?: ReactNode;
}

export function PageHeader({
  title,
  description,
  breadcrumb,
  actions,
  tabs,
  className,
  bordered = true,
  icon,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        "w-full bg-background mb-6",
        bordered && "border-b",
        className
      )}
    >
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
        {/* Breadcrumb */}
        {breadcrumb && <div className='pt-4 pb-2'>{breadcrumb}</div>}

        {/* Title Section */}
        <div className={cn("py-6", breadcrumb && "pt-2")}>
          <div className='flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between'>
            {/* Title and Description */}
            <div className='space-y-2 flex-1 min-w-0'>
              <h1 className='text-3xl text-brand-blue dark:text-white'>
                {icon && <span className='mr-2'>{icon}</span>}
                {title}
              </h1>
              {description && (
                <p className='text-muted-foreground'>{description}</p>
              )}

              {/* Tabs - placed after description inside title section */}
              {tabs && <div className='pt-4'>{tabs}</div>}
            </div>

            {/* Action Buttons */}
            {actions && (
              <div className='flex items-center gap-2 sm:gap-3 flex-shrink-0 flex-wrap sm:flex-nowrap'>
                {actions}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
