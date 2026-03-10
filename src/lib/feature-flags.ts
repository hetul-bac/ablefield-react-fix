// Feature Flags Management System

export type FeatureModule =
  | "dcaa"
  | "hipaa"
  | "soc2"
  | "gdpr"
  | "advancedAnalytics"
  | "apiAccess"
  | "customReports"
  | "whiteLabel"
  | "sso"
  | "auditLog";

export type IntegrationType =
  | "aws"
  | "okta"
  | "salesforce"
  | "sap"
  | "uipath"
  | "azure"
  | "deltek"
  | "quickbooks"
  | "jaws"
  | "openai";

export interface FeatureFlag {
  id: string;
  module: FeatureModule;
  name: string;
  description: string;
  enabled: boolean;
  availableIn: string[];
  lastUpdated: string;
  updatedBy: string;
}

export interface IntegrationFlag {
  id: string;
  type: IntegrationType;
  name: string;
  description: string;
  enabled: boolean;
  connectorCount?: number;
  lastUpdated: string;
  updatedBy: string;
}

// Default feature flags
const defaultFeatureFlags: FeatureFlag[] = [
  {
    id: "flag-dcaa",
    module: "dcaa",
    name: "DCAA Compliance Module",
    description: "Government contracting compliance and DCAA audit support",
    enabled: true,
    availableIn: ["Enterprise", "Enterprise Plus"],
    lastUpdated: new Date().toISOString(),
    updatedBy: "System",
  },
  {
    id: "flag-hipaa",
    module: "hipaa",
    name: "HIPAA Compliance Module",
    description: "Healthcare compliance with PHI data protection",
    enabled: true,
    availableIn: ["Expansion", "Advanced", "Enterprise", "Enterprise Plus"],
    lastUpdated: new Date().toISOString(),
    updatedBy: "System",
  },
  {
    id: "flag-soc2",
    module: "soc2",
    name: "SOC 2 Compliance Module",
    description: "Service organization controls and compliance reporting",
    enabled: true,
    availableIn: ["Advanced", "Enterprise", "Enterprise Plus"],
    lastUpdated: new Date().toISOString(),
    updatedBy: "System",
  },
  {
    id: "flag-gdpr",
    module: "gdpr",
    name: "GDPR Compliance Module",
    description: "European data protection and privacy compliance",
    enabled: false,
    availableIn: ["Enterprise", "Enterprise Plus"],
    lastUpdated: new Date().toISOString(),
    updatedBy: "System",
  },
  {
    id: "flag-analytics",
    module: "advancedAnalytics",
    name: "Advanced Analytics",
    description: "Custom dashboards, advanced reporting, and data visualization",
    enabled: true,
    availableIn: ["Advanced", "Enterprise", "Enterprise Plus"],
    lastUpdated: new Date().toISOString(),
    updatedBy: "System",
  },
  {
    id: "flag-api",
    module: "apiAccess",
    name: "API Access",
    description: "RESTful API access for integrations and automation",
    enabled: true,
    availableIn: ["Advanced", "Enterprise", "Enterprise Plus"],
    lastUpdated: new Date().toISOString(),
    updatedBy: "System",
  },
  {
    id: "flag-reports",
    module: "customReports",
    name: "Custom Reports",
    description: "Build and schedule custom compliance reports",
    enabled: true,
    availableIn: ["Expansion", "Advanced", "Enterprise", "Enterprise Plus"],
    lastUpdated: new Date().toISOString(),
    updatedBy: "System",
  },
  {
    id: "flag-whitelabel",
    module: "whiteLabel",
    name: "White Label",
    description: "Custom branding and white-label capabilities",
    enabled: false,
    availableIn: ["Enterprise Plus"],
    lastUpdated: new Date().toISOString(),
    updatedBy: "System",
  },
  {
    id: "flag-sso",
    module: "sso",
    name: "Single Sign-On (SSO)",
    description: "Enterprise SSO with SAML and OAuth support",
    enabled: true,
    availableIn: ["Enterprise", "Enterprise Plus"],
    lastUpdated: new Date().toISOString(),
    updatedBy: "System",
  },
  {
    id: "flag-auditlog",
    module: "auditLog",
    name: "Audit Log",
    description: "Comprehensive audit trail and compliance logging",
    enabled: true,
    availableIn: ["Expansion", "Advanced", "Enterprise", "Enterprise Plus"],
    lastUpdated: new Date().toISOString(),
    updatedBy: "System",
  },
];

