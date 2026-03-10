import { useState } from "react";
import { Card } from "./ui/card";
import { FeaturesHeader } from "./FeaturesHeader";
import { ChevronRight, ChevronDown } from "lucide-react";

interface PageAction {
  name: string;
  type?: "button" | "link";
  children?: PageAction[];
}

interface PageFlow {
  name: string;
  children?: PageAction[];
}

interface RoleSitemap {
  role: string;
  pages: PageFlow[];
}

// Define comprehensive page flows
const pageFlows: Record<string, PageAction[]> = {
  "Dashboard": [
    { name: "Quick Stats Cards" },
    { name: "Recent Scans Widget" },
    { name: "Activity Chart" },
    { name: "Quick Actions" }
  ],
  "Reports": [
    { name: "View All Reports" },
    { name: "Filter Reports", children: [
      { name: "By Date Range" },
      { name: "By Status" },
      { name: "By Type" }
    ]},
    { name: "Report Details", children: [
      { name: "View Issues" },
      { name: "Export Report" },
      { name: "Share Report" }
    ]}
  ],
  "Website Check": [
    { name: "Enter URL" },
    { name: "Configure Scan Options", children: [
      { name: "Select Standards (WCAG 2.1 A/AA/AAA)" },
      { name: "Set Depth Limit" },
      { name: "Enable JavaScript" }
    ]},
    { name: "Run Scan", type: "button" },
    { name: "View Results", children: [
      { name: "Issues Summary" },
      { name: "Detailed Report" },
      { name: "Export Results" }
    ]}
  ],
  "Manual Check": [
    { name: "Manual Check Form Tab", children: [
      { name: "Create New Record" },
      { name: "Fill Details (URL, Issue, etc.)" },
      { name: "Save Record", type: "button" }
    ]},
    { name: "Saved Records Tab", children: [
      { name: "View All Records" },
      { name: "Edit Record" },
      { name: "Delete Record" }
    ]},
    { name: "JAWS Import Tab", children: [
      { name: "Upload JAWS File" },
      { name: "Preview Records" },
      { name: "Import Records", type: "button" }
    ]}
  ],
  "PDF Check": [
    { name: "Upload PDF File" },
    { name: "Configure Options", children: [
      { name: "Select PDF/UA Standard" },
      { name: "Enable OCR" }
    ]},
    { name: "Run Scan", type: "button" },
    { name: "View Results", children: [
      { name: "Accessibility Issues" },
      { name: "PDF Preview" },
      { name: "Export Report" }
    ]}
  ],
  "Connectors": [
    { name: "View All Connectors", children: [
      { name: "Jira" },
      { name: "Azure DevOps" },
      { name: "GitHub Issues" },
      { name: "Asana" },
      { name: "Monday.com" },
      { name: "ClickUp" }
    ]},
    { name: "Add Connector", type: "button", children: [
      { name: "Select Platform" },
      { name: "Enter Credentials" },
      { name: "Save Configuration", type: "button" }
    ]},
    { name: "Configure Connector", children: [
      { name: "Edit Settings" },
      { name: "Map Fields" },
      { name: "Save Changes", type: "button" }
    ]},
    { name: "Test Connection", type: "button" }
  ],
  "Billing": [
    { name: "Current Plan Overview" },
    { name: "Change Plan", children: [
      { name: "Plan 1 (Free)", children: [
        { name: "View Features" },
        { name: "Current Plan / Downgrade", type: "button" }
      ]},
      { name: "Plan 2 (Pro - $49/mo)", children: [
        { name: "View Features" },
        { name: "Subscribe", type: "button" }
      ]},
      { name: "Plan 3 (Enterprise)", children: [
        { name: "View Features" },
        { name: "Request Demo", type: "button" }
      ]}
    ]},
    { name: "Payment Method", children: [
      { name: "Add Card" },
      { name: "Update Card" },
      { name: "Remove Card" }
    ]},
    { name: "Billing History" },
    { name: "Download Invoices" }
  ],
  "Profile Settings": [
    { name: "Edit Profile", children: [
      { name: "Update Name" },
      { name: "Update Email" },
      { name: "Upload Photo" },
      { name: "Save Changes", type: "button" }
    ]},
    { name: "Change Password", children: [
      { name: "Enter Current Password" },
      { name: "Enter New Password" },
      { name: "Confirm Password" },
      { name: "Update Password", type: "button" }
    ]},
    { name: "Notification Preferences", children: [
      { name: "Email Notifications" },
      { name: "Scan Alerts" },
      { name: "Weekly Reports" }
    ]},
    { name: "API Keys", children: [
      { name: "View Keys" },
      { name: "Generate New Key", type: "button" },
      { name: "Revoke Key" }
    ]}
  ],
  "Compliance": [
    { name: "Financials", children: [
      { name: "View Compliance Dashboard" },
      { name: "Financial Standards Overview" },
      { name: "Generate Compliance Report", type: "button", children: [
        { name: "Select Date Range" },
        { name: "Choose Standards" },
        { name: "Export Report" }
      ]},
      { name: "Audit Trail" }
    ]},
    { name: "Healthcare", children: [
      { name: "View Compliance Dashboard" },
      { name: "Healthcare Standards Overview" },
      { name: "Generate Compliance Report", type: "button", children: [
        { name: "Select Date Range" },
        { name: "Choose Standards" },
        { name: "Export Report" }
      ]},
      { name: "Audit Trail" }
    ]},
    { name: "Workforce", children: [
      { name: "View Compliance Dashboard" },
      { name: "Workforce Standards Overview" },
      { name: "Generate Compliance Report", type: "button", children: [
        { name: "Select Date Range" },
        { name: "Choose Standards" },
        { name: "Export Report" }
      ]},
      { name: "Audit Trail" }
    ]}
  ],
  "Docs": [
    { name: "Getting Started Guide" },
    { name: "User Manual" },
    { name: "API Documentation" },
    { name: "Video Tutorials" },
    { name: "FAQs" },
    { name: "Contact Support" }
  ],
  "Audit Logs": [
    { name: "View Audit Log" },
    { name: "Filter by Date Range" },
    { name: "Filter by User / Action" },
    { name: "Export Logs", type: "button" }
  ],
  "Role Access": [
    { name: "View Roles & Permissions" },
    { name: "Manage Team Members", children: [
      { name: "Invite User" },
      { name: "Edit Role" },
      { name: "Deactivate User" }
    ]},
    { name: "Assign User Roles", type: "button" }
  ]
};

