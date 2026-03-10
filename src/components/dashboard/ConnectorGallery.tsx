import { Cloud, Boxes, Eye, Square, BarChart3 } from "lucide-react";

interface Connector {
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

export function ConnectorGallery() {
  const connectors: Connector[] = [
    {
      name: "Azure DevOps",
      icon: Cloud,
      color: "text-blue-600 dark:text-blue-400",
    },
    {
      name: "Jira Cloud",
      icon: Boxes,
      color: "text-blue-500 dark:text-blue-400",
    },
    {
      name: "JAWS Inspect",
      icon: Eye,
      color: "text-red-600 dark:text-red-400",
    },
    {
      name: "Microsoft",
      icon: Square,
      color: "text-blue-700 dark:text-blue-400",
    },
    {
      name: "Power BI",
      icon: BarChart3,
      color: "text-yellow-600 dark:text-yellow-400",
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-2 mb-4">
      {connectors.slice(0, 3).map((connector) => {
        const Icon = connector.icon;
        return (
          <div
            key={connector.name}
            className="flex items-center justify-center p-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
            title={connector.name}
          >
            <Icon className={`w-5 h-5 ${connector.color}`} />
          </div>
        );
      })}
      {connectors.slice(3, 5).map((connector) => {
        const Icon = connector.icon;
        return (
          <div
            key={connector.name}
            className="flex items-center justify-center p-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
            title={connector.name}
          >
            <Icon className={`w-5 h-5 ${connector.color}`} />
          </div>
        );
      })}
    </div>
  );
}
