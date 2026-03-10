import { Button } from "../../ui/button";
import { Badge } from "../../ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../../ui/tooltip";
import {
  Settings,
  FileText,
  Shield,
  CheckCircle2,
  XCircle,
  Loader2,
  ShoppingCart,
  AlertTriangle,
  Trash2,
  Database,
} from "lucide-react";
import { ConnectorLogo } from "./ConnectorLogo";
import { ConnectorStatusBadge } from "./ConnectorStatusBadge";
import { CategoryTag } from "./CategoryTag";
import type { Connector } from "../types";
import { INTEGRATION_INFO_CONNECTOR_IDS } from "../types";

interface ConnectorCardProps {
  connector: Connector;
  connectionStatus?: string;
  isVerifying?: boolean;
  onConfigure: (connectorId: string) => void;
  onBuyAddon: (connectorId: string) => void;
  onDocs: (connectorId: string) => void;
  onVerify?: (connectorId: string) => void;
  showVerifyButton?: boolean;
  /** When true (and connected), show "Update" button for token refresh (e.g. JIRA token expired) */
  showUpdateTokenButton?: boolean;
  onUpdateToken?: (connectorId: string) => void;
  onEnable?: (connectorId: string) => void;
  isEnabling?: boolean;
  onDisable?: (connectorId: string) => void;
  isDisabling?: boolean;
  /** When set (for PeopleSoft card), show "DCAA Queries" button to open DCAA checked queries modal */
  dcaaQueriesDetails?: {
    connection_metadata?: { dcaa_queries?: string[] };
    [key: string]: unknown;
  } | null;
  onViewDcaaQueries?: () => void;
  /** Callback for "Understand Integration" button (info-only connectors: Adobe PDF, Power BI, Claude, OpenAI, Gemma) */
  onUnderstandIntegration?: (connectorId: string) => void;
  /** When false, show "Contact your admin" instead of "Buy Add-on" and do not open purchase flow */
  canPurchase?: boolean;
  /** When false (e.g. non–company admin on org connector), hide Manage/Update/Verify for connected state */
  canManageConnection?: boolean;
}

