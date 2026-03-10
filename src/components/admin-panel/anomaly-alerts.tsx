import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, TrendingUp, UserX, Shield } from "lucide-react";

interface Anomaly {
  id: string;
  title: string;
  description: string;
  severity: "high" | "medium" | "low";
  icon: any;
  timestamp: string;
}

const anomalies: Anomaly[] = [
  {
    id: "1",
    title: "Unusual Login Pattern Detected",
    description:
      "User emma.williams@example.com logged in from 3 different countries within 1 hour",
    severity: "high",
    icon: Shield,
    timestamp: "10 minutes ago",
  },
  {
    id: "2",
    title: "Spike in API Requests",
    description:
      "API endpoint /api/v1/search experiencing 340% increase in traffic",
    severity: "medium",
    icon: TrendingUp,
    timestamp: "25 minutes ago",
  },
  {
    id: "3",
    title: "Multiple Failed Login Attempts",
    description:
      "5 failed login attempts detected for admin@example.com in the last 10 minutes",
    severity: "high",
    icon: UserX,
    timestamp: "45 minutes ago",
  },
  {
    id: "4",
    title: "Abnormal Data Export Volume",
    description:
      "User james.brown@example.com exported 10x more data than usual",
    severity: "medium",
    icon: AlertTriangle,
    timestamp: "1 hour ago",
  },
];

const severityConfig = {
  high: {
    color: "bg-red-100 text-red-800 border-red-200",
    badge: "bg-red-500 text-white",
  },
  medium: {
    color: "bg-orange-100 text-orange-800 border-orange-200",
    badge: "bg-orange-500 text-white",
  },
  low: {
    color: "bg-yellow-100 text-yellow-800 border-yellow-200",
    badge: "bg-yellow-500 text-white",
  },
};

export function AnomalyAlerts() {
  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Anomaly Detection</h3>
          <p className="text-sm text-gray-600">
            AI-powered behavioral analysis
          </p>
        </div>
        <Badge className="bg-red-500 text-white">{anomalies.length} Active</Badge>
      </div>
      <div className="space-y-3">
        {anomalies.map((anomaly) => {
          const Icon = anomaly.icon;
          const config = severityConfig[anomaly.severity];
          return (
            <div
              key={anomaly.id}
              className={`rounded-lg border-2 p-4 ${config.color}`}
            >
              <div className="flex items-start gap-3">
                <Icon className="mt-0.5 h-5 w-5" />
                <div className="flex-1 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-semibold">{anomaly.title}</h4>
                    <Badge className={config.badge}>
                      {anomaly.severity.toUpperCase()}
                    </Badge>
                  </div>
                  <p className="text-sm">{anomaly.description}</p>
                  <p className="text-xs opacity-75">{anomaly.timestamp}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
