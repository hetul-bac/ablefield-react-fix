import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Alert, AlertDescription } from "./ui/alert";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./ui/accordion";
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  Keyboard,
  MousePointer,
  Eye,
  Focus,
  RefreshCw,
  Upload,
  Download,
  FileText,
  CheckSquare,
  Square,
  Users,
  FileCheck,
  Edit3,
  Combine,
  CheckCheck,
  Trash2,
} from "lucide-react";
import { showSuccessToast, showErrorToast } from "../lib/toast-notifications";
import { BackToTopButton } from "./BackToTopButton";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "./ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Checkbox } from "./ui/checkbox";

interface AuditResult {
  id: string;
  category: string;
  test: string;
  status: "pass" | "fail" | "warning" | "untested";
  description: string;
  wcagCriteria: string[];
  howToTest: string;
  remediation?: string;
  projectName?: string;
  assignedGroup?: string;
  approver?: string;
  notes?: string;
  testedDate?: string;
}

// Manual testing checks - Only tests that truly require human judgment (14% of WCAG)
const initialAuditResults: AuditResult[] = [
  // Keyboard Navigation Tests (3 items)
  {
    id: "kb-1",
    category: "Keyboard Navigation",
    test: "Logical Tab Order",
    status: "untested",
    description:
      "Tab order follows visual layout and makes logical sense to users",
    wcagCriteria: ["2.4.3 Focus Order"],
    howToTest:
      "Press Tab repeatedly through all interactive elements. Verify the focus moves in a logical, predictable order that matches the visual layout and makes sense contextually.",
  },
  {
    id: "kb-2",
    category: "Keyboard Navigation",
    test: "Modal Focus Management",
    status: "untested",
    description:
      "Focus is trapped within modals and returns to trigger on close",
    wcagCriteria: ["2.4.3 Focus Order"],
    howToTest:
      "Open dialogs/modals. Focus should move to the modal and be trapped within it (Tab doesn't leave modal). On close, focus returns to the element that opened it.",
  },
  {
    id: "kb-3",
    category: "Keyboard Navigation",
    test: "Skip Navigation Functionality",
    status: "untested",
    description: "Skip links actually work and are useful for keyboard users",
    wcagCriteria: ["2.4.1 Bypass Blocks"],
    howToTest:
      "Press Tab when page loads. A 'Skip to main content' link should appear and actually skip repetitive navigation when activated.",
  },

  // Screen Reader Tests (4 items)
  {
    id: "sr-1",
    category: "Screen Reader",
    test: "Meaningful Alt Text Quality",
    status: "untested",
    description:
      "Image alt text is contextually meaningful, not just descriptive",
    wcagCriteria: ["1.1.1 Non-text Content"],
    howToTest:
      "Use a screen reader (NVDA, JAWS, VoiceOver) to navigate images. Alt text should convey the same information/function as the image in context, not just describe what's visible.",
  },
  {
    id: "sr-2",
    category: "Screen Reader",
    test: "Live Region Announcements",
    status: "untested",
    description: "Dynamic content changes are appropriately announced",
    wcagCriteria: ["4.1.3 Status Messages"],
    howToTest:
      "Trigger actions that update content dynamically (form validation, notifications, loading states). Screen reader should announce changes at appropriate times without being intrusive.",
  },
  {
    id: "sr-3",
    category: "Screen Reader",
    test: "Meaningful Heading Structure",
    status: "untested",
    description: "Heading hierarchy makes sense and aids navigation",
    wcagCriteria: ["1.3.1 Info and Relationships", "2.4.6 Headings and Labels"],
    howToTest:
      "Use screen reader heading navigation (H key). Verify headings create a logical outline of the page that makes sense when read in sequence.",
  },
  {
    id: "sr-4",
    category: "Screen Reader",
    test: "Form Error Clarity",
    status: "untested",
    description: "Error messages are clear, specific, and helpful",
    wcagCriteria: ["3.3.1 Error Identification", "3.3.3 Error Suggestion"],
    howToTest:
      "Submit forms with errors. Verify screen reader users understand what went wrong and how to fix it. Errors should be specific, not generic.",
  },

  // Visual & Content Tests (3 items)
  {
    id: "vis-1",
    category: "Visual & Content",
    test: "Meaningful Link Text",
    status: "untested",
    description: "Link text makes sense out of context (avoid 'click here')",
    wcagCriteria: ["2.4.4 Link Purpose (in Context)"],
    howToTest:
      "Navigate links with screen reader's link list feature. Each link should make sense on its own without surrounding context. Avoid generic text like 'click here', 'read more'.",
  },
  {
    id: "vis-2",
    category: "Visual & Content",
    test: "Color is Not Sole Indicator",
    status: "untested",
    description: "Information conveyed by color also uses text/icons/patterns",
    wcagCriteria: ["1.4.1 Use of Color"],
    howToTest:
      "Look for instances where color alone conveys information (red=error, green=success, required fields). Verify there are additional indicators (icons, text, patterns, labels).",
  },
  {
    id: "vis-3",
    category: "Visual & Content",
    test: "Content Remains Usable on Zoom",
    status: "untested",
    description: "Page remains functional and readable at 200% zoom",
    wcagCriteria: ["1.4.4 Resize Text", "1.4.10 Reflow"],
    howToTest:
      "Zoom browser to 200%. Verify all content is readable, no text is cut off, functionality remains intact, and no horizontal scrolling is required (on desktop).",
  },

  // Interactive Elements (3 items)
  {
    id: "int-1",
    category: "Interactive Elements",
    test: "Button vs Link Semantics",
    status: "untested",
    description: "Buttons trigger actions, links navigate (correct usage)",
    wcagCriteria: ["4.1.2 Name, Role, Value"],
    howToTest:
      "Inspect elements that look clickable. Elements that navigate to new pages/sections should be <a> tags, those that trigger actions (submit, toggle, delete) should be <button> tags.",
  },
  {
    id: "int-2",
    category: "Interactive Elements",
    test: "Form Label Association",
    status: "untested",
    description: "All form inputs have properly associated labels",
    wcagCriteria: [
      "3.3.2 Labels or Instructions",
      "1.3.1 Info and Relationships",
    ],
    howToTest:
      "Click on form labels - they should focus the associated input. Use screen reader to verify every input has a meaningful, programmatically associated label (not just visual text nearby).",
  },
  {
    id: "int-3",
    category: "Interactive Elements",
    test: "Timeout Warnings",
    status: "untested",
    description: "Users are warned before timeouts and can extend time",
    wcagCriteria: ["2.2.1 Timing Adjustable", "2.2.6 Timeouts"],
    howToTest:
      "If the application has session timeouts, verify users are warned in advance and given option to extend time. Critical: timeout warnings must be keyboard accessible and screen reader friendly.",
  },
];

