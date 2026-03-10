import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../ui/card";
import { Button } from "../../ui/button";
import { Label } from "../../ui/label";
import { Switch } from "../../ui/switch";
import { Bell } from "lucide-react";

interface NotificationSettings {
  projectCreated: boolean;
  projectUpdated: boolean;
  projectCompleted: boolean;
  projectAssigned: boolean;
  scanCompleted: boolean;
  scanFailed: boolean;
  scanScheduled: boolean;
  userAdded: boolean;
  userRemoved: boolean;
  teamCreated: boolean;
  teamUpdated: boolean;
  complianceIssueFound: boolean;
  complianceReportGenerated: boolean;
  complianceDeadline: boolean;
  paymentSuccess: boolean;
  paymentFailed: boolean;
  subscriptionExpiring: boolean;
  usageLimitReached: boolean;
  systemMaintenance: boolean;
  securityAlerts: boolean;
  featureUpdates: boolean;
}

interface NotificationsTabProps {
  notificationSettings: NotificationSettings;
  onToggle: (key: keyof NotificationSettings) => void;
  onSave: () => void;
}

export function NotificationsTab({
  notificationSettings,
  onToggle,
  onSave,
}: NotificationsTabProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center gap-2 text-brand-blue dark:text-white'>
          <Bell className='w-5 h-5' />
          Email Notification Settings
        </CardTitle>
        <CardDescription>
          Choose which email notifications you want to receive for operations and
          actions in the app
        </CardDescription>
      </CardHeader>
      <CardContent className='space-y-6'>
        {/* Project Notifications */}
        <div className='space-y-4'>
          <h3 className='font-medium text-brand-blue dark:text-white'>
            Project Notifications
          </h3>
          <div className='space-y-3'>
            <NotificationSwitch
              id='projectCreated'
              label='Project Created'
              description='Get notified when a new project is created'
              checked={notificationSettings.projectCreated}
              onCheckedChange={() => onToggle("projectCreated")}
            />
            <NotificationSwitch
              id='projectUpdated'
              label='Project Updated'
              description='Get notified when a project is modified'
              checked={notificationSettings.projectUpdated}
              onCheckedChange={() => onToggle("projectUpdated")}
            />
            <NotificationSwitch
              id='projectCompleted'
              label='Project Completed'
              description='Get notified when a project is marked as completed'
              checked={notificationSettings.projectCompleted}
              onCheckedChange={() => onToggle("projectCompleted")}
            />
            <NotificationSwitch
              id='projectAssigned'
              label='Project Assigned'
              description='Get notified when a project is assigned to you'
              checked={notificationSettings.projectAssigned}
              onCheckedChange={() => onToggle("projectAssigned")}
            />
          </div>
        </div>

        <div className='border-t pt-6' />

        {/* Scan Notifications */}
        <div className='space-y-4'>
          <h3 className='font-medium text-brand-blue dark:text-white'>
            Scan Notifications
          </h3>
          <div className='space-y-3'>
            <NotificationSwitch
              id='scanCompleted'
              label='Scan Completed'
              description='Get notified when an accessibility scan finishes'
              checked={notificationSettings.scanCompleted}
              onCheckedChange={() => onToggle("scanCompleted")}
            />
            <NotificationSwitch
              id='scanFailed'
              label='Scan Failed'
              description='Get notified when a scan encounters an error'
              checked={notificationSettings.scanFailed}
              onCheckedChange={() => onToggle("scanFailed")}
            />
            <NotificationSwitch
              id='scanScheduled'
              label='Scan Scheduled'
              description='Get notified when a recurring scan is scheduled'
              checked={notificationSettings.scanScheduled}
              onCheckedChange={() => onToggle("scanScheduled")}
            />
          </div>
        </div>

        <div className='border-t pt-6' />

        {/* User & Team Notifications */}
        <div className='space-y-4'>
          <h3 className='font-medium text-brand-blue dark:text-white'>
            User & Team Notifications
          </h3>
          <div className='space-y-3'>
            <NotificationSwitch
              id='userAdded'
              label='User Added'
              description='Get notified when a new user joins the workspace'
              checked={notificationSettings.userAdded}
              onCheckedChange={() => onToggle("userAdded")}
            />
            <NotificationSwitch
              id='userRemoved'
              label='User Removed'
              description='Get notified when a user is removed from the workspace'
              checked={notificationSettings.userRemoved}
              onCheckedChange={() => onToggle("userRemoved")}
            />
            <NotificationSwitch
              id='teamCreated'
              label='Team Created'
              description='Get notified when a new team is created'
              checked={notificationSettings.teamCreated}
              onCheckedChange={() => onToggle("teamCreated")}
            />
            <NotificationSwitch
              id='teamUpdated'
              label='Team Updated'
              description='Get notified when team details are modified'
              checked={notificationSettings.teamUpdated}
              onCheckedChange={() => onToggle("teamUpdated")}
            />
          </div>
        </div>

        <div className='border-t pt-6' />

        {/* Compliance Notifications */}
        <div className='space-y-4'>
          <h3 className='font-medium text-brand-blue dark:text-white'>
            Compliance Notifications
          </h3>
          <div className='space-y-3'>
            <NotificationSwitch
              id='complianceIssueFound'
              label='Compliance Issue Found'
              description='Get notified when compliance issues are detected'
              checked={notificationSettings.complianceIssueFound}
              onCheckedChange={() => onToggle("complianceIssueFound")}
            />
            <NotificationSwitch
              id='complianceReportGenerated'
              label='Compliance Report Generated'
              description='Get notified when compliance reports are ready'
              checked={notificationSettings.complianceReportGenerated}
              onCheckedChange={() => onToggle("complianceReportGenerated")}
            />
            <NotificationSwitch
              id='complianceDeadline'
              label='Compliance Deadline'
              description='Get notified about upcoming compliance deadlines'
              checked={notificationSettings.complianceDeadline}
              onCheckedChange={() => onToggle("complianceDeadline")}
            />
          </div>
        </div>

        <div className='border-t pt-6' />

        {/* Billing Notifications */}
        <div className='space-y-4'>
          <h3 className='font-medium text-brand-blue dark:text-white'>
            Billing Notifications
          </h3>
          <div className='space-y-3'>
            <NotificationSwitch
              id='paymentSuccess'
              label='Payment Success'
              description='Get notified when payments are processed successfully'
              checked={notificationSettings.paymentSuccess}
              onCheckedChange={() => onToggle("paymentSuccess")}
            />
            <NotificationSwitch
              id='paymentFailed'
              label='Payment Failed'
              description='Get notified when payment attempts fail'
              checked={notificationSettings.paymentFailed}
              onCheckedChange={() => onToggle("paymentFailed")}
            />
            <NotificationSwitch
              id='subscriptionExpiring'
              label='Subscription Expiring'
              description='Get notified before your subscription expires'
              checked={notificationSettings.subscriptionExpiring}
              onCheckedChange={() => onToggle("subscriptionExpiring")}
            />
            <NotificationSwitch
              id='usageLimitReached'
              label='Usage Limit Reached'
              description='Get notified when usage limits are reached'
              checked={notificationSettings.usageLimitReached}
              onCheckedChange={() => onToggle("usageLimitReached")}
            />
          </div>
        </div>

        <div className='border-t pt-6' />

        {/* System Notifications */}
        <div className='space-y-4'>
          <h3 className='font-medium text-brand-blue dark:text-white'>
            System Notifications
          </h3>
          <div className='space-y-3'>
            <NotificationSwitch
              id='systemMaintenance'
              label='System Maintenance'
              description='Get notified about scheduled maintenance'
              checked={notificationSettings.systemMaintenance}
              onCheckedChange={() => onToggle("systemMaintenance")}
            />
            <NotificationSwitch
              id='securityAlerts'
              label='Security Alerts'
              description='Get notified about security-related events'
              checked={notificationSettings.securityAlerts}
              onCheckedChange={() => onToggle("securityAlerts")}
            />
            <NotificationSwitch
              id='featureUpdates'
              label='Feature Updates'
              description='Get notified about new features and updates'
              checked={notificationSettings.featureUpdates}
              onCheckedChange={() => onToggle("featureUpdates")}
            />
          </div>
        </div>

        {/* Save Button */}
        <div className='flex justify-end pt-4 border-t'>
          <Button
            onClick={onSave}
            className='bg-brand-teal hover:bg-brand-teal/90 text-white'
          >
            Save Notification Settings
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

interface NotificationSwitchProps {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: () => void;
}

function NotificationSwitch({
  id,
  label,
  description,
  checked,
  onCheckedChange,
}: NotificationSwitchProps) {
  return (
    <div className='flex items-center justify-between py-2'>
      <div className='space-y-0.5'>
        <Label htmlFor={id} className='cursor-pointer'>
          {label}
        </Label>
        <p className='text-xs text-muted-foreground'>{description}</p>
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

