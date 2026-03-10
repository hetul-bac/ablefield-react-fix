import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Bell, Mail, Smartphone, MessageSquare, Save } from "lucide-react";

export function NotificationSettings() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Notification Settings
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            Configure notification preferences and channels
          </p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Save className="mr-2 h-4 w-4" />
          Save Changes
        </Button>
      </div>

      {/* Notification Channels */}
      <Card className="p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-blue-100 p-2 text-blue-600">
            <Bell className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Notification Channels</h3>
            <p className="text-sm text-gray-600">
              Enable notification delivery methods
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-100 p-2 text-blue-600">
                <Bell className="h-5 w-5" />
              </div>
              <div className="space-y-0.5">
                <Label className="text-base">In-App Notifications</Label>
                <p className="text-sm text-gray-600">
                  Show notifications in the application
                </p>
              </div>
            </div>
            <Switch defaultChecked />
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-green-100 p-2 text-green-600">
                <Mail className="h-5 w-5" />
              </div>
              <div className="space-y-0.5">
                <Label className="text-base">Email Notifications</Label>
                <p className="text-sm text-gray-600">
                  Send notifications via email
                </p>
              </div>
            </div>
            <Switch defaultChecked />
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-purple-100 p-2 text-purple-600">
                <Smartphone className="h-5 w-5" />
              </div>
              <div className="space-y-0.5">
                <Label className="text-base">Push Notifications</Label>
                <p className="text-sm text-gray-600">
                  Send push notifications to mobile devices
                </p>
              </div>
            </div>
            <Switch />
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-orange-100 p-2 text-orange-600">
                <MessageSquare className="h-5 w-5" />
              </div>
              <div className="space-y-0.5">
                <Label className="text-base">SMS Notifications</Label>
                <p className="text-sm text-gray-600">
                  Send notifications via SMS
                </p>
              </div>
            </div>
            <Switch />
          </div>
        </div>
      </Card>

      {/* System Notifications */}
      <Card className="p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold">System Notifications</h3>
          <p className="text-sm text-gray-600">
            Configure system event notifications
          </p>
        </div>

        <div className="space-y-4">
          <div className="rounded-lg border p-4">
            <div className="mb-3 flex items-center justify-between">
              <Label className="text-base">Error Alerts</Label>
              <Switch defaultChecked />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notif-severity-threshold" className="text-sm">Severity Threshold</Label>
              <Select defaultValue="error">
                <SelectTrigger id="notif-severity-threshold" aria-label="Severity threshold">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="warning">Warning and above</SelectItem>
                  <SelectItem value="error">Error and above</SelectItem>
                  <SelectItem value="critical">Critical only</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="rounded-lg border p-4">
            <div className="mb-3 flex items-center justify-between">
              <Label className="text-base">Performance Alerts</Label>
              <Switch defaultChecked />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notif-alert-frequency" className="text-sm">Alert Frequency</Label>
              <Select defaultValue="realtime">
                <SelectTrigger id="notif-alert-frequency" aria-label="Alert frequency">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="realtime">Real-time</SelectItem>
                  <SelectItem value="hourly">Hourly digest</SelectItem>
                  <SelectItem value="daily">Daily digest</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="rounded-lg border p-4">
            <div className="mb-3 flex items-center justify-between">
              <Label className="text-base">Security Alerts</Label>
              <Switch defaultChecked />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notif-alert-types" className="text-sm">Alert Types</Label>
              <Select defaultValue="all">
                <SelectTrigger id="notif-alert-types" aria-label="Alert types">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All security events</SelectItem>
                  <SelectItem value="critical">Critical only</SelectItem>
                  <SelectItem value="custom">Custom rules</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Maintenance Notifications</Label>
                <p className="text-sm text-gray-600">
                  Scheduled maintenance and updates
                </p>
              </div>
              <Switch defaultChecked />
            </div>
          </div>
        </div>
      </Card>

      {/* User Activity Notifications */}
      <Card className="p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold">User Activity</h3>
          <p className="text-sm text-gray-600">
            Notifications about user actions and events
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label className="text-base">New User Registrations</Label>
              <p className="text-sm text-gray-600">
                Notify when new users sign up
              </p>
            </div>
            <Switch defaultChecked />
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label className="text-base">User Login Alerts</Label>
              <p className="text-sm text-gray-600">
                Notify on suspicious login attempts
              </p>
            </div>
            <Switch defaultChecked />
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label className="text-base">Account Changes</Label>
              <p className="text-sm text-gray-600">
                Notify when users modify their accounts
              </p>
            </div>
            <Switch />
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label className="text-base">Password Resets</Label>
              <p className="text-sm text-gray-600">
                Notify on password reset requests
              </p>
            </div>
            <Switch defaultChecked />
          </div>
        </div>
      </Card>
    </div>
  );
}
