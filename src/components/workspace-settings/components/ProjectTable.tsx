import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../ui/dropdown-menu";
import { FolderOpen, MoreVertical, Pencil, Trash2, Users } from "lucide-react";
import { Project, ProjectStatus, TeamData } from "../types";
import { getStatusBadge, formatDate } from "../utils/helpers";

interface ProjectTableProps {
  projects: Project[];
  isLoading: boolean;
  error: any;
  onRetry?: () => void;
  userIsCompanyAdmin: boolean;
  mockTeams: TeamData[];
  onAssignMembers: (project: Project) => void;
  onEdit: (project: Project) => void;
  onDelete: (project: Project) => void;
}

export function ProjectTable({
  projects,
  isLoading,
  error,
  onRetry,
  userIsCompanyAdmin,
  mockTeams,
  onAssignMembers,
  onEdit,
  onDelete,
}: ProjectTableProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-brand-blue border-r-transparent"></div>
          <p className="mt-4 text-sm text-muted-foreground">
            Loading projects...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <p className="text-sm text-destructive">
            Failed to load projects. Please try again.
          </p>
          {onRetry && (
            <Button
              variant="outline"
              size="sm"
              onClick={onRetry}
              className="mt-4"
            >
              Retry
            </Button>
          )}
        </div>
      </div>
    );
  }

  if (projects.length === 0) {
    return (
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
          <TableRow>
            <TableCell
              colSpan={7}
              className="text-center text-muted-foreground py-8"
            >
              No projects yet. Create your first project to get started.
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Project Name</TableHead>
          <TableHead>Assigned Members</TableHead>
          <TableHead>Teams</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Created Date</TableHead>
          <TableHead className="text-right">Scans</TableHead>
          <TableHead className="w-[70px]"></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {projects.map((project) => (
          <TableRow key={project.id}>
            <TableCell>
              <div className="flex items-center gap-2">
                <FolderOpen className="w-4 h-4 text-brand-blue dark:text-brand-teal" />
                <span>{project.name}</span>
              </div>
            </TableCell>
            <TableCell>{project.assignedMemberCount || "—"}</TableCell>
            <TableCell>
              {project.teams.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                  {project.teams.map((teamId) => {
                    const team = mockTeams.find((t) => t.id === teamId);
                    return team ? (
                      <Badge key={teamId} variant="outline" className="text-xs">
                        {team.name}
                      </Badge>
                    ) : null;
                  })}
                </div>
              ) : (
                <span className="text-muted-foreground">—</span>
              )}
            </TableCell>
            <TableCell>
              <Badge className={getStatusBadge(project.status)}>
                {project.status}
              </Badge>
            </TableCell>
            <TableCell className="text-muted-foreground">
              {formatDate(project.createdDate)}
            </TableCell>
            <TableCell className="text-right text-muted-foreground">
              {project.scanCount || 0}
            </TableCell>
            <TableCell>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {userIsCompanyAdmin && (
                    <DropdownMenuItem
                      onClick={() => onAssignMembers(project)}
                      className="cursor-pointer"
                    >
                      <Users className="w-4 h-4 mr-2" />
                      Assign Members
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem
                    onClick={() => onEdit(project)}
                    className="cursor-pointer"
                  >
                    <Pencil className="w-4 h-4 mr-2" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => onDelete(project)}
                    className="cursor-pointer text-destructive focus:text-destructive"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
