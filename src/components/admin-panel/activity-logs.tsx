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
import { Search, Filter, Download, FileText, AlertCircle, CheckCircle, Info } from "lucide-react";

interface ActivityLog {
  id: string;
  timestamp: string;
  level: "info" | "warning" | "error" | "success";
  source: string;
  message: string;
  user?: string;
  ipAddress?: string;
}

const logs: ActivityLog[] = [
  {
    id: "1",
    timestamp: "2026-02-20 14:32:15.234",
    level: "info",
    source: "API Gateway",
    message: "User authentication successful",
    user: "sarah.johnson@example.com",
    ipAddress: "192.168.1.100",
  },
  {
    id: "2",
    timestamp: "2026-02-20 14:31:58.112",
    level: "warning",
    source: "Rate Limiter",
    message: "Rate limit threshold reached - 90% of limit",
    user: "michael.chen@example.com",
    ipAddress: "10.0.0.245",
  },
  {
    id: "3",
    timestamp: "2026-02-20 14:30:42.789",
    level: "error",
    source: "Database",
    message: "Connection timeout after 30s",
    ipAddress: "172.16.0.89",
  },
  {
    id: "4",
    timestamp: "2026-02-20 14:29:15.456",
    level: "success",
    source: "Payment Service",
    message: "Payment processed successfully - $299.00",
    user: "james.brown@example.com",
  },
  {
    id: "5",
    timestamp: "2026-02-20 14:28:03.321",
    level: "info",
    source: "File Upload",
    message: "File uploaded: document.pdf (2.4 MB)",
    user: "olivia.davis@example.com",
    ipAddress: "10.1.1.123",
  },
  {
    id: "6",
    timestamp: "2026-02-20 14:27:44.892",
    level: "warning",
    source: "Security",
    message: "Multiple login attempts detected",
    user: "emma.williams@example.com",
    ipAddress: "203.0.113.42",
  },
  {
    id: "7",
    timestamp: "2026-02-20 14:26:22.567",
    level: "error",
    source: "Email Service",
    message: "Failed to send email - SMTP connection refused",
  },
  {
    id: "8",
    timestamp: "2026-02-20 14:25:11.234",
    level: "info",
    source: "Cron Job",
    message: "Daily backup completed successfully",
  },
];

const levelConfig = {
  info: {
    icon: Info,
    color: "bg-blue-100 text-blue-800",
    dotColor: "bg-blue-500",
  },
  warning: {
    icon: AlertCircle,
    color: "bg-yellow-100 text-yellow-800",
    dotColor: "bg-yellow-500",
  },
  error: {
    icon: AlertCircle,
    color: "bg-red-100 text-red-800",
    dotColor: "bg-red-500",
  },
  success: {
    icon: CheckCircle,
    color: "bg-green-100 text-green-800",
    dotColor: "bg-green-500",
  },
};

export function ActivityLogs() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Activity Logs</h2>
          <p className="mt-1 text-sm text-gray-600">
            System and application activity logs
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button variant="outline">
            <Filter className="mr-2 h-4 w-4" />
            Filter
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-blue-500"></div>
            <div>
              <p className="text-2xl font-bold">1,247</p>
              <p className="text-sm text-gray-600">Info</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-green-500"></div>
            <div>
              <p className="text-2xl font-bold">892</p>
              <p className="text-sm text-gray-600">Success</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
            <div>
              <p className="text-2xl font-bold">43</p>
              <p className="text-sm text-gray-600">Warning</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-red-500"></div>
            <div>
              <p className="text-2xl font-bold">12</p>
              <p className="text-sm text-gray-600">Error</p>
            </div>
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <div className="mb-4 flex items-center gap-4">
          <div className="relative flex-1 flex items-center">
            <Search className="absolute left-3 h-4 w-4 text-gray-400 pointer-events-none" />
            <Input
              placeholder="Search logs by message, source, or user..."
              className="pl-10"
            />
          </div>
        </div>

        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>Level</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Message</TableHead>
                <TableHead>User</TableHead>
                <TableHead>IP Address</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((log) => {
                const config = levelConfig[log.level];
                const Icon = config.icon;
                return (
                  <TableRow key={log.id}>
                    <TableCell className="font-mono text-xs">
                      {log.timestamp}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={config.color}>
                        <Icon className="mr-1 h-3 w-3" />
                        {log.level}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium text-sm">
                      {log.source}
                    </TableCell>
                    <TableCell className="max-w-md text-sm">
                      {log.message}
                    </TableCell>
                    <TableCell className="text-sm text-gray-600">
                      {log.user || "-"}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-gray-600">
                      {log.ipAddress || "-"}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
