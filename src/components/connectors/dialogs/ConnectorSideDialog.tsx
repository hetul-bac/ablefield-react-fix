import { ReactNode } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from "../../ui/sheet";
import { Button } from "../../ui/button";
import { DeleteConfirmationModal } from "../../ui/DeleteConfirmationModal";
import { Settings, CheckCircle2, Loader2, Trash2 } from "lucide-react";
import { Badge } from "../../ui/badge";
import { ConnectorLogo } from "../ui/ConnectorLogo";

// Helper function to get connector company name
function getConnectorCompany(connectorId: string): string {
  const companyMap: Record<string, string> = {
    "jira-cloud": "Atlassian",
    "jira-automation": "Atlassian",
    "microsoft-teams": "Microsoft",
    "aws-hipaa": "Amazon Web Services",
    "azure-hipaa": "Microsoft Azure",
    "epic-ehr": "Epic Systems",
    "cerner-ehr": "Oracle Health",
    uipath: "UiPath",
    "automation-anywhere": "Automation Anywhere",
    "power-automate": "Microsoft",
    "adobe-pdf": "Adobe",
    docusign: "DocuSign",
    workday: "Workday",
    "oracle-netsuite": "Oracle",
    "slack-hipaa": "Salesforce",
    "zoom-hipaa": "Zoom",
    "google-workspace": "Google",
    servicenow: "ServiceNow",
    salesforce: "Salesforce",
    dropbox: "Dropbox",
    box: "Box",
    github: "GitHub",
    gitlab: "GitLab",
    bitbucket: "Atlassian",
    confluence: "Atlassian",
    trello: "Atlassian",
    monday: "monday.com",
    asana: "Asana",
    notion: "Notion",
    airtable: "Airtable",
    hubspot: "HubSpot",
    zendesk: "Zendesk",
    freshdesk: "Freshworks",
    intercom: "Intercom",
    twilio: "Twilio",
    sendgrid: "Twilio",
    mailchimp: "Intuit",
    stripe: "Stripe",
    quickbooks: "Intuit",
    xero: "Xero",
    sage: "Sage",
  };
  return companyMap[connectorId] || "Integration";
}

// Helper function to get formatted category label
function getCategoryLabel(category: string): string {
  const categoryLabels: Record<string, string> = {
    "project-management": "Issue & Project Management",
    automation: "Automation",
    cloud: "Cloud Infrastructure",
    accessibility: "Accessibility",
    analytics: "Analytics",
    ai: "Artificial Intelligence",
    documents: "Document Management",
    communication: "Communication",
    identity: "Identity & Access",
    erp: "Enterprise Resource Planning",
    healthcare: "Healthcare (HIPAA)",
    "sox-itgc": "Financial (SOX/ITGC)",
    dcaa: "Workforce (DCAA)",
    financial: "Financial",
  };
  return categoryLabels[category] || category;
}

interface Connector {
  id: string;
  name: string;
  description: string;
  logo: string;
  logoType: "image" | "text" | "icon";
  category: string;
  connected?: boolean;
}

interface ConnectorSideDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  connector: Connector | null;
  title: string;
  description: string;
  children: ReactNode;
  isConfiguring: boolean;
  onSave: () => void;
  onSkip: () => void;
  saveButtonLabel?: string;
  saveButtonDisabled?: boolean;
  // Delete functionality
  showDelete?: boolean;
  isDeleting?: boolean;
  showDeleteConfirm?: boolean;
  onDeleteClick?: () => void;
  onDeleteConfirm?: () => void;
  onDeleteCancel?: () => void;
}

