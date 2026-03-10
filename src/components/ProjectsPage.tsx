import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { Checkbox } from "./ui/checkbox";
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
} from "./ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Search, Plus, MoreVertical, Pencil, Trash2, FolderOpen, User } from "lucide-react";
import { showSuccessToast, showErrorToast } from "../lib/toast-notifications";
import { PageHeader } from "./PageHeader";

type ProjectStatus = "Active" | "Completed" | "On Hold";

interface Project {
  id: string;
  name: string;
  assignedTo: string;
  assignedToName: string;
  teams: string[]; // Array of team IDs
  status: ProjectStatus;
  createdDate: string;
  scanCount?: number;
}

interface Employee {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface Team {
  id: string;
  name: string;
}

// Mock employees from UserManagementPage
const mockEmployees: Employee[] = [
  {
    id: "1",
    name: "Sarah Johnson",
    email: "sarah.johnson@ablefield.com",
    role: "Super Admin",
  },
  {
    id: "2",
    name: "Michael Chen",
    email: "michael.chen@ablefield.com",
    role: "Team Lead",
  },
  {
    id: "3",
    name: "Emily Rodriguez",
    email: "emily.rodriguez@ablefield.com",
    role: "Compliance Officer",
  },
  {
    id: "4",
    name: "James Wilson",
    email: "james.wilson@ablefield.com",
    role: "Developer",
  },
  {
    id: "5",
    name: "Lisa Anderson",
    email: "lisa.anderson@ablefield.com",
    role: "Billing Admin",
  },
  {
    id: "6",
    name: "David Kim",
    email: "david.kim@ablefield.com",
    role: "Auditor",
  },
  {
    id: "7",
    name: "Rachel Green",
    email: "rachel.green@ablefield.com",
    role: "Team Member",
  },
];

// Mock teams
const mockTeams: Team[] = [
  { id: "team-1", name: "Healthcare Compliance" },
  { id: "team-2", name: "Financial Services" },
  { id: "team-3", name: "Engineering Team" },
  { id: "team-4", name: "Product Team" },
  { id: "team-5", name: "Marketing Team" },
  { id: "team-6", name: "Design Team" },
];

const mockProjects: Project[] = [
  {
    id: "1",
    name: "Ablefield Corporate Website",
    assignedTo: "2",
    assignedToName: "Michael Chen",
    teams: ["team-3", "team-6"],
    status: "Active",
    createdDate: "2025-01-15",
    scanCount: 15,
  },
  {
    id: "2",
    name: "Healthcare Portal Platform",
    assignedTo: "4",
    assignedToName: "James Wilson",
    teams: ["team-3"],
    status: "Active",
    createdDate: "2025-02-01",
    scanCount: 23,
  },
  {
    id: "3",
    name: "Financial Services Dashboard",
    assignedTo: "3",
    assignedToName: "Emily Rodriguez",
    teams: ["team-1", "team-2"],
    status: "On Hold",
    createdDate: "2025-01-20",
    scanCount: 8,
  },
  {
    id: "4",
    name: "Government Compliance System",
    assignedTo: "6",
    assignedToName: "David Kim",
    teams: ["team-1"],
    status: "Completed",
    createdDate: "2025-01-05",
    scanCount: 42,
  },
];

export function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>(mockProjects);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | "All">("All");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  
  // Form state
  const [projectName, setProjectName] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [selectedTeams, setSelectedTeams] = useState<string[]>([]);
  const [projectStatus, setProjectStatus] = useState<ProjectStatus>("Active");

