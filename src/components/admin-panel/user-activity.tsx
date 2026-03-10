import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Search, Filter, Download, Eye, LogIn, LogOut, Edit, Trash2, UserPlus } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

interface ActivityLog {
  id: string;
  user: string;
  email: string;
  action: string;
  actionType: "login" | "logout" | "create" | "update" | "delete" | "view";
  ipAddress: string;
  timestamp: string;
  details?: string;
}

const activities: ActivityLog[] = [
  {
    id: "1",
    user: "Sarah Johnson",
    email: "sarah.johnson@example.com",
    action: "Logged in",
    actionType: "login",
    ipAddress: "192.168.1.100",
    timestamp: "2026-02-20 14:32:15",
  },
  {
    id: "2",
    user: "Michael Chen",
    email: "michael.chen@example.com",
    action: "Created project 'Q1 Campaign'",
    actionType: "create",
    ipAddress: "10.0.0.245",
    timestamp: "2026-02-20 14:28:42",
    details: "Project ID: PRJ-2847",
  },
  {
    id: "3",
    user: "Emma Williams",
    email: "emma.williams@example.com",
    action: "Updated profile settings",
    actionType: "update",
    ipAddress: "172.16.0.89",
    timestamp: "2026-02-20 14:15:03",
  },
  {
    id: "4",
    user: "James Brown",
    email: "james.brown@example.com",
    action: "Deleted document 'Draft_v2.pdf'",
    actionType: "delete",
    ipAddress: "192.168.2.50",
    timestamp: "2026-02-20 14:10:27",
    details: "Document ID: DOC-1923",
  },
  {
    id: "5",
    user: "Olivia Davis",
    email: "olivia.davis@example.com",
    action: "Viewed analytics dashboard",
    actionType: "view",
    ipAddress: "10.1.1.123",
    timestamp: "2026-02-20 13:58:19",
  },
  {
    id: "6",
    user: "Admin User",
    email: "admin@example.com",
    action: "Added new user",
    actionType: "create",
    ipAddress: "192.168.1.1",
    timestamp: "2026-02-20 13:45:32",
    details: "User: william.martinez@example.com",
  },
  {
    id: "7",
    user: "Sarah Johnson",
    email: "sarah.johnson@example.com",
    action: "Logged out",
    actionType: "logout",
    ipAddress: "192.168.1.100",
    timestamp: "2026-02-20 13:30:08",
  },
];

const actionTypeConfig = {
  login: { icon: LogIn, color: "bg-green-100 text-green-800" },
  logout: { icon: LogOut, color: "bg-gray-100 text-gray-800" },
  create: { icon: UserPlus, color: "bg-blue-100 text-blue-800" },
  update: { icon: Edit, color: "bg-yellow-100 text-yellow-800" },
  delete: { icon: Trash2, color: "bg-red-100 text-red-800" },
  view: { icon: Eye, color: "bg-purple-100 text-purple-800" },
};

export function UserActivity() {
  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button variant="outline">
          <Download className="mr-2 h-4 w-4" />
          Export Logs
        </Button>
      </div>

      <Card className="p-6">
        <div className="mb-4 flex items-center gap-4">
          <div className="relative flex-1 flex items-center">
            <Search className="absolute left-3 h-4 w-4 text-gray-400 pointer-events-none" />
            <Input
              placeholder="Search by user, action, or IP address..."
              className="pl-10"
            />
          </div>
          <Button variant="outline">
            <Filter className="mr-2 h-4 w-4" />
            Filter
          </Button>
        </div>

        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>IP Address</TableHead>
                <TableHead>Timestamp</TableHead>
                <TableHead>Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {activities.map((activity) => {
                const config = actionTypeConfig[activity.actionType];
                const Icon = config.icon;
                return (
                  <TableRow key={activity.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{activity.user}</div>
                        <div className="text-sm text-gray-500">
                          {activity.email}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">
                      {activity.action}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={config.color}>
                        <Icon className="mr-1 h-3 w-3" />
                        {activity.actionType}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-sm">
                      {activity.ipAddress}
                    </TableCell>
                    <TableCell className="text-sm">
                      {activity.timestamp}
                    </TableCell>
                    <TableCell className="text-sm text-gray-600">
                      {activity.details || "-"}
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
