import { Badge } from "../../ui/badge";
import { Star } from "lucide-react";
import { ConnectorCard } from "../ui/ConnectorCard";
import type { Connector } from "../types";

interface FeaturedConnectorsProps {
  connectors: Connector[];
  connectionStatuses: Record<string, string>;
  verifyingConnectorId: string | null;
  onConfigure: (connectorId: string) => void;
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
}

export function FeaturedConnectors({
  connectors,
  connectionStatuses,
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
}: FeaturedConnectorsProps) {
  if (connectors.length === 0) {
    return null;
  }

  return (
    <div className='mb-10'>
      <div className='flex items-center gap-2 mb-4'>
        <Star className='h-5 w-5 text-orange-500 fill-orange-500' />
        <h2 className='text-2xl text-brand-blue dark:text-white'>
          Featured Integrations
        </h2>
        <Badge
          variant='secondary'
          className='bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 ml-2'
        >
          {connectors.length}
        </Badge>
      </div>
      <div className='grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6'>
        {connectors.map((connector) => (
          <ConnectorCard
            key={connector.id}
            connector={connector}
            connectionStatus={connectionStatuses[connector.id]}
            isVerifying={verifyingConnectorId === connector.id}
            onConfigure={onConfigure}
            onBuyAddon={onBuyAddon}
            onDocs={onDocs}
            onVerify={onVerify}
            showVerifyButton
            showUpdateTokenButton={showUpdateTokenForConnector[connector.id]}
            onUpdateToken={onUpdateToken}
            onEnable={onEnable}
            isEnabling={isEnabling}
            onDisable={onDisable}
            isDisabling={isDisabling}
            dcaaQueriesDetails={connector.id === "peoplesoft-oracle" ? dcaaQueriesDetails : undefined}
            onViewDcaaQueries={connector.id === "peoplesoft-oracle" ? onViewDcaaQueries : undefined}
            onUnderstandIntegration={onUnderstandIntegration}
            canPurchase={canPurchase}
          />
        ))}
      </div>
    </div>
  );
}
