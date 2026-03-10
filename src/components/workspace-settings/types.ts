// Type definitions for Workspace Settings

export type ProjectStatus = "Active" | "Completed" | "On Hold";
export type UserRole =
  | "orgAdmin"
  | "billingAdmin"
  | "teamLead"
  | "teamMember"
  | "compliance"
  | "auditor"
  | "dev";
export type UserStatus = "active" | "invited" | "suspended";

export interface Project {
  id: string;
  name: string;
  assignedTo: string;
  assignedMemberCount: number;
  teams: string[];
  status: ProjectStatus;
  createdDate: string;
  scanCount?: number;
  description?: string;
  target_url?: string;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface TeamData {
  id: string;
  name: string;
}

export interface UserData {
  id: string;
  name: string;
  email: string;
  username: string;
  role: UserRole;
  status: UserStatus;
  teams: string[];
  activeTeam?: string;
  lastLogin?: string;
  createdAt: string;
  avatar?: string;
  companyMemberId?: string;
}

export interface TeamDetail {
  id: string;
  name: string;
  description?: string;
  leadId: string | null;
  leadName?: string;
  memberIds: string[];
  memberCount: number;
  maxMembers?: number;
  visibilityPolicy: "personal" | "team";
  status: "active" | "archived";
  createdAt: string;
  createdBy: string;
  complianceScore?: number;
  scanCount?: number;
  issuesResolved?: number;
  avgResponseTime?: string;
}

export const roleConfig: Record<UserRole, { label: string; color: string }> = {
  orgAdmin: {
    label: "Super Admin",
    color:
      "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",
  },
  billingAdmin: {
    label: "Billing Admin",
    color:
      "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
  },
  teamLead: {
    label: "Team Lead",
    color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  },
  teamMember: {
    label: "Team Member",
    color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  },
  compliance: {
    label: "Compliance Officer",
    color:
      "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300",
  },
  auditor: {
    label: "Auditor",
    color: "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300",
  },
  dev: {
    label: "Developer",
    color:
      "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300",
  },
};
