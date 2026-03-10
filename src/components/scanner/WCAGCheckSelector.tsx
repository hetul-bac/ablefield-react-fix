import React, { useState, useMemo } from "react";
import { Search, ChevronDown, ChevronUp } from "lucide-react";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import { Badge } from "../ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../ui/collapsible";
import { cn } from "../ui/utils";

// WCAG Checks Data
interface WCAGCheck {
  id: string;
  code: string;
  title: string;
  level: "A" | "AA" | "AAA";
  category: string;
  description: string;
}

const wcagChecksData: WCAGCheck[] = [
  // Level A
  {
    id: "1",
    code: "1.1.1",
    title: "Non-text Content",
    level: "A",
    category: "Perceivable",
    description: "All non-text content has a text alternative",
  },
  {
    id: "2",
    code: "1.3.1",
    title: "Info and Relationships",
    level: "A",
    category: "Perceivable",
    description:
      "Information, structure, and relationships conveyed through presentation can be programmatically determined",
  },
  {
    id: "3",
    code: "1.4.1",
    title: "Use of Color",
    level: "A",
    category: "Perceivable",
    description:
      "Color is not used as the only visual means of conveying information",
  },
  {
    id: "4",
    code: "2.1.1",
    title: "Keyboard",
    level: "A",
    category: "Operable",
    description: "All functionality is available from a keyboard",
  },
  {
    id: "5",
    code: "2.1.2",
    title: "No Keyboard Trap",
    level: "A",
    category: "Operable",
    description: "Keyboard focus can be moved away from a component",
  },
  {
    id: "6",
    code: "2.4.1",
    title: "Bypass Blocks",
    level: "A",
    category: "Operable",
    description: "A mechanism is available to bypass blocks of content",
  },
  {
    id: "7",
    code: "2.4.2",
    title: "Page Titled",
    level: "A",
    category: "Operable",
    description: "Web pages have titles that describe topic or purpose",
  },
  {
    id: "8",
    code: "3.1.1",
    title: "Language of Page",
    level: "A",
    category: "Understandable",
    description:
      "The default human language of each page can be programmatically determined",
  },
  {
    id: "9",
    code: "3.2.1",
    title: "On Focus",
    level: "A",
    category: "Understandable",
    description:
      "When a component receives focus, it does not initiate a change of context",
  },
  {
    id: "10",
    code: "4.1.1",
    title: "Parsing",
    level: "A",
    category: "Robust",
    description:
      "Elements have complete start and end tags, are nested properly",
  },
  {
    id: "11",
    code: "4.1.2",
    title: "Name, Role, Value",
    level: "A",
    category: "Robust",
    description:
      "For all UI components, the name and role can be programmatically determined",
  },

  // Level AA
  {
    id: "12",
    code: "1.4.3",
    title: "Contrast (Minimum)",
    level: "AA",
    category: "Perceivable",
    description: "Text has a contrast ratio of at least 4.5:1",
  },
  {
    id: "13",
    code: "1.4.4",
    title: "Resize Text",
    level: "AA",
    category: "Perceivable",
    description:
      "Text can be resized up to 200% without loss of content or functionality",
  },
  {
    id: "14",
    code: "1.4.5",
    title: "Images of Text",
    level: "AA",
    category: "Perceivable",
    description: "Text is used instead of images of text",
  },
  {
    id: "15",
    code: "2.4.3",
    title: "Focus Order",
    level: "AA",
    category: "Operable",
    description:
      "Focusable components receive focus in an order that preserves meaning",
  },
  {
    id: "16",
    code: "2.4.5",
    title: "Multiple Ways",
    level: "AA",
    category: "Operable",
    description:
      "More than one way is available to locate a page within a set of pages",
  },
  {
    id: "17",
    code: "2.4.6",
    title: "Headings and Labels",
    level: "AA",
    category: "Operable",
    description: "Headings and labels describe topic or purpose",
  },
  {
    id: "18",
    code: "2.4.7",
    title: "Focus Visible",
    level: "AA",
    category: "Operable",
    description:
      "Any keyboard operable interface has a visible focus indicator",
  },
  {
    id: "19",
    code: "3.1.2",
    title: "Language of Parts",
    level: "AA",
    category: "Understandable",
    description:
      "The human language of each passage or phrase can be programmatically determined",
  },
  {
    id: "20",
    code: "3.2.3",
    title: "Consistent Navigation",
    level: "AA",
    category: "Understandable",
    description:
      "Navigation mechanisms repeated on multiple pages occur in the same order",
  },
  {
    id: "21",
    code: "3.2.4",
    title: "Consistent Identification",
    level: "AA",
    category: "Understandable",
    description:
      "Components with the same functionality are identified consistently",
  },
  {
    id: "22",
    code: "3.3.1",
    title: "Error Identification",
    level: "AA",
    category: "Understandable",
    description: "Errors are identified and described to the user in text",
  },
  {
    id: "23",
    code: "3.3.2",
    title: "Labels or Instructions",
    level: "AA",
    category: "Understandable",
    description:
      "Labels or instructions are provided when content requires user input",
  },
  {
    id: "24",
    code: "3.3.3",
    title: "Error Suggestion",
    level: "AA",
    category: "Understandable",
    description: "Suggestions for fixing input errors are provided",
  },
  {
    id: "25",
    code: "3.3.4",
    title: "Error Prevention (Legal)",
    level: "AA",
    category: "Understandable",
    description:
      "For legal/financial transactions, submissions are reversible, checked, or confirmed",
  },

  // Level AAA
  {
    id: "26",
    code: "1.4.6",
    title: "Contrast (Enhanced)",
    level: "AAA",
    category: "Perceivable",
    description: "Text has a contrast ratio of at least 7:1",
  },
  {
    id: "27",
    code: "1.4.8",
    title: "Visual Presentation",
    level: "AAA",
    category: "Perceivable",
    description:
      "For blocks of text, foreground and background colors can be selected by the user",
  },
  {
    id: "28",
    code: "2.4.8",
    title: "Location",
    level: "AAA",
    category: "Operable",
    description:
      "Information about the user's location within a set of pages is available",
  },
  {
    id: "29",
    code: "2.4.9",
    title: "Link Purpose (Link Only)",
    level: "AAA",
    category: "Operable",
    description:
      "The purpose of each link can be identified from the link text alone",
  },
  {
    id: "30",
    code: "2.4.10",
    title: "Section Headings",
    level: "AAA",
    category: "Operable",
    description: "Section headings are used to organize the content",
  },
  {
    id: "31",
    code: "3.1.3",
    title: "Unusual Words",
    level: "AAA",
    category: "Understandable",
    description:
      "A mechanism is available for identifying specific definitions of words or phrases used in an unusual way",
  },
  {
    id: "32",
    code: "3.1.4",
    title: "Abbreviations",
    level: "AAA",
    category: "Understandable",
    description:
      "A mechanism for identifying the expanded form or meaning of abbreviations is available",
  },
  {
    id: "33",
    code: "3.3.5",
    title: "Help",
    level: "AAA",
    category: "Understandable",
    description: "Context-sensitive help is available",
  },
  {
    id: "34",
    code: "3.3.6",
    title: "Error Prevention (All)",
    level: "AAA",
    category: "Understandable",
    description:
      "For all user input, submissions are reversible, checked, or confirmed",
  },
];

