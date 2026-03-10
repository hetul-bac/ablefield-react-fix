import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Database,
  HardDrive,
  Activity,
  Save,
  RefreshCw,
  Download,
  Upload,
  AlertTriangle,
} from "lucide-react";

export function DatabaseSettings() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Database Management</h2>
          <p className="mt-1 text-sm text-gray-600">
            Monitor and manage database operations
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Database Status */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-100 p-3 text-green-600">
              <Database className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Status</p>
              <Badge className="mt-1 bg-green-100 text-green-800">
                Operational
              </Badge>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
              <Activity className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Connections</p>
              <p className="mt-1 text-2xl font-bold">247 / 500</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-purple-100 p-3 text-purple-600">
              <HardDrive className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Storage Used</p>
              <p className="mt-1 text-2xl font-bold">124.8 GB</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Connection Info */}
      <Card className="p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold">Connection Information</h3>
          <p className="text-sm text-gray-600">
            Database connection details
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border p-4">
            <p className="text-sm font-medium text-gray-600">Database Type</p>
            <p className="mt-1 text-base font-semibold">PostgreSQL 15.2</p>
          </div>

          <div className="rounded-lg border p-4">
            <p className="text-sm font-medium text-gray-600">Host</p>
            <p className="mt-1 font-mono text-sm">db.example.com:5432</p>
          </div>

          <div className="rounded-lg border p-4">
            <p className="text-sm font-medium text-gray-600">Database Name</p>
            <p className="mt-1 font-mono text-sm">production_db</p>
          </div>

          <div className="rounded-lg border p-4">
            <p className="text-sm font-medium text-gray-600">Last Backup</p>
            <p className="mt-1 text-sm">2026-02-20 02:00:00 UTC</p>
          </div>
        </div>
      </Card>

      {/* Storage Usage */}
      <Card className="p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold">Storage Usage</h3>
          <p className="text-sm text-gray-600">
            Database storage breakdown by table
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="font-medium">users</span>
              <span className="text-sm font-semibold">42.3 GB (33.9%)</span>
            </div>
            <Progress value={34} className="h-2" />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="font-medium">activity_logs</span>
              <span className="text-sm font-semibold">38.7 GB (31.0%)</span>
            </div>
            <Progress value={31} className="h-2" />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="font-medium">documents</span>
              <span className="text-sm font-semibold">28.4 GB (22.8%)</span>
            </div>
            <Progress value={23} className="h-2" />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="font-medium">sessions</span>
              <span className="text-sm font-semibold">10.2 GB (8.2%)</span>
            </div>
            <Progress value={8} className="h-2" />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="font-medium">other</span>
              <span className="text-sm font-semibold">5.2 GB (4.1%)</span>
            </div>
            <Progress value={4} className="h-2" />
          </div>
        </div>
      </Card>

      {/* Backup & Restore */}
      <Card className="p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold">Backup & Restore</h3>
          <p className="text-sm text-gray-600">
            Manage database backups
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border-2 border-blue-200 bg-blue-50 p-4">
            <div>
              <p className="font-medium">Automatic Daily Backups</p>
              <p className="text-sm text-gray-600">
                Last backup: 2026-02-20 02:00:00 UTC
              </p>
            </div>
            <Badge className="bg-green-100 text-green-800">Enabled</Badge>
          </div>

          <div className="flex gap-3">
            <Button className="flex-1 bg-blue-600 hover:bg-blue-700">
              <Download className="mr-2 h-4 w-4" />
              Create Backup Now
            </Button>
            <Button variant="outline" className="flex-1">
              <Upload className="mr-2 h-4 w-4" />
              Restore from Backup
            </Button>
          </div>

          <div className="rounded-lg border-2 border-orange-200 bg-orange-50 p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 text-orange-600" />
              <div>
                <p className="font-medium text-orange-900">
                  Backup Retention Policy
                </p>
                <p className="mt-1 text-sm text-orange-800">
                  Backups are retained for 30 days. Daily backups at 02:00 UTC.
                  Point-in-time recovery available for last 7 days.
                </p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Maintenance Operations */}
      <Card className="p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold">Maintenance Operations</h3>
          <p className="text-sm text-gray-600">
            Database optimization and cleanup
          </p>
        </div>

        <div className="space-y-3">
          <Button variant="outline" className="w-full justify-start">
            <RefreshCw className="mr-2 h-4 w-4" />
            Optimize Database Tables
          </Button>

          <Button variant="outline" className="w-full justify-start">
            <Database className="mr-2 h-4 w-4" />
            Rebuild Indexes
          </Button>

          <Button variant="outline" className="w-full justify-start">
            <HardDrive className="mr-2 h-4 w-4" />
            Vacuum Database
          </Button>

          <Button variant="outline" className="w-full justify-start text-red-600">
            <AlertTriangle className="mr-2 h-4 w-4" />
            Clear Old Logs (90+ days)
          </Button>
        </div>
      </Card>
    </div>
  );
}
