import { useState } from "react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "./ui/collapsible";
import {
  CheckCircle2,
  X,
  Download,
  Share2,
  ChevronDown,
  ChevronRight,
  Mail,
  Database,
  Zap,
  FileCheck,
  ExternalLink,
} from "lucide-react";
import { showSuccessToast } from "../lib/toast-notifications";
import { CodeBlock } from "./CodeBlock";

// Mock data - In real app, this would come from API/props
const mockScanData = {
  url: "https://www.google.com",
  scanDate: "2025-10-15T10:30:00",
  relevantCategories: 9,
  failedTests: 4,
  totalScore: "32/45",
  overallScore: 71,
  emailSent: "kaushal@lacancy.com",
  jiraTicketCreated: true,
  automationTriggered: true,
};

const criteriaResults = [
  {
    id: "1",
    code: "1.4.3",
    title: "Contrast (Minimum)",
    level: "AA",
    status: "pass" as const,
  },
  {
    id: "2",
    code: "3.1.1 & 3.1.2",
    title: "Language of Page/Parts",
    level: "A",
    status: "pass" as const,
  },
  {
    id: "3",
    code: "1.4.13",
    title: "Content on Hover or Focus",
    level: "AA",
    status: "fail" as const,
  },
  {
    id: "4",
    code: "2.4.6",
    title: "Headings and Labels",
    level: "AA",
    status: "pass" as const,
  },
  {
    id: "5",
    code: "4.1.3",
    title: "Status Messages",
    level: "AA",
    status: "pass" as const,
  },
  {
    id: "6",
    code: "2.4.7",
    title: "Focus Visible",
    level: "AA",
    status: "fail" as const,
  },
  {
    id: "7",
    code: "2.4.11",
    title: "Focus Not Obscured (Minimum)",
    level: "AA",
    status: "fail" as const,
  },
  {
    id: "8",
    code: "2.5.8",
    title: "Target Size (Minimum)",
    level: "AA",
    status: "fail" as const,
  },
];