export function ConnectorSideDialog({
  open,
  onOpenChange,
  connector,
  title,
  description,
  children,
  isConfiguring,
  onSave,
  onSkip,
  saveButtonLabel = "Save Configuration",
  saveButtonDisabled = false,
  showDelete = false,
  isDeleting = false,
  showDeleteConfirm = false,
  onDeleteClick,
  onDeleteConfirm,
  onDeleteCancel,
}: ConnectorSideDialogProps) {
  if (!connector) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side='right'
        className='w-full sm:max-w-3xl p-0 flex flex-col gap-0'
      >
        {/* Header */}
        <div className='p-6 border-b'>
          <SheetHeader className='p-0'>
            <SheetTitle className='text-2xl text-brand-blue dark:text-white flex items-center gap-2 flex-wrap'>
              <Settings className='h-6 w-6 text-brand-teal' />
              {title}
              {connector.connected && (
                <Badge className='bg-green-600 hover:bg-green-600 text-white border-0 text-xs font-medium shrink-0'>
                  <CheckCircle2 className='h-3 w-3 mr-1' />
                  Connected
                </Badge>
              )}
            </SheetTitle>
            <SheetDescription className='mt-2'>{description}</SheetDescription>
          </SheetHeader>
        </div>

        {/* Scrollable Content Area */}
        <div className='flex-1 overflow-y-auto'>
          {/* Connector Info Card */}
          <div className='px-6 pt-4 pb-4'>
            <div className='text-card-foreground flex flex-col gap-3 rounded-xl border input-card-shadow p-4 bg-gradient-to-br from-brand-blue/5 to-brand-teal/5 border-brand-blue/20'>
              <div className='flex items-center gap-3'>
                <ConnectorLogo
                  logo={connector.logo}
                  logoType={connector.logoType}
                  name={connector.name}
                />
                <div className='flex-1'>
                  <h3 className='text-brand-blue dark:text-white mb-1'>
                    {connector.name}
                  </h3>
                  <p className='text-xs text-muted-foreground'>
                    {getConnectorCompany(connector.id)} •{" "}
                    {getCategoryLabel(connector.category)}
                  </p>
                </div>
              </div>
              <div className='border-t pt-3'>
                <p className='text-sm text-muted-foreground'>
                  {connector.description}
                </p>
              </div>
            </div>
          </div>

          {/* Configuration Content */}
          {children}
        </div>

        {/* Footer */}
        <div className='p-6 border-t mt-auto'>
          <SheetFooter className='p-0'>
            {showDeleteConfirm ? (
              <DeleteConfirmationModal
                open={showDeleteConfirm}
                onCancel={onDeleteCancel || (() => {})}
                onConfirm={onDeleteConfirm || (() => {})}
                message='Are you sure you want to delete this connector? This action cannot be undone.'
                deleteButtonLabel='Confirm Delete'
                isDeleting={isDeleting}
                variant='inline'
                asModal={false}
              />
            ) : (
              <div className='flex flex-col sm:flex-row gap-3 w-full justify-between'>
                <div className='flex flex-col sm:flex-row gap-3'>
                  <Button
                    onClick={onSave}
                    disabled={
                      isConfiguring || isDeleting || saveButtonDisabled
                    }
                    className='w-full sm:w-auto bg-brand-blue hover:bg-brand-blue/90 text-white disabled:opacity-50 disabled:cursor-not-allowed'
                  >
                    {isConfiguring ? (
                      <>
                        <Loader2 className='h-4 w-4 mr-2 animate-spin' />
                        Configuring...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className='h-4 w-4 mr-2' />
                        {saveButtonLabel}
                      </>
                    )}
                  </Button>
                  {showDelete && (
                    <Button
                      variant='outline'
                      onClick={onDeleteClick}
                      disabled={isConfiguring || isDeleting}
                      className='w-full sm:w-auto text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 border-red-200 dark:border-red-800'
                    >
                      <Trash2 className='h-4 w-4 mr-2' />
                      Delete
                    </Button>
                  )}
                  <Button
                    variant='outline'
                    onClick={onSkip}
                    disabled={isConfiguring || isDeleting}
                    className='w-full sm:w-auto'
                  >
                    Skip for Now
                  </Button>
                </div>
              </div>
            )}
          </SheetFooter>
        </div>
      </SheetContent>
    </Sheet>
  );
}
