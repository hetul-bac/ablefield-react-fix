import { Info, CheckCircle2, AlertCircle, Sparkles } from "lucide-react";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { BackToTopButton } from "./BackToTopButton";

export function InfoPage() {
  const wcagCriteria = [
    // LEVEL A - Perceivable (25 criteria)
    {
      criterion: "1.1.1",
      name: "Non-text Content",
      level: "A",
      description:
        "Ensures images and icons have alt text for screen readers.",
    },
    {
      criterion: "1.2.1",
      name: "Audio-only and Video-only (Prerecorded)",
      level: "A",
      description:
        "Provide text alternatives for prerecorded audio and video content.",
    },
    {
      criterion: "1.2.2",
      name: "Captions (Prerecorded)",
      level: "A",
      description:
        "Synchronized captions are provided for prerecorded audio in video.",
    },
    {
      criterion: "1.2.3",
      name: "Audio Description or Media Alternative",
      level: "A",
      description:
        "Audio description or text alternative for prerecorded video.",
    },
    {
      criterion: "1.3.1",
      name: "Info and Relationships",
      level: "A",
      description:
        "Ensures semantic structure is preserved using tags and labels.",
    },
    {
      criterion: "1.3.2",
      name: "Meaningful Sequence",
      level: "A",
      description:
        "Content is presented in a meaningful sequence that makes sense.",
    },
    {
      criterion: "1.3.3",
      name: "Sensory Characteristics",
      level: "A",
      description:
        "Instructions don't rely solely on shape, size, or visual location.",
    },
    {
      criterion: "1.4.1",
      name: "Use of Color",
      level: "A",
      description:
        "Information is not conveyed by color alone.",
    },
    {
      criterion: "1.4.2",
      name: "Audio Control",
      level: "A",
      description:
        "Users can pause, stop, or control audio that plays automatically.",
    },
    {
      criterion: "2.1.1",
      name: "Keyboard Navigation",
      level: "A",
      description:
        "All functionality is operable via a keyboard.",
    },
    {
      criterion: "2.1.2",
      name: "No Keyboard Trap",
      level: "A",
      description: "Focus is not trapped within any component.",
    },
    {
      criterion: "2.1.4",
      name: "Character Key Shortcuts",
      level: "A",
      description:
        "Single character shortcuts can be turned off or remapped.",
    },
    {
      criterion: "2.2.1",
      name: "Timing Adjustable",
      level: "A",
      description:
        "Users can extend or disable time limits where set.",
    },
    {
      criterion: "2.2.2",
      name: "Pause, Stop, Hide",
      level: "A",
      description:
        "Users can pause or stop auto-updating content (e.g. carousels).",
    },
    {
      criterion: "2.3.1",
      name: "Three Flashes or Below Threshold",
      level: "A",
      description:
        "Content does not flash more than 3 times per second.",
    },
    {
      criterion: "2.4.1",
      name: "Bypass Blocks",
      level: "A",
      description:
        "Provides a mechanism to skip repetitive blocks (e.g. skip links).",
    },
    {
      criterion: "2.4.2",
      name: "Page Titled",
      level: "A",
      description: "Documents and pages must have a title.",
    },
    {
      criterion: "2.4.3",
      name: "Focus Order",
      level: "A",
      description:
        "Navigation order matches the visual layout.",
    },
    {
      criterion: "2.4.4",
      name: "Link Purpose (in Context)",
      level: "A",
      description:
        "Links must be understandable from their text alone.",
    },
    {
      criterion: "2.5.1",
      name: "Pointer Gestures",
      level: "A",
      description:
        "Multi-point or path-based gestures have single-pointer alternatives.",
    },
    {
      criterion: "2.5.2",
      name: "Pointer Cancellation",
      level: "A",
      description:
        "Actions triggered on down-event can be aborted or undone.",
    },
    {
      criterion: "2.5.3",
      name: "Label in Name",
      level: "A",
      description:
        "Visible label text is included in the accessible name.",
    },
    {
      criterion: "2.5.4",
      name: "Motion Actuation",
      level: "A",
      description:
        "Motion-based actions have UI alternatives and can be disabled.",
    },
    {
      criterion: "3.1.1",
      name: "Language of Page",
      level: "A",
      description:
        'Document has a default lang attribute (e.g. lang="en").',
    },
    {
      criterion: "3.2.1",
      name: "On Focus",
      level: "A",
      description:
        "Focusing a component does not trigger a change of context.",
    },
    {
      criterion: "3.2.2",
      name: "On Input",
      level: "A",
      description:
        "Changing input values does not trigger unexpected actions.",
    },
    {
      criterion: "3.2.6",
      name: "Consistent Help",
      level: "A",
      description:
        "Help mechanisms appear in the same location across pages.",
    },
    {
      criterion: "3.3.1",
      name: "Error Identification",
      level: "A",
      description: "Errors are clearly indicated to the user.",
    },
    {
      criterion: "3.3.2",
      name: "Labels or Instructions",
      level: "A",
      description:
        "Form inputs have clear labels or instructions.",
    },
    {
      criterion: "3.3.7",
      name: "Redundant Entry",
      level: "A",
      description:
        "Information previously entered doesn't need to be re-entered.",
    },
    {
      criterion: "4.1.1",
      name: "Parsing",
      level: "A",
      description:
        "HTML is well-formed with proper opening/closing tags.",
    },
    {
      criterion: "4.1.2",
      name: "Name, Role, Value",
      level: "A",
      description:
        "UI components have accessible names, roles, and values.",
    },

    // LEVEL AA - Enhanced Accessibility (38 criteria)
    {
      criterion: "1.2.4",
      name: "Captions (Live)",
      level: "AA",
      description:
        "Live captions are provided for live audio content.",
    },
    {
      criterion: "1.2.5",
      name: "Audio Description (Prerecorded)",
      level: "AA",
      description:
        "Audio description for all prerecorded video content.",
    },
    {
      criterion: "1.3.4",
      name: "Orientation",
      level: "AA",
      description:
        "Content doesn't restrict viewing to single orientation.",
    },
    {
      criterion: "1.3.5",
      name: "Identify Input Purpose",
      level: "AA",
      description:
        "Input fields collecting user info have autocomplete attributes.",
    },
    {
      criterion: "1.4.3",
      name: "Contrast (Minimum)",
      level: "AA",
      description:
        "Ensures text contrast is at least 4.5:1 (or 3:1 for large text).",
    },
    {
      criterion: "1.4.4",
      name: "Resize Text",
      level: "AA",
      description:
        "Text can be resized up to 200% without loss of functionality.",
    },
    {
      criterion: "1.4.5",
      name: "Images of Text",
      level: "AA",
      description:
        "Use actual text rather than images of text where possible.",
    },
    {
      criterion: "1.4.10",
      name: "Reflow",
      level: "AA",
      description:
        "Content reflows without horizontal scrolling at 320px width.",
    },
    {
      criterion: "1.4.11",
      name: "Non-text Contrast",
      level: "AA",
      description:
        "UI elements (icons, buttons) meet minimum contrast.",
    },
    {
      criterion: "1.4.12",
      name: "Text Spacing",
      level: "AA",
      description:
        "Ensures text remains readable when line/word spacing is adjusted.",
    },
    {
      criterion: "1.4.13",
      name: "Content on Hover or Focus",
      level: "AA",
      description:
        "Tooltip/focus content must be persistent, hoverable, and dismissible.",
    },
    {
      criterion: "2.4.5",
      name: "Multiple Ways",
      level: "AA",
      description:
        "Multiple ways to locate pages (search, sitemap, navigation).",
    },
    {
      criterion: "2.4.6",
      name: "Headings and Labels",
      level: "AA",
      description:
        "Headings and labels must describe topic or purpose.",
    },
    {
      criterion: "2.4.7",
      name: "Focus Visible",
      level: "AA",
      description:
        "A visible focus indicator is shown for keyboard users.",
    },
    {
      criterion: "2.4.11",
      name: "Focus Not Obscured (Minimum)",
      level: "AA",
      description:
        "Focused element is not substantially hidden by other content.",
    },
    {
      criterion: "2.4.13",
      name: "Focus Appearance",
      level: "AA",
      description:
        "Focus indicator has sufficient contrast and thickness.",
    },
    {
      criterion: "2.5.7",
      name: "Dragging Movements",
      level: "AA",
      description:
        "Dragging actions have single-pointer alternatives.",
    },
    {
      criterion: "2.5.8",
      name: "Target Size (Minimum)",
      level: "AA",
      description: "Interactive controls are at least 24x24px.",
    },
    {
      criterion: "3.1.2",
      name: "Language of Parts",
      level: "AA",
      description:
        "Non-English parts are marked with correct lang attributes.",
    },
    {
      criterion: "3.2.3",
      name: "Consistent Navigation",
      level: "AA",
      description:
        "Navigation menus appear in the same order across pages.",
    },
    {
      criterion: "3.2.4",
      name: "Consistent Identification",
      level: "AA",
      description:
        "Components with same functionality are identified consistently.",
    },
    {
      criterion: "3.3.3",
      name: "Error Suggestion",
      level: "AA",
      description:
        "Suggestions are provided when input errors are detected.",
    },
    {
      criterion: "3.3.4",
      name: "Error Prevention (Legal, Financial, Data)",
      level: "AA",
      description:
        "Critical submissions can be reversed, checked, or confirmed.",
    },
    {
      criterion: "3.3.8",
      name: "Accessible Authentication (Minimum)",
      level: "AA",
      description:
        "Authentication doesn't require cognitive function tests.",
    },
    {
      criterion: "4.1.3",
      name: "Status Messages",
      level: "AA",
      description:
        "Status messages can be programmatically determined by assistive tech.",
    },

    // LEVEL AAA - Advanced Accessibility (15 criteria commonly automated)
    {
      criterion: "1.2.6",
      name: "Sign Language (Prerecorded)",
      level: "AAA",
      description:
        "Sign language interpretation for prerecorded audio.",
    },
    {
      criterion: "1.2.7",
      name: "Extended Audio Description",
      level: "AAA",
      description:
        "Extended audio description when pauses are insufficient.",
    },
    {
      criterion: "1.2.8",
      name: "Media Alternative (Prerecorded)",
      level: "AAA",
      description:
        "Text alternative for all prerecorded synchronized media.",
    },
    {
      criterion: "1.2.9",
      name: "Audio-only (Live)",
      level: "AAA",
      description:
        "Alternative text for live audio-only content.",
    },
    {
      criterion: "1.4.6",
      name: "Contrast (Enhanced)",
      level: "AAA",
      description:
        "Enhanced text contrast of at least 7:1.",
    },
    {
      criterion: "1.4.7",
      name: "Low or No Background Audio",
      level: "AAA",
      description:
        "Audio has minimal background noise for speech.",
    },
    {
      criterion: "1.4.8",
      name: "Visual Presentation",
      level: "AAA",
      description:
        "Text blocks have configurable spacing and width.",
    },
    {
      criterion: "1.4.9",
      name: "Images of Text (No Exception)",
      level: "AAA",
      description:
        "Images of text are only used for decoration or branding.",
    },
    {
      criterion: "2.1.3",
      name: "Keyboard (No Exception)",
      level: "AAA",
      description:
        "All functionality available via keyboard without exceptions.",
    },
    {
      criterion: "2.2.3",
      name: "No Timing",
      level: "AAA",
      description:
        "Timing is not essential to the activity.",
    },
    {
      criterion: "2.2.4",
      name: "Interruptions",
      level: "AAA",
      description:
        "Interruptions can be postponed or suppressed.",
    },
    {
      criterion: "2.2.5",
      name: "Re-authenticating",
      level: "AAA",
      description:
        "Data is preserved when session expires.",
    },
    {
      criterion: "2.2.6",
      name: "Timeouts",
      level: "AAA",
      description:
        "Users are warned of timeout durations.",
    },
    {
      criterion: "2.3.2",
      name: "Three Flashes",
      level: "AAA",
      description:
        "Content does not flash more than 3 times per second.",
    },
    {
      criterion: "2.3.3",
      name: "Animation from Interactions",
      level: "AAA",
      description:
        "Motion triggered by interaction can be disabled.",
    },
    {
      criterion: "2.4.8",
      name: "Location",
      level: "AAA",
      description:
        "Users know where they are within a set of pages.",
    },
    {
      criterion: "2.4.9",
      name: "Link Purpose (Link Only)",
      level: "AAA",
      description:
        "Link purpose can be identified from link text alone.",
    },
    {
      criterion: "2.4.10",
      name: "Section Headings",
      level: "AAA",
      description:
        "Headings are used to organize content.",
    },
    {
      criterion: "2.4.12",
      name: "Focus Not Obscured (Enhanced)",
      level: "AAA",
      description:
        "Focused element must be fully visible and not overlapped.",
    },
    {
      criterion: "2.5.5",
      name: "Target Size (Enhanced)",
      level: "AAA",
      description:
        "Interactive controls are at least 44x44px.",
    },
    {
      criterion: "2.5.6",
      name: "Concurrent Input Mechanisms",
      level: "AAA",
      description:
        "Content doesn't restrict input modalities.",
    },
    {
      criterion: "3.1.3",
      name: "Unusual Words",
      level: "AAA",
      description:
        "Definitions for unusual words and jargon are available.",
    },
    {
      criterion: "3.1.4",
      name: "Abbreviations",
      level: "AAA",
      description:
        "Expanded form of abbreviations is available.",
    },
    {
      criterion: "3.1.5",
      name: "Reading Level",
      level: "AAA",
      description:
        "Text doesn't require advanced reading ability.",
    },
    {
      criterion: "3.1.6",
      name: "Pronunciation",
      level: "AAA",
      description:
        "Pronunciation is available for ambiguous words.",
    },
    {
      criterion: "3.2.5",
      name: "Change on Request",
      level: "AAA",
      description:
        "Changes of context are initiated by user request only.",
    },
    {
      criterion: "3.3.5",
      name: "Help",
      level: "AAA",
      description:
        "Context-sensitive help is available.",
    },
    {
      criterion: "3.3.6",
      name: "Error Prevention (All)",
      level: "AAA",
      description:
        "All submissions can be reversed, checked, or confirmed.",
    },
    {
      criterion: "3.3.9",
      name: "Accessible Authentication (Enhanced)",
      level: "AAA",
      description:
        "Authentication doesn't require object or user recognition.",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Educational Overview Section - NEW */}
      <Card className="p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]">
        <h2 className="text-xl text-brand-blue dark:text-white mb-4">Understanding WCAG Compliance Levels</h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
          The Web Content Accessibility Guidelines (WCAG) organize accessibility requirements into three levels of conformance. 
          Each level builds upon the previous one, ensuring progressively better accessibility for all users.
        </p>

        <div className="space-y-6">
          {/* Level A */}
          <div className="border border-gray-200 dark:border-[oklch(0.269_0_0)] rounded-lg p-5 bg-gray-50 dark:bg-[oklch(0.269_0_0)]">
            <div className="flex items-center gap-3 mb-3">
              <Badge variant="secondary" className="text-sm">Level A</Badge>
              <span className="text-sm text-gray-600 dark:text-gray-400">Minimum Conformance</span>
            </div>
            <h3 className="text-base text-gray-900 dark:text-white mb-2">Essential Accessibility Features</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Level A represents the bare minimum of accessibility. If your website doesn't meet Level A, some users 
              will find it impossible to access your content. This level addresses the most severe accessibility barriers.
            </p>
            <div className="bg-white dark:bg-[oklch(0.205_0_0)] rounded-md p-4 space-y-2">
              <p className="text-sm text-gray-900 dark:text-white mb-2"><strong>Common Level A Examples:</strong></p>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0 mt-0.5" />
                  <span><strong>Text alternatives:</strong> All images must have alt text so screen readers can describe them</span>
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0 mt-0.5" />
                  <span><strong>Keyboard navigation:</strong> Every interactive element must work without a mouse</span>
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0 mt-0.5" />
                  <span><strong>No keyboard traps:</strong> Users must be able to navigate away from any element</span>
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0 mt-0.5" />
                  <span><strong>Page titles:</strong> Every page needs a descriptive title</span>
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0 mt-0.5" />
                  <span><strong>Link purpose:</strong> Link text must describe where the link goes</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Level AA */}
          <div className="border border-gray-200 dark:border-[oklch(0.269_0_0)] rounded-lg p-5 bg-gray-50 dark:bg-[oklch(0.269_0_0)]">
            <div className="flex items-center gap-3 mb-3">
              <Badge variant="default" className="text-sm">Level AA</Badge>
              <span className="text-sm text-gray-600 dark:text-gray-400">Recommended Standard</span>
            </div>
            <h3 className="text-base text-gray-900 dark:text-white mb-2">Enhanced Accessibility (Industry Standard)</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Level AA is the standard that most organizations aim for and is often required by law (including Section 508, 
              ADA, and international regulations). It addresses the biggest and most common barriers for disabled users.
            </p>
            <div className="bg-white dark:bg-[oklch(0.205_0_0)] rounded-md p-4 space-y-2">
              <p className="text-sm text-gray-900 dark:text-white mb-2"><strong>Common Level AA Examples:</strong></p>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex gap-2">
                  <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                  <span><strong>Color contrast:</strong> Text must have at least 4.5:1 contrast ratio (3:1 for large text)</span>
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                  <span><strong>Visible focus:</strong> Keyboard users must see where their focus is on the page</span>
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                  <span><strong>Minimum target size:</strong> Clickable elements should be at least 24x24 pixels</span>
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                  <span><strong>Status messages:</strong> Dynamic content changes must be announced to screen readers</span>
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                  <span><strong>Language identification:</strong> Page language must be declared and foreign phrases marked</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Level AAA */}
          <div className="border border-gray-200 dark:border-[oklch(0.269_0_0)] rounded-lg p-5 bg-gray-50 dark:bg-[oklch(0.269_0_0)]">
            <div className="flex items-center gap-3 mb-3">
              <Badge variant="outline" className="text-sm">Level AAA</Badge>
              <span className="text-sm text-gray-600 dark:text-gray-400">Highest Standard</span>
            </div>
            <h3 className="text-base text-gray-900 dark:text-white mb-2">Premium Accessibility Experience</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Level AAA represents the highest and most stringent level of accessibility. While it provides the best 
              experience for users with disabilities, it can be challenging to achieve for all content types. Many 
              organizations target AAA for critical content while maintaining AA for the rest.
            </p>
            <div className="bg-white dark:bg-[oklch(0.205_0_0)] rounded-md p-4 space-y-2">
              <p className="text-sm text-gray-900 dark:text-white mb-2"><strong>Common Level AAA Examples:</strong></p>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex gap-2">
                  <CheckCircle2 className="h-4 w-4 text-purple-600 shrink-0 mt-0.5" />
                  <span><strong>Enhanced focus visibility:</strong> Focus indicators must be fully visible and not obscured</span>
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="h-4 w-4 text-purple-600 shrink-0 mt-0.5" />
                  <span><strong>Higher contrast:</strong> Text should have 7:1 contrast ratio (4.5:1 for large text)</span>
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="h-4 w-4 text-purple-600 shrink-0 mt-0.5" />
                  <span><strong>Sign language:</strong> Provide sign language interpretation for audio content</span>
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="h-4 w-4 text-purple-600 shrink-0 mt-0.5" />
                  <span><strong>Enhanced readability:</strong> Simplified language and reading level considerations</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Choosing the Right Level */}
        <div className="mt-6 border-t border-gray-200 dark:border-[oklch(0.269_0_0)] pt-6">
          <h3 className="text-base text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-brand-teal" />
            Which Level Should You Target?
          </h3>
          <div className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
            <p>
              <strong className="text-gray-900 dark:text-white">For most websites:</strong> Level AA is the recommended 
              standard. It balances robust accessibility with practical implementation and meets most legal requirements.
            </p>
            <p>
              <strong className="text-gray-900 dark:text-white">Government & public sector:</strong> Level AA is typically 
              required by law (Section 508 in the US, EN 301 549 in the EU).
            </p>
            <p>
              <strong className="text-gray-900 dark:text-white">Mission-critical content:</strong> Consider Level AAA for 
              essential services, legal documents, or healthcare information.
            </p>
          </div>
        </div>
      </Card>

      {/* WCAG Criteria Table */}
      <Card className="border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]">
        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto px-3 py-2">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-[oklch(0.269_0_0)] bg-gray-50 dark:bg-[oklch(0.269_0_0)]">
                <th className="text-left py-3 px-4 text-sm text-gray-600 dark:text-gray-400">
                  WCAG Criterion
                </th>
                <th className="text-left py-3 px-4 text-sm text-gray-600 dark:text-gray-400">
                  Name
                </th>
                <th className="text-left py-3 px-4 text-sm text-gray-600 dark:text-gray-400">
                  Level
                </th>
                <th className="text-left py-3 px-4 text-sm text-gray-600 dark:text-gray-400">
                  Description
                </th>
              </tr>
            </thead>
            <tbody>
              {wcagCriteria.map((item, index) => (
                <tr
                  key={index}
                  className="border-b border-gray-100 dark:border-[oklch(0.269_0_0)] hover:bg-gray-50 dark:hover:bg-[oklch(0.269_0_0)] transition-colors"
                >
                  <td className="py-3 px-4 text-sm text-gray-900 dark:text-white">
                    {item.criterion}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-900 dark:text-white">
                    {item.name}
                  </td>
                  <td className="py-3 px-4 text-sm">
                    <Badge
                      variant={
                        item.level === "A"
                          ? "secondary"
                          : item.level === "AA"
                            ? "default"
                            : "outline"
                      }
                      className="text-xs"
                    >
                      {item.level}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600 dark:text-gray-400">
                    {item.description}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden p-4 space-y-4">
          {wcagCriteria.map((item, index) => (
            <div
              key={index}
              className="p-4 border border-gray-200 dark:border-[oklch(0.269_0_0)] rounded-lg bg-gray-50 dark:bg-[oklch(0.269_0_0)] space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm text-brand-blue dark:text-white">
                      {item.criterion}
                    </span>
                    <Badge
                      variant={
                        item.level === "A"
                          ? "secondary"
                          : item.level === "AA"
                            ? "default"
                            : "outline"
                      }
                      className="text-xs"
                    >
                      {item.level}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-900 dark:text-white">
                    {item.name}
                  </p>
                </div>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </Card>

      {/* Info Banner - Moved to Bottom */}
      <Card className="p-4 border-brand-teal/30 bg-brand-teal/5 dark:bg-brand-teal/10">
        <div className="flex gap-3">
          <Info className="h-5 w-5 text-brand-teal shrink-0 mt-0.5" />
          <p className="text-sm text-gray-700 dark:text-gray-300">
            This tool performs automated checks for WCAG (Web
            Content Accessibility Guidelines) criteria to help
            ensure websites and documents are accessible to
            people with disabilities and comply with Section 508
            standards. Digital accessibility ensures that people
            with disabilities can perceive, understand,
            navigate, and interact with websites and tools. It
            also helps organizations meet legal requirements
            like Section 508 and ADA compliance.
          </p>
        </div>
      </Card>

      {/* Back to Top Button */}
      <BackToTopButton />
    </div>
  );
}