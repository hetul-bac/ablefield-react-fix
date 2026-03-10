import { ConnectorDetailPage } from "./ConnectorDetailPage";

export function ConnectorSalesforce() {
  return (
    <ConnectorDetailPage
      connectorId="salesforce"
      name="Salesforce"
      description="Integrate Salesforce CRM for data security compliance, user access monitoring, and customer data protection audits"
      monthlyPrice={149}
      category="CRM & Sales"
      features={[
        "User permission and profile analysis",
        "Sharing rule and access control verification",
        "Field-level security audit",
        "Login history and IP restriction monitoring",
        "Data export and API usage tracking",
        "Custom object and field compliance checking",
        "Record access audit trails",
        "Platform encryption verification",
      ]}
      requirements={[
        "Salesforce Professional Edition or higher",
        "System Administrator profile access",
        "API access enabled in organization",
        "Valid Ablefield subscription plan (Starter or higher)",
        "OAuth 2.0 authentication setup",
      ]}
      supportedIntegrations={[
        "Sales Cloud",
        "Service Cloud",
        "Marketing Cloud",
        "Shield Platform Encryption",
        "EventMonitoring API",
        "Metadata API",
      ]}
      documentation="https://docs.ablefield.com/connectors/salesforce"
    />
  );
}
