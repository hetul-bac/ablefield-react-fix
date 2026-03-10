import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { FileText, BarChart3, BookOpen, TrendingUp } from "lucide-react";
import { PDFScanTab } from "./PDFScanTab";
import { PDFStandardsTab } from "./PDFStandardsTab";
import { PDFScanResultsList } from "./PDFScanResultsList";
import { PDFScanDetailPage } from "./PDFScanDetailPage";
import { PDFAnalyticsTab } from "./PDFAnalyticsTab";
import { Card } from "./ui/card";
import { PageHeader } from "./PageHeader";
import { Label } from "./ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { useAppSelector, useAppDispatch } from "../store/hooks";
import { setSelectedProjectId } from "../store/slices/projectsSlice";
import { useProject } from "../lib/project-context";
import { useUser } from "../lib/user-context";
import { FEATURES } from "../lib/permissions";
import {
  getPagePermissions,
  primaryRoleDisplayToUserRole,
} from "../lib/role-permissions";
import { NoProjectsEmptyState } from "./NoProjectsEmptyState";

const VALID_TABS = ["scan", "results", "standards"] as const;

export function PDFCheckPage() {
  const { scanId: scanIdFromParams } = useParams<{ scanId?: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  // Derive active tab from route (e.g. /tools/pdf-checker/scan, /results, /standards)
  const pathTab = location.pathname.replace("/tools/pdf-checker", "").split("/").filter(Boolean)[0];
  const activeTab = VALID_TABS.includes(pathTab as (typeof VALID_TABS)[number])
    ? pathTab
    : "scan";

  // Selected scan: from route when on /tools/pdf-checker/results/:scanId
  const selectedScanId = scanIdFromParams ?? null;

  const [selectedScanProjectId, setSelectedScanProjectId] = useState<
    string | null
  >(null);
  const [resultsProjectFilter, setResultsProjectFilter] =
    useState<string>("all");
  const [useAiRemediation, setUseAiRemediation] = useState(false);
  const [sendNotificationEmail, setSendNotificationEmail] = useState(true);

  const dispatch = useAppDispatch();
  const { canAccessFeature, primaryRole } = useUser();
  const roleKey = primaryRoleDisplayToUserRole(primaryRole ?? null) ?? "teamMember";
  const pagePerms = getPagePermissions(location.pathname, roleKey);
  const canAddProject = canAccessFeature(
    FEATURES.WORKSPACE_SETTINGS.key,
    "view"
  );
  const { projects = [], isLoading: isLoadingProjects } = useAppSelector(
    (state) => state.projects
  );
  const { selectedProjectId } = useAppSelector((state) => state.projects);
  const { selectedProject } = useProject();

  // Single source of truth: Redux. Init project when none selected.
  useEffect(() => {
    if (selectedProjectId || projects.length === 0) return;
    const id = selectedProject?.id ?? projects[0].id;
    dispatch(setSelectedProjectId(id));
  }, [projects, selectedProjectId, selectedProject?.id, dispatch]);

  const handleScanComplete = (
    _fileName: string,
    _fileSize: number,
    scanId?: string
  ) => {
    if (scanId) {
      setSelectedScanProjectId(null);
      navigate(`/tools/pdf-checker/results/${scanId}`);
    } else {
      navigate("/tools/pdf-checker/results");
    }
  };

  const handleViewDetails = (scanId: string, projectId?: string) => {
    setSelectedScanProjectId(projectId ?? null);
    navigate(`/tools/pdf-checker/results/${scanId}`);
  };

  // No projects assigned – show empty state (same as Website Check)
  if (!isLoadingProjects && (!projects || projects.length === 0)) {
    return (
      <>
        <PageHeader
          title='PDF Check'
          description='Scan and analyze PDF documents for accessibility compliance'
        />
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='w-full max-w-2xl'>
            <NoProjectsEmptyState
              canAddProject={canAddProject}
              contextLabel='scan PDFs'
            />
          </div>
        </div>
      </>
    );
  }

  return (
    <Tabs
      value={activeTab}
      onValueChange={(value) => {
        if (VALID_TABS.includes(value as (typeof VALID_TABS)[number])) {
          setSelectedScanProjectId(null);
          navigate(`/tools/pdf-checker/${value}`);
        }
      }}
      className='w-full'
    >
      {/* Full-width Header: tabs only; no page-level project selector */}
      <PageHeader
        title='PDF Check'
        description='Scan and analyze PDF documents for accessibility compliance'
        tabs={
          <TabsList className='inline-flex w-auto'>
            <TabsTrigger value='scan'>
              <FileText className='w-4 h-4 mr-2' />
              <span className='hidden sm:inline'>Scan PDF</span>
              <span className='sm:hidden'>Scan</span>
            </TabsTrigger>
            <TabsTrigger value='results'>
              <BarChart3 className='w-4 h-4 mr-2' />
              <span className='hidden sm:inline'>Scan Results</span>
              <span className='sm:hidden'>Results</span>
            </TabsTrigger>
            {/* <TabsTrigger value='analytics'>
              <TrendingUp className='w-4 h-4 mr-2' />
              <span className='hidden sm:inline'>Analytics</span>
              <span className='sm:hidden'>Trends</span>
            </TabsTrigger> */}
            <TabsTrigger value='standards'>
              <BookOpen className='w-4 h-4 mr-2' />
              <span className='hidden sm:inline'>Standards</span>
              <span className='sm:hidden'>Info</span>
            </TabsTrigger>
          </TabsList>
        }
      />

      {/* Page Content */}
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
        <TabsContent value='scan' className='mt-0'>
          <PDFScanTab
            projectId={selectedProjectId}
            onScanComplete={handleScanComplete}
            canScan={pagePerms.canCreate}
            useAiRemediation={useAiRemediation}
            sendNotificationEmail={sendNotificationEmail}
          />
        </TabsContent>

        <TabsContent value='standards' className='mt-0'>
          <PDFStandardsTab />
        </TabsContent>
      </div>

      {/* Full Width Results Tab */}
      <TabsContent value='results' className='mt-0'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
          {/* Project filter above Scan History / detail (outside Scan History section) */}
          <div className='flex items-center justify-end gap-2 mb-4'>
            <Label
              htmlFor='results-project-filter'
              className='text-sm font-medium text-muted-foreground'
            >
              Project
            </Label>
            <Select
              value={resultsProjectFilter}
              onValueChange={(v) => {
                setResultsProjectFilter(v);
                setSelectedScanProjectId(null);
                navigate("/tools/pdf-checker/results");
              }}
              disabled={isLoadingProjects}
            >
              <SelectTrigger
                id='results-project-filter'
                className='h-9 w-[180px] border border-input'
              >
                <SelectValue placeholder='All' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='all'>All</SelectItem>
                {projects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className='flex gap-6 min-h-[600px]'>
            {/* Left Side - Scan History Sidebar */}
            <div className='w-[300px] flex-shrink-0'>
              <PDFScanResultsList
                projectFilter={resultsProjectFilter}
                onViewDetails={handleViewDetails}
                onSelectionClear={() => {
                  setSelectedScanProjectId(null);
                  navigate("/tools/pdf-checker/results");
                }}
                canDelete={pagePerms.canDelete}
              />
            </div>

            {/* Right Side - Scan Result Content */}
            <div className='flex-1 min-w-0 space-y-6'>
              {selectedScanId ? (
                <PDFScanDetailPage
                  scanId={selectedScanId}
                  projectId={selectedScanProjectId}
                  onBack={() => {
                    setSelectedScanProjectId(null);
                    navigate("/tools/pdf-checker/results");
                  }}
                />
              ) : (
                <Card className='p-12 flex flex-col items-center justify-center text-center min-h-full bg-white border-gray-200'>
                  <div className='p-4 rounded-full bg-brand-teal/10 mb-4'>
                    <BarChart3 className='w-12 h-12 text-brand-teal' />
                  </div>
                  <h3 className='text-xl text-brand-blue dark:text-white mb-2'>
                    Select a Scan Result
                  </h3>
                  <p className='text-sm text-muted-foreground max-w-md'>
                    Choose a scan from the list on the left to view detailed
                    accessibility analysis and recommendations.
                  </p>
                </Card>
              )}
            </div>
          </div>
        </div>
      </TabsContent>

      {/* Full Width Analytics Tab */}
      {/* <TabsContent value='analytics' className='mt-0'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
          <PDFAnalyticsTab />
        </div>
      </TabsContent> */}
    </Tabs>
  );
}
