import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { Checkbox } from "./ui/checkbox";
import { Badge } from "./ui/badge";
import { Switch } from "./ui/switch";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "./ui/collapsible";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip";
import {
  Info,
  CheckCircle2,
  ChevronDown,
  Settings,
  Lock,
  Network,
  Search,
  Mail,
  X,
  BookOpen,
  Scale,
  Award,
  AlertCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { ScanPreviewPanel } from "./ScanPreviewPanel";
import { WCAGEducationalBanner } from "./scanner/WCAGEducationalBanner";
import {
  showSuccessToast,
  showErrorToast,
  showLoadingToast,
  dismissToast,
} from "../lib/toast-notifications";
import { useProject } from "../lib/project-context";
import { useUser } from "../lib/user-context";
import { FEATURES } from "../lib/permissions";
import {
  getPagePermissions,
  primaryRoleDisplayToUserRole,
} from "../lib/role-permissions";
import { NoProjectsEmptyState } from "./NoProjectsEmptyState";
import { emailSchema } from "../lib/validation";
import { useQuery } from "@tanstack/react-query";
import { createScan } from "../lib/api/scans";
import { getAutomatedCriteria, type AutomatedCriterion } from "../lib/api/wcag";
import { getBillingOverview } from "../lib/api/billing";
import { useAppSelector, useAppDispatch } from "../store/hooks";
import { setSelectedProjectId as setReduxSelectedProjectId } from "../store/slices/projectsSlice";

// Map WCAG levels to criteria keys (used with API-fetched criteria)
function getCriteriaForLevel(
  criteria: AutomatedCriterion[],
  level: string
): string[] {
  switch (level) {
    case "a":
      return criteria.filter((c) => c.level === "A").map((c) => c.key);
    case "aa":
      return criteria
        .filter((c) => c.level === "A" || c.level === "AA")
        .map((c) => c.key);
    case "aaa":
    case "all":
      return criteria.map((c) => c.key);
    default:
      return [];
  }
}

interface ScannerFormProps {
  showPreview?: boolean;
  onScanComplete?: () => void;
}

export function ScannerForm({
  showPreview = false,
  onScanComplete,
}: ScannerFormProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { selectedProject } = useProject();
  const { hasPermission, canAccessFeature, organizationId, primaryRole } = useUser();
  const roleKey = primaryRoleDisplayToUserRole(primaryRole ?? null) ?? "teamMember";
  const pagePerms = getPagePermissions(location.pathname, roleKey);
  const canRunScan = pagePerms.canCreate;
  const { data: billingOverview } = useQuery({
    queryKey: ["billing-overview", organizationId],
    queryFn: () => getBillingOverview(organizationId ?? undefined),
    staleTime: 5 * 60 * 1000,
    enabled: !!organizationId,
  });
  const isEnterprisePlan =
    billingOverview?.plan?.tier != null &&
    String(billingOverview.plan.tier).toLowerCase().includes("enterprise");
  const canAddProject = canAccessFeature(
    FEATURES.WORKSPACE_SETTINGS.key,
    "view"
  );
  const { projects, isLoading: isLoadingProjects } = useAppSelector(
    (state) => state.projects
  );
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [url, setUrl] = useState("");
  const [wcagLevel, setWcagLevel] = useState("aa");
  const [isUrlValid, setIsUrlValid] = useState(false);
  const [isCustomChecksOpen, setIsCustomChecksOpen] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  // Automated criteria from API (replaces static list)
  const [apiCriteria, setApiCriteria] = useState<AutomatedCriterion[]>([]);
  const [criteriaLoading, setCriteriaLoading] = useState(true);
  const [criteriaError, setCriteriaError] = useState<string | null>(null);
  const [selectedCriteria, setSelectedCriteria] = useState<string[]>([]);

  // Fetch automated criteria on mount
  useEffect(() => {
    let cancelled = false;
    setCriteriaLoading(true);
    setCriteriaError(null);
    getAutomatedCriteria()
      .then((data) => {
        if (!cancelled) {
          setApiCriteria(data);
          setSelectedCriteria((prev) =>
            prev.length === 0 ? getCriteriaForLevel(data, "aa") : prev
          );
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setCriteriaError(
            err?.message || "Failed to load criteria. Please try again."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setCriteriaLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Initialize project selection from context or first available project
  useEffect(() => {
    if (selectedProject?.id) {
      setSelectedProjectId(selectedProject.id);
    } else if (projects && projects.length > 0 && !selectedProjectId) {
      setSelectedProjectId(projects[0].id);
    }
  }, [selectedProject, projects]);

  // Sync project context when project is selected from dropdown
  useEffect(() => {
    if (selectedProjectId && projects) {
      const project = projects.find((p) => p.id === selectedProjectId);
      if (project && selectedProject?.id !== selectedProjectId) {
        // Update project context with the selected project
        // Note: This requires the project context Project type to match API Project type
        // For now, we'll just ensure the ID is available
      }
    }
  }, [selectedProjectId, projects, selectedProject]);
  const [useSitemap, setUseSitemap] = useState(false);
  const [sitemapUrl, setSitemapUrl] = useState("");
  const [maxPagesInput, setMaxPagesInput] = useState("");
  const [isPeoplesoft, setIsPeoplesoft] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [useAiRemediation, setUseAiRemediation] = useState(false);
  const [activeFilter, setActiveFilter] = useState<"all" | "A" | "AA" | "AAA">(
    "all"
  );

  // Email Report Settings
  const [sendEmailReport, setSendEmailReport] = useState(false);
  const [recipientEmails, setRecipientEmails] = useState<string[]>([]);
  const [emailInputValue, setEmailInputValue] = useState("");
  const [reportFormats, setReportFormats] = useState<string[]>(["PDF"]);
  const [emailError, setEmailError] = useState("");
  const [invalidEmails, setInvalidEmails] = useState<string[]>([]);

  // Available report formats
  const availableFormats = [
    { value: "PDF", label: "PDF" },
    { value: "CSV", label: "CSV" },
    { value: "HTML", label: "HTML" },
    { value: "JSON", label: "JSON" },
  ];

  const validateEmail = (email: string): boolean =>
    emailSchema.safeParse(email).success;

  // Add email tag
  const addEmailTag = (email: string) => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) return;

    // Check if email already exists
    if (recipientEmails.includes(trimmedEmail)) {
      setEmailInputValue("");
      return;
    }

    // Validate and add
    if (validateEmail(trimmedEmail)) {
      setRecipientEmails([...recipientEmails, trimmedEmail]);
      setInvalidEmails(invalidEmails.filter((e) => e !== trimmedEmail));
      setEmailError("");
    } else {
      // Add to invalid list for visual feedback
      if (!invalidEmails.includes(trimmedEmail)) {
        setInvalidEmails([...invalidEmails, trimmedEmail]);
      }
      setRecipientEmails([...recipientEmails, trimmedEmail]);
      setEmailError("Some emails are invalid");
    }
    setEmailInputValue("");
  };

  // Remove email tag
  const removeEmailTag = (emailToRemove: string) => {
    setRecipientEmails(recipientEmails.filter((e) => e !== emailToRemove));
    setInvalidEmails(invalidEmails.filter((e) => e !== emailToRemove));

    // Clear error if no more invalid emails
    const remainingInvalid = invalidEmails.filter((e) => e !== emailToRemove);
    if (remainingInvalid.length === 0) {
      setEmailError("");
    }
  };

  // Handle email input key press
  const handleEmailKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addEmailTag(emailInputValue);
    } else if (
      e.key === "Backspace" &&
      !emailInputValue &&
      recipientEmails.length > 0
    ) {
      // Remove last tag when backspace on empty input
      const lastEmail = recipientEmails[recipientEmails.length - 1];
      removeEmailTag(lastEmail);
    }
  };

  // Validate all emails
  const validateAllEmails = (): boolean => {
    if (recipientEmails.length === 0) {
      setEmailError("Please enter at least one email address");
      return false;
    }

    if (invalidEmails.length > 0) {
      setEmailError(`Invalid email(s): ${invalidEmails.join(", ")}`);
      return false;
    }

    setEmailError("");
    return true;
  };

  // Add report format
  const addReportFormat = (format: string) => {
    if (!reportFormats.includes(format)) {
      setReportFormats([...reportFormats, format]);
    }
  };

  // Remove report format
  const removeReportFormat = (format: string) => {
    if (reportFormats.length > 1) {
      setReportFormats(reportFormats.filter((f) => f !== format));
    }
  };

  const validateUrl = (value: string) => {
    if (!value) return false;
    // Must start with https://
    if (!value.toLowerCase().startsWith("https://")) {
      return false;
    }
    try {
      new URL(value);
      return true;
    } catch {
      return false;
    }
  };

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setUrl(value);
    setIsUrlValid(validateUrl(value));
  };

  const handleScan = async () => {
    // Validate project selection
    if (!selectedProjectId) {
      showErrorToast("Please select a project before scanning");
      return;
    }

    // Show loading toast
    const loadingToastId = showLoadingToast("Starting scan...", {
      description: "This may take a few moments",
    });

    setIsScanning(true);
    setScanProgress(0);

    try {
      // Build selected_criteria object from selectedCriteria array
      const selectedCriteriaObj: Record<string, boolean> = {};
      selectedCriteria.forEach((key) => {
        selectedCriteriaObj[key] = true;
      });

      // Validate URL starts with https://
      if (!url.toLowerCase().startsWith("https://")) {
        showErrorToast("URL must start with https://");
        dismissToast(loadingToastId);
        setIsScanning(false);
        setScanProgress(0);
        return;
      }

      // Build scan payload; include sitemap options only when use_sitemap is true
      const payload: Parameters<typeof createScan>[1] = {
        target_url: url,
        selected_criteria:
          selectedCriteria.length > 0 ? selectedCriteriaObj : undefined,
        use_ai_remediation: useAiRemediation,
        use_sitemap: useSitemap,
      };
      if (useSitemap) {
        if (sitemapUrl.trim()) payload.sitemap_url = sitemapUrl.trim();
        if (isEnterprisePlan) {
          const n = parseInt(maxPagesInput.trim(), 10);
          if (!Number.isNaN(n) && n >= 1 && n <= 200) payload.max_pages = n;
        } else {
          payload.max_pages = 10;
        }
      }
      if (isPeoplesoft) payload.is_peoplesoft = true;

      const scan = await createScan(selectedProjectId, payload);

      dismissToast(loadingToastId);
      setIsScanning(false);
      setScanProgress(0);

      // Show success
      let description = `Scan started successfully. ${selectedCriteria.length} criteria selected.`;
      if (sendEmailReport) {
        const emailCount = recipientEmails.length;
        description += ` Reports (${reportFormats.join(
          ", "
        )}) will be sent to ${emailCount} recipient(s) when complete.`;
      }

      showSuccessToast("Scan started successfully!", {
        description,
        duration: 3000,
      });

      // Store selected project ID for the records page
      if (selectedProjectId) {
        localStorage.setItem(
          "ablefield_last_scan_project_id",
          selectedProjectId
        );
      }

      // Navigate to reports page with accessibility tab
      navigate(`/reports?tab=accessibility`);

      // Call onScanComplete callback if provided
      if (onScanComplete) {
        onScanComplete();
      }
    } catch (error: any) {
      dismissToast(loadingToastId);
      setIsScanning(false);
      setScanProgress(0);
      console.error("Error creating scan:", error);
      showErrorToast(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to start scan. Please try again."
      );
    }
  };

  const toggleCriterion = (criterionKey: string) => {
    setSelectedCriteria((prev) =>
      prev.includes(criterionKey)
        ? prev.filter((c) => c !== criterionKey)
        : [...prev, criterionKey]
    );
  };

  const toggleLevelCriteria = (level: "A" | "AA" | "AAA") => {
    const levelCriteria = apiCriteria
      .filter((c) => c.level === level)
      .map((c) => c.key);
    const allSelected = levelCriteria.every((key) =>
      selectedCriteria.includes(key)
    );

    if (allSelected) {
      // Deselect all from this level
      setSelectedCriteria((prev) =>
        prev.filter((key) => !levelCriteria.includes(key))
      );
    } else {
      // Select all from this level
      setSelectedCriteria((prev) => [...new Set([...prev, ...levelCriteria])]);
    }
  };

  const isLevelFullySelected = (level: "A" | "AA" | "AAA") => {
    const levelCriteria = apiCriteria
      .filter((c) => c.level === level)
      .map((c) => c.key);
    return levelCriteria.every((key) => selectedCriteria.includes(key));
  };

  // Filter criteria based on search query and active filter
  const getFilteredCriteria = () => {
    const query = searchQuery.toLowerCase().trim();

    const filterByLevel = (level: "A" | "AA" | "AAA") => {
      return apiCriteria.filter((criterion) => {
        if (criterion.level !== level) return false;
        if (!query) return true;
        return (
          criterion.label.toLowerCase().includes(query) ||
          criterion.key.toLowerCase().includes(query) ||
          criterion.description.toLowerCase().includes(query)
        );
      });
    };

    if (activeFilter === "all") {
      return {
        A: filterByLevel("A"),
        AA: filterByLevel("AA"),
        AAA: filterByLevel("AAA"),
      };
    } else {
      return {
        A: activeFilter === "A" ? filterByLevel("A") : [],
        AA: activeFilter === "AA" ? filterByLevel("AA") : [],
        AAA: activeFilter === "AAA" ? filterByLevel("AAA") : [],
      };
    }
  };

  const filteredCriteria = getFilteredCriteria();
  const totalCriteria = apiCriteria.length;
  const selectedCount = selectedCriteria.length;

  // Show message if no projects available (same section as Manual Check / PDF Check)
  if (!isLoadingProjects && (!projects || projects.length === 0)) {
    return (
      <div className='w-full max-w-2xl'>
        <NoProjectsEmptyState
          canAddProject={canAddProject}
          contextLabel='scan a website'
        />
      </div>
    );
  }

  const FormContent = (
    <>
      {/* Project Selection */}
      <div className='space-y-2 mb-6'>
        <Label htmlFor='project-select' className='text-sm font-medium'>
          Select Project <span className='text-red-500'>*</span>
        </Label>
        <Select
          value={selectedProjectId}
          onValueChange={(value) => {
            setSelectedProjectId(value);
            dispatch(setReduxSelectedProjectId(value));
          }}
          disabled={isScanning || isLoadingProjects}
        >
          <SelectTrigger
            id='project-select'
            className='h-12 border-2 focus:border-brand-teal'
          >
            <SelectValue
              placeholder={
                isLoadingProjects
                  ? "Loading projects..."
                  : "Choose a project for this scan"
              }
            />
          </SelectTrigger>
          <SelectContent>
            {projects && projects.length > 0 ? (
              projects.map((project) => (
                <SelectItem key={project.id} value={project.id}>
                  {project.name}
                </SelectItem>
              ))
            ) : (
              <SelectItem value='no-projects' disabled>
                No projects available
              </SelectItem>
            )}
          </SelectContent>
        </Select>
        {!selectedProjectId && (
          <p className='text-xs text-muted-foreground'>
            Select which project this scan belongs to
          </p>
        )}
      </div>

      {/* URL Input */}
      <div className='space-y-3 mb-4'>
        <Label htmlFor='url-input' className='sr-only'>
          Website URL
        </Label>
        <div className='relative flex items-center'>
          <Input
            id='url-input'
            type='url'
            placeholder='Enter URL (e.g., https://example.com)'
            value={url}
            onChange={handleUrlChange}
            className={`h-14 pr-12 border-2 focus:border-brand-teal ${
              url && !isUrlValid ? "border-red-500 focus:border-red-500" : ""
            }`}
            disabled={isScanning}
          />
          {isUrlValid && (
            <CheckCircle2 className='absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-green-500 pointer-events-none' />
          )}
        </div>
        {url && !isUrlValid && (
          <p className='text-sm text-red-500 mt-1'>
            URL must start with https://
          </p>
        )}
      </div>

      {/* Use Sitemap Checkbox - Prominent */}
      <div className='mb-6 border rounded-lg p-4 bg-muted/20'>
        <div className='flex items-center space-x-2'>
          <Checkbox
            id='use-sitemap'
            checked={useSitemap && !isPeoplesoft}
            onCheckedChange={(checked: boolean) => setUseSitemap(checked)}
            disabled={isScanning || isPeoplesoft}
          />
          <Label
            htmlFor='use-sitemap'
            className='cursor-pointer flex items-center gap-2'
          >
            <Network className='w-4 h-4 text-brand-teal' />
            <span>Use sitemap to scan all pages</span>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Info className='w-4 h-4 text-muted-foreground' />
                </TooltipTrigger>
                <TooltipContent className='max-w-xs'>
                  <p>
                    Automatically discovers and scans all pages from your
                    sitemap.xml for comprehensive site-wide analysis
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </Label>
        </div>
        {useSitemap && (
          <div className='mt-4 space-y-4 pl-6 border-l-2 border-brand-teal/30'>
            <div>
              <Label
                htmlFor='sitemap-url'
                className='text-sm text-muted-foreground'
              >
                Sitemap URL (optional)
              </Label>
              <Input
                id='sitemap-url'
                type='url'
                placeholder='e.g. https://example.com/sitemap.xml'
                value={sitemapUrl}
                onChange={(e) => setSitemapUrl(e.target.value)}
                disabled={isScanning}
                className='mt-1.5'
              />
              <p className='text-xs text-muted-foreground mt-1'>
                Leave empty to use the default sitemap from your target URL.
              </p>
            </div>
            {isEnterprisePlan ? (
              <div>
                <Label
                  htmlFor='max-pages'
                  className='text-sm text-muted-foreground'
                >
                  Max pages to scan from sitemap (optional, max 200)
                </Label>
                <Input
                  id='max-pages'
                  type='number'
                  min={1}
                  max={200}
                  placeholder='e.g. 50'
                  value={maxPagesInput}
                  onChange={(e) => setMaxPagesInput(e.target.value)}
                  disabled={isScanning}
                  className='mt-1.5 w-32'
                />
                <p className='text-xs text-muted-foreground mt-1'>
                  Choose how many pages to scan from the sitemap (1–200). Leave
                  empty for default.
                </p>
              </div>
            ) : (
              <p className='text-sm text-muted-foreground'>
                Up to <strong>10 pages</strong> will be scanned.
              </p>
            )}
          </div>
        )}
      </div>

      {/* PeopleSoft checkbox - only send true when checked */}
      <div className='mb-6 border rounded-lg p-4 bg-muted/20'>
        <div className='flex items-center space-x-2'>
          <Checkbox
            id='is-peoplesoft'
            checked={isPeoplesoft}
            onCheckedChange={(checked: boolean) => {
              setIsPeoplesoft(checked === true);
              if (checked === true) setUseSitemap(false);
            }}
            disabled={isScanning}
          />
          <Label
            htmlFor='is-peoplesoft'
            className='cursor-pointer flex items-center gap-2'
          >
            <Scale className='w-4 h-4 text-brand-teal' />
            <span>PeopleSoft target</span>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Info className='w-4 h-4 text-muted-foreground' />
                </TooltipTrigger>
                <TooltipContent className='max-w-xs'>
                  <p>
                    Enable when scanning a PeopleSoft application for
                    appropriate handling.
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </Label>
        </div>
      </div>

      {/* WCAG Level Selection with Tooltips */}
      <div className='mb-6'>
        <div className='flex items-center gap-2 mb-3'>
          <Label>WCAG Compliance Level</Label>
          {criteriaLoading && (
            <span className='text-xs text-muted-foreground'>
              Loading criteria…
            </span>
          )}
        </div>
        {criteriaError && (
          <div className='mb-3 rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive'>
            <p>{criteriaError}</p>
            <Button
              type='button'
              variant='outline'
              size='sm'
              className='mt-2'
              onClick={() => {
                setCriteriaError(null);
                setCriteriaLoading(true);
                getAutomatedCriteria()
                  .then((data) => {
                    setApiCriteria(data);
                    setSelectedCriteria((prev) =>
                      prev.length === 0 ? getCriteriaForLevel(data, "aa") : prev
                    );
                  })
                  .catch((err) => {
                    setCriteriaError(
                      err?.message ||
                        "Failed to load criteria. Please try again."
                    );
                  })
                  .finally(() => setCriteriaLoading(false));
              }}
            >
              Retry
            </Button>
          </div>
        )}
        <RadioGroup
          value={wcagLevel}
          onValueChange={(value: string) => {
            setWcagLevel(value);
            // When Custom is selected, keep current selection
            // When a level is selected, update criteria to match that level
            if (value !== "custom") {
              setSelectedCriteria(getCriteriaForLevel(apiCriteria, value));
            }
          }}
          className='flex flex-wrap gap-4'
          disabled={criteriaLoading || !!criteriaError}
        >
          {/* Level A Only */}
          <div className='flex items-center space-x-2'>
            <RadioGroupItem
              value='a'
              id='level-a'
              disabled={isScanning || criteriaLoading}
            />
            <Label
              htmlFor='level-a'
              className='cursor-pointer flex items-center gap-1.5'
            >
              A only
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className='h-3.5 w-3.5 text-muted-foreground cursor-help' />
                  </TooltipTrigger>
                  <TooltipContent className='max-w-xs'>
                    <p className='font-medium mb-1'>
                      Level A - Basic Accessibility
                    </p>
                    <p className='text-xs mb-2'>
                      Checks minimum requirements only. Ensures your site is not
                      completely inaccessible.
                    </p>
                    <p className='text-xs'>
                      <strong>Examples:</strong> Alt text, keyboard navigation,
                      page titles
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </Label>
          </div>

          {/* Level AA Only */}
          <div className='flex items-center space-x-2'>
            <RadioGroupItem
              value='aa'
              id='level-aa'
              disabled={isScanning || criteriaLoading}
            />
            <Label
              htmlFor='level-aa'
              className='cursor-pointer flex items-center gap-1.5'
            >
              AA only
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className='h-3.5 w-3.5 text-muted-foreground cursor-help' />
                  </TooltipTrigger>
                  <TooltipContent className='max-w-xs'>
                    <p className='font-medium mb-1'>
                      Level AA - Recommended Standard
                    </p>
                    <p className='text-xs mb-2'>
                      Industry standard for most websites. Required by law in
                      many countries (Section 508, ADA).
                    </p>
                    <p className='text-xs'>
                      <strong>Examples:</strong> Color contrast (4.5:1), visible
                      focus, 24px minimum touch targets
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </Label>
          </div>

          {/* Level AAA Only */}
          <div className='flex items-center space-x-2'>
            <RadioGroupItem
              value='aaa'
              id='level-aaa'
              disabled={isScanning || criteriaLoading}
            />
            <Label
              htmlFor='level-aaa'
              className='cursor-pointer flex items-center gap-1.5'
            >
              AAA only
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className='h-3.5 w-3.5 text-muted-foreground cursor-help' />
                  </TooltipTrigger>
                  <TooltipContent className='max-w-xs'>
                    <p className='font-medium mb-1'>
                      Level AAA - Highest Standard
                    </p>
                    <p className='text-xs mb-2'>
                      Premium accessibility. Recommended for critical content
                      but difficult to achieve site-wide.
                    </p>
                    <p className='text-xs'>
                      <strong>Examples:</strong> Enhanced focus visibility, 7:1
                      contrast, sign language interpretation
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </Label>
          </div>

          {/* All Levels */}
          <div className='flex items-center space-x-2'>
            <RadioGroupItem
              value='all'
              id='level-all'
              disabled={isScanning || criteriaLoading}
            />
            <Label
              htmlFor='level-all'
              className='cursor-pointer flex items-center gap-1.5'
            >
              All
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className='h-3.5 w-3.5 text-muted-foreground cursor-help' />
                  </TooltipTrigger>
                  <TooltipContent className='max-w-xs'>
                    <p className='font-medium mb-1'>
                      All Levels - Comprehensive Check
                    </p>
                    <p className='text-xs'>
                      Scans for A, AA, and AAA criteria. Provides the most
                      thorough accessibility assessment across all conformance
                      levels.
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </Label>
          </div>

          {/* Custom */}
          <div className='flex items-center space-x-2'>
            <RadioGroupItem
              value='custom'
              id='level-custom'
              disabled={isScanning || criteriaLoading}
            />
            <Label
              htmlFor='level-custom'
              className='cursor-pointer flex items-center gap-1.5'
            >
              Custom
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className='h-3.5 w-3.5 text-muted-foreground cursor-help' />
                  </TooltipTrigger>
                  <TooltipContent className='max-w-xs'>
                    <p className='font-medium mb-1'>Custom Selection</p>
                    <p className='text-xs'>
                      Choose specific WCAG criteria to scan. Perfect for
                      targeted testing or fixing specific issues.
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </Label>
          </div>
        </RadioGroup>
      </div>

      {/* Custom WCAG Checks - Only shown when Custom is selected */}
      {wcagLevel === "custom" && (
        <div className='mb-6 space-y-4 border rounded-lg p-4 bg-muted/30'>
          {/* Header with Check Count */}
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-2'>
              <Settings className='w-4 h-4 text-brand-blue' />
              <h3 className='text-sm text-brand-blue'>Custom WCAG Checks</h3>
            </div>
            {!criteriaLoading && !criteriaError && (
              <Badge variant='secondary' className='text-xs'>
                {selectedCount} of {totalCriteria} selected
              </Badge>
            )}
          </div>
          {criteriaLoading && (
            <div className='py-8 text-center text-muted-foreground text-sm'>
              Loading criteria…
            </div>
          )}
          {!criteriaLoading && criteriaError && (
            <p className='text-sm text-destructive'>{criteriaError}</p>
          )}
          {!criteriaLoading && !criteriaError && apiCriteria.length === 0 && (
            <div className='py-8 text-center text-muted-foreground text-sm'>
              No criteria available.
            </div>
          )}

          {!criteriaLoading && !criteriaError && apiCriteria.length > 0 && (
            <>
              {/* Search Bar */}
              <div className='relative'>
                <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground' />
                <Input
                  type='search'
                  placeholder='Search checks by name or criterion...'
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className='pl-10 h-10 bg-white'
                />
              </div>

              {/* Filter Tabs - same count slot width in both states to avoid layout shift */}
              <div className='flex gap-2 overflow-x-auto pb-2'>
                <Button
                  variant={activeFilter === "all" ? "default" : "outline"}
                  size='sm'
                  onClick={() => setActiveFilter("all")}
                  className={`flex-shrink-0 h-8 text-xs ${
                    activeFilter === "all"
                      ? "bg-brand-blue hover:bg-brand-blue/90 border-0"
                      : "hover:bg-brand-blue/10 border-0 bg-background ring-1 ring-gray-300 ring-inset dark:ring-gray-600"
                  }`}
                >
                  All Levels
                  <span
                    className={`ml-2 inline-flex h-5 min-w-[1.5rem] items-center justify-center rounded-full px-1.5 text-xs font-semibold tabular-nums ${
                      activeFilter === "all"
                        ? "bg-brand-teal text-white"
                        : "bg-white/20 text-foreground"
                    }`}
                  >
                    {apiCriteria.length}
                  </span>
                </Button>
                <Button
                  variant={activeFilter === "A" ? "default" : "outline"}
                  size='sm'
                  onClick={() => setActiveFilter("A")}
                  className={`flex-shrink-0 h-8 text-xs ${
                    activeFilter === "A"
                      ? "bg-brand-blue hover:bg-brand-blue/90 border-0"
                      : "hover:bg-brand-blue/10 border-0 bg-background ring-1 ring-gray-300 ring-inset dark:ring-gray-600"
                  }`}
                >
                  Level A
                  <span
                    className={`ml-2 inline-flex h-5 min-w-[1.5rem] items-center justify-center rounded-full px-1.5 text-xs font-semibold tabular-nums ${
                      activeFilter === "A"
                        ? "bg-brand-teal text-white"
                        : "bg-white/20 text-foreground"
                    }`}
                  >
                    {apiCriteria.filter((c) => c.level === "A").length}
                  </span>
                </Button>
                <Button
                  variant={activeFilter === "AA" ? "default" : "outline"}
                  size='sm'
                  onClick={() => setActiveFilter("AA")}
                  className={`flex-shrink-0 h-8 text-xs ${
                    activeFilter === "AA"
                      ? "bg-brand-blue hover:bg-brand-blue/90 border-0"
                      : "hover:bg-brand-blue/10 border-0 bg-background ring-1 ring-gray-300 ring-inset dark:ring-gray-600"
                  }`}
                >
                  Level AA
                  <span
                    className={`ml-2 inline-flex h-5 min-w-[1.5rem] items-center justify-center rounded-full px-1.5 text-xs font-semibold tabular-nums ${
                      activeFilter === "AA"
                        ? "bg-brand-teal text-white"
                        : "bg-white/20 text-foreground"
                    }`}
                  >
                    {apiCriteria.filter((c) => c.level === "AA").length}
                  </span>
                </Button>
                <Button
                  variant={activeFilter === "AAA" ? "default" : "outline"}
                  size='sm'
                  onClick={() => setActiveFilter("AAA")}
                  className={`flex-shrink-0 h-8 text-xs ${
                    activeFilter === "AAA"
                      ? "bg-brand-blue hover:bg-brand-blue/90 border-0"
                      : "hover:bg-brand-blue/10 border-0 bg-background ring-1 ring-gray-300 ring-inset dark:ring-gray-600"
                  }`}
                >
                  Level AAA
                  <span
                    className={`ml-2 inline-flex h-5 min-w-[1.5rem] items-center justify-center rounded-full px-1.5 text-xs font-semibold tabular-nums ${
                      activeFilter === "AAA"
                        ? "bg-brand-teal text-white"
                        : "bg-white/20 text-foreground"
                    }`}
                  >
                    {apiCriteria.filter((c) => c.level === "AAA").length}
                  </span>
                </Button>
              </div>

              {/* Checks List - Scrollable */}
              <div className='max-h-96 overflow-y-auto border rounded-md bg-white p-3 space-y-3'>
                {/* Level A Criteria */}
                {filteredCriteria.A.length > 0 && (
                  <div className='space-y-2'>
                    <div className='flex items-center justify-between sticky top-0 bg-white pb-2 border-b'>
                      <div className='flex items-center gap-2'>
                        <h4 className='text-sm text-brand-blue'>Level A</h4>
                        <Badge variant='secondary' className='text-xs'>
                          {filteredCriteria.A.length}
                        </Badge>
                      </div>
                      <Button
                        variant='ghost'
                        size='sm'
                        onClick={() => toggleLevelCriteria("A")}
                        className='h-7 text-xs'
                      >
                        {isLevelFullySelected("A")
                          ? "Deselect All"
                          : "Select All"}
                      </Button>
                    </div>
                    <div className='space-y-1'>
                      {filteredCriteria.A.map((criterion) => (
                        <div
                          key={criterion.key}
                          className='flex items-start space-x-2 p-2 rounded-md hover:bg-muted/50 transition-colors'
                        >
                          <Checkbox
                            id={criterion.key}
                            checked={selectedCriteria.includes(criterion.key)}
                            onCheckedChange={() =>
                              toggleCriterion(criterion.key)
                            }
                            className='flex-shrink-0 mt-0.5'
                          />
                          <Label
                            htmlFor={criterion.key}
                            className='cursor-pointer text-sm flex-1 leading-snug'
                          >
                            <span className='text-foreground font-medium'>
                              {criterion.label}
                            </span>
                            <span className='text-muted-foreground text-xs block mt-0.5'>
                              {criterion.description}
                            </span>
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Level AA Criteria */}
                {filteredCriteria.AA.length > 0 && (
                  <div className='space-y-2'>
                    <div className='flex items-center justify-between sticky top-0 bg-white pb-2 border-b'>
                      <div className='flex items-center gap-2'>
                        <h4 className='text-sm text-brand-blue'>Level AA</h4>
                        <Badge variant='secondary' className='text-xs'>
                          {filteredCriteria.AA.length}
                        </Badge>
                      </div>
                      <Button
                        variant='ghost'
                        size='sm'
                        onClick={() => toggleLevelCriteria("AA")}
                        className='h-7 text-xs'
                      >
                        {isLevelFullySelected("AA")
                          ? "Deselect All"
                          : "Select All"}
                      </Button>
                    </div>
                    <div className='space-y-1'>
                      {filteredCriteria.AA.map((criterion) => (
                        <div
                          key={criterion.key}
                          className='flex items-start space-x-2 p-2 rounded-md hover:bg-muted/50 transition-colors'
                        >
                          <Checkbox
                            id={criterion.key}
                            checked={selectedCriteria.includes(criterion.key)}
                            onCheckedChange={() =>
                              toggleCriterion(criterion.key)
                            }
                            className='flex-shrink-0 mt-0.5'
                          />
                          <Label
                            htmlFor={criterion.key}
                            className='cursor-pointer text-sm flex-1 leading-snug'
                          >
                            <span className='text-foreground font-medium'>
                              {criterion.label}
                            </span>
                            <span className='text-muted-foreground text-xs block mt-0.5'>
                              {criterion.description}
                            </span>
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Level AAA Criteria */}
                {filteredCriteria.AAA.length > 0 && (
                  <div className='space-y-2'>
                    <div className='flex items-center justify-between sticky top-0 bg-white pb-2 border-b'>
                      <div className='flex items-center gap-2'>
                        <h4 className='text-sm text-brand-blue'>Level AAA</h4>
                        <Badge variant='secondary' className='text-xs'>
                          {filteredCriteria.AAA.length}
                        </Badge>
                      </div>
                      <Button
                        variant='ghost'
                        size='sm'
                        onClick={() => toggleLevelCriteria("AAA")}
                        className='h-7 text-xs'
                      >
                        {isLevelFullySelected("AAA")
                          ? "Deselect All"
                          : "Select All"}
                      </Button>
                    </div>
                    <div className='space-y-1'>
                      {filteredCriteria.AAA.map((criterion) => (
                        <div
                          key={criterion.key}
                          className='flex items-start space-x-2 p-2 rounded-md hover:bg-muted/50 transition-colors'
                        >
                          <Checkbox
                            id={criterion.key}
                            checked={selectedCriteria.includes(criterion.key)}
                            onCheckedChange={() =>
                              toggleCriterion(criterion.key)
                            }
                            className='flex-shrink-0 mt-0.5'
                          />
                          <Label
                            htmlFor={criterion.key}
                            className='cursor-pointer text-sm flex-1 leading-snug'
                          >
                            <span className='text-foreground font-medium'>
                              {criterion.label}
                            </span>
                            <span className='text-muted-foreground text-xs block mt-0.5'>
                              {criterion.description}
                            </span>
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* No Results Message */}
                {filteredCriteria.A.length === 0 &&
                  filteredCriteria.AA.length === 0 &&
                  filteredCriteria.AAA.length === 0 && (
                    <div className='text-center py-8 text-muted-foreground'>
                      <Search className='w-12 h-12 mx-auto mb-3 opacity-20' />
                      <p className='text-sm'>
                        No checks found matching "{searchQuery}"
                      </p>
                      <Button
                        variant='link'
                        size='sm'
                        onClick={() => setSearchQuery("")}
                        className='mt-2 text-brand-teal'
                      >
                        Clear search
                      </Button>
                    </div>
                  )}
              </div>
            </>
          )}
        </div>
      )}

      {/* Advanced Settings - Hidden */}
      {false && (
        <div className='mb-8 border rounded-lg p-4 bg-muted/20'>
          <h3 className='text-sm mb-4 text-muted-foreground'>
            Advanced Scan Settings
          </h3>
          <div className='space-y-3'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-2'>
                <Label htmlFor='email-report' className='text-sm'>
                  Send email report after scan
                </Label>
              </div>
              <Switch
                id='email-report'
                checked={sendEmailReport}
                onCheckedChange={(checked: boolean) => {
                  setSendEmailReport(checked);
                  if (!checked) {
                    setRecipientEmails([]);
                    setEmailInputValue("");
                    setInvalidEmails([]);
                    setEmailError("");
                    setReportFormats(["PDF"]);
                  }
                }}
                disabled={isScanning}
              />
            </div>

            {/* Expandable Email Settings */}
            <AnimatePresence>
              {sendEmailReport && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{
                    duration: 0.3,
                    ease: "easeInOut",
                  }}
                  className='overflow-hidden'
                >
                  <div className='mt-2 p-4 border rounded-lg bg-gray-50 dark:bg-[oklch(0.205_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)] space-y-4'>
                    <div className='flex items-center gap-2 mb-1'>
                      <Mail className='h-4 w-4 text-brand-teal' />
                      <span className='text-sm text-brand-blue dark:text-white'>
                        Email Report Settings
                      </span>
                    </div>

                    {/* Email Tag Input */}
                    <div className='space-y-2'>
                      <div className='flex items-center gap-2'>
                        <Label htmlFor='recipient-emails' className='text-sm'>
                          Recipient email(s)
                        </Label>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info className='h-4 w-4 text-gray-400 cursor-help' />
                            </TooltipTrigger>
                            <TooltipContent className='max-w-xs'>
                              <p>
                                Type an email and press Enter or comma to add.
                                Click X to remove. Reports will be sent to all
                                recipients after the scan completes.
                              </p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>

                      {/* Input Field with Border */}
                      <div className='space-y-2'>
                        <input
                          id='recipient-emails'
                          type='text'
                          placeholder='Type email and press Enter or comma...'
                          value={emailInputValue}
                          onChange={(e) => setEmailInputValue(e.target.value)}
                          onKeyDown={handleEmailKeyDown}
                          onBlur={() => {
                            if (emailInputValue.trim()) {
                              addEmailTag(emailInputValue);
                            }
                          }}
                          className='w-full h-12 px-4 rounded-md border border-brand-teal dark:border-brand-teal bg-white dark:bg-[oklch(0.205_0_0)] text-sm outline-none focus:ring-2 focus:ring-brand-teal/50 focus:border-brand-teal'
                          disabled={isScanning}
                        />

                        {/* Email Tags Below Input */}
                        {recipientEmails.length > 0 && (
                          <div className='flex flex-wrap gap-2'>
                            {recipientEmails.map((email) => (
                              <Badge
                                key={email}
                                className={`flex items-center gap-1 px-3 py-1.5 rounded-full ${
                                  invalidEmails.includes(email)
                                    ? "bg-red-500 text-white"
                                    : "bg-gray-600 dark:bg-gray-700 text-white"
                                }`}
                              >
                                {email}
                                <button
                                  onClick={() => removeEmailTag(email)}
                                  className='ml-1 hover:text-gray-200'
                                  aria-label={`Remove ${email}`}
                                  type='button'
                                  disabled={isScanning}
                                >
                                  <X className='h-3 w-3' />
                                </button>
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>

                      {emailError && (
                        <p className='text-sm text-red-600 dark:text-red-400'>
                          {emailError}
                        </p>
                      )}
                    </div>

                    {/* Report Format Selection with Checkboxes */}
                    <div className='space-y-3'>
                      <Label className='text-sm'>Attach report as:</Label>
                      <div className='flex items-center gap-4 flex-wrap'>
                        {availableFormats.map((format) => (
                          <div
                            key={format.value}
                            className='flex items-center gap-2'
                          >
                            <Checkbox
                              id={`format-${format.value}`}
                              checked={reportFormats.includes(format.value)}
                              onCheckedChange={(checked: boolean) => {
                                if (checked) {
                                  setReportFormats([
                                    ...reportFormats,
                                    format.value,
                                  ]);
                                } else {
                                  // Keep at least one format selected
                                  if (reportFormats.length > 1) {
                                    setReportFormats(
                                      reportFormats.filter(
                                        (f) => f !== format.value
                                      )
                                    );
                                  }
                                }
                              }}
                              disabled={isScanning}
                            />
                            <Label
                              htmlFor={`format-${format.value}`}
                              className='text-sm cursor-pointer'
                            >
                              {format.label}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-2'>
                <Label htmlFor='ai-remediation' className='text-sm'>
                  Enable AI Remediation Learning
                </Label>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div
                        onClick={() => navigate("/billing")}
                        className='inline-flex items-center justify-center h-5 w-5 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 cursor-pointer hover:border-action hover:bg-action/5 transition-colors'
                      >
                        <Lock className='h-3 w-3 text-gray-500 dark:text-gray-400' />
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Upgrade to unlock this feature</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <Switch
                id='ai-remediation'
                checked={useAiRemediation}
                onCheckedChange={setUseAiRemediation}
                disabled={isScanning}
              />
            </div>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-2'>
                <Label htmlFor='jira-integration' className='text-sm'>
                  Create Jira tickets automatically
                </Label>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div
                        onClick={() => navigate("/billing")}
                        className='inline-flex items-center justify-center h-5 w-5 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 cursor-pointer hover:border-action hover:bg-action/5 transition-colors'
                      >
                        <Lock className='h-3 w-3 text-gray-500 dark:text-gray-400' />
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Upgrade to unlock this feature</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <Switch id='jira-integration' disabled />
            </div>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-2'>
                <Label htmlFor='agentic-ai' className='text-sm'>
                  Trigger agentic AI automation
                </Label>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div
                        onClick={() => navigate("/billing")}
                        className='inline-flex items-center justify-center h-5 w-5 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 cursor-pointer hover:border-action hover:bg-action/5 transition-colors'
                      >
                        <Lock className='h-3 w-3 text-gray-500 dark:text-gray-400' />
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Upgrade to unlock this feature</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <Switch id='agentic-ai' disabled />
            </div>
          </div>
        </div>
      )}

      {/* Primary CTA Button - disabled when view-only (e.g. Auditor) */}
      <div className='space-y-3'>
        <Button
          onClick={handleScan}
          disabled={
            !canRunScan ||
            isScanning ||
            criteriaLoading ||
            !!criteriaError ||
            apiCriteria.length === 0
          }
          className='w-full h-14 bg-action hover:bg-action/90 text-action-foreground shadow-lg hover:shadow-xl transition-all disabled:opacity-60'
          size='lg'
          title={!canRunScan ? "View only – you cannot run scans" : undefined}
        >
          {isScanning
            ? "Scanning..."
            : criteriaLoading
              ? "Loading criteria…"
              : "Scan Website"}
        </Button>

        {isScanning && <Progress value={scanProgress} className='h-2' />}

        {/* Trust Signal */}
        <div className='text-center text-sm text-muted-foreground flex items-center justify-center gap-2'>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className='inline-flex items-center justify-center h-5 w-5 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800'>
                  <Lock className='h-3 w-3 text-gray-500 dark:text-gray-400' />
                </div>
              </TooltipTrigger>
            </Tooltip>
          </TooltipProvider>
          Your URL is secure and will not be stored
        </div>
      </div>

      {/* WCAG Educational Banner */}
      <WCAGEducationalBanner />
    </>
  );

  if (showPreview) {
    return (
      <div className='grid lg:grid-cols-[1fr_400px] gap-8 items-start'>
        {/* Form Column */}
        <div className='w-full'>{FormContent}</div>

        {/* Preview Panel Column */}
        <div className='lg:sticky lg:top-8'>
          <ScanPreviewPanel
            url={url}
            isUrlValid={isUrlValid}
            wcagLevel={wcagLevel}
            selectedChecksCount={selectedCriteria.length}
            useSitemap={useSitemap}
            sitemapPagesLabel={
              useSitemap ? (isEnterprisePlan ? "~200 pages" : "~10 pages") : undefined
            }
          />
        </div>
      </div>
    );
  }

  return <div className='w-full max-w-2xl'>{FormContent}</div>;
}
