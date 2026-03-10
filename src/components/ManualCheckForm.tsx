import { useState } from "react";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Slider } from "./ui/slider";
import { Checkbox } from "./ui/checkbox";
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
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip";
import { Calendar } from "./ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { ToggleGroup, ToggleGroupItem } from "./ui/toggle-group";
import { CheckCircle2, Calendar as CalendarIcon, Info, X } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { SavedRecordsTable, ManualTestRecord } from "./SavedRecordsTable";
import { JawsImportSection } from "./JawsImportSection";
import { EditManualRecordSheet } from "./EditManualRecordSheet";

// WCAG Criteria grouped by level
const wcagCriteria = {
  A: [
    { id: "1.1.1", name: "Non-text Content" },
    { id: "1.2.1", name: "Audio-only and Video-only (Prerecorded)" },
    { id: "1.2.2", name: "Captions (Prerecorded)" },
    {
      id: "1.2.3",
      name: "Audio Description or Media Alternative (Prerecorded)",
    },
    { id: "1.3.1", name: "Info and Relationships" },
    { id: "1.3.2", name: "Meaningful Sequence" },
    { id: "1.3.3", name: "Sensory Characteristics" },
    { id: "1.4.1", name: "Use of Color" },
    { id: "1.4.2", name: "Audio Control" },
    { id: "2.1.1", name: "Keyboard" },
    { id: "2.1.2", name: "No Keyboard Trap" },
    { id: "2.1.4", name: "Character Key Shortcuts" },
    { id: "2.2.1", name: "Timing Adjustable" },
    { id: "2.2.2", name: "Pause, Stop, Hide" },
    { id: "2.3.1", name: "Three Flashes or Below Threshold" },
    { id: "2.4.1", name: "Bypass Blocks" },
    { id: "2.4.2", name: "Page Titled" },
    { id: "2.4.3", name: "Focus Order" },
    { id: "2.4.4", name: "Link Purpose (In Context)" },
    { id: "2.5.1", name: "Pointer Gestures" },
    { id: "2.5.2", name: "Pointer Cancellation" },
    { id: "2.5.3", name: "Label in Name" },
    { id: "2.5.4", name: "Motion Actuation" },
    { id: "3.1.1", name: "Language of Page" },
    { id: "3.2.1", name: "On Focus" },
    { id: "3.2.2", name: "On Input" },
    { id: "3.2.6", name: "Consistent Help" },
    { id: "3.3.1", name: "Error Identification" },
    { id: "3.3.2", name: "Labels or Instructions" },
    { id: "3.3.7", name: "Redundant Entry" },
    { id: "4.1.1", name: "Parsing" },
    { id: "4.1.2", name: "Name, Role, Value" },
  ],
  AA: [
    { id: "1.2.4", name: "Captions (Live)" },
    { id: "1.2.5", name: "Audio Description (Prerecorded)" },
    { id: "1.3.4", name: "Orientation" },
    { id: "1.3.5", name: "Identify Input Purpose" },
    { id: "1.4.3", name: "Contrast (Minimum)" },
    { id: "1.4.4", name: "Resize Text" },
    { id: "1.4.5", name: "Images of Text" },
    { id: "1.4.10", name: "Reflow" },
    { id: "1.4.11", name: "Non-text Contrast" },
    { id: "1.4.12", name: "Text Spacing" },
    { id: "1.4.13", name: "Content on Hover or Focus" },
    { id: "2.4.5", name: "Multiple Ways" },
    { id: "2.4.6", name: "Headings and Labels" },
    { id: "2.4.7", name: "Focus Visible" },
    { id: "2.4.11", name: "Focus Not Obscured (Minimum)" },
    { id: "2.5.7", name: "Dragging Movements" },
    { id: "2.5.8", name: "Target Size (Minimum)" },
    { id: "3.1.2", name: "Language of Parts" },
    { id: "3.2.3", name: "Consistent Navigation" },
    { id: "3.2.4", name: "Consistent Identification" },
    { id: "3.3.3", name: "Error Suggestion" },
    { id: "3.3.4", name: "Error Prevention (Legal, Financial, Data)" },
    { id: "3.3.8", name: "Accessible Authentication (Minimum)" },
    { id: "4.1.3", name: "Status Messages" },
  ],
  AAA: [
    { id: "1.2.6", name: "Sign Language (Prerecorded)" },
    { id: "1.2.7", name: "Extended Audio Description (Prerecorded)" },
    { id: "1.2.8", name: "Media Alternative (Prerecorded)" },
    { id: "1.2.9", name: "Audio-only (Live)" },
    { id: "1.4.6", name: "Contrast (Enhanced)" },
    { id: "1.4.7", name: "Low or No Background Audio" },
    { id: "1.4.8", name: "Visual Presentation" },
    { id: "1.4.9", name: "Images of Text (No Exception)" },
    { id: "2.1.3", name: "Keyboard (No Exception)" },
    { id: "2.2.3", name: "No Timing" },
    { id: "2.2.4", name: "Interruptions" },
    { id: "2.2.5", name: "Re-authenticating" },
    { id: "2.2.6", name: "Timeouts" },
    { id: "2.3.2", name: "Three Flashes" },
    { id: "2.3.3", name: "Animation from Interactions" },
    { id: "2.4.8", name: "Location" },
    { id: "2.4.9", name: "Link Purpose (Link Only)" },
    { id: "2.4.10", name: "Section Headings" },
    { id: "2.4.12", name: "Focus Not Obscured (Enhanced)" },
    { id: "2.4.13", name: "Focus Appearance" },
    { id: "2.5.5", name: "Target Size (Enhanced)" },
    { id: "2.5.6", name: "Concurrent Input Mechanisms" },
    { id: "3.1.3", name: "Unusual Words" },
    { id: "3.1.4", name: "Abbreviations" },
    { id: "3.1.5", name: "Reading Level" },
    { id: "3.1.6", name: "Pronunciation" },
    { id: "3.2.5", name: "Change on Request" },
    { id: "3.3.5", name: "Help" },
    { id: "3.3.6", name: "Error Prevention (All)" },
    { id: "3.3.9", name: "Accessible Authentication (Enhanced)" },
  ],
};

