import { ConnectorDetailPage } from "./ConnectorDetailPage";

export function ConnectorAWS() {
  return (
    <ConnectorDetailPage
      connectorId="aws"
      name="AWS"
      description="Connect your Amazon Web Services environment for comprehensive compliance monitoring and automated security assessments"
      monthlyPrice={149}
      category="Cloud Infrastructure"
      features={[
        "Automated compliance scanning across all AWS services",
        "Real-time monitoring of IAM policies and access controls",
        "Security group and network configuration auditing",
        "S3 bucket security and encryption verification",
        "CloudTrail log analysis and anomaly detection",
        "Automated remediation workflows",
        "Multi-account and multi-region support",
        "Integration with AWS Config and Security Hub",
      ]}
      requirements={[
        "Active AWS account with administrator access",
        "IAM role with read permissions for compliance scanning",
        "CloudTrail enabled for audit logging",
        "Valid Ablefield subscription plan (Starter or higher)",
        "API credentials configured in AWS Console",
      ]}
      supportedIntegrations={[
        "EC2",
        "S3",
        "IAM",
        "RDS",
        "Lambda",
        "CloudTrail",
        "Config",
        "Security Hub",
      ]}
      documentation="https://docs.ablefield.com/connectors/aws"
    />
  );
}
