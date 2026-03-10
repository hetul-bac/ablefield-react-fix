// Audit logging system for tracking all admin actions

export type AuditAction =
  // User Management
  | "user.created"
  | "user.deleted"
  | "user.updated"
  | "user.role.changed"
  | "user.status.changed"
  | "user.team.assigned"
  | "user.bulk.upload"
  | "user.bulk.role.change"
  | "user.bulk.deactivate"
  // Team Management
  | "team.created"
  | "team.updated"
  | "team.deleted"
  | "team.archived"
  | "team.member.added"
  | "team.member.removed"
  | "team.visibility.changed"
  // Connector Management
  | "connector.configured"
  | "connector.connected"
  | "connector.disconnected"
  | "connector.credentials.updated"
  | "connector.tested"
  | "connector.schedule.updated"
  // Billing & Seats
  | "billing.plan.upgraded"
  | "billing.plan.downgraded"
  | "billing.seats.added"
  | "billing.seats.removed"
  | "billing.trial.allocated"
  // PHI & Data Policy
  | "phi.unmasked"
  | "phi.policy.updated"
  | "phi.access.granted"
  | "phi.access.revoked"
  | "retention.policy.updated"
  // System
  | "settings.updated"
  | "feature.flag.toggled"
  | "export.data"
  | "login.success"
  | "login.failed"
  | "logout";

export type AuditResource =
  | "user"
  | "team"
  | "connector"
  | "billing"
  | "phi"
  | "retention"
  | "settings"
  | "system";

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  action: AuditAction;
  resource: AuditResource;
  resourceId?: string;
  resourceName?: string;
  details: string;
  metadata?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  status: "success" | "failed" | "warning";
}

// In-memory audit log storage (in production, this would be a database)
let auditLogs: AuditLogEntry[] = [];

// Generate mock historical data
function generateMockAuditLogs(): AuditLogEntry[] {
  const mockUsers = [
    { id: "1", name: "Sarah Johnson", email: "sarah.johnson@ablefield.com", role: "Super Admin" },
    { id: "2", name: "Michael Chen", email: "michael.chen@ablefield.com", role: "Team Lead" },
    { id: "3", name: "Emily Rodriguez", email: "emily.rodriguez@ablefield.com", role: "Compliance Officer" },
    { id: "5", name: "Lisa Anderson", email: "lisa.anderson@ablefield.com", role: "Billing Admin" },
  ];

  const mockLogs: AuditLogEntry[] = [
    {
      id: "log-1",
      timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(), // 5 min ago
      user: mockUsers[0],
      action: "user.created",
      resource: "user",
      resourceId: "user-8",
      resourceName: "Rachel Green",
      details: "Created new user account with role: Team Member",
      status: "success",
      ipAddress: "192.168.1.100",
    },
    {
      id: "log-2",
      timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(), // 15 min ago
      user: mockUsers[1],
      action: "team.member.added",
      resource: "team",
      resourceId: "team-1",
      resourceName: "Healthcare Compliance",
      details: "Added user 'David Kim' to team",
      status: "success",
      ipAddress: "192.168.1.101",
    },
    {
      id: "log-3",
      timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 min ago
      user: mockUsers[0],
      action: "connector.configured",
      resource: "connector",
      resourceId: "salesforce-health",
      resourceName: "Salesforce Health Cloud",
      details: "Updated connector configuration and credentials",
      status: "success",
      ipAddress: "192.168.1.100",
    },
    {
      id: "log-4",
      timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(), // 45 min ago
      user: mockUsers[3],
      action: "billing.seats.added",
      resource: "billing",
      resourceId: "seat-purchase-1",
      resourceName: "Seat Purchase",
      details: "Added 10 licensed seats to organization plan",
      metadata: { seatCount: 10, planType: "Enterprise" },
      status: "success",
      ipAddress: "192.168.1.103",
    },
    {
      id: "log-5",
      timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(), // 1 hour ago
      user: mockUsers[2],
      action: "phi.unmasked",
      resource: "phi",
      resourceId: "record-12345",
      resourceName: "Patient Record #12345",
      details: "Viewed unmasked PHI data for compliance audit",
      metadata: { recordType: "HIPAA Compliance", reason: "Audit review" },
      status: "success",
      ipAddress: "192.168.1.102",
    },
    {
      id: "log-6",
      timestamp: new Date(Date.now() - 1000 * 60 * 90).toISOString(), // 1.5 hours ago
      user: mockUsers[0],
      action: "user.role.changed",
      resource: "user",
      resourceId: "user-4",
      resourceName: "James Wilson",
      details: "Changed user role from Team Member to Developer",
      metadata: { oldRole: "Team Member", newRole: "Developer" },
      status: "success",
      ipAddress: "192.168.1.100",
    },
    {
      id: "log-7",
      timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(), // 2 hours ago
      user: mockUsers[1],
      action: "team.created",
      resource: "team",
      resourceId: "team-4",
      resourceName: "Product Team",
      details: "Created new team with 5 members",
      status: "success",
      ipAddress: "192.168.1.101",
    },
    {
      id: "log-8",
      timestamp: new Date(Date.now() - 1000 * 60 * 180).toISOString(), // 3 hours ago
      user: mockUsers[0],
      action: "retention.policy.updated",
      resource: "retention",
      resourceId: "policy-phi",
      resourceName: "PHI Retention Policy",
      details: "Updated PHI data retention period from 90 to 180 days",
      metadata: { oldPeriod: 90, newPeriod: 180 },
      status: "success",
      ipAddress: "192.168.1.100",
    },
    {
      id: "log-9",
      timestamp: new Date(Date.now() - 1000 * 60 * 240).toISOString(), // 4 hours ago
      user: mockUsers[0],
      action: "connector.connected",
      resource: "connector",
      resourceId: "aws-compliance",
      resourceName: "AWS Compliance Suite",
      details: "Successfully connected AWS CloudTrail integration",
      status: "success",
      ipAddress: "192.168.1.100",
    },
    {
      id: "log-10",
      timestamp: new Date(Date.now() - 1000 * 60 * 300).toISOString(), // 5 hours ago
      user: mockUsers[0],
      action: "user.bulk.upload",
      resource: "user",
      details: "Bulk uploaded 25 users from CSV file",
      metadata: { totalUsers: 25, successCount: 25, errorCount: 0 },
      status: "success",
      ipAddress: "192.168.1.100",
    },
  ];

  return mockLogs;
}

