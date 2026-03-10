import { useState, useEffect } from "react";
import { PageHeader } from "./PageHeader";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Badge } from "./ui/badge";
import { Checkbox } from "./ui/checkbox";
import { Textarea } from "./ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  FolderKanban,
  Users,
  Building2,
  Mail,
  Plus,
  Trash2,
} from "lucide-react";
import { showSuccessToast, showErrorToast } from "../lib/toast-notifications";
import { useAppSelector } from "../store/hooks";
import { createCompany, updateCompany } from "../lib/api/companies";
import { CreateCompanyRequest, InviteAdminRequest } from "../types/api";
import { useCompanies } from "../hooks/useCompanies";
import { inviteCompanyAdmin } from "../lib/api/members";
import {
  useInviteCompanyMember,
  useCompanyMembers,
  useUpdateCompanyMemberRole,
  useDeleteCompanyMember,
  useAssignProjectMember,
  useProjectMembers,
  useDeleteProjectMember,
} from "../hooks/useMembers";
import {
  useUsers,
  useUpdateUserStatus,
  useDeleteUser,
} from "../hooks/useUsers";
import { updateProjectMember } from "../lib/api/members";
import {
  useProjects,
  useProjectsPaginated,
  useCreateProject,
  useDeleteProject,
} from "../hooks/useProjects";
import { updateProject } from "../lib/api/projects";
import { getCompanyRoles } from "../lib/api/companies";
import { useCompanyRoles } from "../hooks/useRoles";
import { useQueryClient } from "@tanstack/react-query";
import { Project as ApiProject, Role, User } from "../types/api";

// Import types and data from refactored modules
import {
  Project,
  ProjectStatus,
  UserRole,
  TeamDetail,
  roleConfig,
} from "./workspace-settings/types";
import {
  mockEmployees,
  mockTeams,
  initialProjects,
  initialUsers,
  initialTeamsData,
} from "./workspace-settings/mockData";

// Import tab components
import { NotificationsTab } from "./workspace-settings/tabs/NotificationsTab";
import { ProjectsTab } from "./workspace-settings/tabs/ProjectsTab";
import { UsersTab } from "./workspace-settings/tabs/UsersTab";
import { TeamsTab } from "./workspace-settings/tabs/TeamsTab";
import { CompaniesTab } from "./workspace-settings/tabs/CompaniesTab";
import { DeleteConfirmationModal } from "./ui/DeleteConfirmationModal";
import {
  inviteUserFormSchema,
  companyAdminFormSchema,
  createCompanyFormSchema,
  optionalDomainSchema,
} from "../lib/validation";