// Role sitemaps aligned with Permissions page matrix (Super Admin, Company Admin, Billing Admin, Team Lead, Team Member, Compliance Officer, Auditor, Dev)
const roleSitemaps: RoleSitemap[] = [
  {
    role: "Super Admin",
    pages: [
      { name: "Dashboard", children: pageFlows["Dashboard"] },
      { name: "Audit Logs", children: pageFlows["Audit Logs"] },
      { name: "Reports", children: pageFlows["Reports"] },
      { name: "Website Check", children: pageFlows["Website Check"] },
      { name: "Manual Check", children: pageFlows["Manual Check"] },
      { name: "PDF Check", children: pageFlows["PDF Check"] },
      { name: "Compliance", children: pageFlows["Compliance"] },
      { name: "Connectors", children: pageFlows["Connectors"] },
      { name: "Billing", children: pageFlows["Billing"] },
      { name: "Profile Settings", children: pageFlows["Profile Settings"] },
      { name: "Role Access", children: pageFlows["Role Access"] },
      { name: "Docs", children: pageFlows["Docs"] }
    ]
  },
  {
    role: "Company Admin",
    pages: [
      { name: "Dashboard", children: pageFlows["Dashboard"] },
      { name: "Audit Logs", children: pageFlows["Audit Logs"] },
      { name: "Reports", children: pageFlows["Reports"] },
      { name: "Website Check", children: pageFlows["Website Check"] },
      { name: "Manual Check", children: pageFlows["Manual Check"] },
      { name: "PDF Check", children: pageFlows["PDF Check"] },
      { name: "Compliance", children: pageFlows["Compliance"] },
      { name: "Connectors", children: pageFlows["Connectors"] },
      { name: "Billing", children: pageFlows["Billing"] },
      { name: "Profile Settings", children: pageFlows["Profile Settings"] },
      { name: "Role Access", children: pageFlows["Role Access"] },
      { name: "Docs", children: pageFlows["Docs"] }
    ]
  },
  {
    role: "Billing Admin",
    pages: [
      { name: "Dashboard", children: pageFlows["Dashboard"] },
      { name: "Billing", children: pageFlows["Billing"] },
      { name: "Profile Settings", children: pageFlows["Profile Settings"] },
      { name: "Docs", children: pageFlows["Docs"] }
    ]
  },
  {
    role: "Team Lead",
    pages: [
      { name: "Dashboard", children: pageFlows["Dashboard"] },
      { name: "Audit Logs", children: pageFlows["Audit Logs"] },
      { name: "Reports", children: pageFlows["Reports"] },
      { name: "Website Check", children: pageFlows["Website Check"] },
      { name: "Manual Check", children: pageFlows["Manual Check"] },
      { name: "PDF Check", children: pageFlows["PDF Check"] },
      { name: "Compliance", children: pageFlows["Compliance"] },
      { name: "Connectors", children: pageFlows["Connectors"] },
      { name: "Profile Settings", children: pageFlows["Profile Settings"] },
      { name: "Role Access", children: pageFlows["Role Access"] },
      { name: "Docs", children: pageFlows["Docs"] }
    ]
  },
  {
    role: "Team Member",
    pages: [
      { name: "Dashboard", children: pageFlows["Dashboard"] },
      { name: "Reports", children: pageFlows["Reports"] },
      { name: "Website Check", children: pageFlows["Website Check"] },
      { name: "Manual Check", children: pageFlows["Manual Check"] },
      { name: "PDF Check", children: pageFlows["PDF Check"] },
      { name: "Compliance", children: pageFlows["Compliance"] },
      { name: "Profile Settings", children: pageFlows["Profile Settings"] },
      { name: "Docs", children: pageFlows["Docs"] }
    ]
  },
  {
    role: "Compliance Officer",
    pages: [
      { name: "Dashboard", children: pageFlows["Dashboard"] },
      { name: "Audit Logs", children: pageFlows["Audit Logs"] },
      { name: "Reports", children: pageFlows["Reports"] },
      { name: "Website Check", children: pageFlows["Website Check"] },
      { name: "Manual Check", children: pageFlows["Manual Check"] },
      { name: "PDF Check", children: pageFlows["PDF Check"] },
      { name: "Compliance", children: pageFlows["Compliance"] },
      { name: "Connectors", children: pageFlows["Connectors"] },
      { name: "Profile Settings", children: pageFlows["Profile Settings"] },
      { name: "Docs", children: pageFlows["Docs"] }
    ]
  },
  {
    role: "Auditor",
    pages: [
      { name: "Dashboard", children: pageFlows["Dashboard"] },
      { name: "Audit Logs", children: pageFlows["Audit Logs"] },
      { name: "Reports", children: pageFlows["Reports"] },
      { name: "Website Check", children: pageFlows["Website Check"] },
      { name: "PDF Check", children: pageFlows["PDF Check"] },
      { name: "Compliance", children: pageFlows["Compliance"] },
      { name: "Profile Settings", children: pageFlows["Profile Settings"] },
      { name: "Docs", children: pageFlows["Docs"] }
    ]
  },
  {
    role: "Dev",
    pages: [
      { name: "Dashboard", children: pageFlows["Dashboard"] },
      { name: "Audit Logs", children: pageFlows["Audit Logs"] },
      { name: "Website Check", children: pageFlows["Website Check"] },
      { name: "Manual Check", children: pageFlows["Manual Check"] },
      { name: "PDF Check", children: pageFlows["PDF Check"] },
      { name: "Connectors", children: pageFlows["Connectors"] },
      { name: "Profile Settings", children: pageFlows["Profile Settings"] },
      { name: "Docs", children: pageFlows["Docs"] }
    ]
  }
];

