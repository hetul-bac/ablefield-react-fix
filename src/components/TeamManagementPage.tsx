import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MoreVertical,
  Users,
  UserPlus,
  Edit2,
  Trash2,
  Shield,
  Archive,
  Search,
  Plus,
  UserX,
  Building,
} from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback } from "./ui/avatar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "./ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Label } from "./ui/label";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { Checkbox } from "./ui/checkbox";
import { Textarea } from "./ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { toast } from "sonner";

// Type definitions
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

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

// Mock data
const mockUsers: User[] = [
  {
    id: "1",
    name: "Sarah Johnson",
    email: "sarah.johnson@ablefield.com",
    role: "orgAdmin",
  },
  {
    id: "2",
    name: "Michael Chen",
    email: "michael.chen@ablefield.com",
    role: "teamLead",
  },
  {
    id: "3",
    name: "Emily Rodriguez",
    email: "emily.rodriguez@ablefield.com",
    role: "compliance",
  },
  {
    id: "4",
    name: "James Wilson",
    email: "james.wilson@ablefield.com",
    role: "dev",
  },
  {
    id: "5",
    name: "Lisa Anderson",
    email: "lisa.anderson@ablefield.com",
    role: "billingAdmin",
  },
  {
    id: "6",
    name: "David Kim",
    email: "david.kim@ablefield.com",
    role: "auditor",
  },
  {
    id: "7",
    name: "Rachel Green",
    email: "rachel.green@ablefield.com",
    role: "teamMember",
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
];

export function TeamManagementPage() {
  const navigate = useNavigate();
  const [teams, setTeams] = useState<Team[]>(initialTeams);
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateTeamOpen, setIsCreateTeamOpen] = useState(false);
  const [isEditTeamOpen, setIsEditTeamOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [memberSearchQuery, setMemberSearchQuery] = useState("");

  // Form state
  const [teamFormData, setTeamFormData] = useState({
    name: "",
    description: "",
    leadId: "",
    memberIds: [] as string[],
    maxMembers: undefined as number | undefined,
    visibilityPolicy: "personal" as "personal" | "team",
  });

  const filteredTeams = teams.filter(
    (team) =>
      team.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      team.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const availableUsers = mockUsers.filter(
    (user) =>
      user.name.toLowerCase().includes(memberSearchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(memberSearchQuery.toLowerCase())
  );

  const stats = {
    total: teams.length,
    active: teams.filter((t) => t.status === "active").length,
    archived: teams.filter((t) => t.status === "archived").length,
    totalMembers: teams.reduce((sum, team) => sum + team.memberCount, 0),
  };

  const resetForm = () => {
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

    const leadUser = mockUsers.find((u) => u.id === teamFormData.leadId);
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
    resetForm();
    toast.success("Team created successfully", {
      description: `${newTeam.name} has been created with ${newTeam.memberCount} member(s).`,
    });
  };

  const handleEditTeam = () => {
    if (!selectedTeam) return;

    const leadUser = mockUsers.find((u) => u.id === teamFormData.leadId);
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
    resetForm();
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

  const openEditDialog = (team: Team) => {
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

  const handleViewTeam = (teamId: string) => {
    navigate(`/admin/teams/${teamId}`);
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
          <h1 className='text-3xl lg:text-4xl text-brand-blue dark:text-white'>
            Team Management
          </h1>
          <p className='text-gray-600 dark:text-gray-400 mt-1'>
            Create and manage teams, assign members, and configure visibility
            policies
          </p>
        </div>
        <Button
          onClick={() => {
            resetForm();
            setIsCreateTeamOpen(true);
          }}
          className='bg-brand-teal hover:bg-brand-teal/90 text-white'
        >
          <Plus className='h-4 w-4 mr-2' />
          Create Team
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
        <Card className='p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
          <div className='flex items-start justify-between'>
            <div>
              <p className='text-sm text-gray-600 dark:text-gray-400 mb-1'>
                Total Teams
              </p>
              <p className='text-3xl text-brand-blue dark:text-white'>
                {stats.total}
              </p>
            </div>
            <div className='p-3 rounded-lg bg-brand-teal/10 dark:bg-brand-teal/20'>
              <Users className='h-5 w-5 text-brand-teal' />
            </div>
          </div>
        </Card>

        <Card className='p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
          <div className='flex items-start justify-between'>
            <div>
              <p className='text-sm text-gray-600 dark:text-gray-400 mb-1'>
                Active Teams
              </p>
              <p className='text-3xl text-brand-blue dark:text-white'>
                {stats.active}
              </p>
            </div>
            <div className='p-3 rounded-lg bg-green-100 dark:bg-green-900/20'>
              <Building className='h-5 w-5 text-green-600 dark:text-green-400' />
            </div>
          </div>
        </Card>

        <Card className='p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
          <div className='flex items-start justify-between'>
            <div>
              <p className='text-sm text-gray-600 dark:text-gray-400 mb-1'>
                Archived Teams
              </p>
              <p className='text-3xl text-brand-blue dark:text-white'>
                {stats.archived}
              </p>
            </div>
            <div className='p-3 rounded-lg bg-gray-100 dark:bg-gray-800'>
              <Archive className='h-5 w-5 text-gray-600 dark:text-gray-400' />
            </div>
          </div>
        </Card>

        <Card className='p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
          <div className='flex items-start justify-between'>
            <div>
              <p className='text-sm text-gray-600 dark:text-gray-400 mb-1'>
                Total Members
              </p>
              <p className='text-3xl text-brand-blue dark:text-white'>
                {stats.totalMembers}
              </p>
            </div>
            <div className='p-3 rounded-lg bg-purple-100 dark:bg-purple-900/20'>
              <UserPlus className='h-5 w-5 text-purple-600 dark:text-purple-400' />
            </div>
          </div>
        </Card>
      </div>

      {/* Search */}
      <Card className='p-4 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
        <div className='relative'>
          <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400' />
          <Input
            placeholder='Search teams...'
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className='pl-10'
          />
        </div>
      </Card>

      {/* Teams Grid */}
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
        {filteredTeams.length === 0 ? (
          <Card className='col-span-full p-12 text-center border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
            <Users className='h-12 w-12 mx-auto text-gray-400 mb-4' />
            <h3 className='text-lg font-medium text-gray-900 dark:text-white mb-2'>
              No teams found
            </h3>
            <p className='text-gray-600 dark:text-gray-400 mb-4'>
              {searchQuery
                ? "Try adjusting your search"
                : "Get started by creating your first team"}
            </p>
            {!searchQuery && (
              <Button
                onClick={() => {
                  resetForm();
                  setIsCreateTeamOpen(true);
                }}
                className='bg-brand-teal hover:bg-brand-teal/90 text-white'
              >
                <Plus className='h-4 w-4 mr-2' />
                Create Team
              </Button>
            )}
          </Card>
        ) : (
          filteredTeams.map((team) => (
            <Card
              key={team.id}
              className='border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)] hover:shadow-lg transition-shadow'
            >
              <CardHeader>
                <div className='flex items-start justify-between'>
                  <div className='flex-1'>
                    <CardTitle className='text-brand-blue dark:text-white'>
                      {team.name}
                    </CardTitle>
                    <CardDescription className='text-sm text-gray-600 dark:text-gray-400 mt-1'>
                      {team.description || "No description"}
                    </CardDescription>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant='ghost' size='icon'>
                        <MoreVertical className='h-4 w-4' />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align='end'>
                      <DropdownMenuItem onClick={() => handleViewTeam(team.id)}>
                        <Users className='h-4 w-4 mr-2' />
                        View Members
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => openEditDialog(team)}>
                        <Edit2 className='h-4 w-4 mr-2' />
                        Edit Team
                      </DropdownMenuItem>
                      {team.status === "active" && (
                        <DropdownMenuItem
                          onClick={() => handleArchiveTeam(team)}
                        >
                          <Archive className='h-4 w-4 mr-2' />
                          Archive Team
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => handleDeleteTeam(team)}
                        className='text-red-600 dark:text-red-400'
                      >
                        <Trash2 className='h-4 w-4 mr-2' />
                        Delete Team
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent className='space-y-4'>
                {/* Team Lead */}
                <div className='flex items-center gap-2'>
                  <Shield className='h-4 w-4 text-brand-teal' />
                  <span className='text-sm text-gray-600 dark:text-gray-400'>
                    Lead:{" "}
                    <span className='text-brand-blue dark:text-white font-medium'>
                      {team.leadName || "Unassigned"}
                    </span>
                  </span>
                </div>

                {/* Member Count */}
                <div className='flex items-center gap-2'>
                  <Users className='h-4 w-4 text-brand-teal' />
                  <span className='text-sm text-gray-600 dark:text-gray-400'>
                    {team.memberCount} member(s)
                    {team.maxMembers && ` / ${team.maxMembers} max`}
                  </span>
                </div>

                {/* Visibility Policy */}
                <div className='flex items-center gap-2'>
                  <Badge variant='outline' className='text-xs'>
                    {team.visibilityPolicy === "personal"
                      ? "Personal Dashboards"
                      : "Team Dashboard"}
                  </Badge>
                  {team.status === "archived" && (
                    <Badge
                      variant='secondary'
                      className='text-xs bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                    >
                      Archived
                    </Badge>
                  )}
                </div>

                {/* Actions */}
                <div className='flex gap-2 pt-2'>
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={() => handleViewTeam(team.id)}
                    className='flex-1'
                  >
                    View Members
                  </Button>
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={() => openEditDialog(team)}
                  >
                    <Edit2 className='h-4 w-4' />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Create Team Dialog */}
      <Dialog open={isCreateTeamOpen} onOpenChange={setIsCreateTeamOpen}>
        <DialogContent className='max-w-2xl max-h-[90vh] overflow-y-auto'>
          <DialogHeader>
            <DialogTitle>Create New Team</DialogTitle>
            <DialogDescription>
              Set up a new team with members and visibility settings
            </DialogDescription>
          </DialogHeader>

          <div className='space-y-4 py-4'>
            {/* Team Name */}
            <div className='space-y-2'>
              <Label htmlFor='team-name'>
                Team Name <span className='text-red-500'>*</span>
              </Label>
              <Input
                id='team-name'
                value={teamFormData.name}
                onChange={(e) =>
                  setTeamFormData({ ...teamFormData, name: e.target.value })
                }
                placeholder='e.g., Healthcare Compliance Team'
              />
            </div>

            {/* Description */}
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
                placeholder="Brief description of the team's purpose"
                rows={3}
              />
            </div>

            {/* Team Lead */}
            <div className='space-y-2'>
              <Label htmlFor='team-lead'>Team Lead</Label>
              <Select
                value={teamFormData.leadId}
                onValueChange={(value) =>
                  setTeamFormData({ ...teamFormData, leadId: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder='Select team lead' />
                </SelectTrigger>
                <SelectContent>
                  {mockUsers
                    .filter(
                      (u) => u.role === "teamLead" || u.role === "orgAdmin"
                    )
                    .map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.name} ({user.email})
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            {/* Max Members */}
            <div className='space-y-2'>
              <Label htmlFor='max-members'>Maximum Team Size (Optional)</Label>
              <Input
                id='max-members'
                type='number'
                min='1'
                value={teamFormData.maxMembers || ""}
                onChange={(e) =>
                  setTeamFormData({
                    ...teamFormData,
                    maxMembers: e.target.value
                      ? parseInt(e.target.value)
                      : undefined,
                  })
                }
                placeholder='No limit'
              />
              <p className='text-xs text-gray-600 dark:text-gray-400'>
                Leave empty for unlimited team size
              </p>
            </div>

            {/* Visibility Policy */}
            <div className='space-y-3'>
              <Label>Team Member Visibility Policy</Label>
              <RadioGroup
                value={teamFormData.visibilityPolicy}
                onValueChange={(value) =>
                  setTeamFormData({
                    ...teamFormData,
                    visibilityPolicy: value as "personal" | "team",
                  })
                }
              >
                <div className='flex items-start space-x-2 p-4 border rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800'>
                  <RadioGroupItem value='personal' id='personal' />
                  <div className='flex-1'>
                    <Label
                      htmlFor='personal'
                      className='cursor-pointer font-medium'
                    >
                      Personal Dashboard (Option A)
                    </Label>
                    <p className='text-sm text-gray-600 dark:text-gray-400 mt-1'>
                      Team members can only see their own data and dashboards.
                      Privacy-focused for individual work.
                    </p>
                  </div>
                </div>

                <div className='flex items-start space-x-2 p-4 border rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800'>
                  <RadioGroupItem value='team' id='team' />
                  <div className='flex-1'>
                    <Label
                      htmlFor='team'
                      className='cursor-pointer font-medium'
                    >
                      Team Dashboard (Option B)
                    </Label>
                    <p className='text-sm text-gray-600 dark:text-gray-400 mt-1'>
                      Team members can see aggregated team data and dashboards.
                      Collaborative approach for team visibility.
                    </p>
                  </div>
                </div>
              </RadioGroup>
            </div>

            {/* Member Selection */}
            <div className='space-y-2'>
              <Label>Team Members</Label>
              <p className='text-sm text-gray-600 dark:text-gray-400'>
                Select users to add to this team
              </p>

              {/* Search users */}
              <div className='relative'>
                <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400' />
                <Input
                  placeholder='Search users...'
                  value={memberSearchQuery}
                  onChange={(e) => setMemberSearchQuery(e.target.value)}
                  className='pl-10'
                />
              </div>

              {/* User list with checkboxes */}
              <div className='border rounded-lg max-h-64 overflow-y-auto'>
                {availableUsers.length === 0 ? (
                  <div className='p-4 text-center text-sm text-gray-600 dark:text-gray-400'>
                    No users found
                  </div>
                ) : (
                  availableUsers.map((user) => (
                    <div
                      key={user.id}
                      className='flex items-center justify-between p-3 border-b last:border-b-0 hover:bg-gray-50 dark:hover:bg-gray-800'
                    >
                      <div className='flex items-center gap-3'>
                        <Checkbox
                          checked={teamFormData.memberIds.includes(user.id)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setTeamFormData({
                                ...teamFormData,
                                memberIds: [...teamFormData.memberIds, user.id],
                              });
                            } else {
                              setTeamFormData({
                                ...teamFormData,
                                memberIds: teamFormData.memberIds.filter(
                                  (id) => id !== user.id
                                ),
                              });
                            }
                          }}
                        />
                        <Avatar className='h-8 w-8'>
                          <AvatarFallback className='bg-brand-teal text-white text-xs'>
                            {getInitials(user.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className='text-sm font-medium text-brand-blue dark:text-white'>
                            {user.name}
                          </p>
                          <p className='text-xs text-gray-600 dark:text-gray-400'>
                            {user.email}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <p className='text-sm text-gray-600 dark:text-gray-400'>
                {teamFormData.memberIds.length} member(s) selected
                {teamFormData.maxMembers &&
                  ` (Max: ${teamFormData.maxMembers})`}
              </p>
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
              disabled={!teamFormData.name}
            >
              Create Team
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Team Dialog */}
      <Dialog open={isEditTeamOpen} onOpenChange={setIsEditUserOpen}>
        <DialogContent className='max-w-2xl max-h-[90vh] overflow-y-auto'>
          <DialogHeader>
            <DialogTitle>Edit Team</DialogTitle>
            <DialogDescription>
              Update team information, members, and settings
            </DialogDescription>
          </DialogHeader>

          <div className='space-y-4 py-4'>
            {/* Same form fields as Create Team */}
            <div className='space-y-2'>
              <Label htmlFor='edit-team-name'>
                Team Name <span className='text-red-500'>*</span>
              </Label>
              <Input
                id='edit-team-name'
                value={teamFormData.name}
                onChange={(e) =>
                  setTeamFormData({ ...teamFormData, name: e.target.value })
                }
                placeholder='e.g., Healthcare Compliance Team'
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
                placeholder="Brief description of the team's purpose"
                rows={3}
              />
            </div>

            <div className='space-y-2'>
              <Label htmlFor='edit-team-lead'>Team Lead</Label>
              <Select
                value={teamFormData.leadId}
                onValueChange={(value) =>
                  setTeamFormData({ ...teamFormData, leadId: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder='Select team lead' />
                </SelectTrigger>
                <SelectContent>
                  {mockUsers
                    .filter(
                      (u) => u.role === "teamLead" || u.role === "orgAdmin"
                    )
                    .map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.name} ({user.email})
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            <div className='space-y-2'>
              <Label htmlFor='edit-max-members'>
                Maximum Team Size (Optional)
              </Label>
              <Input
                id='edit-max-members'
                type='number'
                min='1'
                value={teamFormData.maxMembers || ""}
                onChange={(e) =>
                  setTeamFormData({
                    ...teamFormData,
                    maxMembers: e.target.value
                      ? parseInt(e.target.value)
                      : undefined,
                  })
                }
                placeholder='No limit'
              />
            </div>

            <div className='space-y-3'>
              <Label>Team Member Visibility Policy</Label>
              <RadioGroup
                value={teamFormData.visibilityPolicy}
                onValueChange={(value) =>
                  setTeamFormData({
                    ...teamFormData,
                    visibilityPolicy: value as "personal" | "team",
                  })
                }
              >
                <div className='flex items-start space-x-2 p-4 border rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800'>
                  <RadioGroupItem value='personal' id='edit-personal' />
                  <div className='flex-1'>
                    <Label
                      htmlFor='edit-personal'
                      className='cursor-pointer font-medium'
                    >
                      Personal Dashboard (Option A)
                    </Label>
                    <p className='text-sm text-gray-600 dark:text-gray-400 mt-1'>
                      Team members can only see their own data and dashboards.
                    </p>
                  </div>
                </div>

                <div className='flex items-start space-x-2 p-4 border rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800'>
                  <RadioGroupItem value='team' id='edit-team' />
                  <div className='flex-1'>
                    <Label
                      htmlFor='edit-team'
                      className='cursor-pointer font-medium'
                    >
                      Team Dashboard (Option B)
                    </Label>
                    <p className='text-sm text-gray-600 dark:text-gray-400 mt-1'>
                      Team members can see aggregated team data and dashboards.
                    </p>
                  </div>
                </div>
              </RadioGroup>
            </div>

            <div className='space-y-2'>
              <Label>Team Members</Label>
              <div className='relative'>
                <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400' />
                <Input
                  placeholder='Search users...'
                  value={memberSearchQuery}
                  onChange={(e) => setMemberSearchQuery(e.target.value)}
                  className='pl-10'
                />
              </div>

              <div className='border rounded-lg max-h-64 overflow-y-auto'>
                {availableUsers.map((user) => (
                  <div
                    key={user.id}
                    className='flex items-center justify-between p-3 border-b last:border-b-0 hover:bg-gray-50 dark:hover:bg-gray-800'
                  >
                    <div className='flex items-center gap-3'>
                      <Checkbox
                        checked={teamFormData.memberIds.includes(user.id)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setTeamFormData({
                              ...teamFormData,
                              memberIds: [...teamFormData.memberIds, user.id],
                            });
                          } else {
                            setTeamFormData({
                              ...teamFormData,
                              memberIds: teamFormData.memberIds.filter(
                                (id) => id !== user.id
                              ),
                            });
                          }
                        }}
                      />
                      <Avatar className='h-8 w-8'>
                        <AvatarFallback className='bg-brand-teal text-white text-xs'>
                          {getInitials(user.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className='text-sm font-medium text-brand-blue dark:text-white'>
                          {user.name}
                        </p>
                        <p className='text-xs text-gray-600 dark:text-gray-400'>
                          {user.email}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <p className='text-sm text-gray-600 dark:text-gray-400'>
                {teamFormData.memberIds.length} member(s) selected
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button variant='outline' onClick={() => setIsEditTeamOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleEditTeam}
              className='bg-brand-teal hover:bg-brand-teal/90 text-white'
              disabled={!teamFormData.name}
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
