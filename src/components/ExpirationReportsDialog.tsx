import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Card, CardContent } from "./ui/card";
import {
  FileText,
  Download,
  Mail,
  Calendar,
  DollarSign,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Users,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { ExpirationReport } from "../types/billing";
import { formatUsd } from "../utils/formatCurrency";

const mockReports: ExpirationReport[] = [
  {
    reportId: "RPT-2025-11-001",
    generatedDate: "Nov 1, 2025",
    clientId: "CLIENT-12345",
    subscriptions: [
      {
        planName: "Advanced Plan (Accessibility)",
        productType: "accessibility",
        startDate: "Jan 1, 2025",
        endDate: "Dec 31, 2025",
        autoRenewalEnabled: true,
        autoRenewalDate: "Dec 31, 2025",
        status: "expiring-soon",
        daysUntilExpiration: 60,
        annualValue: 15000,
      },
      {
        planName: "Healthcare/HIPAA Module",
        productType: "compliance",
        startDate: "Jan 15, 2025",
        endDate: "Jan 15, 2026",
        autoRenewalEnabled: true,
        autoRenewalDate: "Jan 15, 2026",
        status: "active",
        daysUntilExpiration: 75,
        annualValue: 8000,
      },
      {
        planName: "Financial/SOX_ITGC Module",
        productType: "compliance",
        startDate: "Jan 15, 2025",
        endDate: "Jan 15, 2026",
        autoRenewalEnabled: false,
        status: "expiring-soon",
        daysUntilExpiration: 75,
        annualValue: 8000,
      },
    ],
    totalAnnualValue: 31000,
    recipients: [
      {
        role: "billingAdmin",
        email: "billing@company.com",
        name: "Sarah Johnson",
      },
      {
        role: "accountExecutive",
        email: "ae@ablefield.com",
        name: "Michael Chen",
      },
      {
        role: "accountManager",
        email: "am@ablefield.com",
        name: "Emily Rodriguez",
      },
    ],
  },
  {
    reportId: "RPT-2025-10-001",
    generatedDate: "Oct 1, 2025",
    clientId: "CLIENT-12345",
    subscriptions: [
      {
        planName: "Advanced Plan (Accessibility)",
        productType: "accessibility",
        startDate: "Jan 1, 2025",
        endDate: "Dec 31, 2025",
        autoRenewalEnabled: true,
        autoRenewalDate: "Dec 31, 2025",
        status: "active",
        daysUntilExpiration: 90,
        annualValue: 15000,
      },
    ],
    totalAnnualValue: 15000,
    recipients: [
      {
        role: "billingAdmin",
        email: "billing@company.com",
        name: "Sarah Johnson",
      },
      {
        role: "accountExecutive",
        email: "ae@ablefield.com",
        name: "Michael Chen",
      },
    ],
  },
];

interface ExpirationReportsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clientId?: string;
}

