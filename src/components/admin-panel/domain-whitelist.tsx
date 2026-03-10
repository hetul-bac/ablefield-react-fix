import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Trash2, Globe, CheckCircle2, XCircle } from "lucide-react";

interface DomainEntry {
  id: string;
  domain: string;
  status: "active" | "inactive";
  addedBy: string;
  addedDate: string;
  description: string;
}

const domains: DomainEntry[] = [
  {
    id: "1",
    domain: "example.com",
    status: "active",
    addedBy: "Admin User",
    addedDate: "2025-08-15",
    description: "Primary corporate domain",
  },
  {
    id: "2",
    domain: "acme-corp.com",
    status: "active",
    addedBy: "Admin User",
    addedDate: "2025-09-22",
    description: "Partner organization domain",
  },
  {
    id: "3",
    domain: "contractors.example.com",
    status: "active",
    addedBy: "Sarah Johnson",
    addedDate: "2025-11-10",
    description: "Contractor access subdomain",
  },
  {
    id: "4",
    domain: "old-domain.com",
    status: "inactive",
    addedBy: "Admin User",
    addedDate: "2024-03-05",
    description: "Legacy domain (deprecated)",
  },
];

export function DomainWhitelist() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Domain Whitelist</h2>
          <p className="mt-1 text-sm text-gray-600">
            Control which email domains can access your platform
          </p>
        </div>
      </div>

      {/* Settings Card */}
      <Card className="p-6">
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold">Whitelist Settings</h3>
            <p className="text-sm text-gray-600">
              Configure domain-based access controls
            </p>
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label className="text-base">Enable Domain Whitelist</Label>
              <p className="text-sm text-gray-600">
                Only allow users with whitelisted email domains to register
              </p>
            </div>
            <Switch defaultChecked />
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label className="text-base">Auto-Approve Whitelisted Users</Label>
              <p className="text-sm text-gray-600">
                Automatically approve registrations from whitelisted domains
              </p>
            </div>
            <Switch defaultChecked />
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label className="text-base">Block Non-Whitelisted Domains</Label>
              <p className="text-sm text-gray-600">
                Prevent users from non-whitelisted domains from registering
              </p>
            </div>
            <Switch />
          </div>
        </div>
      </Card>

      {/* Add Domain Card */}
      <Card className="p-6">
        <h3 className="mb-4 text-lg font-semibold">Add New Domain</h3>
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Globe className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input placeholder="Enter domain (e.g., example.com)" className="pl-10" />
          </div>
          <Input placeholder="Description (optional)" className="flex-1" />
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Plus className="mr-2 h-4 w-4" />
            Add Domain
          </Button>
        </div>
      </Card>

      {/* Domains List */}
      <Card className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">Whitelisted Domains</h3>
            <p className="text-sm text-gray-600">
              {domains.filter((d) => d.status === "active").length} active domains
            </p>
          </div>
        </div>

        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Domain</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Added By</TableHead>
                <TableHead>Added Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {domains.map((domain) => (
                <TableRow key={domain.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Globe className="h-4 w-4 text-gray-400" />
                      <span className="font-mono font-medium">
                        {domain.domain}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-gray-600">
                    {domain.description}
                  </TableCell>
                  <TableCell>
                    {domain.status === "active" ? (
                      <Badge className="bg-green-100 text-green-800">
                        <CheckCircle2 className="mr-1 h-3 w-3" />
                        Active
                      </Badge>
                    ) : (
                      <Badge className="bg-gray-100 text-gray-800">
                        <XCircle className="mr-1 h-3 w-3" />
                        Inactive
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-sm">{domain.addedBy}</TableCell>
                  <TableCell className="text-sm">{domain.addedDate}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={
                          domain.status === "active"
                            ? "Deactivate domain"
                            : "Activate domain"
                        }
                      >
                        {domain.status === "active" ? "Deactivate" : "Activate"}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600"
                        aria-label={`Remove domain ${domain.domain}`}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden />
                      </Button>
                    </div>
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
