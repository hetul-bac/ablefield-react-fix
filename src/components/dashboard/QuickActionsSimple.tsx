import { Card } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import {
  Shield,
  Eye,
  FileText,
  Building2,
  ArrowRight,
  FileCheck2,
  Globe,
  FileCheck,
  Lock,
} from "lucide-react";
import { SparkleIcon } from "../ui/sparkle-icon";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";
import { useNavigate } from "react-router-dom";
import { useUser } from "../../lib/user-context";
import { PERMISSION_CODES } from "../../lib/permissions";
import { ConnectorGalleryReal } from "./ConnectorGalleryReal";

const NO_ACCESS_MESSAGE =
  "As per your role this is not available. However if you need it please contact your company admin.";

interface QuickActionCardProps {
  title: string;
  description?: string;
  icon: React.ReactNode;
  buttonText?: string;
  onAction?: () => void;
  isPro?: boolean;
  buttonVariant?: "default" | "secondary";
  navigate: ReturnType<typeof useNavigate>;
  customContent?: React.ReactNode;
  /** When set, the whole card is clickable and navigates to this route */
  route?: string;
  /** When false, card is visible but locked with no-access message (no navigation) */
  hasAccess?: boolean;
  noAccessMessage?: string;
}

function QuickActionCard({
  title,
  description,
  icon,
  buttonText,
  onAction,
  isPro,
  buttonVariant = "default",
  navigate,
  customContent,
  route,
  hasAccess = true,
  noAccessMessage = NO_ACCESS_MESSAGE,
}: QuickActionCardProps) {
  // Simple centered card style when no description/button
  const isSimpleCard = !description && !buttonText;
  const handleCardClick =
    hasAccess && route ? () => navigate(route) : undefined;
  const isLocked = !hasAccess;

  const simpleCardContent = (
    <div className="flex flex-col items-center text-center gap-4">
      <div
        className={`p-3 rounded-lg transition-colors ${
          isLocked
            ? "bg-gray-100 dark:bg-gray-800 opacity-75"
            : "bg-brand-teal/10 dark:bg-brand-teal/20 group-hover:bg-brand-teal/20 dark:group-hover:bg-brand-teal/30"
        }`}
      >
        {icon}
      </div>
      <h3
        className={
          isLocked
            ? "text-brand-blue/70 dark:text-white/70"
            : "text-brand-blue dark:text-white"
        }
      >
        {title}
      </h3>
      {isLocked && (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="inline-flex items-center gap-1.5 text-xs text-destructive cursor-help">
                <Lock className="h-3.5 w-3.5 shrink-0" />
                Contact admin for access
              </span>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="max-w-[280px] p-3">
              <p className="text-sm">{noAccessMessage}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )}
    </div>
  );

  if (isSimpleCard) {
    return (
      <Card
        className={`p-6 transition-all border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)] group ${
          isLocked
            ? "opacity-95 cursor-default border-2 border-destructive/50 dark:border-destructive/50"
            : route
              ? "cursor-pointer hover:shadow-lg hover:border-brand-teal/40"
              : ""
        }`}
        onClick={handleCardClick}
        role={route && hasAccess ? "button" : undefined}
        tabIndex={route && hasAccess ? 0 : undefined}
        onKeyDown={
          route && hasAccess
            ? (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleCardClick?.();
                }
              }
            : undefined
        }
      >
        {simpleCardContent}
      </Card>
    );
  }

  return (
    <Card
      className={`p-6 transition-all border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)] group ${
        isLocked
          ? "opacity-90 cursor-default border-dashed"
          : route
            ? "cursor-pointer hover:shadow-lg hover:border-brand-teal/40"
            : ""
      }`}
      onClick={handleCardClick}
      role={route && hasAccess ? "button" : undefined}
      tabIndex={route && hasAccess ? 0 : undefined}
      onKeyDown={
        route && hasAccess
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleCardClick?.();
              }
            }
          : undefined
      }
    >
      <div className="flex items-start gap-4">
        <div
          className={`p-3 rounded-lg transition-colors ${
            isLocked
              ? "bg-gray-100 dark:bg-gray-800 opacity-75"
              : "bg-brand-teal/10 dark:bg-brand-teal/20 group-hover:bg-brand-teal/20 dark:group-hover:bg-brand-teal/30"
          }`}
        >
          {icon}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <h3
              className={
                isLocked
                  ? "text-brand-blue/70 dark:text-white/70"
                  : "text-brand-blue dark:text-white"
              }
            >
              {title}
            </h3>
            {isLocked && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="inline-flex items-center gap-1.5 text-xs text-destructive cursor-help">
                      <Lock className="h-3.5 w-3.5 shrink-0" />
                      Contact admin for access
                    </span>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="max-w-[280px] p-3">
                    <p className="text-sm">{noAccessMessage}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
            {isPro && !isLocked && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate("/billing");
                      }}
                      className="inline-flex items-center justify-center h-5 w-5 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 cursor-pointer hover:border-action hover:bg-action/5 transition-colors"
                    >
                      <Lock className="h-3 w-3 text-gray-500 dark:text-gray-400" />
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Upgrade to unlock this feature</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
          {customContent && <div className="mb-4">{customContent}</div>}
          {description && (
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              {description}
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}

export function QuickActionsSimple() {
  const navigate = useNavigate();
  const { hasPermission } = useUser();

  const hasCompliance = hasPermission(PERMISSION_CODES.COMPLIANCE_VIEW);
  const hasWebsiteCheck = hasPermission(PERMISSION_CODES.WEBSITE_CHECK_VIEW);
  const hasManualCheck = hasPermission(PERMISSION_CODES.MANUAL_CHECK_VIEW);
  const hasPdfCheck = hasPermission(PERMISSION_CODES.PDF_CHECK_VIEW);

  return (
    <div className=" ">
      <div className="max-w-7xl mx-auto">
        {/* Compliance AI Section */}
        <div className="mb-8">
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <h2 className="text-2xl text-brand-blue dark:text-white mb-2">
                  Compliance AI
                </h2>
                <Badge className="bg-brand-teal/10 text-brand-teal border-brand-teal/20 hover:bg-brand-teal/10">
                  <SparkleIcon className="h-3 w-3 mr-1" />
                  AI-Powered
                </Badge>
              </div>
              <Button
                onClick={() => navigate("/compliance")}
                variant="outline"
                className="gap-2"
              >
                View All
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Navigate complex regulatory frameworks with AI-driven policy
              generation, evidence libraries,
              <br />
              and compliance dashboards for HIPAA, SOX, and DCAA.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <QuickActionCard
              title="Healthcare (HIPAA)"
              icon={<Shield className="h-6 w-6 text-brand-teal" />}
              navigate={navigate}
              route="/compliance/healthcare"
              hasAccess={hasCompliance}
            />
            <QuickActionCard
              title="Financial (SOX)"
              icon={<Building2 className="h-6 w-6 text-brand-teal" />}
              navigate={navigate}
              route="/compliance/financials"
              hasAccess={hasCompliance}
            />
            <QuickActionCard
              title="Government (DCAA)"
              icon={<FileCheck2 className="h-6 w-6 text-brand-teal" />}
              navigate={navigate}
              route="/compliance/workforce"
              hasAccess={hasCompliance}
            />
          </div>
        </div>

        {/* Accessibility AI Section */}
        <div className="mb-8">
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <h2 className="text-2xl text-brand-blue dark:text-white mb-2">
                  Accessibility AI
                </h2>
                <Badge className="bg-brand-teal/10 text-brand-teal border-brand-teal/20 hover:bg-brand-teal/10">
                  <SparkleIcon className="h-3 w-3 mr-1" />
                  AI-Powered
                </Badge>
              </div>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Ensure digital inclusivity with automated WCAG scanning, manual
              testing workflows, <br /> PDF validation, and intelligent
              remediation guidance.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <QuickActionCard
              title="Website Scanner"
              icon={<Globe className="h-6 w-6 text-brand-teal" />}
              navigate={navigate}
              route="/tools/website-checker"
              hasAccess={hasWebsiteCheck}
            />
            <QuickActionCard
              title="Manual Testing"
              icon={<FileCheck className="h-6 w-6 text-brand-teal" />}
              navigate={navigate}
              route="/tools/manual-testing"
              hasAccess={hasManualCheck}
            />
            <QuickActionCard
              title="PDF Checker"
              icon={<FileText className="h-6 w-6 text-brand-teal" />}
              navigate={navigate}
              route="/tools/pdf-checker"
              hasAccess={hasPdfCheck}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
