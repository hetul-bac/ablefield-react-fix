import { useNavigate } from "react-router-dom";
import { FolderKanban, Plus } from "lucide-react";
import { Button } from "./ui/button";

interface NoProjectsEmptyStateProps {
  /** Whether the user has permission to add/create projects (e.g. workspace settings access) */
  canAddProject: boolean;
  /** Short context for the description, e.g. "scan a website", "run manual checks", "scan PDFs" */
  contextLabel: string;
  className?: string;
}

export function NoProjectsEmptyState({
  canAddProject,
  contextLabel,
  className = "",
}: NoProjectsEmptyStateProps) {
  const navigate = useNavigate();

  return (
    <div
      className={`border-2 border-dashed border-muted-foreground/30 rounded-lg p-12 text-center bg-muted/20 ${className}`}
    >
      <div className='flex flex-col items-center gap-4'>
        <div className='rounded-full bg-brand-blue/10 p-4'>
          <FolderKanban className='h-12 w-12 text-brand-blue' />
        </div>
        <div className='space-y-2'>
          <h3 className='text-xl font-semibold text-foreground'>
            No Projects Found
          </h3>
          <p className='text-sm text-muted-foreground max-w-md'>
            You need to create a project first before you can {contextLabel}.
            Projects help organize your accessibility scans and track compliance
            over time.
          </p>
        </div>
        {canAddProject ? (
          <Button
            onClick={() => navigate("/settings/workspace")}
            className='mt-4 bg-brand-blue hover:bg-brand-blue/90 text-white'
            size='lg'
          >
            <Plus className='h-4 w-4 mr-2' />
            Create Your First Project
          </Button>
        ) : (
          <p className='text-sm text-muted-foreground mt-2 max-w-md'>
            You don’t have permission to create projects. Contact your
            administrator to get access to a project or to create one.
          </p>
        )}
      </div>
    </div>
  );
}