// Recursive component to render page flows with expand/collapse
function PageFlowItem({ 
  item, 
  depth = 0, 
  parentPath = "" 
}: { 
  item: PageAction; 
  depth?: number; 
  parentPath?: string;
}) {
  const itemPath = `${parentPath}/${item.name}`;
  const [isExpanded, setIsExpanded] = useState(false);
  const hasChildren = item.children && item.children.length > 0;

  return (
    <div>
      <div
        className={`flex items-start gap-2 py-1 ${hasChildren ? 'cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 rounded px-1' : ''}`}
        style={{ paddingLeft: `${depth * 16}px` }}
        onClick={() => hasChildren && setIsExpanded(!isExpanded)}
      >
        {hasChildren ? (
          isExpanded ? (
            <ChevronDown className="w-4 h-4 text-brand-blue dark:text-brand-teal flex-shrink-0 mt-0.5" />
          ) : (
            <ChevronRight className="w-4 h-4 text-brand-blue dark:text-brand-teal flex-shrink-0 mt-0.5" />
          )
        ) : (
          <div className="w-4 h-4 flex items-center justify-center flex-shrink-0">
            <div className="w-1.5 h-1.5 rounded-full bg-brand-blue dark:bg-brand-teal" />
          </div>
        )}
        <span className={`text-sm ${item.type === 'button' ? 'text-brand-blue dark:text-brand-teal' : 'text-muted-foreground'}`}>
          {item.type === 'button' ? `[${item.name}]` : item.name}
        </span>
      </div>
      {hasChildren && isExpanded && (
        <div className="mt-0.5">
          {item.children!.map((child, idx) => (
            <PageFlowItem
              key={`${itemPath}/${child.name}/${idx}`}
              item={child}
              depth={depth + 1}
              parentPath={itemPath}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function SitemapPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-[#171717]">
      <FeaturesHeader />
      <div className="max-w-[1600px] mx-auto px-6 py-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {roleSitemaps.map((roleSitemap, index) => (
            <Card key={index} className="p-6">
              {/* Role Header */}
              <div className="mb-4 pb-4 border-b border-border">
                <h3 className="text-brand-blue dark:text-white">{roleSitemap.role}</h3>
              </div>

              {/* Pages List with Expandable Flows */}
              <div className="space-y-1">
                {roleSitemap.pages.map((page, pageIdx) => (
                  <PageFlowItem
                    key={`${roleSitemap.role}/${page.name}/${pageIdx}`}
                    item={page}
                    depth={0}
                    parentPath={roleSitemap.role}
                  />
                ))}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
