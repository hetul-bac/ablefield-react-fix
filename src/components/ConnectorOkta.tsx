import { ConnectorDetailPage } from "./ConnectorDetailPage";

export function ConnectorOkta() {
  return (
    <ConnectorDetailPage
      connectorId="okta"
      name="Okta"
      description="Integrate with Okta for identity and access management compliance, user provisioning audits, and authentication monitoring"
      monthlyPrice={149}
      category="Identity & Access"
      features={[
        "User provisioning and deprovisioning audit trails",
        "Multi-factor authentication (MFA) compliance monitoring",
        "Single Sign-On (SSO) configuration verification",
        "Role-based access control (RBAC) analysis",
        "Password policy compliance checking",
        "Session management and timeout monitoring",
        "Integration event logging and alerting",
        "API access token management",
      ]}
      requirements={[
        "Active Okta organization with admin privileges",
        "API token with read-only permissions",
        "Okta system log access enabled",
        "Valid Ablefield subscription plan (Starter or higher)",
        "Network access to Okta API endpoints",
      ]}
      supportedIntegrations={[
        "Universal Directory",
        "SSO Applications",
        "API Services",
        "System Log",
        "Workflows",
        "Event Hooks",
      ]}
      documentation="https://docs.ablefield.com/connectors/okta"
    />
  );
}
