import React, { useState } from "react";
import {
  Users,
  UserPlus,
  Download,
  Upload,
  Search,
  MoreVertical,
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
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

// Type definitions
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
  profilePicture?: string;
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

interface SeatQuota {
  total: number;
  used: number;
  available: number;
  trialSeats: number;
}

// Mock data
const initialUsers: User[] = [
  {
    id: "1",
    name: "Sarah Johnson",
    email: "sarah.johnson@ablefield.com",
    username: "sjohnson",
    role: "orgAdmin",
    status: "active",
    createdAt: "Jan 15, 2025",
    profilePicture: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah",
  },
  {
    id: "2",
    name: "Michael Chen",
    email: "michael.chen@ablefield.com",
    username: "mchen",
    role: "teamLead",
    status: "active",
    createdAt: "Feb 3, 2025",
    profilePicture: "https://api.dicebear.com/7.x/avataaars/svg?seed=Michael",
  },
  {
    id: "3",
    name: "Emily Rodriguez",
    email: "emily.rodriguez@ablefield.com",
    username: "erodriguez",
    role: "compliance",
    status: "active",
    createdAt: "Feb 10, 2025",
    profilePicture: "https://api.dicebear.com/7.x/avataaars/svg?seed=Emily",
  },
  {
    id: "4",
    name: "James Wilson",
    email: "james.wilson@ablefield.com",
    username: "jwilson",
    role: "dev",
    status: "active",
    createdAt: "Mar 1, 2025",
    profilePicture: "https://api.dicebear.com/7.x/avataaars/svg?seed=James",
  },
  {
    id: "5",
    name: "Lisa Anderson",
    email: "lisa.anderson@ablefield.com",
    username: "landerson",
    role: "billingAdmin",
    status: "active",
    createdAt: "Jan 20, 2025",
    profilePicture: "https://api.dicebear.com/7.x/avataaars/svg?seed=Lisa",
  },
  {
    id: "6",
    name: "David Kim",
    email: "david.kim@ablefield.com",
    username: "dkim",
    role: "auditor",
    status: "active",
    createdAt: "Feb 15, 2025",
    profilePicture: "https://api.dicebear.com/7.x/avataaars/svg?seed=David",
  },
  {
    id: "7",
    name: "Rachel Green",
    email: "rachel.green@ablefield.com",
    username: "rgreen",
    role: "teamMember",
    status: "inactive",
    createdAt: "Mar 5, 2025",
    teams: [],
    seatType: "licensed",
    profilePicture: "https://api.dicebear.com/7.x/avataaars/svg?seed=Rachel",
  },
];

const initialTeams: Team[] = [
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
    createdAt: "Jan 15, 2025",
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
    createdAt: "Feb 10, 2025",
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
    createdAt: "Mar 5, 2025",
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
    createdAt: "Apr 12, 2025",
    createdBy: "Sarah Johnson",
  },
];

const mockSeatQuota: SeatQuota = {
  total: 50,
  used: 38,
  available: 12,
  trialSeats: 5,
};

const roleConfig: Record<UserRole, { label: string; color: string }> = {
  orgAdmin: {
    label: "Organization Admin",
    color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  },
  billingAdmin: {
    label: "Billing Admin",
    color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  },
  teamLead: {
    label: "Team Lead",
    color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  },
  teamMember: {
    label: "Team Member",
    color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  },
  auditor: {
    label: "Auditor",
    color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  },
  compliance: {
    label: "Compliance Officer",
    color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  },
  dev: {
    label: "Developer",
    color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  },
};

