import { ConnectorDetailPage } from "./ConnectorDetailPage";

export function ConnectorSAP() {
  return (
    <ConnectorDetailPage
      connectorId="sap"
      name="SAP"
      description="Connect SAP ERP systems for financial compliance, segregation of duties (SoD) analysis, and audit trail monitoring"
      monthlyPrice={199}
      category="ERP & Financial"
      features={[
        "Segregation of Duties (SoD) conflict detection",
        "Critical transaction monitoring and alerting",
        "User authorization and role analysis",
        "Financial transaction audit trail review",
        "Change management compliance tracking",
        "Sensitive data access monitoring",
        "GRC (Governance, Risk, Compliance) integration",
        "Custom compliance rule configuration",
      ]}
      requirements={[
        "SAP NetWeaver 7.0 or higher",
        "RFC-enabled user account with audit permissions",
        "SAP Security Audit Log activated",
        "Valid Ablefield subscription plan (Expansion or higher)",
        "Network connectivity to SAP application server",
      ]}
      supportedIntegrations={[
        "SAP ECC",
        "SAP S/4HANA",
        "SAP GRC",
        "SAP Fiori",
        "SAP BW",
        "SAP Solution Manager",
      ]}
      documentation="https://docs.ablefield.com/connectors/sap"
    />
  );
}
