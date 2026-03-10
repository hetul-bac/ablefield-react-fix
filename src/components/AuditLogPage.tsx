import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Download,
  Filter,
  Calendar,
  User,
  Shield,
  Database,
  CreditCard,
  Settings,
  Activity,
  CheckCircle2,
  XCircle,
  AlertCircle,
  FileText,
} from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Label } from "./ui/label";
import { toast } from "sonner@2.0.3";
import {
  getAuditLogs,
  filterAuditLogs,
  exportAuditLogsToCSV,
  exportAuditLogsToJSON,
  type AuditLogEntry,
  type AuditAction,
  type AuditResource,
} from "../lib/audit-logger";

const actionCategories: Record<string, AuditAction[]> = {
  "User Management": [
    "user.created",
    "user.deleted",
    "user.updated",
    "user.role.changed",
    "user.status.changed",
    "user.team.assigned",
    "user.bulk.upload",
    "user.bulk.role.change",
    "user.bulk.deactivate",
  ],
  "Team Management": [
    "team.created",
    "team.updated",
    "team.deleted",
    "team.archived",
    "team.member.added",
    "team.member.removed",
    "team.visibility.changed",
  ],
  "Connector Management": [
    "connector.configured",
    "connector.connected",
    "connector.disconnected",
    "connector.credentials.updated",
    "connector.tested",
    "connector.schedule.updated",
  ],
  "Billing & Seats": [
    "billing.plan.upgraded",
    "billing.plan.downgraded",
    "billing.seats.added",
    "billing.seats.removed",
    "billing.trial.allocated",
  ],
  "PHI & Data Policy": [
    "phi.unmasked",
    "phi.policy.updated",
    "phi.access.granted",
    "phi.access.revoked",
    "retention.policy.updated",
  ],
  System: [
    "settings.updated",
    "feature.flag.toggled",
    "export.data",
    "login.success",
    "login.failed",
    "logout",
  ],
};

const resourceIcons: Record<AuditResource, React.ReactNode> = {
  user: <User className="h-4 w-4" />,
  team: <Shield className="h-4 w-4" />,
  connector: <Database className="h-4 w-4" />,
  billing: <CreditCard className="h-4 w-4" />,
  phi: <FileText className="h-4 w-4" />,
  retention: <Calendar className="h-4 w-4" />,
  settings: <Settings className="h-4 w-4" />,
  system: <Activity className="h-4 w-4" />,
};

const statusConfig = {
  success: {
    icon: <CheckCircle2 className="h-4 w-4" />,
    color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
  },
  failed: {
    icon: <XCircle className="h-4 w-4" />,
    color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
  },
  warning: {
    icon: <AlertCircle className="h-4 w-4" />,
    color: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300",
  },
};

