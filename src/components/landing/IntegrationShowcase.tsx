import { Link } from "react-router-dom";
import { Button } from "../ui/button";
import { ExternalLink } from "lucide-react";
import { initialConnectors } from "../connectors";
import { ConnectorLogo } from "../connectors/ui/ConnectorLogo";

export function IntegrationShowcase() {
  return (
    <div
      id='integrations'
      className='py-16 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900'
    >
      <div className='max-w-7xl mx-auto'>
        {/* Section Header */}
        <div className='text-center mb-12'>
          <h2 className='text-4xl font-bold text-brand-blue dark:text-white mb-3'>
            Works with the Tools You Already Use
          </h2>
          <p className='text-lg font-normal text-muted-foreground max-w-2xl mx-auto'>
            Plug into AWS, Azure, Jira, and more—no migration, no disruption
          </p>
        </div>

        {/* Logo Grid - only supported connectors from Connectors page */}
        <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6 mb-8'>
          {initialConnectors.map((connector) => (
            <div
              key={connector.id}
              className='bg-white dark:bg-gray-800 rounded-lg p-6 flex items-center justify-center border border-gray-200 dark:border-gray-700 hover:shadow-md hover:border-brand-teal/50 dark:hover:border-brand-teal/50 transition-all group [&_img]:grayscale [&_img]:group-hover:grayscale-0 [&_.rounded-lg]:grayscale [&_.rounded-lg]:group-hover:grayscale-0'
            >
              <ConnectorLogo
                logo={connector.logo}
                logoType={connector.logoType}
                name={connector.name}
                size="md"
              />
            </div>
          ))}
        </div>

        {/* Additional Info */}
        <div className='text-center'>
          <p className='text-muted-foreground mb-4'>
            and growing
          </p>
          <Link to='/connectors'>
            <Button
              variant='outline'
              className='text-brand-teal hover:text-brand-blue hover:border-brand-blue dark:text-brand-teal dark:hover:text-white gap-2'
            >
              View All Connectors
              <ExternalLink className='h-4 w-4' />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
