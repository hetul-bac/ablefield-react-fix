import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Search, Plus } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
} from "../../ui/pagination";
import { Project, ProjectStatus, TeamData } from "../types";
import { ProjectTable } from "../components/ProjectTable";

interface ProjectsTabProps {
  projects: Project[];
  filteredProjects: Project[];
  projectSearchQuery: string;
  statusFilter: ProjectStatus | "All";
  isLoadingProjects: boolean;
  projectsError: any;
  userIsCompanyAdmin: boolean;
  mockTeams: TeamData[];
  totalCount?: number;
  currentPage?: number;
  hasNext?: boolean;
  hasPrevious?: boolean;
  onSearchChange: (query: string) => void;
  onStatusFilterChange: (status: ProjectStatus | "All") => void;
  onPageChange?: (page: number) => void;
  onCreateClick: () => void;
  onAssignMembers: (project: Project) => void;
  onEdit: (project: Project) => void;
  onDelete: (project: Project) => void;
  onRetry?: () => void;
}

export function ProjectsTab({
  projects,
  filteredProjects,
  projectSearchQuery,
  statusFilter,
  isLoadingProjects,
  projectsError,
  userIsCompanyAdmin,
  mockTeams,
  totalCount = 0,
  currentPage = 1,
  hasNext = false,
  hasPrevious = false,
  onSearchChange,
  onStatusFilterChange,
  onPageChange,
  onCreateClick,
  onAssignMembers,
  onEdit,
  onDelete,
  onRetry,
}: ProjectsTabProps) {
  return (
    <div className='space-y-6'>
      {/* Filters and Actions */}
      <div className='flex flex-col sm:flex-row gap-4'>
        <div className='flex flex-1 items-center gap-2 rounded-md border border-input bg-input-background px-3 py-2 h-10 transition-[color,box-shadow,border-color] focus-within:border-brand-teal focus-within:outline-none focus-within:ring-0'>
          <Search className='h-4 w-4 shrink-0 text-muted-foreground' />
          <Input
            placeholder='Search projects...'
            value={projectSearchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className='h-auto min-h-0 border-0 bg-transparent p-0 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0'
          />
        </div>

        <Select value={statusFilter} onValueChange={onStatusFilterChange}>
          <SelectTrigger className='w-full sm:w-[180px]' aria-label='Filter projects by status'>
            <SelectValue placeholder='Filter by status' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='All'>All Status</SelectItem>
            <SelectItem value='Active'>Active</SelectItem>
            <SelectItem value='Completed'>Completed</SelectItem>
            <SelectItem value='On Hold'>On Hold</SelectItem>
          </SelectContent>
        </Select>

        <Button
          onClick={onCreateClick}
          className='bg-brand-blue hover:bg-brand-blue/90 text-white'
        >
          <Plus className='w-4 h-4 mr-2' />
          New Project
        </Button>
      </div>

      {/* Projects Table */}
      <div className='rounded-lg border bg-card'>
        <ProjectTable
          projects={filteredProjects}
          isLoading={isLoadingProjects}
          error={projectsError}
          onRetry={onRetry}
          userIsCompanyAdmin={userIsCompanyAdmin}
          mockTeams={mockTeams}
          onAssignMembers={onAssignMembers}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </div>

      {/* Pagination */}
      {onPageChange && totalCount > 25 && (
        <div className='flex items-center justify-between'>
          <div className='text-sm text-muted-foreground'>
            Showing {Math.min((currentPage - 1) * 25 + 1, totalCount)} to{" "}
            {Math.min(currentPage * 25, totalCount)} of {totalCount} projects
          </div>
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => hasPrevious && onPageChange(currentPage - 1)}
                  className={
                    !hasPrevious
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>
              <PaginationItem>
                <span className='px-4 py-2 text-sm'>
                  Page {currentPage} of {Math.ceil(totalCount / 25)}
                </span>
              </PaginationItem>
              <PaginationItem>
                <PaginationNext
                  onClick={() => hasNext && onPageChange(currentPage + 1)}
                  className={
                    !hasNext
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}

      {/* Stats */}
      <div className='flex gap-6 text-sm text-muted-foreground'>
        <span>Total Projects: {totalCount || projects.length}</span>
        <span>
          Active: {projects.filter((p) => p.status === "Active").length}
        </span>
        <span>
          Completed: {projects.filter((p) => p.status === "Completed").length}
        </span>
        <span>
          On Hold: {projects.filter((p) => p.status === "On Hold").length}
        </span>
      </div>
    </div>
  );
}
