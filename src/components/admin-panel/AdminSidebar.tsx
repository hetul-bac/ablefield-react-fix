import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  Activity,
  Shield,
  Settings,
  AlertTriangle,
  Database,
  Key,
  Mail,
  Globe,
  Lock,
  UserCog,
  FileText,
  BarChart3,
  Bell,
  Zap,
  ChevronRight,
  ChevronDown,
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

interface MenuItem {
  id: string;
  label: string;
  icon: any;
  children?: MenuItem[];
}

const menuItems: MenuItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    id: "user-management",
    label: "User Management",
    icon: Users,
    children: [
      { id: "all-users", label: "All Users", icon: Users },
      { id: "user-roles", label: "User Roles", icon: UserCog },
      { id: "user-activity", label: "User Activity", icon: Activity },
      { id: "suspended-users", label: "Suspended Users", icon: Lock },
    ],
  },
  {
    id: "monitoring",
    label: "Monitoring",
    icon: Activity,
    children: [
      { id: "activity-logs", label: "Activity Logs", icon: FileText },
      { id: "error-logs", label: "Error Logs", icon: AlertTriangle },
      { id: "audit-trail", label: "Audit Trail", icon: FileText },
      { id: "performance", label: "Performance", icon: Zap },
    ],
  },
  {
    id: "security",
    label: "Security & Access",
    icon: Shield,
    children: [
      { id: "auth-settings", label: "Authentication", icon: Key },
      { id: "domain-whitelist", label: "Domain Whitelist", icon: Globe },
      { id: "api-keys", label: "API Keys", icon: Key },
      { id: "2fa-settings", label: "Two-Factor Auth", icon: Lock },
      { id: "session-management", label: "Session Management", icon: Activity },
    ],
  },
  {
    id: "platform",
    label: "Platform Settings",
    icon: Settings,
    children: [
      { id: "general", label: "General Settings", icon: Settings },
      { id: "database", label: "Database", icon: Database },
      { id: "email-config", label: "Email Configuration", icon: Mail },
      { id: "notifications", label: "Notifications", icon: Bell },
      { id: "integrations", label: "Integrations", icon: Zap },
    ],
  },
  {
    id: "analytics",
    label: "Analytics",
    icon: BarChart3,
  },
];

interface SidebarProps {
  activeSection: string;
  onSectionChange: (sectionId: string) => void;
}

export function Sidebar({ activeSection, onSectionChange }: SidebarProps) {
  const [expandedItems, setExpandedItems] = useState<string[]>([
    "user-management",
    "security",
  ]);

  const toggleExpanded = (id: string) => {
    setExpandedItems((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const renderMenuItem = (item: MenuItem, depth: number = 0) => {
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems.includes(item.id);
    const isActive = activeSection === item.id;
    const Icon = item.icon;

    return (
      <div key={item.id}>
        <button
          onClick={() => {
            if (hasChildren) {
              toggleExpanded(item.id);
            } else {
              onSectionChange(item.id);
            }
          }}
          className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
            depth > 0 ? "pl-8" : ""
          } ${
            isActive
              ? "bg-blue-100 text-blue-900 font-medium"
              : "text-gray-700 hover:bg-gray-100"
          }`}
        >
          {hasChildren ? (
            isExpanded ? (
              <ChevronDown className="h-4 w-4 text-gray-500" />
            ) : (
              <ChevronRight className="h-4 w-4 text-gray-500" />
            )
          ) : (
            <Icon className="h-4 w-4" />
          )}
          <span className="flex-1 text-left">{item.label}</span>
        </button>
        {hasChildren && isExpanded && (
          <div className="mt-1 space-y-1">
            {item.children!.map((child) => renderMenuItem(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex h-screen w-64 flex-col border-r bg-white">
      {/* Logo/Header */}
      <div className="border-b px-6 py-5">
        <h2 className="text-xl font-bold text-gray-900">Admin Portal</h2>
        <p className="mt-1 text-xs text-gray-500">SaaS Management</p>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-4">
        <div className="space-y-1">
          {menuItems.map((item) => renderMenuItem(item))}
        </div>

        {/* Settings Section */}
        <div className="mt-6 border-t pt-4">
          <div className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
            System
          </div>
          <div className="space-y-1">
            <button
              onClick={() => onSectionChange("system-health")}
              className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
                activeSection === "system-health"
                  ? "bg-blue-100 text-blue-900 font-medium"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <Activity className="h-4 w-4" />
              <span className="flex-1 text-left">System Health</span>
              <span className="h-2 w-2 animate-pulse rounded-full bg-green-500"></span>
            </button>
            <button
              onClick={() => onSectionChange("maintenance")}
              className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
                activeSection === "maintenance"
                  ? "bg-blue-100 text-blue-900 font-medium"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <Settings className="h-4 w-4" />
              <span className="flex-1 text-left">Maintenance</span>
            </button>
          </div>
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="border-t p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-900">
            AD
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-900">Admin User</p>
            <p className="text-xs text-gray-500">admin@example.com</p>
          </div>
        </div>
      </div>
    </div>
  );
}
