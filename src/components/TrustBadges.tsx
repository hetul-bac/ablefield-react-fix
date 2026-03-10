import { Badge } from "./ui/badge";
import { Shield, CheckCircle, Award, Lock } from "lucide-react";

interface TrustBadgesProps {
  variant?: "default" | "compact" | "detailed" | "inline";
  layout?: "horizontal" | "grid";
}

export function TrustBadges({
  variant = "default",
  layout = "horizontal",
}: TrustBadgesProps) {
  const badges = [
    {
      name: "FedRAMP",
      level: "Authorized",
      icon: <Shield className='w-5 h-5' />,
      color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
      description: "Federal Risk and Authorization Management Program",
    },
    {
      name: "SOC 2 Type II",
      level: "Certified",
      icon: <CheckCircle className='w-5 h-5' />,
      color:
        "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
      description: "Security, Availability, and Confidentiality",
    },
    {
      name: "WCAG 2.1 AA",
      level: "Compliant",
      icon: <Award className='w-5 h-5' />,
      color:
        "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",
      description: "Web Content Accessibility Guidelines",
    },
    {
      name: "ISO 27001",
      level: "Certified",
      icon: <Lock className='w-5 h-5' />,
      color:
        "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300",
      description: "Information Security Management",
    },
  ];

  // Inline variant - single line with text and badges
  if (variant === "inline") {
    return (
      <div className='flex items-center justify-center gap-4 flex-wrap'>
        <span className='text-sm text-muted-foreground'>
          Enterprise-grade security and compliance
        </span>
        <div className='flex items-center gap-2'>
          {badges.map((badge) => (
            <Badge
              key={badge.name}
              className={`${badge.color} border-0 text-xs`}
            >
              {badge.name}
            </Badge>
          ))}
        </div>
      </div>
    );
  }

  if (variant === "compact") {
    return (
      <div
        className={`flex ${
          layout === "horizontal" ? "flex-wrap gap-2" : "grid grid-cols-2 gap-2"
        }`}
      >
        {badges.map((badge) => (
          <Badge key={badge.name} className={`${badge.color} border-0 text-xs`}>
            {badge.name}
          </Badge>
        ))}
      </div>
    );
  }

  if (variant === "detailed") {
    return (
      <div
        className={`${
          layout === "horizontal"
            ? "flex flex-wrap gap-4"
            : "grid grid-cols-1 sm:grid-cols-2 gap-4"
        }`}
      >
        {badges.map((badge) => (
          <div
            key={badge.name}
            className='flex items-center gap-3 p-3 rounded-lg border bg-white dark:bg-[oklch(0.205_0_0)]'
          >
            <div
              className={`w-10 h-10 rounded-full ${badge.color} flex items-center justify-center flex-shrink-0`}
            >
              {badge.icon}
            </div>
            <div className='flex-1 min-w-0'>
              <p className='font-medium text-sm'>{badge.name}</p>
              <p className='text-xs text-muted-foreground truncate'>
                {badge.description}
              </p>
            </div>
            <Badge variant='outline' className='text-xs whitespace-nowrap'>
              {badge.level}
            </Badge>
          </div>
        ))}
      </div>
    );
  }

  // Default variant
  return (
    <div
      className={`${
        layout === "horizontal"
          ? "flex flex-wrap gap-3"
          : "grid grid-cols-2 sm:grid-cols-4 gap-3"
      }`}
    >
      {badges.map((badge) => (
        <div
          key={badge.name}
          className='flex items-center gap-2 p-2 rounded-lg border bg-white dark:bg-[oklch(0.205_0_0)]'
        >
          <div
            className={`w-8 h-8 rounded-full ${badge.color} flex items-center justify-center flex-shrink-0`}
          >
            {badge.icon}
          </div>
          <div className='flex-1 min-w-0'>
            <p className='text-xs truncate'>{badge.name}</p>
            <p className='text-xs text-muted-foreground'>{badge.level}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
