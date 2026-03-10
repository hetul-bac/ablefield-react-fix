import { useState } from "react";
import { Card } from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import {
  Shield,
  User,
  ShieldCheck,
  Code,
  Eye,
  CreditCard,
  Users,
  Check,
  AlertCircle,
  Lock,
  X,
  BarChart3,
  FileText,
  Globe,
  Plug,
  Building2,
} from "lucide-react";
import { FeaturesHeader } from "./FeaturesHeader";

// Feature data with access levels - matches PermissionsPage exactly
const featureData = [
  {
    category: "Dashboard & Analytics",
    icon: BarChart3,
    features: [
      {
        name: "View Dashboard",
        access: {
          orgAdmin: "full",
          companyAdmin: "full",
          billingAdmin: "view",
          teamLead: "full",
          teamMember: "view",
          compliance: "full",
          auditor: "view",
          dev: "view",
        },
      },
      // {
      //   name: "View Dashboard B (Operational)",
      //   access: {
      //     orgAdmin: "full",
      //     billingAdmin: "no",
      //     teamLead: "full",
      //     teamMember: "view",
      //     compliance: "full",
      //     auditor: "view",
      //     dev: "full",
      //   },
      // },
      // {
      //   name: "Export dashboard data",
      //   access: {
      //     orgAdmin: "full",
      //     billingAdmin: "no",
      //     teamLead: "full",
      //     teamMember: "no",
      //     compliance: "full",
      //     auditor: "view",
      //     dev: "no",
      //   },
      // },
      {
        name: "View audit logs",
        access: {
          orgAdmin: "full",
          companyAdmin: "full",
          billingAdmin: "no",
          teamLead: "limited",
          teamMember: "no",
          compliance: "full",
          auditor: "full",
          dev: "limited",
        },
      },
    ],
  },
  {
    category: "Reports & Compliance",
    icon: FileText,
    features: [
      {
        name: "View historical reports",
        access: {
          orgAdmin: "full",
          companyAdmin: "full",
          billingAdmin: "no",
          teamLead: "full",
          teamMember: "view",
          compliance: "full",
          auditor: "full",
          dev: "no",
        },
      },
      {
        name: "Generate new reports",
        access: {
          orgAdmin: "full",
          companyAdmin: "full",
          billingAdmin: "no",
          teamLead: "full",
          teamMember: "no",
          compliance: "full",
          auditor: "no",
          dev: "no",
        },
      },
      {
        name: "Download reports",
        access: {
          orgAdmin: "full",
          companyAdmin: "full",
          billingAdmin: "no",
          teamLead: "full",
          teamMember: "view",
          compliance: "full",
          auditor: "full",
          dev: "no",
        },
      },
    ],
  },
  {
    category: "Accessibility Testing",
    icon: Globe,
    features: [
      {
        name: "Website Check",
        access: {
          orgAdmin: "full",
          companyAdmin: "full",
          billingAdmin: "no",
          teamLead: "full",
          teamMember: "full",
          compliance: "full",
          auditor: "view",
          dev: "full",
        },
      },
      {
        name: "Manual Check",
        access: {
          orgAdmin: "full",
          companyAdmin: "full",
          billingAdmin: "no",
          teamLead: "full",
          teamMember: "full",
          compliance: "full",
          auditor: "no",
          dev: "full",
        },
      },
      {
        name: "PDF Check",
        access: {
          orgAdmin: "full",
          companyAdmin: "full",
          billingAdmin: "no",
          teamLead: "full",
          teamMember: "full",
          compliance: "full",
          auditor: "view",
          dev: "full",
        },
      },
    ],
  },
  {
    category: "Compliance Pages",
    icon: ShieldCheck,
    features: [
      {
        name: "View Financials compliance",
        access: {
          orgAdmin: "full",
          companyAdmin: "full",
          billingAdmin: "no",
          teamLead: "full",
          teamMember: "view",
          compliance: "full",
          auditor: "view",
          dev: "no",
        },
      },
      {
        name: "View Healthcare compliance",
        access: {
          orgAdmin: "full",
          companyAdmin: "full",
          billingAdmin: "no",
          teamLead: "full",
          teamMember: "view",
          compliance: "full",
          auditor: "view",
          dev: "no",
        },
      },
      {
        name: "View Workforce compliance",
        access: {
          orgAdmin: "full",
          companyAdmin: "full",
          billingAdmin: "no",
          teamLead: "full",
          teamMember: "view",
          compliance: "full",
          auditor: "view",
          dev: "no",
        },
      },
      {
        name: "Update compliance data",
        access: {
          orgAdmin: "full",
          companyAdmin: "full",
          billingAdmin: "no",
          teamLead: "limited",
          teamMember: "no",
          compliance: "full",
          auditor: "no",
          dev: "no",
        },
      },
    ],
  },
  {
    category: "Connectors & Integration",
    icon: Plug,
    features: [
      {
        name: "View connectors",
        access: {
          orgAdmin: "full",
          companyAdmin: "full",
          billingAdmin: "no",
          teamLead: "view",
          teamMember: "no",
          compliance: "view",
          auditor: "no",
          dev: "full",
        },
      },
      {
        name: "Add new connectors",
        access: {
          orgAdmin: "full",
          companyAdmin: "full",
          billingAdmin: "no",
          teamLead: "full",
          teamMember: "no",
          compliance: "no",
          auditor: "no",
          dev: "approval",
        },
      },
      {
        name: "Configure connectors",
        access: {
          orgAdmin: "full",
          companyAdmin: "full",
          billingAdmin: "no",
          teamLead: "full",
          teamMember: "no",
          compliance: "no",
          auditor: "no",
          dev: "limited",
        },
      },
      {
        name: "Test connector connections",
        access: {
          orgAdmin: "full",
          companyAdmin: "full",
          billingAdmin: "no",
          teamLead: "full",
          teamMember: "no",
          compliance: "no",
          auditor: "no",
          dev: "full",
        },
      },
    ],
  },
  {
    category: "Billing & Subscription",
    icon: CreditCard,
    features: [
      {
        name: "View billing information",
        access: {
          orgAdmin: "full",
          companyAdmin: "full",
          billingAdmin: "full",
          teamLead: "no",
          teamMember: "no",
          compliance: "no",
          auditor: "no",
          dev: "no",
        },
      },
      {
        name: "Update payment methods",
        access: {
          orgAdmin: "full",
          companyAdmin: "full",
          billingAdmin: "full",
          teamLead: "no",
          teamMember: "no",
          compliance: "no",
          auditor: "no",
          dev: "no",
        },
      },
      {
        name: "Manage subscriptions",
        access: {
          orgAdmin: "full",
          companyAdmin: "full",
          billingAdmin: "full",
          teamLead: "no",
          teamMember: "no",
          compliance: "no",
          auditor: "no",
          dev: "no",
        },
      },
      {
        name: "View invoices",
        access: {
          orgAdmin: "full",
          companyAdmin: "full",
          billingAdmin: "full",
          teamLead: "no",
          teamMember: "no",
          compliance: "no",
          auditor: "no",
          dev: "no",
        },
      },
    ],
  },
  {
    category: "User Management & Settings",
    icon: Users,
    features: [
      {
        name: "View own profile",
        access: {
          orgAdmin: "full",
          companyAdmin: "full",
          billingAdmin: "full",
          teamLead: "full",
          teamMember: "full",
          compliance: "full",
          auditor: "full",
          dev: "full",
        },
      },
      {
        name: "Edit own profile",
        access: {
          orgAdmin: "full",
          companyAdmin: "full",
          billingAdmin: "full",
          teamLead: "full",
          teamMember: "full",
          compliance: "full",
          auditor: "full",
          dev: "full",
        },
      },
      {
        name: "Manage team members",
        access: {
          orgAdmin: "full",
          companyAdmin: "full",
          billingAdmin: "no",
          teamLead: "limited",
          teamMember: "no",
          compliance: "no",
          auditor: "no",
          dev: "no",
        },
      },
      {
        name: "Assign user roles",
        access: {
          orgAdmin: "full",
          companyAdmin: "full",
          billingAdmin: "no",
          teamLead: "limited",
          teamMember: "no",
          compliance: "no",
          auditor: "no",
          dev: "no",
        },
      },
    ],
  },
];

