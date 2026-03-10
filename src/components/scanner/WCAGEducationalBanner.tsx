import { useState } from "react";
import { Card, CardContent } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../ui/collapsible";
import { BookOpen, ChevronDown, CheckCircle2 } from "lucide-react";

export function WCAGEducationalBanner() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Card className='mt-6 bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-800'>
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <div className='p-4'>
          <div className='flex items-start justify-between gap-4'>
            <div className='flex items-start gap-3 flex-1'>
              <div className='p-2 rounded-lg bg-gray-100 dark:bg-gray-800'>
                <BookOpen className='w-5 h-5 text-gray-600 dark:text-gray-400' />
              </div>
              <div className='flex-1'>
                <h3 className='text-gray-900 dark:text-white mb-1'>
                  Understanding WCAG Compliance Levels
                </h3>
                <p className='text-sm text-gray-600 dark:text-gray-400'>
                  Learn about WCAG 2.1 levels A, AA, and AAA to choose the right
                  compliance standard for your website
                </p>
              </div>
            </div>
            <CollapsibleTrigger asChild>
              <Button
                variant='ghost'
                size='sm'
                className='flex-shrink-0'
                aria-label={
                  isOpen
                    ? "Hide WCAG educational banner"
                    : "Learn more about WCAG compliance levels"
                }
              >
                <span className='text-sm mr-1'>
                  {isOpen ? "Hide" : "Learn More"}
                </span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </Button>
            </CollapsibleTrigger>
          </div>
        </div>

        <CollapsibleContent>
          <CardContent className='pt-0 pb-6 px-4 border-t border-gray-200 dark:border-gray-800'>
            <div className='space-y-6 mt-6 ml-11'>
              {/* Level A */}
              <div className='space-y-3'>
                <div className='flex items-start justify-between gap-4'>
                  <div className='flex items-center gap-3'>
                    <Badge className='bg-blue-100 text-blue-700 hover:bg-blue-100 border-blue-200'>
                      Level A
                    </Badge>
                    <h4 className='text-gray-900 dark:text-white'>
                      Minimum Accessibility Requirements
                    </h4>
                  </div>
                  <div className='text-sm text-gray-600 dark:text-gray-400 flex-shrink-0'>
                    Basic & Essential
                  </div>
                </div>
                <p className='text-sm text-gray-600 dark:text-gray-400'>
                  The most basic web accessibility features. If these aren't
                  met, assistive technologies will have serious difficulties
                  accessing your content.
                </p>
                <div className='space-y-2'>
                  <div className='flex items-start gap-2'>
                    <CheckCircle2 className='w-4 h-4 text-brand-teal dark:text-brand-teal mt-0.5 flex-shrink-0' />
                    <p className='text-sm text-gray-700 dark:text-gray-300'>
                      Alternative text for all images
                    </p>
                  </div>
                  <div className='flex items-start gap-2'>
                    <CheckCircle2 className='w-4 h-4 text-brand-teal dark:text-brand-teal mt-0.5 flex-shrink-0' />
                    <p className='text-sm text-gray-700 dark:text-gray-300'>
                      Keyboard navigation without mouse
                    </p>
                  </div>
                  <div className='flex items-start gap-2'>
                    <CheckCircle2 className='w-4 h-4 text-brand-teal dark:text-brand-teal mt-0.5 flex-shrink-0' />
                    <p className='text-sm text-gray-700 dark:text-gray-300'>
                      Descriptive page titles and headings
                    </p>
                  </div>
                  <div className='flex items-start gap-2'>
                    <CheckCircle2 className='w-4 h-4 text-brand-teal dark:text-brand-teal mt-0.5 flex-shrink-0' />
                    <p className='text-sm text-gray-700 dark:text-gray-300'>
                      Form labels properly associated
                    </p>
                  </div>
                </div>
              </div>

              {/* Divider */}
              <div className='border-t border-gray-200 dark:border-gray-800'></div>

              {/* Level AA */}
              <div className='space-y-3'>
                <div className='flex items-start justify-between gap-4'>
                  <div className='flex items-center gap-3'>
                    <Badge className='bg-teal-100 text-teal-700 hover:bg-teal-100 border-teal-200'>
                      Level AA
                    </Badge>
                    <h4 className='text-gray-900 dark:text-white'>
                      Legally Required for Most Organizations
                    </h4>
                  </div>
                  <div className='text-sm text-gray-600 dark:text-gray-400 flex-shrink-0'>
                    Industry Standard (Recommended)
                  </div>
                </div>
                <p className='text-sm text-gray-600 dark:text-gray-400'>
                  The internationally recognized standard. Required by Section
                  508 (U.S. Federal), ADA (Americans with Disabilities Act), EN
                  301 549 (EU), and most accessibility laws worldwide.
                </p>
                <div className='space-y-2'>
                  <div className='flex items-start gap-2'>
                    <CheckCircle2 className='w-4 h-4 text-brand-teal dark:text-brand-teal mt-0.5 flex-shrink-0' />
                    <p className='text-sm text-gray-700 dark:text-gray-300'>
                      All Level A criteria + additional requirements
                    </p>
                  </div>
                  <div className='flex items-start gap-2'>
                    <CheckCircle2 className='w-4 h-4 text-brand-teal dark:text-brand-teal mt-0.5 flex-shrink-0' />
                    <p className='text-sm text-gray-700 dark:text-gray-300'>
                      Color contrast ratio of at least 4.5:1 for normal text
                    </p>
                  </div>
                  <div className='flex items-start gap-2'>
                    <CheckCircle2 className='w-4 h-4 text-brand-teal dark:text-brand-teal mt-0.5 flex-shrink-0' />
                    <p className='text-sm text-gray-700 dark:text-gray-300'>
                      Visible focus indicators on all interactive elements
                    </p>
                  </div>
                  <div className='flex items-start gap-2'>
                    <CheckCircle2 className='w-4 h-4 text-brand-teal dark:text-brand-teal mt-0.5 flex-shrink-0' />
                    <p className='text-sm text-gray-700 dark:text-gray-300'>
                      Touch targets at least 24x24 pixels
                    </p>
                  </div>
                  <div className='flex items-start gap-2'>
                    <CheckCircle2 className='w-4 h-4 text-brand-teal dark:text-brand-teal mt-0.5 flex-shrink-0' />
                    <p className='text-sm text-gray-700 dark:text-gray-300'>
                      Resizable text up to 200% without loss of content
                    </p>
                  </div>
                </div>
                <div className='bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-3 mt-3'>
                  <p className='text-sm text-gray-700 dark:text-gray-300'>
                    <strong>Legal Requirement:</strong> Most public-facing
                    websites, government sites, educational institutions, and
                    large businesses are legally required to meet Level AA.
                  </p>
                </div>
              </div>

              {/* Divider */}
              <div className='border-t border-gray-200 dark:border-gray-800'></div>

              {/* Level AAA */}
              <div className='space-y-3'>
                <div className='flex items-start justify-between gap-4'>
                  <div className='flex items-center gap-3'>
                    <Badge className='bg-purple-100 text-purple-700 hover:bg-purple-100 border-purple-200'>
                      Level AAA
                    </Badge>
                    <h4 className='text-gray-900 dark:text-white'>
                      Premium Accessibility Features
                    </h4>
                  </div>
                  <div className='text-sm text-gray-600 dark:text-gray-400 flex-shrink-0'>
                    Highest Standard (Optional)
                  </div>
                </div>
                <p className='text-sm text-gray-600 dark:text-gray-400'>
                  The most stringent accessibility standard. Provides the
                  highest level of access but can be difficult or impossible to
                  achieve site-wide for certain content types.
                </p>
                <div className='space-y-2'>
                  <div className='flex items-start gap-2'>
                    <CheckCircle2 className='w-4 h-4 text-brand-teal dark:text-brand-teal mt-0.5 flex-shrink-0' />
                    <p className='text-sm text-gray-700 dark:text-gray-300'>
                      All Level A and AA criteria + enhanced requirements
                    </p>
                  </div>
                  <div className='flex items-start gap-2'>
                    <CheckCircle2 className='w-4 h-4 text-brand-teal dark:text-brand-teal mt-0.5 flex-shrink-0' />
                    <p className='text-sm text-gray-700 dark:text-gray-300'>
                      Color contrast ratio of at least 7:1 for normal text
                    </p>
                  </div>
                  <div className='flex items-start gap-2'>
                    <CheckCircle2 className='w-4 h-4 text-brand-teal dark:text-brand-teal mt-0.5 flex-shrink-0' />
                    <p className='text-sm text-gray-700 dark:text-gray-300'>
                      Enhanced focus visibility with clearer indicators
                    </p>
                  </div>
                  <div className='flex items-start gap-2'>
                    <CheckCircle2 className='w-4 h-4 text-brand-teal dark:text-brand-teal mt-0.5 flex-shrink-0' />
                    <p className='text-sm text-gray-700 dark:text-gray-300'>
                      Sign language interpretation for multimedia content
                    </p>
                  </div>
                  <div className='flex items-start gap-2'>
                    <CheckCircle2 className='w-4 h-4 text-brand-teal dark:text-brand-teal mt-0.5 flex-shrink-0' />
                    <p className='text-sm text-gray-700 dark:text-gray-300'>
                      Extended audio descriptions for video content
                    </p>
                  </div>
                </div>
              </div>

              {/* Divider */}
              <div className='border-t border-gray-200 dark:border-gray-800'></div>

              {/* Recommendation */}
              <div className='bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-4'>
                <h4 className='text-gray-900 dark:text-white mb-2'>
                  Our Recommendation
                </h4>
                <p className='text-sm text-gray-700 dark:text-gray-300 mb-2'>
                  For most websites, <strong>Level AA compliance</strong> is the
                  sweet spot between legal requirements and user experience. It
                  covers 95% of accessibility barriers and is required by most
                  laws.
                </p>
                <p className='text-sm text-gray-600 dark:text-gray-400'>
                  Start with Level AA, then apply AAA to critical pages.
                </p>
              </div>

              {/* Quick Comparison Table */}
              <div className='border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden'>
                <table className='w-full text-sm'>
                  <thead className='bg-gray-50 dark:bg-gray-900'>
                    <tr>
                      <th className='text-left p-3 border-r border-gray-200 dark:border-gray-800 text-gray-900 dark:text-white'>
                        Feature
                      </th>
                      <th className='text-center p-3 border-r border-gray-200 dark:border-gray-800 text-gray-900 dark:text-white'>
                        Level A
                      </th>
                      <th className='text-center p-3 border-r border-gray-200 dark:border-gray-800 text-gray-900 dark:text-white'>
                        Level AA
                      </th>
                      <th className='text-center p-3 text-gray-900 dark:text-white'>
                        Level AAA
                      </th>
                    </tr>
                  </thead>
                  <tbody className='bg-white dark:bg-gray-950'>
                    <tr className='border-t border-gray-200 dark:border-gray-800'>
                      <td className='p-3 border-r border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300'>
                        Keyboard Navigation
                      </td>
                      <td className='text-center p-3 border-r border-gray-200 dark:border-gray-800'>
                        <CheckCircle2 className='w-4 h-4 text-brand-teal dark:text-brand-teal mx-auto' />
                      </td>
                      <td className='text-center p-3 border-r border-gray-200 dark:border-gray-800'>
                        <CheckCircle2 className='w-4 h-4 text-brand-teal dark:text-brand-teal mx-auto' />
                      </td>
                      <td className='text-center p-3'>
                        <CheckCircle2 className='w-4 h-4 text-brand-teal dark:text-brand-teal mx-auto' />
                      </td>
                    </tr>
                    <tr className='border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900'>
                      <td className='p-3 border-r border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300'>
                        Text Contrast
                      </td>
                      <td className='text-center p-3 border-r border-gray-200 dark:border-gray-800 text-xs text-gray-500 dark:text-gray-500'>
                        Not Required
                      </td>
                      <td className='text-center p-3 border-r border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300'>
                        <div className='text-xs'>4.5:1</div>
                      </td>
                      <td className='text-center p-3 text-gray-700 dark:text-gray-300'>
                        <div className='text-xs'>7:1</div>
                      </td>
                    </tr>
                    <tr className='border-t border-gray-200 dark:border-gray-800'>
                      <td className='p-3 border-r border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300'>
                        Touch Target Size
                      </td>
                      <td className='text-center p-3 border-r border-gray-200 dark:border-gray-800 text-xs text-gray-500 dark:text-gray-500'>
                        Not Required
                      </td>
                      <td className='text-center p-3 border-r border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300'>
                        <div className='text-xs'>24×24px</div>
                      </td>
                      <td className='text-center p-3 text-gray-700 dark:text-gray-300'>
                        <div className='text-xs'>44×44px</div>
                      </td>
                    </tr>
                    <tr className='border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900'>
                      <td className='p-3 border-r border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300'>
                        Sign Language
                      </td>
                      <td className='text-center p-3 border-r border-gray-200 dark:border-gray-800 text-xs text-gray-500 dark:text-gray-500'>
                        Not Required
                      </td>
                      <td className='text-center p-3 border-r border-gray-200 dark:border-gray-800 text-xs text-gray-500 dark:text-gray-500'>
                        Not Required
                      </td>
                      <td className='text-center p-3'>
                        <CheckCircle2 className='w-4 h-4 text-brand-teal dark:text-brand-teal mx-auto' />
                      </td>
                    </tr>
                    <tr className='border-t border-gray-200 dark:border-gray-800'>
                      <td className='p-3 border-r border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300'>
                        Legal Requirement
                      </td>
                      <td className='text-center p-3 border-r border-gray-200 dark:border-gray-800 text-xs text-gray-700 dark:text-gray-300'>
                        Minimum
                      </td>
                      <td className='text-center p-3 border-r border-gray-200 dark:border-gray-800 text-xs text-gray-900 dark:text-white'>
                        <strong>Standard</strong>
                      </td>
                      <td className='text-center p-3 text-xs text-gray-700 dark:text-gray-300'>
                        Optional
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