// Flatten all criteria for the select dropdown
const allCriteria = [
  ...wcagCriteria.A.map((c) => ({ ...c, level: "A" })),
  ...wcagCriteria.AA.map((c) => ({ ...c, level: "AA" })),
  ...wcagCriteria.AAA.map((c) => ({ ...c, level: "AAA" })),
];

const browsers = [
  { id: "chrome", name: "Chrome" },
  { id: "firefox", name: "Firefox" },
  { id: "safari", name: "Safari" },
  { id: "edge", name: "Microsoft Edge" },
  { id: "other", name: "Other" },
];

const ratingLabels = [
  "Critical Failure",
  "Significant Issues",
  "Minor Issues",
  "Good with Minor Gaps",
  "Fully Compliant",
];

export function ManualCheckForm() {
  // Form state
  const [wcagLevelFilter, setWcagLevelFilter] = useState<string>("all");
  const [selectedCriterion, setSelectedCriterion] = useState("");
  const [pageUrl, setPageUrl] = useState("");
  const [dateTested, setDateTested] = useState<Date>();
  const [rating, setRating] = useState([3]);
  const [violations, setViolations] = useState(0);
  const [testerName, setTesterName] = useState("");
  const [testerTitle, setTesterTitle] = useState("");
  const [testTools, setTestTools] = useState("");
  const [selectedBrowsers, setSelectedBrowsers] = useState<string[]>([]);
  const [isEditSheetOpen, setIsEditSheetOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<ManualTestRecord | null>(
    null
  );
  const [notes, setNotes] = useState("");

  // Saved records state
  const [savedRecords, setSavedRecords] = useState<ManualTestRecord[]>([]);

  const selectedCriterionData = allCriteria.find(
    (c) => c.id === selectedCriterion
  );

  const toggleBrowser = (browserId: string) => {
    setSelectedBrowsers((prev) =>
      prev.includes(browserId)
        ? prev.filter((b) => b !== browserId)
        : [...prev, browserId]
    );
  };

  const handleSave = () => {
    // Validation
    if (!selectedCriterion) {
      toast.error("Please select a WCAG criterion");
      return;
    }
    if (!pageUrl) {
      toast.error("Please enter the page URL");
      return;
    }
    if (!dateTested) {
      toast.error("Please select the test date");
      return;
    }
    if (notes.length < 20) {
      toast.error("Please provide detailed notes (minimum 20 characters)");
      return;
    }

    // Create new record
    const newRecord: ManualTestRecord = {
      id: `record-${Date.now()}`,
      criterionId: selectedCriterionData!.id,
      criterionName: selectedCriterionData!.name,
      criterionLevel: selectedCriterionData!.level,
      severity: "minor",
      pageUrl,
      dateTested,
      rating: rating[0],
      violations,
      testerName,
      testerTitle,
      testTools,
      browsers: selectedBrowsers,
      notes,
    };

    // Save to state
    setSavedRecords((prev) => [newRecord, ...prev]);
    toast.success("Manual check record saved successfully!");

    // Reset form
    setSelectedCriterion("");
    setPageUrl("");
    setDateTested(undefined);
    setRating([3]);
    setViolations(0);
    setTesterName("");
    setTesterTitle("");
    setTestTools("");
    setSelectedBrowsers([]);
    setNotes("");
  };

  const handleClearForm = () => {
    setSelectedCriterion("");
    setPageUrl("");
    setDateTested(undefined);
    setRating([3]);
    setViolations(0);
    setTesterName("");
    setTesterTitle("");
    setTestTools("");
    setSelectedBrowsers([]);
    setNotes("");
  };

  const handleDeleteRecord = (id: string) => {
    setSavedRecords((prev) => prev.filter((record) => record.id !== id));
    toast.success("Record deleted successfully");
  };

  const handleEditRecord = (record: ManualTestRecord) => {
    setEditingRecord(record);
    setIsEditSheetOpen(true);
  };

  const handleSaveEdit = (updatedRecord: ManualTestRecord) => {
    setSavedRecords((prev) =>
      prev.map((record) =>
        record.id === updatedRecord.id ? updatedRecord : record
      )
    );
    toast.success("Record updated successfully");
    setIsEditSheetOpen(false);
    setEditingRecord(null);
  };

  const handleCloseEditSheet = () => {
    setIsEditSheetOpen(false);
    setEditingRecord(null);
  };

  return (
    <div className='w-full max-w-7xl mx-auto space-y-12'>
      {/* WCAG Criterion Selector */}
      <div className='mb-6'>
        <Label className='mb-3 block'>Select WCAG Criterion to Test</Label>

        {/* WCAG Level Filter */}
        <div className='mb-4'>
          <Label className='mb-2 block text-sm text-muted-foreground'>
            Filter by WCAG Level
          </Label>
          <ToggleGroup
            type='single'
            value={wcagLevelFilter}
            onValueChange={(value: any) => {
              if (value) setWcagLevelFilter(value);
            }}
            className='justify-start'
          >
            <ToggleGroupItem
              value='all'
              aria-label='Show all levels'
              className='px-6'
            >
              All Levels
            </ToggleGroupItem>
            <ToggleGroupItem
              value='A'
              aria-label='Show level A only'
              className='px-6'
            >
              Level A
            </ToggleGroupItem>
            <ToggleGroupItem
              value='AA'
              aria-label='Show level AA only'
              className='px-6'
            >
              Level AA
            </ToggleGroupItem>
            <ToggleGroupItem
              value='AAA'
              aria-label='Show level AAA only'
              className='px-6'
            >
              Level AAA
            </ToggleGroupItem>
          </ToggleGroup>
        </div>

        <Select value={selectedCriterion} onValueChange={setSelectedCriterion}>
          <SelectTrigger id='criterion-select' className='h-14' aria-label='Select WCAG criterion to test'>
            <SelectValue placeholder='Choose a WCAG success criterion...' />
          </SelectTrigger>
          <SelectContent>
            {(wcagLevelFilter === "all" || wcagLevelFilter === "A") && (
              <SelectGroup>
                <SelectLabel className='text-brand-blue'>Level A</SelectLabel>
                {wcagCriteria.A.map((criterion) => (
                  <SelectItem key={criterion.id} value={criterion.id}>
                    <div className='flex items-center gap-2'>
                      <Badge variant='secondary' className='text-xs'>
                        {criterion.id}
                      </Badge>
                      <span>{criterion.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectGroup>
            )}
            {(wcagLevelFilter === "all" || wcagLevelFilter === "AA") && (
              <SelectGroup>
                <SelectLabel className='text-brand-blue'>Level AA</SelectLabel>
                {wcagCriteria.AA.map((criterion) => (
                  <SelectItem key={criterion.id} value={criterion.id}>
                    <div className='flex items-center gap-2'>
                      <Badge variant='secondary' className='text-xs'>
                        {criterion.id}
                      </Badge>
                      <span>{criterion.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectGroup>
            )}
            {(wcagLevelFilter === "all" || wcagLevelFilter === "AAA") && (
              <SelectGroup>
                <SelectLabel className='text-brand-blue'>Level AAA</SelectLabel>
                {wcagCriteria.AAA.map((criterion) => (
                  <SelectItem key={criterion.id} value={criterion.id}>
                    <div className='flex items-center gap-2'>
                      <Badge variant='secondary' className='text-xs'>
                        {criterion.id}
                      </Badge>
                      <span>{criterion.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectGroup>
            )}
          </SelectContent>
        </Select>
      </div>

      {/* Criterion Information Panel */}
      {selectedCriterionData && (
        <div className='mb-6 border rounded-lg p-4 bg-muted/20'>
          <div className='flex items-start justify-between mb-3'>
            <div>
              <div className='flex items-center gap-2 mb-2'>
                <h3 className='text-brand-blue'>
                  {selectedCriterionData.id} - {selectedCriterionData.name}
                </h3>
                <Badge variant='secondary'>
                  Level {selectedCriterionData.level}
                </Badge>
              </div>
              <p className='text-sm text-muted-foreground'>
                Review the WCAG guidelines for this criterion and document your
                testing results below
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Page Under Test Details */}
      <div className='mb-6 border rounded-lg p-6 bg-white'>
        <h3 className='text-brand-blue mb-4'>Page Under Test</h3>
        <div className='grid md:grid-cols-2 gap-4'>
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
              className='h-12'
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
                  className='w-full h-12 justify-start text-left border-2'
                  aria-label='Select date tested'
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
                    <p>Count of instances where this criterion was violated</p>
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
                const raw = e.target.value;
                if (raw === "" || raw === "-") {
                  setViolations(0);
                  return;
                }
                const num = parseInt(raw, 10);
                if (!Number.isNaN(num)) setViolations(Math.max(0, num));
              }}
              onKeyDown={(e) => {
                if (e.key === "-" || e.key === "e" || e.key === "E")
                  e.preventDefault();
              }}
              className='h-12'
            />
          </div>

          {/* Compliance Rating Slider */}
          <div className='md:col-span-2'>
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
                max={5}
                step={1}
                value={rating}
                onValueChange={setRating}
                className='mb-2'
              />
              <div className='flex justify-between text-xs text-muted-foreground mt-2'>
                <span>1 - Fail</span>
                <span>2</span>
                <span>3</span>
                <span>4</span>
                <span>5 - Pass</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Test Environment Details */}
      <div className='mb-6 border rounded-lg p-6 bg-white'>
        <h3 className='text-brand-blue mb-4'>Test Environment</h3>
        <div className='grid md:grid-cols-2 gap-4'>
          {/* Tester Name */}
          <div>
            <Label htmlFor='tester-name' className='mb-2 block'>
              Tester Name
            </Label>
            <Input
              id='tester-name'
              type='text'
              placeholder='Your name'
              value={testerName}
              onChange={(e) => setTesterName(e.target.value)}
              className='h-12'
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
              className='h-12'
            />
          </div>

          {/* Test Tools Used */}
          <div className='md:col-span-2'>
            <Label htmlFor='test-tools' className='mb-2 block'>
              Test Tools Used
            </Label>
            <Input
              id='test-tools'
              type='text'
              placeholder='e.g., JAWS, NVDA, Color Contrast Analyzer, axe DevTools'
              value={testTools}
              onChange={(e) => setTestTools(e.target.value)}
              className='h-12'
            />
          </div>

          {/* Test Browsers */}
          <div className='md:col-span-2'>
            <Label className='mb-3 block'>Test Browser(s) Used</Label>
            <div className='flex flex-wrap gap-4'>
              {browsers.map((browser) => (
                <div key={browser.id} className='flex items-center space-x-2'>
                  <Checkbox
                    id={browser.id}
                    checked={selectedBrowsers.includes(browser.id)}
                    onCheckedChange={() => toggleBrowser(browser.id)}
                    aria-label={`Select ${browser.name}`}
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

      {/* Notes & Evidence */}
      <div className='mb-8'>
        <Label htmlFor='notes' className='mb-2 block flex items-center gap-2'>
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
          className='min-h-[150px]'
        />
        <div className='mt-2 text-sm text-muted-foreground'>
          {notes.length} characters
        </div>
      </div>

      {/* Form Section */}
      <div className='max-w-4xl mx-auto'>
        {/* Action Buttons */}
        <div className='flex gap-3'>
          <Button
            onClick={handleSave}
            className='flex-1 h-14 bg-action hover:bg-action/90 text-action-foreground'
            aria-label='Save manual record'
          >
            <CheckCircle2 className='w-5 h-5 mr-2' />
            Save Manual Record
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
      </div>

      {/* Saved Records Table */}
      <div className='w-full'>
        <SavedRecordsTable
          records={savedRecords}
          onDeleteRecord={handleDeleteRecord}
          onEditRecord={handleEditRecord}
        />
      </div>

      {/* JAWS Import Section - Only shows after table */}
      {savedRecords.length > 0 && (
        <div className='w-full'>
          <JawsImportSection />
        </div>
      )}

      {/* Edit Record Sheet */}
      <EditManualRecordSheet
        record={editingRecord}
        isOpen={isEditSheetOpen}
        onClose={handleCloseEditSheet}
        onSave={handleSaveEdit}
      />
    </div>
  );
}
