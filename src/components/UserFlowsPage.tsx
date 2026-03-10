import { useState } from "react";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import {
  ArrowRight,
  UserCircle,
  User,
  Shield,
  Settings,
  Code,
  ChevronRight,
  CheckCircle2,
  FileText,
  BarChart3,
  Database,
  Globe,
  CreditCard,
  BookOpen,
  Activity,
  Users,
  Lock,
  Zap,
  DollarSign,
  FileCheck,
  Plug,
  ToggleLeft,
  UserPlus,
  AlertCircle,
  Eye,
  Download,
  RefreshCw,
  Clock,
  ShieldCheck,
  Check,
  X,
  Minus,
} from "lucide-react";
import { Button } from "./ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import AblefieldLogo1 from "../imports/AblefieldLogo1";

interface PageAccess {
  name: string;
  context: string;
}

interface RoleAccess {
  role: string;
  goal: string;
  pages: PageAccess[];
}

const navigationAccess: RoleAccess[] = [
  {
    role: "Executive / CIO",
    goal: "Decision & Oversight",
    pages: [
      { name: "Dashboard (Reports)", context: "High-level risk scores and trends (Dashboard A)" },
      { name: "Compliance (Financials)", context: "Top-level financial risk exposure summary." },
      { name: "Reports", context: "Access to historical Audit Summary Packs." },
      { name: "Billing", context: "Subscription management and usage overview." },
      { name: "Profile Settings", context: "User profile and preferences." },
      { name: "Docs", context: "Platform documentation." },
    ],
  },
  {
    role: "Compliance Officer",
    goal: "Investigation & Audit",
    pages: [
      { name: "Dashboard (Operational)", context: "The Compliance Workbench (Dashboard B) for triaging failed controls." },
      { name: "Compliance (Financials, Healthcare, Workforce)", context: "Detailed investigation and remediation tools across regulatory domains." },
      { name: "Accessibility", context: "Tools to validate compliance artifacts: Website Check, Manual Check, PDF Check." },
      { name: "Reports", context: "Generating the final Audit Pack bundle." },
      { name: "Profile Settings", context: "User profile and preferences." },
      { name: "Docs", context: "Platform documentation." },
    ],
  },
  {
    role: "Administrator",
    goal: "Configuration & Maintenance",
    pages: [
      { name: "Connectors", context: "Setup, configuration, and monitoring of all data integrations." },
      { name: "Dashboard (Operational)", context: "Operational health monitoring, ingestion queue status, and Audit Log Viewer." },
      { name: "Billing", context: "Management of the platform's payment and plan details." },
      { name: "Profile Settings", context: "User profile and preferences." },
      { name: "Docs", context: "Platform documentation." },
    ],
  },
  {
    role: "Developer / Engineer",
    goal: "Diagnostics & Debugging",
    pages: [
      { name: "Connectors", context: "Access to the Connector Test Harness (for diagnosing failures)." },
      { name: "Dashboard (Operational)", context: "Access to technical logs, model run artifacts, and system health checks." },
      { name: "Accessibility", context: "Using Website Check, Manual Check, PDF Check for testing integration points and APIs." },
      { name: "Profile Settings", context: "User profile and preferences." },
      { name: "Docs", context: "Platform documentation." },
    ],
  },
];

