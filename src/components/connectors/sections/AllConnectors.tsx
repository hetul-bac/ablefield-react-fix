import { motion } from "motion/react";
import { ConnectorCard } from "../ui/ConnectorCard";
import { AddCustomIntegrationCard } from "../ui/AddCustomIntegrationCard";
import type { Connector } from "../types";

interface AllConnectorsProps {
  connectors: Connector[];
  onConfigure: (connectorId: string) => void;
  onBuyAddon: (connectorId: string) => void;
  onDocs: (connectorId: string) => void;
  onRequestIntegration: () => void;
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

export function AllConnectors({
  connectors,
  onConfigure,
  onBuyAddon,
  onDocs,
  onRequestIntegration,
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
}: AllConnectorsProps) {
  return (
    <div>
      <h2 className='text-2xl text-brand-blue dark:text-white mb-4'>
        All Integrations
      </h2>
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6'>
        {connectors.map((connector, index) => (
          <motion.div
            key={connector.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
          >
            <ConnectorCard
              connector={connector}
              onConfigure={onConfigure}
              onBuyAddon={onBuyAddon}
              onDocs={onDocs}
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
          </motion.div>
        ))}
        {/* <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.3,
            delay: connectors.length * 0.05,
          }}
        >
          <AddCustomIntegrationCard onClick={onRequestIntegration} />
        </motion.div> */}
      </div>
    </div>
  );
}