// Initialize with mock data
auditLogs = generateMockAuditLogs();

// Log an audit event
export function logAudit(
  user: { id: string; name: string; email: string; role: string },
  action: AuditAction,
  resource: AuditResource,
  details: string,
  options?: {
    resourceId?: string;
    resourceName?: string;
    metadata?: Record<string, any>;
    status?: "success" | "failed" | "warning";
  }
): void {
  const logEntry: AuditLogEntry = {
    id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toISOString(),
    user,
    action,
    resource,
    resourceId: options?.resourceId,
    resourceName: options?.resourceName,
    details,
    metadata: options?.metadata,
    ipAddress: "192.168.1.100", // In production, get real IP
    userAgent: navigator.userAgent,
    status: options?.status || "success",
  };

  auditLogs.unshift(logEntry); // Add to beginning
  
  // Limit to last 1000 entries in memory
  if (auditLogs.length > 1000) {
    auditLogs = auditLogs.slice(0, 1000);
  }
}

// Get all audit logs
export function getAuditLogs(): AuditLogEntry[] {
  return [...auditLogs];
}

// Filter audit logs
export function filterAuditLogs(filters: {
  user?: string;
  action?: string;
  resource?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
}): AuditLogEntry[] {
  let filtered = [...auditLogs];

  if (filters.user) {
    filtered = filtered.filter(
      (log) =>
        log.user.name.toLowerCase().includes(filters.user!.toLowerCase()) ||
        log.user.email.toLowerCase().includes(filters.user!.toLowerCase())
    );
  }

  if (filters.action) {
    filtered = filtered.filter((log) => log.action === filters.action);
  }

  if (filters.resource) {
    filtered = filtered.filter((log) => log.resource === filters.resource);
  }

  if (filters.startDate) {
    const startDate = new Date(filters.startDate);
    filtered = filtered.filter((log) => new Date(log.timestamp) >= startDate);
  }

  if (filters.endDate) {
    const endDate = new Date(filters.endDate);
    filtered = filtered.filter((log) => new Date(log.timestamp) <= endDate);
  }

  if (filters.search) {
    const search = filters.search.toLowerCase();
    filtered = filtered.filter(
      (log) =>
        log.details.toLowerCase().includes(search) ||
        log.resourceName?.toLowerCase().includes(search) ||
        log.user.name.toLowerCase().includes(search)
    );
  }

  return filtered;
}

// Export audit logs to CSV
export function exportAuditLogsToCSV(logs: AuditLogEntry[]): string {
  const headers = [
    "Timestamp",
    "User",
    "Email",
    "Role",
    "Action",
    "Resource",
    "Resource Name",
    "Details",
    "Status",
    "IP Address",
  ];

  const rows = logs.map((log) => [
    new Date(log.timestamp).toLocaleString(),
    log.user.name,
    log.user.email,
    log.user.role,
    log.action,
    log.resource,
    log.resourceName || "",
    log.details,
    log.status,
    log.ipAddress || "",
  ]);

  const csvContent = [
    headers.join(","),
    ...rows.map((row) =>
      row.map((cell) => `"${cell.toString().replace(/"/g, '""')}"`).join(",")
    ),
  ].join("\n");

  return csvContent;
}

// Export audit logs to JSON
export function exportAuditLogsToJSON(logs: AuditLogEntry[]): string {
  return JSON.stringify(logs, null, 2);
}