// Define all the feature data structures
const featureData = [
  {
    category: "Dashboard & Overview",
    icon: BarChart3,
    page: "Dashboard",
    features: [
      { name: "View Dashboard A (Executive)", access: { orgAdmin: "full", billingAdmin: "view", teamLead: "full", teamMember: "view", compliance: "full", auditor: "view", dev: "view" } },
      { name: "View Dashboard B (Operational)", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "full", teamMember: "view", compliance: "full", auditor: "view", dev: "full" } },
      { name: "Export dashboard data", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "full", teamMember: "no", compliance: "full", auditor: "view", dev: "no" } },
      { name: "View audit logs", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "limited", teamMember: "no", compliance: "full", auditor: "full", dev: "limited" } },
    ]
  },
  {
    category: "Reports & Compliance",
    icon: FileText,
    page: "Reports",
    features: [
      { name: "View historical reports", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "full", teamMember: "view", compliance: "full", auditor: "full", dev: "no" } },
      { name: "Generate new reports", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "full", teamMember: "no", compliance: "full", auditor: "no", dev: "no" } },
      { name: "Download reports", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "full", teamMember: "view", compliance: "full", auditor: "full", dev: "no" } },
      { name: "Share reports externally", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "approval", teamMember: "no", compliance: "full", auditor: "no", dev: "no" } },
    ]
  },
  {
    category: "Accessibility Testing",
    icon: Globe,
    page: "Accessibility",
    features: [
      { name: "Website Check", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "full", teamMember: "full", compliance: "full", auditor: "view", dev: "full" } },
      { name: "Manual Check", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "full", teamMember: "full", compliance: "full", auditor: "no", dev: "full" } },
      { name: "PDF Check", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "full", teamMember: "full", compliance: "full", auditor: "view", dev: "full" } },
      { name: "Save test results", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "full", teamMember: "full", compliance: "full", auditor: "no", dev: "full" } },
    ]
  },
  {
    category: "Compliance Pages",
    icon: ShieldCheck,
    page: "Compliance",
    features: [
      { name: "View Financials compliance", access: { orgAdmin: "full", billingAdmin: "view", teamLead: "full", teamMember: "view", compliance: "full", auditor: "full", dev: "no" } },
      { name: "View Healthcare compliance", access: { orgAdmin: "full", billingAdmin: "view", teamLead: "full", teamMember: "view", compliance: "full", auditor: "full", dev: "no" } },
      { name: "View Workforce compliance", access: { orgAdmin: "full", billingAdmin: "view", teamLead: "full", teamMember: "view", compliance: "full", auditor: "full", dev: "no" } },
      { name: "Update compliance data", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "limited", teamMember: "no", compliance: "full", auditor: "no", dev: "no" } },
    ]
  },
  {
    category: "Connectors & Integration",
    icon: Plug,
    page: "Connectors",
    features: [
      { name: "View connectors", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "view", teamMember: "no", compliance: "view", auditor: "no", dev: "full" } },
      { name: "Add new connectors", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "no", teamMember: "no", compliance: "no", auditor: "no", dev: "approval" } },
      { name: "Configure connectors", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "no", teamMember: "no", compliance: "no", auditor: "no", dev: "limited" } },
      { name: "Test connector connections", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "no", teamMember: "no", compliance: "no", auditor: "no", dev: "full" } },
    ]
  },
  {
    category: "Billing & Subscription",
    icon: CreditCard,
    page: "Billing",
    features: [
      { name: "View billing information", access: { orgAdmin: "full", billingAdmin: "full", teamLead: "no", teamMember: "no", compliance: "no", auditor: "no", dev: "no" } },
      { name: "Update payment methods", access: { orgAdmin: "full", billingAdmin: "full", teamMember: "no", teamLead: "no", compliance: "no", auditor: "no", dev: "no" } },
      { name: "Manage subscriptions", access: { orgAdmin: "full", billingAdmin: "full", teamLead: "no", teamMember: "no", compliance: "no", auditor: "no", dev: "no" } },
      { name: "View invoices", access: { orgAdmin: "full", billingAdmin: "full", teamLead: "no", teamMember: "no", compliance: "no", auditor: "no", dev: "no" } },
    ]
  },
  {
    category: "User Management & Settings",
    icon: Users,
    page: "Profile & Users",
    features: [
      { name: "View own profile", access: { orgAdmin: "full", billingAdmin: "full", teamLead: "full", teamMember: "full", compliance: "full", auditor: "full", dev: "full" } },
      { name: "Edit own profile", access: { orgAdmin: "full", billingAdmin: "full", teamLead: "full", teamMember: "full", compliance: "full", auditor: "full", dev: "full" } },
      { name: "Manage team members", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "limited", teamMember: "no", compliance: "no", auditor: "no", dev: "no" } },
      { name: "Assign user roles", access: { orgAdmin: "full", billingAdmin: "no", teamLead: "limited", teamMember: "no", compliance: "no", auditor: "no", dev: "no" } },
    ]
  },
];

