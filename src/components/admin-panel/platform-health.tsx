import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  Database,
  Server,
  Cpu,
  HardDrive,
  Wifi,
  Cloud,
} from "lucide-react";

interface ServiceStatus {
  name: string;
  status: "operational" | "degraded" | "down";
  uptime: string;
  responseTime: string;
  icon: any;
}

interface SystemMetric {
  name: string;
  value: number;
  threshold: number;
  unit: string;
  icon: any;
}

const services: ServiceStatus[] = [
  {
    name: "API Gateway",
    status: "operational",
    uptime: "99.99%",
    responseTime: "45ms",
    icon: Server,
  },
  {
    name: "Database",
    status: "operational",
    uptime: "99.98%",
    responseTime: "12ms",
    icon: Database,
  },
  {
    name: "Authentication Service",
    status: "operational",
    uptime: "100%",
    responseTime: "28ms",
    icon: Shield,
  },
  {
    name: "CDN",
    status: "degraded",
    uptime: "99.85%",
    responseTime: "120ms",
    icon: Cloud,
  },
  {
    name: "WebSocket Server",
    status: "operational",
    uptime: "99.95%",
    responseTime: "8ms",
    icon: Wifi,
  },
];

const metrics: SystemMetric[] = [
  { name: "CPU Usage", value: 45, threshold: 80, unit: "%", icon: Cpu },
  {
    name: "Memory Usage",
    value: 62,
    threshold: 85,
    unit: "%",
    icon: HardDrive,
  },
  { name: "Disk Usage", value: 38, threshold: 90, unit: "%", icon: Database },
  {
    name: "Network Traffic",
    value: 55,
    threshold: 90,
    unit: "%",
    icon: Wifi,
  },
];

const statusConfig = {
  operational: {
    icon: CheckCircle2,
    color: "text-green-600",
    bgColor: "bg-green-100",
    textColor: "text-green-800",
    label: "Operational",
  },
  degraded: {
    icon: AlertCircle,
    color: "text-orange-600",
    bgColor: "bg-orange-100",
    textColor: "text-orange-800",
    label: "Degraded",
  },
  down: {
    icon: XCircle,
    color: "text-red-600",
    bgColor: "bg-red-100",
    textColor: "text-red-800",
    label: "Down",
  },
};

function Shield(props: any) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
    </svg>
  );
}

export function PlatformHealth() {
  const operationalCount = services.filter(
    (s) => s.status === "operational"
  ).length;
  const overallStatus =
    operationalCount === services.length
      ? "All Systems Operational"
      : "Some Systems Degraded";

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Platform Health</h3>
              <p className="text-sm text-gray-600">System status overview</p>
            </div>
            <Badge
              className={
                operationalCount === services.length
                  ? "bg-green-100 text-green-800"
                  : "bg-orange-100 text-orange-800"
              }
            >
              {overallStatus}
            </Badge>
          </div>
        </div>

        <div className="space-y-3">
          {services.map((service) => {
            const config = statusConfig[service.status];
            const StatusIcon = config.icon;
            const ServiceIcon = service.icon;
            return (
              <div
                key={service.name}
                className="flex items-center justify-between rounded-lg border border-gray-200 p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="text-gray-600">
                    <ServiceIcon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-medium">{service.name}</div>
                    <div className="flex items-center gap-3 text-sm text-gray-600">
                      <span>Uptime: {service.uptime}</span>
                      <span>•</span>
                      <span>Response: {service.responseTime}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusIcon className={`h-5 w-5 ${config.color}`} />
                  <Badge
                    variant="secondary"
                    className={`${config.bgColor} ${config.textColor}`}
                  >
                    {config.label}
                  </Badge>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <Card className="p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold">System Resources</h3>
          <p className="text-sm text-gray-600">Real-time resource monitoring</p>
        </div>
        <div className="space-y-6">
          {metrics.map((metric) => {
            const Icon = metric.icon;
            const isWarning = metric.value >= metric.threshold * 0.9;
            const isCritical = metric.value >= metric.threshold;
            return (
              <div key={metric.name}>
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-gray-600" />
                    <span className="font-medium">{metric.name}</span>
                  </div>
                  <span
                    className={`text-sm font-semibold ${
                      isCritical
                        ? "text-red-600"
                        : isWarning
                          ? "text-orange-600"
                          : "text-gray-700"
                    }`}
                  >
                    {metric.value}
                    {metric.unit}
                  </span>
                </div>
                <Progress
                  value={metric.value}
                  className={`h-2 ${
                    isCritical
                      ? "[&>div]:bg-red-500"
                      : isWarning
                        ? "[&>div]:bg-orange-500"
                        : "[&>div]:bg-blue-500"
                  }`}
                />
                <div className="mt-1 text-xs text-gray-500">
                  Threshold: {metric.threshold}
                  {metric.unit}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
