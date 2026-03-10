import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { ManualCheckFormTab } from "./ManualCheckFormTab";
import { SavedRecordsTab } from "./SavedRecordsTab";
import { JawsImportTab } from "./JawsImportTab";
import { TranscriptionTab } from "./transcription/TranscriptionTab";
import { ManualTestRecord } from "./SavedRecordsTable";
import { FileEdit, Table, Upload, Subtitles } from "lucide-react";
import { Badge } from "./ui/badge";
import { showSuccessToast, showErrorToast } from "../lib/toast-notifications";
import { EditManualRecordSheet } from "./EditManualRecordSheet";
import { DeleteConfirmationModal } from "./ui/DeleteConfirmationModal";
import { PageHeader } from "./PageHeader";
import { NoProjectsEmptyState } from "./NoProjectsEmptyState";
import { useUser } from "../lib/user-context";
import { useProject } from "../lib/project-context";
import { FEATURES } from "../lib/permissions";
import { useQuery } from "@tanstack/react-query";
import {
  getScans,
  Scan,
  getManualScans,
  getAllManualScans,
  ManualScanResponse,
  deleteManualScan,
  getJawsInspectReports,
  JawsInspectReportResponse,
} from "../lib/api/scans";
import { useAppSelector, useAppDispatch } from "../store/hooks";
import { setSelectedProjectId } from "../store/slices/projectsSlice";

// No mock data - using real data from API

