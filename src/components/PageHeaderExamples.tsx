import { PageHeader } from "./PageHeader";
import { Button } from "./ui/button";
import { Plus, FileDown, Settings, Filter } from "lucide-react";

/**
 * PageHeader Component Examples
 * 
 * This file demonstrates all variations of the PageHeader component
 * for reference when implementing across different pages.
 */

export function PageHeaderExamples() {
  return (
    <div className="space-y-12 bg-background min-h-screen">
      {/* Example 1: Dashboard - Full featured */}
      <div>
        <div className="p-4 bg-muted/20">
          <h2 className="text-xl mb-2">Example 1: Dashboard (Full Featured)</h2>
          <p className="text-sm text-muted-foreground">
            Title + Description + Multiple Actions
          </p>
        </div>
        <PageHeader
          title="Dashboard"
          description="AI for Adaptive Assurance: Empowering organizations to achieve accessibility and compliance through GenAI, AI agents, and intelligent automation"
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

      {/* Example 2: Simple Title Only */}
      <div>
        <div className="p-4 bg-muted/20">
          <h2 className="text-xl mb-2">Example 2: Simple (Title Only)</h2>
          <p className="text-sm text-muted-foreground">
            Minimal header with just a title
          </p>
        </div>
        <PageHeader title="Reports" />
      </div>

      {/* Example 3: Title + Description, No Actions */}
      <div>
        <div className="p-4 bg-muted/20">
          <h2 className="text-xl mb-2">Example 3: Title + Description</h2>
          <p className="text-sm text-muted-foreground">
            Informative header without action buttons
          </p>
        </div>
        <PageHeader
          title="Compliance Healthcare"
          description="Monitor HIPAA compliance controls, security safeguards, and evidence management for healthcare regulations"
        />
      </div>

      {/* Example 4: Title + Single Action */}
      <div>
        <div className="p-4 bg-muted/20">
          <h2 className="text-xl mb-2">Example 4: Single Action Button</h2>
          <p className="text-sm text-muted-foreground">
            Title with one primary action
          </p>
        </div>
        <PageHeader
          title="User Management"
          description="Manage team members, roles, and permissions across your organization"
          actions={
            <Button size="default" className="bg-brand-blue hover:bg-brand-blue/90 text-white">
              <Plus className="h-4 w-4" />
              Add User
            </Button>
          }
        />
      </div>

      {/* Example 5: Transparent Background */}
      <div>
        <div className="p-4 bg-muted/20">
          <h2 className="text-xl mb-2">Example 5: Transparent Variant</h2>
          <p className="text-sm text-muted-foreground">
            For pages that need seamless integration with content
          </p>
        </div>
        <PageHeader
          title="Settings"
          description="Configure your workspace preferences and integrations"
          variant="transparent"
          actions={
            <Button variant="outline" size="default">
              <Settings className="h-4 w-4" />
              Advanced
            </Button>
          }
        />
      </div>

      {/* Example 6: Multiple Actions with Filter */}
      <div>
        <div className="p-4 bg-muted/20">
          <h2 className="text-xl mb-2">Example 6: Multiple Actions</h2>
          <p className="text-sm text-muted-foreground">
            Complex header with filter, export, and create actions
          </p>
        </div>
        <PageHeader
          title="Accessibility Scans"
          description="View and manage all accessibility scan results across your projects"
          actions={
            <>
              <Button variant="outline" size="default">
                <Filter className="h-4 w-4" />
                Filter
              </Button>
              <Button variant="outline" size="default">
                <FileDown className="h-4 w-4" />
                Export
              </Button>
              <Button size="default" className="bg-brand-blue hover:bg-brand-blue/90 text-white">
                <Plus className="h-4 w-4" />
                New Scan
              </Button>
            </>
          }
        />
      </div>

      {/* Example 7: No Border */}
      <div>
        <div className="p-4 bg-muted/20">
          <h2 className="text-xl mb-2">Example 7: No Border</h2>
          <p className="text-sm text-muted-foreground">
            Clean header without bottom border
          </p>
        </div>
        <PageHeader
          title="Billing & Subscriptions"
          description="Manage your subscription plan, payment methods, and billing history"
          bordered={false}
          actions={
            <Button variant="outline" size="default">
              View Invoices
            </Button>
          }
        />
      </div>

      {/* Usage Code Examples */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-muted rounded-lg p-6">
          <h2 className="text-2xl mb-4">Usage Examples</h2>
          
          <div className="space-y-6">
            <div>
              <h3 className="text-lg mb-2">Basic Usage:</h3>
              <pre className="bg-background p-4 rounded-md overflow-x-auto text-sm">
{`<PageHeader 
  title="Dashboard"
  description="Your description here"
/>`}
              </pre>
            </div>

            <div>
              <h3 className="text-lg mb-2">With Actions:</h3>
              <pre className="bg-background p-4 rounded-md overflow-x-auto text-sm">
{`<PageHeader 
  title="Dashboard"
  description="Your description here"
  actions={
    <>
      <Button variant="outline">
        <FileDown className="h-4 w-4" />
        Export
      </Button>
      <Button className="bg-brand-blue hover:bg-brand-blue/90 text-white">
        <Plus className="h-4 w-4" />
        New Project
      </Button>
    </>
  }
/>`}
              </pre>
            </div>

            <div>
              <h3 className="text-lg mb-2">Props Reference:</h3>
              <div className="bg-background p-4 rounded-md text-sm space-y-2">
                <p><strong>title</strong> (required): Page title text</p>
                <p><strong>description</strong> (optional): Supporting text below title</p>
                <p><strong>actions</strong> (optional): React nodes for action buttons</p>
                <p><strong>bordered</strong> (optional): Show bottom border (default: true)</p>
                <p><strong>variant</strong> (optional): "default" or "transparent" (default: "default")</p>
                <p><strong>className</strong> (optional): Additional CSS classes</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