const roleConfigs = [
  {
    key: "orgAdmin",
    name: "Super Admin",
    color: "from-purple-500 to-purple-600",
    icon: Shield,
    description:
      "Full tenant-level access including users, billing, connectors, and settings",
  },
  {
    key: "companyAdmin",
    name: "Company Admin",
    color: "from-violet-500 to-violet-600",
    icon: Building2,
    description:
      "Full company-level access including users, billing, connectors, and settings",
  },
  {
    key: "billingAdmin",
    name: "Billing Admin",
    color: "from-green-500 to-green-600",
    icon: CreditCard,
    description:
      "Dedicated billing and subscription management with limited operational access",
  },
  {
    key: "teamLead",
    name: "Team Lead",
    color: "from-blue-500 to-blue-600",
    icon: Users,
    description:
      "Team coordination with report generation and limited user management capabilities",
  },
  {
    key: "teamMember",
    name: "Team Member",
    color: "from-teal-500 to-teal-600",
    icon: User,
    description:
      "Standard operational access for daily testing and compliance work",
  },
  {
    key: "compliance",
    name: "Compliance Officer",
    color: "from-orange-500 to-orange-600",
    icon: ShieldCheck,
    description:
      "Specialized compliance investigation with audit pack generation capabilities",
  },
  {
    key: "auditor",
    name: "Auditor",
    color: "from-pink-500 to-pink-600",
    icon: Eye,
    description:
      "View-only access for external auditors with limited download permissions",
  },
  {
    key: "dev",
    name: "Dev",
    color: "from-indigo-500 to-indigo-600",
    icon: Code,
    description:
      "Technical access for connector testing and system diagnostics",
  },
];