const remediationSuggestions = [
  {
    id: "1",
    code: "1.4.13",
    title: "Content on Hover or Focus",
    level: "AA",
    description: `WCAG criterion 1.4.13, "Content on Hover or Focus," requires that the size of touch targets is at least 24 by 24 CSS pixels, except where the target is part of a sentence or block of text. This ensures that interactive elements are large enough to be easily tapped or clicked, which is especially important for users with motor impairments or when using touchscreens.`,
    howToFix: `To address this issue, you need to ensure that all interactive elements on the page, such as buttons, links, and input fields, have a minimum size of 24x24 CSS pixels. This can be achieved by adjusting the CSS styles for these elements.`,
    correctExample: {
      html: `<button style="width: 24px; height: 24px;">Close</button>`,
      css: `.button {
  width: 24px;
  height: 24px;
}

<button class="button">Close</button>`,
    },
    incorrectExample: {
      html: `<button style="width: 10px; height: 10px;">Close</button>`,
      reason: `Here's an example of a button that does not meet the criterion because it is too small:`,
    },
    additionalConsiderations: [
      {
        title: "Padding:",
        text: "If the content inside the button is smaller than 24x24 pixels, you can add padding to reach the required size.",
        code: `<button style="padding: 7px;">Close</button>`,
      },
      {
        title: "Visual Design:",
        text: "Ensure that the visual design of the page still looks good and is user-friendly after increasing the size of these elements.",
      },
      {
        title: "Responsive Design:",
        text: "Make sure that the changes are responsive and work well across different devices and screen sizes.",
      },
      {
        title: "Testing:",
        text: "After making changes, test the page using various devices (including touchscreen devices) to ensure that all interactive elements are easily accessible.",
      },
    ],
  },
  {
    id: "2",
    code: "2.4.7",
    title: "Focus Visible",
    level: "AA",
    description: `WCAG criterion 2.4.7 "Focus Visible" requires that keyboard focus indicators are clearly visible. This ensures keyboard users can see which element currently has focus.`,
    howToFix: `Ensure keyboard focus indicator is clearly visible with minimum 2px outline or border around focused element and high contrast ratio (at least 3:1) between focused and unfocused states.`,
    correctExample: {
      css: `button:focus-visible {
  outline: 2px solid #0066CC;
  outline-offset: 2px;
}

a:focus-visible {
  outline: 2px solid #0066CC;
  outline-offset: 2px;
  border-radius: 2px;
}`,
    },
    incorrectExample: {
      css: `button:focus {
  outline: none; /* Removes focus indicator */
}`,
      reason: `This removes the focus indicator entirely, making it impossible for keyboard users to see which element has focus.`,
    },
    additionalConsiderations: [
      {
        title: "Use :focus-visible",
        text: "Use :focus-visible pseudo-class instead of :focus for better UX - it only shows focus for keyboard navigation.",
      },
      {
        title: "Contrast Ratio:",
        text: "Ensure focus indicators have sufficient contrast against both the element and its background.",
      },
      {
        title: "Custom Styles:",
        text: "If you customize focus styles, make sure they are at least as visible as the browser default.",
      },
    ],
  },
  {
    id: "3",
    code: "2.4.11",
    title: "Focus Not Obscured (Minimum)",
    level: "AA",
    description: `WCAG criterion 2.4.11 ensures focused elements are not completely hidden by other content like sticky headers or modals.`,
    howToFix: `Ensure focused elements remain at least partially visible by using scroll-margin or scroll-padding to account for sticky headers/footers.`,
    correctExample: {
      css: `.sticky-header {
  position: sticky;
  top: 0;
  z-index: 100;
}

/* Add scroll margin to focusable elements */
a, button, input, select, textarea {
  scroll-margin-top: 100px;
}`,
    },
    incorrectExample: {
      css: `.sticky-header {
  position: fixed;
  top: 0;
  height: 80px;
  z-index: 9999;
}
/* No scroll-margin - focused elements get hidden */`,
      reason: `Fixed headers without scroll compensation will obscure focused elements during keyboard navigation.`,
    },
    additionalConsiderations: [
      {
        title: "Sticky Elements:",
        text: "Account for all sticky/fixed elements (headers, footers, sidebars) when calculating scroll margins.",
      },
      {
        title: "Modal Dialogs:",
        text: "Ensure focus trap within modals keeps all focusable elements visible.",
      },
      {
        title: "Smooth Scrolling:",
        text: "Consider adding smooth scroll behavior for better user experience when jumping between focusable elements.",
      },
    ],
  },
  {
    id: "4",
    code: "2.5.8",
    title: "Target Size (Minimum)",
    level: "AA",
    description: `WCAG criterion 2.5.8 requires interactive elements to have sufficient size (minimum 24x24 CSS pixels) for easy activation, especially important for users with motor impairments or on touchscreens.`,
    howToFix: `Ensure all interactive elements (buttons, links, form controls) have a minimum size of 24x24 CSS pixels and adequate spacing between targets.`,
    correctExample: {
      css: `button, a.button, .clickable {
  min-width: 24px;
  min-height: 24px;
  padding: 8px 16px;
}

/* Touch-friendly spacing */
.button-group button {
  margin: 4px;
}`,
    },
    incorrectExample: {
      css: `.icon-button {
  width: 16px;
  height: 16px;
  padding: 0;
}`,
      reason: `This button is too small (16x16px) and doesn't meet the 24x24px minimum requirement.`,
    },
    additionalConsiderations: [
      {
        title: "Exceptions:",
        text: "Inline links within sentences and native browser controls are exempt from this requirement.",
      },
      {
        title: "Touch Devices:",
        text: "Consider making targets even larger (44x44px) for better touchscreen usability.",
      },
      {
        title: "Spacing:",
        text: "Ensure adequate spacing between adjacent clickable elements to prevent accidental activation.",
      },
      {
        title: "Responsive Design:",
        text: "Test on multiple screen sizes and devices to ensure targets remain appropriately sized.",
      },
    ],
  },
];

