import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import {
  Shield,
  Eye,
  ArrowRight,
  Building2,
  FileCheck2,
  Lock,
} from "lucide-react";
import { SparkleIcon } from "../ui/sparkle-icon";
import { useNavigate } from "react-router-dom";
import { useUser } from "../../lib/user-context";
import { PERMISSION_CODES } from "../../lib/permissions";

const NO_ACCESS_MESSAGE =
  "As per your role this is not available. However if you need it please contact your company admin.";

interface AIActionCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  badge: string;
  actions: Array<{
    label: string;
    route: string;
    icon: React.ReactNode;
    hasAccess?: boolean;
  }>;
  colorScheme: "blue" | "teal";
}

function AIActionCard({
  title,
  description,
  icon,
  badge,
  actions,
  colorScheme,
}: AIActionCardProps) {
  const navigate = useNavigate();

  const colorClasses = {
    blue: {
      cardBg: "bg-white dark:bg-[oklch(0.205_0_0)]",
      iconBg:
        "bg-brand-blue/10 dark:bg-brand-blue/20 group-hover:bg-brand-blue/20 dark:group-hover:bg-brand-blue/30",
      iconColor: "text-brand-blue",
      badgeBg:
        "bg-brand-blue/10 text-brand-blue border-brand-blue/20",
      buttonBorder:
        "border-brand-blue/30 dark:border-brand-blue/40",
      buttonText: "text-brand-blue dark:text-brand-blue",
      buttonHover:
        "hover:bg-brand-blue/10 dark:hover:bg-brand-blue/20 hover:border-brand-blue/50 dark:hover:border-brand-blue/60",
    },
    teal: {
      cardBg: "bg-white dark:bg-[oklch(0.205_0_0)]",
      iconBg:
        "bg-brand-teal/10 dark:bg-brand-teal/20 group-hover:bg-brand-teal/20 dark:group-hover:bg-brand-teal/30",
      iconColor: "text-brand-teal",
      badgeBg:
        "bg-brand-teal/10 text-brand-teal border-brand-teal/20",
      buttonBorder:
        "border-brand-teal/30 dark:border-brand-teal/40",
      buttonText: "text-brand-teal dark:text-brand-teal",
      buttonHover:
        "hover:bg-brand-teal/10 dark:hover:bg-brand-teal/20 hover:border-brand-teal/50 dark:hover:border-brand-teal/60",
    },
  };

  const colors = colorClasses[colorScheme];

  return (
    <Card
      className={`p-6 hover:shadow-lg transition-all border-gray-200 dark:border-[oklch(0.269_0_0)] ${colors.cardBg} group`}
    >
      <div className="flex items-start gap-4">
        <div
          className={`p-3 rounded-lg ${colors.iconBg} transition-colors`}
        >
          {icon}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-brand-blue dark:text-white">
              {title}
            </h3>
            <Badge
              className={`${colors.badgeBg} text-xs border-0`}
            >
              <SparkleIcon className="h-3 w-3 mr-1" />
              {badge}
            </Badge>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            {description}
          </p>

          {/* Action Buttons */}
          <div className="space-y-4">
            {actions.map((action, index) => {
              const hasAccess = action.hasAccess !== false;
              return hasAccess ? (
                <Button
                  key={index}
                  onClick={() => navigate(action.route)}
                  variant="outline"
                  className={`w-full justify-between text-sm ${colors.buttonBorder} ${colors.buttonText} ${colors.buttonHover} transition-all group/btn`}
                >
                  <span className="flex items-center gap-2">
                    {action.icon}
                    {action.label}
                  </span>
                  <ArrowRight className="h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
                </Button>
              ) : (
                <div
                  key={index}
                  className="w-full rounded-md border-l-4 border-destructive bg-destructive/10 dark:bg-destructive/20 px-3 py-2.5"
                >
                  <span className="flex items-center gap-2 text-sm text-brand-blue/70 dark:text-white/70">
                    {action.icon}
                    {action.label}
                    <Lock className="h-3 w-3 flex-shrink-0" />
                  </span>
                  <p className="text-sm font-medium text-destructive mt-1.5">
                    {NO_ACCESS_MESSAGE}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Card>
  );
}

export function AIComplianceSection() {
  const { hasPermission } = useUser();

  const hasCompliance = hasPermission(PERMISSION_CODES.COMPLIANCE_VIEW);
  const hasWebsiteCheck = hasPermission(PERMISSION_CODES.WEBSITE_CHECK_VIEW);
  const hasManualCheck = hasPermission(PERMISSION_CODES.MANUAL_CHECK_VIEW);
  const hasPdfCheck = hasPermission(PERMISSION_CODES.PDF_CHECK_VIEW);

  return (
    <div className="mb-8">
      <div className="mb-6">
        <h2 className="text-2xl text-brand-blue dark:text-white mb-2">
          AI for Adaptive Assurance
        </h2>
        <p className="text-muted-foreground">
          Empowering organizations to achieve accessibility and compliance through GenAI, AI agents, and intelligent automation
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Compliance AI Card */}
        <AIActionCard
          title="Compliance AI"
          description="Navigate complex regulatory frameworks with AI-driven policy generation, evidence libraries, and compliance dashboards for HIPAA, SOX, and DCAA."
          icon={<Shield className="h-6 w-6 text-brand-blue" />}
          badge="AI-Powered"
          colorScheme="blue"
          actions={[
            {
              label: "Healthcare (HIPAA)",
              route: "/compliance/healthcare",
              icon: <Building2 className="h-4 w-4" />,
              hasAccess: hasCompliance,
            },
            {
              label: "Financial (SOX)",
              route: "/compliance/financials",
              icon: <Building2 className="h-4 w-4" />,
              hasAccess: hasCompliance,
            },
            {
              label: "Government (DCAA)",
              route: "/compliance/workforce",
              icon: <Building2 className="h-4 w-4" />,
              hasAccess: hasCompliance,
            },
          ]}
        />

        {/* Accessibility AI Card */}
        <AIActionCard
          title="Accessibility AI"
          description="Ensure digital inclusivity with automated WCAG scanning, manual testing workflows, PDF validation, and intelligent remediation guidance."
          icon={<Eye className="h-6 w-6 text-brand-teal" />}
          badge="AI-Powered"
          colorScheme="teal"
          actions={[
            {
              label: "Website Scanner",
              route: "/tools/website-checker",
              icon: <FileCheck2 className="h-4 w-4" />,
              hasAccess: hasWebsiteCheck,
            },
            {
              label: "Manual Testing",
              route: "/tools/manual-testing",
              icon: <FileCheck2 className="h-4 w-4" />,
              hasAccess: hasManualCheck,
            },
            {
              label: "PDF Checker",
              route: "/tools/pdf-checker",
              icon: <FileCheck2 className="h-4 w-4" />,
              hasAccess: hasPdfCheck,
            },
          ]}
        />
      </div>
    </div>
  );
}