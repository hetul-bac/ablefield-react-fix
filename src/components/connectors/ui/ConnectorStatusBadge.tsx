import { Badge } from "../../ui/badge";
import { statusBadgeConfig } from "../data";

interface ConnectorStatusBadgeProps {
  type: string;
}

export function ConnectorStatusBadge({ type }: ConnectorStatusBadgeProps) {
  const normalizedType = type?.toLowerCase() || "";
  const { label, icon, className } = statusBadgeConfig[normalizedType] || {
    label: type,
    className:
      "bg-gray-100 text-gray-700 border-gray-300 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700",
  };

  return (
    <Badge className={`text-xs border ${className}`}>
      {icon && `${icon} `}
      {label}
    </Badge>
  );
}