export function ScanResultsPage() {
  const [expandedSuggestions, setExpandedSuggestions] = useState<Set<string>>(
    new Set()
  );
  const [detailedResultsExpanded, setDetailedResultsExpanded] = useState(false);

  const toggleSuggestion = (id: string) => {
    const newExpanded = new Set(expandedSuggestions);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedSuggestions(newExpanded);
  };

  const handleExportPDF = () => {
    showSuccessToast("Generating PDF report...", {
      description: "Your report will download shortly",
    });
  };

  const handleCopyShareLink = () => {
    const shareUrl = `https://ablefield.com/reports/${Date.now()}`;

    // Fallback method that works without clipboard permissions
    const textArea = document.createElement("textarea");
    textArea.value = shareUrl;
    textArea.style.position = "fixed";
    textArea.style.left = "-999999px";
    textArea.style.top = "-999999px";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    try {
      document.execCommand("copy");
      textArea.remove();
      showSuccessToast("Link copied to clipboard!", {
        description: shareUrl,
      });
    } catch (err) {
      textArea.remove();
      showSuccessToast("Share link generated", {
        description: shareUrl,
      });
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-green-600";
    if (score >= 70) return "text-brand-teal";
    if (score >= 50) return "text-amber-600";
    return "text-red-600";
  };

  const passedCount = criteriaResults.filter((c) => c.status === "pass").length;
  const failedCount = criteriaResults.filter((c) => c.status === "fail").length;

  return (
    <div className='space-y-8'>
      {/* Header Section with URL and Actions */}
      <div className='bg-card rounded-lg border p-6 input-card-shadow'>
        <div className='flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4'>
          <div className='flex-1'>
            <div className='text-sm text-muted-foreground mb-1'>
              Scanned URL
            </div>
            <a
              href={mockScanData.url}
              target='_blank'
              rel='noopener noreferrer'
              className='text-brand-blue hover:text-brand-teal inline-flex items-center gap-2 group'
            >
              <span className='text-lg'>{mockScanData.url}</span>
              <ExternalLink className='w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity' />
            </a>
          </div>
          <div className='flex items-center gap-3'>
            <Button
              variant='outline'
              onClick={handleExportPDF}
              className='gap-2'
            >
              <Download className='w-4 h-4' />
              Export PDF
            </Button>
            <Button
              variant='outline'
              onClick={handleCopyShareLink}
              className='gap-2'
            >
              <Share2 className='w-4 h-4' />
              Share
            </Button>
          </div>
        </div>
      </div>

      {/* Key Metrics Dashboard */}
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6'>
        {/* Overall Score - Prominent */}
        <div className='bg-gradient-to-br from-brand-blue to-brand-teal rounded-lg p-6 text-white input-card-shadow sm:col-span-2 lg:col-span-1'>
          <div className='text-sm opacity-90 mb-2'>Accessibility Score</div>
          <div className='text-5xl mb-2 dark:text-white'>
            {mockScanData.overallScore}%
          </div>
          <div className='text-sm opacity-90'>
            {mockScanData.overallScore >= 90
              ? "Excellent"
              : mockScanData.overallScore >= 70
              ? "Good"
              : mockScanData.overallScore >= 50
              ? "Fair"
              : "Needs Improvement"}
          </div>
        </div>

        {/* Tests Run */}
        <div className='bg-card border rounded-lg p-6 input-card-shadow'>
          <div className='flex items-center justify-between mb-3'>
            <div className='text-sm text-muted-foreground'>Tests Run</div>
            <CheckCircle2 className='w-5 h-5 text-brand-teal' />
          </div>
          <div className='text-3xl text-brand-blue mb-1'>
            {mockScanData.relevantCategories}
          </div>
          <div className='text-sm text-muted-foreground'>WCAG criteria</div>
        </div>

        {/* Passed */}
        <div className='bg-card border rounded-lg p-6 input-card-shadow'>
          <div className='flex items-center justify-between mb-3'>
            <div className='text-sm text-muted-foreground'>Passed</div>
            <CheckCircle2 className='w-5 h-5 text-green-600' />
          </div>
          <div className='text-3xl text-green-600 mb-1'>{passedCount}</div>
          <div className='text-sm text-muted-foreground'>tests passed</div>
        </div>

        {/* Failed */}
        <div className='bg-card border rounded-lg p-6 input-card-shadow'>
          <div className='flex items-center justify-between mb-3'>
            <div className='text-sm text-muted-foreground'>Failed</div>
            <X className='w-5 h-5 text-red-600' />
          </div>
          <div className='text-3xl text-red-600 mb-1'>
            {mockScanData.failedTests}
          </div>
          <div className='text-sm text-muted-foreground'>issues found</div>
        </div>
      </div>

      {/* Quick Summary Stats */}
      <div className='bg-card rounded-lg border p-6 input-card-shadow'>
        <h3 className='text-brand-blue dark:text-white mb-4'>Scan Summary</h3>
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
          <div className='flex items-center gap-3'>
            <div className='w-10 h-10 rounded-lg bg-brand-teal/10 flex items-center justify-center flex-shrink-0'>
              <Database className='w-5 h-5 text-brand-teal' />
            </div>
            <div className='flex-1'>
              <div className='text-sm text-muted-foreground'>Report Saved</div>
              <div className='text-sm'>Database stored</div>
            </div>
          </div>

          <div className='flex items-center gap-3'>
            <div className='w-10 h-10 rounded-lg bg-brand-teal/10 flex items-center justify-center flex-shrink-0'>
              <Mail className='w-5 h-5 text-brand-teal' />
            </div>
            <div className='flex-1'>
              <div className='text-sm text-muted-foreground'>Email Sent</div>
              <div className='text-sm truncate'>{mockScanData.emailSent}</div>
            </div>
          </div>

          <div className='flex items-center gap-3'>
            <div className='w-10 h-10 rounded-lg bg-brand-teal/10 flex items-center justify-center flex-shrink-0'>
              <FileCheck className='w-5 h-5 text-brand-teal' />
            </div>
            <div className='flex-1'>
              <div className='text-sm text-muted-foreground'>Jira Ticket</div>
              <div className='text-sm'>Created</div>
            </div>
          </div>

          <div className='flex items-center gap-3'>
            <div className='w-10 h-10 rounded-lg bg-brand-teal/10 flex items-center justify-center flex-shrink-0'>
              <Zap className='w-5 h-5 text-brand-teal' />
            </div>
            <div className='flex-1'>
              <div className='text-sm text-muted-foreground'>Automation</div>
              <div className='text-sm'>Triggered</div>
            </div>
          </div>
        </div>
      </div>

      {/* Test Results Overview */}
      <div>
        <div className='flex items-center justify-between mb-4'>
          <h2 className='text-brand-blue dark:text-white'>Test Results</h2>
          <Badge variant='secondary'>
            {passedCount} Passed / {failedCount} Failed
          </Badge>
        </div>

        <div className='space-y-3'>
          {criteriaResults.map((criterion) => (
            <div
              key={criterion.id}
              className='bg-card border rounded-lg p-4 input-card-shadow flex items-center gap-4'
            >
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  criterion.status === "pass" ? "bg-green-50" : "bg-red-50"
                }`}
              >
                {criterion.status === "pass" ? (
                  <CheckCircle2 className='w-5 h-5 text-green-600' />
                ) : (
                  <X className='w-5 h-5 text-red-600' />
                )}
              </div>

              <div className='flex-1 min-w-0'>
                <div className='flex items-center gap-2 flex-wrap'>
                  <span className='text-brand-blue'>{criterion.code}</span>
                  <span className='text-sm'>{criterion.title}</span>
                  <Badge variant='secondary' className='text-xs'>
                    {criterion.level}
                  </Badge>
                </div>
              </div>

              <div
                className={`text-sm px-3 py-1 rounded-full ${
                  criterion.status === "pass"
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {criterion.status === "pass" ? "Pass" : "Fail"}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Remediation Suggestions */}
      {remediationSuggestions.length > 0 && (
        <div>
          <div className='flex items-center justify-between mb-4'>
            <h2 className='text-brand-blue dark:text-white'>
              Fix Recommendations
            </h2>
            <Badge variant='secondary' className='bg-action/10 text-action'>
              {remediationSuggestions.length} Issues
            </Badge>
          </div>

          <div className='space-y-3'>
            {remediationSuggestions.map((suggestion) => (
              <Card
                key={suggestion.id}
                className='bg-card border input-card-shadow overflow-hidden'
              >
                <Collapsible
                  open={expandedSuggestions.has(suggestion.id)}
                  onOpenChange={() => toggleSuggestion(suggestion.id)}
                >
                  <CollapsibleTrigger className='w-full'>
                    <div className='flex items-center justify-between p-5 hover:bg-muted/20 transition-colors'>
                      <div className='flex items-center gap-3 flex-1'>
                        <div className='w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center flex-shrink-0'>
                          <X className='w-4 h-4 text-red-600' />
                        </div>
                        <div className='text-left'>
                          <div className='flex items-center gap-2 flex-wrap mb-1'>
                            <span className='text-brand-blue'>
                              {suggestion.code}
                            </span>
                            <Badge variant='secondary' className='text-xs'>
                              {suggestion.level}
                            </Badge>
                          </div>
                          <div className='text-sm text-muted-foreground'>
                            {suggestion.title}
                          </div>
                        </div>
                      </div>
                      {expandedSuggestions.has(suggestion.id) ? (
                        <ChevronDown className='w-5 h-5 text-brand-blue flex-shrink-0 ml-2' />
                      ) : (
                        <ChevronRight className='w-5 h-5 text-brand-blue flex-shrink-0 ml-2' />
                      )}
                    </div>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <div className='px-6 pb-6 pt-2 bg-muted/30 dark:bg-muted/20 border-t space-y-6'>
                      {/* Description */}
                      <div>
                        <h4 className='text-brand-blue dark:text-white mb-2'>
                          Issue Description
                        </h4>
                        <p className='text-sm leading-relaxed text-muted-foreground'>
                          {suggestion.description}
                        </p>
                      </div>

                      {/* How to Fix */}
                      <div>
                        <h4 className='text-brand-blue dark:text-white mb-2'>
                          How to Fix
                        </h4>
                        <p className='text-sm leading-relaxed'>
                          {suggestion.howToFix}
                        </p>
                      </div>

                      {/* Code Examples */}
                      <div className='space-y-4'>
                        {/* Correct Example */}
                        <div>
                          <div className='flex items-center gap-2 mb-3'>
                            <CheckCircle2 className='w-4 h-4 text-green-600' />
                            <h4 className='text-brand-blue dark:text-white'>
                              Correct Implementation
                            </h4>
                          </div>
                          <div className='space-y-3'>
                            {suggestion.correctExample.html && (
                              <CodeBlock
                                code={suggestion.correctExample.html}
                                language='html'
                                filename='correct-example.html'
                              />
                            )}
                            {suggestion.correctExample.css && (
                              <CodeBlock
                                code={suggestion.correctExample.css}
                                language='css'
                                filename='correct-example.css'
                              />
                            )}
                          </div>
                        </div>

                        {/* Incorrect Example */}
                        <div>
                          <div className='flex items-center gap-2 mb-3'>
                            <X className='w-4 h-4 text-red-600' />
                            <h4 className='text-brand-blue dark:text-white'>
                              Incorrect Implementation
                            </h4>
                          </div>
                          <CodeBlock
                            code={
                              suggestion.incorrectExample.html ||
                              suggestion.incorrectExample.css ||
                              ""
                            }
                            language={
                              suggestion.incorrectExample.html ? "html" : "css"
                            }
                            filename={
                              suggestion.incorrectExample.html
                                ? "incorrect-example.html"
                                : "incorrect-example.css"
                            }
                          />
                          <p className='text-sm text-red-600 mt-2 flex items-start gap-2'>
                            <X className='w-4 h-4 flex-shrink-0 mt-0.5' />
                            <span>{suggestion.incorrectExample.reason}</span>
                          </p>
                        </div>
                      </div>

                      {/* Additional Tips */}
                      {suggestion.additionalConsiderations.length > 0 && (
                        <div>
                          <h4 className='text-brand-blue dark:text-white mb-3'>
                            Additional Tips
                          </h4>
                          <div className='space-y-3'>
                            {suggestion.additionalConsiderations.map(
                              (consideration: any, index: number) => (
                                <div
                                  key={index}
                                  className='bg-card border rounded-lg p-4'
                                >
                                  <div className='text-sm mb-3'>
                                    <span className='text-brand-teal'>
                                      {consideration.title}:
                                    </span>{" "}
                                    <span className='text-muted-foreground'>
                                      {consideration.text}
                                    </span>
                                  </div>
                                  {consideration.code && (
                                    <CodeBlock
                                      code={consideration.code}
                                      language='html'
                                      filename='tip-example.html'
                                      showLineNumbers={false}
                                    />
                                  )}
                                </div>
                              )
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
