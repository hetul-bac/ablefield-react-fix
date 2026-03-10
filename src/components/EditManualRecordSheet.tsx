import { useState, useEffect } from "react";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Slider } from "./ui/slider";
import { Checkbox } from "./ui/checkbox";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "./ui/sheet";
import { Calendar } from "./ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Calendar as CalendarIcon, X } from "lucide-react";
import { format } from "date-fns";
import { ManualTestRecord } from "./SavedRecordsTable";
import { ScrollArea } from "./ui/scroll-area";
import { Separator } from "./ui/separator";
import { updateManualScan, UpdateManualScanRequest } from "../lib/api/scans";
import { showSuccessToast, showErrorToast } from "../lib/toast-notifications";

interface EditManualRecordSheetProps {
  record: ManualTestRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (record: ManualTestRecord) => void;
  projectId: string;
  projects: any[];
  isLoadingProjects: boolean;
}

// Same order as form: 1 = Not Applicable, 2 = Non-Compliant, 3 = Partially Compliant, 4 = Compliant
const ratingLabels = [
  "Not Applicable",
  "Non-Compliant",
  "Partially Compliant",
  "Compliant",
];

const browserOptions = ["Chrome", "Firefox", "Safari", "Edge"];

export function EditManualRecordSheet({
  record,
  isOpen,
  onClose,
  onSave,
  projectId: initialProjectId,
  projects,
  isLoadingProjects,
}: EditManualRecordSheetProps) {
  const [pageUrl, setPageUrl] = useState("");
  const [dateTested, setDateTested] = useState<Date | undefined>(undefined);
  const [rating, setRating] = useState([3]);
  const [violations, setViolations] = useState(0);
  const [testerName, setTesterName] = useState("");
  const [testerTitle, setTesterTitle] = useState("");
  const [testTools, setTestTools] = useState("");
  const [selectedBrowsers, setSelectedBrowsers] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Store original values to detect changes
  const [originalValues, setOriginalValues] = useState<{
    pageUrl: string;
    dateTested: Date | undefined;
    rating: number;
    violations: number;
    testerName: string;
    testerTitle: string;
    testTools: string;
    browsers: string[];
    notes: string;
    projectId: string;
  } | null>(null);

  // Project selection
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    initialProjectId || ""
  );

  // Project metadata fields (Phase 4 enhancement)
  const [assignedGroup, setAssignedGroup] = useState("");
  const [approvalRequired, setApprovalRequired] = useState(false);
  const [approverName, setApproverName] = useState("");

  // Populate form when record changes
  useEffect(() => {
    if (record) {
      setPageUrl(record.pageUrl);
      setDateTested(record.dateTested);
      setRating([record.rating]);
      setViolations(record.violations);
      setTesterName(record.testerName);
      setTesterTitle(record.testerTitle);
      setTestTools(record.testTools);
      setSelectedBrowsers(record.browsers);
      setNotes(record.notes);

      // Set selected project (use record's project_id if available, otherwise use initialProjectId)
      const currentProjectId = record.projectId || initialProjectId || "";
      setSelectedProjectId(currentProjectId);

      // Store original values for comparison
      setOriginalValues({
        pageUrl: record.pageUrl,
        dateTested: record.dateTested,
        rating: record.rating,
        violations: record.violations,
        testerName: record.testerName,
        testerTitle: record.testerTitle,
        testTools: record.testTools,
        browsers: record.browsers,
        notes: record.notes,
        projectId: currentProjectId,
      });

      // Populate project metadata
      setAssignedGroup(record.assignedGroup || "");
      setApprovalRequired(record.approvalRequired || false);
      setApproverName(record.approverName || "");
    }
  }, [record]);

  const handleBrowserToggle = (browser: string) => {
    setSelectedBrowsers((prev) =>
      prev.includes(browser)
        ? prev.filter((b) => b !== browser)
        : [...prev, browser]
    );
  };

  const handleSave = async () => {
    if (!record || !originalValues) return;

    // Build update payload with only changed fields
    const updatePayload: UpdateManualScanRequest = {};

    // Check each field and add to payload if changed
    if (rating[0] !== originalValues.rating) {
      updatePayload.rating = rating[0];
    }
    if (violations !== originalValues.violations) {
      updatePayload.violations = violations;
    }
    if (notes !== originalValues.notes) {
      updatePayload.notes = notes;
    }
    if (pageUrl !== originalValues.pageUrl) {
      updatePayload.page_url = pageUrl;
    }
    if (dateTested && dateTested !== originalValues.dateTested) {
      updatePayload.date_tested = format(dateTested, "yyyy-MM-dd");
    }
    if (testerName !== originalValues.testerName) {
      updatePayload.tester_name = testerName;
    }
    if (testerTitle !== originalValues.testerTitle) {
      updatePayload.tester_title = testerTitle;
    }
    if (testTools !== originalValues.testTools) {
      updatePayload.tools_used = testTools;
    }

    // Compare browsers arrays
    const browsersChanged =
      selectedBrowsers.length !== originalValues.browsers.length ||
      selectedBrowsers.some((b, i) => b !== originalValues.browsers[i]);
    if (browsersChanged) {
      updatePayload.browsers_used = selectedBrowsers.join(", ");
    }

    // Check if project changed
    if (selectedProjectId !== originalValues.projectId) {
      updatePayload.project_id = selectedProjectId;
    }

    // If no changes, just close
    if (Object.keys(updatePayload).length === 0) {
      onClose();
      return;
    }

    setIsSaving(true);

    try {
      // Use the selected project ID (or original if not changed) for the API call
      const apiProjectId =
        selectedProjectId || originalValues.projectId || initialProjectId;

      // Call the PATCH API
      await updateManualScan(apiProjectId, record.id, updatePayload);

      // Update local record for UI
      const updatedRecord: ManualTestRecord = {
        ...record,
        pageUrl,
        dateTested: dateTested || record.dateTested,
        rating: rating[0],
        violations,
        testerName,
        testerTitle,
        testTools,
        browsers: selectedBrowsers,
        notes,
        projectId: selectedProjectId,

        // Project metadata
        assignedGroup,
        approvalRequired,
        approverName,
      };

      onSave(updatedRecord);
      showSuccessToast("Manual test record updated successfully");
      onClose();
    } catch (error: any) {
      console.error("Error updating manual scan:", error);
      showErrorToast(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to update manual test record. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (!record) return null;

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent
        side='right'
        className='w-full sm:max-w-xl p-0 flex flex-col'
      >
        {/* Header */}
        <SheetHeader className='px-6 py-4 border-b flex-shrink-0'>
          <div className='flex items-start justify-between'>
            <div className='flex-1'>
              <SheetTitle className='text-brand-blue dark:text-white'>
                Edit Manual Test Record
              </SheetTitle>
              <SheetDescription className='mt-1'>
                Update the details for this accessibility test record
              </SheetDescription>
            </div>
          </div>
          <div className='flex items-center gap-2 mt-3'>
            <Badge variant='secondary' className='text-xs'>
              {record.criterionId}
            </Badge>
            <Badge variant='outline' className='text-xs'>
              Level {record.criterionLevel}
            </Badge>
            <span className='text-sm text-muted-foreground'>
              {record.criterionName}
            </span>
          </div>
        </SheetHeader>

        {/* Form Content - Scrollable */}
        <div className='flex-1 overflow-y-auto px-6 py-4'>
          <div className='space-y-6 pb-6'>
            {/* Page URL */}
            <div className='space-y-2'>
              <Label htmlFor='edit-page-url'>
                Page URL <span className='text-destructive'>*</span>
              </Label>
              <Input
                id='edit-page-url'
                type='url'
                placeholder='https://example.com/page'
                value={pageUrl}
                onChange={(e) => setPageUrl(e.target.value)}
                className='h-12'
              />
            </div>

            {/* Date Tested */}
            <div className='space-y-2'>
              <Label>
                Date Tested <span className='text-destructive'>*</span>
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant='outline'
                    className='w-full h-12 justify-start text-left'
                  >
                    <CalendarIcon className='mr-2 h-4 w-4' />
                    {dateTested ? (
                      format(dateTested, "PPP")
                    ) : (
                      <span>Pick a date</span>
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

            {/* Rating */}
            <div className='space-y-3'>
              <Label>
                Accessibility Rating <span className='text-destructive'>*</span>
              </Label>
              <div className='space-y-2'>
                <div className='flex items-center justify-between text-sm'>
                  <span className='text-muted-foreground'>
                    Rating: {rating[0]}
                  </span>
                  <Badge
                    variant='outline'
                    className={
                      rating[0] === 1
                        ? "bg-red-100 text-red-800 border-red-200"
                        : rating[0] === 2
                        ? "bg-orange-100 text-orange-800 border-orange-200"
                        : rating[0] === 3
                        ? "bg-slate-100 text-slate-700 border-slate-200"
                        : "bg-green-100 text-green-800 border-green-200"
                    }
                  >
                    {ratingLabels[rating[0] - 1]}
                  </Badge>
                </div>
                <Slider
                  value={rating}
                  onValueChange={setRating}
                  min={1}
                  max={4}
                  step={1}
                  className='w-full'
                />
              </div>
            </div>

            {/* Violations */}
            <div className='space-y-2'>
              <Label htmlFor='edit-violations'>Number of Violations</Label>
              <Input
                id='edit-violations'
                type='number'
                min={0}
                value={violations}
                onChange={(e) => {
                  const raw = e.target.value;
                  if (raw === "" || raw === "-") {
                    setViolations(0);
                    return;
                  }
                  const num = parseInt(raw, 10);
                  if (!Number.isNaN(num)) setViolations(Math.max(0, num));
                }}
                onKeyDown={(e) => {
                  if (e.key === "-" || e.key === "e" || e.key === "E") e.preventDefault();
                }}
                className='h-12'
              />
            </div>

            {/* Tester Name */}
            <div className='space-y-2'>
              <Label htmlFor='edit-tester-name'>
                Tester Name <span className='text-destructive'>*</span>
              </Label>
              <Input
                id='edit-tester-name'
                placeholder='e.g., Abel, Carrie, KT, or Devin'
                value={testerName}
                onChange={(e) => setTesterName(e.target.value)}
                className='h-12'
              />
            </div>

            {/* Tester Title */}
            <div className='space-y-2'>
              <Label htmlFor='edit-tester-title'>Tester Title</Label>
              <Input
                id='edit-tester-title'
                placeholder='e.g., Accessibility Specialist'
                value={testerTitle}
                onChange={(e) => setTesterTitle(e.target.value)}
                className='h-12'
              />
            </div>

            {/* Test Tools */}
            <div className='space-y-2'>
              <Label htmlFor='edit-test-tools'>
                Test Tools Used <span className='text-destructive'>*</span>
              </Label>
              <Input
                id='edit-test-tools'
                placeholder='e.g., JAWS, NVDA, axe DevTools'
                value={testTools}
                onChange={(e) => setTestTools(e.target.value)}
                className='h-12'
              />
            </div>

            {/* Browsers */}
            <div className='space-y-3'>
              <Label>
                Browsers Tested <span className='text-destructive'>*</span>
              </Label>
              <div className='grid grid-cols-2 gap-3'>
                {browserOptions.map((browser) => (
                  <div
                    key={browser}
                    className='flex items-center space-x-2 p-3 border rounded-lg hover:bg-muted/50 transition-colors'
                  >
                    <Checkbox
                      id={`edit-browser-${browser}`}
                      checked={selectedBrowsers.includes(browser)}
                      onCheckedChange={() => handleBrowserToggle(browser)}
                    />
                    <Label
                      htmlFor={`edit-browser-${browser}`}
                      className='flex-1 cursor-pointer'
                    >
                      {browser}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div className='space-y-2'>
              <Label htmlFor='edit-notes'>
                Test Notes <span className='text-destructive'>*</span>
              </Label>
              <Textarea
                id='edit-notes'
                placeholder='Provide detailed notes about the test (minimum 20 characters)'
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className='min-h-[120px] resize-none'
              />
              <p className='text-xs text-muted-foreground'>
                {notes.length} characters (minimum 20 required)
              </p>
            </div>

            {/* Separator */}
            <Separator className='my-6' />

            {/* Project Metadata Section */}
            <div className='space-y-4'>
              <div>
                <h4 className='text-brand-blue dark:text-white mb-1'>
                  Project Information
                </h4>
                <p className='text-xs text-muted-foreground'>
                  Optional project metadata for tracking and approval workflow
                </p>
              </div>

              <div className='space-y-2'>
                <Label htmlFor='edit-project-select'>Project</Label>
                <Select
                  value={selectedProjectId}
                  onValueChange={setSelectedProjectId}
                  disabled={isLoadingProjects}
                >
                  <SelectTrigger id='edit-project-select' className='h-10'>
                    <SelectValue
                      placeholder={
                        isLoadingProjects
                          ? "Loading projects..."
                          : "Select a project"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {projects.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className='flex items-center space-x-2 p-3 border rounded-lg bg-muted/30'>
                <Checkbox
                  id='edit-approval-required'
                  checked={approvalRequired}
                  onCheckedChange={(checked) => setApprovalRequired(!!checked)}
                />
                <Label
                  htmlFor='edit-approval-required'
                  className='cursor-pointer flex-1'
                >
                  Approval Required for This Record
                </Label>
              </div>

              {approvalRequired && (
                <div className='space-y-2 pl-4 border-l-2 border-brand-teal/30'>
                  <Label htmlFor='edit-approver-name'>Approver Name</Label>
                  <Input
                    id='edit-approver-name'
                    placeholder='e.g., John Doe'
                    value={approverName}
                    onChange={(e) => setApproverName(e.target.value)}
                    className='h-10'
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className='border-t px-6 py-4 bg-muted/30'>
          <div className='flex gap-3 justify-end'>
            <Button
              variant='outline'
              onClick={onClose}
              className='min-w-[100px]'
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={isSaving}
              className='min-w-[100px] bg-brand-blue hover:bg-brand-blue/90 text-white'
            >
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