// Default integration flags
const defaultIntegrationFlags: IntegrationFlag[] = [
  {
    id: "int-aws",
    type: "aws",
    name: "AWS Compliance Suite",
    description: "CloudTrail, KMS, and compliance monitoring",
    enabled: true,
    connectorCount: 3,
    lastUpdated: new Date().toISOString(),
    updatedBy: "System",
  },
  {
    id: "int-okta",
    type: "okta",
    name: "Okta Identity Management",
    description: "SSO and identity governance",
    enabled: true,
    connectorCount: 1,
    lastUpdated: new Date().toISOString(),
    updatedBy: "System",
  },
  {
    id: "int-salesforce",
    type: "salesforce",
    name: "Salesforce Health Cloud",
    description: "Healthcare compliance and PHI management",
    enabled: true,
    connectorCount: 1,
    lastUpdated: new Date().toISOString(),
    updatedBy: "System",
  },
  {
    id: "int-sap",
    type: "sap",
    name: "SAP S/4HANA",
    description: "ERP compliance data export",
    enabled: false,
    connectorCount: 0,
    lastUpdated: new Date().toISOString(),
    updatedBy: "System",
  },
  {
    id: "int-uipath",
    type: "uipath",
    name: "UiPath RPA",
    description: "Robotic process automation integration",
    enabled: true,
    connectorCount: 1,
    lastUpdated: new Date().toISOString(),
    updatedBy: "System",
  },
  {
    id: "int-azure",
    type: "azure",
    name: "Microsoft Azure",
    description: "Azure AD and compliance services",
    enabled: true,
    connectorCount: 2,
    lastUpdated: new Date().toISOString(),
    updatedBy: "System",
  },
  {
    id: "int-deltek",
    type: "deltek",
    name: "Deltek Costpoint",
    description: "Government contracting and DCAA compliance",
    enabled: false,
    connectorCount: 0,
    lastUpdated: new Date().toISOString(),
    updatedBy: "System",
  },
  {
    id: "int-quickbooks",
    type: "quickbooks",
    name: "QuickBooks GovCon",
    description: "Government contract accounting",
    enabled: false,
    connectorCount: 0,
    lastUpdated: new Date().toISOString(),
    updatedBy: "System",
  },
  {
    id: "int-jaws",
    type: "jaws",
    name: "JAWS Screen Reader",
    description: "Accessibility testing import",
    enabled: true,
    connectorCount: 1,
    lastUpdated: new Date().toISOString(),
    updatedBy: "System",
  },
  {
    id: "int-openai",
    type: "openai",
    name: "OpenAI GPT",
    description: "AI-powered compliance suggestions",
    enabled: false,
    connectorCount: 0,
    lastUpdated: new Date().toISOString(),
    updatedBy: "System",
  },
];

// In-memory storage
let featureFlags = [...defaultFeatureFlags];
let integrationFlags = [...defaultIntegrationFlags];

// Feature Flags Functions
export function getFeatureFlags(): FeatureFlag[] {
  return [...featureFlags];
}

export function getFeatureFlag(module: FeatureModule): FeatureFlag | undefined {
  return featureFlags.find((f) => f.module === module);
}

export function updateFeatureFlag(
  module: FeatureModule,
  enabled: boolean,
  updatedBy: string
): FeatureFlag {
  const index = featureFlags.findIndex((f) => f.module === module);
  if (index === -1) {
    throw new Error(`Feature flag for ${module} not found`);
  }

  featureFlags[index] = {
    ...featureFlags[index],
    enabled,
    lastUpdated: new Date().toISOString(),
    updatedBy,
  };

  return featureFlags[index];
}

// Integration Flags Functions
export function getIntegrationFlags(): IntegrationFlag[] {
  return [...integrationFlags];
}

export function getIntegrationFlag(
  type: IntegrationType
): IntegrationFlag | undefined {
  return integrationFlags.find((f) => f.type === type);
}

export function updateIntegrationFlag(
  type: IntegrationType,
  enabled: boolean,
  updatedBy: string
): IntegrationFlag {
  const index = integrationFlags.findIndex((f) => f.type === type);
  if (index === -1) {
    throw new Error(`Integration flag for ${type} not found`);
  }

  integrationFlags[index] = {
    ...integrationFlags[index],
    enabled,
    lastUpdated: new Date().toISOString(),
    updatedBy,
  };

  return integrationFlags[index];
}

// Helper functions
export function isFeatureEnabled(module: FeatureModule): boolean {
  const flag = getFeatureFlag(module);
  return flag?.enabled ?? false;
}

export function isIntegrationEnabled(type: IntegrationType): boolean {
  const flag = getIntegrationFlag(type);
  return flag?.enabled ?? false;
}

export function getEnabledFeatureCount(): number {
  return featureFlags.filter((f) => f.enabled).length;
}

export function getEnabledIntegrationCount(): number {
  return integrationFlags.filter((f) => f.enabled).length;
}
