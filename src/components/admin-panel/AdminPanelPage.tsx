import { type ReactNode } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Sidebar } from "./AdminSidebar";
import { StatsCard } from "./stats-card";
import { ActivityChart } from "./activity-chart";
import { RecentActivity } from "./recent-activity";
import { RecentLogins } from "./recent-logins";
import { ErrorMonitoring } from "./error-monitoring";
import { AnomalyAlerts } from "./anomaly-alerts";
import { PlatformHealth } from "./platform-health";
import { UserGrowthChart } from "./user-growth-chart";
import { UserManagement } from "./user-management";
import { UserRoles } from "./user-roles";
import { UserActivity } from "./user-activity";
import { SuspendedUsers } from "./suspended-users";
import { DomainWhitelist } from "./domain-whitelist";
import { ActivityLogs } from "./activity-logs";
import { ErrorLogs } from "./error-logs";
import { AuditTrail } from "./audit-trail";
import { Performance } from "./performance";
import { AuthSettings } from "./auth-settings";
import { ApiKeys } from "./api-keys";
import { TwoFactorAuth } from "./two-factor-auth";
import { SessionManagement } from "./session-management";
import { GeneralSettings } from "./general-settings";
import { DatabaseSettings } from "./database-settings";
import { EmailConfiguration } from "./email-configuration";
import { NotificationSettings } from "./notification-settings";
import { Integrations } from "./integrations";
import { Analytics } from "./analytics";
import { SystemHealth } from "./system-health";
import { Maintenance } from "./maintenance";
import { ComingSoonWrapper } from "./ComingSoonWrapper";
import {
  Users,
  Activity,
  AlertCircle,
  TrendingUp,
  Clock,
  Zap,
} from "lucide-react";

/** Section IDs that are functional (no Coming Soon); all others show Coming Soon */
const FUNCTIONAL_SECTIONS = new Set([
  "dashboard",
  "all-users",
  "user-management",
  "user-roles",
  "suspended-users",
]);

function DashboardOverview() {
  return (
    <>
      <div className="mb-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatsCard
          title="Total Users"
          value="24,563"
          change="+12.5% from last month"
          changeType="positive"
          icon={Users}
          iconColor="text-blue-600 bg-blue-600"
        />
        <StatsCard
          title="Active Sessions"
          value="1,429"
          change="+8.2% from yesterday"
          changeType="positive"
          icon={Activity}
          iconColor="text-green-600 bg-green-600"
        />
        <StatsCard
          title="Total Requests"
          value="2.4M"
          change="+5.1% from last week"
          changeType="positive"
          icon={Zap}
          iconColor="text-purple-600 bg-purple-600"
        />
        <StatsCard
          title="Errors (24h)"
          value="127"
          change="+15% from yesterday"
          changeType="negative"
          icon={AlertCircle}
          iconColor="text-red-600 bg-red-600"
        />
        <StatsCard
          title="Avg Response Time"
          value="142ms"
          change="-8ms from last hour"
          changeType="positive"
          icon={Clock}
          iconColor="text-orange-600 bg-orange-600"
        />
        <StatsCard
          title="Conversion Rate"
          value="3.24%"
          change="+0.5% from last week"
          changeType="positive"
          icon={TrendingUp}
          iconColor="text-teal-600 bg-teal-600"
        />
      </div>

      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        <ActivityChart />
        <UserGrowthChart />
      </div>

      <div className="mb-8">
        <AnomalyAlerts />
      </div>

      <div className="mb-8 grid gap-6 lg:grid-cols-3">
        <RecentActivity />
        <ErrorMonitoring />
        <PlatformHealth />
      </div>

      <div>
        <RecentLogins />
      </div>
    </>
  );
}

