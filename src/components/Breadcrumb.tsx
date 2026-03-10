import { ChevronRight, Home } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "./ui/utils";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumb({ items, className }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className={cn("flex items-center space-x-1", className)}>
      <ol className="flex items-center space-x-1 text-sm" aria-label="Breadcrumb navigation"><li>
          <Link
            to="/"
            className="text-muted-foreground hover:text-brand-blue transition-colors"
            aria-label="Home"
          >
            <Home className="h-4 w-4" />
          </Link>
        </li>{items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`breadcrumb-${index}`} className="flex items-center space-x-1">
              <ChevronRight className="h-4 w-4 text-muted-foreground/60" />
              {isLast || !item.href ? (
                <span
                  className={cn(
                    "text-muted-foreground",
                    isLast && "text-foreground"
                  )}
                  aria-current={isLast ? "page" : undefined}
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  to={item.href}
                  className="text-muted-foreground hover:text-brand-blue transition-colors"
                >
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}</ol>
    </nav>
  );
}
