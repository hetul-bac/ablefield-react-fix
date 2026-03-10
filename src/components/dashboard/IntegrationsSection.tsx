import { Card } from "../ui/card";
import { Button } from "../ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";
import {
  Plug,
  ArrowRight,
  Lock,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ConnectorGalleryReal } from "./ConnectorGalleryReal";

export function IntegrationsSection() {
  const navigate = useNavigate();

  return (
    <div className="mb-8">
      <h2 className="text-2xl mb-6 text-brand-blue dark:text-white">
        Integrations & Connectors
      </h2>

      <Card className="p-6 hover:shadow-lg transition-all border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)] group">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-lg bg-brand-teal/10 dark:bg-brand-teal/20 group-hover:bg-brand-teal/20 dark:group-hover:bg-brand-teal/30 transition-colors">
            <Plug className="h-6 w-6 text-brand-teal" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-brand-blue dark:text-white">
                Setup Connectors
              </h3>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div 
                      onClick={() => navigate("/billing")}
                      className="inline-flex items-center justify-center h-5 w-5 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 cursor-pointer hover:border-action hover:bg-action/5 transition-colors"
                    >
                      <Lock className="h-3 w-3 text-gray-500 dark:text-gray-400" />
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Upgrade to unlock this feature</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <div className="mb-4">
              <ConnectorGalleryReal />
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Connect your CI/CD pipeline for continuous accessibility monitoring
            </p>
            <Button
              onClick={() => navigate("/connectors")}
              variant="outline"
              className="border-brand-teal text-brand-teal hover:bg-brand-teal hover:text-white dark:border-brand-teal dark:text-brand-teal dark:hover:bg-brand-teal dark:hover:text-white group-hover:gap-3 gap-2 transition-all"
            >
              Setup Connector
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
