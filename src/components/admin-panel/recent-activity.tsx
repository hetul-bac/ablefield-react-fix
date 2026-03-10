import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Activity {
  id: string;
  user: string;
  action: string;
  timestamp: string;
  status: "success" | "warning" | "error";
}

const activities: Activity[] = [
  {
    id: "1",
    user: "sarah.johnson@example.com",
    action: "Created new project 'Mobile App Redesign'",
    timestamp: "2 minutes ago",
    status: "success",
  },
  {
    id: "2",
    user: "michael.chen@example.com",
    action: "Updated user permissions",
    timestamp: "5 minutes ago",
    status: "success",
  },
  {
    id: "3",
    user: "emma.williams@example.com",
    action: "Failed login attempt - Invalid password",
    timestamp: "12 minutes ago",
    status: "error",
  },
  {
    id: "4",
    user: "james.brown@example.com",
    action: "Exported 5,234 records",
    timestamp: "18 minutes ago",
    status: "success",
  },
  {
    id: "5",
    user: "olivia.davis@example.com",
    action: "API rate limit reached",
    timestamp: "25 minutes ago",
    status: "warning",
  },
  {
    id: "6",
    user: "william.martinez@example.com",
    action: "Deleted archived projects",
    timestamp: "32 minutes ago",
    status: "success",
  },
  {
    id: "7",
    user: "sophia.garcia@example.com",
    action: "Changed account settings",
    timestamp: "45 minutes ago",
    status: "success",
  },
  {
    id: "8",
    user: "daniel.rodriguez@example.com",
    action: "Database query timeout",
    timestamp: "1 hour ago",
    status: "error",
  },
];

const statusColors = {
  success: "bg-green-100 text-green-800",
  warning: "bg-yellow-100 text-yellow-800",
  error: "bg-red-100 text-red-800",
};

export function RecentActivity() {
  return (
    <Card className="p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold">Recent Activity</h3>
        <p className="text-sm text-gray-600">Live activity feed</p>
      </div>
      <ScrollArea className="h-[400px] pr-4">
        <div className="space-y-4">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-start gap-3 rounded-lg border border-gray-200 p-3 transition-colors hover:bg-gray-50"
            >
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium">{activity.user}</p>
                  <Badge
                    variant="secondary"
                    className={statusColors[activity.status]}
                  >
                    {activity.status}
                  </Badge>
                </div>
                <p className="text-sm text-gray-600">{activity.action}</p>
                <p className="text-xs text-gray-400">{activity.timestamp}</p>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </Card>
  );
}
