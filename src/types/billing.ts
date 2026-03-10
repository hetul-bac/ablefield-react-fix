// Billing TypeScript Interfaces

export interface ComplianceModule {
  id: string;
  name: string;
  description: string;
  monthlyPrice: number;
  annualPrice: number;
  features: string[];
  frameworks: string[];
  icon?: string;
}

export interface BundlePackage {
  id: string;
  name: string;
  description: string;
  annualPrice: number;
  includes: {
    accessibility: string;
    compliance: string[];
  };
  discount: number;
  savingsAmount: number;
  originalPrice: number;
}

export interface AccessibilityAddon {
  id: string;
  name: string;
  description: string;
  category: "credits" | "features" | "support";
  type: "one-time" | "recurring";
  price: number;
  period?: "month" | "year";
  benefits: string[];
  icon: string;
}

export interface BillingHistoryItem {
  invoiceId: string;
  clientId: string;
  description: string;
  date: string;
  amount: number;
  status: "paid" | "pending" | "failed" | "refunded";
  planName: string;
  productType: "accessibility" | "compliance" | "connector" | "credits" | "bundle";
  downloadUrl: string;
  autoRenewal: boolean;
  renewalDate?: string;
  expirationDate: string;
}

export interface AutoRenewalConfig {
  [subscriptionId: string]: {
    enabled: boolean;
    subscriptionType: "accessibility" | "compliance" | "connector";
    planName: string;
    nextRenewalDate: string;
    amount: number;
  };
}

export interface ExpirationReport {
  reportId: string;
  generatedDate: string;
  clientId: string;
  subscriptions: {
    planName: string;
    productType: string;
    startDate: string;
    endDate: string;
    autoRenewalEnabled: boolean;
    autoRenewalDate?: string;
    status: "active" | "expiring-soon" | "expired";
    daysUntilExpiration: number;
    annualValue: number;
  }[];
  totalAnnualValue: number;
  recipients: {
    role: "billingAdmin" | "accountExecutive" | "accountManager";
    email: string;
    name: string;
  }[];
}

export type ProductType = "accessibility" | "compliance" | "both";