const roleConfigs = [
  {
    key: "orgAdmin",
    name: "Super Admin",
    color: "from-purple-500 to-purple-600",
    icon: Shield,
    description: "Full tenant-level access including users, billing, connectors, and settings"
  },
  {
    key: "billingAdmin",
    name: "Billing Admin",
    color: "from-green-500 to-green-600",
    icon: CreditCard,
    description: "Dedicated billing and subscription management with limited operational access"
  },
  {
    key: "teamLead",
    name: "Team Lead",
    color: "from-blue-500 to-blue-600",
    icon: Users,
    description: "Team coordination with report generation and limited user management capabilities"
  },
  {
    key: "teamMember",
    name: "Team Member",
    color: "from-teal-500 to-teal-600",
    icon: User,
    description: "Standard operational access for daily testing and compliance work"
  },
  {
    key: "compliance",
    name: "Compliance Officer",
    color: "from-orange-500 to-orange-600",
    icon: ShieldCheck,
    description: "Specialized compliance investigation with audit pack generation capabilities"
  },
  {
    key: "auditor",
    name: "Auditor",
    color: "from-pink-500 to-pink-600",
    icon: Eye,
    description: "View-only access for external auditors with limited download permissions"
  },
  {
    key: "dev",
    name: "Dev",
    color: "from-indigo-500 to-indigo-600",
    icon: Code,
    description: "Technical access for connector testing and system diagnostics"
  }
];