export function ExpirationReportsDialog({
  open,
  onOpenChange,
  clientId = "CLIENT-12345",
}: ExpirationReportsDialogProps) {
  const [reports] = useState<ExpirationReport[]>(mockReports);
  const [selectedReport, setSelectedReport] = useState<ExpirationReport | null>(null);

  const handleDownloadReport = (reportId: string) => {
    toast.success("Report Downloaded", {
      description: `Expiration report ${reportId} has been downloaded as PDF.`,
    });
  };

  const handleEmailReport = (reportId: string) => {
    const report = reports.find((r) => r.reportId === reportId);
    toast.success("Report Sent", {
      description: `Expiration report has been emailed to ${report?.recipients.length} recipients.`,
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return (
          <Badge className="bg-green-100 text-green-700 border-0">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Active
          </Badge>
        );
      case "expiring-soon":
        return (
          <Badge className="bg-orange-100 text-orange-700 border-0">
            <AlertTriangle className="h-3 w-3 mr-1" />
            Expiring Soon
          </Badge>
        );
      case "expired":
        return (
          <Badge variant="destructive" className="border-0">
            <XCircle className="h-3 w-3 mr-1" />
            Expired
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getProductTypeColor = (type: string) => {
    switch (type) {
      case "accessibility":
        return "text-brand-blue";
      case "compliance":
        return "text-brand-teal";
      default:
        return "text-muted-foreground";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-brand-blue dark:text-white">
            <FileText className="h-5 w-5" />
            Subscription Expiration Reports
          </DialogTitle>
          <DialogDescription>
            View automated expiration reports for Client ID: {clientId}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Reports List */}
          {!selectedReport ? (
            <div className="space-y-4">
              {reports.map((report) => (
                <Card
                  key={report.reportId}
                  className="border border-border hover:border-brand-teal/50 transition-all cursor-pointer"
                  onClick={() => setSelectedReport(report)}
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg text-brand-blue dark:text-white">
                            {report.reportId}
                          </h3>
                          <Badge variant="outline" className="text-xs">
                            {report.subscriptions.length} subscription
                            {report.subscriptions.length !== 1 ? "s" : ""}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Generated: {report.generatedDate} • Client ID: {report.clientId}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground mb-1">Total Value</p>
                        <p className="text-2xl text-brand-blue dark:text-white">
                          ${formatUsd(report.totalAnnualValue)}
                        </p>
                      </div>
                    </div>

                    {/* Quick Summary */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 pt-4 border-t border-border">
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Status Summary</p>
                        <div className="flex gap-2">
                          {report.subscriptions.filter((s) => s.status === "expiring-soon")
                            .length > 0 && (
                            <Badge className="bg-orange-100 text-orange-700 border-0 text-xs">
                              {
                                report.subscriptions.filter((s) => s.status === "expiring-soon")
                                  .length
                              }{" "}
                              Expiring
                            </Badge>
                          )}
                          {report.subscriptions.filter((s) => s.status === "active").length >
                            0 && (
                            <Badge className="bg-green-100 text-green-700 border-0 text-xs">
                              {report.subscriptions.filter((s) => s.status === "active").length}{" "}
                              Active
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Auto-Renewal</p>
                        <p className="text-sm">
                          {report.subscriptions.filter((s) => s.autoRenewalEnabled).length} of{" "}
                          {report.subscriptions.length} enabled
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Recipients</p>
                        <p className="text-sm">{report.recipients.length} notified</p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 mt-4 pt-4 border-t border-border">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDownloadReport(report.reportId);
                        }}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Download PDF
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEmailReport(report.reportId);
                        }}
                      >
                        <Mail className="h-4 w-4 mr-2" />
                        Resend Email
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="ml-auto text-brand-teal hover:text-brand-blue"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedReport(report);
                        }}
                      >
                        View Details →
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            /* Report Details View */
            <div className="space-y-6">
              {/* Back Button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedReport(null)}
                className="mb-4"
              >
                ← Back to Reports
              </Button>

              {/* Report Header */}
              <Card className="border-2 border-brand-teal">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h2 className="text-2xl text-brand-blue dark:text-white mb-2">
                        {selectedReport.reportId}
                      </h2>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>Generated: {selectedReport.generatedDate}</span>
                        <span>•</span>
                        <span>Client ID: {selectedReport.clientId}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground mb-1">Total Annual Value</p>
                      <p className="text-3xl text-brand-blue dark:text-white">
                        ${formatUsd(selectedReport.totalAnnualValue)}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => handleDownloadReport(selectedReport.reportId)}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download PDF
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleEmailReport(selectedReport.reportId)}
                    >
                      <Mail className="h-4 w-4 mr-2" />
                      Resend Email
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Subscriptions Details */}
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg text-brand-blue dark:text-white mb-4">
                    Subscription Details
                  </h3>
                  <div className="space-y-4">
                    {selectedReport.subscriptions.map((subscription, index) => (
                      <div
                        key={index}
                        className="p-4 rounded-lg border border-border bg-muted/30"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h4 className={`text-lg ${getProductTypeColor(subscription.productType)}`}>
                                {subscription.planName}
                              </h4>
                              {getStatusBadge(subscription.status)}
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {subscription.productType}
                            </Badge>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-muted-foreground mb-1">Annual Value</p>
                            <p className="text-xl text-brand-blue dark:text-white">
                              ${formatUsd(subscription.annualValue)}
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mt-4 pt-4 border-t border-border">
                          <div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                              <Calendar className="h-4 w-4" />
                              Start Date
                            </div>
                            <p className="text-sm">{subscription.startDate}</p>
                          </div>
                          <div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                              <Calendar className="h-4 w-4" />
                              End Date
                            </div>
                            <p className="text-sm">{subscription.endDate}</p>
                          </div>
                          <div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                              <AlertTriangle className="h-4 w-4" />
                              Days Until Expiration
                            </div>
                            <p className="text-sm">
                              {subscription.daysUntilExpiration} days
                            </p>
                          </div>
                          <div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                              <CheckCircle2 className="h-4 w-4" />
                              Auto-Renewal
                            </div>
                            <p className="text-sm">
                              {subscription.autoRenewalEnabled ? (
                                <span className="text-green-600">
                                  Enabled
                                  {subscription.autoRenewalDate && (
                                    <span className="block text-xs text-muted-foreground">
                                      {subscription.autoRenewalDate}
                                    </span>
                                  )}
                                </span>
                              ) : (
                                <span className="text-orange-600">Action Required</span>
                              )}
                            </p>
                          </div>
                        </div>

                        {!subscription.autoRenewalEnabled && (
                          <div className="mt-3 p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-200 dark:border-orange-800">
                            <p className="text-sm text-orange-700 dark:text-orange-300">
                              ⚠️ <strong>Action Required:</strong> Auto-renewal is disabled for
                              this subscription. Enable auto-renewal or manually renew before{" "}
                              {subscription.endDate} to avoid service interruption.
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Recipients */}
              <Card>
                <CardContent className="p-6">
                  <h3 className="flex items-center gap-2 text-lg text-brand-blue dark:text-white mb-4">
                    <Users className="h-5 w-5" />
                    Email Recipients
                  </h3>
                  <div className="space-y-3">
                    {selectedReport.recipients.map((recipient, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 rounded-lg border border-border"
                      >
                        <div>
                          <p className="text-sm text-brand-blue dark:text-white">
                            {recipient.name}
                          </p>
                          <p className="text-xs text-muted-foreground">{recipient.email}</p>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {recipient.role === "billingAdmin"
                            ? "Billing Administrator"
                            : recipient.role === "accountExecutive"
                            ? "Account Executive"
                            : "Account Manager"}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}