import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Button } from "./ui/button";
import { Switch } from "./ui/switch";
import { Checkbox } from "./ui/checkbox";
import { Label } from "./ui/label";
import { RefreshCw, CheckCircle2, Loader2 } from "lucide-react";
import { useState, useMemo, useEffect } from "react";
import { toast } from "sonner";
import {
  getBillingAutoRenew,
  updateBillingAutoRenew,
  type BillingSubscriptionsResponse,
} from "../lib/api/billing";

interface SubscriptionRow {
  id: string;
  type: "accessibility" | "compliance" | "addon";
  planName: string;
  nextRenewalDate: string;
  amount: number;
  interval: string;
  autoRenewalEnabled: boolean;
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

export interface AutoRenewalSettingsProps {
  companyId?: string | null;
  subscriptionsData?: BillingSubscriptionsResponse | null;
  onUpdated?: () => void | Promise<void>;
}

export function AutoRenewalSettings({
  companyId,
  subscriptionsData,
  onUpdated,
}: AutoRenewalSettingsProps) {
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [emailNotifications, setEmailNotifications] = useState({
    days30: true,
    days7: true,
    days1: true,
  });
  const [emailRecipients, setEmailRecipients] = useState({
    billingAdmin: true,
    accountExecutive: true,
    accountManager: true,
  });
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationsFetched, setNotificationsFetched] = useState(false);

  const subscriptionRows: SubscriptionRow[] = useMemo(() => {
    const rows: SubscriptionRow[] = [];
    if (!subscriptionsData) return rows;
    
    // Handle base_subscription (new API) or accessibility (old API)
    const baseSubscription = (subscriptionsData as any).base_subscription || subscriptionsData.accessibility;
    if (baseSubscription) {
      const plan = baseSubscription.plan;
      if (plan) {
        rows.push({
          id: baseSubscription.id,
          type: "accessibility",
          planName: plan.name,
          nextRenewalDate: formatDate(baseSubscription.current_period_end),
          amount: parseFloat(plan.price_amount || "0"),
          interval: plan.interval || "annual",
          autoRenewalEnabled: baseSubscription.auto_renew,
        });
      }
    }
    
    // Handle compliance subscriptions
    (subscriptionsData.compliance ?? []).forEach((c) => {
      if (!c.plan) return;
      rows.push({
        id: c.id,
        type: "compliance",
        planName: c.plan.name,
        nextRenewalDate: formatDate(c.current_period_end),
        amount: parseFloat(c.plan.price_amount || "0"),
        interval: c.plan.interval || "annual",
        autoRenewalEnabled: c.auto_renew,
      });
    });
    
    // Handle addons - support both addon and plan properties
    (subscriptionsData.addons ?? []).forEach((c: any) => {
      const planData = c.addon || c.plan;
      if (!planData) return;
      rows.push({
        id: c.id,
        type: "addon",
        planName: planData.name,
        nextRenewalDate: formatDate(c.current_period_end),
        amount: parseFloat(planData.price_amount || "0"),
        interval: planData.interval || "monthly",
        autoRenewalEnabled: c.auto_renew,
      });
    });
    return rows;
  }, [subscriptionsData]);

