import { ConnectorDetailPage } from "./ConnectorDetailPage";

export function ConnectorServiceNow() {
  return (
    <ConnectorDetailPage
      connectorId="servicenow"
      name="ServiceNow"
      description="Integrate ServiceNow ITSM for change management compliance, incident tracking, and IT service governance"
      monthlyPrice={199}
      category="ITSM & Operations"
      features={[
        "Change management process compliance monitoring",
        "Incident and problem management audit trails",
        "CMDB (Configuration Management Database) accuracy verification",
        "User access and role-based permissions analysis",
        "Service catalog compliance checking",
        "SLA (Service Level Agreement) tracking",
        "Workflow approval chain verification",
        "Integration with GRC and IRM modules",
      ]}
      requirements={[
        "ServiceNow instance (Paris or later)",
        "Admin role or equivalent permissions",
        "REST API access enabled",
        "Valid Ablefield subscription plan (Advanced or higher)",
        "OAuth 2.0 or Basic authentication configured",
      ]}
      supportedIntegrations={[
        "ITSM",
        "ITOM",
        "GRC",
        "IRM",
        "SecOps",
        "CMDB",
        "Workflow Engine",
      ]}
      documentation="https://docs.ablefield.com/connectors/servicenow"
    />
  );
}
