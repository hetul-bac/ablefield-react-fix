import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { useNavigate } from "react-router-dom";
import {
  Shield,
  Eye,
  ArrowRight,
  FileCheck2,
  Building2,
} from "lucide-react";
import { SparkleIcon } from "../ui/sparkle-icon";

export function PersonaHeroSection() {
  const navigate = useNavigate();

  return (
    <div className="space-y-4">
      {/* Main Tagline */}
      <div className="text-center mb-6">
        <h1 className="text-3xl lg:text-4xl text-brand-blue dark:text-white mb-2">
          AI for Inclusive Compliance
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Unified platform combining accessibility excellence with regulatory
          compliance, powered by intelligent automation
        </p>
      </div>

      {/* Dual Mission Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Compliance AI Card */}
        <Card className="p-6 border-2 border-brand-blue/20 dark:border-brand-blue/30 bg-gradient-to-br from-brand-blue/5 to-transparent dark:from-brand-blue/10 hover:border-brand-blue/40 dark:hover:border-brand-blue/50 transition-all group">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-lg bg-brand-blue/10 dark:bg-brand-blue/20 group-hover:bg-brand-blue/20 dark:group-hover:bg-brand-blue/30 transition-colors">
              <Shield className="h-6 w-6 text-brand-blue" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h2 className="text-xl text-brand-blue dark:text-white">
                  Compliance AI
                </h2>
                <Badge className="bg-brand-blue/10 text-brand-blue border-brand-blue/20 text-xs">
                  <SparkleIcon className="h-3 w-3 mr-1" />
                  AI-Powered
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Navigate complex regulatory frameworks with AI-driven policy
                generation, evidence libraries, and compliance dashboards for
                HIPAA, SOX, and DCAA.
              </p>

              {/* Quick Access Buttons */}
              <div className="space-y-2">
                <Button
                  onClick={() => navigate("/compliance/healthcare")}
                  variant="outline"
                  size="sm"
                  className="w-full justify-between border-brand-blue/30 text-brand-blue hover:bg-brand-blue/10 dark:border-brand-blue/40 dark:text-brand-blue dark:hover:bg-brand-blue/20"
                >
                  <span className="flex items-center gap-2">
                    <Building2 className="h-4 w-4" />
                    Healthcare (HIPAA)
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button
                  onClick={() => navigate("/compliance/financials")}
                  variant="outline"
                  size="sm"
                  className="w-full justify-between border-brand-blue/30 text-brand-blue hover:bg-brand-blue/10 dark:border-brand-blue/40 dark:text-brand-blue dark:hover:bg-brand-blue/20"
                >
                  <span className="flex items-center gap-2">
                    <Building2 className="h-4 w-4" />
                    Financial (SOX)
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button
                  onClick={() => navigate("/compliance/workforce")}
                  variant="outline"
                  size="sm"
                  className="w-full justify-between border-brand-blue/30 text-brand-blue hover:bg-brand-blue/10 dark:border-brand-blue/40 dark:text-brand-blue dark:hover:bg-brand-blue/20"
                >
                  <span className="flex items-center gap-2">
                    <Building2 className="h-4 w-4" />
                    Government (DCAA)
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* Accessibility AI Card */}
        <Card className="p-6 border-2 border-brand-teal/20 dark:border-brand-teal/30 bg-gradient-to-br from-brand-teal/5 to-transparent dark:from-brand-teal/10 hover:border-brand-teal/40 dark:hover:border-brand-teal/50 transition-all group">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-lg bg-brand-teal/10 dark:bg-brand-teal/20 group-hover:bg-brand-teal/20 dark:group-hover:bg-brand-teal/30 transition-colors">
              <Eye className="h-6 w-6 text-brand-teal" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h2 className="text-xl text-brand-blue dark:text-white">
                  Accessibility AI
                </h2>
                <Badge className="bg-brand-teal/10 text-brand-teal border-brand-teal/20 text-xs">
                  <SparkleIcon className="h-3 w-3 mr-1" />
                  AI-Powered
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Ensure digital inclusivity with automated WCAG scanning, manual
                testing workflows, PDF validation, and intelligent remediation
                guidance.
              </p>

              {/* Quick Access Buttons */}
              <div className="space-y-2">
                <Button
                  onClick={() => navigate("/tools/website-checker")}
                  variant="outline"
                  size="sm"
                  className="w-full justify-between border-brand-teal/30 text-brand-teal hover:bg-brand-teal/10 dark:border-brand-teal/40 dark:text-brand-teal dark:hover:bg-brand-teal/20"
                >
                  <span className="flex items-center gap-2">
                    <FileCheck2 className="h-4 w-4" />
                    Website Scanner
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button
                  onClick={() => navigate("/tools/manual-testing")}
                  variant="outline"
                  size="sm"
                  className="w-full justify-between border-brand-teal/30 text-brand-teal hover:bg-brand-teal/10 dark:border-brand-teal/40 dark:text-brand-teal dark:hover:bg-brand-teal/20"
                >
                  <span className="flex items-center gap-2">
                    <FileCheck2 className="h-4 w-4" />
                    Manual Testing
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button
                  onClick={() => navigate("/tools/pdf-checker")}
                  variant="outline"
                  size="sm"
                  className="w-full justify-between border-brand-teal/30 text-brand-teal hover:bg-brand-teal/10 dark:border-brand-teal/40 dark:text-brand-teal dark:hover:bg-brand-teal/20"
                >
                  <span className="flex items-center gap-2">
                    <FileCheck2 className="h-4 w-4" />
                    PDF Checker
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}