export default function AuditLogPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [userFilter, setUserFilter] = useState("all");
  const [actionFilter, setActionFilter] = useState("all");
  const [resourceFilter, setResourceFilter] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Get all logs
  const allLogs = getAuditLogs();

  // Apply filters
  const filteredLogs = useMemo(() => {
    return filterAuditLogs({
      user: userFilter !== "all" ? userFilter : undefined,
      action: actionFilter !== "all" ? actionFilter : undefined,
      resource: resourceFilter !== "all" ? resourceFilter : undefined,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      search: searchQuery || undefined,
    });
  }, [searchQuery, userFilter, actionFilter, resourceFilter, startDate, endDate]);

  // Get unique users for filter
  const uniqueUsers = useMemo(() => {
    const users = new Map();
    allLogs.forEach((log) => {
      if (!users.has(log.user.id)) {
        users.set(log.user.id, log.user);
      }
    });
    return Array.from(users.values());
  }, [allLogs]);

  // Stats
  const stats = useMemo(() => {
    const last24h = allLogs.filter(
      (log) =>
        new Date(log.timestamp) > new Date(Date.now() - 24 * 60 * 60 * 1000)
    );
    return {
      total: allLogs.length,
      last24h: last24h.length,
      success: allLogs.filter((l) => l.status === "success").length,
      failed: allLogs.filter((l) => l.status === "failed").length,
    };
  }, [allLogs]);

  const handleExportCSV = () => {
    const csv = exportAuditLogsToCSV(filteredLogs);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `audit-logs-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("Audit logs exported to CSV");
  };

  const handleExportJSON = () => {
    const json = exportAuditLogsToJSON(filteredLogs);
    const blob = new Blob([json], { type: "application/json" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `audit-logs-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("Audit logs exported to JSON");
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    setUserFilter("all");
    setActionFilter("all");
    setResourceFilter("all");
    setStartDate("");
    setEndDate("");
    toast.success("Filters cleared");
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
    
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatActionLabel = (action: string) => {
    return action
      .split(".")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl lg:text-4xl text-brand-blue dark:text-white mb-2">
            Audit Log
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Track all administrative actions, user activities, and system events
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={handleExportJSON}
            className="border-brand-teal text-brand-teal hover:bg-brand-teal hover:text-white"
          >
            <Download className="h-4 w-4 mr-2" />
            Export JSON
          </Button>
          <Button
            variant="outline"
            onClick={handleExportCSV}
            className="border-brand-teal text-brand-teal hover:bg-brand-teal hover:text-white"
          >
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                Total Events
              </p>
              <p className="text-3xl text-brand-blue dark:text-white">
                {stats.total}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-brand-teal/10 dark:bg-brand-teal/20">
              <Activity className="h-5 w-5 text-brand-teal" />
            </div>
          </div>
        </Card>

        <Card className="p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                Last 24 Hours
              </p>
              <p className="text-3xl text-brand-blue dark:text-white">
                {stats.last24h}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900/20">
              <Calendar className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </Card>

        <Card className="p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                Successful
              </p>
              <p className="text-3xl text-brand-blue dark:text-white">
                {stats.success}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900/20">
              <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </Card>

        <Card className="p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                Failed
              </p>
              <p className="text-3xl text-brand-blue dark:text-white">
                {stats.failed}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-red-100 dark:bg-red-900/20">
              <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
            </div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-brand-blue dark:text-white flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filters
            </h3>
            {(searchQuery || userFilter !== "all" || actionFilter !== "all" || resourceFilter !== "all" || startDate || endDate) && (
              <Button variant="ghost" size="sm" onClick={handleClearFilters}>
                Clear All
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {/* Search */}
            <div className="space-y-2">
              <Label htmlFor="search">Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  id="search"
                  placeholder="Search logs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* User Filter */}
            <div className="space-y-2">
              <Label htmlFor="user-filter">User</Label>
              <Select value={userFilter} onValueChange={setUserFilter}>
                <SelectTrigger id="user-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Users</SelectItem>
                  {uniqueUsers.map((user) => (
                    <SelectItem key={user.id} value={user.name}>
                      {user.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Action Filter */}
            <div className="space-y-2">
              <Label htmlFor="action-filter">Action</Label>
              <Select value={actionFilter} onValueChange={setActionFilter}>
                <SelectTrigger id="action-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Actions</SelectItem>
                  {Object.entries(actionCategories).map(([category, actions]) => (
                    <React.Fragment key={category}>
                      <SelectItem value={category} disabled className="font-semibold">
                        {category}
                      </SelectItem>
                      {actions.map((action) => (
                        <SelectItem key={action} value={action} className="pl-6">
                          {formatActionLabel(action)}
                        </SelectItem>
                      ))}
                    </React.Fragment>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Resource Filter */}
            <div className="space-y-2">
              <Label htmlFor="resource-filter">Resource</Label>
              <Select value={resourceFilter} onValueChange={setResourceFilter}>
                <SelectTrigger id="resource-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Resources</SelectItem>
                  <SelectItem value="user">User</SelectItem>
                  <SelectItem value="team">Team</SelectItem>
                  <SelectItem value="connector">Connector</SelectItem>
                  <SelectItem value="billing">Billing</SelectItem>
                  <SelectItem value="phi">PHI</SelectItem>
                  <SelectItem value="retention">Retention</SelectItem>
                  <SelectItem value="settings">Settings</SelectItem>
                  <SelectItem value="system">System</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Date Range */}
            <div className="space-y-2">
              <Label htmlFor="start-date">Date Range</Label>
              <div className="flex gap-2">
                <Input
                  id="start-date"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
                <Input
                  id="end-date"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Audit Log Table */}
      <Card className="border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-b border-gray-200 dark:border-[oklch(0.269_0_0)]">
                <TableHead>Timestamp</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Resource</TableHead>
                <TableHead>Details</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>IP Address</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="text-center py-12 text-gray-600 dark:text-gray-400"
                  >
                    No audit logs found matching your filters
                  </TableCell>
                </TableRow>
              ) : (
                filteredLogs.map((log) => (
                  <TableRow
                    key={log.id}
                    className="border-b border-gray-200 dark:border-[oklch(0.269_0_0)] hover:bg-gray-50 dark:hover:bg-[oklch(0.235_0_0)]"
                  >
                    <TableCell className="text-sm">
                      {formatTimestamp(log.timestamp)}
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-sm font-medium text-brand-blue dark:text-white">
                          {log.user.name}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          {log.user.email}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        {formatActionLabel(log.action)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="text-brand-teal">
                          {resourceIcons[log.resource]}
                        </div>
                        <div>
                          <p className="text-sm capitalize">{log.resource}</p>
                          {log.resourceName && (
                            <p className="text-xs text-gray-600 dark:text-gray-400">
                              {log.resourceName}
                            </p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-md">
                      <p className="text-sm text-gray-700 dark:text-gray-300 line-clamp-2">
                        {log.details}
                      </p>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`text-xs ${statusConfig[log.status].color}`}
                      >
                        <span className="flex items-center gap-1">
                          {statusConfig[log.status].icon}
                          {log.status}
                        </span>
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-gray-600 dark:text-gray-400">
                      {log.ipAddress}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {filteredLogs.length > 0 && (
          <div className="p-4 border-t border-gray-200 dark:border-[oklch(0.269_0_0)] flex items-center justify-between">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Showing {filteredLogs.length} of {allLogs.length} total events
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}
