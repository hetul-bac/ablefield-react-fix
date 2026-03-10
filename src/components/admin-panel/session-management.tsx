import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Monitor, Smartphone, Trash2, LogOut, MapPin } from "lucide-react";

interface Session {
  id: string;
  user: string;
  email: string;
  device: string;
  deviceType: "desktop" | "mobile" | "tablet";
  browser: string;
  location: string;
  ipAddress: string;
  loginTime: string;
  lastActivity: string;
  status: "active" | "idle";
}

const sessions: Session[] = [
  {
    id: "1",
    user: "Sarah Johnson",
    email: "sarah.johnson@example.com",
    device: "MacBook Pro",
    deviceType: "desktop",
    browser: "Chrome 121",
    location: "San Francisco, CA",
    ipAddress: "192.168.1.100",
    loginTime: "2026-02-20 08:30:00",
    lastActivity: "2026-02-20 14:32:15",
    status: "active",
  },
  {
    id: "2",
    user: "Sarah Johnson",
    email: "sarah.johnson@example.com",
    device: "iPhone 15 Pro",
    deviceType: "mobile",
    browser: "Safari 17",
    location: "San Francisco, CA",
    ipAddress: "192.168.1.105",
    loginTime: "2026-02-20 07:15:00",
    lastActivity: "2026-02-20 12:20:33",
    status: "idle",
  },
  {
    id: "3",
    user: "Michael Chen",
    email: "michael.chen@example.com",
    device: "Windows Desktop",
    deviceType: "desktop",
    browser: "Edge 121",
    location: "New York, NY",
    ipAddress: "10.0.0.245",
    loginTime: "2026-02-20 09:00:00",
    lastActivity: "2026-02-20 14:28:42",
    status: "active",
  },
  {
    id: "4",
    user: "Emma Williams",
    email: "emma.williams@example.com",
    device: "iPad Pro",
    deviceType: "tablet",
    browser: "Safari 17",
    location: "London, UK",
    ipAddress: "172.16.0.89",
    loginTime: "2026-02-20 10:30:00",
    lastActivity: "2026-02-20 14:15:03",
    status: "active",
  },
  {
    id: "5",
    user: "James Brown",
    email: "james.brown@example.com",
    device: "Linux Workstation",
    deviceType: "desktop",
    browser: "Firefox 122",
    location: "Austin, TX",
    ipAddress: "192.168.2.50",
    loginTime: "2026-02-20 08:00:00",
    lastActivity: "2026-02-20 14:10:27",
    status: "active",
  },
  {
    id: "6",
    user: "Olivia Davis",
    email: "olivia.davis@example.com",
    device: "Samsung Galaxy S24",
    deviceType: "mobile",
    browser: "Chrome Mobile",
    location: "Seattle, WA",
    ipAddress: "10.1.1.123",
    loginTime: "2026-02-20 07:30:00",
    lastActivity: "2026-02-20 13:58:19",
    status: "active",
  },
];

export function SessionManagement() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Session Management
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            Monitor and manage active user sessions
          </p>
        </div>
        <Button variant="destructive">
          <LogOut className="mr-2 h-4 w-4" />
          End All Sessions
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid gap-6 md:grid-cols-4">
        <Card className="p-6">
          <div>
            <p className="text-sm text-gray-600">Total Active Sessions</p>
            <p className="mt-2 text-3xl font-bold">{sessions.length}</p>
            <p className="mt-1 text-sm text-green-600">
              {sessions.filter((s) => s.status === "active").length} active now
            </p>
          </div>
        </Card>

        <Card className="p-6">
          <div>
            <p className="text-sm text-gray-600">Desktop Sessions</p>
            <p className="mt-2 text-3xl font-bold">
              {sessions.filter((s) => s.deviceType === "desktop").length}
            </p>
            <p className="mt-1 text-sm text-gray-600">
              {((sessions.filter((s) => s.deviceType === "desktop").length / sessions.length) * 100).toFixed(0)}% of total
            </p>
          </div>
        </Card>

        <Card className="p-6">
          <div>
            <p className="text-sm text-gray-600">Mobile Sessions</p>
            <p className="mt-2 text-3xl font-bold">
              {sessions.filter((s) => s.deviceType === "mobile").length}
            </p>
            <p className="mt-1 text-sm text-gray-600">
              {((sessions.filter((s) => s.deviceType === "mobile").length / sessions.length) * 100).toFixed(0)}% of total
            </p>
          </div>
        </Card>

        <Card className="p-6">
          <div>
            <p className="text-sm text-gray-600">Avg Session Duration</p>
            <p className="mt-2 text-3xl font-bold">4.2h</p>
            <p className="mt-1 text-sm text-gray-600">
              +15min from yesterday
            </p>
          </div>
        </Card>
      </div>

      {/* Active Sessions Table */}
      <Card className="p-6">
        <div className="mb-4">
          <h3 className="text-lg font-semibold">Active Sessions</h3>
          <p className="text-sm text-gray-600">
            View and manage all active user sessions
          </p>
        </div>

        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Device</TableHead>
                <TableHead>Browser</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Login Time</TableHead>
                <TableHead>Last Activity</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sessions.map((session) => {
                const DeviceIcon =
                  session.deviceType === "mobile"
                    ? Smartphone
                    : Monitor;
                return (
                  <TableRow key={session.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{session.user}</div>
                        <div className="text-sm text-gray-500">
                          {session.email}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <DeviceIcon className="h-4 w-4 text-gray-400" />
                        <span className="text-sm">{session.device}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{session.browser}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <MapPin className="h-4 w-4 text-gray-400" />
                        <div>
                          <div className="text-sm">{session.location}</div>
                          <div className="text-xs text-gray-500 font-mono">
                            {session.ipAddress}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">
                      {session.loginTime}
                    </TableCell>
                    <TableCell className="text-sm">
                      {session.lastActivity}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={
                          session.status === "active"
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-800"
                        }
                      >
                        {session.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600"
                      >
                        <LogOut className="mr-1 h-4 w-4" />
                        End Session
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
