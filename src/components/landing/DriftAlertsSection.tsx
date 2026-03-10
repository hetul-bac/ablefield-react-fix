import { Card } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { AlertCircle, Clock, TrendingUp, User, Shield } from "lucide-react";

export function DriftAlertsSection() {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-block px-4 py-1.5 rounded-full bg-brand-teal/10 dark:bg-brand-teal/20 border border-brand-teal/20 mb-4">
            <span className="text-sm text-brand-teal dark:text-brand-teal">Real-Time Monitoring</span>
          </div>
          <h2 className="text-4xl text-brand-blue dark:text-white mb-4">
            Catch Drift Before Auditors Do
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Continuous monitoring across all connected systems with instant alerts when configurations change or unauthorized access occurs.
          </p>
        </div>

        {/* Main Feature Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-16">
          {/* Left: Visual Card */}
          <div className="order-2 lg:order-1">
            <Card className="p-8 h-full bg-gradient-to-br from-gray-50 to-white dark:from-gray-900 dark:to-gray-950 border-2 border-gray-200 dark:border-gray-800 flex flex-col">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-blue to-brand-teal flex items-center justify-center flex-shrink-0">
                  <AlertCircle className="h-6 w-6 text-white" />
                </div>
                <div>
                  <Badge className="bg-gradient-to-r from-brand-blue to-brand-teal text-white mb-2">ALERT DETECTED</Badge>
                  <h4 className="text-lg text-brand-blue dark:text-white mb-1">
                    Unauthorized Access Detected
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    User permissions changed in production system
                  </p>
                </div>
              </div>
              <div className="space-y-3 pl-16 flex-1 flex flex-col justify-center">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4 text-brand-teal" />
                  <span>Detected in 12 minutes</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <User className="h-4 w-4 text-brand-teal" />
                  <span>Compliance team notified</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Shield className="h-4 w-4 text-brand-teal" />
                  <span>Remediation workflow triggered</span>
                </div>
              </div>
            </Card>
          </div>

          {/* Right: Features List */}
          <div className="order-1 lg:order-2 space-y-6">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 flex items-center justify-center">
                <AlertCircle className="h-6 w-6 text-brand-teal" />
              </div>
              <div>
                <h3 className="text-brand-blue dark:text-white mb-2">
                  Real-Time Configuration Monitoring
                </h3>
                <p className="text-muted-foreground">
                  Track changes across SAP, AWS, Azure, Salesforce, and 50+ systems with instant drift detection alerts.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 flex items-center justify-center">
                <User className="h-6 w-6 text-brand-teal" />
              </div>
              <div>
                <h3 className="text-brand-blue dark:text-white mb-2">
                  Access Control & Permissions Tracking
                </h3>
                <p className="text-muted-foreground">
                  Monitor user role changes, permission escalations, and segregation of duties violations before audits.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-brand-teal" />
              </div>
              <div>
                <h3 className="text-brand-blue dark:text-white mb-2">
                  Automated Remediation Workflows
                </h3>
                <p className="text-muted-foreground">
                  Trigger automatic rollbacks, create service tickets, or send instant notifications via email, Slack, or Microsoft Outlook.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Stats Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <div className="text-center">
            <div className="text-3xl text-brand-blue dark:text-white mb-2">
              Real-time
            </div>
            <p className="text-muted-foreground">Detection Speed</p>
          </div>
          <div className="text-center">
            <div className="text-3xl text-brand-blue dark:text-white mb-2">
              50+
            </div>
            <p className="text-muted-foreground">System Integrations</p>
          </div>
          <div className="text-center">
            <div className="text-3xl text-brand-blue dark:text-white mb-2">
              24/7
            </div>
            <p className="text-muted-foreground">Continuous Monitoring</p>
          </div>
        </div>
      </div>
    </section>
  );
}
