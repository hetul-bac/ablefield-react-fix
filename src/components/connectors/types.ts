// Connector types and interfaces

/** Connector types that use the Microsoft Graph connect API (same endpoint, different connector_type) */
export const MICROSOFT_GRAPH_CONNECTOR_TYPES = ["microsoft_graph", "azur_hipaa"] as const;

/** Info-only connectors: fixed label "Understand Integration", on click show dialog (not actual connectable connectors) */
export const INTEGRATION_INFO_CONNECTOR_IDS = [
  "adobe-pdf",
  "power-bi",
  "claude",
  "openai",
  "gemma",
] as const;
export type IntegrationInfoConnectorId = (typeof INTEGRATION_INFO_CONNECTOR_IDS)[number];

export type MicrosoftGraphConnectorType = (typeof MICROSOFT_GRAPH_CONNECTOR_TYPES)[number];

export interface Connector {
  id: string;
  name: string;
  description: string;
  logo: string;
  logoType: "image" | "text" | "icon";
  connected: boolean;
  purchased: boolean;
  category: string;
  complianceTypes?: ("HIPAA" | "SOX" | "DCAA" | "WCAG" | "General")[];
  tags?: (
    | "featured"
    | "popular"
    | "beta"
    | "verified"
    | "new"
    | "coming-soon"
  )[];
  rating?: number;
  totalReviews?: number;
  securityCompliance?: ("HIPAA" | "SOC2" | "FedRAMP" | "GDPR" | "ISO27001")[];
  dataHandling?: string;
  trustScore?: number;
  permissions?: {
    read: boolean;
    write: boolean;
    execute: boolean;
  };
  connectionStatus?: "connected" | "error" | "disconnected" | "warning";
  errorDetails?: {
    code: string;
    message: string;
    diagnostic: string;
    fixSuggestions: string[];
    lastAttempt?: string;
  };
}

export interface ConnectorConfig {
  [key: string]: any;
}

export interface ConnectionLog {
  timestamp: string;
  message: string;
  type: "success" | "error" | "info";
}

export interface ConnectorPermissions {
  read: boolean;
  write: boolean;
  execute: boolean;
}

// Filter types
export type StatusFilter = "all" | "connected" | "not-connected";
export type CategoryFilter = string;
export type RegulationFilter = string;
export type SortOption = "name" | "popular" | "recent";
