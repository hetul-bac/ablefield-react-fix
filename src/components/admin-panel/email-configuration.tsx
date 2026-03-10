import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Mail, Send, Save, TestTube } from "lucide-react";

export function EmailConfiguration() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Email Configuration</h2>
          <p className="mt-1 text-sm text-gray-600">
            Configure email delivery settings
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Send className="mr-2 h-4 w-4" />
            Send Test Email
          </Button>
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Save className="mr-2 h-4 w-4" />
            Save Changes
          </Button>
        </div>
      </div>

      {/* Email Status */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-100 p-3 text-green-600">
              <Mail className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Status</p>
              <Badge className="mt-1 bg-green-100 text-green-800">
                Connected
              </Badge>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
              <Send className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Sent Today</p>
              <p className="mt-1 text-2xl font-bold">3,247</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-purple-100 p-3 text-purple-600">
              <Mail className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Delivery Rate</p>
              <p className="mt-1 text-2xl font-bold">98.7%</p>
            </div>
          </div>
        </Card>
      </div>

      {/* SMTP Settings */}
      <Card className="p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-blue-100 p-2 text-blue-600">
            <Mail className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">SMTP Configuration</h3>
            <p className="text-sm text-gray-600">
              Configure SMTP server settings
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="smtp-host">SMTP Host</Label>
              <Input
                id="smtp-host"
                defaultValue="smtp.example.com"
                aria-label="SMTP host"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="smtp-port">SMTP Port</Label>
              <Input
                id="smtp-port"
                defaultValue="587"
                type="number"
                aria-label="SMTP port"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="smtp-username">Username</Label>
              <Input
                id="smtp-username"
                defaultValue="noreply@example.com"
                aria-label="SMTP username"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="smtp-password">Password</Label>
              <Input
                id="smtp-password"
                type="password"
                defaultValue="••••••••••••"
                aria-label="SMTP password"
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label className="text-base">Use TLS/SSL</Label>
              <p className="text-sm text-gray-600">
                Enable secure connection to SMTP server
              </p>
            </div>
            <Switch defaultChecked />
          </div>
        </div>
      </Card>

      {/* Email Templates */}
      <Card className="p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-purple-100 p-2 text-purple-600">
            <Mail className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Email Sender Settings</h3>
            <p className="text-sm text-gray-600">
              Configure default email sender information
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email-from-name">From Name</Label>
            <Input
              id="email-from-name"
              defaultValue="SaaS Admin Portal"
              aria-label="From name"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email-from-address">From Email Address</Label>
            <Input
              id="email-from-address"
              defaultValue="noreply@example.com"
              type="email"
              aria-label="From email address"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email-reply-to">Reply-To Email</Label>
            <Input
              id="email-reply-to"
              defaultValue="support@example.com"
              type="email"
              aria-label="Reply-to email"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email-footer">Email Footer</Label>
            <Textarea
              id="email-footer"
              defaultValue="© 2026 Example Corporation. All rights reserved."
              rows={2}
              aria-label="Email footer"
            />
          </div>
        </div>
      </Card>

      {/* Email Notifications */}
      <Card className="p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-green-100 p-2 text-green-600">
            <Send className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Notification Settings</h3>
            <p className="text-sm text-gray-600">
              Configure which emails to send
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label className="text-base">Welcome Emails</Label>
              <p className="text-sm text-gray-600">
                Send welcome email to new users
              </p>
            </div>
            <Switch defaultChecked />
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label className="text-base">Password Reset Emails</Label>
              <p className="text-sm text-gray-600">
                Send password reset instructions
              </p>
            </div>
            <Switch defaultChecked />
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label className="text-base">Account Activity Notifications</Label>
              <p className="text-sm text-gray-600">
                Notify users of important account activities
              </p>
            </div>
            <Switch defaultChecked />
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label className="text-base">Marketing Emails</Label>
              <p className="text-sm text-gray-600">
                Send promotional and marketing emails
              </p>
            </div>
            <Switch />
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label className="text-base">System Alert Emails</Label>
              <p className="text-sm text-gray-600">
                Send critical system alerts to admins
              </p>
            </div>
            <Switch defaultChecked />
          </div>
        </div>
      </Card>
    </div>
  );
}
