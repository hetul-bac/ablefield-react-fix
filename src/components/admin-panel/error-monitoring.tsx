import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, XCircle, AlertTriangle } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Error {
  id: string;
  type: "critical" | "error" | "warning";
  message: string;
  count: number;
  lastOccurred: string;
  endpoint?: string;
}

const errors: Error[] = [
  {
    id: "1",
    type: "critical",
    message: "Database connection timeout",
    count: 3,
    lastOccurred: "5 minutes ago",
    endpoint: "/api/v1/users",
  },
  {
    id: "2",
    type: "error",
    message: "Authentication token expired",
    count: 12,
    lastOccurred: "8 minutes ago",
    endpoint: "/api/v1/auth/verify",
  },
  {
    id: "3",
    type: "warning",
    message: "High memory usage detected",
    count: 1,
    lastOccurred: "15 minutes ago",
    endpoint: "System",
  },
  {
    id: "4",
    type: "error",
    message: "Failed to upload file: Size exceeds limit",
    count: 7,
    lastOccurred: "22 minutes ago",
    endpoint: "/api/v1/upload",
  },
  {
    id: "5",
    type: "critical",
    message: "Payment processing failed",
    count: 2,
    lastOccurred: "35 minutes ago",
    endpoint: "/api/v1/payments/process",
  },
  {
    id: "6",
    type: "warning",
    message: "SSL certificate expires in 7 days",
    count: 1,
    lastOccurred: "1 hour ago",
    endpoint: "System",
  },
];

const errorConfig = {
  critical: {
    icon: XCircle,
    color: "text-red-600",
    bgColor: "bg-red-100",
    textColor: "text-red-800",
  },
  error: {
    icon: AlertCircle,
    color: "text-orange-600",
    bgColor: "bg-orange-100",
    textColor: "text-orange-800",
  },
  warning: {
    icon: AlertTriangle,
    color: "text-yellow-600",
    bgColor: "bg-yellow-100",
    textColor: "text-yellow-800",
  },
};

export function ErrorMonitoring() {
  return (
    <Card className="p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold">Error Monitoring</h3>
        <p className="text-sm text-gray-600">Recent errors and warnings</p>
      </div>
      <ScrollArea className="h-[400px] pr-4">
        <div className="space-y-3">
          {errors.map((error) => {
            const config = errorConfig[error.type];
            const Icon = config.icon;
            return (
              <div
                key={error.id}
                className="flex items-start gap-3 rounded-lg border border-gray-200 p-4 transition-colors hover:bg-gray-50"
              >
                <div className={`mt-0.5 ${config.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-medium">{error.message}</p>
                    <Badge
                      variant="secondary"
                      className={`${config.bgColor} ${config.textColor} whitespace-nowrap`}
                    >
                      {error.type.toUpperCase()}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <span>Count: {error.count}</span>
                    <span>•</span>
                    <span>{error.lastOccurred}</span>
                  </div>
                  {error.endpoint && (
                    <code className="block rounded bg-gray-100 px-2 py-1 text-xs">
                      {error.endpoint}
                    </code>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </Card>
  );
}