  useEffect(() => {
    if (!companyId || notificationsFetched) return;
    setNotificationsLoading(true);
    getBillingAutoRenew(companyId)
      .then((res) => {
        const notif = res.notifications as {
          days_before_renewal?: number[];
          email_days_before?: number[];
          send_to_roles?: string[];
          recipients?: string[];
        } | undefined;
        const days = notif?.days_before_renewal ?? notif?.email_days_before;
        if (days?.length) {
          setEmailNotifications({
            days30: days.includes(30),
            days7: days.includes(7),
            days1: days.includes(1),
          });
        }
        const roles = notif?.send_to_roles ?? notif?.recipients ?? [];
        if (roles.length) {
          setEmailRecipients({
            billingAdmin: roles.includes("billing_admin"),
            accountExecutive: roles.includes("account_executive"),
            accountManager: roles.includes("account_manager"),
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        setNotificationsLoading(false);
        setNotificationsFetched(true);
      });
  }, [companyId, notificationsFetched]);

  const toggleAutoRenewal = async (subscriptionId: string) => {
    const sub = subscriptionRows.find((s) => s.id === subscriptionId);
    if (!sub || !companyId) return;
    const newStatus = !sub.autoRenewalEnabled;
    setTogglingId(subscriptionId);
    try {
      const payload =
        sub.type === "accessibility"
          ? { target_type: "subscription" as const, auto_renew: newStatus }
          : {
              target_type: "addon" as const,
              target_id: subscriptionId,
              auto_renew: newStatus,
            };
      await updateBillingAutoRenew(payload, companyId);
      await onUpdated?.();
      toast.success(
        newStatus ? "Auto-Renewal Enabled" : "Auto-Renewal Disabled",
        {
          description: newStatus
            ? `${sub.planName} will automatically renew on ${sub.nextRenewalDate}`
            : `${sub.planName} will not renew automatically. You'll need to manually renew before ${sub.nextRenewalDate}`,
        }
      );
    } catch (err) {
      console.error("Failed to update auto-renew:", err);
      toast.error("Failed to update auto-renewal. Please try again.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleSaveSettings = async () => {
    if (!companyId) {
      toast.success("Settings Saved", {
        description: "Your notification preferences have been updated.",
      });
      return;
    }
    const daysBefore: number[] = [];
    if (emailNotifications.days30) daysBefore.push(30);
    if (emailNotifications.days7) daysBefore.push(7);
    if (emailNotifications.days1) daysBefore.push(1);
    const sendToRoles: string[] = [];
    if (emailRecipients.billingAdmin) sendToRoles.push("billing_admin");
    if (emailRecipients.accountExecutive) sendToRoles.push("account_executive");
    if (emailRecipients.accountManager) sendToRoles.push("account_manager");
    try {
      await updateBillingAutoRenew(
        {
          target_type: "notifications",
          days_before_renewal: daysBefore,
          send_to_roles: sendToRoles,
        },
        companyId
      );
      toast.success("Settings Saved", {
        description: "Your auto-renewal and notification preferences have been updated.",
      });
    } catch (err) {
      console.error("Failed to save notification settings:", err);
      toast.error("Failed to save settings. Please try again.");
    }
  };

  const totalAutoRenewAmount = subscriptionRows
    .filter((s) => s.autoRenewalEnabled)
    .reduce((sum, s) => sum + s.amount, 0);

  const activeCount = subscriptionRows.filter((s) => s.autoRenewalEnabled).length;

  if (!companyId) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
        Select a company to manage auto-renewal settings.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Subscriptions List (from GET /api/billing/subscriptions) */}
      <Card className="bg-white dark:bg-[oklch(0.205_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)]">
        <CardHeader>
          <CardTitle className="text-brand-blue dark:text-white">
            Auto-Renewal Settings
          </CardTitle>
          <CardDescription>
            Manage automatic renewal for your subscriptions (via API)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {subscriptionRows.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              No subscriptions to manage. Data comes from My Subscriptions API.
            </div>
          ) : (
            subscriptionRows.map((subscription) => (
              <div
                key={subscription.id}
                className="flex items-center justify-between p-4 rounded-lg border border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)] hover:border-brand-blue transition-colors"
              >
                <div className="flex items-center gap-3 flex-1">
                  <RefreshCw className="w-5 h-5 text-brand-blue flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm text-brand-blue dark:text-white">
                      {subscription.planName}
                    </p>
                    <div className="flex items-center gap-4 mt-1">
                      <p className="text-xs text-muted-foreground">
                        Next: {subscription.nextRenewalDate}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        ${subscription.amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / {subscription.interval}
                      </p>
                    </div>
                  </div>
                </div>
                <Switch
                  checked={subscription.autoRenewalEnabled}
                  onCheckedChange={() => toggleAutoRenewal(subscription.id)}
                  disabled={togglingId === subscription.id}
                  className="data-[state=checked]:bg-green-600 dark:data-[state=checked]:bg-green-600 dark:data-[state=unchecked]:bg-gray-600"
                />
                {togglingId === subscription.id && (
                  <Loader2 className="w-4 h-4 animate-spin text-muted-foreground ml-2" />
                )}
              </div>
            ))
          )}
          {subscriptionRows.length > 0 && (
            <div className="pt-3 border-t text-sm text-muted-foreground">
              {activeCount} of {subscriptionRows.length} set to auto-renew
              {totalAutoRenewAmount > 0 && (
                <> · Total: ${totalAutoRenewAmount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Email Notifications (GET/POST /api/billing/auto-renew notifications) */}
      <Card className="bg-white dark:bg-[oklch(0.205_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)]">
        <CardHeader>
          <CardTitle className="text-brand-blue dark:text-white">
            Email Notifications
          </CardTitle>
          <CardDescription>
            Configure renewal reminder emails (saved via API)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="text-sm text-brand-blue dark:text-white mb-3">
                Send notifications
              </h4>
              <div className="space-y-2">
                {[
                  { key: "days30" as const, label: "30 days before renewal" },
                  { key: "days7" as const, label: "7 days before renewal" },
                  { key: "days1" as const, label: "1 day before renewal" },
                ].map(({ key, label }) => (
                  <div
                    key={key}
                    className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]"
                  >
                    <Checkbox
                      id={key}
                      checked={emailNotifications[key]}
                      onCheckedChange={(checked) =>
                        setEmailNotifications((prev) => ({
                          ...prev,
                          [key]: checked as boolean,
                        }))
                      }
                    />
                    <Label htmlFor={key} className="flex-1 cursor-pointer text-sm">
                      {label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-gray-200 dark:border-[oklch(0.269_0_0)]">
              <h4 className="text-sm text-brand-blue dark:text-white mb-3">
                Send to
              </h4>
              <div className="space-y-2">
                {[
                  { key: "billingAdmin" as const, label: "Billing Administrator" },
                  { key: "accountExecutive" as const, label: "Account Executive" },
                  { key: "accountManager" as const, label: "Account Manager" },
                ].map(({ key, label }) => (
                  <div
                    key={key}
                    className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]"
                  >
                    <Checkbox
                      id={key}
                      checked={emailRecipients[key]}
                      onCheckedChange={(checked) =>
                        setEmailRecipients((prev) => ({
                          ...prev,
                          [key]: checked as boolean,
                        }))
                      }
                    />
                    <Label htmlFor={key} className="flex-1 cursor-pointer text-sm">
                      {label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button
          onClick={handleSaveSettings}
          className="bg-brand-teal hover:bg-brand-teal/90 text-white"
        >
          <CheckCircle2 className="h-4 w-4 mr-2" />
          Save notification settings
        </Button>
      </div>
    </div>
  );
}