const pageConfig: Record<string, { title: string; description: string }> = {
  dashboard: {
    title: "Dashboard",
    description: "Platform monitoring and user activity insights",
  },
  "all-users": {
    title: "User Management",
    description: "Manage users, roles, and permissions",
  },
  "user-management": {
    title: "User Management",
    description: "Manage users, roles, and permissions",
  },
  "user-roles": {
    title: "User Roles",
    description: "Manage roles and permissions",
  },
  "user-activity": {
    title: "User Activity",
    description: "Track user actions and events",
  },
  "suspended-users": {
    title: "Suspended Users",
    description: "Manage suspended accounts",
  },
  "activity-logs": {
    title: "Activity Logs",
    description: "System and application activity logs",
  },
  "error-logs": {
    title: "Error Logs",
    description: "System errors and exceptions",
  },
  "audit-trail": {
    title: "Audit Trail",
    description: "Administrative action audit log",
  },
  performance: {
    title: "Performance",
    description: "System performance metrics",
  },
  "auth-settings": {
    title: "Authentication Settings",
    description: "Configure authentication policies",
  },
  "domain-whitelist": {
    title: "Domain Whitelist",
    description: "Configure domain-based access controls",
  },
  "api-keys": {
    title: "API Keys",
    description: "Manage API keys and tokens",
  },
  "2fa-settings": {
    title: "Two-Factor Authentication",
    description: "Configure 2FA settings",
  },
  "session-management": {
    title: "Session Management",
    description: "Monitor active user sessions",
  },
  general: {
    title: "General Settings",
    description: "Platform-wide settings",
  },
  database: {
    title: "Database Management",
    description: "Monitor and manage database",
  },
  "email-config": {
    title: "Email Configuration",
    description: "Configure email delivery",
  },
  notifications: {
    title: "Notification Settings",
    description: "Configure notification preferences",
  },
  integrations: {
    title: "Integrations",
    description: "Third-party services and APIs",
  },
  analytics: {
    title: "Analytics",
    description: "Platform analytics and insights",
  },
  "system-health": {
    title: "System Health",
    description: "Real-time system monitoring",
  },
  maintenance: {
    title: "Maintenance Mode",
    description: "Configure maintenance settings",
  },
};

/** Map URL path segment to internal section id */
const pathToSection: Record<string, string> = {
  dashboard: "dashboard",
  users: "all-users",
  roles: "user-roles",
  activity: "user-activity",
  suspended: "suspended-users",
};

/** Map internal section id to URL path segment */
const sectionToPath: Record<string, string> = {
  dashboard: "dashboard",
  "all-users": "users",
  "user-management": "users",
  "user-roles": "roles",
  "user-activity": "activity",
  "suspended-users": "suspended",
};

function getPathForSection(sectionId: string): string {
  return sectionToPath[sectionId] ?? sectionId;
}

function getSectionFromPath(path: string | undefined): string {
  if (!path) return "dashboard";
  return pathToSection[path] ?? path;
}

export function AdminPanelPage() {
  const { section: sectionParam } = useParams<{ section: string }>();
  const navigate = useNavigate();
  const activeSection = getSectionFromPath(sectionParam);

  const handleSectionChange = (sectionId: string) => {
    navigate(`/admin-panel/${getPathForSection(sectionId)}`);
  };

  const renderContent = () => {
    let content: ReactNode;
    switch (activeSection) {
      case "dashboard":
        content = <DashboardOverview />;
        break;
      case "all-users":
      case "user-management":
        content = <UserManagement />;
        break;
      case "user-roles":
        content = <UserRoles />;
        break;
      case "user-activity":
        content = <UserActivity />;
        break;
      case "suspended-users":
        content = <SuspendedUsers />;
        break;
      case "activity-logs":
        content = <ActivityLogs />;
        break;
      case "error-logs":
        content = <ErrorLogs />;
        break;
      case "audit-trail":
        content = <AuditTrail />;
        break;
      case "performance":
        content = <Performance />;
        break;
      case "auth-settings":
        content = <AuthSettings />;
        break;
      case "domain-whitelist":
        content = <DomainWhitelist />;
        break;
      case "api-keys":
        content = <ApiKeys />;
        break;
      case "2fa-settings":
        content = <TwoFactorAuth />;
        break;
      case "session-management":
        content = <SessionManagement />;
        break;
      case "general":
        content = <GeneralSettings />;
        break;
      case "database":
        content = <DatabaseSettings />;
        break;
      case "email-config":
        content = <EmailConfiguration />;
        break;
      case "notifications":
        content = <NotificationSettings />;
        break;
      case "integrations":
        content = <Integrations />;
        break;
      case "analytics":
        content = <Analytics />;
        break;
      case "system-health":
        content = <SystemHealth />;
        break;
      case "maintenance":
        content = <Maintenance />;
        break;
      default:
        content = <DashboardOverview />;
    }
    if (FUNCTIONAL_SECTIONS.has(activeSection)) return content;
    return <ComingSoonWrapper>{content}</ComingSoonWrapper>;
  };

  const config = pageConfig[activeSection] || pageConfig.dashboard;

  return (
    <div className="flex h-screen min-h-0 overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar
        activeSection={activeSection}
        onSectionChange={handleSectionChange}
      />

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <header className="shrink-0 border-b border-border bg-background">
          <div className="px-8 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  {config.title}
                </h1>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                  {config.description}
                </p>
              </div>
              <div className="flex items-center gap-2 rounded-lg bg-green-100 px-4 py-2 dark:bg-green-900/30">
                <div className="h-2 w-2 animate-pulse rounded-full bg-green-600" />
                <span className="text-sm font-medium text-green-800 dark:text-green-300">
                  All Systems Operational
                </span>
              </div>
            </div>
          </div>
        </header>

        <main className="flex min-h-0 flex-1 flex-col overflow-auto px-8 py-8">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
