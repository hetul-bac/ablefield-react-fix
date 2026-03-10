import { ConnectorDetailPage } from "./ConnectorDetailPage";

export function ConnectorUiPath() {
  return (
    <ConnectorDetailPage
      connectorId="uipath"
      name="UiPath"
      description="Integrate UiPath RPA platform for bot compliance monitoring, automation governance, and process audit trails"
      monthlyPrice={249}
      category="RPA & Automation"
      features={[
        "Robot activity and execution audit trails",
        "Process automation compliance verification",
        "Queue transaction monitoring and analysis",
        "Credential and asset security auditing",
        "Bot licensing and deployment tracking",
        "Orchestrator user access control review",
        "Exception handling and error logging analysis",
        "SLA compliance for automated processes",
      ]}
      requirements={[
        "UiPath Orchestrator Cloud or On-Premise",
        "Organization Administrator or Tenant Administrator role",
        "API access enabled in Orchestrator",
        "Valid Ablefield subscription plan (Enterprise or higher)",
        "OAuth 2.0 or API key authentication",
      ]}
      supportedIntegrations={[
        "Orchestrator",
        "Studio",
        "Robots",
        "Action Center",
        "Insights",
        "Document Understanding",
        "AI Center",
      ]}
      documentation="https://docs.ablefield.com/connectors/uipath"
    />
  );
}
