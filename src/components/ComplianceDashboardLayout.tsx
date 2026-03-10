import { ReactNode } from "react";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import {
  Shield,
  FileText,
  Activity,
  Clock,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Download,
  Play,
} from "lucide-react";
import { motion } from "motion/react";

interface HeroMetric {
  label: string;
  value: string | number;
  change?: string;
  trend?: "up" | "down" | "neutral";
  icon: ReactNode;
  color: string;
}

interface CompliancePosture {
  domain: string;
  percentage: number;
  controlsPassed: number;
  controlsTotal: number;
  color: string;
}

interface CriticalIssue {
  title: string;
  description: string;
  riskLevel: "high" | "medium" | "low";
}

interface ActivityItem {
  icon: ReactNode;
  title: string;
  description: string;
  time: string;
  type: "success" | "warning" | "info";
}

interface ComplianceDashboardLayoutProps {
  moduleTitle: string;
  moduleSubtitle?: string;
  badgeText?: string;
  heroMetrics: HeroMetric[];
  overallScore: number;
  compliancePosture: CompliancePosture[];
  criticalIssues: CriticalIssue[];
  recentActivity: ActivityItem[];
  additionalWidget?: ReactNode;
  onRunValidation?: () => void;
  onGenerateReport?: () => void;
  onViewEvidence?: () => void;
}

export function ComplianceDashboardLayout({
  moduleTitle,
  moduleSubtitle,
  badgeText,
  heroMetrics,
  overallScore,
  compliancePosture,
  criticalIssues,
  recentActivity,
  additionalWidget,
  onRunValidation,
  onGenerateReport,
  onViewEvidence,
}: ComplianceDashboardLayoutProps) {
  const getScoreColor = (score: number) => {
    if (score >= 85) return "text-green-600";
    if (score >= 70) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreStatus = (score: number) => {
    if (score >= 85) return "Excellent";
    if (score >= 70) return "Good";
    return "Needs Improvement";
  };

  const getTrendIcon = (trend?: string) => {
    if (trend === "up")
      return <TrendingUp className="w-4 h-4 text-green-600" />;
    if (trend === "down")
      return <TrendingDown className="w-4 h-4 text-red-600" />;
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Hero Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {heroMetrics.map((metric, index) => (
          <motion.div
            key={metric.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="p-6 bg-white dark:bg-card border border-border min-h-[160px] flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm opacity-80">
                  {metric.label}
                </p>
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${metric.color}`}
                >
                  {metric.icon}
                </div>
              </div>
              <div className="flex items-end justify-between flex-1">
                <div>
                  <p className="text-4xl">
                    {metric.value}
                  </p>
                  {metric.change && (
                    <div className="flex items-center gap-1 mt-2">
                      {getTrendIcon(metric.trend)}
                      <span
                        className={`text-sm ${
                          metric.trend === "up"
                            ? "text-green-600"
                            : metric.trend === "down"
                              ? "text-red-600"
                              : "text-muted-foreground"
                        }`}
                      >
                        {metric.change}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}