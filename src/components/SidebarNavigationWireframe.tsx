import { useState } from "react";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import {
  BarChart3,
  CheckCircle2,
  ClipboardList,
  FileText,
  Home,
  Layers,
  Settings,
  ChevronRight,
  Info,
  Eye,
  Monitor,
  Smartphone,
} from "lucide-react";
import { Alert, AlertDescription } from "./ui/alert";

export function SidebarNavigationWireframe() {
  const [activeSection, setActiveSection] = useState("summary");
  const [viewMode, setViewMode] = useState<"desktop" | "mobile">("desktop");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const navigationItems = [
    {
      id: "summary",
      label: "Scan Summary",
      icon: BarChart3,
      badge: null,
      description: "Overview of scan results and key metrics",
    },
    {
      id: "automated",
      label: "Automated Checks",
      icon: CheckCircle2,
      badge: "78",
      description: "86% of WCAG criteria tested automatically",
    },
    {
      id: "manual",
      label: "Manual Testing",
      icon: ClipboardList,
      badge: "13",
      description: "Tests requiring human judgment",
    },
    {
      id: "report",
      label: "Full Report",
      icon: FileText,
      badge: null,
      description: "Complete accessibility report export",
    },
  ];

  return (
    <div className='min-h-screen bg-gray-50 dark:bg-[oklch(0.205_0_0)] p-6 space-y-6'>
      {/* Header */}
      <div>
        <h1 className='text-2xl text-brand-blue dark:text-white mb-2'>
          Sidebar Navigation Wireframe
        </h1>
        <p className='text-muted-foreground'>
          Interactive preview of the proposed sidebar navigation for scan
          results pages
        </p>
      </div>

      {/* Controls */}
      <Card className='p-6 bg-white dark:bg-[oklch(0.269_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)]'>
        <div className='flex flex-wrap items-center gap-4'>
          <div className='flex items-center gap-2'>
            <span className='text-sm'>View Mode:</span>
            <div className='flex gap-2'>
              <Button
                size='sm'
                variant={viewMode === "desktop" ? "default" : "outline"}
                onClick={() => setViewMode("desktop")}
                className={
                  viewMode === "desktop"
                    ? "bg-brand-blue hover:bg-brand-blue/90"
                    : ""
                }
                aria-label='Desktop view'
              >
                <Monitor className='w-4 h-4 mr-2' />
                Desktop
              </Button>
              <Button
                size='sm'
                variant={viewMode === "mobile" ? "default" : "outline"}
                onClick={() => setViewMode("mobile")}
                className={
                  viewMode === "mobile"
                    ? "bg-brand-blue hover:bg-brand-blue/90"
                    : ""
                }
                aria-label='Mobile view'
              >
                <Smartphone className='w-4 h-4 mr-2' />
                Mobile
              </Button>
            </div>
          </div>

          {viewMode === "desktop" && (
            <div className='flex items-center gap-2'>
              <span className='text-sm'>Sidebar:</span>
              <Button
                size='sm'
                variant='outline'
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                aria-label={sidebarCollapsed ? "Expand" : "Collapse"}
                aria-expanded={sidebarCollapsed}
              >
                {sidebarCollapsed ? "Expand" : "Collapse"}
              </Button>
            </div>
          )}
        </div>
      </Card>

      {/* Design Notes */}
      <Alert className='bg-blue-50 dark:bg-blue-950/20 border-brand-blue/20'>
        <Info className='h-4 w-4 text-brand-blue' />
        <AlertDescription className='text-brand-blue dark:text-blue-300'>
          <strong>Design Notes:</strong> This sidebar would only appear on scan
          results pages. Click sections to see active states. Try desktop vs
          mobile views.
        </AlertDescription>
      </Alert>

      {/* Wireframe Preview */}
      <Card className='overflow-hidden bg-white dark:bg-[oklch(0.269_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)]'>
        <div className='bg-gray-100 dark:bg-[oklch(0.205_0_0)] px-4 py-3 border-b border-gray-200 dark:border-[oklch(0.269_0_0)] flex items-center justify-between'>
          <div className='flex items-center gap-2'>
            <Eye className='w-5 h-5 text-brand-teal' />
            <span className='text-sm text-brand-blue dark:text-white'>
              Preview: Scan Results Page with Sidebar
            </span>
          </div>
          <Badge variant='outline' className='text-xs'>
            {viewMode === "desktop" ? "1440px" : "375px"} viewport
          </Badge>
        </div>

        {/* Main Layout */}
        <div
          className={`relative ${
            viewMode === "mobile" ? "max-w-[375px] mx-auto" : ""
          }`}
          style={{ minHeight: "600px" }}
        >
          {viewMode === "desktop" ? (
            // Desktop Layout with Sidebar
            <div className='flex h-[600px]'>
              {/* Sidebar */}
              <div
                className={`bg-white dark:bg-[oklch(0.269_0_0)] border-r border-gray-200 dark:border-[oklch(0.269_0_0)] transition-all duration-300 ${
                  sidebarCollapsed ? "w-16" : "w-64"
                } flex-shrink-0 overflow-hidden`}
              >
                <div className='p-4 space-y-2'>
                  {navigationItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setActiveSection(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                        activeSection === item.id
                          ? "bg-brand-blue text-white"
                          : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[oklch(0.205_0_0)]"
                      }`}
                    >
                      <item.icon
                        className={`w-5 h-5 flex-shrink-0 ${
                          activeSection === item.id
                            ? "text-white"
                            : "text-brand-teal"
                        }`}
                      />
                      {!sidebarCollapsed && (
                        <>
                          <span className='text-sm flex-1 text-left'>
                            {item.label}
                          </span>
                          {item.badge && (
                            <Badge
                              variant='secondary'
                              className={`text-xs ${
                                activeSection === item.id
                                  ? "bg-white/20 text-white"
                                  : "bg-brand-teal/10 text-brand-teal"
                              }`}
                            >
                              {item.badge}
                            </Badge>
                          )}
                        </>
                      )}
                    </button>
                  ))}
                </div>

                {/* Sidebar Footer */}
                {!sidebarCollapsed && (
                  <div className='absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 dark:border-[oklch(0.269_0_0)] bg-gray-50 dark:bg-[oklch(0.205_0_0)]'>
                    <div className='text-xs text-muted-foreground space-y-1'>
                      <div className='flex items-center gap-2'>
                        <div className='w-2 h-2 rounded-full bg-green-500' />
                        <span>Scan completed</span>
                      </div>
                      <div>847 pages analyzed</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Main Content Area */}
              <div className='flex-1 overflow-y-auto bg-gray-50 dark:bg-[oklch(0.205_0_0)] p-6'>
                <ContentPreview
                  section={activeSection}
                  navigationItems={navigationItems}
                />
              </div>
            </div>
          ) : (
            // Mobile Layout with Floating Tab Bar
            <div className='h-[600px] flex flex-col bg-gray-50 dark:bg-[oklch(0.205_0_0)]'>
              {/* Mobile Content */}
              <div className='flex-1 overflow-y-auto p-4'>
                <ContentPreview
                  section={activeSection}
                  navigationItems={navigationItems}
                />
              </div>

              {/* Mobile Bottom Tab Bar */}
              <div className='bg-white dark:bg-[oklch(0.269_0_0)] border-t border-gray-200 dark:border-[oklch(0.269_0_0)] px-2 py-3'>
                <div className='flex justify-around items-center'>
                  {navigationItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setActiveSection(item.id)}
                      className='flex flex-col items-center gap-1 px-3 py-1 relative'
                    >
                      <item.icon
                        className={`w-5 h-5 ${
                          activeSection === item.id
                            ? "text-brand-blue"
                            : "text-gray-400"
                        }`}
                      />
                      <span
                        className={`text-xs ${
                          activeSection === item.id
                            ? "text-brand-blue"
                            : "text-gray-500"
                        }`}
                      >
                        {item.label.split(" ")[0]}
                      </span>
                      {item.badge && (
                        <div className='absolute -top-1 -right-1 w-4 h-4 bg-brand-teal text-white text-xs rounded-full flex items-center justify-center'>
                          {item.badge}
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Feature Breakdown */}
      <div className='grid md:grid-cols-2 gap-6'>
        {/* Desktop Features */}
        <Card className='p-6 bg-white dark:bg-[oklch(0.269_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)]'>
          <div className='flex items-center gap-2 mb-4'>
            <Monitor className='w-5 h-5 text-brand-blue' />
            <h3 className='text-brand-blue dark:text-white'>
              Desktop Sidebar Features
            </h3>
          </div>
          <ul className='space-y-3 text-sm'>
            <li className='flex items-start gap-2'>
              <CheckCircle2 className='w-4 h-4 text-green-600 mt-0.5 flex-shrink-0' />
              <span>
                <strong>Sticky positioning:</strong> Stays visible while
                scrolling
              </span>
            </li>
            <li className='flex items-start gap-2'>
              <CheckCircle2 className='w-4 h-4 text-green-600 mt-0.5 flex-shrink-0' />
              <span>
                <strong>Collapsible:</strong> Can minimize to icon-only for more
                space
              </span>
            </li>
            <li className='flex items-start gap-2'>
              <CheckCircle2 className='w-4 h-4 text-green-600 mt-0.5 flex-shrink-0' />
              <span>
                <strong>Active indicators:</strong> Shows current section
              </span>
            </li>
            <li className='flex items-start gap-2'>
              <CheckCircle2 className='w-4 h-4 text-green-600 mt-0.5 flex-shrink-0' />
              <span>
                <strong>Count badges:</strong> Shows number of checks per
                section
              </span>
            </li>
            <li className='flex items-start gap-2'>
              <CheckCircle2 className='w-4 h-4 text-green-600 mt-0.5 flex-shrink-0' />
              <span>
                <strong>Scan status:</strong> Footer shows scan completion info
              </span>
            </li>
          </ul>
        </Card>

        {/* Mobile Features */}
        <Card className='p-6 bg-white dark:bg-[oklch(0.269_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)]'>
          <div className='flex items-center gap-2 mb-4'>
            <Smartphone className='w-5 h-5 text-brand-teal' />
            <h3 className='text-brand-blue dark:text-white'>
              Mobile Tab Bar Features
            </h3>
          </div>
          <ul className='space-y-3 text-sm'>
            <li className='flex items-start gap-2'>
              <CheckCircle2 className='w-4 h-4 text-green-600 mt-0.5 flex-shrink-0' />
              <span>
                <strong>Bottom fixed:</strong> Always accessible, thumb-friendly
              </span>
            </li>
            <li className='flex items-start gap-2'>
              <CheckCircle2 className='w-4 h-4 text-green-600 mt-0.5 flex-shrink-0' />
              <span>
                <strong>Icon + label:</strong> Compact with clear labels
              </span>
            </li>
            <li className='flex items-start gap-2'>
              <CheckCircle2 className='w-4 h-4 text-green-600 mt-0.5 flex-shrink-0' />
              <span>
                <strong>Badge dots:</strong> Shows counts on mobile icons
              </span>
            </li>
            <li className='flex items-start gap-2'>
              <CheckCircle2 className='w-4 h-4 text-green-600 mt-0.5 flex-shrink-0' />
              <span>
                <strong>Color indicators:</strong> Active state is brand blue
              </span>
            </li>
            <li className='flex items-start gap-2'>
              <CheckCircle2 className='w-4 h-4 text-green-600 mt-0.5 flex-shrink-0' />
              <span>
                <strong>No menu overlay:</strong> Direct navigation without
                modals
              </span>
            </li>
          </ul>
        </Card>
      </div>

      {/* Implementation Notes */}
      <Card className='p-6 bg-white dark:bg-[oklch(0.269_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)]'>
        <h3 className='text-brand-blue dark:text-white mb-4 flex items-center gap-2'>
          <Layers className='w-5 h-5' />
          Implementation Scope
        </h3>
        <div className='grid md:grid-cols-3 gap-4 text-sm'>
          <div className='space-y-2'>
            <h4 className='text-brand-teal'>✅ Where It Would Appear</h4>
            <ul className='list-disc list-inside space-y-1 text-muted-foreground'>
              <li>Website scan results page</li>
              <li>PDF scan results page</li>
              <li>Manual testing page</li>
              <li>Full report view</li>
            </ul>
          </div>
          <div className='space-y-2'>
            <h4 className='text-brand-teal'>❌ Where It Won't Appear</h4>
            <ul className='list-disc list-inside space-y-1 text-muted-foreground'>
              <li>Dashboard</li>
              <li>Projects page</li>
              <li>Settings</li>
              <li>Billing pages</li>
            </ul>
          </div>
          <div className='space-y-2'>
            <h4 className='text-brand-teal'>🎨 Brand Consistency</h4>
            <ul className='list-disc list-inside space-y-1 text-muted-foreground'>
              <li>Brand blue for active states</li>
              <li>Teal for icons/accents</li>
              <li>White cards with grey borders</li>
              <li>Matches existing UI patterns</li>
            </ul>
          </div>
        </div>
      </Card>

      {/* Feedback Section */}
      <Card className='p-6 bg-gradient-to-br from-brand-blue/5 to-brand-teal/5 border-brand-blue/20'>
        <h3 className='text-brand-blue dark:text-white mb-4'>
          Your Feedback Needed
        </h3>
        <div className='space-y-4 text-sm'>
          <p className='text-muted-foreground'>
            Before implementing this across all scan pages, please review:
          </p>
          <div className='grid md:grid-cols-2 gap-3'>
            <div className='bg-white dark:bg-[oklch(0.269_0_0)] rounded-lg p-4 border border-gray-200 dark:border-[oklch(0.269_0_0)]'>
              <strong className='text-brand-blue dark:text-white'>
                1. Navigation Items
              </strong>
              <p className='text-muted-foreground mt-1'>
                Are these 4 sections the right ones? Should we add/remove any?
              </p>
            </div>
            <div className='bg-white dark:bg-[oklch(0.269_0_0)] rounded-lg p-4 border border-gray-200 dark:border-[oklch(0.269_0_0)]'>
              <strong className='text-brand-blue dark:text-white'>
                2. Desktop Layout
              </strong>
              <p className='text-muted-foreground mt-1'>
                Does the sidebar width and positioning work for you?
              </p>
            </div>
            <div className='bg-white dark:bg-[oklch(0.269_0_0)] rounded-lg p-4 border border-gray-200 dark:border-[oklch(0.269_0_0)]'>
              <strong className='text-brand-blue dark:text-white'>
                3. Mobile Approach
              </strong>
              <p className='text-muted-foreground mt-1'>
                Is the bottom tab bar better than a hamburger menu?
              </p>
            </div>
            <div className='bg-white dark:bg-[oklch(0.269_0_0)] rounded-lg p-4 border border-gray-200 dark:border-[oklch(0.269_0_0)]'>
              <strong className='text-brand-blue dark:text-white'>
                4. Visual Style
              </strong>
              <p className='text-muted-foreground mt-1'>
                Does this match your brand and design expectations?
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

// Content Preview Component
function ContentPreview({
  section,
  navigationItems,
}: {
  section: string;
  navigationItems: Array<{
    id: string;
    label: string;
    description: string;
    badge: string | null;
  }>;
}) {
  const currentItem = navigationItems.find((item) => item.id === section);

  return (
    <div className='space-y-4'>
      {/* Section Header */}
      <div>
        <div className='flex items-center gap-2 mb-2'>
          <div className='w-1 h-6 bg-brand-blue rounded-full' />
          <h2 className='text-xl text-brand-blue dark:text-white'>
            {currentItem?.label}
          </h2>
          {currentItem?.badge && (
            <Badge className='bg-brand-teal text-white'>
              {currentItem.badge} items
            </Badge>
          )}
        </div>
        <p className='text-sm text-muted-foreground ml-5'>
          {currentItem?.description}
        </p>
      </div>

      {/* Mock Content Cards */}
      <div className='space-y-3 ml-5'>
        {[1, 2, 3].map((i) => (
          <Card
            key={i}
            className='p-4 bg-white dark:bg-[oklch(0.269_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)]'
          >
            <div className='flex items-center gap-3'>
              <div className='w-8 h-8 rounded-lg bg-gray-200 dark:bg-[oklch(0.205_0_0)] animate-pulse' />
              <div className='flex-1 space-y-2'>
                <div className='h-4 bg-gray-200 dark:bg-[oklch(0.205_0_0)] rounded animate-pulse w-3/4' />
                <div className='h-3 bg-gray-100 dark:bg-[oklch(0.205_0_0)] rounded animate-pulse w-1/2' />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Annotation */}
      <Alert className='ml-5'>
        <Info className='h-4 w-4' />
        <AlertDescription>
          <strong>Note:</strong> This is placeholder content. The actual{" "}
          {currentItem?.label} section would display your real scan data and
          results here.
        </AlertDescription>
      </Alert>
    </div>
  );
}
