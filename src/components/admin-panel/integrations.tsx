import { Card } from "@/components/ui/card";
import { Zap } from "lucide-react";

export function Integrations() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Integrations</h2>
          <p className="mt-1 text-sm text-gray-600">
            Connect third-party services and APIs
          </p>
        </div>
      </div>

      <Card className="flex min-h-[400px] items-center justify-center p-12">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-purple-100">
            <Zap className="h-8 w-8 text-purple-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900">
            Integrations Hub
          </h3>
          <p className="mt-2 text-gray-600">
            Third-party integrations and API connections coming soon
          </p>
        </div>
      </Card>
    </div>
  );
}
