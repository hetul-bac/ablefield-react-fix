import { Card } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { CheckCircle2, AlertTriangle, XCircle, ExternalLink, FileText } from "lucide-react";
import { Link } from "react-router-dom";

// Mock control data
const mockControls = [
  {
    id: "AC-2",
    name: "Account Management",
    status: "pass" as const,
    evidenceCount: 12,
    lastValidated: "2 hours ago",
    framework: "HIPAA",
    description: "Account management policies and procedures are properly implemented",
  },
  {
    id: "AC-6",
    name: "Least Privilege",
    status: "partial" as const,
    evidenceCount: 8,
    totalRequired: 10,
    action: "Review AWS IAM roles",
    framework: "SOX",
    description: "Some users have excessive permissions requiring review",
  },
  {
    id: "AU-2",
    name: "Audit Events",
    status: "fail" as const,
    issue: "Missing CloudTrail configuration",
    framework: "DCAA",
    description: "Audit logging not enabled in 3 AWS regions",
  },
  {
    id: "AC-3",
    name: "Access Enforcement",
    status: "pass" as const,
    evidenceCount: 15,
    lastValidated: "1 hour ago",
    framework: "HIPAA",
    description: "Access controls are properly enforced across all systems",
  },
  {
    id: "IA-2",
    name: "Identification and Authentication",
    status: "partial" as const,
    evidenceCount: 18,
    totalRequired: 20,
    action: "Enable MFA for 23 users",
    framework: "SOX",
    description: "MFA compliance at 87% - action required for remaining users",
  },
];

export function ControlsEvidenceSection() {
  return (
    <div className="py-16 px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-950">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-brand-blue dark:text-white mb-3">
            Every Control. Every Evidence. Every Time.
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Track exactly which controls pass or fail across all frameworks—with complete evidence trails organized and ready for auditors
          </p>
        </div>

        {/* Simplified Controls Grid - Only 3 examples */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {mockControls.slice(0, 3).map((control) => (
            <Card key={control.id} className="p-5 hover:shadow-lg transition-shadow">
              {/* Status Icon */}
              <div className="flex items-center justify-center mb-4">
                {control.status === "pass" && (
                  <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                    <CheckCircle2 className="h-7 w-7 text-green-600 dark:text-green-400" />
                  </div>
                )}
                {control.status === "partial" && (
                  <div className="w-12 h-12 rounded-full bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center">
                    <AlertTriangle className="h-7 w-7 text-yellow-600 dark:text-yellow-400" />
                  </div>
                )}
                {control.status === "fail" && (
                  <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                    <XCircle className="h-7 w-7 text-red-600 dark:text-red-400" />
                  </div>
                )}
              </div>

              {/* Control Info */}
              <div className="text-center mb-4">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <h3 className="font-bold text-brand-blue dark:text-white">
                    {control.id}
                  </h3>
                  <Badge variant="outline" className="text-xs">
                    {control.framework}
                  </Badge>
                </div>
                <p className="text-sm font-normal text-muted-foreground">
                  {control.name}
                </p>
              </div>

              {/* Status Badge */}
              <div className="flex justify-center">
                {control.status === "pass" && (
                  <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                    ✓ PASS
                  </Badge>
                )}
                {control.status === "partial" && (
                  <Badge className="bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">
                    ⚠ PARTIAL
                  </Badge>
                )}
                {control.status === "fail" && (
                  <Badge className="bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">
                    ✕ FAIL
                  </Badge>
                )}
              </div>
            </Card>
          ))}
        </div>

        {/* Simple CTA */}
        <div className="text-center">
          <Link to="/login">
            <Button
              size="lg"
              className="bg-brand-blue hover:bg-brand-blue/90 text-white gap-2"
            >
              View All Controls
              <ExternalLink className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
