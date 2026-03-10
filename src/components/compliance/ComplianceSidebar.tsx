import { Button } from "../ui/button";
import { cn } from "../ui/utils";
import {
  LayoutDashboard,
  FileText,
  Sparkles,
  FileStack,
  HeartPulse,
  Building2,
  Users,
  History,
  Calendar,
} from "lucide-react";

type ComplianceModule = "healthcare" | "financials" | "workforce";

interface ComplianceSidebarProps {
  module: ComplianceModule;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

const commonNavItems: NavItem[] = [
  {
    id: "dashboard",
    label: "Overview",
    icon: <LayoutDashboard className='w-4 h-4' />,
  },
  {
    id: "evidence",
    label: "Evidence Library",
    icon: <FileText className='w-4 h-4' />,
  },
  {
    id: "policy",
    label: "Policy Advisor",
    icon: <FileStack className='w-4 h-4' />,
  },
  // {
  //   id: "reports",
  //   label: "Audit Reports",
  //   icon: <Download className="w-4 h-4" />,
  // },
];

const moduleSpecificNavItems: Record<ComplianceModule, NavItem[]> = {
  healthcare: [
    {
      id: "validation",
      label: "AI Rule Interpreter",
      icon: <Sparkles className='w-4 h-4' />,
    },
    {
      id: "validation-history",
      label: "Validation History",
      icon: <History className='w-4 h-4' />,
    },
    {
      id: "schedules",
      label: "Schedules",
      icon: <Calendar className='w-4 h-4' />,
    },
  ],
  financials: [
    {
      id: "validation",
      label: "AI Rule Interpreter",
      icon: <Sparkles className='w-4 h-4' />,
    },
    {
      id: "validation-history",
      label: "Validation History",
      icon: <History className='w-4 h-4' />,
    },
    {
      id: "schedules",
      label: "Schedules",
      icon: <Calendar className='w-4 h-4' />,
    },
    // {
    //   id: "change-management",
    //   label: "Change Management",
    //   icon: <GitBranch className='w-4 h-4' />,
    // },
    // {
    //   id: "soc-reports",
    //   label: "SOC Reports",
    //   icon: <Building2 className='w-4 h-4' />,
    // },
  ],
  workforce: [
    {
      id: "validation",
      label: "AI Rule Interpreter",
      icon: <Sparkles className='w-4 h-4' />,
    },
    {
      id: "validation-history",
      label: "Validation History",
      icon: <History className='w-4 h-4' />,
    },
    {
      id: "schedules",
      label: "Schedules",
      icon: <Calendar className='w-4 h-4' />,
    },
  ],
};

const moduleIcons: Record<ComplianceModule, React.ReactNode> = {
  healthcare: <HeartPulse className='w-5 h-5 text-brand-blue' />,
  financials: <Building2 className='w-5 h-5 text-brand-blue' />,
  workforce: <Users className='w-5 h-5 text-brand-blue' />,
};

const moduleLabels: Record<ComplianceModule, string> = {
  healthcare: "Healthcare (HIPAA)",
  financials: "Financials (SOX)",
  workforce: "Workforce (DCAA)",
};

export function ComplianceSidebar({
  module,
  activeTab,
  onTabChange,
}: ComplianceSidebarProps) {
  // Build navigation items with schedules second to last
  const moduleItems = moduleSpecificNavItems[module];
  const schedulesItem = moduleItems.find((item) => item.id === "schedules");
  const otherModuleItems = moduleItems.filter(
    (item) => item.id !== "schedules"
  );

  const allNavItems = [
    commonNavItems[0], // Dashboard
    ...otherModuleItems, // Module-specific items (except schedules)
    ...commonNavItems.slice(1, -1), // Common items except first and last
    ...(schedulesItem ? [schedulesItem] : []), // Schedules second to last
    ...commonNavItems.slice(-1), // Policy Advisor last
  ];

  return (
    <div className='sticky top-6 w-[280px] bg-white dark:bg-card rounded-2xl shadow-lg border border-gray-200 dark:border-border p-3 flex-shrink-0 self-start mt-8'>
      <nav className='space-y-1'>
        {allNavItems.map((item) => (
          <Button
            key={item.id}
            variant='ghost'
            onClick={() => onTabChange(item.id)}
            className={cn(
              "w-full justify-start gap-3 h-11 px-4",
              activeTab === item.id
                ? "bg-[#1e3a8a] text-white hover:bg-[#1e3a8a]/90 hover:text-white rounded-xl"
                : "text-gray-700 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-300 dark:hover:text-white dark:hover:bg-gray-800 rounded-xl"
            )}
            aria-label={item.label || item.id}
          >
            <span aria-hidden="true">{item.icon}</span>
            <span className='text-sm'>{item.label}</span>
          </Button>
        ))}
      </nav>
    </div>
  );
}
