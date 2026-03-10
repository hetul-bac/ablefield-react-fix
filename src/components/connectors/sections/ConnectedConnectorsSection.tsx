import { Badge } from "../../ui/badge";
import { ConnectorCard } from "../ui/ConnectorCard";
import type { ConnectedConnectorEntry } from "../hooks/useConnectorsPage";

interface ConnectedConnectorsSectionProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  entries: ConnectedConnectorEntry[];
  connectionStatuses?: Record<string, string>;
  verifyingConnectorId: string | null;
  onConfigure: (connectorId: string, connectionId?: string) => void;
  onBuyAddon: (connectorId: string) => void;
  onDocs: (connectorId: string) => void;
  onVerify: (connectorId: string) => void;
  showUpdateTokenForConnector?: Record<string, boolean>;
  onUpdateToken?: (connectorId: string) => void;
  onEnable?: (connectorId: string) => void;
  isEnabling?: boolean;
  onDisable?: (connectorId: string) => void;
  isDisabling?: boolean;
  dcaaQueriesDetails?: { connection_metadata?: { dcaa_queries?: string[] }; [key: string]: unknown } | null;
  onViewDcaaQueries?: () => void;
  onUnderstandIntegration?: (connectorId: string) => void;
  canPurchase?: boolean;
  /** When false (e.g. org section for non–company admin), connected cards hide Manage button */
  canManageConnections?: boolean;
}

export function ConnectedConnectorsSection({
  title,
  description,
  icon,
  entries,
  verifyingConnectorId,
  onConfigure,
  onBuyAddon,
  onDocs,
  onVerify,
  showUpdateTokenForConnector = {},
  onUpdateToken,
  onEnable,
  isEnabling = false,
  onDisable,
  isDisabling = false,
  dcaaQueriesDetails,
  onViewDcaaQueries,
  onUnderstandIntegration,
  canPurchase = true,
  canManageConnections = true,
}: ConnectedConnectorsSectionProps) {
  if (entries.length === 0) {
    return null;
  }

  return (
    <div className="mb-10">
      <div className="flex items-start gap-2 mb-2">
        {icon}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <h2 className="text-xl text-brand-blue dark:text-white font-semibold">
              {title}
            </h2>
            <Badge
              variant="secondary"
              className="bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 shrink-0 rounded-md"
            >
              {entries.length}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">{description}</p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mt-4">
        {entries.map((entry) => (
          <ConnectorCard
            key={entry.connectionId}
            connector={entry.connector}
            connectionStatus={entry.connectionStatus}
            isVerifying={verifyingConnectorId === entry.connector.id}
            onConfigure={(id) => onConfigure(id, entry.connectionId)}
            onBuyAddon={onBuyAddon}
            onDocs={onDocs}
            onVerify={onVerify}
            showVerifyButton
            showUpdateTokenButton={showUpdateTokenForConnector[entry.connector.id]}
            onUpdateToken={onUpdateToken}
            onEnable={onEnable}
            isEnabling={isEnabling}
            onDisable={onDisable}
            isDisabling={isDisabling}
            dcaaQueriesDetails={
              entry.connector.id === "peoplesoft-oracle" || entry.connector.id === "peoplesoft-dcaa"
                ? (entry.details as { connection_metadata?: { dcaa_queries?: string[] } }) ?? dcaaQueriesDetails
                : undefined
            }
            onViewDcaaQueries={
              entry.connector.id === "peoplesoft-oracle" || entry.connector.id === "peoplesoft-dcaa"
                ? onViewDcaaQueries
                : undefined
            }
            onUnderstandIntegration={onUnderstandIntegration}
            canPurchase={canPurchase}
            canManageConnection={canManageConnections}
          />
        ))}
      </div>
    </div>
  );
}
