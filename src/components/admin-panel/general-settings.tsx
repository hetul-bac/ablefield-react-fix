import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Settings, Save, Globe, Upload } from "lucide-react";

export function GeneralSettings() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">General Settings</h2>
          <p className="mt-1 text-sm text-gray-600">
            Configure platform-wide settings
          </p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Save className="mr-2 h-4 w-4" />
          Save Changes
        </Button>
      </div>

      {/* Platform Information */}
      <Card className="p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-blue-100 p-2 text-blue-600">
            <Globe className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Platform Information</h3>
            <p className="text-sm text-gray-600">
              Basic platform details and branding
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="gen-platform-name">Platform Name</Label>
            <Input id="gen-platform-name" defaultValue="SaaS Admin Portal" aria-label="Platform name" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="gen-platform-url">Platform URL</Label>
            <Input id="gen-platform-url" defaultValue="https://admin.example.com" aria-label="Platform URL" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="gen-company-name">Company Name</Label>
            <Input id="gen-company-name" defaultValue="Example Corporation" aria-label="Company name" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="gen-support-email">Support Email</Label>
            <Input id="gen-support-email" defaultValue="support@example.com" type="email" aria-label="Support email" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="gen-description">Description</Label>
            <Textarea
              id="gen-description"
              defaultValue="Enterprise SaaS platform for managing business operations and workflows."
              rows={3}
              aria-label="Description"
            />
          </div>
        </div>
      </Card>

      {/* Branding */}
      <Card className="p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-purple-100 p-2 text-purple-600">
            <Upload className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Branding</h3>
            <p className="text-sm text-gray-600">
              Customize your platform's appearance
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Logo</Label>
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center">
                <Upload className="h-6 w-6 text-gray-400" />
              </div>
              <div className="flex flex-col gap-2">
                <Button variant="outline" size="sm">
                  Upload Logo
                </Button>
                <p className="text-xs text-gray-500">
                  PNG, JPG or SVG. Max 2MB.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Favicon</Label>
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded border-2 border-dashed border-gray-300 flex items-center justify-center">
                <Upload className="h-4 w-4 text-gray-400" />
              </div>
              <div className="flex flex-col gap-2">
                <Button variant="outline" size="sm">
                  Upload Favicon
                </Button>
                <p className="text-xs text-gray-500">
                  ICO or PNG. 32x32 or 64x64 pixels.
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Primary Color</Label>
              <div className="flex gap-2">
                <Input defaultValue="#3B82F6" className="flex-1" />
                <div className="h-10 w-10 rounded border border-gray-300 bg-blue-500"></div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Secondary Color</Label>
              <div className="flex gap-2">
                <Input defaultValue="#8B5CF6" className="flex-1" />
                <div className="h-10 w-10 rounded border border-gray-300 bg-purple-500"></div>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Regional Settings */}
      <Card className="p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-green-100 p-2 text-green-600">
            <Globe className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Regional Settings</h3>
            <p className="text-sm text-gray-600">
              Configure timezone and locale preferences
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Timezone</Label>
              <Input defaultValue="America/Los_Angeles (UTC-8)" />
            </div>

            <div className="space-y-2">
              <Label>Date Format</Label>
              <Input defaultValue="MM/DD/YYYY" />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Time Format</Label>
              <Input defaultValue="12-hour (AM/PM)" />
            </div>

            <div className="space-y-2">
              <Label>Currency</Label>
              <Input defaultValue="USD ($)" />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Language</Label>
            <Input defaultValue="English (US)" />
          </div>
        </div>
      </Card>

      {/* Feature Flags */}
      <Card className="p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-orange-100 p-2 text-orange-600">
            <Settings className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Feature Flags</h3>
            <p className="text-sm text-gray-600">
              Enable or disable platform features
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label className="text-base">Allow User Registration</Label>
              <p className="text-sm text-gray-600">
                Enable new users to create accounts
              </p>
            </div>
            <Switch defaultChecked />
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label className="text-base">Maintenance Mode</Label>
              <p className="text-sm text-gray-600">
                Display maintenance page to all users
              </p>
            </div>
            <Switch />
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label className="text-base">Beta Features</Label>
              <p className="text-sm text-gray-600">
                Enable experimental features for all users
              </p>
            </div>
            <Switch />
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label className="text-base">Analytics Collection</Label>
              <p className="text-sm text-gray-600">
                Collect anonymous usage analytics
              </p>
            </div>
            <Switch defaultChecked />
          </div>
        </div>
      </Card>
    </div>
  );
}
