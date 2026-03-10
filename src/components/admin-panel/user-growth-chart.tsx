import { Card } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const data = [
  { month: "Aug", newUsers: 245, activeUsers: 1820, churned: 45 },
  { month: "Sep", newUsers: 312, activeUsers: 2087, churned: 52 },
  { month: "Oct", newUsers: 428, activeUsers: 2463, churned: 38 },
  { month: "Nov", newUsers: 389, activeUsers: 2814, churned: 61 },
  { month: "Dec", newUsers: 502, activeUsers: 3255, churned: 48 },
  { month: "Jan", newUsers: 634, activeUsers: 3841, churned: 55 },
  { month: "Feb", newUsers: 587, activeUsers: 4373, churned: 42 },
];

export function UserGrowthChart() {
  return (
    <Card className="p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold">User Growth</h3>
        <p className="text-sm text-gray-600">6-month trend</p>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="month" stroke="#6b7280" />
          <YAxis stroke="#6b7280" />
          <Tooltip
            contentStyle={{
              backgroundColor: "white",
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
            }}
          />
          <Legend />
          <Bar
            dataKey="newUsers"
            fill="#3b82f6"
            radius={[4, 4, 0, 0]}
            name="New Users"
          />
          <Bar
            dataKey="activeUsers"
            fill="#10b981"
            radius={[4, 4, 0, 0]}
            name="Active Users"
          />
          <Bar
            dataKey="churned"
            fill="#ef4444"
            radius={[4, 4, 0, 0]}
            name="Churned"
          />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}
