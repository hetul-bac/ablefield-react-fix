import { useState, useEffect, useRef } from "react";
import {
  createManualScan,
  getManualScanCriteria,
  importJawsReport,
  WCAGCriteriaResponse,
} from "../lib/api/scans";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Slider } from "./ui/slider";
import { Checkbox } from "./ui/checkbox";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip";
import { Calendar } from "./ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { ToggleGroup, ToggleGroupItem } from "./ui/toggle-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  CheckCircle2,
  Calendar as CalendarIcon,
  Info,
  X,
  ExternalLink,
  Upload,
} from "lucide-react";
import { format } from "date-fns";
import { ManualTestRecord } from "./SavedRecordsTable";
import {
  showSuccessToast,
  showErrorToast,
  showInfoToast,
} from "../lib/toast-notifications";

// WCAG Criteria grouped by level
const wcagCriteria = {
  A: [
    { id: "1.1.1", name: "Non-text Content", manualOnly: false },
    {
      id: "1.2.1",
      name: "Audio-only and Video-only (Prerecorded)",
      manualOnly: false,
    },
    { id: "1.2.2", name: "Captions (Prerecorded)", manualOnly: false },
    {
      id: "1.2.3",
      name: "Audio Description or Media Alternative (Prerecorded)",
      manualOnly: false,
    },
    { id: "1.3.1", name: "Info and Relationships", manualOnly: false },
    { id: "1.3.2", name: "Meaningful Sequence", manualOnly: true },
    { id: "1.3.3", name: "Sensory Characteristics", manualOnly: false },
    { id: "1.4.1", name: "Use of Color", manualOnly: false },
    { id: "1.4.2", name: "Audio Control", manualOnly: false },
    { id: "2.1.1", name: "Keyboard", manualOnly: true },
    { id: "2.1.2", name: "No Keyboard Trap", manualOnly: true },
    { id: "2.1.4", name: "Character Key Shortcuts", manualOnly: true },
    { id: "2.2.1", name: "Timing Adjustable", manualOnly: false },
    { id: "2.2.2", name: "Pause, Stop, Hide", manualOnly: false },
    {
      id: "2.3.1",
      name: "Three Flashes or Below Threshold",
      manualOnly: false,
    },
    { id: "2.4.1", name: "Bypass Blocks", manualOnly: false },
    { id: "2.4.2", name: "Page Titled", manualOnly: false },
    { id: "2.4.3", name: "Focus Order", manualOnly: true },
    { id: "2.4.4", name: "Link Purpose (In Context)", manualOnly: false },
    { id: "2.5.1", name: "Pointer Gestures", manualOnly: false },
    { id: "2.5.2", name: "Pointer Cancellation", manualOnly: false },
    { id: "2.5.3", name: "Label in Name", manualOnly: false },
    { id: "2.5.4", name: "Motion Actuation", manualOnly: false },
    { id: "3.1.1", name: "Language of Page", manualOnly: false },
    { id: "3.2.1", name: "On Focus", manualOnly: true },
    { id: "3.2.2", name: "On Input", manualOnly: true },
    { id: "3.2.6", name: "Consistent Help", manualOnly: false },
    { id: "3.3.1", name: "Error Identification", manualOnly: false },
    { id: "3.3.2", name: "Labels or Instructions", manualOnly: true },
    { id: "3.3.7", name: "Redundant Entry", manualOnly: false },
    { id: "4.1.1", name: "Parsing", manualOnly: false },
    { id: "4.1.2", name: "Name, Role, Value", manualOnly: false },
  ],
  AA: [
    { id: "1.2.4", name: "Captions (Live)", manualOnly: false },
    { id: "1.2.5", name: "Audio Description (Prerecorded)", manualOnly: false },
    { id: "1.3.4", name: "Orientation", manualOnly: false },
    { id: "1.3.5", name: "Identify Input Purpose", manualOnly: false },
    { id: "1.4.3", name: "Contrast (Minimum)", manualOnly: false },
    { id: "1.4.4", name: "Resize Text", manualOnly: false },
    { id: "1.4.5", name: "Images of Text", manualOnly: false },
    { id: "1.4.10", name: "Reflow", manualOnly: false },
    { id: "1.4.11", name: "Non-text Contrast", manualOnly: false },
    { id: "1.4.12", name: "Text Spacing", manualOnly: false },
    { id: "1.4.13", name: "Content on Hover or Focus", manualOnly: false },
    { id: "2.4.5", name: "Multiple Ways", manualOnly: false },
    { id: "2.4.6", name: "Headings and Labels", manualOnly: true },
    { id: "2.4.7", name: "Focus Visible", manualOnly: true },
    { id: "2.4.11", name: "Focus Not Obscured (Minimum)", manualOnly: false },
    { id: "2.5.7", name: "Dragging Movements", manualOnly: false },
    { id: "2.5.8", name: "Target Size (Minimum)", manualOnly: false },
    { id: "3.1.2", name: "Language of Parts", manualOnly: false },
    { id: "3.2.3", name: "Consistent Navigation", manualOnly: true },
    { id: "3.2.4", name: "Consistent Identification", manualOnly: true },
    { id: "3.3.3", name: "Error Suggestion", manualOnly: true },
    {
      id: "3.3.4",
      name: "Error Prevention (Legal, Financial, Data)",
      manualOnly: false,
    },
    {
      id: "3.3.8",
      name: "Accessible Authentication (Minimum)",
      manualOnly: false,
    },
    { id: "4.1.3", name: "Status Messages", manualOnly: false },
  ],
  AAA: [
    { id: "1.2.6", name: "Sign Language (Prerecorded)", manualOnly: false },
    {
      id: "1.2.7",
      name: "Extended Audio Description (Prerecorded)",
      manualOnly: false,
    },
    { id: "1.2.8", name: "Media Alternative (Prerecorded)", manualOnly: false },
    { id: "1.2.9", name: "Audio-only (Live)", manualOnly: false },
    { id: "1.4.6", name: "Contrast (Enhanced)", manualOnly: false },
    { id: "1.4.7", name: "Low or No Background Audio", manualOnly: false },
    { id: "1.4.8", name: "Visual Presentation", manualOnly: false },
    { id: "1.4.9", name: "Images of Text (No Exception)", manualOnly: false },
    { id: "2.1.3", name: "Keyboard (No Exception)", manualOnly: true },
    { id: "2.2.3", name: "No Timing", manualOnly: false },
    { id: "2.2.4", name: "Interruptions", manualOnly: false },
    { id: "2.2.5", name: "Re-authenticating", manualOnly: false },
    { id: "2.2.6", name: "Timeouts", manualOnly: false },
    { id: "2.3.2", name: "Three Flashes", manualOnly: false },
    { id: "2.3.3", name: "Animation from Interactions", manualOnly: false },
    { id: "2.4.8", name: "Location", manualOnly: false },
    { id: "2.4.9", name: "Link Purpose (Link Only)", manualOnly: false },
    { id: "2.4.10", name: "Section Headings", manualOnly: false },
    { id: "2.4.12", name: "Focus Not Obscured (Enhanced)", manualOnly: false },
    { id: "2.4.13", name: "Focus Appearance", manualOnly: true },
    { id: "2.5.5", name: "Target Size (Enhanced)", manualOnly: false },
    { id: "2.5.6", name: "Concurrent Input Mechanisms", manualOnly: false },
    { id: "3.1.3", name: "Unusual Words", manualOnly: false },
    { id: "3.1.4", name: "Abbreviations", manualOnly: false },
    { id: "3.1.5", name: "Reading Level", manualOnly: false },
    { id: "3.1.6", name: "Pronunciation", manualOnly: false },
    { id: "3.2.5", name: "Change on Request", manualOnly: false },
    { id: "3.3.5", name: "Help", manualOnly: false },
    { id: "3.3.6", name: "Error Prevention (All)", manualOnly: false },
    {
      id: "3.3.9",
      name: "Accessible Authentication (Enhanced)",
      manualOnly: false,
    },
  ],
};