// Access level indicator component
const AccessIndicator = ({ level }: { level: string }) => {
  const configs = {
    full: {
      icon: Check,
      text: "Full Access",
      color: "text-green-600 dark:text-green-400",
      bg: "bg-green-50 dark:bg-green-950/30",
    },
    view: {
      icon: Eye,
      text: "View Only",
      color: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-50 dark:bg-blue-950/30",
    },
    limited: {
      icon: AlertCircle,
      text: "Limited",
      color: "text-yellow-600 dark:text-yellow-400",
      bg: "bg-yellow-50 dark:bg-yellow-950/30",
    },
    approval: {
      icon: Lock,
      text: "Requires Approval",
      color: "text-orange-600 dark:text-orange-400",
      bg: "bg-orange-50 dark:bg-orange-950/30",
    },
    no: {
      icon: X,
      text: "No Access",
      color: "text-gray-400 dark:text-gray-600",
      bg: "bg-gray-50 dark:bg-gray-950/30",
    },
  };

  const config = configs[level as keyof typeof configs] || configs.no;
  const Icon = config.icon;

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs ${config.color} ${config.bg}`}
    >
      <Icon className='w-3 h-3' />
      <span>{config.text}</span>
    </div>
  );
};

// Role-specific feature breakdown component
const RoleFeatureBreakdown = ({ roleKey }: { roleKey: string }) => {
  return (
    <div className='space-y-6'>
      {featureData.map((categoryData, categoryIdx) => (
        <div key={categoryIdx} className='space-y-4'>
          <div className='flex items-center gap-3 pb-4 border-b border-border'>
            <div className='w-10 h-10 rounded-lg bg-gradient-to-br from-brand-blue to-brand-teal flex items-center justify-center'>
              <categoryData.icon className='w-5 h-5 text-white' />
            </div>
            <div>
              <div className='text-sm text-brand-blue dark:text-white'>
                {categoryData.category}
              </div>
            </div>
          </div>
          <div className='grid md:grid-cols-2 gap-3 ml-13'>
            {categoryData.features.map((feature, featureIdx) => (
              <div
                key={featureIdx}
                className='flex items-start gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-900/50'
              >
                <div className='flex-1'>
                  <div className='text-xs text-muted-foreground mb-1.5'>
                    {feature.name}
                  </div>
                  <AccessIndicator
                    level={
                      feature.access[roleKey as keyof typeof feature.access]
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export function RoleAccessPage() {
  return (
    <div className='min-h-screen bg-white dark:bg-[#171717]'>
      <FeaturesHeader />
      <div className='max-w-[1600px] mx-auto px-6 py-8'>
        {/* Role Tabs */}
        <Tabs defaultValue='orgAdmin' className='space-y-6'>
          <TabsList className='grid w-full grid-cols-7'>
            {roleConfigs.map((role) => (
              <TabsTrigger
                key={role.key}
                value={role.key}
                className='flex flex-col items-center gap-1 py-3'
              >
                <role.icon className='w-4 h-4' />
                <span className='text-xs'>{role.name}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {roleConfigs.map((role) => (
            <TabsContent key={role.key} value={role.key} className='space-y-6'>
              {/* Feature Breakdown */}
              <RoleFeatureBreakdown roleKey={role.key} />
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  );
}
