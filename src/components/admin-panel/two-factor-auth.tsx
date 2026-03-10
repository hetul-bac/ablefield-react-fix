import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Shield, Smartphone, Key, Users, Save } from "lucide-react";

export function TwoFactorAuth() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Two-Factor Authentication
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            Configure 2FA settings and requirements
          </p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Save className="mr-2 h-4 w-4" />
          Save Changes
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-100 p-3 text-green-600">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold">12,847</p>
              <p className="text-sm text-gray-600">Users with 2FA Enabled</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
              <Smartphone className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold">52.3%</p>
              <p className="text-sm text-gray-600">2FA Adoption Rate</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-purple-100 p-3 text-purple-600">
              <Key className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold">1,247</p>
              <p className="text-sm text-gray-600">Backup Codes Generated</p>
            </div>
          </div>
        </Card>
      </div>

      {/* General 2FA Settings */}
      <Card className="p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-blue-100 p-2 text-blue-600">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">General Settings</h3>
            <p className="text-sm text-gray-600">
              Configure 2FA for your organization
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label className="text-base">Enable Two-Factor Authentication</Label>
              <p className="text-sm text-gray-600">
                Allow users to enable 2FA for their accounts
              </p>
            </div>
            <Switch defaultChecked />
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label className="text-base">Require 2FA for Admins</Label>
              <p className="text-sm text-gray-600">
                Enforce 2FA for all administrator accounts
              </p>
            </div>
            <Switch defaultChecked />
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label className="text-base">Require 2FA for All Users</Label>
              <p className="text-sm text-gray-600">
                Enforce 2FA for all user accounts
              </p>
            </div>
            <Switch />
          </div>

          <div className="space-y-2 rounded-lg border p-4">
            <Label htmlFor="2fa-grace-period">Grace Period for 2FA Enforcement</Label>
            <Select defaultValue="30">
              <SelectTrigger id="2fa-grace-period" aria-label="Grace period for 2FA enforcement">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">Immediate</SelectItem>
                <SelectItem value="7">7 days</SelectItem>
                <SelectItem value="14">14 days</SelectItem>
                <SelectItem value="30">30 days</SelectItem>
                <SelectItem value="60">60 days</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-sm text-gray-600">
              Time users have to enable 2FA before being locked out
            </p>
          </div>
        </div>
      </Card>

      {/* Authentication Methods */}
      <Card className="p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-purple-100 p-2 text-purple-600">
            <Smartphone className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Authentication Methods</h3>
            <p className="text-sm text-gray-600">
              Choose which 2FA methods to support
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-100 p-2 text-blue-600">
                <Smartphone className="h-5 w-5" />
              </div>
              <div className="space-y-0.5">
                <Label className="text-base">Authenticator Apps</Label>
                <p className="text-sm text-gray-600">
                  Google Authenticator, Authy, Microsoft Authenticator
                </p>
              </div>
            </div>
            <Switch defaultChecked />
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-green-100 p-2 text-green-600">
                <Smartphone className="h-5 w-5" />
              </div>
              <div className="space-y-0.5">
                <Label className="text-base">SMS Verification</Label>
                <p className="text-sm text-gray-600">
                  Send verification codes via SMS
                </p>
              </div>
            </div>
            <Switch defaultChecked />
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-purple-100 p-2 text-purple-600">
                <Key className="h-5 w-5" />
              </div>
              <div className="space-y-0.5">
                <Label className="text-base">Hardware Security Keys</Label>
                <p className="text-sm text-gray-600">
                  YubiKey, Titan Security Key (WebAuthn)
                </p>
              </div>
            </div>
            <Switch />
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-orange-100 p-2 text-orange-600">
                <Key className="h-5 w-5" />
              </div>
              <div className="space-y-0.5">
                <Label className="text-base">Backup Codes</Label>
                <p className="text-sm text-gray-600">
                  Single-use backup codes for account recovery
                </p>
              </div>
            </div>
            <Switch defaultChecked />
          </div>
        </div>
      </Card>

      {/* Recovery Options */}
      <Card className="p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-green-100 p-2 text-green-600">
            <Key className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Recovery Options</h3>
            <p className="text-sm text-gray-600">
              Configure account recovery settings
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label className="text-base">Allow Account Recovery</Label>
              <p className="text-sm text-gray-600">
                Enable users to recover their account if they lose 2FA access
              </p>
            </div>
            <Switch defaultChecked />
          </div>

          <div className="space-y-2 rounded-lg border p-4">
            <Label htmlFor="2fa-backup-codes-count">Number of Backup Codes</Label>
            <Select defaultValue="10">
              <SelectTrigger id="2fa-backup-codes-count" aria-label="Number of backup codes">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5 codes</SelectItem>
                <SelectItem value="10">10 codes</SelectItem>
                <SelectItem value="15">15 codes</SelectItem>
                <SelectItem value="20">20 codes</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label className="text-base">Admin Can Reset User 2FA</Label>
              <p className="text-sm text-gray-600">
                Allow admins to disable 2FA for users who lost access
              </p>
            </div>
            <Switch defaultChecked />
          </div>
        </div>
      </Card>
    </div>
  );
}
