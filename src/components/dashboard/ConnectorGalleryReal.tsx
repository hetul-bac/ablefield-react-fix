import { initialConnectors } from "../connectors";
import { ConnectorLogo } from "../connectors/ui/ConnectorLogo";

export function ConnectorGalleryReal() {
  return (
    <div className='grid grid-cols-6 gap-2 mb-4'>
      {initialConnectors.map((connector) => (
        <div
          key={connector.id}
          className='flex items-center justify-center p-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700'
          title={connector.name}
        >
          <ConnectorLogo
            logo={connector.logo}
            logoType={connector.logoType}
            name={connector.name}
            size="sm"
          />
        </div>
      ))}
    </div>
  );
}