export default function UserManagementPageWithTabs() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("users");

  // Users state
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [isEditUserOpen, setIsEditUserOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    username: "",
    role: "teamMember" as UserRole,
    teams: [] as string[],
  });
  const [seatQuota] = useState<SeatQuota>(mockSeatQuota);

  // Teams state
  const [teams, setTeams] = useState<Team[]>(initialTeams);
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

  // User handlers
  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === "all" || user.role === roleFilter;
    const matchesStatus =
      statusFilter === "all" || user.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const stats = {
    total: users.length,
    active: users.filter((u) => u.status === "active").length,
    inactive: users.filter((u) => u.status === "inactive").length,
    licensed: users.filter((u) => u.seatType === "licensed").length,
  };

  const resetUserForm = () => {
    setFormData({
      name: "",
      email: "",
      username: "",
      role: "teamMember",
      teams: [],
    });
  };

  const handleAddUser = () => {
    if (!formData.name || !formData.email || !formData.username) {
      toast.error("Please fill in all required fields");
      return;
    }

    const newUser: User = {
      id: `${users.length + 1}`,
      ...formData,
      status: "active",
      createdAt: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      profilePicture: `https://api.dicebear.com/7.x/avataaars/svg?seed=${formData.name}`,
    };

    setUsers([...users, newUser]);
    setIsAddUserOpen(false);
    resetUserForm();
    toast.success("User added successfully", {
      description: `${newUser.name} has been added to the organization.`,
    });
  };

  const handleEditUser = () => {
    if (!selectedUser) return;

    const updatedUsers = users.map((user) =>
      user.id === selectedUser.id ? { ...user, ...formData } : user
    );

    setUsers(updatedUsers);
    setIsEditUserOpen(false);
    setSelectedUser(null);
    resetUserForm();
    toast.success("User updated successfully");
  };

  const handleDeleteUser = (user: User) => {
    if (confirm(`Are you sure you want to delete ${user.name}?`)) {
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
      teams: user.teams || [],
    });
    setIsEditUserOpen(true);
  };

  // Team handlers
  const filteredTeams = teams.filter(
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
    total: teams.length,
    active: teams.filter((t) => t.status === "active").length,
    archived: teams.filter((t) => t.status === "archived").length,
    totalMembers: teams.reduce((sum, team) => sum + team.memberCount, 0),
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
      id: `team-${teams.length + 1}`,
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

    setTeams([...teams, newTeam]);
    setIsCreateTeamOpen(false);
    resetTeamForm();
    toast.success("Team created successfully", {
      description: `${newTeam.name} has been created with ${newTeam.memberCount} member(s).`,
    });
  };

  const handleEditTeam = () => {
    if (!selectedTeam) return;

    const leadUser = users.find((u) => u.id === teamFormData.leadId);
    const updatedTeams = teams.map((team) =>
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

    setTeams(updatedTeams);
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
      const updatedTeams = teams.map((t) =>
        t.id === team.id ? { ...t, status: "archived" as "archived" } : t
      );
      setTeams(updatedTeams);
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
      setTeams(teams.filter((t) => t.id !== team.id));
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
            User & Team Management
          </h1>
          <p className='text-gray-600 dark:text-gray-400'>
            Manage users, teams, roles, and permissions across your organization
          </p>
        </div>
      </div>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className='space-y-6'
      >
        <TabsList className='grid w-full max-w-md grid-cols-2'>
          <TabsTrigger value='users' className='flex items-center gap-2'>
            <Users className='h-4 w-4' />
            Users
          </TabsTrigger>
          <TabsTrigger value='teams' className='flex items-center gap-2'>
            <Building className='h-4 w-4' />
            Teams
          </TabsTrigger>
        </TabsList>

        {/* Users Tab */}
        <TabsContent value='users' className='space-y-6'>
          {/* Stats Cards */}

          {/* Controls */}
          <div className='flex flex-col sm:flex-row gap-4'>
            <div className='relative flex-1'>
              <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400' />
              <Input
                placeholder='Search users by name or email...'
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className='pl-10'
              />
            </div>
            <div className='flex gap-2'>
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className='w-[180px]'>
                  <SelectValue placeholder='Filter by role' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>All Roles</SelectItem>
                  <SelectItem value='orgAdmin'>Organization Admin</SelectItem>
                  <SelectItem value='billingAdmin'>Billing Admin</SelectItem>
                  <SelectItem value='teamLead'>Team Lead</SelectItem>
                  <SelectItem value='teamMember'>Team Member</SelectItem>
                  <SelectItem value='compliance'>Compliance Officer</SelectItem>
                  <SelectItem value='auditor'>Auditor</SelectItem>
                  <SelectItem value='dev'>Developer</SelectItem>
                </SelectContent>
              </Select>

              <Dialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
                <DialogTrigger asChild>
                  <Button className='bg-brand-teal hover:bg-brand-teal/90 text-white'>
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
                      <Label htmlFor='role'>Role</Label>
                      <Select
                        value={formData.role}
                        onValueChange={(value: UserRole) =>
                          setFormData({
                            ...formData,
                            role: value,
                          })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value='orgAdmin'>
                            Organization Admin
                          </SelectItem>
                          <SelectItem value='billingAdmin'>
                            Billing Admin
                          </SelectItem>
                          <SelectItem value='teamLead'>Team Lead</SelectItem>
                          <SelectItem value='teamMember'>
                            Team Member
                          </SelectItem>
                          <SelectItem value='compliance'>
                            Compliance Officer
                          </SelectItem>
                          <SelectItem value='auditor'>Auditor</SelectItem>
                          <SelectItem value='dev'>Developer</SelectItem>
                        </SelectContent>
                      </Select>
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
                    >
                      Add User
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Users Table */}
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className='text-right'>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>{user.name}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Badge className={roleConfig[user.role].color}>
                        {roleConfig[user.role].label}
                      </Badge>
                    </TableCell>
                    <TableCell>{user.createdAt}</TableCell>
                    <TableCell className='text-right'>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant='ghost' size='sm'>
                            <MoreVertical className='h-4 w-4' />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align='end'>
                          <DropdownMenuItem
                            onClick={() => openEditDialog(user)}
                          >
                            <Edit2 className='h-4 w-4 mr-2' />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleToggleStatus(user)}
                          >
                            {user.status === "active" ? (
                              <>
                                <UserX className='h-4 w-4 mr-2' />
                                Deactivate
                              </>
                            ) : (
                              <>
                                <UserCheck className='h-4 w-4 mr-2' />
                                Activate
                              </>
                            )}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => handleDeleteUser(user)}
                            className='text-red-600'
                          >
                            <Trash2 className='h-4 w-4 mr-2' />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          {/* Edit User Dialog */}
          <Dialog open={isEditUserOpen} onOpenChange={setIsEditUserOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit User</DialogTitle>
                <DialogDescription>
                  Update user information and permissions.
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
                  <Label htmlFor='edit-role'>Role</Label>
                  <Select
                    value={formData.role}
                    onValueChange={(value: UserRole) =>
                      setFormData({ ...formData, role: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='orgAdmin'>
                        Organization Admin
                      </SelectItem>
                      <SelectItem value='billingAdmin'>
                        Billing Admin
                      </SelectItem>
                      <SelectItem value='teamLead'>Team Lead</SelectItem>
                      <SelectItem value='teamMember'>Team Member</SelectItem>
                      <SelectItem value='compliance'>
                        Compliance Officer
                      </SelectItem>
                      <SelectItem value='auditor'>Auditor</SelectItem>
                      <SelectItem value='dev'>Developer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant='outline'
                  onClick={() => setIsEditUserOpen(false)}
                >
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
        </TabsContent>

        {/* Teams Tab */}
        <TabsContent value='teams' className='space-y-6'>
          {/* Team Stats */}

          {/* Team Controls */}
          <div className='flex flex-col sm:flex-row gap-4'>
            <div className='relative flex-1'>
              <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400' />
              <Input
                placeholder='Search teams...'
                value={teamSearchQuery}
                onChange={(e) => setTeamSearchQuery(e.target.value)}
                className='pl-10'
              />
            </div>
            <Dialog open={isCreateTeamOpen} onOpenChange={setIsCreateTeamOpen}>
              <DialogTrigger asChild>
                <Button className='bg-brand-teal hover:bg-brand-teal/90 text-white'>
                  <Plus className='h-4 w-4 mr-2' />
                  Create Team
                </Button>
              </DialogTrigger>
              <DialogContent className='max-w-2xl max-h-[90vh] overflow-y-auto'>
                <DialogHeader>
                  <DialogTitle>Create New Team</DialogTitle>
                  <DialogDescription>
                    Set up a new team with members and permissions.
                  </DialogDescription>
                </DialogHeader>
                <div className='space-y-4 py-4'>
                  <div className='space-y-2'>
                    <Label htmlFor='team-name'>Team Name *</Label>
                    <Input
                      id='team-name'
                      value={teamFormData.name}
                      onChange={(e) =>
                        setTeamFormData({
                          ...teamFormData,
                          name: e.target.value,
                        })
                      }
                      placeholder='e.g., Healthcare Compliance'
                    />
                  </div>
                  <div className='space-y-2'>
                    <Label htmlFor='team-description'>Description</Label>
                    <Textarea
                      id='team-description'
                      value={teamFormData.description}
                      onChange={(e) =>
                        setTeamFormData({
                          ...teamFormData,
                          description: e.target.value,
                        })
                      }
                      placeholder='Brief description of team purpose...'
                      rows={3}
                    />
                  </div>
                  <div className='space-y-2'>
                    <Label htmlFor='team-lead'>Team Lead</Label>
                    <Select
                      value={teamFormData.leadId}
                      onValueChange={(value) =>
                        setTeamFormData({
                          ...teamFormData,
                          leadId: value,
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder='Select team lead...' />
                      </SelectTrigger>
                      <SelectContent>
                        {users.map((user) => (
                          <SelectItem key={user.id} value={user.id}>
                            {user.name} - {roleConfig[user.role].label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className='space-y-2'>
                    <Label>Team Members</Label>
                    <Select
                      onValueChange={(userId) => {
                        if (!teamFormData.memberIds.includes(userId)) {
                          setTeamFormData({
                            ...teamFormData,
                            memberIds: [...teamFormData.memberIds, userId],
                          });
                        }
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder='Select team members...' />
                      </SelectTrigger>
                      <SelectContent>
                        {users
                          .filter(
                            (user) => !teamFormData.memberIds.includes(user.id)
                          )
                          .map((user) => (
                            <SelectItem key={user.id} value={user.id}>
                              {user.name || user.email}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                    {teamFormData.memberIds.length > 0 && (
                      <div className='flex flex-wrap gap-2 mt-2'>
                        {teamFormData.memberIds.map((memberId) => {
                          const member = users.find((u) => u.id === memberId);
                          return member ? (
                            <Badge
                              key={memberId}
                              variant='secondary'
                              className='pr-1'
                            >
                              {member.name || member.email}
                              <button
                                type='button'
                                onClick={() =>
                                  setTeamFormData({
                                    ...teamFormData,
                                    memberIds: teamFormData.memberIds.filter(
                                      (id) => id !== memberId
                                    ),
                                  })
                                }
                                className='ml-1 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-full p-0.5'
                              >
                                <X className='h-3 w-3' />
                              </button>
                            </Badge>
                          ) : null;
                        })}
                      </div>
                    )}
                  </div>
                  <div className='space-y-2'>
                    <Label>Visibility Policy</Label>
                    <RadioGroup
                      value={teamFormData.visibilityPolicy}
                      onValueChange={(value: "personal" | "team") =>
                        setTeamFormData({
                          ...teamFormData,
                          visibilityPolicy: value,
                        })
                      }
                    >
                      <div className='flex items-center space-x-2'>
                        <RadioGroupItem value='personal' id='personal' />
                        <Label htmlFor='personal' className='cursor-pointer'>
                          Visible to Team
                        </Label>
                      </div>
                      <div className='flex items-center space-x-2'>
                        <RadioGroupItem value='team' id='team' />
                        <Label htmlFor='team' className='cursor-pointer'>
                          Public to Organization
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant='outline'
                    onClick={() => setIsCreateTeamOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleCreateTeam}
                    className='bg-brand-teal hover:bg-brand-teal/90 text-white'
                  >
                    Create Team
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {/* Teams Table */}
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Team Name</TableHead>
                  <TableHead>Team Lead</TableHead>
                  <TableHead>Members</TableHead>
                  <TableHead>Visibility</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className='text-right'>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTeams.map((team) => (
                  <TableRow key={team.id}>
                    <TableCell>
                      <div>
                        <div>{team.name}</div>
                        {team.description && (
                          <div className='text-sm text-gray-500'>
                            {team.description}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{team.leadName || "No lead assigned"}</TableCell>
                    <TableCell>
                      <div className='flex items-center gap-2'>
                        <Users className='h-4 w-4 text-gray-400' />
                        {team.memberCount}
                        {team.maxMembers && ` / ${team.maxMembers}`}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant='outline'
                        className={
                          team.visibilityPolicy === "team"
                            ? "border-brand-teal text-brand-teal"
                            : ""
                        }
                      >
                        {team.visibilityPolicy}
                      </Badge>
                    </TableCell>
                    <TableCell>{team.createdAt}</TableCell>
                    <TableCell className='text-right'>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant='ghost' size='sm'>
                            <MoreVertical className='h-4 w-4' />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align='end'>
                          <DropdownMenuItem
                            onClick={() => openEditTeamDialog(team)}
                          >
                            <Edit2 className='h-4 w-4 mr-2' />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleArchiveTeam(team)}
                          >
                            <Archive className='h-4 w-4 mr-2' />
                            Archive
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => handleDeleteTeam(team)}
                            className='text-red-600'
                          >
                            <Trash2 className='h-4 w-4 mr-2' />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          {/* Edit Team Dialog */}
          <Dialog open={isEditTeamOpen} onOpenChange={setIsEditTeamOpen}>
            <DialogContent className='max-w-2xl max-h-[90vh] overflow-y-auto'>
              <DialogHeader>
                <DialogTitle>Edit Team</DialogTitle>
                <DialogDescription>
                  Update team information and members.
                </DialogDescription>
              </DialogHeader>
              <div className='space-y-4 py-4'>
                <div className='space-y-2'>
                  <Label htmlFor='edit-team-name'>Team Name *</Label>
                  <Input
                    id='edit-team-name'
                    value={teamFormData.name}
                    onChange={(e) =>
                      setTeamFormData({
                        ...teamFormData,
                        name: e.target.value,
                      })
                    }
                  />
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='edit-team-description'>Description</Label>
                  <Textarea
                    id='edit-team-description'
                    value={teamFormData.description}
                    onChange={(e) =>
                      setTeamFormData({
                        ...teamFormData,
                        description: e.target.value,
                      })
                    }
                    rows={3}
                  />
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='edit-team-lead'>Team Lead</Label>
                  <Select
                    value={teamFormData.leadId}
                    onValueChange={(value) =>
                      setTeamFormData({
                        ...teamFormData,
                        leadId: value,
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder='Select team lead...' />
                    </SelectTrigger>
                    <SelectContent>
                      {users.map((user) => (
                        <SelectItem key={user.id} value={user.id}>
                          {user.name} - {roleConfig[user.role].label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className='space-y-2'>
                  <Label>Team Members</Label>
                  <Select
                    onValueChange={(userId) => {
                      if (!teamFormData.memberIds.includes(userId)) {
                        setTeamFormData({
                          ...teamFormData,
                          memberIds: [...teamFormData.memberIds, userId],
                        });
                      }
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder='Select team members...' />
                    </SelectTrigger>
                    <SelectContent>
                      {users
                        .filter(
                          (user) => !teamFormData.memberIds.includes(user.id)
                        )
                        .map((user) => (
                          <SelectItem key={user.id} value={user.id}>
                            {user.name || user.email}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  {teamFormData.memberIds.length > 0 && (
                    <div className='flex flex-wrap gap-2 mt-2'>
                      {teamFormData.memberIds.map((memberId) => {
                        const member = users.find((u) => u.id === memberId);
                        return member ? (
                          <Badge
                            key={memberId}
                            variant='secondary'
                            className='pr-1'
                          >
                            {member.name || member.email}
                            <button
                              type='button'
                              onClick={() =>
                                setTeamFormData({
                                  ...teamFormData,
                                  memberIds: teamFormData.memberIds.filter(
                                    (id) => id !== memberId
                                  ),
                                })
                              }
                              className='ml-1 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-full p-0.5'
                            >
                              <X className='h-3 w-3' />
                            </button>
                          </Badge>
                        ) : null;
                      })}
                    </div>
                  )}
                </div>
                <div className='space-y-2'>
                  <Label>Visibility Policy</Label>
                  <RadioGroup
                    value={teamFormData.visibilityPolicy}
                    onValueChange={(value: "personal" | "team") =>
                      setTeamFormData({
                        ...teamFormData,
                        visibilityPolicy: value,
                      })
                    }
                  >
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='personal' id='edit-personal' />
                      <Label htmlFor='edit-personal' className='cursor-pointer'>
                        Visible to Team
                      </Label>
                    </div>
                    <div className='flex items-center space-x-2'>
                      <RadioGroupItem value='team' id='edit-team' />
                      <Label htmlFor='edit-team' className='cursor-pointer'>
                        Public to Organization
                      </Label>
                    </div>
                  </RadioGroup>
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant='outline'
                  onClick={() => setIsEditTeamOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleEditTeam}
                  className='bg-brand-teal hover:bg-brand-teal/90 text-white'
                >
                  Save Changes
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </TabsContent>
      </Tabs>
    </div>
  );
}
