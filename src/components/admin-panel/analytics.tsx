import { Card } from "@/components/ui/card";
import { BarChart3 } from "lucide-react";

export function Analytics() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Analytics</h2>
          <p className="mt-1 text-sm text-gray-600">
            Platform analytics and insights
          </p>
        </div>
      </div>

      <Card className="flex min-h-[400px] items-center justify-center p-12">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
            <BarChart3 className="h-8 w-8 text-blue-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900">
            Analytics Dashboard
          </h3>
          <p className="mt-2 text-gray-600">
            Comprehensive analytics and reporting coming soon
          </p>
        </div>
      </Card>
    </div>
  );
}