  // Filter projects based on search and status
  const filteredProjects = projects.filter((project) => {
    const teamNames = project.teams.map(teamId => 
      mockTeams.find(t => t.id === teamId)?.name || ""
    ).join(" ");
    
    const matchesSearch = project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         project.assignedToName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         teamNames.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "All" || project.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Reset form
  const resetForm = () => {
    setProjectName("");
    setSelectedEmployee("");
    setSelectedTeams([]);
    setProjectStatus("Active");
  };

  // Handle create project
  const handleCreateProject = () => {
    if (!projectName.trim() || !selectedEmployee || selectedTeams.length === 0) {
      showErrorToast("Please fill in all required fields (including at least one team)");
      return;
    }

    const employee = mockEmployees.find(e => e.id === selectedEmployee);
    if (!employee) return;

    const newProject: Project = {
      id: String(projects.length + 1),
      name: projectName,
      assignedTo: selectedEmployee,
      assignedToName: employee.name,
      teams: selectedTeams,
      status: projectStatus,
      createdDate: new Date().toISOString().split("T")[0],
      scanCount: 0,
    };

    setProjects([...projects, newProject]);
    setIsCreateDialogOpen(false);
    resetForm();
    showSuccessToast(`Project "${projectName}" created successfully`);
  };

  // Handle edit project
  const handleEditProject = () => {
    if (!projectName.trim() || !selectedEmployee || selectedTeams.length === 0 || !selectedProject) {
      showErrorToast("Please fill in all required fields (including at least one team)");
      return;
    }

    const employee = mockEmployees.find(e => e.id === selectedEmployee);
    if (!employee) return;

    setProjects(
      projects.map((project) =>
        project.id === selectedProject.id
          ? { ...project, name: projectName, assignedTo: selectedEmployee, assignedToName: employee.name, teams: selectedTeams, status: projectStatus }
          : project
      )
    );

    setIsEditDialogOpen(false);
    setSelectedProject(null);
    resetForm();
    showSuccessToast(`Project "${projectName}" updated successfully`);
  };

  // Handle delete project
  const handleDeleteProject = () => {
    if (!selectedProject) return;

    setProjects(projects.filter((project) => project.id !== selectedProject.id));
    setIsDeleteDialogOpen(false);
    showSuccessToast(`Project "${selectedProject.name}" deleted successfully`);
    setSelectedProject(null);
  };

  // Open edit dialog with selected project data
  const openEditDialog = (project: Project) => {
    setSelectedProject(project);
    setProjectName(project.name);
    setSelectedEmployee(project.assignedTo);
    setSelectedTeams(project.teams);
    setProjectStatus(project.status);
    setIsEditDialogOpen(true);
  };

  // Open delete confirmation
  const openDeleteDialog = (project: Project) => {
    setSelectedProject(project);
    setIsDeleteDialogOpen(true);
  };

  // Get status badge variant
  const getStatusBadge = (status: ProjectStatus) => {
    switch (status) {
      case "Active":
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">Active</Badge>;
      case "Completed":
        return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">Completed</Badge>;
      case "On Hold":
        return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300">On Hold</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  // Get employee initials for avatar
  const getInitials = (name: string) => {
    const parts = name.split(" ");
    return parts.length >= 2 
      ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      : name.substring(0, 2).toUpperCase();
  };

  return (
    <>
      {/* Page Header */}
      <PageHeader
        title="Projects"
        description="Manage your projects and organize compliance scans by project"
        actions={
          <Button
            onClick={() => setIsCreateDialogOpen(true)}
            className="bg-brand-blue hover:bg-brand-blue/90 text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Project
          </Button>
        }
      />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-4 sm:space-y-6">
        {/* Filters and Actions */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Status Filter */}
          <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as ProjectStatus | "All")}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Status</SelectItem>
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="Completed">Completed</SelectItem>
              <SelectItem value="On Hold">On Hold</SelectItem>
            </SelectContent>
          </Select>

          {/* Create Project Button - Moved to PageHeader */}
        </div>

        {/* Projects Table - Desktop */}
        <div className="hidden md:block rounded-lg border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Project Name</TableHead>
                <TableHead>Assigned To</TableHead>
                <TableHead>Teams</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created Date</TableHead>
                <TableHead className="text-right">Scans</TableHead>
                <TableHead className="w-[70px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProjects.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                    {searchQuery || statusFilter !== "All" 
                      ? "No projects found matching your filters"
                      : "No projects yet. Create your first project to get started."}
                  </TableCell>
                </TableRow>
              ) : (
                filteredProjects.map((project) => (
                  <TableRow key={project.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <FolderOpen className="w-4 h-4 text-brand-blue dark:text-brand-teal" />
                        <span>{project.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {project.assignedToName}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {project.teams.map(teamId => {
                          const team = mockTeams.find(t => t.id === teamId);
                          return team ? (
                            <Badge key={teamId} variant="outline" className="text-xs">
                              {team.name}
                            </Badge>
                          ) : null;
                        })}
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(project.status)}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(project.createdDate).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground">
                      {project.scanCount || 0}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="w-4 h-4" />
                            <span className="sr-only">Open menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => openEditDialog(project)} className="cursor-pointer">
                            <Pencil className="w-4 h-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => openDeleteDialog(project)}
                            className="cursor-pointer text-destructive focus:text-destructive"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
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

        {/* Projects Cards - Mobile/Tablet */}
        <div className="md:hidden space-y-3">
          {filteredProjects.length === 0 ? (
            <div className="bg-card border rounded-lg p-6 text-center text-muted-foreground">
              {searchQuery || statusFilter !== "All" 
                ? "No projects found matching your filters"
                : "No projects yet. Create your first project to get started."}
            </div>
          ) : (
            filteredProjects.map((project) => (
              <div key={project.id} className="bg-card border rounded-lg p-4 space-y-3">
                {/* Project Name & Actions */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2 flex-1 min-w-0">
                    <FolderOpen className="w-4 h-4 text-brand-blue dark:text-brand-teal mt-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-brand-blue dark:text-white break-words">
                        {project.name}
                      </h3>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
                        <MoreVertical className="w-4 h-4" />
                        <span className="sr-only">Open menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => openEditDialog(project)} className="cursor-pointer">
                        <Pencil className="w-4 h-4 mr-2" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => openDeleteDialog(project)}
                        className="cursor-pointer text-destructive focus:text-destructive"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {/* Status & Scan Count */}
                <div className="flex items-center gap-2">
                  {getStatusBadge(project.status)}
                  <span className="text-xs text-muted-foreground">
                    • {project.scanCount || 0} scans
                  </span>
                </div>

                {/* Assigned To */}
                <div className="flex items-center gap-2 text-sm">
                  <User className="w-3.5 h-3.5 text-muted-foreground" />
                  <span className="text-muted-foreground">{project.assignedToName}</span>
                </div>

                {/* Teams */}
                {project.teams.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {project.teams.map(teamId => {
                      const team = mockTeams.find(t => t.id === teamId);
                      return team ? (
                        <Badge key={teamId} variant="outline" className="text-xs">
                          {team.name}
                        </Badge>
                      ) : null;
                    })}
                  </div>
                )}

                {/* Created Date */}
                <div className="text-xs text-muted-foreground pt-1 border-t">
                  Created {new Date(project.createdDate).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Stats */}
        <div className="mt-4 sm:mt-6 flex flex-wrap gap-3 sm:gap-6 text-xs sm:text-sm text-muted-foreground">
          <span>Total Projects: {projects.length}</span>
          <span>Active: {projects.filter((p) => p.status === "Active").length}</span>
          <span>Completed: {projects.filter((p) => p.status === "Completed").length}</span>
          <span>On Hold: {projects.filter((p) => p.status === "On Hold").length}</span>
        </div>

        {/* Create Project Dialog */}
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogContent className="max-w-[95vw] sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Create New Project</DialogTitle>
              <DialogDescription>
                Create a new project and assign it to an employee.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="project-name">
                  Project Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="project-name"
                  placeholder="e.g., Website Redesign 2024"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="employee-select">
                  Assign To <span className="text-destructive">*</span>
                </Label>
                <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
                  <SelectTrigger id="employee-select">
                    <SelectValue placeholder="Select an employee" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockEmployees.map((employee) => (
                      <SelectItem key={employee.id} value={employee.id}>
                        <div className="flex items-center gap-2">
                          <span>{employee.name}</span>
                          <span className="text-xs text-muted-foreground">({employee.role})</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="teams-select">
                  Teams <span className="text-destructive">*</span>
                </Label>
                <div className="border rounded-md p-3 space-y-2 max-h-[200px] overflow-y-auto">
                  {mockTeams.map((team) => (
                    <div key={team.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`team-${team.id}`}
                        checked={selectedTeams.includes(team.id)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedTeams([...selectedTeams, team.id]);
                          } else {
                            setSelectedTeams(selectedTeams.filter((id) => id !== team.id));
                          }
                        }}
                      />
                      <label
                        htmlFor={`team-${team.id}`}
                        className="text-sm cursor-pointer leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        {team.name}
                      </label>
                    </div>
                  ))}
                  {selectedTeams.length > 0 && (
                    <p className="text-xs text-muted-foreground pt-2 border-t">
                      {selectedTeams.length} team(s) selected
                    </p>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="status-select">Project Status</Label>
                <Select value={projectStatus} onValueChange={(value) => setProjectStatus(value as ProjectStatus)}>
                  <SelectTrigger id="status-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Completed">Completed</SelectItem>
                    <SelectItem value="On Hold">On Hold</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => { setIsCreateDialogOpen(false); resetForm(); }}>
                Cancel
              </Button>
              <Button onClick={handleCreateProject} className="bg-brand-blue hover:bg-brand-blue/90 text-white">
                Create Project
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit Project Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-[95vw] sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Edit Project</DialogTitle>
              <DialogDescription>
                Update project details and assignment.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-project-name">
                  Project Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="edit-project-name"
                  placeholder="e.g., Website Redesign 2024"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-employee-select">
                  Assign To <span className="text-destructive">*</span>
                </Label>
                <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
                  <SelectTrigger id="edit-employee-select">
                    <SelectValue placeholder="Select an employee" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockEmployees.map((employee) => (
                      <SelectItem key={employee.id} value={employee.id}>
                        <div className="flex items-center gap-2">
                          <span>{employee.name}</span>
                          <span className="text-xs text-muted-foreground">({employee.role})</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-teams-select">
                  Teams <span className="text-destructive">*</span>
                </Label>
                <div className="border rounded-md p-3 space-y-2 max-h-[200px] overflow-y-auto">
                  {mockTeams.map((team) => (
                    <div key={team.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`edit-team-${team.id}`}
                        checked={selectedTeams.includes(team.id)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedTeams([...selectedTeams, team.id]);
                          } else {
                            setSelectedTeams(selectedTeams.filter((id) => id !== team.id));
                          }
                        }}
                      />
                      <label
                        htmlFor={`edit-team-${team.id}`}
                        className="text-sm cursor-pointer leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        {team.name}
                      </label>
                    </div>
                  ))}
                  {selectedTeams.length > 0 && (
                    <p className="text-xs text-muted-foreground pt-2 border-t">
                      {selectedTeams.length} team(s) selected
                    </p>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-status-select">Project Status</Label>
                <Select value={projectStatus} onValueChange={(value) => setProjectStatus(value as ProjectStatus)}>
                  <SelectTrigger id="edit-status-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Completed">Completed</SelectItem>
                    <SelectItem value="On Hold">On Hold</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => { setIsEditDialogOpen(false); setSelectedProject(null); resetForm(); }}>
                Cancel
              </Button>
              <Button onClick={handleEditProject} className="bg-brand-blue hover:bg-brand-blue/90 text-white">
                Save Changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Project</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete "{selectedProject?.name}"? This action cannot be undone.
                {selectedProject?.scanCount && selectedProject.scanCount > 0 && (
                  <span className="block mt-2 text-amber-600 dark:text-amber-400">
                    This project has {selectedProject.scanCount} associated scans.
                  </span>
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setSelectedProject(null)}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeleteProject}
                className="bg-destructive hover:bg-destructive/90 text-white"
              >
                Delete Project
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </>
  );
}