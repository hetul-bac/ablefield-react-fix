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
import { Search, Download, FileText, Shield } from "lucide-react";

interface AuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  resource: string;
  changes?: string;
  ipAddress: string;
  status: "success" | "failed";
}

const auditTrail: AuditEntry[] = [
  {
    id: "1",
    timestamp: "2026-02-20 14:32:15",
    actor: "admin@example.com",
    action: "Updated user role",
    resource: "User: sarah.johnson@example.com",
    changes: "Role: User → Admin",
    ipAddress: "192.168.1.1",
    status: "success",
  },
  {
    id: "2",
    timestamp: "2026-02-20 14:25:42",
    actor: "admin@example.com",
    action: "Added domain to whitelist",
    resource: "Domain: acme-corp.com",
    ipAddress: "192.168.1.1",
    status: "success",
  },
  {
    id: "3",
    timestamp: "2026-02-20 14:18:33",
    actor: "sarah.johnson@example.com",
    action: "Attempted to delete user",
    resource: "User: michael.chen@example.com",
    ipAddress: "192.168.1.100",
    status: "failed",
  },
  {
    id: "4",
    timestamp: "2026-02-20 14:10:22",
    actor: "admin@example.com",
    action: "Reset user password",
    resource: "User: emma.williams@example.com",
    ipAddress: "192.168.1.1",
    status: "success",
  },
  {
    id: "5",
    timestamp: "2026-02-20 14:05:11",
    actor: "michael.chen@example.com",
    action: "Updated platform settings",
    resource: "Settings: Email configuration",
    changes: "SMTP host updated",
    ipAddress: "10.0.0.245",
    status: "success",
  },
  {
    id: "6",
    timestamp: "2026-02-20 13:58:44",
    actor: "admin@example.com",
    action: "Suspended user account",
    resource: "User: david.thompson@example.com",
    changes: "Status: Active → Suspended",
    ipAddress: "192.168.1.1",
    status: "success",
  },
  {
    id: "7",
    timestamp: "2026-02-20 13:45:22",
    actor: "admin@example.com",
    action: "Created API key",
    resource: "API Key: Production Key #47",
    ipAddress: "192.168.1.1",
    status: "success",
  },
];

export function AuditTrail() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Audit Trail</h2>
          <p className="mt-1 text-sm text-gray-600">
            Complete audit log of administrative actions
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export Audit Log
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
              <FileText className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold">{auditTrail.length}</p>
              <p className="text-sm text-gray-600">Total Actions</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-100 p-3 text-green-600">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {auditTrail.filter((a) => a.status === "success").length}
              </p>
              <p className="text-sm text-gray-600">Successful</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-red-100 p-3 text-red-600">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {auditTrail.filter((a) => a.status === "failed").length}
              </p>
              <p className="text-sm text-gray-600">Failed</p>
            </div>
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <div className="mb-4 flex items-center gap-4">
          <div className="relative flex-1 flex items-center">
            <Search className="absolute left-3 h-4 w-4 text-gray-400 pointer-events-none" />
            <Input
              placeholder="Search audit trail by actor, action, or resource..."
              className="pl-10"
            />
          </div>
          <Button variant="outline">Filter</Button>
        </div>

        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>Actor</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Resource</TableHead>
                <TableHead>Changes</TableHead>
                <TableHead>IP Address</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {auditTrail.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="font-mono text-xs">
                    {entry.timestamp}
                  </TableCell>
                  <TableCell className="font-medium text-sm">
                    {entry.actor}
                  </TableCell>
                  <TableCell className="text-sm">{entry.action}</TableCell>
                  <TableCell className="text-sm text-gray-600">
                    {entry.resource}
                  </TableCell>
                  <TableCell className="text-sm text-gray-600">
                    {entry.changes || "-"}
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {entry.ipAddress}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className={
                        entry.status === "success"
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }
                    >
                      {entry.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
