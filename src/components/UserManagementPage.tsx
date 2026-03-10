import React, { useState } from "react";
import {
  Users,
  UserPlus,
  Download,
  Upload,
  Search,
  MoreVertical,
  Edit,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  Mail,
  Shield,
  UserCheck,
  AlertCircle,
  TrendingUp,
  FileUp,
  X,
  Check,
  Filter,
  CreditCard,
  UserX,
  Link2,
  Unlink,
  Plus,
  Archive,
  Building,
} from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Checkbox } from "./ui/checkbox";
import { Switch } from "./ui/switch";
import { Progress } from "./ui/progress";
import { Alert, AlertDescription } from "./ui/alert";
import { toast } from "sonner@2.0.3";
import { useNavigate } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { Textarea } from "./ui/textarea";
import { logAudit } from "../lib/audit-logger";

// User type definition
type UserRole =
  | "orgAdmin"
  | "billingAdmin"
  | "teamLead"
  | "teamMember"
  | "compliance"
  | "auditor"
  | "dev";

interface User {
  id: string;
  name: string;
  email: string;
  username: string;
  role: UserRole;
  status: "active" | "inactive";
  createdAt: string;
  teams?: string[];
  seatType?: "licensed" | "trial";
  linkedAccounts?: string[]; // IDs of other user accounts linked to this one
}

interface SeatQuota {
  total: number;
  used: number;
  available: number;
  trialSeats: number;
}

interface Team {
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
}

// Mock user data
const initialUsers: User[] = [
  {
    id: "1",
    name: "Sarah Johnson",
    email: "sarah.johnson@ablefield.com",
    username: "sjohnson",
    role: "orgAdmin",
    status: "active",
    createdAt: "Jan 15, 2024",
  },
  {
    id: "2",
    name: "Michael Chen",
    email: "michael.chen@ablefield.com",
    username: "mchen",
    role: "teamLead",
    status: "active",
    createdAt: "Feb 3, 2024",
  },
  {
    id: "3",
    name: "Emily Rodriguez",
    email: "emily.rodriguez@ablefield.com",
    username: "erodriguez",
    role: "compliance",
    status: "active",
    createdAt: "Feb 10, 2024",
  },
  {
    id: "4",
    name: "James Wilson",
    email: "james.wilson@ablefield.com",
    username: "jwilson",
    role: "dev",
    status: "active",
    createdAt: "Mar 1, 2024",
  },
  {
    id: "5",
    name: "Lisa Anderson",
    email: "lisa.anderson@ablefield.com",
    username: "landerson",
    role: "billingAdmin",
    status: "active",
    createdAt: "Jan 20, 2024",
  },
  {
    id: "6",
    name: "David Kim",
    email: "david.kim@ablefield.com",
    username: "dkim",
    role: "auditor",
    status: "active",
    createdAt: "Feb 15, 2024",
  },
  {
    id: "7",
    name: "Rachel Green",
    email: "rachel.green@ablefield.com",
    username: "rgreen",
    role: "teamMember",
    status: "inactive",
    createdAt: "Mar 5, 2024",
    teams: [],
    seatType: "licensed",
  },
];

// Mock available teams
const initialTeamsData: Team[] = [
  {
    id: "team-1",
    name: "Healthcare Compliance",
    description: "HIPAA and healthcare accessibility compliance",
    leadId: "2",
    leadName: "Michael Chen",
    memberIds: ["2", "3", "7"],
    memberCount: 3,
    maxMembers: 10,
    visibilityPolicy: "team",
    status: "active",
    createdAt: "Jan 15, 2024",
    createdBy: "Sarah Johnson",
  },
  {
    id: "team-2",
    name: "Financial Services",
    description: "Banking and financial compliance team",
    leadId: "5",
    leadName: "Lisa Anderson",
    memberIds: ["4", "5", "6"],
    memberCount: 3,
    visibilityPolicy: "personal",
    status: "active",
    createdAt: "Feb 10, 2024",
    createdBy: "Sarah Johnson",
  },
  {
    id: "team-3",
    name: "Engineering Team",
    description: "Technical implementation and integration",
    leadId: "4",
    leadName: "James Wilson",
    memberIds: ["4", "7"],
    memberCount: 2,
    maxMembers: 15,
    visibilityPolicy: "team",
    status: "active",
    createdAt: "Mar 5, 2024",
    createdBy: "Sarah Johnson",
  },
  {
    id: "team-4",
    name: "Product Team",
    description: "Product development and strategy",
    leadId: "1",
    leadName: "Sarah Johnson",
    memberIds: ["1", "2"],
    memberCount: 2,
    visibilityPolicy: "team",
    status: "active",
    createdAt: "Apr 12, 2024",
    createdBy: "Sarah Johnson",
  },
];

// Mock seat quota
const mockSeatQuota: SeatQuota = {
  total: 50,
  used: 38,
  available: 12,
  trialSeats: 5,
};

