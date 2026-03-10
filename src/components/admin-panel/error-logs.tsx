import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Search, Download, XCircle, AlertTriangle, AlertCircle } from "lucide-react";

interface ErrorLog {
  id: string;
  timestamp: string;
  severity: "critical" | "error" | "warning";
  errorCode: string;
  message: string;
  endpoint: string;
  stackTrace?: string;
  occurrences: number;
}

const errorLogs: ErrorLog[] = [
  {
    id: "1",
    timestamp: "2026-02-20 14:30:42",
    severity: "critical",
    errorCode: "DB_TIMEOUT",
    message: "Database connection timeout",
    endpoint: "/api/v1/users",
    occurrences: 3,
    stackTrace: "at DatabaseConnector.connect (db.js:45)",
  },
  {
    id: "2",
    timestamp: "2026-02-20 14:25:18",
    severity: "error",
    errorCode: "AUTH_FAILED",
    message: "Authentication token validation failed",
    endpoint: "/api/v1/auth/verify",
    occurrences: 12,
  },
  {
    id: "3",
    timestamp: "2026-02-20 14:20:55",
    severity: "warning",
    errorCode: "RATE_LIMIT",
    message: "API rate limit exceeded",
    endpoint: "/api/v1/search",
    occurrences: 45,
  },
  {
    id: "4",
    timestamp: "2026-02-20 14:15:33",
    severity: "error",
    errorCode: "FILE_UPLOAD",
    message: "File upload failed - size exceeds maximum",
    endpoint: "/api/v1/upload",
    occurrences: 7,
  },
  {
    id: "5",
    timestamp: "2026-02-20 14:10:21",
    severity: "critical",
    errorCode: "PAYMENT_ERROR",
    message: "Payment gateway timeout",
    endpoint: "/api/v1/payments/process",
    occurrences: 2,
  },
  {
    id: "6",
    timestamp: "2026-02-20 14:05:44",
    severity: "warning",
    errorCode: "CACHE_MISS",
    message: "Cache lookup failed, falling back to database",
    endpoint: "/api/v1/products",
    occurrences: 23,
  },
];

const severityConfig = {
  critical: {
    icon: XCircle,
    color: "bg-red-100 text-red-800 border-red-200",
    badge: "bg-red-600 text-white",
  },
  error: {
    icon: AlertCircle,
    color: "bg-orange-100 text-orange-800 border-orange-200",
    badge: "bg-orange-600 text-white",
  },
  warning: {
    icon: AlertTriangle,
    color: "bg-yellow-100 text-yellow-800 border-yellow-200",
    badge: "bg-yellow-600 text-white",
  },
};

export function ErrorLogs() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Error Logs</h2>
          <p className="mt-1 text-sm text-gray-600">
            System errors and exceptions
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-red-100 p-3 text-red-600">
              <XCircle className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {errorLogs.filter((e) => e.severity === "critical").length}
              </p>
              <p className="text-sm text-gray-600">Critical Errors</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-orange-100 p-3 text-orange-600">
              <AlertCircle className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {errorLogs.filter((e) => e.severity === "error").length}
              </p>
              <p className="text-sm text-gray-600">Errors</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-yellow-100 p-3 text-yellow-600">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {errorLogs.filter((e) => e.severity === "warning").length}
              </p>
              <p className="text-sm text-gray-600">Warnings</p>
            </div>
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <div className="mb-4 flex items-center gap-4">
          <div className="relative flex-1 flex items-center">
            <Search className="absolute left-3 h-4 w-4 text-gray-400 pointer-events-none" />
            <Input
              placeholder="Search errors by code or message..."
              className="pl-10"
            />
          </div>
          <Button variant="outline">Filter by Severity</Button>
        </div>

        <div className="space-y-3">
          {errorLogs.map((error) => {
            const config = severityConfig[error.severity];
            const Icon = config.icon;
            return (
              <Card
                key={error.id}
                className={`border-2 p-4 ${config.color}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <Icon className="mt-1 h-5 w-5" />
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge className={config.badge}>
                          {error.severity.toUpperCase()}
                        </Badge>
                        <Badge variant="outline" className="font-mono text-xs">
                          {error.errorCode}
                        </Badge>
                        <Badge variant="secondary">
                          {error.occurrences} occurrences
                        </Badge>
                      </div>
                      <p className="font-semibold">{error.message}</p>
                      <div className="flex items-center gap-4 text-sm">
                        <code className="rounded bg-black/10 px-2 py-1">
                          {error.endpoint}
                        </code>
                        <span className="text-xs opacity-75">
                          {error.timestamp}
                        </span>
                      </div>
                      {error.stackTrace && (
                        <details className="text-xs opacity-75">
                          <summary className="cursor-pointer hover:underline">
                            Stack trace
                          </summary>
                          <pre className="mt-2 rounded bg-black/10 p-2 overflow-x-auto">
                            {error.stackTrace}
                          </pre>
                        </details>
                      )}
                    </div>
                  </div>
                  <Button variant="ghost" size="sm">
                    Details
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
