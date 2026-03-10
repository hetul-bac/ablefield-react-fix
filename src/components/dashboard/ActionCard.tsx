import { LucideIcon, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Card } from "../ui/card";
import { Button } from "../ui/button";

interface ActionCardProps {
  title: string;
  description: string;
  icon?: LucideIcon;
  route: string;
  buttonText: string;
  colors: {
    background: string;
    icon: string;
    button: string;
  };
  customContent?: React.ReactNode;
}

export function ActionCard({
  title,
  description,
  icon: Icon,
  route,
  buttonText,
  colors,
  customContent,
}: ActionCardProps) {
  const navigate = useNavigate();

  return (
    <Card className="p-6 rounded-xl border bg-card hover:shadow-xl transition-all duration-200 hover:scale-[1.03] group">
      <div className="space-y-4">
        {/* Icon or Custom Content */}
        {customContent ? (
          customContent
        ) : Icon ? (
          <div
            className={`w-16 h-16 rounded-full ${colors.background} flex items-center justify-center group-hover:scale-110 transition-transform`}
          >
            <Icon className={`w-8 h-8 ${colors.icon}`} />
          </div>
        ) : null}

        {/* Title & Description */}
        <div>
          <h3 className="text-xl mb-2 text-brand-blue dark:text-white">
            {title}
          </h3>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>

        {/* Button */}
        <Button
          onClick={() => navigate(route)}
          className={`w-full ${colors.button} text-white flex items-center justify-center gap-2 group-hover:gap-3 transition-all`}
          aria-label={buttonText || title || "Go"}
        >
          {buttonText}
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Button>
      </div>
    </Card>
  );
}