export function ManualCheckPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Get active tab from URL query params, default to "form" (Manual Check)
  const tabFromUrl = searchParams.get("tab") || "form";
  const [activeTab, setActiveTab] = useState<string>(tabFromUrl);

  // Sync activeTab with URL query params when URL changes externally
  useEffect(() => {
    const currentTab = searchParams.get("tab") || "form";
    setActiveTab(currentTab);
  }, [searchParams]);

  const [editingRecord, setEditingRecord] = useState<ManualTestRecord | null>(
    null
  );
  const [isEditSheetOpen, setIsEditSheetOpen] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState<ManualTestRecord | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);

  // Get user context
  const { getCompany, user, canAccessFeature } = useUser();
  const companyMembership = getCompany();
  const canAddProject = canAccessFeature(
    FEATURES.WORKSPACE_SETTINGS.key,
    "view"
  );
  const organizationId =
    companyMembership?.id || companyMembership?.company_id || "";
  const userId = user?.id || "";
  const dispatch = useAppDispatch();

  // Get projects from Redux
  const { projects, isLoading: isLoadingProjects } = useAppSelector(
    (state) => state.projects
  );
  const { selectedProjectId: reduxSelectedProjectId } = useAppSelector(
    (state) => state.projects
  );

  // Get selected project from context or localStorage
  const { selectedProject } = useProject();
  const [projectId, setProjectId] = useState<string | null>(
    reduxSelectedProjectId || selectedProject?.id || null
  );
  // Project filter for Manual Records tab: "all" (getAllManualScans) or specific project id
  const [recordsProjectFilter, setRecordsProjectFilter] =
    useState<string>("all");

  // Initialize project ID with first project if available
  useEffect(() => {
    if (!projectId && projects && projects.length > 0) {
      const firstProjectId = projects[0].id;
      setProjectId(firstProjectId);
      dispatch(setSelectedProjectId(firstProjectId));
      console.log(
        "[ManualCheckPage] Auto-selected first project:",
        firstProjectId
      );
    }
  }, [projects, projectId, dispatch]);

  // Try to get project ID from localStorage if not in context or Redux
  useEffect(() => {
    if (!projectId) {
      const lastScanProjectId = localStorage.getItem(
        "ablefield_last_scan_project_id"
      );
      if (lastScanProjectId) {
        setProjectId(lastScanProjectId);
        dispatch(setSelectedProjectId(lastScanProjectId));
      }
    }
    // Also update if context project or Redux project changes
    if (reduxSelectedProjectId) {
      setProjectId(reduxSelectedProjectId);
    } else if (selectedProject?.id) {
      setProjectId(selectedProject.id);
    }
  }, [selectedProject, reduxSelectedProjectId, projectId, dispatch]);

  // Default Manual Records project filter to first project only when current value is empty (e.g. before projects load)
  useEffect(() => {
    if (projects && projects.length > 0 && recordsProjectFilter === "") {
      setRecordsProjectFilter(projects[0].id);
    }
  }, [projects, recordsProjectFilter]);

  // Handle project change from dropdown
  const handleProjectChange = (value: string) => {
    setProjectId(value);
    dispatch(setSelectedProjectId(value));
    localStorage.setItem("ablefield_last_scan_project_id", value);
    console.log("[ManualCheckPage] Selected project:", value);
  };

  // Helper function to transform API response to ManualTestRecord
  const transformManualScanToRecord = (
    scan: ManualScanResponse
  ): ManualTestRecord => {
    // Parse browsers_used string into array and extract browser names
    // Handles formats like "Chrome 126, Firefox 128" or "Chrome, Firefox, Safari, Microsoft Edge"
    const extractBrowserName = (browserString: string): string => {
      const trimmed = browserString.trim();

      // Handle "Microsoft Edge" first (before removing version numbers)
      if (trimmed.toLowerCase().includes("microsoft edge")) {
        return "Edge";
      }

      // Remove version numbers (e.g., "Chrome 126" -> "Chrome", "Firefox 128" -> "Firefox")
      const withoutVersion = trimmed.replace(/\s+\d+.*$/, "").trim();

      // Map known browsers to match browserOptions in EditManualRecordSheet
      const knownBrowsers: Record<string, string> = {
        chrome: "Chrome",
        firefox: "Firefox",
        safari: "Safari",
        edge: "Edge",
        "microsoft edge": "Edge",
      };

      const lowerBrowser = withoutVersion.toLowerCase();
      if (knownBrowsers[lowerBrowser]) {
        return knownBrowsers[lowerBrowser];
      }

      // If it's already a known browser name (capitalized), return it
      const knownBrowserNames = ["Chrome", "Firefox", "Safari", "Edge"];
      if (knownBrowserNames.includes(withoutVersion)) {
        return withoutVersion;
      }

      // Fallback: return the first word with proper capitalization
      return withoutVersion.split(" ")[0];
    };

    const browsersArray = scan.browsers_used
      ? scan.browsers_used.split(",").map(extractBrowserName).filter(Boolean)
      : [];

    // Determine severity based on rating
    const getSeverity = (rating: number): "critical" | "major" | "minor" => {
      if (rating <= 2) return "critical";
      if (rating === 3) return "major";
      return "minor";
    };

    return {
      id: scan.id,
      criterionId: scan.wcag_id,
      criterionName: scan.wcag_name,
      criterionLevel: scan.wcag_level,
      pageUrl: scan.page_url,
      dateTested: new Date(scan.date_tested),
      rating: scan.rating,
      violations: scan.violations,
      severity: getSeverity(scan.rating),
      testerName: scan.tester_name,
      testerTitle: scan.tester_title,
      testTools: scan.tools_used,
      browsers: browsersArray,
      notes: scan.notes,
      projectId: scan.project_id,
    };
  };

  // Fetch manual scans: all projects (scan_type=manual) or specific project
  const {
    data: manualScans = [],
    isLoading: isLoadingManualScans,
    refetch: refetchManualScans,
  } = useQuery({
    queryKey: ["manualScans", recordsProjectFilter],
    queryFn: () =>
      recordsProjectFilter === "all"
        ? getAllManualScans()
        : getManualScans(recordsProjectFilter),
    enabled: recordsProjectFilter === "all" || !!recordsProjectFilter,
    refetchOnMount: true,
  });

  // Transform API data to ManualTestRecord format
  const savedRecords: ManualTestRecord[] = manualScans.map(
    transformManualScanToRecord
  );

  const [jawsProjectId, setJawsProjectId] = useState<string>("");

  useEffect(() => {
    if (!jawsProjectId && (projectId || projects.length > 0)) {
      setJawsProjectId(projectId || projects[0]?.id || "");
    }
  }, [jawsProjectId, projectId, projects]);

  const { data: jawsReports = [], refetch: refetchJawsReports } = useQuery({
    queryKey: ["jawsReports", jawsProjectId],
    queryFn: () =>
      jawsProjectId
        ? getJawsInspectReports(jawsProjectId)
        : Promise.resolve([]),
    enabled: !!jawsProjectId,
    refetchOnMount: true,
  });

  // Update URL when tab changes
  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    const newSearchParams = new URLSearchParams(searchParams);
    if (tab === "form") {
      // Remove tab param for form (default - Manual Check)
      newSearchParams.delete("tab");
    } else {
      newSearchParams.set("tab", tab);
    }
    navigate(`/tools/manual-testing?${newSearchParams.toString()}`, {
      replace: true,
    });

    // Refetch manual scans when switching to records tab
    if (tab === "records") {
      refetchManualScans();
    }
  };

  // Check if any scan is running
  const hasRunningScans = (scans: Scan[]) => {
    if (!scans || scans.length === 0) return false;
    return scans.some(
      (scan) =>
        scan.status?.toLowerCase() === "running" ||
        scan.status?.toLowerCase() === "in_progress"
    );
  };

  // Fetch scans for the selected project
  const {
    data: scans = [],
    isLoading: isLoadingScans,
    refetch: refetchScans,
  } = useQuery({
    queryKey: ["scans", projectId],
    queryFn: () => {
      if (!projectId) {
        return Promise.resolve([]);
      }
      return getScans(projectId);
    },
    enabled: false, // Disabled since records tab is hidden
    refetchOnMount: true, // Always refetch when component mounts
    // Auto-refresh every 30 seconds if any scan is running
    refetchInterval: (query) => {
      const data = query.state.data as Scan[];
      if (data && hasRunningScans(data)) {
        return 30000; // 30 seconds
      }
      return false; // Don't auto-refresh if no running scans
    },
  });

  // Refetch scans when activeTab changes to "records" or projectId is set
  // Disabled since records tab is hidden
  // useEffect(() => {
  //   if (activeTab === "records" && projectId) {
  //     refetchScans();
  //   }
  // }, [activeTab, projectId, refetchScans]);

  const handleSaveRecord = (record: ManualTestRecord) => {
    // Refetch manual scans after saving
    refetchManualScans();
  };

  const handleDeleteClick = (record: ManualTestRecord) => {
    setRecordToDelete(record);
  };

  const handleDeleteConfirm = async () => {
    if (!recordToDelete) {
      setRecordToDelete(null);
      return;
    }
    const projectIdForDelete =
      recordsProjectFilter === "all"
        ? recordToDelete.projectId
        : recordsProjectFilter;
    if (!projectIdForDelete) {
      showErrorToast("Cannot determine project for this record.");
      setRecordToDelete(null);
      return;
    }

    setIsDeleting(true);
    try {
      await deleteManualScan(projectIdForDelete, recordToDelete.id);

      // Refetch manual scans to get updated data
      refetchManualScans();
      showSuccessToast("Manual record deleted successfully");
      setRecordToDelete(null);
    } catch (error: any) {
      console.error("Error deleting manual scan:", error);
      showErrorToast(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to delete manual test record. Please try again."
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setRecordToDelete(null);
  };

  const handleEditRecord = (record: ManualTestRecord) => {
    setEditingRecord(record);
    setIsEditSheetOpen(true);
  };

  const handleSaveEdit = (updatedRecord: ManualTestRecord) => {
    // TODO: Implement PUT/PATCH API call when available
    // For now, just refetch to get updated data
    refetchManualScans();
    showSuccessToast("Record updated successfully");
    setIsEditSheetOpen(false);
    setEditingRecord(null);
  };

  const handleCloseEditSheet = () => {
    setIsEditSheetOpen(false);
    setEditingRecord(null);
  };

  const handleRefreshJawsReports = () => {
    refetchJawsReports();
  };

  const switchToRecordsTab = () => {
    handleTabChange("records");
  };

  // No projects assigned – show empty state (same as Website Check)
  if (!isLoadingProjects && (!projects || projects.length === 0)) {
    return (
      <>
        <PageHeader
          title='Manual Check'
          description='Create and manage manual accessibility test records'
        />
        <div className='w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8'>
          <div className='w-full max-w-2xl'>
            <NoProjectsEmptyState
              canAddProject={canAddProject}
              contextLabel='run manual checks'
            />
          </div>
        </div>
      </>
    );
  }

  return (
    <Tabs value={activeTab} onValueChange={handleTabChange} className='w-full'>
      {/* Full-width Header */}
      <PageHeader
        title='Manual Check'
        description='Create and manage manual accessibility test records'
        tabs={
          <TabsList className='grid w-full grid-cols-3 lg:w-auto lg:inline-flex'>
            {/* Manual Check tab hidden as of now */}
            <TabsTrigger value='form'>
              <FileEdit className='w-4 h-4 mr-2' />
              <span className='hidden sm:inline'>Manual Check</span>
              <span className='sm:hidden'>Check</span>
            </TabsTrigger>
            {/* Manual Records tab hidden */}
            <TabsTrigger value='records'>
              <Table className='w-4 h-4 mr-2' />
              <span className='hidden sm:inline'>Manual Records</span>
              <span className='sm:hidden'>Records</span>
              {savedRecords.length > 0 && (
                <Badge
                  className={`ml-2 rounded-full ${
                    activeTab === "records"
                      ? "bg-brand-teal text-white"
                      : "bg-white text-foreground"
                  }`}
                >
                  {savedRecords.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value='jaws'>
              <Upload className='w-4 h-4 mr-2' />
              <span className='hidden sm:inline'>JAWS Import</span>
              <span className='sm:hidden'>JAWS</span>
              {jawsReports.length > 0 && (
                <Badge
                  className={`ml-2 rounded-full text-xs px-2 py-0.5 ${
                    activeTab === "jaws"
                      ? "bg-brand-teal text-white"
                      : "bg-white text-foreground"
                  }`}
                >
                  {jawsReports.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value='transcript'>
              <Subtitles className='w-4 h-4 mr-2' />
              <span className='hidden sm:inline'>Transcript</span>
              <span className='sm:hidden'>AI</span>
            </TabsTrigger>
          </TabsList>
        }
      />

      {/* Page Content - Full width */}
      <div className='w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8'>
        {/* Manual Check tab content hidden as of now */}
        <TabsContent value='form' className='mt-0 w-full'>
          <ManualCheckFormTab
            projectId={projectId || ""}
            projects={projects || []}
            isLoadingProjects={isLoadingProjects}
            onSaveRecord={handleSaveRecord}
            onSwitchToRecords={switchToRecordsTab}
          />
        </TabsContent>

        {/* Manual Records tab content hidden */}
        <TabsContent value='records' className='mt-0 w-full'>
          <SavedRecordsTab
            records={savedRecords}
            isLoadingRecords={isLoadingManualScans}
            onDeleteRecord={handleDeleteClick}
            onEditRecord={handleEditRecord}
            onRefreshRecords={refetchManualScans}
            projectId={
              recordsProjectFilter !== "all" ? recordsProjectFilter : undefined
            }
            projectFilter={recordsProjectFilter}
            onProjectFilterChange={setRecordsProjectFilter}
            projects={projects || []}
            isLoadingProjects={isLoadingProjects}
          />
        </TabsContent>

        <TabsContent value='jaws' className='mt-0 w-full'>
          <JawsImportTab
            reports={jawsReports as JawsInspectReportResponse[]}
            onRefreshReports={handleRefreshJawsReports}
            projectId={jawsProjectId || null}
            onProjectChange={setJawsProjectId}
            projects={projects || []}
            isLoadingProjects={isLoadingProjects}
            manualRecords={savedRecords}
          />
        </TabsContent>

        <TabsContent value='transcript' className='mt-0 w-full'>
          <TranscriptionTab organizationId={organizationId} userId={userId} />
        </TabsContent>
      </div>

      {/* Edit Record Sheet */}
      <EditManualRecordSheet
        record={editingRecord}
        isOpen={isEditSheetOpen}
        onClose={handleCloseEditSheet}
        onSave={handleSaveEdit}
        projectId={projectId || ""}
        projects={projects || []}
        isLoadingProjects={isLoadingProjects}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationModal
        open={!!recordToDelete}
        onCancel={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        isDeleting={isDeleting}
        title='Delete Manual Test Record'
        itemName={
          recordToDelete
            ? `${recordToDelete.criterionId} - ${recordToDelete.criterionName}`
            : undefined
        }
        description='This action cannot be undone. The manual test record will be permanently deleted.'
        deleteButtonLabel='Delete Record'
        cancelButtonLabel='Cancel'
      />
    </Tabs>
  );
}
