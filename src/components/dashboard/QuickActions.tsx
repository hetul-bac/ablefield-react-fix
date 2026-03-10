import { Globe, ClipboardCheck, FileText } from "lucide-react";
import { ActionCard } from "./ActionCard";
import { ConnectorGallery } from "./ConnectorGallery";

export function QuickActions() {
  return (
    <div className="mb-8">
      <h2 className="text-2xl mb-6 text-brand-blue dark:text-white">
        Quick Actions
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {/* Website Scanner */}
        <ActionCard
          title="Website Scanner"
          description="Scan websites for WCAG compliance"
          icon={Globe}
          route="/tools/website-checker"
          buttonText="Start"
          colors={{
            background: "bg-brand-teal/10 dark:bg-brand-teal/20",
            icon: "text-brand-teal",
            button: "bg-brand-teal hover:bg-brand-teal/90",
          }}
        />

        {/* Manual Testing */}
        <ActionCard
          title="Manual Testing"
          description="Perform manual accessibility checks"
          icon={ClipboardCheck}
          route="/tools/manual-testing"
          buttonText="Start"
          colors={{
            background: "bg-brand-blue/10 dark:bg-brand-blue/20",
            icon: "text-brand-blue",
            button: "bg-brand-blue hover:bg-brand-blue/90",
          }}
        />

        {/* PDF Checker */}
        <ActionCard
          title="PDF Checker"
          description="Check PDF documents for accessibility"
          icon={FileText}
          route="/tools/pdf-checker"
          buttonText="Start"
          colors={{
            background: "bg-purple-500/10 dark:bg-purple-500/20",
            icon: "text-purple-600 dark:text-purple-400",
            button: "bg-purple-600 hover:bg-purple-600/90",
          }}
        />

        {/* Setup Connectors */}
        <ActionCard
          title="Setup Connectors"
          description="Integrate with your favorite tools"
          route="/connectors"
          buttonText="Start"
          colors={{
            background: "bg-action/10 dark:bg-action/20",
            icon: "text-action",
            button: "bg-action hover:bg-action/90",
          }}
          customContent={<ConnectorGallery />}
        />
      </div>
    </div>
  );
}
