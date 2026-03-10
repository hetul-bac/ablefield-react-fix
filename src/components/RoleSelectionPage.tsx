import { useState } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import {
  Shield,
  CreditCard,
  Users,
  User,
  ShieldCheck,
  Eye,
  Code,
  ArrowRight,
} from "lucide-react";
import ablefieldLogo from "../assets/ablefieldLogo.png";

interface RoleSelectionPageProps {
  onRoleSelect: (role: string) => void;
  userName: string;
}

const roles = [
  {
    key: "orgAdmin",
    name: "Super Admin",
    icon: Shield,
    color: "from-purple-500 to-purple-600",
    description:
      "Full tenant-level access including users, billing, connectors, and settings",
    features: [
      "Full system access",
      "User management",
      "Billing & subscriptions",
      "All testing tools",
      "Connector management",
    ],
  },
  {
    key: "billingAdmin",
    name: "Billing Admin",
    icon: CreditCard,
    color: "from-green-500 to-emerald-600",
    description:
      "Dedicated billing and subscription management with limited operational access",
    features: [
      "Full billing access",
      "Payment management",
      "Invoice viewing",
      "View-only dashboard",
      "Profile settings",
    ],
  },
  {
    key: "teamLead",
    name: "Team Lead",
    icon: Users,
    color: "from-blue-500 to-cyan-600",
    description:
      "Team coordination with report generation and limited user management capabilities",
    features: [
      "Dashboard access",
      "Report generation",
      "All testing tools",
      "Compliance pages",
      "Limited team management",
    ],
  },
  {
    key: "teamMember",
    name: "Team Member",
    icon: User,
    color: "from-orange-500 to-red-600",
    description:
      "Standard operational access for daily testing and compliance work",
    features: [
      "Dashboard viewing",
      "Website testing",
      "Manual & PDF checks",
      "Profile settings",
      "Documentation access",
    ],
  },
  {
    key: "compliance",
    name: "Compliance Officer",
    icon: ShieldCheck,
    color: "from-indigo-500 to-purple-600",
    description:
      "Specialized compliance investigation with audit pack generation capabilities",
    features: [
      "Full compliance access",
      "Report generation",
      "All testing tools",
      "Compliance data updates",
      "External sharing",
    ],
  },
  {
    key: "auditor",
    name: "Auditor",
    icon: Eye,
    color: "from-teal-500 to-cyan-600",
    description:
      "View-only access for external auditors with limited download permissions",
    features: [
      "View-only dashboard",
      "Report viewing",
      "Compliance viewing",
      "Download reports",
      "Audit logs",
    ],
  },
  {
    key: "dev",
    name: "Developer",
    icon: Code,
    color: "from-gray-500 to-slate-600",
    description:
      "Technical access for connector testing and system diagnostics",
    features: [
      "Operational dashboard",
      "All testing tools",
      "Full connector access",
      "Testing & diagnostics",
      "Profile settings",
    ],
  },
];

export function RoleSelectionPage({
  onRoleSelect,
  userName,
}: RoleSelectionPageProps) {
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  const handleContinue = () => {
    if (selectedRole) {
      onRoleSelect(selectedRole);
    }
  };

  return (
    <div className='min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center p-4'>
      <div className='w-full max-w-6xl'>
        {/* Header */}
        <div className='text-center mb-8'>
          <img
            src={ablefieldLogo}
            alt='Ablefield'
            className='h-10 mx-auto mb-6'
            aria-label='Ablefield Logo'
            role='img'
          />
          <h1 className='text-3xl lg:text-4xl text-brand-blue dark:text-white mb-2'>
            Welcome, {userName}!
          </h1>
          <p className='text-lg text-muted-foreground'>
            Select your role to continue to the application
          </p>
        </div>

        {/* Role Cards Grid */}
        <div className='grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8'>
          {roles.map((role) => {
            const Icon = role.icon;
            const isSelected = selectedRole === role.key;

            return (
              <Card
                key={role.key}
                className={`p-6 cursor-pointer transition-all hover:shadow-lg ${
                  isSelected
                    ? "ring-2 ring-brand-blue dark:ring-brand-teal shadow-lg"
                    : "hover:ring-1 hover:ring-gray-300"
                }`}
                onClick={() => setSelectedRole(role.key)}
              >
                {/* Role Header */}
                <div className='flex items-start gap-4 mb-4'>
                  <div
                    className={`w-12 h-12 rounded-xl bg-gradient-to-br ${role.color} flex items-center justify-center flex-shrink-0`}
                  >
                    <Icon className='w-6 h-6 text-white' />
                  </div>
                  <div className='flex-1'>
                    <h3 className='text-brand-blue dark:text-white mb-1'>
                      {role.name}
                    </h3>
                    {isSelected && (
                      <div className='inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-brand-blue dark:bg-brand-teal text-white'>
                        Selected
                      </div>
                    )}
                  </div>
                </div>

                {/* Description */}
                <p className='text-sm text-muted-foreground mb-4'>
                  {role.description}
                </p>

                {/* Features List */}
                <div className='space-y-2'>
                  {role.features.map((feature, idx) => (
                    <div key={idx} className='flex items-start gap-2'>
                      <div className='w-1.5 h-1.5 rounded-full bg-brand-blue dark:bg-brand-teal flex-shrink-0 mt-1.5' />
                      <span className='text-xs text-muted-foreground'>
                        {feature}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>

        {/* Continue Button */}
        <div className='flex justify-center'>
          <Button
            onClick={handleContinue}
            disabled={!selectedRole}
            size='lg'
            className='bg-action-orange hover:bg-action-orange/90 text-white px-8'
          >
            Continue as{" "}
            {selectedRole
              ? roles.find((r) => r.key === selectedRole)?.name
              : "Selected Role"}
            <ArrowRight className='w-5 h-5 ml-2' />
          </Button>
        </div>
      </div>
    </div>
  );
}
