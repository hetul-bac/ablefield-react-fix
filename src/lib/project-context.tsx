import { createContext, useContext, useState, ReactNode, useEffect } from "react";

export interface Project {
  id: string;
  name: string;
  description: string;
  complianceModule: "healthcare" | "financial" | "workforce";
  status: "active" | "inactive";
  assignedAt: string;
}

interface ProjectContextType {
  selectedProject: Project | null;
  setSelectedProject: (project: Project | null) => void;
  availableProjects: Project[];
  setAvailableProjects: (projects: Project[]) => void;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

// Mock projects for Compliance Officer
export const mockComplianceOfficerProjects: Project[] = [
  {
    id: "proj-001",
    name: "Memorial",
    description: "HIPAA compliance for main hospital network",
    complianceModule: "healthcare",
    status: "active",
    assignedAt: "2024-01-15",
  },
  {
    id: "proj-002",
    name: "Community",
    description: "Primary care facility compliance monitoring",
    complianceModule: "healthcare",
    status: "active",
    assignedAt: "2024-02-10",
  },
  {
    id: "proj-003",
    name: "FinTech",
    description: "SOX-ITGC compliance for financial services",
    complianceModule: "financial",
    status: "active",
    assignedAt: "2024-03-01",
  },
  {
    id: "proj-004",
    name: "Defense",
    description: "DCAA compliance for government contracts",
    complianceModule: "workforce",
    status: "active",
    assignedAt: "2024-02-20",
  },
];

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [selectedProject, setSelectedProject] = useState<Project | null>(() => {
    // Try to load from localStorage
    try {
      const saved = localStorage.getItem("ablefield_selected_project");
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error("Failed to load selected project", e);
    }
    return null;
  });

  const [availableProjects, setAvailableProjects] = useState<Project[]>([]);

  // Save to localStorage when project changes
  useEffect(() => {
    if (selectedProject) {
      localStorage.setItem("ablefield_selected_project", JSON.stringify(selectedProject));
    } else {
      localStorage.removeItem("ablefield_selected_project");
    }
  }, [selectedProject]);

  return (
    <ProjectContext.Provider
      value={{
        selectedProject,
        setSelectedProject,
        availableProjects,
        setAvailableProjects,
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
}

export function useProject() {
  const context = useContext(ProjectContext);
  if (context === undefined) {
    throw new Error("useProject must be used within a ProjectProvider");
  }
  return context;
}