import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AlertTriangle, Power, Save, Calendar } from "lucide-react";

export function Maintenance() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Maintenance Mode</h2>
          <p className="mt-1 text-sm text-gray-600">
            Configure platform maintenance settings
          </p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Save className="mr-2 h-4 w-4" />
          Save Changes
        </Button>
      </div>

      {/* Maintenance Status */}
      <Card className="p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-orange-100 p-2 text-orange-600">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Maintenance Mode</h3>
            <p className="text-sm text-gray-600">
              Enable maintenance mode to restrict platform access
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border-2 border-orange-200 bg-orange-50 p-4">
            <div className="space-y-0.5">
              <Label className="text-base font-semibold">Enable Maintenance Mode</Label>
              <p className="text-sm text-gray-600">
                Display maintenance page to all users (admins can still access)
              </p>
            </div>
            <Switch />
          </div>

          <div className="space-y-2">
            <Label>Maintenance Message</Label>
            <Textarea
              placeholder="Enter the message to display to users during maintenance..."
              rows={4}
              defaultValue="We're currently performing scheduled maintenance. The platform will be back online shortly. Thank you for your patience."
            />
          </div>

          <div className="space-y-2">
            <Label>Estimated Downtime</Label>
            <Select defaultValue="1">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0.5">30 minutes</SelectItem>
                <SelectItem value="1">1 hour</SelectItem>
                <SelectItem value="2">2 hours</SelectItem>
                <SelectItem value="4">4 hours</SelectItem>
                <SelectItem value="8">8 hours</SelectItem>
                <SelectItem value="24">24 hours</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {/* Scheduled Maintenance */}
      <Card className="p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-blue-100 p-2 text-blue-600">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Scheduled Maintenance</h3>
            <p className="text-sm text-gray-600">
              Plan and schedule future maintenance windows
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label className="text-base">Enable Scheduled Maintenance</Label>
              <p className="text-sm text-gray-600">
                Automatically enable maintenance mode at scheduled time
              </p>
            </div>
            <Switch />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Start Date & Time</Label>
              <input
                type="datetime-local"
                className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div className="space-y-2">
              <Label>End Date & Time</Label>
              <input
                type="datetime-local"
                className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label className="text-base">Send User Notifications</Label>
              <p className="text-sm text-gray-600">
                Notify users 24 hours before scheduled maintenance
              </p>
            </div>
            <Switch defaultChecked />
          </div>
        </div>
      </Card>

      {/* Quick Actions */}
      <Card className="p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold">Quick Actions</h3>
          <p className="text-sm text-gray-600">
            Common maintenance operations
          </p>
        </div>

        <div className="space-y-3">
          <Button variant="outline" className="w-full justify-start">
            <Power className="mr-2 h-4 w-4" />
            Enable Maintenance Mode Now
          </Button>

          <Button variant="outline" className="w-full justify-start">
            <Calendar className="mr-2 h-4 w-4" />
            Schedule Maintenance Window
          </Button>

          <Button variant="outline" className="w-full justify-start text-green-600">
            <Power className="mr-2 h-4 w-4" />
            Disable Maintenance Mode
          </Button>
        </div>
      </Card>
    </div>
  );
}