interface WCAGCheckSelectorProps {
  selectedChecks: string[];
  onSelectedChecksChange: (checks: string[]) => void;
}

export function WCAGCheckSelector({
  selectedChecks,
  onSelectedChecksChange,
}: WCAGCheckSelectorProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<"All" | "A" | "AA" | "AAA">(
    "All"
  );
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    A: true,
    AA: true,
    AAA: false,
  });

  // Filter checks based on search and level filter
  const filteredChecks = useMemo(() => {
    let checks = wcagChecksData;

    // Apply level filter
    if (activeFilter !== "All") {
      checks = checks.filter((check) => check.level === activeFilter);
    }

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      checks = checks.filter(
        (check) =>
          check.code.toLowerCase().includes(query) ||
          check.title.toLowerCase().includes(query) ||
          check.description.toLowerCase().includes(query)
      );
    }

    return checks;
  }, [searchQuery, activeFilter]);

  // Group checks by level
  const checksByLevel = useMemo(() => {
    const grouped: Record<string, WCAGCheck[]> = { A: [], AA: [], AAA: [] };
    filteredChecks.forEach((check) => {
      grouped[check.level].push(check);
    });
    return grouped;
  }, [filteredChecks]);

  const handleToggleCheck = (checkId: string) => {
    if (selectedChecks.includes(checkId)) {
      onSelectedChecksChange(selectedChecks.filter((id) => id !== checkId));
    } else {
      onSelectedChecksChange([...selectedChecks, checkId]);
    }
  };

  const handleSelectAll = () => {
    const allCheckIds = filteredChecks.map((check) => check.id);
    onSelectedChecksChange([...new Set([...selectedChecks, ...allCheckIds])]);
  };

  const handleDeselectAll = () => {
    const filteredCheckIds = new Set(filteredChecks.map((check) => check.id));
    onSelectedChecksChange(
      selectedChecks.filter((id) => !filteredCheckIds.has(id))
    );
  };

  const toggleSection = (level: string) => {
    setOpenSections((prev) => ({ ...prev, [level]: !prev[level] }));
  };

  const levelColors = {
    A: "bg-green-100 text-green-800 border-green-300",
    AA: "bg-blue-100 text-blue-800 border-blue-300",
    AAA: "bg-purple-100 text-purple-800 border-purple-300",
  };

  return (
    <div className='space-y-4'>
      {/* Header with Search and Filters */}
      <div className='space-y-3'>
        <div className='flex items-center justify-between'>
          <h3 className='text-lg text-gray-900'>Customize WCAG Checks</h3>
          <Badge
            variant='outline'
            className='bg-brand-teal/10 text-brand-teal border-brand-teal/30'
          >
            {selectedChecks.length} / {wcagChecksData.length} selected
          </Badge>
        </div>

        {/* Search Input */}
        <div className='relative'>
          <Search className='absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400' />
          <Input
            type='text'
            placeholder='Search checks by code, title, or description...'
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className='pl-10'
          />
        </div>

        {/* Filter Pills */}
        <div className='flex items-center gap-2 flex-wrap'>
          <span className='text-sm text-gray-600'>Filter by level:</span>
          {(["All", "A", "AA", "AAA"] as const).map((level) => (
            <button
              key={level}
              onClick={() => setActiveFilter(level)}
              className={cn(
                "px-3 py-1.5 rounded-full text-sm transition-all duration-200",
                activeFilter === level
                  ? "bg-brand-blue text-white shadow-md"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              )}
            >
              {level === "All" ? "All Levels" : `Level ${level}`}
              {level !== "All" && (
                <span className='ml-1.5 opacity-70'>
                  ({wcagChecksData.filter((c) => c.level === level).length})
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Select All / Deselect All */}
        <div className='flex items-center gap-2'>
          <Button
            type='button'
            variant='outline'
            size='sm'
            onClick={handleSelectAll}
            disabled={filteredChecks.length === 0}
          >
            Select All {activeFilter !== "All" ? `(${activeFilter})` : ""}
          </Button>
          <Button
            type='button'
            variant='outline'
            size='sm'
            onClick={handleDeselectAll}
            disabled={selectedChecks.length === 0}
          >
            Deselect All {activeFilter !== "All" ? `(${activeFilter})` : ""}
          </Button>
        </div>
      </div>

      {/* Checks grouped by level */}
      <div className='space-y-3'>
        {(["A", "AA", "AAA"] as const).map((level) => {
          const levelChecks = checksByLevel[level];
          if (levelChecks.length === 0) return null;

          return (
            <Collapsible
              key={level}
              open={openSections[level]}
              onOpenChange={() => toggleSection(level)}
            >
              <div className='border border-gray-200 rounded-lg overflow-hidden'>
                <CollapsibleTrigger className='w-full'>
                  <div className='flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors'>
                    <div className='flex items-center gap-3'>
                      {openSections[level] ? (
                        <ChevronUp className='h-4 w-4 text-gray-500' />
                      ) : (
                        <ChevronDown className='h-4 w-4 text-gray-500' />
                      )}
                      <Badge className={cn("text-xs", levelColors[level])}>
                        Level {level}
                      </Badge>
                      <span className='text-sm text-gray-700'>
                        {levelChecks.length} checks
                      </span>
                    </div>
                    <Badge variant='outline' className='bg-white'>
                      {
                        selectedChecks.filter((id) =>
                          levelChecks.some((check) => check.id === id)
                        ).length
                      }{" "}
                      selected
                    </Badge>
                  </div>
                </CollapsibleTrigger>

                <CollapsibleContent>
                  <div className='p-4 space-y-3 bg-white'>
                    {levelChecks.map((check) => (
                      <div
                        key={check.id}
                        className='flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors border border-gray-100'
                      >
                        <Checkbox
                          id={`check-${check.id}`}
                          checked={selectedChecks.includes(check.id)}
                          onCheckedChange={() => handleToggleCheck(check.id)}
                          className='mt-1'
                        />
                        <label
                          htmlFor={`check-${check.id}`}
                          className='flex-1 cursor-pointer space-y-1'
                        >
                          <div className='flex items-center gap-2'>
                            <span className='font-mono text-xs text-brand-blue bg-brand-blue/10 px-2 py-0.5 rounded'>
                              {check.code}
                            </span>
                            <span className='text-sm text-gray-900'>
                              {check.title}
                            </span>
                          </div>
                          <p className='text-xs text-gray-600 leading-relaxed'>
                            {check.description}
                          </p>
                        </label>
                      </div>
                    ))}
                  </div>
                </CollapsibleContent>
              </div>
            </Collapsible>
          );
        })}
      </div>

      {/* No results message */}
      {filteredChecks.length === 0 && (
        <div className='text-center py-12 text-gray-500'>
          <p>No checks found matching your search.</p>
          <button
            onClick={() => {
              setSearchQuery("");
              setActiveFilter("All");
            }}
            className='mt-2 text-brand-blue hover:underline text-sm'
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
