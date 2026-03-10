// PHI Policy and Data Retention Management

export type DataType = "phi" | "pii" | "financial" | "manualUploads";

export interface RetentionPolicy {
  id: string;
  dataType: DataType;
  retentionPeriodDays: number;
  autoDelete: boolean;
  archiveBeforeDelete: boolean;
  lastUpdated: string;
  updatedBy: string;
}

export interface PHIAccessPermission {
  roleId: string;
  roleName: string;
  canViewPHI: boolean;
  requiresOptIn: boolean;
  canUnmaskPHI: boolean;
  canExportPHI: boolean;
}

export interface PHIPolicy {
  id: string;
  enablePHIClassification: boolean;
  defaultMasked: boolean;
  auditAllAccess: boolean;
  requireJustification: boolean;
  permissions: PHIAccessPermission[];
  lastUpdated: string;
  updatedBy: string;
}

// Default retention policies
const defaultRetentionPolicies: RetentionPolicy[] = [
  {
    id: "retention-phi",
    dataType: "phi",
    retentionPeriodDays: 180,
    autoDelete: false,
    archiveBeforeDelete: true,
    lastUpdated: new Date().toISOString(),
    updatedBy: "System",
  },
  {
    id: "retention-pii",
    dataType: "pii",
    retentionPeriodDays: 90,
    autoDelete: false,
    archiveBeforeDelete: true,
    lastUpdated: new Date().toISOString(),
    updatedBy: "System",
  },
  {
    id: "retention-financial",
    dataType: "financial",
    retentionPeriodDays: 365,
    autoDelete: false,
    archiveBeforeDelete: true,
    lastUpdated: new Date().toISOString(),
    updatedBy: "System",
  },
  {
    id: "retention-manual",
    dataType: "manualUploads",
    retentionPeriodDays: 365,
    autoDelete: false,
    archiveBeforeDelete: true,
    lastUpdated: new Date().toISOString(),
    updatedBy: "System",
  },
];

// Default PHI policy
const defaultPHIPolicy: PHIPolicy = {
  id: "phi-policy-1",
  enablePHIClassification: true,
  defaultMasked: true,
  auditAllAccess: true,
  requireJustification: true,
  permissions: [
    {
      roleId: "orgAdmin",
      roleName: "Super Admin",
      canViewPHI: true,
      requiresOptIn: true,
      canUnmaskPHI: true,
      canExportPHI: true,
    },
    {
      roleId: "billingAdmin",
      roleName: "Billing Admin",
      canViewPHI: false,
      requiresOptIn: false,
      canUnmaskPHI: false,
      canExportPHI: false,
    },
    {
      roleId: "teamLead",
      roleName: "Team Lead",
      canViewPHI: true,
      requiresOptIn: true,
      canUnmaskPHI: false,
      canExportPHI: false,
    },
    {
      roleId: "teamMember",
      roleName: "Team Member",
      canViewPHI: false,
      requiresOptIn: false,
      canUnmaskPHI: false,
      canExportPHI: false,
    },
    {
      roleId: "compliance",
      roleName: "Compliance Officer",
      canViewPHI: true,
      requiresOptIn: true,
      canUnmaskPHI: true,
      canExportPHI: true,
    },
    {
      roleId: "auditor",
      roleName: "Auditor",
      canViewPHI: true,
      requiresOptIn: true,
      canUnmaskPHI: true,
      canExportPHI: false,
    },
    {
      roleId: "dev",
      roleName: "Developer",
      canViewPHI: false,
      requiresOptIn: false,
      canUnmaskPHI: false,
      canExportPHI: false,
    },
  ],
  lastUpdated: new Date().toISOString(),
  updatedBy: "System",
};

// In-memory storage
let retentionPolicies = [...defaultRetentionPolicies];
let phiPolicy = { ...defaultPHIPolicy };

// Retention Policy Functions
export function getRetentionPolicies(): RetentionPolicy[] {
  return [...retentionPolicies];
}

export function getRetentionPolicy(dataType: DataType): RetentionPolicy | undefined {
  return retentionPolicies.find((p) => p.dataType === dataType);
}

export function updateRetentionPolicy(
  dataType: DataType,
  updates: Partial<Omit<RetentionPolicy, "id" | "dataType">>,
  updatedBy: string
): RetentionPolicy {
  const index = retentionPolicies.findIndex((p) => p.dataType === dataType);
  if (index === -1) {
    throw new Error(`Retention policy for ${dataType} not found`);
  }

  retentionPolicies[index] = {
    ...retentionPolicies[index],
    ...updates,
    lastUpdated: new Date().toISOString(),
    updatedBy,
  };

  return retentionPolicies[index];
}

// PHI Policy Functions
export function getPHIPolicy(): PHIPolicy {
  return { ...phiPolicy };
}

export function updatePHIPolicy(
  updates: Partial<Omit<PHIPolicy, "id">>,
  updatedBy: string
): PHIPolicy {
  phiPolicy = {
    ...phiPolicy,
    ...updates,
    lastUpdated: new Date().toISOString(),
    updatedBy,
  };

  return phiPolicy;
}

export function updatePHIPermission(
  roleId: string,
  updates: Partial<Omit<PHIAccessPermission, "roleId" | "roleName">>,
  updatedBy: string
): PHIPolicy {
  const permissionIndex = phiPolicy.permissions.findIndex(
    (p) => p.roleId === roleId
  );

  if (permissionIndex === -1) {
    throw new Error(`Permission for role ${roleId} not found`);
  }

  phiPolicy.permissions[permissionIndex] = {
    ...phiPolicy.permissions[permissionIndex],
    ...updates,
  };

  phiPolicy.lastUpdated = new Date().toISOString();
  phiPolicy.updatedBy = updatedBy;

  return phiPolicy;
}

// Helper functions
export function getDataTypeLabel(dataType: DataType): string {
  const labels: Record<DataType, string> = {
    phi: "Protected Health Information (PHI)",
    pii: "Personally Identifiable Information (PII)",
    financial: "Financial Data",
    manualUploads: "Manual Uploads",
  };
  return labels[dataType];
}

export function getDataTypeDescription(dataType: DataType): string {
  const descriptions: Record<DataType, string> = {
    phi: "Healthcare information regulated under HIPAA including patient records, medical histories, and health insurance information",
    pii: "Personal information that can identify individuals such as names, addresses, Social Security numbers, and email addresses",
    financial: "Financial records including invoices, payment information, bank account details, and transaction history",
    manualUploads: "User-uploaded files and documents including PDFs, spreadsheets, and manual evidence submissions",
  };
  return descriptions[dataType];
}

export function calculateExpirationDate(
  createdDate: Date,
  retentionDays: number
): Date {
  const expiration = new Date(createdDate);
  expiration.setDate(expiration.getDate() + retentionDays);
  return expiration;
}

export function getDaysUntilExpiration(
  createdDate: Date,
  retentionDays: number
): number {
  const expiration = calculateExpirationDate(createdDate, retentionDays);
  const now = new Date();
  const diffMs = expiration.getTime() - now.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function isExpired(createdDate: Date, retentionDays: number): boolean {
  return getDaysUntilExpiration(createdDate, retentionDays) <= 0;
}