export function AccessibilityAuditPage() {
  const [auditResults, setAuditResults] =
    useState<AuditResult[]>(initialAuditResults);
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const auditRef = useRef<HTMLDivElement>(null);

  // Bulk selection state
  const [selectedTests, setSelectedTests] = useState<string[]>([]);

  // Edit dialog state
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingTest, setEditingTest] = useState<AuditResult | null>(null);

  // JAWS import state
  const [isJawsImportOpen, setIsJawsImportOpen] = useState(false);
  const [jawsFile, setJawsFile] = useState<File | null>(null);
  const [jawsImportStatus, setJawsImportStatus] = useState<
    "idle" | "importing" | "success" | "error"
  >("idle");

  // Unified report state
  const [isUnifiedReportOpen, setIsUnifiedReportOpen] = useState(false);
  const [reportIncludes, setReportIncludes] = useState({
    automated: true,
    manual: true,
    jaws: false,
  });
  const [reportFormat, setReportFormat] = useState("pdf");
  const [reportMetadata, setReportMetadata] = useState({
    projectName: "",
    reportTitle: "Accessibility Compliance Report",
    companyName: "",
    author: "",
    includeExecutiveSummary: true,
    includeRemediation: true,
    includeScreenshots: false,
  });

  // Categories for filtering
  const categories = [
    "all",
    ...Array.from(new Set(auditResults.map((r) => r.category))),
  ];

  // Filter results
  const filteredResults = auditResults.filter((result) => {
    const categoryMatch =
      filterCategory === "all" || result.category === filterCategory;
    const statusMatch =
      filterStatus === "all" || result.status === filterStatus;
    return categoryMatch && statusMatch;
  });

  // Bulk selection handlers
  const toggleSelectTest = (testId: string) => {
    setSelectedTests((prev) =>
      prev.includes(testId)
        ? prev.filter((id) => id !== testId)
        : [...prev, testId]
    );
  };

  const selectAllVisible = () => {
    const visibleIds = filteredResults.map((r) => r.id);
    setSelectedTests(visibleIds);
  };

  const deselectAll = () => {
    setSelectedTests([]);
  };

  const bulkUpdateStatus = (
    status: "pass" | "fail" | "warning" | "untested"
  ) => {
    if (selectedTests.length === 0) {
      showErrorToast("No tests selected");
      return;
    }

    setAuditResults((prev) =>
      prev.map((result) =>
        selectedTests.includes(result.id)
          ? { ...result, status, testedDate: new Date().toISOString() }
          : result
      )
    );

    showSuccessToast(
      `Updated ${selectedTests.length} test${
        selectedTests.length > 1 ? "s" : ""
      } to ${status}`
    );
    deselectAll();
  };

  // Bulk delete handler
  const bulkDeleteTests = () => {
    if (selectedTests.length === 0) {
      showErrorToast("No tests selected");
      return;
    }

    const deleteCount = selectedTests.length;

    setAuditResults((prev) =>
      prev.filter((result) => !selectedTests.includes(result.id))
    );

    showSuccessToast(
      `Deleted ${deleteCount} test record${deleteCount > 1 ? "s" : ""}`
    );
    deselectAll();
  };

  // Update result status
  const updateStatus = (
    id: string,
    status: "pass" | "fail" | "warning" | "untested"
  ) => {
    setAuditResults((prev) =>
      prev.map((result) =>
        result.id === id
          ? { ...result, status, testedDate: new Date().toISOString() }
          : result
      )
    );

    // Show toast notification
    const result = auditResults.find((r) => r.id === id);
    if (result) {
      if (status === "pass") {
        showSuccessToast(`✓ ${result.test} - Passed`);
      } else if (status === "fail") {
        showErrorToast(`✗ ${result.test} - Failed`);
      }
    }
  };

  // Edit test record
  const openEditDialog = (test: AuditResult) => {
    setEditingTest(test);
    setIsEditDialogOpen(true);
  };

  const saveTestRecord = () => {
    if (!editingTest) return;

    setAuditResults((prev) =>
      prev.map((result) =>
        result.id === editingTest.id ? { ...result, ...editingTest } : result
      )
    );

    showSuccessToast("Test record updated successfully");
    setIsEditDialogOpen(false);
    setEditingTest(null);
  };

  // JAWS import handlers
  const handleJawsFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setJawsFile(file);
    }
  };

  const importJawsReport = () => {
    if (!jawsFile) {
      showErrorToast("Please select a JAWS report file");
      return;
    }

    setJawsImportStatus("importing");

    // Simulate import process
    setTimeout(() => {
      setJawsImportStatus("success");

      // Update some test results with imported data
      const updatedCount = auditResults.filter(
        (r) => r.category === "Screen Reader"
      ).length;

      setAuditResults((prev) =>
        prev.map((result) => {
          if (result.category === "Screen Reader") {
            return {
              ...result,
              status: Math.random() > 0.5 ? "pass" : "warning",
              notes: `Imported from JAWS report: ${jawsFile.name}`,
              testedDate: new Date().toISOString(),
            };
          }
          return result;
        })
      );

      // Enhanced success notification with detailed info and actions
      showSuccessToast("JAWS report imported successfully!", {
        description: `${updatedCount} screen reader tests updated. Report saved to /reports/jaws/${jawsFile.name}`,
        duration: 6000,
      });

      setTimeout(() => {
        setIsJawsImportOpen(false);
        setJawsFile(null);
        setJawsImportStatus("idle");
      }, 2000);
    }, 2000);
  };

  // Unified report generator
  const generateUnifiedReport = () => {
    const includedSections = [];
    if (reportIncludes.automated)
      includedSections.push("Automated Tests (86 checks)");
    if (reportIncludes.manual)
      includedSections.push(`Manual Tests (${auditResults.length} checks)`);
    if (reportIncludes.jaws) includedSections.push("JAWS Screen Reader Tests");

    if (includedSections.length === 0) {
      showErrorToast("Please select at least one report section");
      return;
    }

    showSuccessToast("Generating unified report...", {
      description: `Including: ${includedSections.join(", ")}`,
    });

    // Simulate report generation
    setTimeout(() => {
      const fileName = `accessibility-report-${new Date().getTime()}.${reportFormat}`;
      showSuccessToast(`Report generated: ${fileName}`, {
        description: `Format: ${reportFormat.toUpperCase()} • Sections: ${
          includedSections.length
        }`,
      });
      setIsUnifiedReportOpen(false);
    }, 1500);
  };

  // Calculate stats
  const stats = {
    total: auditResults.length,
    pass: auditResults.filter((r) => r.status === "pass").length,
    fail: auditResults.filter((r) => r.status === "fail").length,
    warning: auditResults.filter((r) => r.status === "warning").length,
    untested: auditResults.filter((r) => r.status === "untested").length,
  };

  const completionPercentage = Math.round(
    ((stats.total - stats.untested) / stats.total) * 100
  );

  // Status icon and color
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pass":
        return <CheckCircle2 className='w-5 h-5 text-green-600' />;
      case "fail":
        return <XCircle className='w-5 h-5 text-red-600' />;
      case "warning":
        return <AlertCircle className='w-5 h-5 text-amber-600' />;
      default:
        return <div className='w-5 h-5 rounded-full border-2 border-muted' />;
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "pass":
        return "bg-green-100 text-green-700";
      case "fail":
        return "bg-red-100 text-red-700";
      case "warning":
        return "bg-amber-100 text-amber-700";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Keyboard Navigation":
        return <Keyboard className='w-5 h-5 text-brand-blue' />;
      case "Focus Management":
        return <Focus className='w-5 h-5 text-brand-teal' />;
      case "Screen Reader":
        return <Eye className='w-5 h-5 text-purple-600' />;
      case "Interactive Elements":
        return <MousePointer className='w-5 h-5 text-amber-600' />;
      default:
        return null;
    }
  };

  // Reset all tests
  const resetAllTests = () => {
    setAuditResults(initialAuditResults);
    setSelectedTests([]);
    showSuccessToast("All test results have been reset");
  };

  return (
    <div className='space-y-6' ref={auditRef}>
      {/* Page Header */}
      <Alert className='bg-blue-50 border-brand-blue/20'>
        <AlertCircle className='h-4 w-4 text-brand-blue' />
        <AlertDescription className='text-brand-blue'>
          <strong>Manual Accessibility Audit</strong> - This tool helps you
          systematically test keyboard navigation, focus management, and screen
          reader compatibility. Follow the instructions for each test and mark
          the results. Only 13 checks require manual testing (14% of WCAG) - the
          other 86 checks (86%) are automated.
        </AlertDescription>
      </Alert>

      {/* Stats Overview */}
      <div className='grid grid-cols-2 md:grid-cols-5 gap-4'>
        <Card className='bg-card border-border'>
          <CardContent className='pt-6'>
            <div className='text-center'>
              <div className='text-2xl text-brand-blue'>{stats.total}</div>
              <div className='text-sm text-muted-foreground mt-1'>
                Total Tests
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className='bg-card border-green-200'>
          <CardContent className='pt-6'>
            <div className='text-center'>
              <div className='text-2xl text-green-600'>{stats.pass}</div>
              <div className='text-sm text-muted-foreground mt-1'>Passed</div>
            </div>
          </CardContent>
        </Card>

        <Card className='bg-card border-red-200'>
          <CardContent className='pt-6'>
            <div className='text-center'>
              <div className='text-2xl text-red-600'>{stats.fail}</div>
              <div className='text-sm text-muted-foreground mt-1'>Failed</div>
            </div>
          </CardContent>
        </Card>

        <Card className='bg-card border-amber-200'>
          <CardContent className='pt-6'>
            <div className='text-center'>
              <div className='text-2xl text-amber-600'>{stats.warning}</div>
              <div className='text-sm text-muted-foreground mt-1'>Warnings</div>
            </div>
          </CardContent>
        </Card>

        <Card className='bg-card border-border'>
          <CardContent className='pt-6'>
            <div className='text-center'>
              <div className='text-2xl text-brand-teal'>
                {completionPercentage}%
              </div>
              <div className='text-sm text-muted-foreground mt-1'>Complete</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Action Bar */}
      <Card className='bg-card border-border'>
        <CardContent className='pt-6'>
          <div className='flex flex-wrap gap-3'>
            <Button
              variant='outline'
              size='sm'
              onClick={() => setIsJawsImportOpen(true)}
              className='gap-2 text-brand-teal hover:text-brand-blue hover:border-brand-blue'
            >
              <Upload className='w-4 h-4' />
              Import JAWS Report
            </Button>

            <Button
              variant='outline'
              size='sm'
              onClick={() => setIsUnifiedReportOpen(true)}
              className='gap-2 text-brand-teal hover:text-brand-blue hover:border-brand-blue'
            >
              <Combine className='w-4 h-4' />
              Generate Unified Report
            </Button>

            <Button
              variant='outline'
              size='sm'
              onClick={resetAllTests}
              className='gap-2 text-brand-teal hover:text-brand-blue hover:border-brand-blue'
            >
              <RefreshCw className='w-4 h-4' />
              Reset All Tests
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Bulk Selection Actions */}
      {selectedTests.length > 0 && (
        <Card className='bg-blue-50 border-brand-blue'>
          <CardContent className='pt-6'>
            <div className='flex flex-wrap items-center justify-between gap-4'>
              <div className='flex items-center gap-2'>
                <CheckSquare className='w-5 h-5 text-brand-blue' />
                <span className='text-brand-blue'>
                  {selectedTests.length} test
                  {selectedTests.length > 1 ? "s" : ""} selected
                </span>
              </div>
              <div className='flex flex-wrap gap-2'>
                <Button
                  size='sm'
                  variant='outline'
                  onClick={() => bulkUpdateStatus("pass")}
                  className='bg-green-600 text-white hover:bg-green-700 border-green-600'
                >
                  <CheckCircle2 className='w-4 h-4 mr-1' />
                  Mark as Pass
                </Button>
                <Button
                  size='sm'
                  variant='outline'
                  onClick={() => bulkUpdateStatus("fail")}
                  className='bg-red-600 text-white hover:bg-red-700 border-red-600'
                >
                  <XCircle className='w-4 h-4 mr-1' />
                  Mark as Fail
                </Button>
                <Button
                  size='sm'
                  variant='outline'
                  onClick={() => bulkUpdateStatus("warning")}
                  className='bg-amber-600 text-white hover:bg-amber-700 border-amber-600'
                >
                  <AlertCircle className='w-4 h-4 mr-1' />
                  Mark as Warning
                </Button>
                <Button
                  size='sm'
                  variant='outline'
                  onClick={deselectAll}
                  className='hover:bg-muted'
                >
                  Deselect All
                </Button>
                <Button
                  size='sm'
                  variant='outline'
                  onClick={bulkDeleteTests}
                  className='bg-red-600 text-white hover:bg-red-700 border-red-600'
                >
                  <Trash2 className='w-4 h-4 mr-1' />
                  Delete
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters and Tests */}
      <Card className='bg-card border-border'>
        <CardHeader className='border-b'>
          <div className='flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4'>
            <CardTitle className='text-brand-blue'>
              Manual Audit Tests
            </CardTitle>
            <div className='flex gap-2'>
              <Button
                variant='outline'
                size='sm'
                onClick={selectAllVisible}
                className='gap-2 text-brand-teal hover:text-brand-blue hover:border-brand-blue'
              >
                <CheckCheck className='w-4 h-4' />
                Select All Visible
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className='pt-6'>
          {/* Filter Options */}
          <div className='flex flex-wrap gap-3 mb-6'>
            <div className='flex gap-2'>
              <span className='text-sm text-muted-foreground self-center'>
                Category:
              </span>
              {categories.map((category) => (
                <Badge
                  key={category}
                  variant={filterCategory === category ? "default" : "outline"}
                  className={`cursor-pointer ${
                    filterCategory === category
                      ? "bg-brand-blue hover:bg-brand-blue/90"
                      : "hover:bg-brand-blue/10"
                  }`}
                  onClick={() => setFilterCategory(category)}
                >
                  {category === "all" ? "All" : category}
                </Badge>
              ))}
            </div>
          </div>

          <div className='flex flex-wrap gap-3 mb-6'>
            <div className='flex gap-2'>
              <span className='text-sm text-muted-foreground self-center'>
                Status:
              </span>
              {["all", "pass", "fail", "warning", "untested"].map((status) => (
                <Badge
                  key={status}
                  variant={filterStatus === status ? "default" : "outline"}
                  className={`cursor-pointer ${
                    filterStatus === status
                      ? "bg-brand-blue hover:bg-brand-blue/90"
                      : "hover:bg-brand-blue/10"
                  }`}
                  onClick={() => setFilterStatus(status)}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </Badge>
              ))}
            </div>
          </div>

          {/* Test Results */}
          <Accordion type='multiple' className='space-y-3'>
            {filteredResults.map((result) => (
              <AccordionItem
                key={result.id}
                value={result.id}
                className='bg-card border border-border rounded-lg overflow-hidden'
              >
                <AccordionTrigger className='px-4 py-4 hover:bg-muted/30 hover:no-underline'>
                  <div className='flex items-center gap-3 w-full'>
                    {/* Checkbox for bulk selection */}
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSelectTest(result.id);
                      }}
                    >
                      {selectedTests.includes(result.id) ? (
                        <CheckSquare className='w-5 h-5 text-brand-blue' />
                      ) : (
                        <Square className='w-5 h-5 text-muted-foreground' />
                      )}
                    </div>
                    {getStatusIcon(result.status)}
                    <div className='flex items-center gap-2 flex-1 text-left'>
                      {getCategoryIcon(result.category)}
                      <span className='text-brand-blue'>{result.test}</span>
                    </div>
                    <Badge
                      variant='secondary'
                      className={`${getStatusBadgeClass(
                        result.status
                      )} text-xs`}
                    >
                      {result.status}
                    </Badge>
                  </div>
                </AccordionTrigger>
                <AccordionContent className='px-4 pb-4 pt-2 bg-muted/10'>
                  <div className='space-y-4'>
                    {/* Description */}
                    <div>
                      <h4 className='text-sm text-brand-blue dark:text-white mb-1'>
                        Description
                      </h4>
                      <p className='text-sm'>{result.description}</p>
                    </div>

                    {/* WCAG Criteria */}
                    <div>
                      <h4 className='text-sm text-brand-blue dark:text-white mb-2'>
                        WCAG Criteria
                      </h4>
                      <div className='flex flex-wrap gap-2'>
                        {result.wcagCriteria.map((criterion, index) => (
                          <Badge
                            key={index}
                            variant='secondary'
                            className='text-xs bg-muted'
                          >
                            {criterion}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* How to Test */}
                    <div>
                      <h4 className='text-sm text-brand-blue dark:text-white mb-1'>
                        How to Test
                      </h4>
                      <p className='text-sm bg-card border border-border rounded-lg p-3'>
                        {result.howToTest}
                      </p>
                    </div>

                    {/* Project Info (if available) */}
                    {(result.projectName ||
                      result.assignedGroup ||
                      result.approver) && (
                      <div className='bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3'>
                        <div className='grid grid-cols-1 md:grid-cols-3 gap-3 text-sm'>
                          {result.projectName && (
                            <div>
                              <span className='text-muted-foreground'>
                                Project:
                              </span>{" "}
                              <span className='text-brand-blue'>
                                {result.projectName}
                              </span>
                            </div>
                          )}
                          {result.assignedGroup && (
                            <div>
                              <span className='text-muted-foreground'>
                                Group:
                              </span>{" "}
                              <span className='text-brand-blue'>
                                {result.assignedGroup}
                              </span>
                            </div>
                          )}
                          {result.approver && (
                            <div>
                              <span className='text-muted-foreground'>
                                Approver:
                              </span>{" "}
                              <span className='text-brand-blue'>
                                {result.approver}
                              </span>
                            </div>
                          )}
                        </div>
                        {result.notes && (
                          <div className='mt-2 text-sm'>
                            <span className='text-muted-foreground'>
                              Notes:
                            </span>{" "}
                            <span>{result.notes}</span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className='flex flex-wrap gap-2'>
                      <Button
                        size='sm'
                        variant={
                          result.status === "pass" ? "default" : "outline"
                        }
                        onClick={() => updateStatus(result.id, "pass")}
                        className={
                          result.status === "pass"
                            ? "bg-green-600 hover:bg-green-700"
                            : "hover:bg-green-50 hover:border-green-600 hover:text-green-600"
                        }
                      >
                        <CheckCircle2 className='w-4 h-4 mr-1' />
                        Pass
                      </Button>
                      <Button
                        size='sm'
                        variant={
                          result.status === "fail" ? "default" : "outline"
                        }
                        onClick={() => updateStatus(result.id, "fail")}
                        className={
                          result.status === "fail"
                            ? "bg-red-600 hover:bg-red-700"
                            : "hover:bg-red-50 hover:border-red-600 hover:text-red-600"
                        }
                      >
                        <XCircle className='w-4 h-4 mr-1' />
                        Fail
                      </Button>
                      <Button
                        size='sm'
                        variant={
                          result.status === "warning" ? "default" : "outline"
                        }
                        onClick={() => updateStatus(result.id, "warning")}
                        className={
                          result.status === "warning"
                            ? "bg-amber-600 hover:bg-amber-700"
                            : "hover:bg-amber-50 hover:border-amber-600 hover:text-amber-600"
                        }
                      >
                        <AlertCircle className='w-4 h-4 mr-1' />
                        Warning
                      </Button>
                      <Button
                        size='sm'
                        variant='outline'
                        onClick={() => updateStatus(result.id, "untested")}
                        className='hover:bg-muted'
                      >
                        Reset
                      </Button>
                      <Button
                        size='sm'
                        variant='outline'
                        onClick={() => openEditDialog(result)}
                        className='gap-2 hover:bg-blue-50 hover:border-brand-blue hover:text-brand-blue'
                      >
                        <Edit3 className='w-4 h-4' />
                        Edit Record
                      </Button>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          {filteredResults.length === 0 && (
            <div className='text-center py-12 text-muted-foreground'>
              <p>No tests match the current filters</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Testing Resources */}
      <Card className='bg-card border-border'>
        <CardHeader className='border-b'>
          <CardTitle className='text-brand-blue'>Testing Resources</CardTitle>
        </CardHeader>
        <CardContent className='pt-6'>
          <div className='space-y-4'>
            <div>
              <h4 className='text-brand-blue dark:text-white mb-2'>
                Screen Reader Testing
              </h4>
              <ul className='list-disc list-inside space-y-1 text-sm'>
                <li>
                  <strong>NVDA (Windows):</strong> Free, open-source screen
                  reader -{" "}
                  <a
                    href='https://www.nvaccess.org/'
                    target='_blank'
                    rel='noopener noreferrer'
                    className='text-brand-teal hover:underline'
                  >
                    Download NVDA
                  </a>
                </li>
                <li>
                  <strong>JAWS (Windows):</strong> Professional screen reader
                  with free demo
                </li>
                <li>
                  <strong>VoiceOver (Mac/iOS):</strong> Built-in screen reader
                  (Cmd+F5 to enable)
                </li>
                <li>
                  <strong>TalkBack (Android):</strong> Built-in screen reader
                </li>
              </ul>
            </div>

            <div>
              <h4 className='text-brand-blue dark:text-white mb-2'>
                Keyboard Navigation Keys
              </h4>
              <div className='grid grid-cols-1 md:grid-cols-2 gap-3 text-sm'>
                <div className='bg-muted/20 rounded-lg p-3'>
                  <strong>Tab</strong> - Navigate forward through interactive
                  elements
                </div>
                <div className='bg-muted/20 rounded-lg p-3'>
                  <strong>Shift + Tab</strong> - Navigate backward
                </div>
                <div className='bg-muted/20 rounded-lg p-3'>
                  <strong>Enter</strong> - Activate buttons and links
                </div>
                <div className='bg-muted/20 rounded-lg p-3'>
                  <strong>Space</strong> - Activate buttons and toggle
                  checkboxes
                </div>
                <div className='bg-muted/20 rounded-lg p-3'>
                  <strong>Arrow Keys</strong> - Navigate within components
                  (menus, radios)
                </div>
                <div className='bg-muted/20 rounded-lg p-3'>
                  <strong>Escape</strong> - Close dialogs and dropdowns
                </div>
              </div>
            </div>

            <div>
              <h4 className='text-brand-blue dark:text-white mb-2'>
                Browser Extensions
              </h4>
              <ul className='list-disc list-inside space-y-1 text-sm'>
                <li>
                  <strong>axe DevTools:</strong> Automated accessibility testing
                </li>
                <li>
                  <strong>WAVE:</strong> Visual accessibility evaluation tool
                </li>
                <li>
                  <strong>Accessibility Insights:</strong> Microsoft's testing
                  toolkit
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Edit Test Record Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className='sm:max-w-[600px]'>
          <DialogHeader>
            <DialogTitle className='text-brand-blue'>
              Edit Manual Test Record
            </DialogTitle>
            <DialogDescription>
              Add project details, assignment, and approval information
            </DialogDescription>
          </DialogHeader>
          {editingTest && (
            <div className='space-y-4 py-4'>
              <div className='space-y-2'>
                <Label htmlFor='test-name'>Test Name</Label>
                <Input
                  id='test-name'
                  value={editingTest.test}
                  disabled
                  className='bg-muted'
                />
              </div>

              <div className='space-y-2'>
                <Label htmlFor='project-name'>Project Name</Label>
                <Input
                  id='project-name'
                  placeholder='Enter project name (single word)'
                  value={editingTest.projectName || ""}
                  onChange={(e) =>
                    setEditingTest({
                      ...editingTest,
                      projectName: e.target.value.replace(/\s/g, ""),
                    })
                  }
                />
              </div>

              <div className='space-y-2'>
                <Label htmlFor='approver'>Approver</Label>
                <Select
                  value={editingTest.approver || ""}
                  onValueChange={(value) =>
                    setEditingTest({ ...editingTest, approver: value })
                  }
                >
                  <SelectTrigger id='approver'>
                    <SelectValue placeholder='Select approver' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='john-smith'>
                      John Smith (Lead)
                    </SelectItem>
                    <SelectItem value='sarah-jones'>
                      Sarah Jones (Manager)
                    </SelectItem>
                    <SelectItem value='mike-wilson'>
                      Mike Wilson (Director)
                    </SelectItem>
                    <SelectItem value='lisa-chen'>
                      Lisa Chen (A11y Specialist)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className='space-y-2'>
                <Label htmlFor='notes'>Notes</Label>
                <Textarea
                  id='notes'
                  placeholder='Add any additional notes or observations...'
                  value={editingTest.notes || ""}
                  onChange={(e) =>
                    setEditingTest({ ...editingTest, notes: e.target.value })
                  }
                  rows={4}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              variant='outline'
              onClick={() => {
                setIsEditDialogOpen(false);
                setEditingTest(null);
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={saveTestRecord}
              className='bg-brand-blue hover:bg-brand-blue/90'
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* JAWS Import Dialog */}
      <Dialog open={isJawsImportOpen} onOpenChange={setIsJawsImportOpen}>
        <DialogContent className='sm:max-w-[500px]'>
          <DialogHeader>
            <DialogTitle className='text-brand-blue flex items-center gap-2'>
              <Upload className='w-5 h-5' />
              Import JAWS Screen Reader Report
            </DialogTitle>
            <DialogDescription>
              Upload your JAWS test report to automatically update manual test
              results
            </DialogDescription>
          </DialogHeader>

          {jawsImportStatus === "idle" && (
            <div className='space-y-4 py-4'>
              <div className='border-2 border-dashed border-muted rounded-lg p-8 text-center'>
                <FileText className='w-12 h-12 mx-auto mb-3 text-muted-foreground' />
                <Label
                  htmlFor='jaws-file-upload'
                  className='cursor-pointer text-brand-teal hover:text-brand-blue'
                >
                  Click to select JAWS report file
                </Label>
                <Input
                  id='jaws-file-upload'
                  type='file'
                  accept='.txt,.csv,.json,.xml'
                  onChange={handleJawsFileSelect}
                  className='hidden'
                />
                {jawsFile && (
                  <div className='mt-3 text-sm text-muted-foreground'>
                    Selected: <strong>{jawsFile.name}</strong>
                  </div>
                )}
              </div>

              <Alert className='bg-blue-50 border-brand-blue/20'>
                <AlertCircle className='h-4 w-4 text-brand-blue' />
                <AlertDescription className='text-brand-blue text-sm'>
                  <strong>Supported formats:</strong> TXT, CSV, JSON, XML
                  <br />
                  <strong>After import:</strong> You'll receive a notification
                  and the report will be saved to <code>/reports/jaws/</code>
                </AlertDescription>
              </Alert>
            </div>
          )}

          {jawsImportStatus === "importing" && (
            <div className='py-8 text-center'>
              <div className='animate-spin w-12 h-12 border-4 border-brand-teal border-t-transparent rounded-full mx-auto mb-4'></div>
              <p className='text-brand-blue'>Importing JAWS report...</p>
              <p className='text-sm text-muted-foreground mt-2'>
                Processing screen reader test data
              </p>
            </div>
          )}

          {jawsImportStatus === "success" && (
            <div className='py-8 text-center'>
              <CheckCircle2 className='w-12 h-12 text-green-600 mx-auto mb-4' />
              <p className='text-brand-blue'>Import successful!</p>
              <p className='text-sm text-muted-foreground mt-2'>
                Report saved to /reports/jaws/{jawsFile?.name}
              </p>
              <p className='text-sm text-green-600 mt-2'>
                Screen reader tests have been updated with JAWS data
              </p>
            </div>
          )}

          {jawsImportStatus === "idle" && (
            <DialogFooter>
              <Button
                variant='outline'
                onClick={() => {
                  setIsJawsImportOpen(false);
                  setJawsFile(null);
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={importJawsReport}
                disabled={!jawsFile}
                className='bg-brand-blue hover:bg-brand-blue/90'
              >
                <Upload className='w-4 h-4 mr-2' />
                Import Report
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>

      {/* Unified Report Dialog */}
      <Dialog open={isUnifiedReportOpen} onOpenChange={setIsUnifiedReportOpen}>
        <DialogContent className='sm:max-w-[500px]'>
          <DialogHeader>
            <DialogTitle className='text-brand-blue flex items-center gap-2'>
              <Combine className='w-5 h-5' />
              Generate Unified Accessibility Report
            </DialogTitle>
            <DialogDescription>
              Combine automated, manual, and JAWS reports into one comprehensive
              document
            </DialogDescription>
          </DialogHeader>

          <div className='space-y-4 py-4'>
            <div className='space-y-3'>
              <Label>Include in Report:</Label>

              <div className='space-y-2'>
                <div className='flex items-center space-x-2'>
                  <Checkbox
                    id='include-automated'
                    checked={reportIncludes.automated}
                    onCheckedChange={(checked) =>
                      setReportIncludes({
                        ...reportIncludes,
                        automated: checked as boolean,
                      })
                    }
                  />
                  <Label htmlFor='include-automated' className='cursor-pointer'>
                    <div className='flex items-center gap-2'>
                      <FileCheck className='w-4 h-4 text-green-600' />
                      <span>Automated Tests</span>
                      <Badge variant='secondary' className='text-xs'>
                        86 checks
                      </Badge>
                    </div>
                  </Label>
                </div>

                <div className='flex items-center space-x-2'>
                  <Checkbox
                    id='include-manual'
                    checked={reportIncludes.manual}
                    onCheckedChange={(checked) =>
                      setReportIncludes({
                        ...reportIncludes,
                        manual: checked as boolean,
                      })
                    }
                  />
                  <Label htmlFor='include-manual' className='cursor-pointer'>
                    <div className='flex items-center gap-2'>
                      <Users className='w-4 h-4 text-brand-blue' />
                      <span>Manual Tests</span>
                      <Badge variant='secondary' className='text-xs'>
                        {auditResults.length} checks
                      </Badge>
                    </div>
                  </Label>
                </div>

                <div className='flex items-center space-x-2'>
                  <Checkbox
                    id='include-jaws'
                    checked={reportIncludes.jaws}
                    onCheckedChange={(checked) =>
                      setReportIncludes({
                        ...reportIncludes,
                        jaws: checked as boolean,
                      })
                    }
                  />
                  <Label htmlFor='include-jaws' className='cursor-pointer'>
                    <div className='flex items-center gap-2'>
                      <Eye className='w-4 h-4 text-purple-600' />
                      <span>JAWS Screen Reader Tests</span>
                    </div>
                  </Label>
                </div>
              </div>
            </div>

            <div className='space-y-2'>
              <Label htmlFor='report-format'>Report Format</Label>
              <Select value={reportFormat} onValueChange={setReportFormat}>
                <SelectTrigger id='report-format'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='pdf'>PDF Document</SelectItem>
                  <SelectItem value='html'>HTML Report</SelectItem>
                  <SelectItem value='csv'>CSV Spreadsheet</SelectItem>
                  <SelectItem value='json'>JSON Data</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Alert className='bg-blue-50 border-brand-blue/20'>
              <AlertCircle className='h-4 w-4 text-brand-blue' />
              <AlertDescription className='text-brand-blue text-sm'>
                The unified report will include summary statistics, detailed
                findings, and remediation recommendations from all selected test
                sources.
              </AlertDescription>
            </Alert>
          </div>

          <DialogFooter>
            <Button
              variant='outline'
              onClick={() => setIsUnifiedReportOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={generateUnifiedReport}
              className='bg-brand-blue hover:bg-brand-blue/90'
            >
              <Download className='w-4 h-4 mr-2' />
              Generate Report
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Back to Top Button */}
      <BackToTopButton />
    </div>
  );
}
