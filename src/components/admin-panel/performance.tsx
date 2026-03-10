import { Card } from "@/components/ui/card";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { TrendingUp, TrendingDown, Zap, Clock } from "lucide-react";

const responseTimeData = [
  { time: "00:00", p50: 45, p95: 120, p99: 280 },
  { time: "04:00", p50: 38, p95: 95, p99: 220 },
  { time: "08:00", p50: 52, p95: 145, p99: 320 },
  { time: "12:00", p50: 68, p95: 180, p99: 420 },
  { time: "16:00", p50: 61, p95: 165, p99: 380 },
  { time: "20:00", p50: 48, p95: 130, p99: 290 },
];

const throughputData = [
  { time: "00:00", requests: 450, errors: 2 },
  { time: "04:00", requests: 280, errors: 1 },
  { time: "08:00", requests: 1200, errors: 5 },
  { time: "12:00", requests: 1800, errors: 8 },
  { time: "16:00", requests: 1650, errors: 4 },
  { time: "20:00", requests: 950, errors: 3 },
];

const endpointData = [
  { endpoint: "/api/users", avgTime: 45, calls: 8420 },
  { endpoint: "/api/auth", avgTime: 28, calls: 12340 },
  { endpoint: "/api/products", avgTime: 92, calls: 6780 },
  { endpoint: "/api/orders", avgTime: 156, calls: 4230 },
  { endpoint: "/api/search", avgTime: 234, calls: 3120 },
];

export function Performance() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Performance</h2>
          <p className="mt-1 text-sm text-gray-600">
            System performance metrics and analysis
          </p>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-6 md:grid-cols-4">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Avg Response Time</p>
              <p className="mt-2 text-3xl font-bold">142ms</p>
              <p className="mt-1 flex items-center gap-1 text-sm text-green-600">
                <TrendingDown className="h-4 w-4" />
                -8ms from last hour
              </p>
            </div>
            <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
              <Clock className="h-6 w-6" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Requests/sec</p>
              <p className="mt-2 text-3xl font-bold">847</p>
              <p className="mt-1 flex items-center gap-1 text-sm text-green-600">
                <TrendingUp className="h-4 w-4" />
                +12% from yesterday
              </p>
            </div>
            <div className="rounded-lg bg-green-100 p-3 text-green-600">
              <Zap className="h-6 w-6" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Error Rate</p>
              <p className="mt-2 text-3xl font-bold">0.12%</p>
              <p className="mt-1 flex items-center gap-1 text-sm text-red-600">
                <TrendingUp className="h-4 w-4" />
                +0.03% from yesterday
              </p>
            </div>
            <div className="rounded-lg bg-red-100 p-3 text-red-600">
              <TrendingUp className="h-6 w-6" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Uptime (30d)</p>
              <p className="mt-2 text-3xl font-bold">99.97%</p>
              <p className="mt-1 text-sm text-gray-600">
                21m downtime
              </p>
            </div>
            <div className="rounded-lg bg-purple-100 p-3 text-purple-600">
              <Zap className="h-6 w-6" />
            </div>
          </div>
        </Card>
      </div>

      {/* Response Time Chart */}
      <Card className="p-6">
        <div className="mb-4">
          <h3 className="text-lg font-semibold">Response Time Percentiles</h3>
          <p className="text-sm text-gray-600">Last 24 hours</p>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={responseTimeData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="time" stroke="#6b7280" />
            <YAxis stroke="#6b7280" label={{ value: 'ms', angle: -90, position: 'insideLeft' }} />
            <Tooltip
              contentStyle={{
                backgroundColor: "white",
                border: "1px solid #e5e7eb",
                borderRadius: "8px",
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="p50"
              stroke="#3b82f6"
              strokeWidth={2}
              name="p50"
            />
            <Line
              type="monotone"
              dataKey="p95"
              stroke="#f59e0b"
              strokeWidth={2}
              name="p95"
            />
            <Line
              type="monotone"
              dataKey="p99"
              stroke="#ef4444"
              strokeWidth={2}
              name="p99"
            />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      {/* Throughput Chart */}
      <Card className="p-6">
        <div className="mb-4">
          <h3 className="text-lg font-semibold">Request Throughput</h3>
          <p className="text-sm text-gray-600">Requests and errors over time</p>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={throughputData}>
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
              dataKey="requests"
              stroke="#3b82f6"
              fill="#3b82f6"
              fillOpacity={0.6}
              name="Requests"
            />
            <Area
              type="monotone"
              dataKey="errors"
              stroke="#ef4444"
              fill="#ef4444"
              fillOpacity={0.6}
              name="Errors"
            />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      {/* Top Endpoints */}
      <Card className="p-6">
        <div className="mb-4">
          <h3 className="text-lg font-semibold">Endpoint Performance</h3>
          <p className="text-sm text-gray-600">Top 5 endpoints by traffic</p>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={endpointData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis type="number" stroke="#6b7280" />
            <YAxis dataKey="endpoint" type="category" stroke="#6b7280" width={120} />
            <Tooltip
              contentStyle={{
                backgroundColor: "white",
                border: "1px solid #e5e7eb",
                borderRadius: "8px",
              }}
            />
            <Legend />
            <Bar
              dataKey="avgTime"
              fill="#8b5cf6"
              radius={[0, 4, 4, 0]}
              name="Avg Time (ms)"
            />
            <Bar
              dataKey="calls"
              fill="#3b82f6"
              radius={[0, 4, 4, 0]}
              name="Total Calls"
            />
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}
