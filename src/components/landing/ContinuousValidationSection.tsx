import { Card } from "../ui/card";
import { Progress } from "../ui/progress";
import { CheckCircle2, Database, Brain, FileCheck, Clock } from "lucide-react";

export function ContinuousValidationSection() {
  return (
    <div id="features" className="py-16 px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-950">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-brand-blue dark:text-white mb-3">
            Always Audit-Ready. Never Caught Off Guard.
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Continuous AI validation keeps your compliance evidence fresh and organized—no more frantic evidence hunts before audits
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          {/* Left: Features List */}
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 flex items-center justify-center">
                <Database className="h-6 w-6 text-brand-teal" />
              </div>
              <div>
                <h3 className="text-brand-blue dark:text-white mb-2">
                  Automatic Evidence Collection
                </h3>
                <p className="text-muted-foreground">
                  Connect AWS, Okta, SAP, and 50+ systems to pull evidence automatically—no screenshots, no manual exports.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 flex items-center justify-center">
                <Brain className="h-6 w-6 text-brand-teal" />
              </div>
              <div>
                <h3 className="text-brand-blue dark:text-white mb-2">
                  AI-Powered Control Validation
                </h3>
                <p className="text-muted-foreground">
                  Explainable AI validates every control against HIPAA, SOX, and DCAA standards with auditor-trusted reasoning.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 flex items-center justify-center">
                <FileCheck className="h-6 w-6 text-brand-teal" />
              </div>
              <div>
                <h3 className="text-brand-blue dark:text-white mb-2">
                  Real-Time Confidence Scoring
                </h3>
                <p className="text-muted-foreground">
                  Track compliance posture with live confidence scores for every control, plus actionable remediation guidance.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 flex items-center justify-center">
                <Clock className="h-6 w-6 text-brand-teal" />
              </div>
              <div>
                <h3 className="text-brand-blue dark:text-white mb-2">
                  80% Time Savings
                </h3>
                <p className="text-muted-foreground">
                  Eliminate weeks of manual work with continuous automation. Your team focuses on strategy, not spreadsheets.
                </p>
              </div>
            </div>
          </div>

          {/* Right: Confidence Meter Visualization */}
          <Card className="p-8">
            <div className="text-center mb-6">
              <h3 className="text-brand-blue dark:text-white mb-2">
                AI Validation Confidence
              </h3>
              <p className="text-sm text-muted-foreground">
                Current compliance posture across all frameworks
              </p>
            </div>

            {/* Circular Progress Visualization */}
            <div className="relative mb-8">
              <div className="w-48 h-48 mx-auto relative">
                {/* Outer Circle */}
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="96"
                    cy="96"
                    r="88"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="none"
                    className="text-gray-200 dark:text-gray-700"
                  />
                  <circle
                    cx="96"
                    cy="96"
                    r="88"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="none"
                    strokeDasharray={`${(94 / 100) * 553} 553`}
                    className="text-green-500 transition-all duration-1000"
                    strokeLinecap="round"
                  />
                </svg>
                
                {/* Center Text */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="text-5xl font-bold text-brand-blue dark:text-white">
                    94%
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    Confidence
                  </div>
                </div>
              </div>
            </div>

            {/* Framework Breakdown */}
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">HIPAA</span>
                  <span className="text-sm font-medium text-brand-blue dark:text-white">96%</span>
                </div>
                <Progress value={96} className="h-2" />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">SOX/ITGC</span>
                  <span className="text-sm font-medium text-brand-blue dark:text-white">93%</span>
                </div>
                <Progress value={93} className="h-2" />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">DCAA</span>
                  <span className="text-sm font-medium text-brand-blue dark:text-white">92%</span>
                </div>
                <Progress value={92} className="h-2" />
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-center gap-2 text-sm text-green-600 dark:text-green-400">
                <CheckCircle2 className="h-4 w-4" />
                <span>All systems validated in the last 24 hours</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
