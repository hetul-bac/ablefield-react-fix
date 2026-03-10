import { Card } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { TrendingUp, AlertTriangle, ArrowRight } from "lucide-react";
import { useState } from "react";
import { SignupModal } from "../modals/SignupModal";

// Mock compliance data
const mockComplianceData = {
  overallScore: 87,
  trend: "up" as const,
  frameworks: {
    hipaa: 92,
    sox: 85,
    dcaa: 84,
  },
  topRisks: [
    {
      severity: "high" as const,
      title: "SAP SOD conflict detected",
      description: "User 'jsmith' granted conflicting roles",
      framework: "SOX",
    },
    {
      severity: "medium" as const,
      title: "AWS CloudTrail gaps",
      description: "3 regions without CloudTrail enabled",
      framework: "HIPAA",
    },
    {
      severity: "medium" as const,
      title: "Okta MFA compliance at 87%",
      description: "23 users without MFA enabled",
      framework: "DCAA",
    },
  ],
};

export function CIOSnapshotCard() {
  const [isSignupModalOpen, setIsSignupModalOpen] = useState(false);

  return (
    <div className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-4xl font-bold text-brand-blue dark:text-white mb-3">
            Your Compliance Health at a Glance
          </h2>
          <p className="text-lg font-normal text-muted-foreground max-w-2xl mx-auto">
            See your entire compliance posture in one view—no spreadsheets, no guesswork
          </p>
        </div>

        <Card className="p-8 max-w-4xl mx-auto">
          {/* Overall Score */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-2xl font-bold text-brand-blue dark:text-white mb-1">
                  Compliance Health Score
                </h3>
                <p className="text-sm font-normal text-muted-foreground">
                  Weighted across HIPAA, SOX, and DCAA
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-4xl font-bold text-brand-blue dark:text-white">
                  {mockComplianceData.overallScore}
                </span>
                <span className="text-2xl text-muted-foreground">/100</span>
                {mockComplianceData.trend === "up" && (
                  <TrendingUp className="h-6 w-6 text-green-500 ml-2" />
                )}
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-brand-teal to-brand-cyan h-3 rounded-full transition-all duration-500"
                style={{ width: `${mockComplianceData.overallScore}%` }}
              />
            </div>
          </div>

          {/* Framework Scores */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
              <div className="text-sm font-medium text-muted-foreground mb-1">HIPAA</div>
              <div className="text-2xl font-bold text-brand-blue dark:text-white">
                {mockComplianceData.frameworks.hipaa}
              </div>
              <div className="text-xs font-medium text-green-600 dark:text-green-400 mt-1">
                Excellent
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
              <div className="text-sm font-medium text-muted-foreground mb-1">SOX/ITGC</div>
              <div className="text-2xl font-bold text-brand-blue dark:text-white">
                {mockComplianceData.frameworks.sox}
              </div>
              <div className="text-xs font-medium text-blue-600 dark:text-blue-400 mt-1">
                Good
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
              <div className="text-sm text-muted-foreground mb-1">DCAA</div>
              <div className="text-2xl font-bold text-brand-blue dark:text-white">
                {mockComplianceData.frameworks.dcaa}
              </div>
              <div className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                Good
              </div>
            </div>
          </div>

          {/* Top 3 Risks */}
          <div>
            <h4 className="text-brand-blue dark:text-white mb-4 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              Top 3 Risks
            </h4>

            <div className="space-y-3">
              {mockComplianceData.topRisks.map((risk, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
                >
                  {/* Severity Indicator */}
                  <div
                    className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                      risk.severity === "high"
                        ? "bg-red-500"
                        : "bg-yellow-500"
                    }`}
                  />

                  {/* Risk Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div className="text-sm text-brand-blue dark:text-white">
                        {risk.title}
                      </div>
                      <Badge variant="outline" className="text-xs flex-shrink-0">
                        {risk.framework}
                      </Badge>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {risk.description}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* CTA Below Card */}
        <div className="text-center mt-8">
          <Button
            size="lg"
            className="bg-[#FF6B35] hover:bg-[#FF6B35]/90 text-white gap-2"
            onClick={() => setIsSignupModalOpen(true)}
          >
            See Your Compliance Score
            <ArrowRight className="h-5 w-5" />
          </Button>
          <p className="text-sm text-muted-foreground mt-3">
            For Enterprise plans, please contact admin • For regular plans, please sign up
          </p>
        </div>
      </div>

      {/* Signup Modal */}
      <SignupModal 
        isOpen={isSignupModalOpen} 
        onClose={() => setIsSignupModalOpen(false)} 
      />
    </div>
  );
}