const browsers = [
  { id: "chrome", name: "Chrome" },
  { id: "firefox", name: "Firefox" },
  { id: "safari", name: "Safari" },
  { id: "edge", name: "Microsoft Edge" },
  { id: "other", name: "Other" },
];

// Order: 1 = Not Applicable, 2 = Non-Compliant, 3 = Partially Compliant, 4 = Compliant
const ratingLabels = [
  "Not Applicable",
  "Non-Compliant",
  "Partially Compliant",
  "Compliant",
];

interface ManualCheckFormTabProps {
  projectId: string;
  projects: any[];
  isLoadingProjects: boolean;
  onSaveRecord: (record: ManualTestRecord) => void;
  onSwitchToRecords: () => void;
}

export function ManualCheckFormTab({
  projectId: initialProjectId,
  projects,
  isLoadingProjects,
  onSaveRecord,
  onSwitchToRecords,
}: ManualCheckFormTabProps) {
  // Form state
  const [wcagLevelFilter, setWcagLevelFilter] = useState<string>("A");
  const [showManualOnlyFilter, setShowManualOnlyFilter] = useState(false); // Phase 2: Manual-only filter
  const [selectedCriteria, setSelectedCriteria] = useState<string | undefined>(
    undefined
  );
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    initialProjectId || ""
  );
  const [pageUrl, setPageUrl] = useState("");
  const [dateTested, setDateTested] = useState<Date>();
  const [rating, setRating] = useState([1]);
  const [violations, setViolations] = useState(0);
  const [testerName, setTesterName] = useState("");
  const [testerTitle, setTesterTitle] = useState("");
  const [testTools, setTestTools] = useState("");
  const [selectedBrowsers, setSelectedBrowsers] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [hasJawsReport, setHasJawsReport] = useState(false);
  const [jawsFile, setJawsFile] = useState<File | null>(null);
  const [jawsPageUrl, setJawsPageUrl] = useState("");
  const jawsFileInputRef = useRef<HTMLInputElement>(null);

  // Criteria from API
  const [criteriaFromAPI, setCriteriaFromAPI] = useState<
    Array<WCAGCriteriaResponse & { id: string; manualOnly: boolean }>
  >([]);
  const [isLoadingCriteria, setIsLoadingCriteria] = useState(false);

  // Update selectedProjectId when initialProjectId changes
  useEffect(() => {
    if (initialProjectId && !selectedProjectId) {
      setSelectedProjectId(initialProjectId);
    }
  }, [initialProjectId, selectedProjectId]);

  // Fetch criteria from API on mount
  useEffect(() => {
    const fetchCriteria = async () => {
      setIsLoadingCriteria(true);
      try {
        const response = await getManualScanCriteria();
        // Transform API response to match component structure
        const transformedCriteria = response.map((criterion) => ({
          ...criterion,
          id: criterion.wcag_id, // Map wcag_id to id for compatibility
          manualOnly: false, // API doesn't provide this, defaulting to false
        }));
        setCriteriaFromAPI(transformedCriteria);
      } catch (error) {
        console.error("Failed to fetch criteria:", error);
        showErrorToast("Failed to load WCAG criteria");
      } finally {
        setIsLoadingCriteria(false);
      }
    };

    fetchCriteria();
  }, []);

  // Transform API criteria to match the old structure for compatibility
  const allCriteria = criteriaFromAPI;

  // Calculate manual-only vs all criteria stats
  const totalCriteria = allCriteria.length;
  const manualOnlyCriteria = allCriteria.filter((c) => c.manualOnly).length;
  const automatedCriteria = totalCriteria - manualOnlyCriteria;
  const manualOnlyPercentage =
    totalCriteria > 0
      ? Math.round((manualOnlyCriteria / totalCriteria) * 100)
      : 0;
  const automatedPercentage = 100 - manualOnlyPercentage;

  // Filter criteria based on manual-only filter
  const filterCriteria = (criteria: typeof allCriteria) => {
    let filtered = criteria;

    // Apply manual-only filter
    if (showManualOnlyFilter) {
      filtered = filtered.filter((c) => c.manualOnly);
    }

    return filtered;
  };

  // Group criteria by level from API
  const criteriaByLevel = {
    A: allCriteria.filter((c) => c.level === "A"),
    AA: allCriteria.filter((c) => c.level === "AA"),
    AAA: allCriteria.filter((c) => c.level === "AAA"),
  };

  // Apply both level filter and search filter
  const filteredA =
    wcagLevelFilter === "A" ? filterCriteria(criteriaByLevel.A) : [];
  const filteredAA =
    wcagLevelFilter === "AA" ? filterCriteria(criteriaByLevel.AA) : [];
  const filteredAAA =
    wcagLevelFilter === "AAA" ? filterCriteria(criteriaByLevel.AAA) : [];

  // Get the current filtered criteria list based on selected level
  const currentFilteredCriteria =
    wcagLevelFilter === "A"
      ? filteredA
      : wcagLevelFilter === "AA"
      ? filteredAA
      : filteredAAA;

  // Clear selected criteria when level filter changes or if selected criteria doesn't exist in current filtered list
  useEffect(() => {
    if (selectedCriteria) {
      const existsInCurrentLevel = currentFilteredCriteria.some(
        (c) => c.id === selectedCriteria
      );
      if (!existsInCurrentLevel) {
        setSelectedCriteria(undefined);
      }
    }
  }, [wcagLevelFilter, selectedCriteria, currentFilteredCriteria]);

  const toggleBrowser = (browserId: string) => {
    setSelectedBrowsers((prev) =>
      prev.includes(browserId)
        ? prev.filter((b) => b !== browserId)
        : [...prev, browserId]
    );
  };

  const handleSave = async () => {
    // Validation
    if (!selectedProjectId) {
      showErrorToast("Please select a project");
      return;
    }
    if (!selectedCriteria) {
      showErrorToast("Please select a WCAG criterion to test");
      return;
    }
    if (!pageUrl) {
      showErrorToast("Please enter the page URL you tested");
      return;
    }
    if (!dateTested) {
      showErrorToast("Please select when you performed the test");
      return;
    }
    if (notes.length < 20) {
      showErrorToast("Please provide detailed notes (minimum 20 characters)");
      return;
    }
    if (!testerName?.trim()) {
      showErrorToast("Please enter the tester name");
      return;
    }
    if (!testTools?.trim()) {
      showErrorToast("Please enter the test tools used");
      return;
    }
    if (selectedBrowsers.length === 0) {
      showErrorToast("Please select at least one test browser used");
      return;
    }
    if (hasJawsReport && !jawsFile) {
      showErrorToast(
        'Please select a JAWS report file or uncheck "This manual record has a JAWS report"'
      );
      return;
    }

    // Find the selected criterion data
    const criterionData = allCriteria.find((c) => c.id === selectedCriteria);
    if (!criterionData) {
      showErrorToast("Selected criterion not found");
      return;
    }

    // Format date as YYYY-MM-DD
    const formattedDate = format(dateTested, "yyyy-MM-dd");

    // Format browsers as comma-separated string
    const browsersUsed = selectedBrowsers
      .map((browserId) => {
        const browser = browsers.find((b) => b.id === browserId);
        return browser ? browser.name : browserId;
      })
      .join(", ");

    setIsSaving(true);

    try {
      // Call the API and capture created record id for JAWS upload linking
      const created = await createManualScan(selectedProjectId, {
        page_url: pageUrl,
        wcag_id: selectedCriteria,
        date_tested: formattedDate,
        rating: rating[0],
        violations: Number(violations) || 0, // Ensure violations is always a number
        tester_name: testerName,
        tester_title: testerTitle,
        tools_used: testTools,
        browsers_used: browsersUsed,
        notes,
      });
      const manualCheckId = created?.id ?? null;

      // If user opted in and selected a JAWS file, upload it and link to this record
      if (hasJawsReport && jawsFile && manualCheckId) {
        try {
          const formData = new FormData();
          formData.append("file", jawsFile);
          if (jawsPageUrl.trim())
            formData.append("page_url", jawsPageUrl.trim());
          formData.append("manual_check_id", manualCheckId);
          await importJawsReport(selectedProjectId, formData);
        } catch (jawsError: any) {
          console.error("Error uploading JAWS report:", jawsError);
          showErrorToast(
            jawsError?.response?.data?.message ||
              jawsError?.message ||
              "Manual check saved but JAWS report upload failed. You can try again later."
          );
        }
      }

      // Create record for local state (if still needed)
      const newRecord: ManualTestRecord = {
        id: `record-${Date.now()}-${selectedCriteria}`,
        criterionId: criterionData.id,
        criterionName: criterionData.name,
        criterionLevel: criterionData.level,
        pageUrl,
        dateTested,
        rating: rating[0],
        severity: "minor",
        violations,
        testerName,
        testerTitle,
        testTools,
        browsers: selectedBrowsers,
        notes,
      };

      onSaveRecord(newRecord);

      // Show success toast with action buttons
      const jawsAttached = hasJawsReport && jawsFile;
      showSuccessToast("Manual check record saved successfully!", {
        duration: 5000,
        description: jawsAttached
          ? `Saved for ${criterionData.id} - ${criterionData.name}. JAWS report attached.`
          : `Saved for ${criterionData.id} - ${criterionData.name}`,
        action: {
          label: "View Records",
          onClick: () => onSwitchToRecords(),
        },
        cancel: {
          label: "Add Another",
          onClick: () => {
            showInfoToast("Ready for next record");
          },
        },
      });

      // Reset form
      setSelectedCriteria(undefined);
      setPageUrl("");
      setDateTested(undefined);
      setRating([1]);
      setViolations(0);
      setTesterName("");
      setTesterTitle("");
      setTestTools("");
      setSelectedBrowsers([]);
      setNotes("");
      setHasJawsReport(false);
      setJawsFile(null);
      setJawsPageUrl("");
      const jawsInput = document.getElementById(
        "jaws-file-input"
      ) as HTMLInputElement | null;
      if (jawsInput) jawsInput.value = "";
    } catch (error: any) {
      console.error("Error saving manual scan:", error);
      showErrorToast(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to save manual check record. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleClearForm = () => {
    setSelectedCriteria("");
    setPageUrl("");
    setDateTested(undefined);
    setRating([1]);
    setViolations(0);
    setTesterName("");
    setTesterTitle("");
    setTestTools("");
    setSelectedBrowsers([]);
    setNotes("");
    setHasJawsReport(false);
    setJawsFile(null);
    setJawsPageUrl("");
    const jawsInput = document.getElementById(
      "jaws-file-input"
    ) as HTMLInputElement | null;
    if (jawsInput) jawsInput.value = "";
  };

  return (
    <div className='space-y-6'>
      {/* WCAG Criterion Selector */}
      <div className='border border-gray-200 rounded-lg p-6 bg-white'>
        <h3 className='text-2xl mb-3 text-brand-blue dark:text-white'>
          Select WCAG Criteria to Test
        </h3>

        {/* WCAG Level Filter - Tab Style */}
        <div className='mb-4'>
          <Label className='mb-2 block text-sm text-muted-foreground'>
            Filter by WCAG Level
          </Label>
          <ToggleGroup
            type='single'
            value={wcagLevelFilter}
            onValueChange={(value) => {
              if (value) {
                setWcagLevelFilter(value);
                // Clear selected criteria when level changes
                setSelectedCriteria(undefined);
              }
            }}
            className='justify-start gap-2'
          >
            <ToggleGroupItem
              value='A'
              aria-label='Level A'
              className='px-8 py-3 data-[state=on]:bg-brand-blue data-[state=on]:text-white data-[state=on]:hover:bg-brand-blue/90 border-[1.5px] border-brand-teal/60 hover:border-brand-teal/80 transition-all rounded-md'
            >
              Level A
            </ToggleGroupItem>
            <ToggleGroupItem
              value='AA'
              aria-label='Level AA'
              className='px-8 py-3 data-[state=on]:bg-brand-blue data-[state=on]:text-white data-[state=on]:hover:bg-brand-blue/90 border-[1.5px] border-brand-teal/60 hover:border-brand-teal/80 transition-all rounded-md'
            >
              Level AA
            </ToggleGroupItem>
            <ToggleGroupItem
              value='AAA'
              aria-label='Level AAA'
              className='px-8 py-3 data-[state=on]:bg-brand-blue data-[state=on]:text-white data-[state=on]:hover:bg-brand-blue/90 border-[1.5px] border-brand-teal/60 hover:border-brand-teal/80 transition-all rounded-md'
            >
              Level AAA
            </ToggleGroupItem>
          </ToggleGroup>
        </div>

        {/* Manual-Only Criteria Filter & Stats */}
        {/* <div className='mb-4 p-4 border border-brand-teal/30 rounded-lg bg-brand-teal/5'>
          <div className='flex items-start justify-between gap-4 mb-3'>
            <div className='flex-1'>
              <div className='flex items-center gap-2 mb-1'>
                <h4 className='text-sm text-brand-blue dark:text-white'>
                  Criteria Testing Split
                </h4>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className='w-4 h-4 text-muted-foreground' />
                    </TooltipTrigger>
                    <TooltipContent className='max-w-xs'>
                      <p className='text-xs'>
                        Manual-only criteria require human judgment (keyboard
                        navigation, focus order, cognitive accessibility). Other
                        criteria can be partially detected by automation tools.
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <div className='flex items-center gap-3 text-xs text-muted-foreground'>
                <span className='flex items-center gap-1'>
                  <span className='w-2 h-2 rounded-full bg-orange-500'></span>
                  {manualOnlyPercentage}% Manual-Only ({manualOnlyCriteria}{" "}
                  criteria)
                </span>
                <span className='flex items-center gap-1'>
                  <span className='w-2 h-2 rounded-full bg-green-500'></span>
                  {automatedPercentage}% Automated ({automatedCriteria}{" "}
                  criteria)
                </span>
              </div>
            </div>

            <div className='flex items-center space-x-2'>
              <Checkbox
                id='manual-only-filter'
                checked={showManualOnlyFilter}
                onCheckedChange={(checked) =>
                  setShowManualOnlyFilter(!!checked)
                }
              />
              <Label
                htmlFor='manual-only-filter'
                className='cursor-pointer text-sm'
              >
                Show Manual-Only
              </Label>
            </div>
          </div>

          {/* Progress bar visualization */}
        {/* <div className='h-2 bg-gray-200 rounded-full overflow-hidden flex'>
            <div
              className='bg-orange-500 transition-all'
              style={{ width: `${manualOnlyPercentage}%` }}
              title={`Manual-Only: ${manualOnlyPercentage}%`}
            />
            <div
              className='bg-green-500 transition-all'
              style={{ width: `${automatedPercentage}%` }}
              title={`Automated: ${automatedPercentage}%`}
            />
          </div>
        </div> */}

        {/* Single Select Dropdown - trigger shows only label when selected */}
        {(() => {
          const selectedCriterion = selectedCriteria
            ? allCriteria.find((c) => c.id === selectedCriteria)
            : null;
          return (
            <Select
              value={selectedCriteria || ""}
              onValueChange={setSelectedCriteria}
              disabled={isLoadingCriteria}
            >
              <SelectTrigger className='w-full h-16 bg-white border-[1.5px] border-brand-teal/60 hover:border-brand-teal/80 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/10 transition-all rounded-md' aria-label='Select WCAG criteria to test'>
                {selectedCriterion ? (
                  <div className='flex items-center gap-2'>
                    <Badge variant='secondary' className='text-xs shrink-0'>
                      {selectedCriterion.id}
                    </Badge>
                    <span className='font-medium'>
                      {selectedCriterion.name}
                    </span>
                  </div>
                ) : (
                  <SelectValue
                    placeholder={
                      isLoadingCriteria
                        ? "Loading criteria..."
                        : `Choose WCAG Level ${wcagLevelFilter} criteria...`
                    }
                  />
                )}
              </SelectTrigger>
              <SelectContent>
                {isLoadingCriteria && (
                  <SelectItem value='loading' disabled>
                    Loading criteria...
                  </SelectItem>
                )}
                {!isLoadingCriteria &&
                  wcagLevelFilter === "A" &&
                  filteredA.length > 0 && (
                    <SelectGroup>
                      <SelectLabel className='text-brand-blue'>
                        Level A
                      </SelectLabel>
                      {filteredA.map((criterion) => (
                        <SelectItem key={criterion.id} value={criterion.id}>
                          <div className='flex flex-col gap-1 py-0.5'>
                            <div className='flex items-center gap-2 flex-wrap'>
                              <Badge
                                variant='secondary'
                                className='text-xs shrink-0'
                              >
                                {criterion.id}
                              </Badge>
                              <span className='font-medium'>
                                {criterion.name}
                              </span>
                              {criterion.also_automated !== undefined && (
                                <Badge
                                  variant={
                                    criterion.also_automated
                                      ? "secondary"
                                      : "outline"
                                  }
                                  className='text-[10px] shrink-0'
                                >
                                  {criterion.also_automated
                                    ? "Also automated"
                                    : "Manual only"}
                                </Badge>
                              )}
                            </div>
                            {criterion.description && (
                              <span className='text-xs text-muted-foreground line-clamp-2 pl-0'>
                                {criterion.description}
                              </span>
                            )}
                            {(criterion.understanding_url ||
                              criterion.quickref_url) && (
                              <div className='flex flex-wrap gap-2 text-[10px] pt-0.5'>
                                {criterion.understanding_url && (
                                  <a
                                    href={criterion.understanding_url}
                                    target='_blank'
                                    rel='noopener noreferrer'
                                    onClick={(e) => e.stopPropagation()}
                                    onPointerDown={(e) => e.stopPropagation()}
                                    onPointerUp={(e) => e.stopPropagation()}
                                    className='text-brand-blue hover:underline inline-flex items-center gap-0.5'
                                  >
                                    Understanding{" "}
                                    <ExternalLink className='w-3 h-3' />
                                  </a>
                                )}
                                {criterion.quickref_url && (
                                  <a
                                    href={criterion.quickref_url}
                                    target='_blank'
                                    rel='noopener noreferrer'
                                    onClick={(e) => e.stopPropagation()}
                                    onPointerDown={(e) => e.stopPropagation()}
                                    onPointerUp={(e) => e.stopPropagation()}
                                    className='text-brand-blue hover:underline inline-flex items-center gap-0.5'
                                  >
                                    Quick ref{" "}
                                    <ExternalLink className='w-3 h-3' />
                                  </a>
                                )}
                              </div>
                            )}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  )}
                {wcagLevelFilter === "AA" && filteredAA.length > 0 && (
                  <SelectGroup>
                    <SelectLabel className='text-brand-blue'>
                      Level AA
                    </SelectLabel>
                    {filteredAA.map((criterion) => (
                      <SelectItem key={criterion.id} value={criterion.id}>
                        <div className='flex flex-col gap-1 py-0.5'>
                          <div className='flex items-center gap-2 flex-wrap'>
                            <Badge
                              variant='secondary'
                              className='text-xs shrink-0'
                            >
                              {criterion.id}
                            </Badge>
                            <span className='font-medium'>
                              {criterion.name}
                            </span>
                            {criterion.also_automated !== undefined && (
                              <Badge
                                variant={
                                  criterion.also_automated
                                    ? "secondary"
                                    : "outline"
                                }
                                className='text-[10px] shrink-0'
                              >
                                {criterion.also_automated
                                  ? "Also automated"
                                  : "Manual only"}
                              </Badge>
                            )}
                          </div>
                          {criterion.description && (
                            <span className='text-xs text-muted-foreground line-clamp-2 pl-0'>
                              {criterion.description}
                            </span>
                          )}
                          {(criterion.understanding_url ||
                            criterion.quickref_url) && (
                            <div className='flex flex-wrap gap-2 text-[10px] pt-0.5'>
                              {criterion.understanding_url && (
                                <a
                                  href={criterion.understanding_url}
                                  target='_blank'
                                  rel='noopener noreferrer'
                                  onClick={(e) => e.stopPropagation()}
                                  onPointerDown={(e) => e.stopPropagation()}
                                  onPointerUp={(e) => e.stopPropagation()}
                                  className='text-brand-blue hover:underline inline-flex items-center gap-0.5'
                                >
                                  Understanding{" "}
                                  <ExternalLink className='w-3 h-3' />
                                </a>
                              )}
                              {criterion.quickref_url && (
                                <a
                                  href={criterion.quickref_url}
                                  target='_blank'
                                  rel='noopener noreferrer'
                                  onClick={(e) => e.stopPropagation()}
                                  onPointerDown={(e) => e.stopPropagation()}
                                  onPointerUp={(e) => e.stopPropagation()}
                                  className='text-brand-blue hover:underline inline-flex items-center gap-0.5'
                                >
                                  Quick ref <ExternalLink className='w-3 h-3' />
                                </a>
                              )}
                            </div>
                          )}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectGroup>
                )}
                {wcagLevelFilter === "AAA" && filteredAAA.length > 0 && (
                  <SelectGroup>
                    <SelectLabel className='text-brand-blue'>
                      Level AAA
                    </SelectLabel>
                    {filteredAAA.map((criterion) => (
                      <SelectItem key={criterion.id} value={criterion.id}>
                        <div className='flex flex-col gap-1 py-0.5'>
                          <div className='flex items-center gap-2 flex-wrap'>
                            <Badge
                              variant='secondary'
                              className='text-xs shrink-0'
                            >
                              {criterion.id}
                            </Badge>
                            <span className='font-medium'>
                              {criterion.name}
                            </span>
                            {criterion.also_automated !== undefined && (
                              <Badge
                                variant={
                                  criterion.also_automated
                                    ? "secondary"
                                    : "outline"
                                }
                                className='text-[10px] shrink-0'
                              >
                                {criterion.also_automated
                                  ? "Also automated"
                                  : "Manual only"}
                              </Badge>
                            )}
                          </div>
                          {criterion.description && (
                            <span className='text-xs text-muted-foreground line-clamp-2 pl-0'>
                              {criterion.description}
                            </span>
                          )}
                          {(criterion.understanding_url ||
                            criterion.quickref_url) && (
                            <div className='flex flex-wrap gap-2 text-[10px] pt-0.5'>
                              {criterion.understanding_url && (
                                <a
                                  href={criterion.understanding_url}
                                  target='_blank'
                                  rel='noopener noreferrer'
                                  onClick={(e) => e.stopPropagation()}
                                  onPointerDown={(e) => e.stopPropagation()}
                                  onPointerUp={(e) => e.stopPropagation()}
                                  className='text-brand-blue hover:underline inline-flex items-center gap-0.5'
                                >
                                  Understanding{" "}
                                  <ExternalLink className='w-3 h-3' />
                                </a>
                              )}
                              {criterion.quickref_url && (
                                <a
                                  href={criterion.quickref_url}
                                  target='_blank'
                                  rel='noopener noreferrer'
                                  onClick={(e) => e.stopPropagation()}
                                  onPointerDown={(e) => e.stopPropagation()}
                                  onPointerUp={(e) => e.stopPropagation()}
                                  className='text-brand-blue hover:underline inline-flex items-center gap-0.5'
                                >
                                  Quick ref <ExternalLink className='w-3 h-3' />
                                </a>
                              )}
                            </div>
                          )}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectGroup>
                )}
                {!isLoadingCriteria &&
                  ((wcagLevelFilter === "A" && filteredA.length === 0) ||
                    (wcagLevelFilter === "AA" && filteredAA.length === 0) ||
                    (wcagLevelFilter === "AAA" &&
                      filteredAAA.length === 0)) && (
                    <SelectItem value='no-results' disabled>
                      No criteria found
                    </SelectItem>
                  )}
              </SelectContent>
            </Select>
          );
        })()}
      </div>

      {/* Page Under Test Details - Only show when criteria are selected */}
      {selectedCriteria && (
        <div className='mb-6 border border-gray-200 rounded-lg p-6 bg-white'>
          <h3 className='text-brand-blue dark:text-white mb-4'>
            Page Under Test
          </h3>
          <div className='grid md:grid-cols-2 gap-4'>
            {/* Project Selection */}
            <div className='md:col-span-2'>
              <Label htmlFor='project-select' className='mb-2 block'>
                Project <span className='text-red-500'>*</span>
              </Label>
              <Select
                value={selectedProjectId}
                onValueChange={setSelectedProjectId}
                disabled={isLoadingProjects || isSaving}
              >
                <SelectTrigger
                  id='project-select'
                  className='h-12 bg-white border-[1.5px] border-brand-teal/60 hover:border-brand-teal/80 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/10 transition-all rounded-md'
                  aria-label='Select project'
                >
                  <SelectValue
                    placeholder={
                      isLoadingProjects
                        ? "Loading projects..."
                        : "Select a project"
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
            </div>

            {/* Page URL */}
            <div className='md:col-span-2'>
              <Label htmlFor='page-url' className='mb-2 block'>
                Page/State URL
              </Label>
              <Input
                id='page-url'
                type='url'
                placeholder='https://example.com/page'
                value={pageUrl}
                onChange={(e) => setPageUrl(e.target.value)}
                className='h-12 bg-white'
              />
            </div>

            {/* Date Tested */}
            <div>
              <Label htmlFor='date-tested' className='mb-2 block'>
                Date Tested
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    id='date-tested'
                    variant='outline'
                    className='w-full h-12 justify-start text-left rounded-md border-[1.5px] border-brand-teal/60 bg-white hover:border-brand-teal/80 hover:bg-white focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/10 transition-all'
                  >
                    <CalendarIcon className='mr-2 h-4 w-4' />
                    {dateTested ? (
                      format(dateTested, "PPP")
                    ) : (
                      <span className='text-muted-foreground'>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className='w-auto p-0' align='start'>
                  <Calendar
                    mode='single'
                    selected={dateTested}
                    onSelect={setDateTested}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Number of Violations */}
            <div>
              <Label
                htmlFor='violations'
                className='mb-2 block flex items-center gap-2'
              >
                Number of Violations
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className='w-4 h-4 text-muted-foreground' />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>
                        Count of instances where these criteria were violated
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </Label>
              <Input
                id='violations'
                type='number'
                min={0}
                value={violations}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === "" || value === "-") {
                    setViolations(0);
                    return;
                  }
                  const numValue = parseInt(value, 10);
                  if (!Number.isNaN(numValue))
                    setViolations(Math.max(0, numValue));
                }}
                onKeyDown={(e) => {
                  if (e.key === "-" || e.key === "e" || e.key === "E")
                    e.preventDefault();
                }}
                className='h-12 bg-white'
              />
            </div>
          </div>
        </div>
      )}

      {/* Test Environment Details - Only show when criteria are selected */}
      {selectedCriteria && (
        <div className='mb-6 border border-gray-200 rounded-lg p-6 bg-white'>
          <h3 className='text-brand-blue dark:text-white mb-4'>
            Test Environment
          </h3>
          <div className='grid md:grid-cols-2 gap-4'>
            {/* Tester Name */}
            <div>
              <Label htmlFor='tester-name' className='mb-2 block'>
                Tester Name <span className='text-destructive'>*</span>
              </Label>
              <Input
                id='tester-name'
                type='text'
                placeholder='Your name'
                value={testerName}
                onChange={(e) => setTesterName(e.target.value)}
                className='h-12 bg-white'
              />
            </div>

            {/* Tester Title */}
            <div>
              <Label htmlFor='tester-title' className='mb-2 block'>
                Tester Title/Role
              </Label>
              <Input
                id='tester-title'
                type='text'
                placeholder='e.g., QA Engineer, Accessibility Specialist'
                value={testerTitle}
                onChange={(e) => setTesterTitle(e.target.value)}
                className='h-12 bg-white'
              />
            </div>

            {/* Test Tools Used */}
            <div className='md:col-span-2'>
              <Label htmlFor='test-tools' className='mb-2 block'>
                Test Tools Used <span className='text-destructive'>*</span>
              </Label>
              <Input
                id='test-tools'
                type='text'
                placeholder='e.g., JAWS, NVDA, Color Contrast Analyzer, axe DevTools'
                value={testTools}
                onChange={(e) => setTestTools(e.target.value)}
                className='h-12 bg-white'
              />
            </div>

            {/* Test Browsers */}
            <div className='md:col-span-2'>
              <Label className='mb-3 block'>
                Test Browser(s) Used <span className='text-destructive'>*</span>
              </Label>
              <div className='flex flex-wrap gap-4'>
                {browsers.map((browser) => (
                  <div key={browser.id} className='flex items-center space-x-2'>
                    <Checkbox
                      id={browser.id}
                      checked={selectedBrowsers.includes(browser.id)}
                      onCheckedChange={() => toggleBrowser(browser.id)}
                    />
                    <Label htmlFor={browser.id} className='cursor-pointer'>
                      {browser.name}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notes & Evidence - Only show when criteria are selected */}
      {selectedCriteria && (
        <div className='mb-8 border border-gray-200 rounded-lg p-6 bg-white'>
          <Label
            htmlFor='notes'
            className='mb-2 block flex items-center gap-2 text-brand-blue dark:text-white'
          >
            Notes / Evidence
            <span className='text-sm text-muted-foreground'>
              (Required to justify rating - min. 20 characters)
            </span>
          </Label>
          <Textarea
            id='notes'
            placeholder='Describe what you tested, what issues you found, steps to reproduce, screenshots references, etc.'
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className='min-h-[150px] bg-white'
          />
          <div className='mt-2 text-sm text-muted-foreground'>
            {notes.length} characters
          </div>
        </div>
      )}

      {/* Compliance Rating - Only show when criteria are selected, just before Save */}
      {selectedCriteria && (
        <div className='mb-6 border border-gray-200 rounded-lg p-6 bg-white'>
          <Label htmlFor='rating' className='mb-3 block'>
            Compliance Rating:{" "}
            <span className='text-brand-blue'>
              {ratingLabels[rating[0] - 1]}
            </span>
          </Label>
          <div className='px-2'>
            <Slider
              id='rating'
              min={1}
              max={4}
              step={1}
              value={rating}
              onValueChange={setRating}
              className='mb-2'
            />
            <div className='flex justify-between text-xs text-muted-foreground mt-2'>
              <span>1 - Not Applicable</span>
              <span>2 - Non-Compliant</span>
              <span>3 - Partially Compliant</span>
              <span>4 - Compliant</span>
            </div>
          </div>
        </div>
      )}

      {/* JAWS Report - before Save: optional checkbox, then upload section when checked */}
      {selectedCriteria && (
        <div className='mb-6 border border-gray-200 rounded-lg p-6 bg-white dark:border-gray-700 dark:bg-gray-900/50'>
          <div className='flex items-center space-x-2'>
            <Checkbox
              id='has-jaws-report'
              checked={hasJawsReport}
              onCheckedChange={(checked) => {
                setHasJawsReport(!!checked);
                if (!checked) {
                  setJawsFile(null);
                  setJawsPageUrl("");
                  const el = document.getElementById(
                    "jaws-file-input"
                  ) as HTMLInputElement | null;
                  if (el) el.value = "";
                }
              }}
            />
            <Label
              htmlFor='has-jaws-report'
              className='cursor-pointer text-brand-blue dark:text-white font-medium'
            >
              This manual record has a JAWS report
            </Label>
          </div>
          {hasJawsReport && (
            <div className='mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 space-y-4'>
              <div>
                <Label className='mb-2 block'>
                  JAWS Report File <span className='text-destructive'>*</span>
                </Label>
                <input
                  ref={jawsFileInputRef}
                  id='jaws-file-input'
                  type='file'
                  accept='.csv,.xlsx,.xls,.json,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv,application/json'
                  onChange={(e) => setJawsFile(e.target.files?.[0] ?? null)}
                  className='sr-only'
                  aria-label='Choose JAWS report file'
                />
                <Button
                  type='button'
                  variant='outline'
                  className='h-12 px-6 border-[1.5px] border-brand-teal/60 hover:border-brand-teal/80 hover:bg-brand-teal/5'
                  onClick={() => jawsFileInputRef.current?.click()}
                >
                  <Upload className='w-4 h-4 mr-2' />
                  Choose file
                </Button>
                {jawsFile && (
                  <p className='text-xs text-muted-foreground mt-2'>
                    Selected: {jawsFile.name}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor='jaws-page-url' className='mb-2 block'>
                  Page URL{" "}
                  <span className='text-muted-foreground text-xs'>
                    (optional)
                  </span>
                </Label>
                <Input
                  id='jaws-page-url'
                  type='url'
                  placeholder='https://example.com/page'
                  value={jawsPageUrl}
                  onChange={(e) => setJawsPageUrl(e.target.value)}
                  className='h-12 bg-white'
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Action Buttons - Only show when criteria are selected */}
      {selectedCriteria && (
        <div className='flex gap-3'>
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className='flex-1 h-14 bg-action hover:bg-action/90 text-action-foreground'
          >
            <CheckCircle2 className='w-5 h-5 mr-2' />
            {isSaving ? "Saving..." : "Save Record"}
          </Button>
          <Button
            onClick={handleClearForm}
            variant='ghost'
            className='h-14 px-6'
          >
            <X className='w-5 h-5 mr-2' />
            Clear Form
          </Button>
        </div>
      )}
    </div>
  );
}