export function ConnectorCard({
  connector,
  connectionStatus,
  isVerifying = false,
  onConfigure,
  onBuyAddon,
  onDocs,
  onVerify,
  showVerifyButton = false,
  showUpdateTokenButton = false,
  onUpdateToken,
  onEnable,
  isEnabling = false,
  onDisable,
  isDisabling = false,
  dcaaQueriesDetails,
  onViewDcaaQueries,
  onUnderstandIntegration,
  canPurchase = true,
  canManageConnection = true,
}: ConnectorCardProps) {
  const showDcaaQueriesButton =
    connector.id === "peoplesoft-oracle" &&
    dcaaQueriesDetails?.connection_metadata?.dcaa_queries != null &&
    dcaaQueriesDetails.connection_metadata.dcaa_queries.length > 0 &&
    typeof onViewDcaaQueries === "function";

  // Fixed label "Understand Integration" for info-only connectors; on click show dialog
  const showUnderstandIntegrationButton =
    (INTEGRATION_INFO_CONNECTOR_IDS as readonly string[]).includes(
      connector.id
    ) && typeof onUnderstandIntegration === "function";

  return (
    <div
      className='relative bg-card rounded-lg border border-border p-6 input-card-shadow
      hover:shadow-md transition-shadow duration-200
      focus-within:ring-2 focus-within:ring-brand-teal focus-within:ring-offset-2
      flex flex-col h-full'
    >
      {/* Connection Status Badge */}
      {connectionStatus && (
        <div className='absolute top-4 right-4 flex flex-col gap-1 items-end'>
          <ConnectorStatusBadge type={connectionStatus} />
        </div>
      )}

      {/* Connector Header with Logo, Name, and Status */}
      <div className='flex items-start gap-4 mb-3'>
        <ConnectorLogo
          logo={connector.logo}
          logoType={connector.logoType}
          name={connector.name}
        />
        <div className='flex-1 min-w-0'>
          <h3 className='text-brand-blue dark:text-white mb-1'>
            {connector.name}
          </h3>
          <TooltipProvider>
            {connector.connectionStatus === "error" &&
            connector.errorDetails ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Badge
                    variant='secondary'
                    className='bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-0 cursor-help flex items-center gap-1 w-fit'
                  >
                    <XCircle className='w-3 h-3' />
                    Connection Error
                  </Badge>
                </TooltipTrigger>
                <TooltipContent
                  className='max-w-md p-4'
                  side='bottom'
                  align='start'
                >
                  <div className='space-y-3'>
                    <div>
                      <p className='font-medium text-sm mb-1'>
                        {connector.errorDetails.code}
                      </p>
                      <p className='text-sm text-muted-foreground mb-2'>
                        {connector.errorDetails.message}
                      </p>
                    </div>
                    <div>
                      <p className='font-medium text-sm mb-1'>Diagnostic:</p>
                      <p className='text-xs text-muted-foreground mb-2'>
                        {connector.errorDetails.diagnostic}
                      </p>
                    </div>
                    <div>
                      <p className='font-medium text-sm mb-1'>How to Fix:</p>
                      <ul className='space-y-1' aria-label='How to fix'>{connector.errorDetails.fixSuggestions.map(
                          (suggestion, i) => (
                            <li
                              key={`fix-${i}`}
                              className='text-xs text-muted-foreground flex items-start gap-1'
                            >
                              <span className='text-brand-blue'>•</span>
                              <span>{suggestion}</span>
                            </li>
                          )
                        )}</ul>
                    </div>
                  </div>
                </TooltipContent>
              </Tooltip>
            ) : connector.connectionStatus === "warning" &&
              connector.errorDetails ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Badge
                    variant='secondary'
                    className='bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 border-0 cursor-help flex items-center gap-1 w-fit'
                  >
                    <AlertTriangle className='w-3 h-3' />
                    Warning
                  </Badge>
                </TooltipTrigger>
                <TooltipContent
                  className='max-w-md p-4'
                  side='bottom'
                  align='start'
                >
                  <div className='space-y-3'>
                    <div>
                      <p className='font-medium text-sm mb-1'>
                        {connector.errorDetails.code}
                      </p>
                      <p className='text-sm text-muted-foreground mb-2'>
                        {connector.errorDetails.message}
                      </p>
                    </div>
                    <div>
                      <p className='font-medium text-sm mb-1'>Details:</p>
                      <p className='text-xs text-muted-foreground mb-2'>
                        {connector.errorDetails.diagnostic}
                      </p>
                    </div>
                    <div>
                      <p className='font-medium text-sm mb-1'>
                        Recommendations:
                      </p>
                      <ul className='space-y-1' aria-label='Recommendations'>{connector.errorDetails.fixSuggestions.map(
                          (suggestion, i) => (
                            <li
                              key={`rec-${i}`}
                              className='text-xs text-muted-foreground flex items-start gap-1'
                            >
                              <span className='text-yellow-600'>•</span>
                              <span>{suggestion}</span>
                            </li>
                          )
                        )}</ul>
                    </div>
                  </div>
                </TooltipContent>
              </Tooltip>
            ) : connector.connected ? (
              <Badge
                variant='secondary'
                className='bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-0 flex items-center gap-1 w-fit'
              >
                <CheckCircle2 className='w-3 h-3' />
                Connected
              </Badge>
            ) : null}
          </TooltipProvider>
        </div>
      </div>

      {/* Description */}
      <div className='mb-4 flex-grow'>
        <p className='text-sm text-muted-foreground line-clamp-3'>
          {connector.description}
        </p>
      </div>

      {/* Category and Compliance Tags */}
      <div className='flex flex-wrap gap-2 mb-4'>
        <CategoryTag category={connector.category} />
        {connector.complianceTypes?.map((type) => (
          <Badge
            key={type}
            variant='outline'
            className='text-xs flex items-center gap-1'
          >
            <Shield className='w-3 h-3' />
            {type}
          </Badge>
        ))}
      </div>

      {/* Action Buttons */}
      <div className='flex gap-2 mt-auto'>
        {showUnderstandIntegrationButton ? (
          <>
            {/* Integration Info Connectors: fixed label "Understand Integration", on click show dialog */}
            <Button
              variant='default'
              size='sm'
              onClick={() => onUnderstandIntegration!(connector.id)}
              className='flex-1 bg-brand-blue hover:bg-brand-blue/90 text-white'
              aria-label='Understand Integration'
            >
              <Settings className='h-4 w-4 mr-2' aria-hidden />
              Understand Integration
            </Button>
            {/* <Button
              variant='outline'
              size='sm'
              onClick={() => onDocs(connector.id)}
              className='text-muted-foreground hover:text-brand-blue hover:border-brand-blue dark:hover:text-white dark:hover:bg-card/50
          focus-visible:ring-2 focus-visible:ring-brand-teal focus-visible:ring-offset-1 focus-visible:outline-none'
            >
              <FileText className='h-4 w-4' />
            </Button> */}
          </>
        ) : !connector.purchased ? (
          <>
            <Button
              variant='default'
              size='sm'
              onClick={() => canPurchase && onBuyAddon(connector.id)}
              className='flex-1 bg-brand-blue hover:bg-brand-blue/90 text-white'
              aria-label={canPurchase ? "Buy Add-on" : "Contact your admin"}
            >
              <ShoppingCart className='h-4 w-4 mr-2' aria-hidden />
              {canPurchase ? "Buy Add-on" : "Contact your admin"}
            </Button>
            {/* <Button     
              variant='outline'
              size='sm'
              onClick={() => onDocs(connector.id)}
              className='text-muted-foreground hover:text-brand-blue hover:border-brand-blue dark:hover:text-white dark:hover:bg-card/50
              focus-visible:ring-2 focus-visible:ring-brand-teal focus-visible:ring-offset-1 focus-visible:outline-none'
            >
              <FileText className='h-4 w-4' />
            </Button> */}
          </>
        ) : connector.id === "ai-remediation" &&
          !connector.connected &&
          onEnable ? (
          <>
            {/* AI Remediation: Enable button when not connected */}
            <Button
              variant='default'
              size='sm'
              onClick={() => onEnable(connector.id)}
              disabled={isEnabling}
              className='flex-1 bg-brand-blue hover:bg-brand-blue/90 text-white
              focus-visible:ring-2 focus-visible:ring-brand-teal focus-visible:ring-offset-1 focus-visible:outline-none'
              aria-label={isEnabling ? "Enabling" : "Enable"}
            >
              {isEnabling ? (
                <>
                  <Loader2 className='h-4 w-4 mr-2 animate-spin' aria-hidden />
                  Enabling...
                </>
              ) : (
                <>
                  <CheckCircle2 className='h-4 w-4 mr-2' aria-hidden />
                  Enable
                </>
              )}
            </Button>
            {/* <Button
              variant='outline'
              size='sm'
              onClick={() => onDocs(connector.id)}
              className='text-muted-foreground hover:text-brand-blue hover:border-brand-blue dark:hover:text-white dark:hover:bg-card/50
              focus-visible:ring-2 focus-visible:ring-brand-teal focus-visible:ring-offset-1 focus-visible:outline-none'
            >
              <FileText className='h-4 w-4' />
            </Button> */}
          </>
        ) : connector.connected ? (
          <>
            {/* Connected: Show disconnect/delete for ai-remediation, otherwise show normal buttons */}
            {connector.id === "ai-remediation" && onDisable ? (
              <>
<Button
                variant='outline'
                size='sm'
                onClick={() => onDisable(connector.id)}
                disabled={isDisabling}
                className='flex-1 text-red-600 hover:text-red-700 hover:border-red-600 dark:text-red-400 dark:hover:text-red-300
                  focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-1 focus-visible:outline-none'
                aria-label={isDisabling ? "Disconnecting" : "Disconnect"}
              >
                  {isDisabling ? (
                    <>
                      <Loader2 className='h-4 w-4 mr-2 animate-spin' aria-hidden />
                      Disconnecting...
                    </>
                  ) : (
                    <>
                      <Trash2 className='h-4 w-4 mr-2' aria-hidden />
                      Disconnect
                    </>
                  )}
                </Button>
                {/* <Button
                  variant='outline'
                  size='sm'
                  onClick={() => onDocs(connector.id)}
                  className='text-muted-foreground hover:text-brand-blue hover:border-brand-blue dark:hover:text-white dark:hover:bg-card/50
                  focus-visible:ring-2 focus-visible:ring-brand-teal focus-visible:ring-offset-1 focus-visible:outline-none'
                >
                  <FileText className='h-4 w-4' />
                </Button> */}
              </>
            ) : (
              <>
                {/* Connected: Manage + Update/Verify/DCAA (only when canManageConnection) + Docs */}
                {canManageConnection ? (
                  <>
                    <Button
                      variant='outline'
                      size='sm'
                      onClick={() => onConfigure(connector.id)}
                      className='flex-1 text-brand-teal hover:text-brand-blue hover:border-brand-blue dark:text-brand-teal dark:hover:text-white dark:hover:bg-card/50
                      focus-visible:ring-2 focus-visible:ring-brand-teal focus-visible:ring-offset-1 focus-visible:outline-none'
                      aria-label='Manage'
                    >
                      Manage
                    </Button>
                    {showUpdateTokenButton && onUpdateToken && (
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={() => onUpdateToken(connector.id)}
                        className='text-amber-600 hover:text-amber-700 hover:border-amber-500 dark:text-amber-400 dark:hover:text-amber-300
                        focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-1 focus-visible:outline-none'
                        aria-label='Update'
                      >
                        Update
                      </Button>
                    )}
                    {showVerifyButton &&
                      (connectionStatus?.toLowerCase() === "pending" ||
                        connectionStatus?.toLowerCase() === "configuring") &&
                      onVerify && (
                        <Button
                          size='sm'
                          onClick={() => onVerify(connector.id)}
                          disabled={isVerifying}
                          className='bg-orange-500 hover:bg-orange-600 text-white text-xs px-2
                          focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-1 focus-visible:outline-none'
                          aria-label={isVerifying ? "Verifying" : "Verify"}
                        >
                          {isVerifying ? (
                            <Loader2 className='h-3 w-3 animate-spin' aria-hidden />
                          ) : (
                            "Verify"
                          )}
                        </Button>
                      )}
                    {showDcaaQueriesButton && onViewDcaaQueries && (
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={onViewDcaaQueries}
                        className='text-brand-blue hover:border-brand-blue dark:hover:text-white dark:hover:bg-card/50
                        focus-visible:ring-2 focus-visible:ring-brand-teal focus-visible:ring-offset-1 focus-visible:outline-none'
                        title='View DCAA checked queries'
                        aria-label='View DCAA checked queries'
                      >
                        <Database className='h-4 w-4' aria-hidden />
                      </Button>
                    )}
                  </>
                ) : (
                  <span className='flex-1 text-sm text-muted-foreground'>
                    Only company admins can manage organization connectors.
                  </span>
                )}
                {/* <Button
                  variant='outline'
                  size='sm'
                  onClick={() => onDocs(connector.id)}
                  className='text-muted-foreground hover:text-brand-blue hover:border-brand-blue dark:hover:text-white dark:hover:bg-card/50
                  focus-visible:ring-2 focus-visible:ring-brand-teal focus-visible:ring-offset-1 focus-visible:outline-none'
                >
                  <FileText className='h-4 w-4' />
                </Button> */}
              </>
            )}
          </>
        ) : (
          <>
            {/* Not Connected: Configure + Docs buttons */}
            <Button
              variant='default'
              size='sm'
              onClick={() => onConfigure(connector.id)}
              className='flex-1 bg-brand-blue hover:bg-brand-blue/90 text-white
              focus-visible:ring-2 focus-visible:ring-brand-teal focus-visible:ring-offset-1 focus-visible:outline-none'
              aria-label='Configure'
            >
              <Settings className='h-4 w-4 mr-2' aria-hidden />
              Configure
            </Button>
            {/* <Button
              variant='outline'
              size='sm'
              onClick={() => onDocs(connector.id)}
              className='text-muted-foreground hover:text-brand-blue hover:border-brand-blue dark:hover:text-white dark:hover:bg-card/50
          focus-visible:ring-2 focus-visible:ring-brand-teal focus-visible:ring-offset-1 focus-visible:outline-none'
            >
              <FileText className='h-4 w-4' />
            </Button> */}
          </>
        )}
      </div>
    </div>
  );
}
