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
import { Key, Copy, Plus, Trash2, Eye, EyeOff } from "lucide-react";
import { useState } from "react";

interface ApiKey {
  id: string;
  name: string;
  key: string;
  scope: string[];
  createdBy: string;
  createdDate: string;
  lastUsed: string;
  status: "active" | "revoked";
}

const apiKeys: ApiKey[] = [
  {
    id: "1",
    name: "Production API Key",
    key: "sk_live_51K3w...xY9z",
    scope: ["read", "write"],
    createdBy: "Admin User",
    createdDate: "2025-08-15",
    lastUsed: "2026-02-20 14:25:33",
    status: "active",
  },
  {
    id: "2",
    name: "Development Key",
    key: "sk_test_4eC39...HqLy",
    scope: ["read"],
    createdBy: "Michael Chen",
    createdDate: "2025-11-22",
    lastUsed: "2026-02-20 13:18:42",
    status: "active",
  },
  {
    id: "3",
    name: "Mobile App Key",
    key: "sk_live_9fX2m...kT8w",
    scope: ["read", "write", "admin"],
    createdBy: "Sarah Johnson",
    createdDate: "2026-01-10",
    lastUsed: "2026-02-20 14:30:11",
    status: "active",
  },
  {
    id: "4",
    name: "Legacy Integration",
    key: "sk_live_7dW5n...pQ3v",
    scope: ["read"],
    createdBy: "Admin User",
    createdDate: "2024-03-05",
    lastUsed: "2026-01-15 09:22:14",
    status: "revoked",
  },
];

export function ApiKeys() {
  const [visibleKeys, setVisibleKeys] = useState<string[]>([]);

  const toggleKeyVisibility = (keyId: string) => {
    setVisibleKeys((prev) =>
      prev.includes(keyId)
        ? prev.filter((id) => id !== keyId)
        : [...prev, keyId]
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">API Keys</h2>
          <p className="mt-1 text-sm text-gray-600">
            Manage API keys and access tokens
          </p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Plus className="mr-2 h-4 w-4" />
          Create API Key
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
              <Key className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {apiKeys.filter((k) => k.status === "active").length}
              </p>
              <p className="text-sm text-gray-600">Active Keys</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-red-100 p-3 text-red-600">
              <Key className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {apiKeys.filter((k) => k.status === "revoked").length}
              </p>
              <p className="text-sm text-gray-600">Revoked Keys</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-100 p-3 text-green-600">
              <Key className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold">24.5K</p>
              <p className="text-sm text-gray-600">Requests Today</p>
            </div>
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <div className="mb-4">
          <h3 className="text-lg font-semibold">API Key Management</h3>
          <p className="text-sm text-gray-600">
            View and manage your API keys
          </p>
        </div>

        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Key</TableHead>
                <TableHead>Scope</TableHead>
                <TableHead>Created By</TableHead>
                <TableHead>Last Used</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {apiKeys.map((apiKey) => {
                const isVisible = visibleKeys.includes(apiKey.id);
                return (
                  <TableRow key={apiKey.id}>
                    <TableCell className="font-medium">{apiKey.name}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <code className="rounded bg-gray-100 px-2 py-1 text-xs font-mono">
                          {isVisible ? apiKey.key : "••••••••••••••"}
                        </code>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleKeyVisibility(apiKey.id)}
                          aria-label={isVisible ? "Hide API key" : "Show API key"}
                        >
                          {isVisible ? (
                            <EyeOff className="h-4 w-4" aria-hidden />
                          ) : (
                            <Eye className="h-4 w-4" aria-hidden />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Copy API key ${apiKey.name}`}
                        >
                          <Copy className="h-4 w-4" aria-hidden />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {apiKey.scope.map((s, i) => (
                          <Badge
                            key={i}
                            variant="secondary"
                            className="bg-blue-100 text-blue-800 text-xs"
                          >
                            {s}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">
                      {apiKey.createdBy}
                    </TableCell>
                    <TableCell className="text-sm">
                      {apiKey.lastUsed}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={
                          apiKey.status === "active"
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-800"
                        }
                      >
                        {apiKey.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Edit API key ${apiKey.name}`}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-600"
                          aria-label={`Delete API key ${apiKey.name}`}
                        >
                          <Trash2 className="h-4 w-4" aria-hidden />
                        </Button>
                      </div>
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
