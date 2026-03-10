import { useState } from "react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { FolderOpen, ChevronDown, Check } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { useProject, Project } from "../lib/project-context";
import { toast } from "sonner";

interface ProjectSelectorProps {
  variant?: "header" | "page";
}

export function ProjectSelector({ variant = "header" }: ProjectSelectorProps) {
  const { selectedProject, setSelectedProject, availableProjects } =
    useProject();

  const handleProjectChange = (project: Project) => {
    setSelectedProject(project);
    toast.success(`Switched to project: ${project.name}`);
  };

  const getModuleBadgeColor = (module: string) => {
    switch (module) {
      case "healthcare":
        return "bg-green-100 text-green-700 border-green-300";
      case "financial":
        return "bg-blue-100 text-blue-700 border-blue-300";
      case "workforce":
        return "bg-purple-100 text-purple-700 border-purple-300";
      default:
        return "bg-gray-100 text-gray-700 border-gray-300";
    }
  };

  const getModuleLabel = (module: string) => {
    switch (module) {
      case "healthcare":
        return "HIPAA";
      case "financial":
        return "SOX/ITGC";
      case "workforce":
        return "DCAA";
      default:
        return module;
    }
  };

  if (availableProjects.length === 0) {
    return null;
  }

  if (variant === "header") {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant='outline'
            className='gap-2 max-w-[280px]'
            aria-label='Select Project'
          >
            <FolderOpen
              className='w-4 h-4 text-brand-blue'
              aria-label='Project Icon'
            />
            <span className='truncate'>
              {selectedProject ? selectedProject.name : "Select Project"}
            </span>
            <ChevronDown
              className='w-4 h-4 ml-auto'
              aria-label='Chevron Down Icon'
            />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='start' className='w-[320px]'>
          <DropdownMenuLabel className='flex items-center gap-2'>
            <FolderOpen className='w-4 h-4' aria-label='Folder Open Icon' />
            Your Projects
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {availableProjects.map((project) => (
            <DropdownMenuItem
              key={project.id}
              onClick={() => handleProjectChange(project)}
              className='flex items-start gap-3 p-3 cursor-pointer'
            >
              <div className='flex-1 min-w-0'>
                <div className='flex items-center gap-2 mb-1'>
                  <span
                    className='font-medium truncate'
                    aria-label={`Project Name: ${project.name}`}
                  >
                    {project.name}
                  </span>
                  {selectedProject?.id === project.id && (
                    <Check className='w-4 h-4 text-brand-blue flex-shrink-0' />
                  )}
                </div>
                <p
                  className='text-xs text-muted-foreground truncate'
                  aria-label={`Project Description: ${project.description}`}
                >
                  {project.description}
                </p>
                <div className='mt-2'>
                  <Badge
                    variant='outline'
                    className={`text-xs ${getModuleBadgeColor(
                      project.complianceModule
                    )}`}
                    aria-label={`${project.complianceModule} Module Badge`}
                  >
                    {getModuleLabel(project.complianceModule)}
                  </Badge>
                </div>
              </div>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <div className='space-y-2'>
      <label className='text-sm font-medium'>Active Project</label>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant='outline' className='w-full justify-between'>
            <span className='flex items-center gap-2'>
              <FolderOpen className='w-4 h-4 text-brand-blue' />
              {selectedProject ? selectedProject.name : "Select Project"}
            </span>
            <ChevronDown className='w-4 h-4' />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='start' className='w-[400px]'>
          <DropdownMenuLabel>Your Assigned Projects</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {availableProjects.map((project) => (
            <DropdownMenuItem
              key={project.id}
              onClick={() => handleProjectChange(project)}
              className='flex items-start gap-3 p-3'
            >
              <div className='flex-1'>
                <div className='flex items-center gap-2 mb-1'>
                  <span className='font-medium'>{project.name}</span>
                  {selectedProject?.id === project.id && (
                    <Check className='w-4 h-4 text-brand-blue' />
                  )}
                </div>
                <p className='text-xs text-muted-foreground mb-2'>
                  {project.description}
                </p>
                <div className='flex items-center gap-2'>
                  <Badge
                    variant='outline'
                    className={`text-xs ${getModuleBadgeColor(
                      project.complianceModule
                    )}`}
                  >
                    {getModuleLabel(project.complianceModule)}
                  </Badge>
                  <span className='text-xs text-muted-foreground'>
                    Assigned:{" "}
                    {new Date(project.assignedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
