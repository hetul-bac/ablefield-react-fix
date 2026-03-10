import { Card } from "@/components/ui/card";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const data = [
  { time: "00:00", users: 120, requests: 450, errors: 2 },
  { time: "04:00", users: 80, requests: 280, errors: 1 },
  { time: "08:00", users: 350, requests: 1200, errors: 5 },
  { time: "12:00", users: 520, requests: 1800, errors: 8 },
  { time: "16:00", users: 480, requests: 1650, errors: 4 },
  { time: "20:00", users: 290, requests: 950, errors: 3 },
];

export function ActivityChart() {
  return (
    <Card className="p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold">Activity Overview</h3>
        <p className="text-sm text-gray-600">Last 24 hours</p>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="time" stroke="#6b7280" />
          <YAxis stroke="#6b7280" />
          <Tooltip
            contentStyle={{
              backgroundColor: "white",
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
            }}
          />
          <Legend />
          <Area
            type="monotone"
            dataKey="users"
            stackId="1"
            stroke="#3b82f6"
            fill="#3b82f6"
            fillOpacity={0.6}
            name="Active Users"
          />
          <Area
            type="monotone"
            dataKey="requests"
            stackId="2"
            stroke="#8b5cf6"
            fill="#8b5cf6"
            fillOpacity={0.6}
            name="Requests"
          />
          <Line
            type="monotone"
            dataKey="errors"
            stroke="#ef4444"
            strokeWidth={2}
            name="Errors"
          />
        </AreaChart>
      </ResponsiveContainer>
    </Card>
  );
}
