import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
import type { ConnectorConfig } from "../types";

interface ConfigFormProps {
  config: ConnectorConfig;
  onConfigChange: (key: string, value: string) => void;
}

export function UiPathConfigForm({ config, onConfigChange }: ConfigFormProps) {
  return (
    <div className='space-y-6'>
      <div className='space-y-2'>
        <Label htmlFor='orchestrator-url'>Orchestrator URL</Label>
        <Input
          id='orchestrator-url'
          type='text'
          placeholder='https://cloud.uipath.com/<org>/<tenant>'
          value={config.orchestratorUrl || ""}
          onChange={(e) => onConfigChange("orchestratorUrl", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='access-token'>Personal Access Token / OAuth</Label>
        <Input
          id='access-token'
          type='password'
          placeholder='********'
          value={config.accessToken || ""}
          onChange={(e) => onConfigChange("accessToken", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='default-folder'>Default Folder (optional)</Label>
        <Input
          id='default-folder'
          type='text'
          placeholder='Shared'
          value={config.defaultFolder || ""}
          onChange={(e) => onConfigChange("defaultFolder", e.target.value)}
        />
      </div>
    </div>
  );
}

export function AWSConfigForm({ config, onConfigChange }: ConfigFormProps) {
  return (
    <div className='space-y-6'>
      <div className='space-y-2'>
        <Label htmlFor='aws-region'>Default Region</Label>
        <Input
          id='aws-region'
          type='text'
          placeholder='us-east-1'
          value={config.region || ""}
          onChange={(e) => onConfigChange("region", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='s3-bucket'>S3 Bucket</Label>
        <Input
          id='s3-bucket'
          type='text'
          placeholder='my-bucket'
          value={config.s3Bucket || ""}
          onChange={(e) => onConfigChange("s3Bucket", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='s3-prefix'>S3 Prefix</Label>
        <Input
          id='s3-prefix'
          type='text'
          placeholder='ablefield/reports'
          value={config.s3Prefix || ""}
          onChange={(e) => onConfigChange("s3Prefix", e.target.value)}
        />
      </div>
    </div>
  );
}

export function AzureConfigForm({ config, onConfigChange }: ConfigFormProps) {
  return (
    <div className='space-y-6'>
      {/* Setup Instructions */}
      <div className='rounded-lg border border-blue-200 bg-blue-50/50 dark:bg-blue-950/20 dark:border-blue-800 p-4'>
        <h4 className='font-semibold text-brand-blue dark:text-white mb-3'>
          Setup Instructions
        </h4>
        <ol className='space-y-2 text-sm text-muted-foreground'>
          <li className='flex gap-2'>
            <span className='font-semibold text-brand-blue dark:text-white min-w-[20px]'>1.</span>
            <span>
              Login to{" "}
              <a
                href='https://portal.azure.com'
                target='_blank'
                rel='noopener noreferrer'
                className='text-brand-teal hover:underline'
              >
                https://portal.azure.com
              </a>{" "}
              with a Global Admin account.
            </span>
          </li>
          <li className='flex gap-2'>
            <span className='font-semibold text-brand-blue dark:text-white min-w-[20px]'>2.</span>
            <span>
              Go to <strong>Microsoft Entra ID → App registrations → New registration</strong> and create a new app.
            </span>
          </li>
          <li className='flex gap-2'>
            <span className='font-semibold text-brand-blue dark:text-white min-w-[20px]'>3.</span>
            <span>
              Copy the <strong>Application (client) ID</strong> and <strong>Directory (tenant) ID</strong> from the Overview page.
            </span>
          </li>
          <li className='flex gap-2'>
            <span className='font-semibold text-brand-blue dark:text-white min-w-[20px]'>4.</span>
            <span>
              Go to <strong>Certificates & secrets → New client secret</strong>, create one, and copy the secret value.
            </span>
          </li>
          <li className='flex gap-2'>
            <span className='font-semibold text-brand-blue dark:text-white min-w-[20px]'>5.</span>
            <span>
              Go to <strong>API permissions → Add permission → Microsoft Graph → Application permissions</strong>, add required permissions.
            </span>
          </li>
          <li className='flex gap-2'>
            <span className='font-semibold text-brand-blue dark:text-white min-w-[20px]'>6.</span>
            <span>
              Click <strong>Grant admin consent for the tenant</strong>.
            </span>
          </li>
          <li className='flex gap-2'>
            <span className='font-semibold text-brand-blue dark:text-white min-w-[20px]'>7.</span>
            <span>
              Enter an existing Microsoft 365 email (e.g., noreply@yourcompany.com) for notifications.
            </span>
          </li>
          <li className='flex gap-2'>
            <span className='font-semibold text-brand-blue dark:text-white min-w-[20px]'>8.</span>
            <span>
              Paste the <strong>Client ID</strong>, <strong>Tenant ID</strong>, and <strong>Client Secret</strong> into the connector setup form below.
            </span>
          </li>
        </ol>
      </div>

      {/* Configuration Form */}
      <div className='space-y-2'>
        <Label htmlFor='tenant-id'>
          Directory (Tenant) ID <span className='text-red-500'>*</span>
        </Label>
        <Input
          id='tenant-id'
          type='text'
          placeholder='xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx'
          value={config.tenantId || ""}
          onChange={(e) => onConfigChange("tenantId", e.target.value)}
        />
        <p className='text-xs text-muted-foreground'>
          Azure AD Directory (tenant) ID from the Overview page
        </p>
      </div>
      <div className='space-y-2'>
        <Label htmlFor='client-id'>
          Application (Client) ID <span className='text-red-500'>*</span>
        </Label>
        <Input
          id='client-id'
          type='text'
          placeholder='xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx'
          value={config.clientId || ""}
          onChange={(e) => onConfigChange("clientId", e.target.value)}
        />
        <p className='text-xs text-muted-foreground'>
          Azure AD Application (client) ID from the Overview page
        </p>
      </div>
      <div className='space-y-2'>
        <Label htmlFor='client-secret'>
          Client Secret <span className='text-red-500'>*</span>
        </Label>
        <Input
          id='client-secret'
          type='password'
          placeholder='Enter your client secret'
          value={config.clientSecret || ""}
          onChange={(e) => onConfigChange("clientSecret", e.target.value)}
        />
        <p className='text-xs text-muted-foreground'>
          Client secret value from Certificates & secrets
        </p>
      </div>
      <div className='space-y-2'>
        <Label htmlFor='sender-email'>
          Sender Email <span className='text-red-500'>*</span>
        </Label>
        <Input
          id='sender-email'
          type='email'
          placeholder='noreply@yourcompany.com'
          value={config.senderEmail || ""}
          onChange={(e) => onConfigChange("senderEmail", e.target.value)}
        />
        <p className='text-xs text-muted-foreground'>
          Existing Microsoft 365 email address for notifications
        </p>
      </div>
    </div>
  );
}

export function JawsInspectConfigForm({
  config,
  onConfigChange,
}: ConfigFormProps) {
  return (
    <div className='space-y-6'>
      <div className='space-y-2'>
        <Label htmlFor='import-mode'>Default Import Mode</Label>
        <Input
          id='import-mode'
          type='text'
          placeholder='CSV / Excel / JSON'
          value={config.importMode || ""}
          onChange={(e) => onConfigChange("importMode", e.target.value)}
        />
      </div>
    </div>
  );
}

export function PowerBIConfigForm({ config, onConfigChange }: ConfigFormProps) {
  return (
    <div className='space-y-6'>
      <div className='space-y-2'>
        <Label htmlFor='workspace'>Workspace (optional)</Label>
        <Input
          id='workspace'
          type='text'
          placeholder='Ablefield Reports'
          value={config.workspace || ""}
          onChange={(e) => onConfigChange("workspace", e.target.value)}
        />
      </div>
    </div>
  );
}

export function JiraCloudConfigForm({
  config,
  onConfigChange,
}: ConfigFormProps) {
  return (
    <div className='space-y-6'>
      <div className='space-y-2'>
        <Label htmlFor='site-url'>Site URL</Label>
        <Input
          id='site-url'
          type='text'
          placeholder='https://your-domain.atlassian.net'
          value={config.siteUrl || ""}
          onChange={(e) => onConfigChange("siteUrl", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='user-email'>User Email</Label>
        <Input
          id='user-email'
          type='email'
          placeholder='name@org.com'
          value={config.userEmail || ""}
          onChange={(e) => onConfigChange("userEmail", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='api-token'>API Token</Label>
        <Input
          id='api-token'
          type='password'
          placeholder='********'
          value={config.apiToken || ""}
          onChange={(e) => onConfigChange("apiToken", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='project-key'>Project Key</Label>
        <Input
          id='project-key'
          type='text'
          placeholder='ACC'
          value={config.projectKey || ""}
          onChange={(e) => onConfigChange("projectKey", e.target.value)}
        />
      </div>
    </div>
  );
}

export function OpenAIConfigForm({ config, onConfigChange }: ConfigFormProps) {
  return (
    <div className='space-y-6'>
      <div className='space-y-2'>
        <Label htmlFor='api-key'>API Key</Label>
        <Input
          id='api-key'
          type='password'
          placeholder='sk-...'
          value={config.apiKey || ""}
          onChange={(e) => onConfigChange("apiKey", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='default-model'>Default Model</Label>
        <Input
          id='default-model'
          type='text'
          placeholder='gpt-4o'
          value={config.defaultModel || ""}
          onChange={(e) => onConfigChange("defaultModel", e.target.value)}
        />
      </div>
    </div>
  );
}

export function AdobePDFConfigForm({
  config,
  onConfigChange,
}: ConfigFormProps) {
  return (
    <div className='space-y-6'>
      <div className='space-y-2'>
        <Label htmlFor='client-id-adobe'>Client ID</Label>
        <Input
          id='client-id-adobe'
          type='password'
          placeholder='********'
          value={config.clientId || ""}
          onChange={(e) => onConfigChange("clientId", e.target.value)}
        />
      </div>
    </div>
  );
}

export function TeamsConfigForm({ config, onConfigChange }: ConfigFormProps) {
  return (
    <div className='space-y-6'>
      <div className='space-y-2'>
        <Label htmlFor='webhook-url'>Incoming Webhook (optional)</Label>
        <Input
          id='webhook-url'
          type='text'
          placeholder='https://.../webhook'
          value={config.webhookUrl || ""}
          onChange={(e) => onConfigChange("webhookUrl", e.target.value)}
        />
      </div>
    </div>
  );
}

export function AWSComplianceConfigForm({
  config,
  onConfigChange,
}: ConfigFormProps) {
  return (
    <div className='space-y-6'>
      <div className='space-y-2'>
        <Label htmlFor='aws-access-key'>AWS Access Key ID</Label>
        <Input
          id='aws-access-key'
          type='password'
          placeholder='AKIAIOSFODNN7EXAMPLE'
          value={config.accessKeyId || ""}
          onChange={(e) => onConfigChange("accessKeyId", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='aws-secret-key'>AWS Secret Access Key</Label>
        <Input
          id='aws-secret-key'
          type='password'
          placeholder='********'
          value={config.secretAccessKey || ""}
          onChange={(e) => onConfigChange("secretAccessKey", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='aws-region'>Default Region</Label>
        <Input
          id='aws-region'
          type='text'
          placeholder='us-east-1'
          value={config.region || ""}
          onChange={(e) => onConfigChange("region", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='cloudtrail-bucket'>CloudTrail S3 Bucket</Label>
        <Input
          id='cloudtrail-bucket'
          type='text'
          placeholder='my-cloudtrail-bucket'
          value={config.cloudtrailBucket || ""}
          onChange={(e) => onConfigChange("cloudtrailBucket", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='kms-key-id'>KMS Key ID (for encryption)</Label>
        <Input
          id='kms-key-id'
          type='text'
          placeholder='arn:aws:kms:...'
          value={config.kmsKeyId || ""}
          onChange={(e) => onConfigChange("kmsKeyId", e.target.value)}
        />
      </div>
    </div>
  );
}

export function OktaConfigForm({ config, onConfigChange }: ConfigFormProps) {
  return (
    <div className='space-y-6'>
      <div className='space-y-2'>
        <Label htmlFor='okta-domain'>Okta Domain</Label>
        <Input
          id='okta-domain'
          type='text'
          placeholder='your-domain.okta.com'
          value={config.oktaDomain || ""}
          onChange={(e) => onConfigChange("oktaDomain", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='okta-api-token'>API Token</Label>
        <Input
          id='okta-api-token'
          type='password'
          placeholder='********'
          value={config.apiToken || ""}
          onChange={(e) => onConfigChange("apiToken", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='log-retention'>Log Retention (days)</Label>
        <Input
          id='log-retention'
          type='number'
          placeholder='90'
          value={config.logRetention || ""}
          onChange={(e) => onConfigChange("logRetention", e.target.value)}
        />
      </div>
    </div>
  );
}

export function SAPConfigForm({ config, onConfigChange }: ConfigFormProps) {
  return (
    <div className='space-y-6'>
      <div className='space-y-2'>
        <Label htmlFor='sap-host'>SAP Host</Label>
        <Input
          id='sap-host'
          type='text'
          placeholder='sap.company.com'
          value={config.sapHost || ""}
          onChange={(e) => onConfigChange("sapHost", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='sap-client'>Client Number</Label>
        <Input
          id='sap-client'
          type='text'
          placeholder='100'
          value={config.clientNumber || ""}
          onChange={(e) => onConfigChange("clientNumber", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='sap-username'>Username</Label>
        <Input
          id='sap-username'
          type='text'
          placeholder='USERNAME'
          value={config.username || ""}
          onChange={(e) => onConfigChange("username", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='sap-password'>Password</Label>
        <Input
          id='sap-password'
          type='password'
          placeholder='********'
          value={config.password || ""}
          onChange={(e) => onConfigChange("password", e.target.value)}
        />
      </div>
    </div>
  );
}

export function SalesforceHealthConfigForm({
  config,
  onConfigChange,
}: ConfigFormProps) {
  return (
    <div className='space-y-6'>
      <div className='space-y-2'>
        <Label htmlFor='sf-instance-url'>Instance URL</Label>
        <Input
          id='sf-instance-url'
          type='text'
          placeholder='https://your-org.my.salesforce.com'
          value={config.instanceUrl || ""}
          onChange={(e) => onConfigChange("instanceUrl", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='sf-client-id'>Client ID</Label>
        <Input
          id='sf-client-id'
          type='text'
          placeholder='Client ID from Connected App'
          value={config.clientId || ""}
          onChange={(e) => onConfigChange("clientId", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='sf-client-secret'>Client Secret</Label>
        <Input
          id='sf-client-secret'
          type='password'
          placeholder='********'
          value={config.clientSecret || ""}
          onChange={(e) => onConfigChange("clientSecret", e.target.value)}
        />
      </div>
    </div>
  );
}

export function ServiceNowConfigForm({
  config,
  onConfigChange,
}: ConfigFormProps) {
  return (
    <div className='space-y-6'>
      <div className='space-y-2'>
        <Label htmlFor='sn-instance'>Instance URL</Label>
        <Input
          id='sn-instance'
          type='text'
          placeholder='https://your-instance.service-now.com'
          value={config.instanceUrl || ""}
          onChange={(e) => onConfigChange("instanceUrl", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='sn-client-id'>Client ID</Label>
        <Input
          id='sn-client-id'
          type='text'
          placeholder='Client ID from OAuth / API credentials'
          value={config.clientId || ""}
          onChange={(e) => onConfigChange("clientId", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='sn-client-secret'>Client Secret</Label>
        <Input
          id='sn-client-secret'
          type='password'
          placeholder='********'
          value={config.clientSecret || ""}
          onChange={(e) => onConfigChange("clientSecret", e.target.value)}
        />
      </div>
    </div>
  );
}

export function WorkdayConfigForm({ config, onConfigChange }: ConfigFormProps) {
  return (
    <div className='space-y-6'>
      <div className='space-y-2'>
        <Label htmlFor='wd-tenant'>Tenant Name</Label>
        <Input
          id='wd-tenant'
          type='text'
          placeholder='your-tenant'
          value={config.tenantName || ""}
          onChange={(e) => onConfigChange("tenantName", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='wd-username'>Integration System User</Label>
        <Input
          id='wd-username'
          type='text'
          placeholder='ISU_username'
          value={config.isuUsername || ""}
          onChange={(e) => onConfigChange("isuUsername", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='wd-password'>Password</Label>
        <Input
          id='wd-password'
          type='password'
          placeholder='********'
          value={config.password || ""}
          onChange={(e) => onConfigChange("password", e.target.value)}
        />
      </div>
    </div>
  );
}

export function UiPathComplianceConfigForm({
  config,
  onConfigChange,
}: ConfigFormProps) {
  return (
    <div className='space-y-6'>
      <div className='space-y-2'>
        <Label htmlFor='up-orchestrator-url'>Orchestrator URL</Label>
        <Input
          id='up-orchestrator-url'
          type='text'
          placeholder='https://cloud.uipath.com/<org>/<tenant>'
          value={config.orchestratorUrl || ""}
          onChange={(e) => onConfigChange("orchestratorUrl", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='up-access-token'>Personal Access Token</Label>
        <Input
          id='up-access-token'
          type='password'
          placeholder='********'
          value={config.accessToken || ""}
          onChange={(e) => onConfigChange("accessToken", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='up-audit-folder'>Audit Log Folder</Label>
        <Input
          id='up-audit-folder'
          type='text'
          placeholder='ComplianceAudit'
          value={config.auditFolder || ""}
          onChange={(e) => onConfigChange("auditFolder", e.target.value)}
        />
      </div>
    </div>
  );
}

export function AIRemediationConfigForm({
  config,
  onConfigChange,
}: ConfigFormProps) {
  return (
    <div className='space-y-6'>
      <div className='space-y-2'>
        <Label htmlFor='learning-mode'>Learning Mode</Label>
        <Select
          value={config.learningMode || "supervised"}
          onValueChange={(value) => onConfigChange("learningMode", value)}
        >
          <SelectTrigger id='learning-mode'>
            <SelectValue placeholder='Select mode' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='supervised'>Supervised Learning</SelectItem>
            <SelectItem value='semi-supervised'>Semi-Supervised</SelectItem>
            <SelectItem value='autonomous'>Autonomous</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className='space-y-2'>
        <Label htmlFor='confidence-threshold'>Confidence Threshold (%)</Label>
        <Input
          id='confidence-threshold'
          type='number'
          placeholder='85'
          value={config.confidenceThreshold || ""}
          onChange={(e) =>
            onConfigChange("confidenceThreshold", e.target.value)
          }
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='feedback-integration'>Feedback Integration</Label>
        <Input
          id='feedback-integration'
          type='text'
          placeholder='slack, email'
          value={config.feedbackIntegration || ""}
          onChange={(e) =>
            onConfigChange("feedbackIntegration", e.target.value)
          }
        />
      </div>
    </div>
  );
}

export function JiraAutomationConfigForm({
  config,
  onConfigChange,
}: ConfigFormProps) {
  return (
    <div className='space-y-6'>
      <div className='space-y-2'>
        <Label htmlFor='jira-auto-site'>Jira Site URL</Label>
        <Input
          id='jira-auto-site'
          type='text'
          placeholder='https://your-domain.atlassian.net'
          value={config.siteUrl || ""}
          onChange={(e) => onConfigChange("siteUrl", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='jira-auto-project'>Default Project Key</Label>
        <Input
          id='jira-auto-project'
          type='text'
          placeholder='ACC'
          value={config.projectKey || ""}
          onChange={(e) => onConfigChange("projectKey", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='jira-auto-issue-type'>Default Issue Type</Label>
        <Select
          value={config.issueType || "Bug"}
          onValueChange={(value) => onConfigChange("issueType", value)}
        >
          <SelectTrigger id='jira-auto-issue-type'>
            <SelectValue placeholder='Select type' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='Bug'>Bug</SelectItem>
            <SelectItem value='Task'>Task</SelectItem>
            <SelectItem value='Story'>Story</SelectItem>
            <SelectItem value='Epic'>Epic</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className='space-y-2'>
        <Label htmlFor='jira-auto-assignee'>Auto-Assignee Rule</Label>
        <Input
          id='jira-auto-assignee'
          type='text'
          placeholder='component-owner, round-robin'
          value={config.assigneeRule || ""}
          onChange={(e) => onConfigChange("assigneeRule", e.target.value)}
        />
      </div>
    </div>
  );
}

export function AgenticAIConfigForm({
  config,
  onConfigChange,
}: ConfigFormProps) {
  return (
    <div className='space-y-6'>
      <div className='space-y-2'>
        <Label htmlFor='agent-model'>Agent Model</Label>
        <Select
          value={config.agentModel || "gpt-4o"}
          onValueChange={(value) => onConfigChange("agentModel", value)}
        >
          <SelectTrigger id='agent-model'>
            <SelectValue placeholder='Select model' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='gpt-4o'>GPT-4 Omni</SelectItem>
            <SelectItem value='claude-3'>Claude 3</SelectItem>
            <SelectItem value='gemini-pro'>Gemini Pro</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className='space-y-2'>
        <Label htmlFor='automation-scope'>Automation Scope</Label>
        <Select
          value={config.automationScope || "full"}
          onValueChange={(value) => onConfigChange("automationScope", value)}
        >
          <SelectTrigger id='automation-scope'>
            <SelectValue placeholder='Select scope' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='full'>Full Automation</SelectItem>
            <SelectItem value='assisted'>Human-Assisted</SelectItem>
            <SelectItem value='review'>Review Only</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className='space-y-2'>
        <Label htmlFor='workflow-triggers'>Workflow Triggers</Label>
        <Input
          id='workflow-triggers'
          type='text'
          placeholder='scan-complete, critical-issue'
          value={config.workflowTriggers || ""}
          onChange={(e) => onConfigChange("workflowTriggers", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='max-actions'>Max Autonomous Actions per Day</Label>
        <Input
          id='max-actions'
          type='number'
          placeholder='100'
          value={config.maxActions || ""}
          onChange={(e) => onConfigChange("maxActions", e.target.value)}
        />
      </div>
    </div>
  );
}

export function PeopleSoftConfigForm({
  config,
  onConfigChange,
}: ConfigFormProps) {
  return (
    <div className='space-y-6'>
      <div className='space-y-2'>
        <Label htmlFor='base-url'>
          Base URL <span className='text-red-500'>*</span>
        </Label>
        <Input
          id='base-url'
          type='text'
          placeholder='https://psft-instance-infodev.sub12292235580.ablefieldvcn.oraclevcn.com:9000'
          value={
            config.baseUrl ||
            "https://psft-instance-infodev.sub12292235580.ablefieldvcn.oraclevcn.com:9000"
          }
          onChange={(e) => onConfigChange("baseUrl", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='username'>
          Username <span className='text-red-500'>*</span>
        </Label>
        <Input
          id='username'
          type='text'
          placeholder='VP1'
          value={config.username || "VP1"}
          onChange={(e) => onConfigChange("username", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='password'>
          Password <span className='text-red-500'>*</span>
        </Label>
        <Input
          id='password'
          type='password'
          placeholder='able123'
          value={config.password || "able123"}
          onChange={(e) => onConfigChange("password", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='node-name'>
          Node Name <span className='text-red-500'>*</span>
        </Label>
        <Input
          id='node-name'
          type='text'
          placeholder='FSCM_QBFRHQCSIS'
          value={config.nodeName || "FSCM_QBFRHQCSIS"}
          onChange={(e) => onConfigChange("nodeName", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='environment'>Environment</Label>
        <Select
          value={config.environment || "production"}
          onValueChange={(value) => onConfigChange("environment", value)}
        >
          <SelectTrigger id='environment'>
            <SelectValue placeholder='Select environment' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='production'>Production</SelectItem>
            <SelectItem value='staging'>Staging</SelectItem>
            <SelectItem value='development'>Development</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className='space-y-2'>
        <Label htmlFor='version'>Version</Label>
        <Input
          id='version'
          type='text'
          placeholder='9.2'
          value={config.version || "9.2"}
          onChange={(e) => onConfigChange("version", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='modules'>Modules (comma-separated)</Label>
        <Input
          id='modules'
          type='text'
          placeholder='GL, AP, AR, PAYROLL'
          value={config.modules || "GL, AP, AR, PAYROLL"}
          onChange={(e) => onConfigChange("modules", e.target.value)}
        />
        <p className='text-xs text-muted-foreground'>
          Enter PeopleSoft modules to integrate (e.g., GL, AP, AR, PAYROLL)
        </p>
      </div>
    </div>
  );
}

export function DefaultConnectorConfig({
  config,
  onConfigChange,
}: ConfigFormProps) {
  return (
    <div className='space-y-6'>
      <div className='space-y-2'>
        <Label htmlFor='api-endpoint'>API Endpoint</Label>
        <Input
          id='api-endpoint'
          type='text'
          placeholder='https://api.example.com'
          value={config.apiEndpoint || ""}
          onChange={(e) => onConfigChange("apiEndpoint", e.target.value)}
        />
      </div>
      <div className='space-y-2'>
        <Label htmlFor='api-key'>API Key</Label>
        <Input
          id='api-key'
          type='password'
          placeholder='********'
          value={config.apiKey || ""}
          onChange={(e) => onConfigChange("apiKey", e.target.value)}
        />
      </div>
    </div>
  );
}

// Helper to get the right config form for a connector
export function getConnectorConfigForm(
  connectorId: string,
  config: ConnectorConfig,
  onConfigChange: (key: string, value: string) => void
) {
  const formProps = { config, onConfigChange };

  switch (connectorId) {
    case "uipath":
      return <UiPathConfigForm {...formProps} />;
    case "aws-compliance":
    case "aws-hipaa":
      return <AWSComplianceConfigForm {...formProps} />;
    case "azure":
      return <AzureConfigForm {...formProps} />;
    case "jaws-inspect":
      return <JawsInspectConfigForm {...formProps} />;
    case "power-bi":
      return <PowerBIConfigForm {...formProps} />;
    case "jira-cloud":
      return <JiraCloudConfigForm {...formProps} />;
    case "openai":
      return <OpenAIConfigForm {...formProps} />;
    case "adobe-pdf":
      return <AdobePDFConfigForm {...formProps} />;
    case "teams":
      return <TeamsConfigForm {...formProps} />;
    case "okta":
      return <OktaConfigForm {...formProps} />;
    case "sap-s4hana":
      return <SAPConfigForm {...formProps} />;
    case "salesforce-health":
      return <SalesforceHealthConfigForm {...formProps} />;
    case "peoplesoft-oracle":
      return <PeopleSoftConfigForm {...formProps} />;
    case "servicenow":
      return <ServiceNowConfigForm {...formProps} />;
    case "workday-hcm":
      return <WorkdayConfigForm {...formProps} />;
    case "ai-remediation":
      return <AIRemediationConfigForm {...formProps} />;
    case "jira-automation":
      return <JiraAutomationConfigForm {...formProps} />;
    case "agentic-ai":
      return <AgenticAIConfigForm {...formProps} />;
    default:
      return <DefaultConnectorConfig {...formProps} />;
  }
}
