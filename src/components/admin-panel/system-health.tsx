import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlatformHealth as PlatformHealthComponent } from "./platform-health";

export function SystemHealth() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">System Health</h2>
          <p className="mt-1 text-sm text-gray-600">
            Real-time system status and health monitoring
          </p>
        </div>
        <Badge className="bg-green-100 text-green-800">
          All Systems Operational
        </Badge>
      </div>

      <PlatformHealthComponent />
    </div>
  );
}