export function WorkspaceSettingsPage() {
  // Get user info from Redux to check if platform super admin or company admin
  const { userInfo } = useAppSelector((state: any) => state.user);

  const isPlatformSuperAdmin = userInfo?.is_platform_super_admin || false;

  // Check if user is company admin
  const isCompanyAdmin =
    userInfo?.company_memberships?.[0]?.is_company_admin || false;

  // Try to get from session as fallback
  let isCompanyAdminFromSession = false;
  try {
    const session = localStorage.getItem("ablefield_session");
    if (session) {
      const parsed = JSON.parse(session);
      isCompanyAdminFromSession = parsed.isCompanyAdmin || false;
    }
  } catch {
    // Silently fail
  }

  const userIsCompanyAdmin = isCompanyAdmin || isCompanyAdminFromSession;

  // Tab State (Report Customization / branding tab is hidden)
  const [activeTab, setActiveTab] = useState(() => {
    if (isPlatformSuperAdmin) return "companies";
    return "projects";
  });

  // Branding Settings State
  const [brandName, setBrandName] = useState(
    () => localStorage.getItem("brand_name") || ""
  );
  const [brandLogo, setBrandLogo] = useState<string | null>(
    () => localStorage.getItem("brand_logo") || null
  );
  const [isUpdatingBranding, setIsUpdatingBranding] = useState(false);

  // Projects State
  // Initialize with empty array for company admins (will be populated from API)
  // For non-company-admins, use mock data
  const [projects, setProjects] = useState<Project[]>(
    userIsCompanyAdmin ? [] : initialProjects
  );
  const [projectSearchQuery, setProjectSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | "All">(
    "All"
  );
  const [projectsPage, setProjectsPage] = useState(1);
  const [isCreateProjectOpen, setIsCreateProjectOpen] = useState(false);
  const [isEditProjectOpen, setIsEditProjectOpen] = useState(false);
  const [isDeleteProjectOpen, setIsDeleteProjectOpen] = useState(false);
  const [isAssignMembersOpen, setIsAssignMembersOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [projectRoles, setProjectRoles] = useState<Role[]>([]);
  const [inviteRoleId, setInviteRoleId] = useState("");
  const [inviteRoles, setInviteRoles] = useState<Role[]>([]);
  const [isLoadingInviteRoles, setIsLoadingInviteRoles] = useState(false);
  const [isLoadingRoles, setIsLoadingRoles] = useState(false);
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [editingMemberRoleId, setEditingMemberRoleId] = useState("");
  const [editingProjectRoles, setEditingProjectRoles] = useState<Role[]>([]);
  const [memberToDelete, setMemberToDelete] = useState<any | null>(null);
  const [isDeleteMemberOpen, setIsDeleteMemberOpen] = useState(false);
  const [isAddProjectMemberOpen, setIsAddProjectMemberOpen] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [projectTargetUrl, setProjectTargetUrl] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [selectedTeams, setSelectedTeams] = useState<string[]>([]);
  const [projectStatus, setProjectStatus] = useState<ProjectStatus>("Active");

  // Users State - will be populated from API for company admins or platform super admins
  const [users, setUsers] = useState<User[]>([]);
  const [userSearchQuery, setUserSearchQuery] = useState("");
  // Role filter removed - roles are no longer assigned at company level
  const [userStatusFilter, setUserStatusFilter] = useState<string>("all");
  const [userTypeFilter, setUserTypeFilter] = useState<string>("all");
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [isEditUserOpen, setIsEditUserOpen] = useState(false);
  const [isDeleteUserOpen, setIsDeleteUserOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userFormData, setUserFormData] = useState<{
    name: string;
    email: string;
    username: string;
    role: UserRole; // Keep for local UI state only (not sent to API)
    teams: string[];
  }>({
    name: "",
    email: "",
    username: "",
    role: "teamMember",
    teams: [],
  });

  // Invite Company Admin State (Platform Super Admin only)
  const [isInviteCompanyAdminOpen, setIsInviteCompanyAdminOpen] =
    useState(false);
  const [isInvitingAdmin, setIsInvitingAdmin] = useState(false);
  const [companyAdminFormData, setCompanyAdminFormData] = useState({
    email: "",
    username: "",
    full_name: "",
    company_id: "",
  });

  // Teams State
  const [teamsData, setTeamsData] = useState<TeamDetail[]>(initialTeamsData);
  const [teamSearchQuery, setTeamSearchQuery] = useState("");
  const [isCreateTeamOpen, setIsCreateTeamOpen] = useState(false);
  const [isEditTeamOpen, setIsEditTeamOpen] = useState(false);
  const [isDeleteTeamOpen, setIsDeleteTeamOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<TeamDetail | null>(null);
  const [teamFormData, setTeamFormData] = useState({
    name: "",
    description: "",
    leadId: "",
    memberIds: [] as string[],
    maxMembers: undefined as number | undefined,
    visibilityPolicy: "team" as "personal" | "team",
  });

  // Companies State (Platform Super Admin only)
  const [companyName, setCompanyName] = useState("");
  const [companyDomain, setCompanyDomain] = useState("");
  const [isCreatingCompany, setIsCreatingCompany] = useState(false);
  const [isCreateCompanyOpen, setIsCreateCompanyOpen] = useState(false);
  const [companySearchQuery, setCompanySearchQuery] = useState("");
  const [companyStatusFilter, setCompanyStatusFilter] = useState<
    "All" | "Active" | "Inactive"
  >("All");
  const [isEditCompanyOpen, setIsEditCompanyOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<{
    id: string;
    name: string;
    domain?: string;
  } | null>(null);
  const [editCompanyName, setEditCompanyName] = useState("");
  const [editCompanyDomain, setEditCompanyDomain] = useState("");
  const [isUpdatingCompany, setIsUpdatingCompany] = useState(false);

  // Fetch companies using React Query hook (only for Platform Super Admins)
  const {
    data: companiesData,
    isLoading: isLoadingCompanies,
    refetch: refetchCompanies,
  } = useCompanies(isPlatformSuperAdmin);

  // Ensure companies is always an array
  const companies = Array.isArray(companiesData) ? companiesData : [];

  // Get company ID from Redux store
  // API returns id field in company_memberships[0], which is the company_id
  const companyMembership = userInfo?.company_memberships?.[0];
  const companyId = companyMembership?.id || companyMembership?.company_id;

  // Invite company member mutation (gets company_id from Redux store)
  const inviteMemberMutation = useInviteCompanyMember();

  // Delete company member mutation
  const deleteCompanyMemberMutation = useDeleteCompanyMember();

  // Update company member role (Company Admin only). PATCH /api/company-members/{member_id}/
  const updateCompanyMemberRoleMutation = useUpdateCompanyMemberRole();

  // Company roles for role dropdown (Company Admin only)
  const { data: companyRolesData = [] } = useCompanyRoles(userIsCompanyAdmin);

  // Delete user mutation (Platform Super Admin only)
  const deleteUserMutation = useDeleteUser();

  // Update user status (enable/disable) mutation
  const updateUserStatusMutation = useUpdateUserStatus();

  // Fetch company members (gets company_id from Redux store)
  const {
    data: companyMembersData,
    isLoading: isLoadingMembers,
    error: membersError,
    refetch: refetchMembers,
  } = useCompanyMembers();

  // Fetch users using React Query hook (only for Platform Super Admins)
  // Pass isCompanyAdmin filter when userTypeFilter is set to 'company_admins'
  const {
    data: usersData,
    isLoading: isLoadingUsers,
    refetch: refetchUsers,
  } = useUsers(
    isPlatformSuperAdmin,
    userTypeFilter === "company_admins" ? true : undefined
  );

  // Fetch projects from API with pagination (gets company_id from Redux store for company admins)
  const {
    data: projectsPaginatedData,
    isLoading: isLoadingProjects,
    isFetching: isFetchingProjects,
    error: projectsError,
    refetch: refetchProjects,
  } = useProjectsPaginated(undefined, projectsPage, 25);

  const projectsData = projectsPaginatedData?.results;
  const projectsCount = projectsPaginatedData?.count ?? 0;
  const projectsNext = projectsPaginatedData?.next;
  const projectsPrevious = projectsPaginatedData?.previous;

  // Create project mutation
  const createProjectMutation = useCreateProject();

  // Delete project mutation
  const deleteProjectMutation = useDeleteProject();

  // Query client for invalidating queries after update
  const queryClient = useQueryClient();

  // Get project members for the selected project
  const {
    data: projectMembersData,
    isLoading: isLoadingProjectMembers,
    refetch: refetchProjectMembers,
  } = useProjectMembers(selectedProject?.id);

  // Assign project member mutation
  const assignMemberMutation = useAssignProjectMember(
    selectedProject?.id || ""
  );

  // Delete project member mutation
  const deleteProjectMemberMutation = useDeleteProjectMember();

  // Fetch company roles when Assign Member dialog opens (for edit member role only)
  useEffect(() => {
    const fetchRoles = async () => {
      if (isAssignMembersOpen || isAddProjectMemberOpen) {
        setIsLoadingRoles(true);
        try {
          const roles = await getCompanyRoles();
          setProjectRoles(roles);
        } catch (error) {
          console.error("Error fetching company roles:", error);
          showErrorToast("Failed to load company roles");
        } finally {
          setIsLoadingRoles(false);
        }
      }
    };
    fetchRoles();
  }, [isAssignMembersOpen, isAddProjectMemberOpen]);

  // Fetch company roles when Invite Member dialog opens
  useEffect(() => {
    const fetchInviteRoles = async () => {
      if (isAddUserOpen) {
        setIsLoadingInviteRoles(true);
        try {
          const roles = await getCompanyRoles();
          setInviteRoles(roles);
        } catch (error) {
          console.error("Error fetching roles for invite:", error);
          showErrorToast("Failed to load roles");
        } finally {
          setIsLoadingInviteRoles(false);
        }
      }
    };
    fetchInviteRoles();
  }, [isAddUserOpen]);

  // Handler for assigning member from nested dialog and closing it
  const handleAssignMember = async () => {
    if (!selectedProject || !selectedUserId) {
      showErrorToast("Please select a user");
      return;
    }

    try {
      await assignMemberMutation.mutateAsync({
        user_id: selectedUserId,
      });

      // Close the nested dialog but keep the main dialog open
      setIsAddProjectMemberOpen(false);
      setSelectedUserId("");
      showSuccessToast("User assigned to project successfully!");
      // Refresh the members table
      refetchProjectMembers();
    } catch (error: any) {
      console.error("Error assigning member:", error);
      showErrorToast(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to assign user to project. Please try again."
      );
    }
  };

  const startEditingMember = async (member: any) => {
    setEditingMemberId(member.id);
    setEditingMemberRoleId(member.role_id || "");

    // Fetch company roles for the editing dropdown
    try {
      const roles = await getCompanyRoles();
      setEditingProjectRoles(roles);
    } catch (error) {
      console.error("Error fetching company roles:", error);
      showErrorToast("Failed to load company roles");
    }
  };

  const cancelEditingMember = () => {
    setEditingMemberId(null);
    setEditingMemberRoleId("");
  };

  const openDeleteMemberDialog = (member: any) => {
    setMemberToDelete(member);
    setIsDeleteMemberOpen(true);
  };

  const handleDeleteMember = async () => {
    if (!memberToDelete) return;

    try {
      await deleteProjectMemberMutation.mutateAsync(memberToDelete.id);

      // Invalidate queries to refresh the list
      queryClient.invalidateQueries({ queryKey: ["project-members"] });
      if (selectedProject?.id) {
        queryClient.invalidateQueries({
          queryKey: ["project-members", selectedProject.id],
        });
      }

      setIsDeleteMemberOpen(false);
      const memberName =
        memberToDelete.user?.full_name ||
        memberToDelete.user_full_name ||
        memberToDelete.user?.email ||
        memberToDelete.user_email;
      setMemberToDelete(null);
      showSuccessToast(
        `Member "${memberName}" removed from project successfully!`
      );
      refetchProjectMembers();
    } catch (error: any) {
      console.error("Error deleting member:", error);
      showErrorToast(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to remove member from project. Please try again."
      );
    }
  };

  const handleUpdateMemberRole = async (
    memberId: string,
    newRoleId: string
  ) => {
    if (!newRoleId.trim()) {
      showErrorToast("Please select a role");
      return;
    }

    try {
      // Call update API with role_id (UUID)
      await updateProjectMember(memberId, { role_id: newRoleId });

      // Invalidate queries to refresh the list
      queryClient.invalidateQueries({ queryKey: ["project-members"] });
      if (selectedProject?.id) {
        queryClient.invalidateQueries({
          queryKey: ["project-members", selectedProject.id],
        });
      }

      setEditingMemberId(null);
      setEditingMemberRoleId("");
      showSuccessToast("Member role updated successfully!");
      refetchProjectMembers();
    } catch (error: any) {
      console.error("Error updating member role:", error);
      showErrorToast(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to update member role. Please try again."
      );
    }
  };

  // Map API projects to local Project format
  useEffect(() => {
    if (!userIsCompanyAdmin) return;

    // Handle different response formats
    let projectsArray: ApiProject[] = [];

    if (projectsData) {
      // Check if it's already an array
      if (Array.isArray(projectsData)) {
        projectsArray = projectsData;
      }
      // Check if it's wrapped in a results property (paginated response)
      else if (
        typeof projectsData === "object" &&
        "results" in projectsData &&
        Array.isArray((projectsData as any).results)
      ) {
        projectsArray = (projectsData as any).results;
      }
      // Check if it's a single object (unlikely but handle it)
      else if (typeof projectsData === "object" && "id" in projectsData) {
        projectsArray = [projectsData as ApiProject];
      }
    }

    // Map API Project to local Project interface
    const mappedProjects: Project[] = projectsArray.map(
      (apiProject: ApiProject) => {
        // Map is_active to ProjectStatus
        // Since API only provides is_active (boolean), we'll map:
        // true -> "Active", false -> "On Hold" (or we could use a different default)
        const status: ProjectStatus = apiProject.is_active
          ? "Active"
          : "On Hold";

        return {
          id: apiProject.id,
          name: apiProject.name,
          assignedTo: "", // Not available in API
          assignedMemberCount: apiProject.member_count || 0,
          teams: [], // Not available in API
          status: status,
          createdDate: apiProject.created_at || new Date().toISOString(),
          scanCount: 0, // Not available in API, defaulting to 0
          // Store API fields for editing
          description: apiProject.description || "",
          target_url: apiProject.target_url || "",
        } as Project & { description?: string; target_url?: string };
      }
    );

    setProjects(mappedProjects);
  }, [projectsData, userIsCompanyAdmin]);

  // Map company members from API to User format OR set users from usersData for platform super admins
  useEffect(() => {
    console.log("companyMembersData", companyMembersData);
    console.log("userIsCompanyAdmin", userIsCompanyAdmin);
    // For Platform Super Admins, use usersData directly
    if (!userIsCompanyAdmin) {
      if (usersData) {
        setUsers(usersData);
      }
      return;
    }

    // For Company Admins, map company members data to User format
    // Handle different response formats
    let membersArray: any[] = [];

    if (companyMembersData) {
      // Check if it's already an array
      if (Array.isArray(companyMembersData)) {
        membersArray = companyMembersData;
      }
      // Check if it's wrapped in a results property (paginated response)
      else if (
        typeof companyMembersData === "object" &&
        "results" in companyMembersData &&
        Array.isArray((companyMembersData as any).results)
      ) {
        membersArray = (companyMembersData as any).results;
      }
      // Check if it's a single object (unlikely but handle it)
      else if (
        typeof companyMembersData === "object" &&
        "id" in companyMembersData
      ) {
        membersArray = [companyMembersData];
      }
    }
    console.log("membersArray", membersArray);
    // If no members, set empty array
    if (membersArray.length === 0) {
      setUsers([]);
      return;
    }

    const mappedUsers: User[] = membersArray.map((member: any) => {
      // Handle both API response formats:
      // 1. Nested user object: { user: { id, email, full_name, is_active }, ... }
      // 2. Flat structure: { user: string, user_email: string, user_full_name: string, ... }
      const memberId =
        typeof member.id === "string" ? member.id : member.user_id;

      const userEmail =
        typeof member.user === "object" && member.user?.email
          ? member.user.email
          : member.user_email || "";
      const userFullName =
        typeof member.user === "object" && member.user?.full_name
          ? member.user.full_name
          : member.user_full_name || "Unknown User";
      const userId =
        typeof member.user === "object" && member.user?.id
          ? member.user.id
          : member.user || member.id;

      // Map user status from API (check both nested user object and member level)
      const userIsActive =
        typeof member.user === "object" && member.user?.is_active !== undefined
          ? member.user.is_active
          : member.user_is_active !== undefined
          ? member.user_is_active
          : true; // Default to active if not provided

      return {
        id: userId,
        member_id: memberId,
        email: userEmail,
        full_name: userFullName,
        is_platform_super_admin: false,
        is_active: userIsActive,
        created_at: member.created_at || new Date().toISOString(),
        last_login: member.last_login || "",
      } as User;
    });
    console.log("mappedUsers", mappedUsers);
    setUsers(mappedUsers);
  }, [companyMembersData, usersData, userIsCompanyAdmin]);

  // Refetch members after successful invitation
  useEffect(() => {
    if (inviteMemberMutation.isSuccess && userIsCompanyAdmin) {
      refetchMembers();
    }
  }, [inviteMemberMutation.isSuccess, userIsCompanyAdmin, refetchMembers]);

  // Notification Settings State
  const [notificationSettings, setNotificationSettings] = useState({
    // Project Notifications
    projectCreated: true,
    projectUpdated: true,
    projectCompleted: true,
    projectAssigned: true,

    // Scan Notifications
    scanCompleted: true,
    scanFailed: false,
    scanScheduled: true,

    // User & Team Notifications
    userAdded: true,
    userRemoved: false,
    teamCreated: true,
    teamUpdated: false,

    // Compliance Notifications
    complianceIssueFound: true,
    complianceReportGenerated: true,
    complianceDeadline: true,

    // Billing Notifications
    paymentSuccess: true,
    paymentFailed: true,
    subscriptionExpiring: true,
    usageLimitReached: true,

    // System Notifications
    systemMaintenance: true,
    securityAlerts: true,
    featureUpdates: false,
  });

  // ===================
  // NOTIFICATION FUNCTIONS
  // ===================
  const handleNotificationToggle = (key: keyof typeof notificationSettings) => {
    setNotificationSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSaveNotifications = () => {
    // Save to localStorage or API
    localStorage.setItem(
      "notification_settings",
      JSON.stringify(notificationSettings)
    );
    showSuccessToast("Notification settings saved successfully");
  };

  // ===================
  // BRANDING FUNCTIONS
  // ===================

  // Filter companies based on search and status
  const filteredCompanies = companies.filter((company) => {
    const matchesSearch =
      company.name.toLowerCase().includes(companySearchQuery.toLowerCase()) ||
      company.domain.toLowerCase().includes(companySearchQuery.toLowerCase());
    const matchesStatus =
      companyStatusFilter === "All" ||
      (companyStatusFilter === "Active" && company.is_active) ||
      (companyStatusFilter === "Inactive" && !company.is_active);
    return matchesSearch && matchesStatus;
  });

  // Handle create company
  const handleCreateCompany = async () => {
    if (!companyName.trim()) {
      showErrorToast("Please enter a company name");
      return;
    }

    const parsed = createCompanyFormSchema.safeParse({
      name: companyName,
      domain: companyDomain,
    });
    if (!parsed.success) {
      const firstError = parsed.error.flatten().fieldErrors;
      const message =
        firstError.name?.[0] ?? firstError.domain?.[0] ?? "Please fix the form errors.";
      showErrorToast(message);
      return;
    }

    setIsCreatingCompany(true);

    try {
      const companyData: CreateCompanyRequest = {
        name: parsed.data.name,
        domain: parsed.data.domain,
      };

      const newCompany = await createCompany(companyData);

      showSuccessToast(`Company "${newCompany.name}" created successfully!`);

      // Reset form and close dialog
      setCompanyName("");
      setCompanyDomain("");
      setIsCreateCompanyOpen(false);

      // Refetch companies list
      await refetchCompanies();
    } catch (error: any) {
      console.error("Error creating company:", error);
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to create company";
      showErrorToast(errorMessage);
    } finally {
      setIsCreatingCompany(false);
    }
  };

  const resetCompanyForm = () => {
    setCompanyName("");
    setCompanyDomain("");
  };

  const openEditCompanyDialog = (company: { id: string; name: string; domain?: string }) => {
    setEditingCompany(company);
    setEditCompanyName(company.name);
    setEditCompanyDomain(company.domain || "");
    setIsEditCompanyOpen(true);
  };

  const closeEditCompanyDialog = () => {
    setIsEditCompanyOpen(false);
    setEditingCompany(null);
    setEditCompanyName("");
    setEditCompanyDomain("");
  };

  const handleUpdateCompany = async () => {
    if (!editingCompany) return;
    if (!editCompanyName.trim()) {
      showErrorToast("Please enter a company name");
      return;
    }

    const domainParsed = optionalDomainSchema.safeParse(editCompanyDomain);
    if (!domainParsed.success) {
      const msg = domainParsed.error.errors[0]?.message ?? "Please enter a valid domain or leave it empty";
      showErrorToast(msg);
      return;
    }

    setIsUpdatingCompany(true);
    try {
      const updateData: Partial<CreateCompanyRequest> = {
        name: editCompanyName.trim(),
        domain: editCompanyDomain.trim(),
      };
      await updateCompany(editingCompany.id, updateData);
      showSuccessToast(`Company "${editCompanyName.trim()}" updated successfully!`);
      closeEditCompanyDialog();
      await refetchCompanies();
    } catch (error: any) {
      console.error("Error updating company:", error);
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to update company";
      showErrorToast(errorMessage);
    } finally {
      setIsUpdatingCompany(false);
    }
  };

  const handleUpdateBranding = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdatingBranding(true);

    setTimeout(() => {
      if (brandName) {
        localStorage.setItem("brand_name", brandName);
      } else {
        localStorage.removeItem("brand_name");
      }

      if (brandLogo) {
        localStorage.setItem("brand_logo", brandLogo);
      } else {
        localStorage.removeItem("brand_logo");
      }

      setIsUpdatingBranding(false);
      showSuccessToast("Branding settings saved successfully");
    }, 800);
  };

  // ===================
  // PROJECT FUNCTIONS
  // ===================
  const filteredProjects = projects.filter((project) => {
    // Search in project name (and optionally assignedToName and teams if available)
    const teamNames = project.teams
      .map((teamId) => mockTeams.find((t) => t.id === teamId)?.name || "")
      .join(" ");
    const matchesSearch =
      project.name.toLowerCase().includes(projectSearchQuery.toLowerCase()) ||
      (project.assignedMemberCount &&
        project.assignedMemberCount
          .toString()
          .toLowerCase()
          .includes(projectSearchQuery.toLowerCase())) ||
      (teamNames &&
        teamNames.toLowerCase().includes(projectSearchQuery.toLowerCase()));
    const matchesStatus =
      statusFilter === "All" || project.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const resetProjectForm = () => {
    setProjectName("");
    setProjectDescription("");
    setProjectTargetUrl("");
    setSelectedEmployee("");
    setSelectedTeams([]);
    setProjectStatus("Active");
  };

  const handleCreateProject = async () => {
    // Validate required fields for API
    if (!projectName.trim()) {
      showErrorToast("Please fill in project name");
      return;
    }

    // Check if company ID is available (for company admins)
    if (!companyId && userIsCompanyAdmin) {
      showErrorToast("Company ID not found. Please refresh and try again.");
      return;
    }

    // Only use API if user is company admin
    if (userIsCompanyAdmin && companyId) {
      try {
        const projectData = {
          company: companyId,
          name: projectName.trim(),
          description: projectDescription.trim() || undefined,
        };

        await createProjectMutation.mutateAsync(projectData);

        setIsCreateProjectOpen(false);
        resetProjectForm();
        showSuccessToast(`Project "${projectName}" created successfully!`);
      } catch (error: any) {
        console.error("Error creating project:", error);
        showErrorToast(
          error?.response?.data?.message ||
            error?.message ||
            "Failed to create project. Please try again."
        );
      }
    } else {
      // Fallback for non-company-admin users (mock behavior)
      const employee = mockEmployees.find((e) => e.id === selectedEmployee);
      if (!employee) return;

      const newProject: Project = {
        id: String(projects.length + 1),
        name: projectName,
        assignedTo: selectedEmployee,
        assignedMemberCount: 0,
        teams: selectedTeams,
        status: projectStatus,
        createdDate: new Date().toISOString().split("T")[0],
        scanCount: 0,
      };

      setProjects([...projects, newProject]);
      setIsCreateProjectOpen(false);
      resetProjectForm();
      showSuccessToast(`Project "${projectName}" created successfully`);
    }
  };

  const handleEditProject = async () => {
    if (!projectName.trim() || !selectedProject) {
      showErrorToast("Please fill in project name");
      return;
    }

    // Check if company ID is available (for company admins)
    if (!companyId && userIsCompanyAdmin) {
      showErrorToast("Company ID not found. Please refresh and try again.");
      return;
    }

    // Only use API if user is company admin
    if (userIsCompanyAdmin && companyId && selectedProject) {
      try {
        const updateData: {
          name?: string;
          description?: string;
          target_url?: string;
        } = {};

        // Only include fields that have changed or are provided
        const apiProject = selectedProject as any;
        if (projectName.trim() !== selectedProject.name) {
          updateData.name = projectName.trim();
        }
        if (projectDescription.trim() !== (apiProject.description || "")) {
          updateData.description = projectDescription.trim() || undefined;
        }
        if (projectTargetUrl.trim() !== (apiProject.target_url || "")) {
          updateData.target_url = projectTargetUrl.trim();
        }

        // Only send update if there are changes
        if (Object.keys(updateData).length === 0) {
          showErrorToast("No changes to save");
          return;
        }

        // Call update API directly
        const updatedProject = await updateProject(
          selectedProject.id,
          updateData
        );

        // Invalidate queries to refresh the list
        queryClient.invalidateQueries({ queryKey: ["projects"] });
        if (updatedProject.company) {
          queryClient.invalidateQueries({
            queryKey: ["projects", updatedProject.company],
          });
        }

        setIsEditProjectOpen(false);
        setSelectedProject(null);
        resetProjectForm();
        showSuccessToast(`Project "${projectName}" updated successfully!`);
      } catch (error: any) {
        console.error("Error updating project:", error);
        showErrorToast(
          error?.response?.data?.message ||
            error?.message ||
            "Failed to update project. Please try again."
        );
      }
    } else {
      // Fallback for non-company-admin users (mock behavior)
      if (!selectedEmployee || selectedTeams.length === 0) {
        showErrorToast(
          "Please fill in all required fields (including at least one team)"
        );
        return;
      }

      const employee = mockEmployees.find((e) => e.id === selectedEmployee);
      if (!employee) return;

      setProjects(
        projects.map((project) =>
          project.id === selectedProject.id
            ? {
                ...project,
                name: projectName,
                assignedTo: selectedEmployee,
                assignedToName: employee.name,
                teams: selectedTeams,
                status: projectStatus,
              }
            : project
        )
      );

      setIsEditProjectOpen(false);
      setSelectedProject(null);
      resetProjectForm();
      showSuccessToast(`Project "${projectName}" updated successfully`);
    }
  };

  const handleDeleteProject = async () => {
    if (!selectedProject) return;

    // Only use API if user is company admin
    if (userIsCompanyAdmin && selectedProject) {
      try {
        await deleteProjectMutation.mutateAsync(selectedProject.id);

        setIsDeleteProjectOpen(false);
        const projectName = selectedProject.name;
        setSelectedProject(null);
        showSuccessToast(`Project "${projectName}" deleted successfully!`);
      } catch (error: any) {
        console.error("Error deleting project:", error);
        showErrorToast(
          error?.response?.data?.message ||
            error?.message ||
            "Failed to delete project. Please try again."
        );
      }
    } else {
      // Fallback for non-company-admin users (mock behavior)
      setProjects(
        projects.filter((project) => project.id !== selectedProject.id)
      );
      setIsDeleteProjectOpen(false);
      showSuccessToast(
        `Project "${selectedProject.name}" deleted successfully`
      );
      setSelectedProject(null);
    }
  };

  const openEditProjectDialog = (project: Project) => {
    setSelectedProject(project);
    setProjectName(project.name);
    // Get description and target_url from API project data if available
    const apiProject = project as any;
    setProjectDescription(apiProject.description || "");
    setProjectTargetUrl(apiProject.target_url || "");
    // For non-company-admin users, keep the old fields
    if (!userIsCompanyAdmin) {
      setSelectedEmployee(project.assignedTo);
      setSelectedTeams(project.teams);
      setProjectStatus(project.status);
    }
    setIsEditProjectOpen(true);
  };

  const openDeleteProjectDialog = (project: Project) => {
    setSelectedProject(project);
    setIsDeleteProjectOpen(true);
  };

  const openAssignMembersDialog = (project: Project) => {
    setSelectedProject(project);
    setSelectedUserId("");
    setSelectedRoleId("");
    setIsAssignMembersOpen(true);
  };

  // ===================
  // USER FUNCTIONS
  // ===================
  const filteredUsers = users?.filter((user) => {
    const matchesSearch =
      user.full_name.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(userSearchQuery.toLowerCase());

    const matchesStatus =
      userStatusFilter === "all" ||
      (userStatusFilter === "active" && user.is_active === true) ||
      (userStatusFilter === "inactive" && user.is_active === false);

    return matchesSearch && matchesStatus;
  });

  const resetUserForm = () => {
    setUserFormData({
      name: "",
      email: "",
      username: "",
      role: "teamMember",
      teams: [],
    });
    setInviteRoleId("");
  };

  const handleAddUser = async () => {
    const parsed = inviteUserFormSchema.safeParse({
      name: userFormData.name,
      email: userFormData.email,
      username: userFormData.username,
    });
    if (!parsed.success) {
      const firstError = parsed.error.flatten().fieldErrors;
      const message =
        firstError.name?.[0] ?? firstError.email?.[0] ?? firstError.username?.[0] ?? "Please fix the form errors.";
      showErrorToast(message);
      return;
    }

    // Check if company ID is available (for company admins)
    if (!companyId && userIsCompanyAdmin) {
      showErrorToast("Company ID not found. Please refresh and try again.");
      return;
    }

    // Only use API if user is company admin (companyId is now from Redux)
    if (userIsCompanyAdmin && companyId) {
      try {
        const inviteData = {
          email: parsed.data.email,
          username: parsed.data.username,
          full_name: parsed.data.name,
          ...(inviteRoleId && { role_id: inviteRoleId }),
        };

        await inviteMemberMutation.mutateAsync(inviteData);

        setIsAddUserOpen(false);
        resetUserForm();
        showSuccessToast(
          `Invitation sent to "${userFormData.name}" successfully!`
        );
      } catch (error: any) {
        console.error("Error inviting member:", error);
        showErrorToast(
          error?.response?.data?.message ||
            error?.message ||
            "Failed to invite member. Please try again."
        );
      }
    } else {
      // Fallback for non-company-admin users (mock behavior)
      const newUser: User = {
        id: String(users.length + 1),
        email: userFormData.email,
        full_name: userFormData.name,
        is_platform_super_admin: false,
        is_active: true,
        created_at: new Date().toISOString(),
        last_login: "",
      };

      setUsers([...users, newUser]);
      setIsAddUserOpen(false);
      resetUserForm();
      showSuccessToast(`User "${userFormData.name}" invited successfully`);
    }
  };

  // Handle invite company admin
  const handleInviteCompanyAdmin = async () => {
    const parsed = companyAdminFormSchema.safeParse(companyAdminFormData);
    if (!parsed.success) {
      const firstError = parsed.error.flatten().fieldErrors;
      const message =
        firstError.email?.[0] ??
        firstError.username?.[0] ??
        firstError.full_name?.[0] ??
        firstError.company_id?.[0] ??
        "Please fix the form errors.";
      showErrorToast(message);
      return;
    }

    setIsInvitingAdmin(true);

    try {
      const inviteData: InviteAdminRequest = {
        email: parsed.data.email.trim(),
        username: parsed.data.username.trim(),
        full_name: parsed.data.full_name,
        company_id: parsed.data.company_id,
      };

      const result = await inviteCompanyAdmin(inviteData);

      showSuccessToast(
        result.message ||
          `Company admin "${parsed.data.full_name}" invited successfully!`
      );

      // Reset form and close dialog
      setCompanyAdminFormData({
        email: "",
        username: "",
        full_name: "",
        company_id: "",
      });
      setIsInviteCompanyAdminOpen(false);

      // Optionally refetch users list if needed
      // await refetchUsers();
    } catch (error: any) {
      console.error("Error inviting company admin:", error);
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.detail ||
        error.message ||
        "Failed to invite company admin";
      showErrorToast(errorMessage);
    } finally {
      setIsInvitingAdmin(false);
    }
  };

  const resetCompanyAdminForm = () => {
    setCompanyAdminFormData({
      email: "",
      username: "",
      full_name: "",
      company_id: "",
    });
  };

  const handleEditUser = () => {
    if (!selectedUser) {
      showErrorToast("Please select a user to edit.");
      return;
    }
    const parsed = inviteUserFormSchema.safeParse({
      name: userFormData.name,
      email: userFormData.email,
      username: userFormData.username,
    });
    if (!parsed.success) {
      const firstError = parsed.error.flatten().fieldErrors;
      const message =
        firstError.name?.[0] ?? firstError.email?.[0] ?? firstError.username?.[0] ?? "Please fix the form errors.";
      showErrorToast(message);
      return;
    }

    setUsers(
      users.map((user) =>
        user.id === selectedUser.id
          ? {
              ...user,
              full_name: parsed.data.name,
              email: parsed.data.email,
            }
          : user
      )
    );

    setIsEditUserOpen(false);
    setSelectedUser(null);
    resetUserForm();
    showSuccessToast(`User "${parsed.data.name}" updated successfully`);
  };

  const handleDeleteUser = async () => {
    if (!selectedUser) return;

    // For company admins: use member_id (company member ID) from companyMembersData
    // For super admins: use user id directly from the users API
    let deleteId: string | undefined;

    if (userIsCompanyAdmin) {
      // Find the company member object from companyMembersData to get the company member ID
      let membersArray: any[] = [];
      if (companyMembersData) {
        if (Array.isArray(companyMembersData)) {
          membersArray = companyMembersData;
        } else if (
          typeof companyMembersData === "object" &&
          "results" in companyMembersData &&
          Array.isArray((companyMembersData as any).results)
        ) {
          membersArray = (companyMembersData as any).results;
        }
      }

      // Find the matching company member by user ID or email
      // API response structure: { id, user (string UUID), user_email, user_full_name, ... }
      const companyMember = membersArray.find((member: any) => {
        // Handle both formats: flat structure (user is string) or nested (user is object)
        const memberUserId =
          typeof member.user === "object" && member.user?.id
            ? member.user.id
            : typeof member.user === "string"
            ? member.user
            : member.id;
        return (
          memberUserId === selectedUser.id ||
          member.user_email === selectedUser.email
        );
      });

      // Use the company member ID (not the user ID) for deletion
      deleteId = companyMember?.id || selectedUser.member_id;
    } else {
      // For super admins, use user ID
      deleteId = selectedUser?.id;
    }

    if (!deleteId) {
      showErrorToast("Cannot delete user: Member ID not found");
      return;
    }

    try {
      // Use different API based on user role
      if (userIsCompanyAdmin) {
        // For company admins, use company member delete API
        console.log("Deleting company member with ID:", deleteId);
        await deleteCompanyMemberMutation.mutateAsync(deleteId);
        refetchMembers();
      } else {
        // For super admins, use user delete API
        console.log("Deleting user with ID:", deleteId);
        await deleteUserMutation.mutateAsync(deleteId);
        // For super admin, refetch both to ensure consistency
        refetchMembers();
        refetchUsers();
      }
      setIsDeleteUserOpen(false);
      showSuccessToast(`User "${selectedUser.full_name}" removed successfully`);
      setSelectedUser(null);
    } catch (error: any) {
      console.error("Error deleting user:", error);
      showErrorToast(
        error?.response?.data?.detail ||
          error?.response?.data?.message ||
          error?.message ||
          "Failed to remove user. Please try again."
      );
    }
  };

  const openEditUserDialog = (user: User) => {
    console.log("🚀 ~ openEditUserDialog ~ user:", user);
    setSelectedUser(user);
    setUserFormData({
      name: user.full_name,
      email: user.email,
      username: user.email.split("@")[0] || "",
      role: "teamMember",
      teams: [],
    });
    setIsEditUserOpen(true);
  };

  const openDeleteUserDialog = (user: User) => {
    console.log("opening delete user dialog", user);
    setSelectedUser(user);
    setIsDeleteUserOpen(true);
  };

  const handleCompanyMemberRoleChange = (memberId: string, roleId: string) => {
    updateCompanyMemberRoleMutation.mutate(
      { memberId, role: roleId },
      {
        onSuccess: () => {
          showSuccessToast("Member role updated successfully.");
          refetchMembers();
        },
        onError: (err: Error) => {
          showErrorToast(
            err?.message || "Failed to update member role. Please try again."
          );
        },
      }
    );
  };

  const handleToggleUserStatus = async (user: User) => {
    if (!user.id) {
      showErrorToast("User ID not found");
      return;
    }

    const isActive = !user.is_active;

    try {
      await updateUserStatusMutation.mutateAsync({
        userId: user.id,
        isActive: isActive,
      });

      // Update local state
      setUsers(
        users.map((u) => (u.id === user.id ? { ...u, is_active: isActive } : u))
      );

      showSuccessToast(
        `User ${isActive ? "enabled" : "disabled"} successfully`
      );
      // Refetch to get updated status from API
      if (userIsCompanyAdmin) {
        refetchMembers();
      } else {
        refetchUsers();
      }
    } catch (error: any) {
      console.error("Error updating user status:", error);
      showErrorToast(
        error?.response?.data?.message ||
          error?.message ||
          `Failed to ${isActive ? "enable" : "disable"} user. Please try again.`
      );
    }
  };

  // ===================
  // TEAM FUNCTIONS
  // ===================
  const filteredTeams = teamsData.filter((team) => {
    const matchesSearch =
      team.name.toLowerCase().includes(teamSearchQuery.toLowerCase()) ||
      (team.description || "")
        .toLowerCase()
        .includes(teamSearchQuery.toLowerCase()) ||
      (team.leadName || "")
        .toLowerCase()
        .includes(teamSearchQuery.toLowerCase());
    return matchesSearch && team.status === "active";
  });

  const resetTeamForm = () => {
    setTeamFormData({
      name: "",
      description: "",
      leadId: "none",
      memberIds: [],
      maxMembers: undefined,
      visibilityPolicy: "team",
    });
  };

  const handleCreateTeam = () => {
    if (!teamFormData.name.trim()) {
      showErrorToast("Please enter a team name");
      return;
    }

    const leadName =
      teamFormData.leadId && teamFormData.leadId !== "none"
        ? initialUsers.find((u) => u.id === teamFormData.leadId)?.name
        : undefined;

    const newTeam: TeamDetail = {
      id: `team-${teamsData.length + 1}`,
      name: teamFormData.name,
      description: teamFormData.description,
      leadId:
        teamFormData.leadId && teamFormData.leadId !== "none"
          ? teamFormData.leadId
          : null,
      leadName,
      memberIds: teamFormData.memberIds,
      memberCount: teamFormData.memberIds.length,
      maxMembers: teamFormData.maxMembers,
      visibilityPolicy: teamFormData.visibilityPolicy,
      status: "active",
      createdAt: new Date().toISOString(),
      createdBy: "1",
    };

    setTeamsData([...teamsData, newTeam]);
    setIsCreateTeamOpen(false);
    resetTeamForm();
    showSuccessToast(`Team "${teamFormData.name}" created successfully`);
  };

  const handleEditTeam = () => {
    if (!teamFormData.name.trim() || !selectedTeam) {
      showErrorToast("Please enter a team name");
      return;
    }

    const leadName =
      teamFormData.leadId && teamFormData.leadId !== "none"
        ? initialUsers.find((u) => u.id === teamFormData.leadId)?.name
        : undefined;

    setTeamsData(
      teamsData.map((team) =>
        team.id === selectedTeam.id
          ? {
              ...team,
              name: teamFormData.name,
              description: teamFormData.description,
              leadId:
                teamFormData.leadId && teamFormData.leadId !== "none"
                  ? teamFormData.leadId
                  : null,
              leadName,
              memberIds: teamFormData.memberIds,
              memberCount: teamFormData.memberIds.length,
              maxMembers: teamFormData.maxMembers,
              visibilityPolicy: teamFormData.visibilityPolicy,
            }
          : team
      )
    );

    setIsEditTeamOpen(false);
    setSelectedTeam(null);
    resetTeamForm();
    showSuccessToast(`Team "${teamFormData.name}" updated successfully`);
  };

  const handleDeleteTeam = () => {
    if (!selectedTeam) return;
    setTeamsData(
      teamsData.map((team) =>
        team.id === selectedTeam.id
          ? { ...team, status: "archived" as const }
          : team
      )
    );
    setIsDeleteTeamOpen(false);
    showSuccessToast(`Team "${selectedTeam.name}" archived successfully`);
    setSelectedTeam(null);
  };

  const openEditTeamDialog = (team: TeamDetail) => {
    setSelectedTeam(team);
    setTeamFormData({
      name: team.name,
      description: team.description || "",
      leadId: team.leadId || "none",
      memberIds: team.memberIds,
      maxMembers: team.maxMembers,
      visibilityPolicy: team.visibilityPolicy,
    });
    setIsEditTeamOpen(true);
  };

  const openDeleteTeamDialog = (team: TeamDetail) => {
    setSelectedTeam(team);
    setIsDeleteTeamOpen(true);
  };

  return (
    <>
      <Tabs value={activeTab} onValueChange={setActiveTab} className='w-full'>
        {/* Page Header with Tabs */}
        <PageHeader
          title='Workspace Settings'
          description={
            userIsCompanyAdmin
              ? "Manage projects and company members"
              : "Manage workspace-wide settings, branding, and team configuration"
          }
          tabs={
            <TabsList
              className='grid w-full gap-0 lg:w-auto lg:inline-grid grid-cols-2 [&>button]:min-w-[140px] [&>button]:flex-1 [&>button]:justify-center'
            >
              {isPlatformSuperAdmin && (
                <TabsTrigger value='companies' className='gap-2'>
                  <Building2 className='w-4 h-4 shrink-0' />
                  <span className='hidden sm:inline'>Manage Companies</span>
                  <span className='sm:hidden'>Companies</span>
                </TabsTrigger>
              )}
              {!isPlatformSuperAdmin && (
                <TabsTrigger value='projects' className='gap-2'>
                  <FolderKanban className='w-4 h-4 shrink-0' />
                  <span className='hidden sm:inline'>Manage Projects</span>
                  <span className='sm:hidden'>Projects</span>
                </TabsTrigger>
              )}
              <TabsTrigger value='users' className='gap-2'>
                <Users className='w-4 h-4 shrink-0' />
                <span className='hidden sm:inline'>
                  {userIsCompanyAdmin ? "Manage Members" : "Manage Users"}
                </span>
                <span className='sm:hidden'>
                  {userIsCompanyAdmin ? "Members" : "Users"}
                </span>
              </TabsTrigger>
              {/* {!userIsCompanyAdmin && (
                <>
                  <TabsTrigger value='team' className='gap-2'>
                    <Building className='w-4 h-4' />
                    <span className='hidden sm:inline'>Manage Teams</span>
                    <span className='sm:hidden'>Teams</span>
                  </TabsTrigger>
                  <TabsTrigger value='notifications' className='gap-2'>
                    <Bell className='w-4 h-4' />
                    <span className='hidden sm:inline'>Notifications</span>
                    <span className='sm:hidden'>Notify</span>
                  </TabsTrigger>
                </>
              )} */}
            </TabsList>
          }
        />

        {/* Main Content */}
        <div className='w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8'>
          {/* =================== MANAGE PROJECTS TAB (hidden for Platform Super Admin) =================== */}
          {!isPlatformSuperAdmin && (
          <TabsContent value='projects' className='space-y-6 mt-0 w-full'>
            <ProjectsTab
              projects={projects}
              filteredProjects={filteredProjects}
              projectSearchQuery={projectSearchQuery}
              statusFilter={statusFilter}
              isLoadingProjects={(isLoadingProjects || isFetchingProjects) && userIsCompanyAdmin}
              projectsError={projectsError}
              userIsCompanyAdmin={userIsCompanyAdmin}
              mockTeams={mockTeams}
              totalCount={projectsCount}
              currentPage={projectsPage}
              hasNext={!!projectsNext}
              hasPrevious={!!projectsPrevious}
              onSearchChange={setProjectSearchQuery}
              onStatusFilterChange={(value) =>
                setStatusFilter(value as ProjectStatus | "All")
              }
              onPageChange={setProjectsPage}
              onCreateClick={() => setIsCreateProjectOpen(true)}
              onAssignMembers={openAssignMembersDialog}
              onEdit={openEditProjectDialog}
              onDelete={openDeleteProjectDialog}
              onRetry={refetchProjects}
            />
          </TabsContent>
          )}

          {/* =================== MANAGE USERS TAB =================== */}
          <TabsContent value='users' className='space-y-6 mt-0 w-full'>
            <UsersTab
              users={users}
              filteredUsers={filteredUsers}
              userSearchQuery={userSearchQuery}
              userStatusFilter={userStatusFilter}
              userTypeFilter={userTypeFilter}
              userIsCompanyAdmin={userIsCompanyAdmin}
              isLoadingMembers={isLoadingMembers && userIsCompanyAdmin}
              membersError={membersError}
              isPlatformSuperAdmin={isPlatformSuperAdmin}
              companyMembersData={companyMembersData}
              companyRoles={companyRolesData}
              onCompanyMemberRoleChange={handleCompanyMemberRoleChange}
              isUpdatingRole={updateCompanyMemberRoleMutation.isPending}
              mockTeams={mockTeams}
              onSearchChange={setUserSearchQuery}
              onStatusFilterChange={setUserStatusFilter}
              onUserTypeFilterChange={setUserTypeFilter}
              onInviteUser={() => setIsAddUserOpen(true)}
              onInviteCompanyAdmin={() => setIsInviteCompanyAdminOpen(true)}
              onEdit={openEditUserDialog}
              onToggleStatus={handleToggleUserStatus}
              onDelete={openDeleteUserDialog}
              onRetry={refetchMembers}
              isUpdatingStatus={updateUserStatusMutation.isPending}
            />
          </TabsContent>

          {/* =================== MANAGE TEAMS TAB =================== */}
          <TabsContent value='team' className='space-y-6 mt-0 w-full'>
            <TeamsTab
              teams={teamsData}
              filteredTeams={filteredTeams}
              teamSearchQuery={teamSearchQuery}
              onSearchChange={setTeamSearchQuery}
              onCreateClick={() => setIsCreateTeamOpen(true)}
              onEdit={openEditTeamDialog}
              onDelete={openDeleteTeamDialog}
            />
          </TabsContent>

          {/* =================== MANAGE COMPANIES TAB (Platform Super Admin Only) =================== */}
          {isPlatformSuperAdmin && (
            <TabsContent value='companies' className='space-y-6 mt-0 w-full'>
              <CompaniesTab
                companies={companies}
                filteredCompanies={filteredCompanies}
                companySearchQuery={companySearchQuery}
                companyStatusFilter={companyStatusFilter}
                isLoadingCompanies={isLoadingCompanies}
                onSearchChange={setCompanySearchQuery}
                onStatusFilterChange={(value) =>
                  setCompanyStatusFilter(value as "All" | "Active" | "Inactive")
                }
                onCreateClick={() => setIsCreateCompanyOpen(true)}
                onEdit={openEditCompanyDialog}
                onDelete={() => {}}
              />
            </TabsContent>
          )}

          {/* =================== NOTIFICATIONS TAB =================== */}
          <TabsContent value='notifications' className='space-y-6 mt-0 w-full'>
            <NotificationsTab
              notificationSettings={notificationSettings}
              onToggle={handleNotificationToggle}
              onSave={handleSaveNotifications}
            />
          </TabsContent>

          {/* =================== PROJECT DIALOGS =================== */}
          {/* Create Project Dialog */}
          <Dialog
            open={isCreateProjectOpen}
            onOpenChange={setIsCreateProjectOpen}
          >
            <DialogContent className='max-h-[90vh] overflow-y-auto'>
              <DialogHeader>
                <DialogTitle>Create New Project</DialogTitle>
                <DialogDescription>
                  Create a new project and assign it to an employee.
                </DialogDescription>
              </DialogHeader>
              <div className='space-y-4 py-4'>
                <div className='space-y-2'>
                  <Label htmlFor='project-name'>
                    Project Name <span className='text-destructive'>*</span>
                  </Label>
                  <Input
                    id='project-name'
                    placeholder='e.g., Website Redesign'
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                  />
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='project-description'>Description</Label>
                  <Textarea
                    id='project-description'
                    placeholder='Project description (optional)'
                    value={projectDescription}
                    onChange={(e) => setProjectDescription(e.target.value)}
                    rows={3}
                  />
                </div>

                {!userIsCompanyAdmin && (
                  <>
                    <div className='space-y-2'>
                      <Label htmlFor='employee-select'>
                        Assign To <span className='text-destructive'>*</span>
                      </Label>
                      <Select
                        value={selectedEmployee}
                        onValueChange={setSelectedEmployee}
                      >
                        <SelectTrigger id='employee-select'>
                          <SelectValue placeholder='Select an employee' />
                        </SelectTrigger>
                        <SelectContent>
                          {mockEmployees.map((employee) => (
                            <SelectItem key={employee.id} value={employee.id}>
                              {employee.name} ({employee.role})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className='space-y-2'>
                      <Label>
                        Teams <span className='text-destructive'>*</span>
                      </Label>
                      <div className='border rounded-md p-3 space-y-2 max-h-[150px] overflow-y-auto'>
                        {mockTeams.map((team) => (
                          <div
                            key={team.id}
                            className='flex items-center space-x-2'
                          >
                            <Checkbox
                              id={`team-${team.id}`}
                              checked={selectedTeams.includes(team.id)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setSelectedTeams([...selectedTeams, team.id]);
                                } else {
                                  setSelectedTeams(
                                    selectedTeams.filter((id) => id !== team.id)
                                  );
                                }
                              }}
                            />
                            <Label
                              htmlFor={`team-${team.id}`}
                              className='cursor-pointer'
                            >
                              {team.name}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className='space-y-2'>
                      <Label htmlFor='status-select'>Status</Label>
                      <Select
                        value={projectStatus}
                        onValueChange={(value) =>
                          setProjectStatus(value as ProjectStatus)
                        }
                      >
                        <SelectTrigger id='status-select'>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value='Active'>Active</SelectItem>
                          <SelectItem value='Completed'>Completed</SelectItem>
                          <SelectItem value='On Hold'>On Hold</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </>
                )}
              </div>
              <DialogFooter>
                <Button
                  variant='outline'
                  onClick={() => setIsCreateProjectOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateProject}
                  disabled={createProjectMutation.isPending}
                  className='bg-brand-blue hover:bg-brand-blue/90 text-white'
                >
                  {createProjectMutation.isPending
                    ? "Creating..."
                    : "Create Project"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Edit Project Dialog */}
          <Dialog open={isEditProjectOpen} onOpenChange={setIsEditProjectOpen}>
            <DialogContent className='max-h-[90vh] overflow-y-auto'>
              <DialogHeader>
                <DialogTitle>Edit Project</DialogTitle>
                <DialogDescription>
                  Update project details and assignments.
                </DialogDescription>
              </DialogHeader>
              <div className='space-y-4 py-4'>
                <div className='space-y-2'>
                  <Label htmlFor='edit-project-name'>
                    Project Name <span className='text-destructive'>*</span>
                  </Label>
                  <Input
                    id='edit-project-name'
                    placeholder='e.g., Website Redesign'
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                  />
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='edit-project-description'>Description</Label>
                  <Textarea
                    id='edit-project-description'
                    placeholder='Project description (optional)'
                    value={projectDescription}
                    onChange={(e) => setProjectDescription(e.target.value)}
                    rows={3}
                  />
                </div>

                {!userIsCompanyAdmin && (
                  <>
                    <div className='space-y-2'>
                      <Label htmlFor='edit-employee-select'>
                        Assign To <span className='text-destructive'>*</span>
                      </Label>
                      <Select
                        value={selectedEmployee}
                        onValueChange={setSelectedEmployee}
                      >
                        <SelectTrigger id='edit-employee-select'>
                          <SelectValue placeholder='Select an employee' />
                        </SelectTrigger>
                        <SelectContent>
                          {mockEmployees.map((employee) => (
                            <SelectItem key={employee.id} value={employee.id}>
                              {employee.name} ({employee.role})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className='space-y-2'>
                      <Label>
                        Teams <span className='text-destructive'>*</span>
                      </Label>
                      <div className='border rounded-md p-3 space-y-2 max-h-[150px] overflow-y-auto'>
                        {mockTeams.map((team) => (
                          <div
                            key={team.id}
                            className='flex items-center space-x-2'
                          >
                            <Checkbox
                              id={`edit-team-${team.id}`}
                              checked={selectedTeams.includes(team.id)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setSelectedTeams([...selectedTeams, team.id]);
                                } else {
                                  setSelectedTeams(
                                    selectedTeams.filter((id) => id !== team.id)
                                  );
                                }
                              }}
                            />
                            <Label
                              htmlFor={`edit-team-${team.id}`}
                              className='cursor-pointer'
                            >
                              {team.name}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className='space-y-2'>
                      <Label htmlFor='edit-status-select'>Status</Label>
                      <Select
                        value={projectStatus}
                        onValueChange={(value) =>
                          setProjectStatus(value as ProjectStatus)
                        }
                      >
                        <SelectTrigger id='edit-status-select'>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value='Active'>Active</SelectItem>
                          <SelectItem value='Completed'>Completed</SelectItem>
                          <SelectItem value='On Hold'>On Hold</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </>
                )}
              </div>
              <DialogFooter>
                <Button
                  variant='outline'
                  onClick={() => setIsEditProjectOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleEditProject}
                  disabled={!selectedProject}
                  className='bg-brand-blue hover:bg-brand-blue/90 text-white'
                >
                  Save Changes
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Delete Project Dialog */}
          <DeleteConfirmationModal
            open={isDeleteProjectOpen}
            onCancel={() => {
              setIsDeleteProjectOpen(false);
              setSelectedProject(null);
            }}
            onConfirm={handleDeleteProject}
            title='Delete Project'
            itemName={selectedProject?.name}
            description='This action cannot be undone.'
            isDeleting={deleteProjectMutation.isPending}
            deleteButtonLabel='Delete'
          />

          {/* Manage Project Members Dialog */}
          <Dialog
            open={isAssignMembersOpen}
            onOpenChange={(open) => {
              setIsAssignMembersOpen(open);
              if (!open) {
                setSelectedUserId("");
                setSelectedRoleId("");
                setEditingMemberId(null);
                setEditingMemberRoleId("");
              }
            }}
          >
            <DialogContent
              className='max-h-[90vh] overflow-hidden flex flex-col'
              style={{
                position: "fixed",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                width: "min(960px, 95vw)",
                maxWidth: "960px",
              }}
            >
              <DialogHeader>
                <DialogTitle>Manage Project Members</DialogTitle>
                <DialogDescription>
                  View and manage members assigned to &quot;{selectedProject?.name}&quot;.
                </DialogDescription>
              </DialogHeader>

              <div className='flex-1 overflow-hidden flex flex-col space-y-4 py-4'>
                <div className='flex justify-end'>
                  <Button
                    onClick={() => {
                      setSelectedUserId("");
                      setSelectedRoleId("");
                      setIsAddProjectMemberOpen(true);
                    }}
                    className='bg-brand-blue hover:bg-brand-blue/90 text-white'
                    disabled={isLoadingMembers}
                  >
                    <Plus className='w-4 h-4 mr-2' />
                    Assign Member
                  </Button>
                </div>

                <div className='flex-1 overflow-auto border rounded-md'>
                  {isLoadingProjectMembers ? (
                    <div className='flex items-center justify-center h-32'>
                      <div className='flex items-center gap-2 text-muted-foreground'>
                        <svg
                          className='animate-spin h-5 w-5'
                          xmlns='http://www.w3.org/2000/svg'
                          fill='none'
                          viewBox='0 0 24 24'
                        >
                          <circle
                            className='opacity-25'
                            cx='12'
                            cy='12'
                            r='10'
                            stroke='currentColor'
                            strokeWidth='4'
                          />
                          <path
                            className='opacity-75'
                            fill='currentColor'
                            d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z'
                          />
                        </svg>
                        <span>Loading members...</span>
                      </div>
                    </div>
                  ) : projectMembersData && projectMembersData.length > 0 ? (
                    <table className='w-full'>
                      <thead className='bg-muted/50 sticky top-0'>
                        <tr className='border-b'>
                          <th className='text-left py-3 px-4 font-medium text-sm'>
                            Member Name
                          </th>
                          <th className='text-left py-3 px-4 font-medium text-sm'>
                            Email
                          </th>
                          <th className='text-left py-3 px-4 font-medium text-sm'>
                            Role
                          </th>
                          <th className='text-right py-3 px-4 font-medium text-sm'>
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {projectMembersData.map((member: any) => {
                          const memberName =
                            member.user?.full_name ||
                            member.user_full_name ||
                            "Unknown";
                          const memberEmail =
                            member.user?.email ||
                            member.user_email ||
                            "No email";
                          return (
                            <tr
                              key={member.id}
                              className='border-b last:border-b-0 hover:bg-muted/30 transition-colors'
                            >
                              <td className='py-3 px-4'>
                                <span className='font-medium'>{memberName}</span>
                              </td>
                              <td className='py-3 px-4'>
                                <span className='text-muted-foreground text-sm'>
                                  {memberEmail}
                                </span>
                              </td>
                              <td className='py-3 px-4'>
                                <Badge variant='outline' className='text-xs'>
                                  {member.role_name || "No role"}
                                </Badge>
                              </td>
                              <td className='py-3 px-4'>
                                <div className='flex items-center justify-end gap-1'>
                                  <Button
                                    size='sm'
                                    variant='ghost'
                                    onClick={() => openDeleteMemberDialog(member)}
                                    className='h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10'
                                    title='Remove member'
                                    disabled={deleteProjectMemberMutation.isPending}
                                  >
                                    <Trash2 className='w-4 h-4' />
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  ) : (
                    <div className='flex flex-col items-center justify-center h-32 text-muted-foreground'>
                      <Users className='w-8 h-8 mb-2 opacity-50' />
                      <p className='text-sm'>No members assigned yet</p>
                      <p className='text-xs'>
                        Click &quot;Assign Member&quot; to add members to this project
                      </p>
                    </div>
                  )}
                </div>

                {projectMembersData && projectMembersData.length > 0 && (
                  <div className='text-xs text-muted-foreground text-right'>
                    {projectMembersData.length} member
                    {projectMembersData.length !== 1 ? "s" : ""} assigned
                  </div>
                )}
              </div>

              <DialogFooter>
                <Button
                  variant='outline'
                  onClick={() => {
                    setIsAssignMembersOpen(false);
                    setSelectedUserId("");
                    setSelectedRoleId("");
                    setEditingMemberId(null);
                  }}
                >
                  Close
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Add Project Member Dialog (Nested) */}
          <Dialog
            open={isAddProjectMemberOpen}
            onOpenChange={(open) => {
              setIsAddProjectMemberOpen(open);
              if (!open) setSelectedUserId("");
            }}
          >
            <DialogContent
              className='max-w-[520px] sm:max-w-[520px]'
              style={{
                position: "fixed",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                width: "min(520px, 95vw)",
                maxWidth: "520px",
              }}
            >
              <DialogHeader>
                <DialogTitle>Assign Member to Project</DialogTitle>
                <DialogDescription>
                  Select a user to assign to "{selectedProject?.name}". Role is
                  set when the member was invited.
                </DialogDescription>
              </DialogHeader>

              <div className='space-y-4 py-4'>
                {/* User Selection */}
                <div className='space-y-2'>
                  <Label htmlFor='assign-user'>
                    User <span className='text-destructive'>*</span>
                  </Label>
                  <Select
                    value={selectedUserId}
                    onValueChange={setSelectedUserId}
                    disabled={isLoadingMembers}
                  >
                    <SelectTrigger id='assign-user' className='[&>span]:text-left [&>span]:flex [&>span]:flex-col [&>span]:items-start'>
                      <SelectValue
                        placeholder={
                          isLoadingMembers
                            ? "Loading users..."
                            : "Select a user"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent style={{ zIndex: 200 }}>
                      {users
                        .filter((user) => {
                          const existingMemberUserIds =
                            projectMembersData?.map((member: any) =>
                              typeof member.user === "object"
                                ? member.user?.id
                                : member.user
                            ) || [];
                          return !existingMemberUserIds.includes(user.id);
                        })
                        .map((user) => {
                          const displayName = (user.full_name || "")
                            .trim()
                            .replace(/\s+/g, "");
                          return (
                            <SelectItem key={user.id} value={user.id}>
                              <div className='flex flex-col items-start text-left gap-0.5'>
                                <span className='block w-full text-left'>
                                  {displayName || user.email}
                                </span>
                                {user.email && (
                                  <span className='text-xs text-muted-foreground block w-full text-left'>
                                    {user.email}
                                  </span>
                                )}
                              </div>
                            </SelectItem>
                          );
                        })}
                      {users.filter((user) => {
                        const existingMemberUserIds =
                          projectMembersData?.map((member: any) =>
                            typeof member.user === "object"
                              ? member.user?.id
                              : member.user
                          ) || [];
                        return !existingMemberUserIds.includes(user.id);
                      }).length === 0 && (
                        <div className='px-2 py-3 text-sm text-muted-foreground text-center'>
                          {users.length === 0
                            ? "No users available"
                            : "All users are already assigned to this project"}
                        </div>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <DialogFooter>
                <Button
                  variant='outline'
                  onClick={() => {
                    setIsAddProjectMemberOpen(false);
                    setSelectedUserId("");
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleAssignMember}
                  disabled={!selectedUserId || assignMemberMutation.isPending}
                  className='bg-brand-blue hover:bg-brand-blue/90 text-white'
                >
                  {assignMemberMutation.isPending ? (
                    <>
                      <svg
                        className='animate-spin -ml-1 mr-2 h-4 w-4'
                        xmlns='http://www.w3.org/2000/svg'
                        fill='none'
                        viewBox='0 0 24 24'
                      >
                        <circle
                          className='opacity-25'
                          cx='12'
                          cy='12'
                          r='10'
                          stroke='currentColor'
                          strokeWidth='4'
                        ></circle>
                        <path
                          className='opacity-75'
                          fill='currentColor'
                          d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z'
                        ></path>
                      </svg>
                      Assigning...
                    </>
                  ) : (
                    <>
                      <Plus className='w-4 h-4 mr-2' />
                      Assign Member
                    </>
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Delete Project Member Dialog */}
          <DeleteConfirmationModal
            open={isDeleteMemberOpen}
            onCancel={() => {
              setIsDeleteMemberOpen(false);
              setMemberToDelete(null);
            }}
            onConfirm={handleDeleteMember}
            title='Remove Member from Project'
            itemName={
              memberToDelete?.user?.full_name ||
              memberToDelete?.user_full_name ||
              memberToDelete?.user?.email ||
              memberToDelete?.user_email
            }
            description={`from "${selectedProject?.name}"? This action cannot be undone.`}
            isDeleting={deleteProjectMemberMutation.isPending}
            deleteButtonLabel='Remove'
            zIndex={200}
          />

          {/* =================== USER DIALOGS =================== */}
          {/* Add User Dialog */}
          <Dialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
            <DialogContent className='max-h-[90vh] overflow-y-auto'>
              <DialogHeader>
                <DialogTitle>Invite New User</DialogTitle>
                <DialogDescription>
                  Send an invitation to a new user to join your workspace.
                </DialogDescription>
              </DialogHeader>
              <div className='space-y-4 py-4'>
                <div className='space-y-2'>
                  <Label htmlFor='user-name'>
                    Full Name <span className='text-destructive'>*</span>
                  </Label>
                  <Input
                    id='user-name'
                    placeholder='e.g., John Doe'
                    value={userFormData.name}
                    onChange={(e) =>
                      setUserFormData({ ...userFormData, name: e.target.value })
                    }
                  />
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='user-email'>
                    Email <span className='text-destructive'>*</span>
                  </Label>
                  <Input
                    id='user-email'
                    type='email'
                    placeholder='e.g., john.doe@company.com'
                    value={userFormData.email}
                    onChange={(e) =>
                      setUserFormData({
                        ...userFormData,
                        email: e.target.value,
                      })
                    }
                  />
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='user-username'>
                    Username <span className='text-destructive'>*</span>
                  </Label>
                  <Input
                    id='user-username'
                    placeholder='e.g., jdoe'
                    value={userFormData.username}
                    onChange={(e) =>
                      setUserFormData({
                        ...userFormData,
                        username: e.target.value.replace(/\s/g, ""),
                      })
                    }
                  />
                  <p className='text-xs text-muted-foreground'>
                    Spaces are not allowed.
                  </p>
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='invite-role'>Role</Label>
                  <Select
                    value={inviteRoleId}
                    onValueChange={setInviteRoleId}
                    disabled={isLoadingInviteRoles}
                  >
                    <SelectTrigger id='invite-role' className='[&>span]:text-left [&>span]:flex [&>span]:flex-col [&>span]:items-start'>
                      <SelectValue
                        placeholder={
                          isLoadingInviteRoles
                            ? "Loading roles..."
                            : "Select role"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {inviteRoles.map((role) => (
                        <SelectItem
                          key={role.id}
                          value={role.id}
                          textValue={role.name}
                        >
                          <div className='flex flex-col items-start text-left gap-0.5'>
                            <span className='block w-full text-left font-medium'>
                              {role.name}
                            </span>
                            {(role.description ||
                              (role.permissions && role.permissions.length > 0)) && (
                              <span className='text-xs text-muted-foreground block w-full text-left'>
                                {role.description ||
                                  role.permissions
                                    ?.map((p) => p.name || p.code)
                                    .join(", ")}
                              </span>
                            )}
                          </div>
                        </SelectItem>
                      ))}
                      {inviteRoles.length === 0 && !isLoadingInviteRoles && (
                        <div className='px-2 py-3 text-sm text-muted-foreground'>
                          No roles available
                        </div>
                      )}
                    </SelectContent>
                  </Select>
                  <p className='text-xs text-muted-foreground'>
                    Role is set when the company admin invites the member.
                  </p>
                </div>
                <div className='space-y-2'>
                  <div className='text-sm text-muted-foreground bg-muted p-3 rounded-md'>
                    <p className='font-medium mb-1'>Note:</p>
                    <p>
                      The selected role is set at invite time. You can then
                      assign the member to projects; no role selection when
                      assigning to a project.
                    </p>
                  </div>
                </div>
                {/* <div className="space-y-2">
                  <Label>Teams (Optional)</Label>
                  <div className="border rounded-md p-3 space-y-2 max-h-[150px] overflow-y-auto">
                    {mockTeams.map((team) => (
                      <div
                        key={team.id}
                        className="flex items-center space-x-2"
                      >
                        <Checkbox
                          id={`user-team-${team.id}`}
                          checked={userFormData.teams.includes(team.id)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setUserFormData({
                                ...userFormData,
                                teams: [...userFormData.teams, team.id],
                              });
                            } else {
                              setUserFormData({
                                ...userFormData,
                                teams: userFormData.teams.filter(
                                  (id) => id !== team.id
                                ),
                              });
                            }
                          }}
                        />
                        <Label
                          htmlFor={`user-team-${team.id}`}
                          className="cursor-pointer"
                        >
                          {team.name}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div> */}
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
                  className='bg-brand-blue hover:bg-brand-blue/90 text-white'
                  disabled={inviteMemberMutation.isPending}
                >
                  <Mail className='w-4 h-4 mr-2' />
                  {inviteMemberMutation.isPending
                    ? "Sending..."
                    : "Send Invitation"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Edit User Dialog */}
          <Dialog open={isEditUserOpen} onOpenChange={setIsEditUserOpen}>
            <DialogContent className='max-h-[90vh] overflow-y-auto'>
              <DialogHeader>
                <DialogTitle>Edit User</DialogTitle>
                <DialogDescription>
                  Update user details and permissions.
                </DialogDescription>
              </DialogHeader>
              <div className='space-y-4 py-4'>
                <div className='space-y-2'>
                  <Label htmlFor='edit-user-name'>
                    Full Name <span className='text-destructive'>*</span>
                  </Label>
                  <Input
                    id='edit-user-name'
                    value={userFormData.name}
                    onChange={(e) =>
                      setUserFormData({ ...userFormData, name: e.target.value })
                    }
                  />
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='edit-user-email'>
                    Email <span className='text-destructive'>*</span>
                  </Label>
                  <Input
                    id='edit-user-email'
                    type='email'
                    value={userFormData.email}
                    onChange={(e) =>
                      setUserFormData({
                        ...userFormData,
                        email: e.target.value,
                      })
                    }
                  />
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='edit-user-username'>
                    Username <span className='text-destructive'>*</span>
                  </Label>
                  <Input
                    id='edit-user-username'
                    value={userFormData.username}
                    onChange={(e) =>
                      setUserFormData({
                        ...userFormData,
                        username: e.target.value.replace(/\s/g, ""),
                      })
                    }
                  />
                  <p className='text-xs text-muted-foreground'>
                    Spaces are not allowed.
                  </p>
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='edit-user-role'>Role</Label>
                  <Select
                    value={userFormData.role}
                    onValueChange={(value) =>
                      setUserFormData({
                        ...userFormData,
                        role: value as UserRole,
                      })
                    }
                  >
                    <SelectTrigger id='edit-user-role'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='teamMember'>
                        <Badge
                          className={roleConfig.teamMember.color}
                          variant='secondary'
                        >
                          {roleConfig.teamMember.label}
                        </Badge>
                      </SelectItem>
                      <SelectItem value='teamLead'>
                        <Badge
                          className={roleConfig.teamLead.color}
                          variant='secondary'
                        >
                          {roleConfig.teamLead.label}
                        </Badge>
                      </SelectItem>
                      <SelectItem value='dev'>
                        <Badge
                          className={roleConfig.dev.color}
                          variant='secondary'
                        >
                          {roleConfig.dev.label}
                        </Badge>
                      </SelectItem>
                      <SelectItem value='compliance'>
                        <Badge
                          className={roleConfig.compliance.color}
                          variant='secondary'
                        >
                          {roleConfig.compliance.label}
                        </Badge>
                      </SelectItem>
                      <SelectItem value='auditor'>
                        <Badge
                          className={roleConfig.auditor.color}
                          variant='secondary'
                        >
                          {roleConfig.auditor.label}
                        </Badge>
                      </SelectItem>
                      <SelectItem value='billingAdmin'>
                        <Badge
                          className={roleConfig.billingAdmin.color}
                          variant='secondary'
                        >
                          {roleConfig.billingAdmin.label}
                        </Badge>
                      </SelectItem>
                      <SelectItem value='orgAdmin'>
                        <Badge
                          className={roleConfig.orgAdmin.color}
                          variant='secondary'
                        >
                          {roleConfig.orgAdmin.label}
                        </Badge>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className='space-y-2'>
                  <div className='flex items-center justify-between'>
                    <Label>Teams (Optional)</Label>
                    {userFormData.teams.length > 0 && (
                      <span className='text-xs text-muted-foreground'>
                        {userFormData.teams.length} team
                        {userFormData.teams.length !== 1 ? "s" : ""} assigned
                      </span>
                    )}
                  </div>
                  <div className='border rounded-md p-3 space-y-2 max-h-[180px] overflow-y-auto'>
                    {mockTeams.map((team) => {
                      const isAssigned = userFormData.teams.includes(team.id);
                      return (
                        <div
                          key={team.id}
                          className={`flex items-center space-x-2 p-2 rounded ${
                            isAssigned ? "bg-muted/50" : ""
                          }`}
                        >
                          <Checkbox
                            id={`edit-user-team-${team.id}`}
                            checked={isAssigned}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setUserFormData({
                                  ...userFormData,
                                  teams: [...userFormData.teams, team.id],
                                });
                              } else {
                                setUserFormData({
                                  ...userFormData,
                                  teams: userFormData.teams.filter(
                                    (id) => id !== team.id
                                  ),
                                });
                              }
                            }}
                          />
                          <Label
                            htmlFor={`edit-user-team-${team.id}`}
                            className='cursor-pointer'
                          >
                            {team.name}
                          </Label>
                        </div>
                      );
                    })}
                  </div>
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
                  className='bg-brand-blue hover:bg-brand-blue/90 text-white'
                >
                  Save Changes
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Delete User Dialog */}
          <DeleteConfirmationModal
            open={isDeleteUserOpen}
            onCancel={() => {
              setIsDeleteUserOpen(false);
              setSelectedUser(null);
            }}
            onConfirm={handleDeleteUser}
            title='Remove User'
            itemName={selectedUser?.full_name}
            description='They will lose access to the workspace. This action cannot be undone.'
            isDeleting={
              deleteCompanyMemberMutation.isPending ||
              deleteUserMutation.isPending
            }
            deleteButtonLabel='Remove User'
          />

          {/* =================== TEAM DIALOGS =================== */}
          {/* Create Team Dialog */}
          <Dialog open={isCreateTeamOpen} onOpenChange={setIsCreateTeamOpen}>
            <DialogContent className='max-h-[90vh] overflow-y-auto'>
              <DialogHeader>
                <DialogTitle>Create New Team</DialogTitle>
                <DialogDescription>
                  Create a new team and assign members.
                </DialogDescription>
              </DialogHeader>
              <div className='space-y-4 py-4'>
                <div className='space-y-2'>
                  <Label htmlFor='team-name'>
                    Team Name <span className='text-destructive'>*</span>
                  </Label>
                  <Input
                    id='team-name'
                    placeholder='e.g., Engineering Team'
                    value={teamFormData.name}
                    onChange={(e) =>
                      setTeamFormData({ ...teamFormData, name: e.target.value })
                    }
                  />
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='team-description'>
                    Description (Optional)
                  </Label>
                  <Textarea
                    id='team-description'
                    placeholder='Brief description of the team'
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
                  <Label htmlFor='team-lead'>Team Lead (Optional)</Label>
                  <Select
                    value={teamFormData.leadId}
                    onValueChange={(value) =>
                      setTeamFormData({ ...teamFormData, leadId: value })
                    }
                  >
                    <SelectTrigger id='team-lead'>
                      <SelectValue placeholder='Select team lead' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='none'>None</SelectItem>
                      {initialUsers.map((user) => (
                        <SelectItem key={user.id} value={user.id}>
                          {user.name} ({roleConfig[user.role].label})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='team-max-members'>
                    Max Members (Optional)
                  </Label>
                  <Input
                    id='team-max-members'
                    type='number'
                    placeholder='e.g., 10'
                    value={teamFormData.maxMembers || ""}
                    onChange={(e) =>
                      setTeamFormData({
                        ...teamFormData,
                        maxMembers: e.target.value
                          ? parseInt(e.target.value)
                          : undefined,
                      })
                    }
                  />
                </div>
                <div className='space-y-2'>
                  <Label>Visibility Policy</Label>
                  <Select
                    value={teamFormData.visibilityPolicy}
                    onValueChange={(value) =>
                      setTeamFormData({
                        ...teamFormData,
                        visibilityPolicy: value as "personal" | "team",
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='team'>
                        Team - All members can see data
                      </SelectItem>
                      <SelectItem value='personal'>
                        Personal - Only own data visible
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className='space-y-2'>
                  <Label>Team Members (Optional)</Label>
                  <div className='border rounded-md p-3 space-y-2 max-h-[150px] overflow-y-auto'>
                    {initialUsers.map((user) => (
                      <div
                        key={user.id}
                        className='flex items-center space-x-2'
                      >
                        <Checkbox
                          id={`member-${user.id}`}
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
                        <Label
                          htmlFor={`member-${user.id}`}
                          className='cursor-pointer'
                        >
                          {user.name} ({roleConfig[user.role].label})
                        </Label>
                      </div>
                    ))}
                  </div>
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
                  className='bg-brand-blue hover:bg-brand-blue/90 text-white'
                >
                  Create Team
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Edit Team Dialog */}
          <Dialog open={isEditTeamOpen} onOpenChange={setIsEditTeamOpen}>
            <DialogContent className='max-h-[90vh] overflow-y-auto'>
              <DialogHeader>
                <DialogTitle>Edit Team</DialogTitle>
                <DialogDescription>
                  Update team details and members.
                </DialogDescription>
              </DialogHeader>
              <div className='space-y-4 py-4'>
                <div className='space-y-2'>
                  <Label htmlFor='edit-team-name'>
                    Team Name <span className='text-destructive'>*</span>
                  </Label>
                  <Input
                    id='edit-team-name'
                    value={teamFormData.name}
                    onChange={(e) =>
                      setTeamFormData({ ...teamFormData, name: e.target.value })
                    }
                  />
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='edit-team-description'>
                    Description (Optional)
                  </Label>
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
                  <Label htmlFor='edit-team-lead'>Team Lead (Optional)</Label>
                  <Select
                    value={teamFormData.leadId}
                    onValueChange={(value) =>
                      setTeamFormData({ ...teamFormData, leadId: value })
                    }
                  >
                    <SelectTrigger id='edit-team-lead'>
                      <SelectValue placeholder='Select team lead' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='none'>None</SelectItem>
                      {initialUsers.map((user) => (
                        <SelectItem key={user.id} value={user.id}>
                          {user.name} ({roleConfig[user.role].label})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='edit-team-max-members'>
                    Max Members (Optional)
                  </Label>
                  <Input
                    id='edit-team-max-members'
                    type='number'
                    value={teamFormData.maxMembers || ""}
                    onChange={(e) =>
                      setTeamFormData({
                        ...teamFormData,
                        maxMembers: e.target.value
                          ? parseInt(e.target.value)
                          : undefined,
                      })
                    }
                  />
                </div>
                <div className='space-y-2'>
                  <Label>Visibility Policy</Label>
                  <Select
                    value={teamFormData.visibilityPolicy}
                    onValueChange={(value) =>
                      setTeamFormData({
                        ...teamFormData,
                        visibilityPolicy: value as "personal" | "team",
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='team'>
                        Team - All members can see data
                      </SelectItem>
                      <SelectItem value='personal'>
                        Personal - Only own data visible
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className='space-y-2'>
                  <Label>Team Members (Optional)</Label>
                  <div className='border rounded-md p-3 space-y-2 max-h-[150px] overflow-y-auto'>
                    {initialUsers.map((user) => (
                      <div
                        key={user.id}
                        className='flex items-center space-x-2'
                      >
                        <Checkbox
                          id={`edit-member-${user.id}`}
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
                        <Label
                          htmlFor={`edit-member-${user.id}`}
                          className='cursor-pointer'
                        >
                          {user.name} ({roleConfig[user.role].label})
                        </Label>
                      </div>
                    ))}
                  </div>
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
                  className='bg-brand-blue hover:bg-brand-blue/90 text-white'
                >
                  Save Changes
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Delete Team Dialog */}
          <DeleteConfirmationModal
            open={isDeleteTeamOpen}
            onCancel={() => {
              setIsDeleteTeamOpen(false);
              setSelectedTeam(null);
            }}
            onConfirm={handleDeleteTeam}
            title='Archive Team'
            itemName={selectedTeam?.name}
            description='Members will be unassigned from this team. This action cannot be undone.'
            deleteButtonLabel='Archive Team'
          />

          {/* Create Company Dialog (Platform Super Admin Only) */}
          {isPlatformSuperAdmin && (
            <Dialog
              open={isCreateCompanyOpen}
              onOpenChange={(open) => {
                setIsCreateCompanyOpen(open);
                if (!open) {
                  resetCompanyForm();
                }
              }}
            >
              <DialogContent className='max-h-[90vh] overflow-y-auto'>
                <DialogHeader>
                  <DialogTitle>Create New Company</DialogTitle>
                  <DialogDescription>
                    Create a new company in the platform. Only Platform Super
                    Admins can create companies.
                  </DialogDescription>
                </DialogHeader>
                <div className='space-y-4 py-4'>
                  <div className='space-y-2'>
                    <Label htmlFor='dialog-company-name'>
                      Company Name <span className='text-destructive'>*</span>
                    </Label>
                    <Input
                      id='dialog-company-name'
                      type='text'
                      placeholder='e.g., Acme Corp'
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      disabled={isCreatingCompany}
                    />
                    <p className='text-xs text-muted-foreground'>
                      The display name for the company
                    </p>
                  </div>

                  <div className='space-y-2'>
                    <Label htmlFor='dialog-company-domain'>
                      Company Domain <span className='text-destructive'>*</span>
                    </Label>
                    <Input
                      id='dialog-company-domain'
                      type='text'
                      placeholder='example.com'
                      value={companyDomain}
                      onChange={(e) => setCompanyDomain(e.target.value)}
                      disabled={isCreatingCompany}
                    />
                    <p className='text-xs text-muted-foreground'>
                      The domain associated with this company (e.g.,
                      example.com)
                    </p>
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant='outline'
                    onClick={() => {
                      setIsCreateCompanyOpen(false);
                      resetCompanyForm();
                    }}
                    disabled={isCreatingCompany}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleCreateCompany}
                    disabled={
                      isCreatingCompany ||
                      !companyName.trim() ||
                      !companyDomain.trim()
                    }
                    className='bg-brand-blue hover:bg-brand-blue/90 text-white'
                  >
                    {isCreatingCompany ? (
                      <span className='flex items-center'>
                        <svg
                          className='animate-spin -ml-1 mr-3 h-5 w-5 text-white'
                          xmlns='http://www.w3.org/2000/svg'
                          fill='none'
                          viewBox='0 0 24 24'
                        >
                          <circle
                            className='opacity-25'
                            cx='12'
                            cy='12'
                            r='10'
                            stroke='currentColor'
                            strokeWidth='4'
                          ></circle>
                          <path
                            className='opacity-75'
                            fill='currentColor'
                            d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z'
                          ></path>
                        </svg>
                        Creating...
                      </span>
                    ) : (
                      <>
                        <Plus className='w-4 h-4 mr-2' />
                        Create Company
                      </>
                    )}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}

          {/* Edit Company Dialog (Platform Super Admin Only) */}
          {isPlatformSuperAdmin && (
            <Dialog
              open={isEditCompanyOpen}
              onOpenChange={(open) => {
                if (!open) closeEditCompanyDialog();
              }}
            >
              <DialogContent className='max-h-[90vh] overflow-y-auto'>
                <DialogHeader>
                  <DialogTitle>Edit Company</DialogTitle>
                  <DialogDescription>
                    Update company name and domain.
                  </DialogDescription>
                </DialogHeader>
                <div className='space-y-4 py-4'>
                  <div className='space-y-2'>
                    <Label htmlFor='edit-company-name'>
                      Company Name <span className='text-destructive'>*</span>
                    </Label>
                    <Input
                      id='edit-company-name'
                      type='text'
                      placeholder='e.g., Acme Corp'
                      value={editCompanyName}
                      onChange={(e) => setEditCompanyName(e.target.value)}
                      disabled={isUpdatingCompany}
                    />
                  </div>

                  <div className='space-y-2'>
                    <Label htmlFor='edit-company-domain'>
                      Company Domain{" "}
                      <span className='text-muted-foreground text-xs'>
                        (optional)
                      </span>
                    </Label>
                    <Input
                      id='edit-company-domain'
                      type='text'
                      placeholder='example.com'
                      value={editCompanyDomain}
                      onChange={(e) => setEditCompanyDomain(e.target.value)}
                      disabled={isUpdatingCompany}
                    />
                    <p className='text-xs text-muted-foreground'>
                      The domain associated with this company (e.g., example.com)
                    </p>
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant='outline'
                    onClick={closeEditCompanyDialog}
                    disabled={isUpdatingCompany}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleUpdateCompany}
                    disabled={isUpdatingCompany || !editCompanyName.trim()}
                    className='bg-brand-blue hover:bg-brand-blue/90 text-white'
                  >
                    {isUpdatingCompany ? (
                      <span className='flex items-center'>
                        <svg
                          className='animate-spin -ml-1 mr-3 h-5 w-5 text-white'
                          xmlns='http://www.w3.org/2000/svg'
                          fill='none'
                          viewBox='0 0 24 24'
                        >
                          <circle
                            className='opacity-25'
                            cx='12'
                            cy='12'
                            r='10'
                            stroke='currentColor'
                            strokeWidth='4'
                          ></circle>
                          <path
                            className='opacity-75'
                            fill='currentColor'
                            d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z'
                          ></path>
                        </svg>
                        Saving...
                      </span>
                    ) : (
                      "Save Changes"
                    )}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}

          {/* Invite Company Admin Dialog (Platform Super Admin Only) */}
          {isPlatformSuperAdmin && (
            <Dialog
              open={isInviteCompanyAdminOpen}
              onOpenChange={(open) => {
                setIsInviteCompanyAdminOpen(open);
                if (!open) {
                  resetCompanyAdminForm();
                }
              }}
            >
              <DialogContent className='max-h-[90vh] overflow-y-auto'>
                <DialogHeader>
                  <DialogTitle>Invite Company Admin</DialogTitle>
                  <DialogDescription>
                    Invite a new company admin to manage a company. Only
                    Platform Super Admins can invite company admins.
                  </DialogDescription>
                </DialogHeader>
                <div className='space-y-4 py-4'>
                  <div className='space-y-2'>
                    <Label htmlFor='admin-full-name'>
                      Full Name <span className='text-destructive'>*</span>
                    </Label>
                    <Input
                      id='admin-full-name'
                      type='text'
                      placeholder='e.g., John Doe'
                      value={companyAdminFormData.full_name}
                      onChange={(e) =>
                        setCompanyAdminFormData({
                          ...companyAdminFormData,
                          full_name: e.target.value,
                        })
                      }
                      disabled={isInvitingAdmin}
                    />
                  </div>

                  <div className='space-y-2'>
                    <Label htmlFor='admin-email'>
                      Email <span className='text-destructive'>*</span>
                    </Label>
                    <Input
                      id='admin-email'
                      type='email'
                      placeholder='e.g., admin@example.com'
                      value={companyAdminFormData.email}
                      onChange={(e) =>
                        setCompanyAdminFormData({
                          ...companyAdminFormData,
                          email: e.target.value,
                        })
                      }
                      disabled={isInvitingAdmin}
                    />
                  </div>

                  <div className='space-y-2'>
                    <Label htmlFor='admin-username'>
                      Username <span className='text-destructive'>*</span>
                    </Label>
                    <Input
                      id='admin-username'
                      type='text'
                      placeholder='e.g., admin-user'
                      value={companyAdminFormData.username}
                      onChange={(e) =>
                        setCompanyAdminFormData({
                          ...companyAdminFormData,
                          username: e.target.value.replace(/\s/g, ""),
                        })
                      }
                      disabled={isInvitingAdmin}
                    />
                    <p className='text-xs text-muted-foreground'>
                      Spaces are not allowed.
                    </p>
                  </div>

                  <div className='space-y-2'>
                    <Label htmlFor='admin-company'>
                      Company <span className='text-destructive'>*</span>
                    </Label>
                    <Select
                      value={companyAdminFormData.company_id}
                      onValueChange={(value) =>
                        setCompanyAdminFormData({
                          ...companyAdminFormData,
                          company_id: value,
                        })
                      }
                      disabled={isInvitingAdmin}
                    >
                      <SelectTrigger id='admin-company'>
                        <SelectValue placeholder='Select a company' />
                      </SelectTrigger>
                      <SelectContent>
                        {companies.length === 0 ? (
                          <div className='px-2 py-1.5 text-sm text-muted-foreground text-center'>
                            No companies available
                          </div>
                        ) : (
                          companies.map((company) => (
                            <SelectItem key={company.id} value={company.id}>
                              <div className='flex items-center gap-2'>
                                <Building2 className='w-4 h-4 text-brand-blue dark:text-brand-teal' />
                                <span>{company.name}</span>
                                {company.domain && (
                                  <span className='text-xs text-muted-foreground'>
                                    ({company.domain})
                                  </span>
                                )}
                              </div>
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                    <p className='text-xs text-muted-foreground'>
                      Select the company this admin will manage
                    </p>
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant='outline'
                    onClick={() => {
                      setIsInviteCompanyAdminOpen(false);
                      resetCompanyAdminForm();
                    }}
                    disabled={isInvitingAdmin}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleInviteCompanyAdmin}
                    disabled={
                      isInvitingAdmin ||
                      !companyAdminFormData.email.trim() ||
                      !companyAdminFormData.username.trim() ||
                      !companyAdminFormData.full_name.trim() ||
                      !companyAdminFormData.company_id.trim()
                    }
                    className='bg-brand-teal hover:bg-brand-teal/90 text-white'
                  >
                    {isInvitingAdmin ? (
                      <span className='flex items-center'>
                        <svg
                          className='animate-spin -ml-1 mr-3 h-5 w-5 text-white'
                          xmlns='http://www.w3.org/2000/svg'
                          fill='none'
                          viewBox='0 0 24 24'
                        >
                          <circle
                            className='opacity-25'
                            cx='12'
                            cy='12'
                            r='10'
                            stroke='currentColor'
                            strokeWidth='4'
                          ></circle>
                          <path
                            className='opacity-75'
                            fill='currentColor'
                            d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z'
                          ></path>
                        </svg>
                        Inviting...
                      </span>
                    ) : (
                      <>
                        <Mail className='w-4 h-4 mr-2' />
                        Send Invitation
                      </>
                    )}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </Tabs>
    </>
  );
}
