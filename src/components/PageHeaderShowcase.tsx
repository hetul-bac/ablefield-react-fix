import { PageHeader } from "./PageHeader";
import { Breadcrumb } from "./Breadcrumb";
import { Tabs, TabsList, TabsTrigger } from "./ui/tabs";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Settings, FileDown, Plus } from "lucide-react";

export function PageHeaderShowcase() {
  return (
    <>
      <PageHeader
        title="PageHeader Component Showcase"
        description="All variations of the PageHeader component with breadcrumbs and tabs"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Example 1: Basic */}
        <Card className="p-6 bg-white border border-border">
          <h3 className="text-xl mb-4">1. Basic Title Only</h3>
          <div className="border rounded-lg overflow-hidden">
            <PageHeader title="Reports" bordered={false} />
          </div>
          <div className="mt-3 bg-muted/20 p-3 rounded">
            <code className="text-sm">
              {'<PageHeader title="Reports" />'}
            </code>
          </div>
        </Card>

        {/* Example 2: Title + Description */}
        <Card className="p-6 bg-white border border-border">
          <h3 className="text-xl mb-4">2. Title + Description</h3>
          <div className="border rounded-lg overflow-hidden">
            <PageHeader
              title="Compliance Healthcare"
              description="Monitor HIPAA compliance controls, security safeguards, and evidence management"
              bordered={false}
            />
          </div>
          <div className="mt-3 bg-muted/20 p-3 rounded">
            <code className="text-sm">
              {'<PageHeader title="..." description="..." />'}
            </code>
          </div>
        </Card>

        {/* Example 3: Title + Description + Actions */}
        <Card className="p-6 bg-white border border-border">
          <h3 className="text-xl mb-4">3. Title + Description + Actions</h3>
          <div className="border rounded-lg overflow-hidden">
            <PageHeader
              title="Dashboard"
              description="AI for Adaptive Assurance: Empowering organizations to achieve accessibility and compliance"
              bordered={false}
              actions={
                <>
                  <Button variant="outline" size="default">
                    <FileDown className="h-4 w-4" />
                    Export
                  </Button>
                  <Button size="default" className="bg-brand-blue hover:bg-brand-blue/90 text-white">
                    <Plus className="h-4 w-4" />
                    New Project
                  </Button>
                </>
              }
            />
          </div>
          <div className="mt-3 bg-muted/20 p-3 rounded">
            <code className="text-sm block whitespace-pre-wrap">
              {`<PageHeader
  title="..."
  description="..."
  actions={<>...</>}
/>`}
            </code>
          </div>
        </Card>

        {/* Example 4: Breadcrumb + Title + Description + Actions */}
        <Card className="p-6 bg-white border border-border">
          <h3 className="text-xl mb-4">4. Breadcrumb + Title + Description + Actions</h3>
          <div className="border rounded-lg overflow-hidden">
            <PageHeader
              title="Project Details"
              description="View and manage project settings, team members, and accessibility scan results"
              bordered={false}
              breadcrumb={
                <Breadcrumb
                  items={[
                    { label: "Projects", href: "/projects" },
                    { label: "Marketing Website" }
                  ]}
                />
              }
              actions={
                <Button size="default" className="bg-brand-blue hover:bg-brand-blue/90 text-white">
                  <Settings className="h-4 w-4" />
                  Configure
                </Button>
              }
            />
          </div>
          <div className="mt-3 bg-muted/20 p-3 rounded">
            <code className="text-sm block whitespace-pre-wrap">
              {`<PageHeader
  breadcrumb={
    <Breadcrumb
      items={[
        { label: "Projects", href: "/projects" },
        { label: "Marketing Website" }
      ]}
    />
  }
  title="..."
  description="..."
  actions={...}
/>`}
            </code>
          </div>
        </Card>

        {/* Example 5: Title + Tabs */}
        <Card className="p-6 bg-white border border-border">
          <h3 className="text-xl mb-4">5. Title + Description + Tabs</h3>
          <div className="border rounded-lg overflow-hidden">
            <PageHeader
              title="User Profile"
              description="Manage your account settings and preferences"
              bordered={false}
              tabs={
                <Tabs defaultValue="overview" className="w-full">
                  <TabsList className="bg-transparent border-0 h-auto p-0 space-x-4">
                    <TabsTrigger 
                      value="overview"
                      className="border-b-2 border-transparent rounded-none data-[state=active]:border-brand-blue data-[state=active]:bg-transparent px-1 pb-3"
                    >
                      Overview
                    </TabsTrigger>
                    <TabsTrigger 
                      value="settings"
                      className="border-b-2 border-transparent rounded-none data-[state=active]:border-brand-blue data-[state=active]:bg-transparent px-1 pb-3"
                    >
                      Settings
                    </TabsTrigger>
                    <TabsTrigger 
                      value="billing"
                      className="border-b-2 border-transparent rounded-none data-[state=active]:border-brand-blue data-[state=active]:bg-transparent px-1 pb-3"
                    >
                      Billing
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              }
            />
          </div>
          <div className="mt-3 bg-muted/20 p-3 rounded">
            <code className="text-sm block whitespace-pre-wrap">
              {`<PageHeader
  title="..."
  description="..."
  tabs={
    <Tabs defaultValue="overview">
      <TabsList className="bg-transparent border-0 h-auto p-0 space-x-4">
        <TabsTrigger 
          value="overview"
          className="border-b-2 border-transparent rounded-none 
                     data-[state=active]:border-brand-blue 
                     data-[state=active]:bg-transparent px-1 pb-3"
        >
          Overview
        </TabsTrigger>
        ...
      </TabsList>
    </Tabs>
  }
/>`}
            </code>
          </div>
        </Card>

        {/* Example 6: Breadcrumb + Title + Tabs + Actions */}
        <Card className="p-6 bg-white border border-border">
          <h3 className="text-xl mb-4">6. Breadcrumb + Title + Tabs + Actions (Full Featured)</h3>
          <div className="border rounded-lg overflow-hidden">
            <PageHeader
              title="Compliance Healthcare"
              bordered={false}
              breadcrumb={
                <Breadcrumb
                  items={[
                    { label: "Compliance", href: "/compliance" },
                    { label: "Healthcare (HIPAA)" }
                  ]}
                />
              }
              tabs={
                <Tabs defaultValue="overview" className="w-full">
                  <TabsList className="bg-transparent border-0 h-auto p-0 space-x-4">
                    <TabsTrigger 
                      value="overview"
                      className="border-b-2 border-transparent rounded-none data-[state=active]:border-brand-blue data-[state=active]:bg-transparent px-1 pb-3"
                    >
                      Overview
                    </TabsTrigger>
                    <TabsTrigger 
                      value="evidence"
                      className="border-b-2 border-transparent rounded-none data-[state=active]:border-brand-blue data-[state=active]:bg-transparent px-1 pb-3"
                    >
                      Evidence Library
                    </TabsTrigger>
                    <TabsTrigger 
                      value="rules"
                      className="border-b-2 border-transparent rounded-none data-[state=active]:border-brand-blue data-[state=active]:bg-transparent px-1 pb-3"
                    >
                      AI Rules
                    </TabsTrigger>
                    <TabsTrigger 
                      value="reports"
                      className="border-b-2 border-transparent rounded-none data-[state=active]:border-brand-blue data-[state=active]:bg-transparent px-1 pb-3"
                    >
                      Reports
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              }
              actions={
                <Button size="default" className="bg-brand-blue hover:bg-brand-blue/90 text-white">
                  <FileDown className="h-4 w-4" />
                  Export Report
                </Button>
              }
            />
          </div>
          <div className="mt-3 bg-muted/20 p-3 rounded">
            <code className="text-sm block whitespace-pre-wrap">
              {`<PageHeader
  breadcrumb={<Breadcrumb items={[...]} />}
  title="..."
  tabs={<Tabs>...</Tabs>}
  actions={...}
/>`}
            </code>
          </div>
        </Card>

        {/* Breadcrumb Component Examples */}
        <Card className="p-6 bg-white border border-border">
          <h2 className="text-2xl mb-6">Breadcrumb Component</h2>
          
          <div className="space-y-6">
            <div>
              <h3 className="text-xl mb-3">Two Levels</h3>
              <div className="border rounded-lg p-4">
                <Breadcrumb
                  items={[
                    { label: "Projects" }
                  ]}
                />
              </div>
              <div className="mt-3 bg-muted/20 p-3 rounded">
                <code className="text-sm">
                  {'<Breadcrumb items={[{ label: "Projects" }]} />'}
                </code>
              </div>
            </div>

            <div>
              <h3 className="text-xl mb-3">Three Levels with Links</h3>
              <div className="border rounded-lg p-4">
                <Breadcrumb
                  items={[
                    { label: "Projects", href: "/projects" },
                    { label: "Marketing Website" }
                  ]}
                />
              </div>
              <div className="mt-3 bg-muted/20 p-3 rounded">
                <code className="text-sm block whitespace-pre-wrap">
                  {`<Breadcrumb items={[
  { label: "Projects", href: "/projects" },
  { label: "Marketing Website" }
]} />`}
                </code>
              </div>
            </div>

            <div>
              <h3 className="text-xl mb-3">Deep Navigation (4+ Levels)</h3>
              <div className="border rounded-lg p-4">
                <Breadcrumb
                  items={[
                    { label: "Compliance", href: "/compliance" },
                    { label: "Healthcare", href: "/compliance/healthcare" },
                    { label: "Reports", href: "/compliance/healthcare/reports" },
                    { label: "Annual Audit 2024" }
                  ]}
                />
              </div>
              <div className="mt-3 bg-muted/20 p-3 rounded">
                <code className="text-sm block whitespace-pre-wrap">
                  {`<Breadcrumb items={[
  { label: "Compliance", href: "/compliance" },
  { label: "Healthcare", href: "/compliance/healthcare" },
  { label: "Reports", href: "/compliance/healthcare/reports" },
  { label: "Annual Audit 2024" }
]} />`}
                </code>
              </div>
            </div>
          </div>
        </Card>

        {/* Props Reference */}
        <Card className="p-6 bg-white border border-border">
          <h2 className="text-2xl mb-6">Props Reference</h2>
          
          <div className="space-y-6">
            <div>
              <h3 className="text-xl mb-3">PageHeader Props</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">Prop</th>
                      <th className="text-left p-2">Type</th>
                      <th className="text-left p-2">Required</th>
                      <th className="text-left p-2">Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b">
                      <td className="p-2"><code>title</code></td>
                      <td className="p-2">string</td>
                      <td className="p-2">✅ Yes</td>
                      <td className="p-2">Page title text</td>
                    </tr>
                    <tr className="border-b">
                      <td className="p-2"><code>description</code></td>
                      <td className="p-2">string</td>
                      <td className="p-2">❌ No</td>
                      <td className="p-2">Supporting text below title</td>
                    </tr>
                    <tr className="border-b">
                      <td className="p-2"><code>actions</code></td>
                      <td className="p-2">ReactNode</td>
                      <td className="p-2">❌ No</td>
                      <td className="p-2">Action buttons (right-aligned)</td>
                    </tr>
                    <tr className="border-b">
                      <td className="p-2"><code>breadcrumb</code></td>
                      <td className="p-2">ReactNode</td>
                      <td className="p-2">❌ No</td>
                      <td className="p-2">Breadcrumb navigation</td>
                    </tr>
                    <tr className="border-b">
                      <td className="p-2"><code>tabs</code></td>
                      <td className="p-2">ReactNode</td>
                      <td className="p-2">❌ No</td>
                      <td className="p-2">Tab navigation</td>
                    </tr>
                    <tr className="border-b">
                      <td className="p-2"><code>bordered</code></td>
                      <td className="p-2">boolean</td>
                      <td className="p-2">❌ No</td>
                      <td className="p-2">Show bottom border (default: true)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h3 className="text-xl mb-3">Breadcrumb Props</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">Prop</th>
                      <th className="text-left p-2">Type</th>
                      <th className="text-left p-2">Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b">
                      <td className="p-2"><code>items</code></td>
                      <td className="p-2">BreadcrumbItem[]</td>
                      <td className="p-2">Array of breadcrumb items</td>
                    </tr>
                    <tr className="border-b">
                      <td className="p-2"><code>items[].label</code></td>
                      <td className="p-2">string</td>
                      <td className="p-2">Display text for the item</td>
                    </tr>
                    <tr className="border-b">
                      <td className="p-2"><code>items[].href</code></td>
                      <td className="p-2">string (optional)</td>
                      <td className="p-2">Link URL (last item should not have href)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </Card>

        {/* Best Practices */}
        <Card className="p-6 bg-white border border-border">
          <h2 className="text-2xl mb-6">Best Practices</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h3 className="text-xl">PageHeader</h3>
              <ul className="space-y-2 text-sm">
                <li>• Use at the top of every page</li>
                <li>• Limit action buttons to 2-3</li>
                <li>• Keep descriptions 1-2 sentences</li>
                <li>• Use Primary Blue for actions</li>
                <li>• Full width matching header</li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-xl">Breadcrumb</h3>
              <ul className="space-y-2 text-sm">
                <li>• Use for deep navigation (3+ levels)</li>
                <li>• Last item = current page (no href)</li>
                <li>• Limit to 4-5 levels maximum</li>
                <li>• Keep labels concise (1-2 words)</li>
                <li>• Home icon is automatic</li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-xl">Tabs</h3>
              <ul className="space-y-2 text-sm">
                <li>• Use underline style in PageHeader</li>
                <li>• Active: brand-blue border</li>
                <li>• Limit to 4-6 tabs</li>
                <li>• Clear, concise labels</li>
                <li>• Consider dropdown for 7+ options</li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-xl">Layout</h3>
              <ul className="space-y-2 text-sm">
                <li>• PageHeader: Full width component</li>
                <li>• Content: max-w-7xl mx-auto</li>
                <li>• Padding: px-4 sm:px-6 lg:px-8</li>
                <li>• Spacing: py-8 for main content</li>
                <li>• Consistent with Header</li>
              </ul>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}
