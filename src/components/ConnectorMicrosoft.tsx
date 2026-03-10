import { ConnectorDetailPage } from "./ConnectorDetailPage";

export function ConnectorMicrosoft() {
  return (
    <ConnectorDetailPage
      connectorId="microsoft"
      name="Microsoft 365"
      description="Connect Microsoft 365 and Azure AD for enterprise compliance, user access governance, and security posture management"
      monthlyPrice={149}
      category="Cloud Productivity"
      features={[
        "Azure AD user and group compliance monitoring",
        "Conditional Access policy verification",
        "Microsoft 365 licensing and usage auditing",
        "Exchange Online mailbox security analysis",
        "SharePoint and OneDrive permission audits",
        "Teams security and compliance tracking",
        "Multi-tenant support and management",
        "Microsoft Defender integration",
      ]}
      requirements={[
        "Microsoft 365 Business or Enterprise subscription",
        "Global Administrator or Compliance Administrator role",
        "Azure AD Premium P1 or P2 (recommended)",
        "Valid Ablefield subscription plan (Starter or higher)",
        "Microsoft Graph API permissions configured",
      ]}
      supportedIntegrations={[
        "Azure AD",
        "Exchange Online",
        "SharePoint Online",
        "OneDrive",
        "Teams",
        "Intune",
        "Defender for Cloud",
      ]}
      documentation="https://docs.ablefield.com/connectors/microsoft"
    />
  );
}