// Access level indicator component
const AccessIndicator = ({ level }: { level: string }) => {
  const configs = {
    full: { icon: Check, text: "Full Access", color: "text-green-600 dark:text-green-400", bg: "bg-green-50 dark:bg-green-950/30" },
    view: { icon: Eye, text: "View Only", color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-50 dark:bg-blue-950/30" },
    limited: { icon: AlertCircle, text: "Limited", color: "text-yellow-600 dark:text-yellow-400", bg: "bg-yellow-50 dark:bg-yellow-950/30" },
    approval: { icon: Lock, text: "Requires Approval", color: "text-orange-600 dark:text-orange-400", bg: "bg-orange-50 dark:bg-orange-950/30" },
    no: { icon: X, text: "No Access", color: "text-gray-400 dark:text-gray-600", bg: "bg-gray-50 dark:bg-gray-950/30" }
  };

  const config = configs[level as keyof typeof configs] || configs.no;
  const Icon = config.icon;

  return (
    <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs ${config.color} ${config.bg}`}>
      <Icon className="w-3 h-3" />
      <span>{config.text}</span>
    </div>
  );
};

// Role-specific feature breakdown component
const RoleFeatureBreakdown = ({ roleKey }: { roleKey: string }) => {
  const role = roleConfigs.find(r => r.key === roleKey);
  if (!role) return null;

  const Icon = role.icon;

  return (
    <div className="space-y-6">
      {featureData.map((pageData, pageIdx) => (
        <Card key={pageIdx} className="p-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3 pb-4 border-b border-border">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-brand-blue to-brand-teal flex items-center justify-center">
                <pageData.icon className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-sm text-brand-blue dark:text-white">
                  {pageData.page}
                </div>
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-3 ml-13">
              {pageData.features.map((feature, featureIdx) => (
                <div key={featureIdx} className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-900/50">
                  <div className="flex-1">
                    <div className="text-xs text-muted-foreground mb-1.5">
                      {feature.name}
                    </div>
                    <AccessIndicator level={feature.access[roleKey]} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};

export function UserFlowsPage() {
  const [activeSection, setActiveSection] = useState("permissions");

  const scrollToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      const offset = 140; // Account for sticky header + nav
      const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
      const offsetPosition = elementPosition - offset;
      
      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth"
      });
    }
  };

  const handleLogoClick = () => {
    // Navigate to main app
    window.location.href = "https://ablefieldp.figma.site";
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#171717]">
      {/* Minimal Header with Logo */}
      <div className="sticky top-0 z-50 bg-white dark:bg-[#171717] border-b border-border">
        <div className="px-6 py-4">
          <button
            onClick={handleLogoClick}
            className="w-12 h-12 hover:opacity-80 transition-opacity"
          >
            <AblefieldLogo1 />
          </button>
        </div>

        {/* Sticky Navigation */}
        <div className="border-t border-border bg-gradient-to-r from-gray-50 to-white dark:from-gray-900/50 dark:to-gray-950/50">
          <div className="px-6 overflow-x-auto">
            <nav className="flex gap-1 min-w-max">
              <button
                onClick={() => scrollToSection("permissions")}
                className={`px-6 py-4 text-sm transition-all border-b-2 whitespace-nowrap ${
                  activeSection === "permissions"
                    ? "border-brand-blue text-brand-blue dark:text-brand-teal font-medium"
                    : "border-transparent text-[#717182] hover:text-brand-blue dark:hover:text-brand-teal"
                }`}
              >
                Permissions Matrix
              </button>
              <button
                onClick={() => scrollToSection("sitemap")}
                className={`px-6 py-4 text-sm transition-all border-b-2 whitespace-nowrap ${
                  activeSection === "sitemap"
                    ? "border-brand-blue text-brand-blue dark:text-brand-teal font-medium"
                    : "border-transparent text-[#717182] hover:text-brand-blue dark:hover:text-brand-teal"
                }`}
              >
                Application Sitemap
              </button>
              <button
                onClick={() => scrollToSection("roles")}
                className={`px-6 py-4 text-sm transition-all border-b-2 whitespace-nowrap ${
                  activeSection === "roles"
                    ? "border-brand-blue text-brand-blue dark:text-brand-teal font-medium"
                    : "border-transparent text-[#717182] hover:text-brand-blue dark:hover:text-brand-teal"
                }`}
              >
                Role-Based Access
              </button>
            </nav>
          </div>
        </div>
      </div>

      {/* Page Title */}
      <div className="px-6 py-12 border-b border-border bg-gradient-to-br from-brand-blue/5 to-brand-teal/5 dark:from-brand-blue/10 dark:to-brand-teal/10">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-brand-blue to-brand-teal flex items-center justify-center flex-shrink-0">
            <Users className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl lg:text-4xl text-brand-blue dark:text-white mb-2">User Flows & Role-Based Access</h1>
            <p className="text-muted-foreground">
              Comprehensive guide to platform navigation and permissions for all user types
            </p>
          </div>
        </div>
      </div>

      {/* Main Content - Full Width */}
      <div className="px-6 py-8">
        {/* Permissions Matrix Section */}
        <section id="permissions" className="mb-16 scroll-mt-40">
          <Card className="p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-blue to-brand-teal flex items-center justify-center">
                <ShieldCheck className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-brand-blue dark:text-white">
                  Permission Matrix by User Type
                </h2>
                <p className="text-sm text-muted-foreground">
                  Comprehensive access control matrix for all platform features
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-[200px]">Feature / Permission</TableHead>
                    <TableHead className="text-center min-w-[140px]">Super Admin</TableHead>
                    <TableHead className="text-center min-w-[140px]">Billing Admin</TableHead>
                    <TableHead className="text-center min-w-[140px]">Team Lead</TableHead>
                    <TableHead className="text-center min-w-[140px]">Team Member</TableHead>
                    <TableHead className="text-center min-w-[140px]">Compliance Officer</TableHead>
                    <TableHead className="text-center min-w-[140px]">Auditor</TableHead>
                    <TableHead className="text-center min-w-[140px]">Dev</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {/* Dashboard Section */}
                  <TableRow className="bg-gray-50 dark:bg-gray-900/50">
                    <TableCell colSpan={8}>
                      <div className="flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-brand-blue dark:text-brand-teal" />
                        <span className="text-brand-blue dark:text-white">Dashboard & Analytics</span>
                      </div>
                    </TableCell>
                  </TableRow>

                  {/* View Dashboard A */}
                  <TableRow>
                    <TableCell>View Dashboard A (Executive)</TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Eye className="w-5 h-5 mx-auto text-blue-600 dark:text-blue-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Eye className="w-5 h-5 mx-auto text-blue-600 dark:text-blue-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Eye className="w-5 h-5 mx-auto text-blue-600 dark:text-blue-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Eye className="w-5 h-5 mx-auto text-blue-600 dark:text-blue-400" />
                    </TableCell>
                  </TableRow>

                  {/* View Dashboard B */}
                  <TableRow>
                    <TableCell>View Dashboard B (Operational)</TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Eye className="w-5 h-5 mx-auto text-blue-600 dark:text-blue-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Eye className="w-5 h-5 mx-auto text-blue-600 dark:text-blue-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                  </TableRow>

                  {/* Export dashboard data */}
                  <TableRow>
                    <TableCell>Export dashboard data</TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Eye className="w-5 h-5 mx-auto text-blue-600 dark:text-blue-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                  </TableRow>

                  {/* View audit logs */}
                  <TableRow>
                    <TableCell>View audit logs</TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <AlertCircle className="w-5 h-5 mx-auto text-yellow-600 dark:text-yellow-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <AlertCircle className="w-5 h-5 mx-auto text-yellow-600 dark:text-yellow-400" />
                    </TableCell>
                  </TableRow>

                  {/* Reports Section */}
                  <TableRow className="bg-gray-50 dark:bg-gray-900/50">
                    <TableCell colSpan={8}>
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-brand-blue dark:text-brand-teal" />
                        <span className="text-brand-blue dark:text-white">Reports & Compliance</span>
                      </div>
                    </TableCell>
                  </TableRow>

                  {/* View historical reports */}
                  <TableRow>
                    <TableCell>View historical reports</TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Eye className="w-5 h-5 mx-auto text-blue-600 dark:text-blue-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                  </TableRow>

                  {/* Generate new reports */}
                  <TableRow>
                    <TableCell>Generate new reports</TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                  </TableRow>

                  {/* Download reports */}
                  <TableRow>
                    <TableCell>Download reports</TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Eye className="w-5 h-5 mx-auto text-blue-600 dark:text-blue-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                  </TableRow>

                  {/* Share reports externally */}
                  <TableRow>
                    <TableCell>Share reports externally</TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Lock className="w-5 h-5 mx-auto text-orange-600 dark:text-orange-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                  </TableRow>

                  {/* Accessibility Testing Section */}
                  <TableRow className="bg-gray-50 dark:bg-gray-900/50">
                    <TableCell colSpan={8}>
                      <div className="flex items-center gap-2">
                        <Globe className="w-4 h-4 text-brand-blue dark:text-brand-teal" />
                        <span className="text-brand-blue dark:text-white">Accessibility Testing</span>
                      </div>
                    </TableCell>
                  </TableRow>

                  {/* Website Check */}
                  <TableRow>
                    <TableCell>Website Check</TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Eye className="w-5 h-5 mx-auto text-blue-600 dark:text-blue-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                  </TableRow>

                  {/* Manual Check */}
                  <TableRow>
                    <TableCell>Manual Check</TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                  </TableRow>

                  {/* PDF Check */}
                  <TableRow>
                    <TableCell>PDF Check</TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Eye className="w-5 h-5 mx-auto text-blue-600 dark:text-blue-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                  </TableRow>

                  {/* Connectors Section */}
                  <TableRow className="bg-gray-50 dark:bg-gray-900/50">
                    <TableCell colSpan={8}>
                      <div className="flex items-center gap-2">
                        <Plug className="w-4 h-4 text-brand-blue dark:text-brand-teal" />
                        <span className="text-brand-blue dark:text-white">Connectors & Integration</span>
                      </div>
                    </TableCell>
                  </TableRow>

                  {/* View connectors */}
                  <TableRow>
                    <TableCell>View connectors</TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Eye className="w-5 h-5 mx-auto text-blue-600 dark:text-blue-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Eye className="w-5 h-5 mx-auto text-blue-600 dark:text-blue-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                  </TableRow>

                  {/* Add new connectors */}
                  <TableRow>
                    <TableCell>Add new connectors</TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Lock className="w-5 h-5 mx-auto text-orange-600 dark:text-orange-400" />
                    </TableCell>
                  </TableRow>

                  {/* Configure connectors */}
                  <TableRow>
                    <TableCell>Configure connectors</TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <AlertCircle className="w-5 h-5 mx-auto text-yellow-600 dark:text-yellow-400" />
                    </TableCell>
                  </TableRow>

                  {/* Billing Section */}
                  <TableRow className="bg-gray-50 dark:bg-gray-900/50">
                    <TableCell colSpan={8}>
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-brand-blue dark:text-brand-teal" />
                        <span className="text-brand-blue dark:text-white">Billing & Subscription</span>
                      </div>
                    </TableCell>
                  </TableRow>

                  {/* View billing information */}
                  <TableRow>
                    <TableCell>View billing information</TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                  </TableRow>

                  {/* Update payment methods */}
                  <TableRow>
                    <TableCell>Update payment methods</TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                  </TableRow>

                  {/* User Management Section */}
                  <TableRow className="bg-gray-50 dark:bg-gray-900/50">
                    <TableCell colSpan={8}>
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-brand-blue dark:text-brand-teal" />
                        <span className="text-brand-blue dark:text-white">User Management</span>
                      </div>
                    </TableCell>
                  </TableRow>

                  {/* Manage team members */}
                  <TableRow>
                    <TableCell>Manage team members</TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <AlertCircle className="w-5 h-5 mx-auto text-yellow-600 dark:text-yellow-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                  </TableRow>

                  {/* Assign user roles */}
                  <TableRow>
                    <TableCell>Assign user roles</TableCell>
                    <TableCell className="text-center">
                      <Check className="w-5 h-5 mx-auto text-green-600 dark:text-green-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <AlertCircle className="w-5 h-5 mx-auto text-yellow-600 dark:text-yellow-400" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                    <TableCell className="text-center">
                      <Minus className="w-4 h-4 mx-auto text-gray-300" />
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>

            {/* Legend */}
            <div className="mt-6 pt-6 border-t border-border">
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-600 dark:text-green-400" />
                  <span className="text-sm text-muted-foreground">Full Access</span>
                </div>
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span className="text-sm text-muted-foreground">View Only</span>
                </div>
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
                  <span className="text-sm text-muted-foreground">Limited Access</span>
                </div>
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                  <span className="text-sm text-muted-foreground">Requires Approval</span>
                </div>
                <div className="flex items-center gap-2">
                  <Minus className="w-4 h-4 text-gray-300" />
                  <span className="text-sm text-muted-foreground">No Access</span>
                </div>
              </div>
            </div>
          </Card>
        </section>

        {/* Sitemap Section */}
        <section id="sitemap" className="mb-16 scroll-mt-40">
          <Card className="p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-blue to-brand-teal flex items-center justify-center">
                <Globe className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-brand-blue dark:text-white">
                  Complete Application Sitemap
                </h2>
                <p className="text-sm text-muted-foreground">
                  Navigation guide organized by user role and common workflows
                </p>
              </div>
            </div>

            <div className="space-y-8">
              {navigationAccess.map((roleData, index) => (
                <div key={index} className="pb-8 border-b border-border last:border-0 last:pb-0">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-brand-blue to-brand-teal flex items-center justify-center">
                      <UserCircle className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-brand-blue dark:text-white">{roleData.role}</h3>
                      <p className="text-xs text-muted-foreground">{roleData.goal}</p>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 ml-13">
                    {roleData.pages.map((page, pageIndex) => (
                      <div
                        key={pageIndex}
                        className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900/50 border border-border hover:border-brand-blue dark:hover:border-brand-teal transition-colors"
                      >
                        <div className="flex items-start gap-2 mb-2">
                          <ChevronRight className="w-4 h-4 text-brand-blue dark:text-brand-teal mt-0.5 flex-shrink-0" />
                          <div className="text-sm text-brand-blue dark:text-white">
                            {page.name}
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground ml-6">
                          {page.context}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </section>

        {/* Role-Based Access Section */}
        <section id="roles" className="mb-16 scroll-mt-40">
          <Card className="p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-blue to-brand-teal flex items-center justify-center">
                <ShieldCheck className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-brand-blue dark:text-white">
                  Role-Based Feature Access
                </h2>
                <p className="text-sm text-muted-foreground">
                  Detailed breakdown of page and feature access for each role
                </p>
              </div>
            </div>

            {/* Role Tabs */}
            <Tabs defaultValue="orgAdmin" className="space-y-6">
              <TabsList className="grid w-full grid-cols-7">
                {roleConfigs.map(role => (
                  <TabsTrigger
                    key={role.key}
                    value={role.key}
                    className="flex flex-col items-center gap-1 py-3"
                  >
                    <role.icon className="w-4 h-4" />
                    <span className="text-xs">{role.name}</span>
                  </TabsTrigger>
                ))}
              </TabsList>

              {roleConfigs.map(role => (
                <TabsContent key={role.key} value={role.key} className="space-y-6">
                  {/* Role Overview */}
                  <Card className={`p-6 bg-gradient-to-br ${role.color} bg-opacity-10 border-opacity-50`}>
                    <div className="flex items-start gap-4">
                      <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${role.color} flex items-center justify-center flex-shrink-0`}>
                        <role.icon className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <h3 className="text-brand-blue dark:text-white mb-2">
                          {role.name}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {role.description}
                        </p>
                      </div>
                    </div>
                  </Card>

                  {/* Feature Breakdown */}
                  <RoleFeatureBreakdown roleKey={role.key} />
                </TabsContent>
              ))}
            </Tabs>
          </Card>
        </section>

        {/* Footer Note */}
        <Card className="p-6 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-950/20 dark:to-blue-950/20 border-purple-200 dark:border-purple-800">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900/40 flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <h3 className="text-brand-blue dark:text-white mb-2">
                Role-Based Security
              </h3>
              <p className="text-sm text-muted-foreground">
                All user roles are secured with granular permissions to ensure data privacy and compliance. Access levels are automatically enforced based on assigned roles, and all administrative actions are logged for audit purposes.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}