// Role display names and colors
const roleConfig: Record<UserRole, { label: string; color: string }> = {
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

export function UserManagementPage() {
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [isEditUserOpen, setIsEditUserOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [seatQuota, setSeatQuota] = useState<SeatQuota>(mockSeatQuota);
  const [availableTeams, setAvailableTeams] =
    useState<Team[]>(initialTeamsData);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [isBulkUploadOpen, setIsBulkUploadOpen] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadPreview, setUploadPreview] = useState<any[]>([]);
  const [isProcessingUpload, setIsProcessingUpload] = useState(false);
  const [isLinkAccountOpen, setIsLinkAccountOpen] = useState(false);
  const [selectedAccountToLink, setSelectedAccountToLink] =
    useState<string>("");

  // Teams management state
  const [activeTab, setActiveTab] = useState<string>("users");
  const [teamSearchQuery, setTeamSearchQuery] = useState("");
  const [isCreateTeamOpen, setIsCreateTeamOpen] = useState(false);
  const [isEditTeamOpen, setIsEditTeamOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [memberSearchQuery, setMemberSearchQuery] = useState("");
  const [teamFormData, setTeamFormData] = useState({
    name: "",
    description: "",
    leadId: "",
    memberIds: [] as string[],
    maxMembers: undefined as number | undefined,
    visibilityPolicy: "personal" as "personal" | "team",
  });

  // Current user (mock - for audit logging)
  const currentUser = {
    id: "1",
    name: "Sarah Johnson",
    email: "sarah.johnson@ablefield.com",
    role: "Super Admin",
  };

  // Form state for add/edit
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    username: "",
    role: "teamMember" as UserRole,
    status: "active" as "active" | "inactive",
    teams: [] as string[],
  });

  // Filter users based on search and filters
  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === "all" || user.role === roleFilter;
    const matchesStatus =
      statusFilter === "all" || user.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  // Statistics
  const stats = {
    total: users.length,
    active: users.filter((u) => u.status === "active").length,
    inactive: users.filter((u) => u.status === "inactive").length,
    admins: users.filter(
      (u) => u.role === "orgAdmin" || u.role === "billingAdmin"
    ).length,
  };

  const handleAddUser = () => {
    const newUser: User = {
      id: String(users.length + 1),
      name: formData.name,
      email: formData.email,
      username: formData.username,
      role: formData.role,
      status: formData.status,
      teams: formData.teams,
      seatType: "licensed",
      createdAt: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    };

    setUsers([...users, newUser]);

    // Update seat quota
    setSeatQuota({
      ...seatQuota,
      used: seatQuota.used + 1,
      available: seatQuota.available - 1,
    });

    setIsAddUserOpen(false);
    resetForm();
    toast.success("User added successfully", {
      description: `${newUser.name} has been added to the system.`,
    });
  };

  const handleEditUser = () => {
    if (!selectedUser) return;

    setUsers(
      users.map((u) => (u.id === selectedUser.id ? { ...u, ...formData } : u))
    );

    setIsEditUserOpen(false);
    setSelectedUser(null);
    resetForm();
    toast.success("User updated successfully", {
      description: `Changes to ${formData.name} have been saved.`,
    });
  };

  const handleDeleteUser = (user: User) => {
    if (
      confirm(
        `Are you sure you want to delete ${user.name}? This action cannot be undone.`
      )
    ) {
      setUsers(users.filter((u) => u.id !== user.id));
      toast.success("User deleted", {
        description: `${user.name} has been removed from the system.`,
      });
    }
  };

  const handleToggleStatus = (user: User) => {
    const newStatus = user.status === "active" ? "inactive" : "active";
    setUsers(
      users.map((u) => (u.id === user.id ? { ...u, status: newStatus } : u))
    );
    toast.success(
      `User ${newStatus === "active" ? "activated" : "deactivated"}`,
      {
        description: `${user.name} is now ${newStatus}.`,
      }
    );
  };

  const openEditDialog = (user: User) => {
    setSelectedUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      username: user.username,
      role: user.role,
      status: user.status,
      teams: user.teams || [],
    });
    setIsEditUserOpen(true);
  };

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      username: "",
      role: "teamMember",
      status: "active",
      teams: [],
    });
  };

  const handleBulkRoleChange = (newRole: string) => {
    const updatedUsers = users.map((user) =>
      selectedUserIds.includes(user.id)
        ? { ...user, role: newRole as UserRole }
        : user
    );
    setUsers(updatedUsers);
    toast.success("Bulk role update completed", {
      description: `Updated ${selectedUserIds.length} user(s)`,
    });
    setSelectedUserIds([]);
  };

  const handleBulkTeamAssign = (teamId: string) => {
    const updatedUsers = users.map((user) =>
      selectedUserIds.includes(user.id)
        ? { ...user, teams: [...(user.teams || []), teamId] }
        : user
    );
    setUsers(updatedUsers);
    const teamName = availableTeams.find((t) => t.id === teamId)?.name;
    toast.success("Bulk team assignment completed", {
      description: `Assigned ${selectedUserIds.length} user(s) to ${teamName}`,
    });
    setSelectedUserIds([]);
  };

  const handleBulkDeactivate = () => {
    if (
      confirm(
        `Are you sure you want to deactivate ${selectedUserIds.length} user(s)?`
      )
    ) {
      const updatedUsers = users.map((user) =>
        selectedUserIds.includes(user.id)
          ? { ...user, status: "inactive" as "inactive" }
          : user
      );
      setUsers(updatedUsers);
      toast.success("Users deactivated", {
        description: `Deactivated ${selectedUserIds.length} user(s)`,
      });
      setSelectedUserIds([]);
    }
  };

  const toggleUserSelection = (userId: string) => {
    if (selectedUserIds.includes(userId)) {
      setSelectedUserIds(selectedUserIds.filter((id) => id !== userId));
    } else {
      setSelectedUserIds([...selectedUserIds, userId]);
    }
  };

  const toggleSelectAll = () => {
    if (selectedUserIds.length === filteredUsers.length) {
      setSelectedUserIds([]);
    } else {
      setSelectedUserIds(filteredUsers.map((u) => u.id));
    }
  };

  const handleInviteUser = (user: User) => {
    toast.success("Invitation sent", {
      description: `An invitation email has been sent to ${user.email}.`,
    });
  };

  const openLinkAccountDialog = (user: User) => {
    setSelectedUser(user);
    setSelectedAccountToLink("");
    setIsLinkAccountOpen(true);
  };

  const handleLinkAccount = () => {
    if (!selectedUser || !selectedAccountToLink) return;

    const accountToLink = users.find((u) => u.id === selectedAccountToLink);
    if (!accountToLink) return;

    // Update both users to link to each other
    setUsers(
      users.map((u) => {
        if (u.id === selectedUser.id) {
          return {
            ...u,
            linkedAccounts: [
              ...(u.linkedAccounts || []),
              selectedAccountToLink,
            ],
          };
        }
        if (u.id === selectedAccountToLink) {
          return {
            ...u,
            linkedAccounts: [...(u.linkedAccounts || []), selectedUser.id],
          };
        }
        return u;
      })
    );

    toast.success("Accounts linked successfully", {
      description: `${selectedUser.name} can now switch between ${
        roleConfig[selectedUser.role].label
      } and ${roleConfig[accountToLink.role].label} accounts.`,
    });

    setIsLinkAccountOpen(false);
    setSelectedUser(null);
    setSelectedAccountToLink("");
  };

  const handleUnlinkAccount = (user: User, linkedAccountId: string) => {
    const linkedAccount = users.find((u) => u.id === linkedAccountId);
    if (!linkedAccount) return;

    // Remove the link from both accounts
    setUsers(
      users.map((u) => {
        if (u.id === user.id) {
          return {
            ...u,
            linkedAccounts: (u.linkedAccounts || []).filter(
              (id) => id !== linkedAccountId
            ),
          };
        }
        if (u.id === linkedAccountId) {
          return {
            ...u,
            linkedAccounts: (u.linkedAccounts || []).filter(
              (id) => id !== user.id
            ),
          };
        }
        return u;
      })
    );

    toast.success("Accounts unlinked", {
      description: `${user.name}'s ${
        roleConfig[user.role].label
      } account is no longer linked to ${
        roleConfig[linkedAccount.role].label
      }.`,
    });
  };

  // Team management handlers
  const filteredTeams = availableTeams.filter(
    (team) =>
      team.name.toLowerCase().includes(teamSearchQuery.toLowerCase()) ||
      team.description?.toLowerCase().includes(teamSearchQuery.toLowerCase())
  );

  const availableUsersForTeam = users.filter(
    (user) =>
      user.name.toLowerCase().includes(memberSearchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(memberSearchQuery.toLowerCase())
  );

  const teamStats = {
    total: availableTeams.length,
    active: availableTeams.filter((t) => t.status === "active").length,
    archived: availableTeams.filter((t) => t.status === "archived").length,
    totalMembers: availableTeams.reduce(
      (sum, team) => sum + team.memberCount,
      0
    ),
  };

  const resetTeamForm = () => {
    setTeamFormData({
      name: "",
      description: "",
      leadId: "",
      memberIds: [],
      maxMembers: undefined,
      visibilityPolicy: "personal",
    });
    setMemberSearchQuery("");
  };

  const handleCreateTeam = () => {
    if (!teamFormData.name) {
      toast.error("Team name is required");
      return;
    }

    const leadUser = users.find((u) => u.id === teamFormData.leadId);
    const newTeam: Team = {
      id: `team-${availableTeams.length + 1}`,
      name: teamFormData.name,
      description: teamFormData.description,
      leadId: teamFormData.leadId || null,
      leadName: leadUser?.name,
      memberIds: teamFormData.memberIds,
      memberCount: teamFormData.memberIds.length,
      maxMembers: teamFormData.maxMembers,
      visibilityPolicy: teamFormData.visibilityPolicy,
      status: "active",
      createdAt: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      createdBy: "Current User",
    };

    setAvailableTeams([...availableTeams, newTeam]);
    setIsCreateTeamOpen(false);
    resetTeamForm();
    toast.success("Team created successfully", {
      description: `${newTeam.name} has been created with ${newTeam.memberCount} member(s).`,
    });
  };

  const handleEditTeam = () => {
    if (!selectedTeam) return;

    const leadUser = users.find((u) => u.id === teamFormData.leadId);
    const updatedTeams = availableTeams.map((team) =>
      team.id === selectedTeam.id
        ? {
            ...team,
            name: teamFormData.name,
            description: teamFormData.description,
            leadId: teamFormData.leadId || null,
            leadName: leadUser?.name,
            memberIds: teamFormData.memberIds,
            memberCount: teamFormData.memberIds.length,
            maxMembers: teamFormData.maxMembers,
            visibilityPolicy: teamFormData.visibilityPolicy,
          }
        : team
    );

    setAvailableTeams(updatedTeams);
    setIsEditTeamOpen(false);
    setSelectedTeam(null);
    resetTeamForm();
    toast.success("Team updated successfully", {
      description: `Changes to ${teamFormData.name} have been saved.`,
    });
  };

  const handleArchiveTeam = (team: Team) => {
    if (
      confirm(
        `Are you sure you want to archive ${team.name}? Members will no longer have access to this team.`
      )
    ) {
      const updatedTeams = availableTeams.map((t) =>
        t.id === team.id ? { ...t, status: "archived" as "archived" } : t
      );
      setAvailableTeams(updatedTeams);
      toast.success("Team archived", {
        description: `${team.name} has been archived.`,
      });
    }
  };

  const handleDeleteTeam = (team: Team) => {
    if (
      confirm(
        `Are you sure you want to delete ${team.name}? This action cannot be undone.`
      )
    ) {
      setAvailableTeams(availableTeams.filter((t) => t.id !== team.id));
      toast.success("Team deleted", {
        description: `${team.name} has been removed from the system.`,
      });
    }
  };

  const openEditTeamDialog = (team: Team) => {
    setSelectedTeam(team);
    setTeamFormData({
      name: team.name,
      description: team.description || "",
      leadId: team.leadId || "",
      memberIds: team.memberIds,
      maxMembers: team.maxMembers,
      visibilityPolicy: team.visibilityPolicy,
    });
    setIsEditTeamOpen(true);
  };

  const handleExportUsers = () => {
    const csv = [
      ["Name", "Email", "Role", "Status", "Teams"],
      ...users.map((user) => [
        user.name,
        user.email,
        user.role,
        user.status,
        user.teams?.join("; ") || "None",
      ]),
    ]
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `users-export-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);

    toast.success("Export successful", {
      description: "User data has been exported to CSV",
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".csv")) {
      toast.error("Invalid file type", {
        description: "Please upload a CSV file",
      });
      return;
    }

    setUploadFile(file);

    // Parse CSV
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const rows = text
        .split("\n")
        .map((row) =>
          row.split(",").map((cell) => cell.replace(/^"|"$/g, "").trim())
        );

      // Skip header row
      const data = rows.slice(1).filter((row) => row[0]); // Filter empty rows

      const preview = data.map((row, index) => ({
        id: `upload-${index}`,
        name: row[0] || "",
        email: row[1] || "",
        role: row[2] || "Team Member",
        status: "Active",
        teams: row[3] ? row[3].split(";").map((t) => t.trim()) : [],
        isValid: !!(row[0] && row[1] && row[1].includes("@")),
      }));

      setUploadPreview(preview);
    };

    reader.readAsText(file);
  };

  const handleBulkImport = async () => {
    const validUsers = uploadPreview.filter((u) => u.isValid);
    const invalidCount = uploadPreview.length - validUsers.length;

    if (validUsers.length === 0) {
      toast.error("No valid users to import", {
        description: "Please check the CSV format and try again",
      });
      return;
    }

    setIsProcessingUpload(true);

    // Simulate upload process
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Add users
    const newUsers = validUsers.map((user, index) => ({
      id: `user-${users.length + index + 1}`,
      name: user.name,
      email: user.email,
      username: user.email.split("@")[0],
      role: user.role as any,
      status: "active" as const,
      createdAt: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      teams: user.teams.filter((t) =>
        availableTeams.some((team) => team.name === t)
      ),
    }));

    setUsers([...users, ...newUsers]);
    setSeatQuota({
      ...seatQuota,
      used: seatQuota.used + validUsers.length,
      available: seatQuota.available - validUsers.length,
    });

    // Log audit event
    logAudit(
      currentUser,
      "user.bulk.upload",
      "user",
      `Bulk uploaded ${validUsers.length} users from CSV`,
      {
        metadata: {
          totalUsers: uploadPreview.length,
          successCount: validUsers.length,
          errorCount: invalidCount,
        },
        status: "success",
      }
    );

    setIsProcessingUpload(false);
    setIsBulkUploadOpen(false);
    setUploadFile(null);
    setUploadPreview([]);

    toast.success("Users imported successfully", {
      description: `${validUsers.length} user(s) added${
        invalidCount > 0 ? `, ${invalidCount} skipped due to errors` : ""
      }`,
    });
  };

  const handleDownloadTemplate = () => {
    const template = [
      ["Name", "Email", "Role", "Teams"],
      [
        "John Doe",
        "john.doe@company.com",
        "Team Member",
        "Engineering; Product",
      ],
      ["Jane Smith", "jane.smith@company.com", "Team Lead", "Engineering"],
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([template], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "user-import-template.csv";
    a.click();
    window.URL.revokeObjectURL(url);

    toast.success("Template downloaded", {
      description: "Use this template to prepare your user data",
    });
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  return (
    <div className='space-y-6'>
      {/* Page Header */}
      <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
        <div>
          <h1 className='text-3xl lg:text-4xl text-brand-blue dark:text-white mb-2'>
            User Management
          </h1>
          <p className='text-gray-600 dark:text-gray-400'>
            Manage users, roles, and permissions across your organization
          </p>
        </div>
        <div className='flex gap-3'>
          <Button
            variant='outline'
            onClick={handleExportUsers}
            className='border-brand-teal text-brand-teal hover:bg-brand-teal hover:text-white'
          >
            <Download className='h-4 w-4 mr-2' />
            Export
          </Button>
          <Dialog open={isBulkUploadOpen} onOpenChange={setIsBulkUploadOpen}>
            <DialogTrigger asChild>
              <Button
                variant='outline'
                className='border-brand-teal text-brand-teal hover:bg-brand-teal hover:text-white'
              >
                <Upload className='h-4 w-4 mr-2' />
                Bulk Upload
              </Button>
            </DialogTrigger>
            <DialogContent className='max-w-4xl max-h-[90vh] overflow-y-auto'>
              <DialogHeader>
                <DialogTitle className='flex items-center gap-2'>
                  <FileUp className='h-5 w-5 text-brand-teal' />
                  Bulk User Upload
                </DialogTitle>
                <DialogDescription>
                  Upload a CSV file to import multiple users at once
                </DialogDescription>
              </DialogHeader>

              <div className='space-y-6 py-4'>
                {/* Upload Area */}
                {!uploadFile ? (
                  <div className='space-y-4'>
                    <div className='border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center'>
                      <Upload className='h-12 w-12 mx-auto text-gray-400 mb-4' />
                      <p className='text-sm text-gray-600 dark:text-gray-400 mb-4'>
                        Drop your CSV file here or click to browse
                      </p>
                      <Input
                        type='file'
                        accept='.csv'
                        onChange={handleFileUpload}
                        className='max-w-xs mx-auto'
                      />
                    </div>

                    <div className='flex items-center gap-2'>
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={handleDownloadTemplate}
                      >
                        <Download className='h-4 w-4 mr-2' />
                        Download Template
                      </Button>
                    </div>

                    <Alert className='border-blue-200 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-800'>
                      <AlertCircle className='h-4 w-4 text-blue-600 dark:text-blue-400' />
                      <AlertDescription className='text-blue-800 dark:text-blue-200'>
                        <strong>CSV Format:</strong> Name, Email, Role, Teams
                        (semicolon-separated)
                      </AlertDescription>
                    </Alert>
                  </div>
                ) : (
                  <div className='space-y-4'>
                    {/* File Info */}
                    <Card className='p-4 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
                      <div className='flex items-center justify-between'>
                        <div className='flex items-center gap-3'>
                          <div className='p-2 rounded-lg bg-brand-teal/10 dark:bg-brand-teal/20'>
                            <FileUp className='h-5 w-5 text-brand-teal' />
                          </div>
                          <div>
                            <p className='font-medium text-brand-blue dark:text-white'>
                              {uploadFile.name}
                            </p>
                            <p className='text-sm text-gray-600 dark:text-gray-400'>
                              {uploadPreview.length} user(s) found
                            </p>
                          </div>
                        </div>
                        <Button
                          variant='ghost'
                          size='sm'
                          onClick={() => {
                            setUploadFile(null);
                            setUploadPreview([]);
                          }}
                        >
                          <X className='h-4 w-4' />
                        </Button>
                      </div>
                    </Card>

                    {/* Preview Table */}
                    {uploadPreview.length > 0 && (
                      <div>
                        <h3 className='text-sm font-medium text-brand-blue dark:text-white mb-3'>
                          Preview (
                          {uploadPreview.filter((u) => u.isValid).length} valid,{" "}
                          {uploadPreview.filter((u) => !u.isValid).length}{" "}
                          errors)
                        </h3>
                        <div className='border border-gray-200 dark:border-[oklch(0.269_0_0)] rounded-lg overflow-hidden'>
                          <div className='max-h-96 overflow-y-auto'>
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead className='w-12'></TableHead>
                                  <TableHead>Name</TableHead>
                                  <TableHead>Email</TableHead>
                                  <TableHead>Role</TableHead>
                                  <TableHead>Teams</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {uploadPreview.map((user) => (
                                  <TableRow
                                    key={user.id}
                                    className={
                                      !user.isValid
                                        ? "bg-red-50 dark:bg-red-900/10"
                                        : ""
                                    }
                                  >
                                    <TableCell>
                                      {user.isValid ? (
                                        <Check className='h-4 w-4 text-green-600 dark:text-green-400' />
                                      ) : (
                                        <X className='h-4 w-4 text-red-600 dark:text-red-400' />
                                      )}
                                    </TableCell>
                                    <TableCell>{user.name || "-"}</TableCell>
                                    <TableCell>{user.email || "-"}</TableCell>
                                    <TableCell>{user.role}</TableCell>
                                    <TableCell>
                                      {user.teams.length > 0
                                        ? user.teams.join(", ")
                                        : "-"}
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <DialogFooter>
                <Button
                  variant='outline'
                  onClick={() => {
                    setIsBulkUploadOpen(false);
                    setUploadFile(null);
                    setUploadPreview([]);
                  }}
                  disabled={isProcessingUpload}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleBulkImport}
                  disabled={
                    !uploadFile ||
                    uploadPreview.length === 0 ||
                    isProcessingUpload
                  }
                  className='bg-brand-teal hover:bg-brand-teal/90 text-white'
                >
                  {isProcessingUpload ? (
                    <>
                      <div className='h-4 w-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin' />
                      Importing...
                    </>
                  ) : (
                    <>
                      <Upload className='h-4 w-4 mr-2' />
                      Import {
                        uploadPreview.filter((u) => u.isValid).length
                      }{" "}
                      Users
                    </>
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Dialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
            <DialogTrigger asChild>
              <Button
                className='bg-brand-teal hover:bg-brand-teal/90 text-white'
                onClick={() => resetForm()}
              >
                <UserPlus className='h-4 w-4 mr-2' />
                Add User
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New User</DialogTitle>
                <DialogDescription>
                  Create a new user account and assign their role and
                  permissions.
                </DialogDescription>
              </DialogHeader>
              <div className='space-y-4 py-4'>
                <div className='space-y-2'>
                  <Label htmlFor='name'>Full Name</Label>
                  <Input
                    id='name'
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        name: e.target.value,
                      })
                    }
                    placeholder='John Doe'
                  />
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='email'>Email Address</Label>
                  <Input
                    id='email'
                    type='email'
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        email: e.target.value,
                      })
                    }
                    placeholder='john.doe@company.com'
                  />
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='username'>Username</Label>
                  <Input
                    id='username'
                    value={formData.username}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        username: e.target.value,
                      })
                    }
                    placeholder='jdoe'
                  />
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='role'>Role</Label>
                  <Select
                    value={formData.role}
                    onValueChange={(value) =>
                      setFormData({
                        ...formData,
                        role: value as UserRole,
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(roleConfig).map(([key, { label }]) => (
                        <SelectItem key={key} value={key}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='teams'>Teams (Optional)</Label>
                  <div className='space-y-2'>
                    {availableTeams.map((team) => (
                      <div
                        key={team.id}
                        className='flex items-center space-x-2'
                      >
                        <Checkbox
                          id={`team-${team.id}`}
                          checked={formData.teams.includes(team.id)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setFormData({
                                ...formData,
                                teams: [...formData.teams, team.id],
                              });
                            } else {
                              setFormData({
                                ...formData,
                                teams: formData.teams.filter(
                                  (id) => id !== team.id
                                ),
                              });
                            }
                          }}
                        />
                        <label
                          htmlFor={`team-${team.id}`}
                          className='text-sm cursor-pointer'
                        >
                          {team.name}
                        </label>
                      </div>
                    ))}
                    {formData.teams.length > 0 && (
                      <p className='text-xs text-gray-600 dark:text-gray-400'>
                        {formData.teams.length} team(s) selected
                      </p>
                    )}
                  </div>
                </div>
                <div className='flex items-center justify-between'>
                  <Label htmlFor='status'>Active Status</Label>
                  <Switch
                    id='status'
                    checked={formData.status === "active"}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        status: checked ? "active" : "inactive",
                      })
                    }
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant='outline'
                  onClick={() => setIsAddUserOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleAddUser}
                  className='bg-brand-teal hover:bg-brand-teal/90 text-white'
                  disabled={
                    !formData.name || !formData.email || !formData.username
                  }
                >
                  Add User
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Search and Filters */}
      <Card className='p-4 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
        <div className='flex flex-col md:flex-row gap-4'>
          <div className='flex-1 relative'>
            <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400' />
            <Input
              placeholder='Search by name or email...'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className='pl-10'
            />
          </div>
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className='w-full md:w-[200px]'>
              <Filter className='h-4 w-4 mr-2' />
              <SelectValue placeholder='Filter by role' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>All Roles</SelectItem>
              {Object.entries(roleConfig).map(([key, { label }]) => (
                <SelectItem key={key} value={key}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className='w-full md:w-[200px]'>
              <SelectValue placeholder='Filter by status' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>All Status</SelectItem>
              <SelectItem value='active'>Active</SelectItem>
              <SelectItem value='inactive'>Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Bulk Actions Bar */}
      {selectedUserIds.length > 0 && (
        <Card className='p-4 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
          <div className='flex flex-col md:flex-row items-start md:items-center justify-between gap-4'>
            <div className='flex items-center gap-2'>
              <CheckCircle2 className='h-4 w-4 text-brand-teal' />
              <span className='text-sm font-medium text-brand-blue dark:text-white'>
                {selectedUserIds.length} user(s) selected
              </span>
            </div>
            <div className='flex flex-wrap gap-2'>
              <Select onValueChange={handleBulkRoleChange}>
                <SelectTrigger className='w-full md:w-[180px]'>
                  <SelectValue placeholder='Assign role' />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(roleConfig).map(([key, { label }]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select onValueChange={handleBulkTeamAssign}>
                <SelectTrigger className='w-full md:w-[180px]'>
                  <SelectValue placeholder='Assign to team' />
                </SelectTrigger>
                <SelectContent>
                  {availableTeams.map((team) => (
                    <SelectItem key={team.id} value={team.id}>
                      {team.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button
                variant='destructive'
                size='sm'
                onClick={handleBulkDeactivate}
              >
                <UserX className='h-4 w-4 mr-2' />
                Deactivate
              </Button>

              <Button
                variant='outline'
                size='sm'
                onClick={() => {
                  setSelectedUserIds([]);
                }}
              >
                Clear Selection
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Users Table - Desktop */}
      <Card className='hidden md:block border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
        <div className='overflow-x-auto'>
          <Table>
            <TableHeader>
              <TableRow className='border-b border-gray-200 dark:border-[oklch(0.269_0_0)]'>
                <TableHead className='w-12 text-center'>
                  <div className='flex justify-center'>
                    <Checkbox
                      checked={
                        selectedUserIds.length === filteredUsers.length &&
                        filteredUsers.length > 0
                      }
                      onCheckedChange={toggleSelectAll}
                    />
                  </div>
                </TableHead>
                <TableHead className='text-gray-600 dark:text-gray-400'>
                  User
                </TableHead>
                <TableHead className='text-gray-600 dark:text-gray-400'>
                  Username
                </TableHead>
                <TableHead className='text-gray-600 dark:text-gray-400'>
                  Role
                </TableHead>
                <TableHead className='text-gray-600 dark:text-gray-400'>
                  Status
                </TableHead>
                <TableHead className='text-gray-600 dark:text-gray-400'>
                  Created
                </TableHead>
                <TableHead className='text-gray-600 dark:text-gray-400 text-right pr-4'>
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className='text-center py-8 text-gray-600 dark:text-gray-400'
                  >
                    No users found matching your criteria
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className='text-center'>
                      <div className='flex justify-center'>
                        <Checkbox
                          checked={selectedUserIds.includes(user.id)}
                          onCheckedChange={() => toggleUserSelection(user.id)}
                        />
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className='flex items-center gap-3'>
                        <Avatar className='w-10 h-10'>
                          <AvatarFallback className='bg-brand-teal text-white'>
                            {getInitials(user.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className='text-brand-blue dark:text-white'>
                            {user.name}
                          </div>
                          <div className='text-sm text-gray-600 dark:text-gray-400'>
                            {user.email}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className='text-gray-600 dark:text-gray-400'>
                      {user.username}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={roleConfig[user.role].color}
                        variant='secondary'
                      >
                        {roleConfig[user.role].label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          user.status === "active" ? "default" : "secondary"
                        }
                        className={
                          user.status === "active"
                            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                            : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400"
                        }
                      >
                        {user.status}
                      </Badge>
                    </TableCell>
                    <TableCell className='text-gray-600 dark:text-gray-400'>
                      {user.createdAt}
                    </TableCell>
                    <TableCell className='text-right'>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant='ghost' size='icon'>
                            <MoreVertical className='h-4 w-4' />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align='end'>
                          <DropdownMenuItem
                            onClick={() => openEditDialog(user)}
                          >
                            <Edit2 className='h-4 w-4 mr-2' />
                            Edit User
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleInviteUser(user)}
                          >
                            <Mail className='h-4 w-4 mr-2' />
                            Send Invitation
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleToggleStatus(user)}
                          >
                            <Shield className='h-4 w-4 mr-2' />
                            {user.status === "active"
                              ? "Deactivate"
                              : "Activate"}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => handleDeleteUser(user)}
                            className='text-red-600 dark:text-red-400'
                          >
                            <Trash2 className='h-4 w-4 mr-2' />
                            Delete User
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Users Cards - Mobile */}
      <div className='md:hidden space-y-3'>
        {filteredUsers.length === 0 ? (
          <Card className='border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)] p-6 text-center'>
            <p className='text-gray-600 dark:text-gray-400'>
              No users found matching your criteria
            </p>
          </Card>
        ) : (
          filteredUsers.map((user) => (
            <Card
              key={user.id}
              className='border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)] p-4'
            >
              {/* Header with Avatar, Name, and Actions */}
              <div className='flex items-start justify-between gap-3 mb-3'>
                <div className='flex items-center gap-3 flex-1 min-w-0'>
                  <Checkbox
                    checked={selectedUserIds.includes(user.id)}
                    onCheckedChange={() => toggleUserSelection(user.id)}
                    className='mt-1 flex-shrink-0'
                  />
                  <Avatar className='w-12 h-12 flex-shrink-0'>
                    <AvatarFallback className='bg-brand-teal text-white'>
                      {getInitials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className='flex-1 min-w-0'>
                    <div className='text-brand-blue dark:text-white truncate'>
                      {user.name}
                    </div>
                    <div className='text-sm text-gray-600 dark:text-gray-400 truncate'>
                      {user.email}
                    </div>
                    <div className='text-xs text-gray-500 dark:text-gray-500 mt-0.5'>
                      @{user.username}
                    </div>
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant='ghost'
                      size='icon'
                      className='flex-shrink-0'
                    >
                      <MoreVertical className='h-4 w-4' />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align='end'>
                    <DropdownMenuItem onClick={() => openEditDialog(user)}>
                      <User className='h-4 w-4 mr-2' />
                      Edit User
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() =>
                        handleStatusToggle(
                          user.id,
                          user.status === "active" ? "inactive" : "active"
                        )
                      }
                    >
                      {user.status === "active" ? "Deactivate" : "Activate"}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => handleDeleteUser(user)}
                      className='text-red-600 dark:text-red-400'
                    >
                      <Trash2 className='h-4 w-4 mr-2' />
                      Delete User
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {/* Role and Status Badges */}
              <div className='flex items-center gap-2 mb-3'>
                <Badge
                  className={roleConfig[user.role].color}
                  variant='secondary'
                >
                  {roleConfig[user.role].label}
                </Badge>
                <Badge
                  variant={user.status === "active" ? "default" : "secondary"}
                  className={
                    user.status === "active"
                      ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                      : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400"
                  }
                >
                  {user.status}
                </Badge>
              </div>

              {/* Created Date */}
              <div className='text-xs text-gray-500 dark:text-gray-500 pt-2 border-t border-gray-200 dark:border-[oklch(0.269_0_0)]'>
                Created: {user.createdAt}
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Edit User Dialog */}
      <Dialog open={isEditUserOpen} onOpenChange={setIsEditUserOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>
              Update user information, role, and permissions.
            </DialogDescription>
          </DialogHeader>
          <div className='space-y-4 py-4'>
            <div className='space-y-2'>
              <Label htmlFor='edit-name'>Full Name</Label>
              <Input
                id='edit-name'
                value={formData.name}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    name: e.target.value,
                  })
                }
              />
            </div>
            <div className='space-y-2'>
              <Label htmlFor='edit-email'>Email Address</Label>
              <Input
                id='edit-email'
                type='email'
                value={formData.email}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    email: e.target.value,
                  })
                }
              />
            </div>
            <div className='space-y-2'>
              <Label htmlFor='edit-username'>Username</Label>
              <Input
                id='edit-username'
                value={formData.username}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    username: e.target.value,
                  })
                }
              />
            </div>
            <div className='space-y-2'>
              <Label htmlFor='edit-role'>Role</Label>
              <Select
                value={formData.role}
                onValueChange={(value) =>
                  setFormData({
                    ...formData,
                    role: value as UserRole,
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(roleConfig).map(([key, { label }]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className='space-y-2'>
              <Label htmlFor='edit-teams'>Teams (Optional)</Label>
              <div className='space-y-2'>
                {availableTeams.map((team) => (
                  <div key={team.id} className='flex items-center space-x-2'>
                    <Checkbox
                      id={`edit-team-${team.id}`}
                      checked={formData.teams.includes(team.id)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setFormData({
                            ...formData,
                            teams: [...formData.teams, team.id],
                          });
                        } else {
                          setFormData({
                            ...formData,
                            teams: formData.teams.filter(
                              (id) => id !== team.id
                            ),
                          });
                        }
                      }}
                    />
                    <label
                      htmlFor={`edit-team-${team.id}`}
                      className='text-sm cursor-pointer'
                    >
                      {team.name}
                    </label>
                  </div>
                ))}
                {formData.teams.length > 0 && (
                  <p className='text-xs text-gray-600 dark:text-gray-400'>
                    {formData.teams.length} team(s) selected
                  </p>
                )}
              </div>
            </div>
            <div className='flex items-center justify-between'>
              <Label htmlFor='edit-status'>Active Status</Label>
              <Switch
                id='edit-status'
                checked={formData.status === "active"}
                onCheckedChange={(checked) =>
                  setFormData({
                    ...formData,
                    status: checked ? "active" : "inactive",
                  })
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant='outline' onClick={() => setIsEditUserOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleEditUser}
              className='bg-brand-teal hover:bg-brand-teal/90 text-white'
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
