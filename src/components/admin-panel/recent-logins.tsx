import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { MapPin, Monitor, Smartphone } from "lucide-react";

interface Login {
  id: string;
  user: string;
  email: string;
  location: string;
  device: "desktop" | "mobile";
  ip: string;
  timestamp: string;
  status: "success" | "suspicious";
}

const logins: Login[] = [
  {
    id: "1",
    user: "Sarah Johnson",
    email: "sarah.johnson@example.com",
    location: "San Francisco, CA",
    device: "desktop",
    ip: "192.168.1.100",
    timestamp: "2026-02-20 14:32:15",
    status: "success",
  },
  {
    id: "2",
    user: "Michael Chen",
    email: "michael.chen@example.com",
    location: "New York, NY",
    device: "mobile",
    ip: "10.0.0.245",
    timestamp: "2026-02-20 14:28:42",
    status: "success",
  },
  {
    id: "3",
    user: "Emma Williams",
    email: "emma.williams@example.com",
    location: "London, UK",
    device: "desktop",
    ip: "172.16.0.89",
    timestamp: "2026-02-20 14:15:03",
    status: "suspicious",
  },
  {
    id: "4",
    user: "James Brown",
    email: "james.brown@example.com",
    location: "Austin, TX",
    device: "desktop",
    ip: "192.168.2.50",
    timestamp: "2026-02-20 14:10:27",
    status: "success",
  },
  {
    id: "5",
    user: "Olivia Davis",
    email: "olivia.davis@example.com",
    location: "Seattle, WA",
    device: "mobile",
    ip: "10.1.1.123",
    timestamp: "2026-02-20 13:58:19",
    status: "success",
  },
];

export function RecentLogins() {
  return (
    <Card className="p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold">Recent Logins</h3>
        <p className="text-sm text-gray-600">Last 50 authentication events</p>
      </div>
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Device</TableHead>
              <TableHead>IP Address</TableHead>
              <TableHead>Timestamp</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logins.map((login) => (
              <TableRow key={login.id}>
                <TableCell>
                  <div>
                    <div className="font-medium">{login.user}</div>
                    <div className="text-sm text-gray-500">{login.email}</div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4 text-gray-400" />
                    <span className="text-sm">{login.location}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    {login.device === "desktop" ? (
                      <Monitor className="h-4 w-4 text-gray-400" />
                    ) : (
                      <Smartphone className="h-4 w-4 text-gray-400" />
                    )}
                    <span className="text-sm capitalize">{login.device}</span>
                  </div>
                </TableCell>
                <TableCell className="font-mono text-sm">{login.ip}</TableCell>
                <TableCell className="text-sm">{login.timestamp}</TableCell>
                <TableCell>
                  {login.status === "success" ? (
                    <Badge className="bg-green-100 text-green-800">
                      Success
                    </Badge>
                  ) : (
                    <Badge className="bg-orange-100 text-orange-800">
                      Suspicious
                    </Badge>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
