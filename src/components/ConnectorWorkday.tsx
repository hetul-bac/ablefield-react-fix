import { ConnectorDetailPage } from "./ConnectorDetailPage";

export function ConnectorWorkday() {
  return (
    <ConnectorDetailPage
      connectorId="workday"
      name="Workday"
      description="Connect Workday HCM for workforce compliance, payroll auditing, and employee data security monitoring"
      monthlyPrice={199}
      category="HR & Workforce"
      features={[
        "Employee onboarding and offboarding compliance tracking",
        "Payroll transaction audit and verification",
        "Time and attendance policy compliance checking",
        "Security group and domain access analysis",
        "Sensitive HR data access monitoring",
        "Business process workflow compliance",
        "Integration system user activity tracking",
        "Compensation and benefits audit trails",
      ]}
      requirements={[
        "Workday tenant with full production access",
        "Integration System User (ISU) credentials",
        "Workday Web Services API access",
        "Valid Ablefield subscription plan (Advanced or higher)",
        "Security domain permissions for report access",
      ]}
      supportedIntegrations={[
        "HCM",
        "Payroll",
        "Time Tracking",
        "Benefits",
        "Recruiting",
        "Learning",
        "Security Framework",
      ]}
      documentation="https://docs.ablefield.com/connectors/workday"
    />
  );
}
