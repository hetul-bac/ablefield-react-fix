// Connector data and initial state
import type { Connector } from "./types";

// Import logos
import uipathLogo from "../../assets/uipath.png";
import awsLogo from "../../assets/aws.png";
import azureLogo from "../../assets/azure.png";
import adobeLogo from "../../assets/adobe.png";
import jawsLogo from "../../assets/jaws.png";
import atlassianLogo from "../../assets/atlassian.png";
import powerbiLogo from "../../assets/powerbi.png";
import openaiLogo from "../../assets/openai.png";
import outlookLogo from "../../assets/outlook.svg";
import serviceNowLogo from "../../assets/serviceNow.svg";
import salesforceLogo from "../../assets/salesforce.png";
import deltekLogo from "../../assets/deltek.png";
import sapLogo from "../../assets/sap.png";
import quickbooksLogo from "../../assets/quickbook.png";
import peoplesoftLogo from "../../assets/peoplesoft.png";

export const initialConnectors: Connector[] = [
  {
    id: "aws-hipaa",
    name: "AWS HIPAA",
    description:
      "Monitors AWS cloud infrastructure for HIPAA compliance. Scans EC2, S3, RDS, and other services to ensure PHI is properly encrypted, secured, and compliant with healthcare regulations.",
    logo: awsLogo,
    logoType: "image",
    connected: false,
    purchased: false, // Updated from billing overview when user has access; default false so dev sees "Contact your admin"
    category: "healthcare",
    complianceTypes: ["HIPAA"],
    tags: ["new"],
    permissions: { read: true, write: false, execute: false },
    rating: 4.8,
    totalReviews: 2847,
    securityCompliance: ["HIPAA", "SOC2", "FedRAMP", "ISO27001"],
    dataHandling:
      "All data encrypted at rest and in transit. PHI stored in HIPAA-eligible AWS services with BAA. Data residency configurable by region.",
    trustScore: 98,
  },
  {
    id: "servicenow",
    name: "ServiceNow",
    description:
      "Connects to ServiceNow ITSM for change control and incident management. Automates SOX control documentation by tracking change requests, approvals, and service desk tickets.",
    logo: serviceNowLogo,
    logoType: "image",
    connected: false,
    purchased: false,
    category: "sox-itgc",
    tags: ["new"],
    permissions: { read: true, write: false, execute: false },
  },
  {
    id: "github",
    name: "GitHub",
    description:
      "Tracks code changes and version control for SOX compliance. Monitors repository access, pull request approvals, and maintains audit trails for change management documentation.",
    logo: "github",
    logoType: "icon",
    connected: false,
    purchased: false,
    category: "sox-itgc",
    tags: ["new"],
    permissions: { read: true, write: false, execute: false },
  },
  {
    id: "peoplesoft-oracle",
    name: "PeopleSoft / Oracle ERP",
    description: "Oracle • Enterprise Resource Planning & Compliance",
    logo: peoplesoftLogo,
    logoType: "image",
    connected: false,
    purchased: false,
    category: "erp",
    tags: [],
    permissions: { read: true, write: false, execute: false },
  },
  // Existing Integrations (Free - included in base plans; purchased updated from billing when available)
  {
    id: "uipath",
    name: "UiPath",
    description: "UiPath Inc. • Robotic Process Automation",
    logo: uipathLogo,
    logoType: "image",
    connected: true,
    purchased: false,
    category: "automation",
    tags: [],
    permissions: { read: true, write: true, execute: true },
  },
  {
    id: "azure",
    name: "Azure",
    description: "Microsoft • Identity Management & Cloud Services",
    logo: azureLogo,
    logoType: "image",
    connected: true,
    purchased: false,
    category: "cloud",
    tags: ["featured", "popular"],
    permissions: { read: true, write: false, execute: false },
  },
  // {
  //   id: "jaws-inspect",
  //   name: "JAWS Inspect",
  //   description: "Freedom Scientific • Screen Reader",
  //   logo: jawsLogo,
  //   logoType: "image",
  //   connected: true,
  //   purchased: true,
  //   category: "accessibility",
  //   complianceTypes: ["WCAG"],
  //   tags: [],
  //   permissions: { read: true, write: false, execute: false },
  // },
  {
    id: "jira-cloud",
    name: "Jira Cloud",
    description: "Atlassian • Issue & Project Management",
    logo: atlassianLogo,
    logoType: "image",
    connected: true,
    purchased: false,
    category: "project-management",
    tags: ["featured", "popular"],
    permissions: { read: true, write: true, execute: true },
  },
  {
    id: "ai-remediation",
    name: "Enable AI Remediation Learning",
    description:
      "AI-powered learning system for automated accessibility fix suggestions",
    logo: "ai-remediation",
    logoType: "text",
    connected: false,
    purchased: false,
    category: "ai",
    tags: [],
    permissions: { read: true, write: true, execute: true },
  },
  {
    id: "jira-automation",
    name: "Create Jira tickets automatically",
    description:
      "Automatically create and assign Jira tickets for accessibility issues",
    logo: "jira-auto",
    logoType: "text",
    connected: false,
    purchased: false,
    category: "automation",
    tags: [],
    permissions: { read: true, write: true, execute: true },
  },
  // {
  //   id: "agentic-ai",
  //   name: "Trigger agentic AI automation",
  //   description:
  //     "Advanced AI agents for autonomous accessibility compliance workflows",
  //   logo: "agentic-ai",
  //   logoType: "text",
  //   connected: false,
  //   purchased: false,
  //   category: "ai",
  //   tags: [],
  //   permissions: { read: true, write: true, execute: true },
  // },
  {
    id: "teams",
    name: "Microsoft Outlook",
    description: "Microsoft • Email & Calendar",
    logo: outlookLogo,
    logoType: "image",
    connected: true,
    purchased: false,
    category: "communication",
    tags: [],
    permissions: { read: true, write: true, execute: false },
  },
  {
    id: "adobe-pdf",
    name: "Adobe PDF",
    description: "Adobe • Document Processing",
    logo: adobeLogo,
    logoType: "image",
    connected: false,
    purchased: false,
    category: "documents",
    tags: [],
    permissions: { read: true, write: false, execute: false },
  },
  {
    id: "power-bi",
    name: "Power BI",
    description: "Microsoft • Business Intelligence & Analytics",
    logo: powerbiLogo,
    logoType: "image",
    connected: false,
    purchased: false,
    category: "analytics",
    tags: [],
    permissions: { read: true, write: false, execute: false },
  },
  {
    id: "claude",
    name: "Claude Integration",
    description: "Anthropic • AI Assistant",
    logo: "C",
    logoType: "text",
    connected: false,
    purchased: false,
    category: "ai",
    tags: [],
    permissions: { read: true, write: false, execute: false },
  },
  {
    id: "openai",
    name: "OpenAI",
    description: "OpenAI • AI Model",
    logo: openaiLogo,
    logoType: "image",
    connected: false,
    purchased: false,
    category: "ai",
    tags: [],
    permissions: { read: true, write: false, execute: false },
  },
  {
    id: "gemma",
    name: "Gemma",
    description: "Google DeepMind • AI Model",
    logo: "gemma",
    logoType: "text",
    connected: false,
    purchased: false,
    category: "ai",
    tags: [],
    permissions: { read: true, write: false, execute: false },
  },
];

// Category configuration
export const categoryStyles: Record<string, string> = {
  automation: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  cloud: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  accessibility:
    "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  analytics: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  ai: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  "project-management":
    "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  documents: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  communication:
    "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  identity: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  erp: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  healthcare:
    "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
  "sox-itgc": "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  dcaa: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
  financial: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
};

export const categoryLabels: Record<string, string> = {
  "project-management": "Project Management",
  automation: "Automation",
  cloud: "Cloud",
  accessibility: "Accessibility",
  analytics: "Analytics",
  ai: "AI",
  documents: "Documents",
  communication: "Communication",
  identity: "Identity & Access",
  erp: "ERP",
  healthcare: "Healthcare (HIPAA)",
  "sox-itgc": "Financial (SOX/ITGC)",
  dcaa: "Workforce (DCAA)",
  financial: "Financial",
};

// Status badge configuration
export const statusBadgeConfig: Record<
  string,
  { label: string; icon?: string; className: string }
> = {
  featured: {
    label: "Featured",
    className:
      "bg-yellow-50 text-yellow-700 border-yellow-300 dark:bg-yellow-900/20 dark:text-yellow-300 dark:border-yellow-700",
  },
  popular: {
    label: "Popular",
    className:
      "bg-gray-100 text-gray-700 border-gray-300 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700",
  },
  beta: {
    label: "Beta",
    icon: "🧪",
    className:
      "bg-gray-100 text-gray-700 border-gray-300 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700",
  },
  verified: {
    label: "Verified",
    icon: "✓",
    className:
      "bg-green-50 text-green-700 border-green-300 dark:bg-green-900/20 dark:text-green-300 dark:border-green-700",
  },
  pending: {
    label: "Pending",
    icon: "⏳",
    className:
      "bg-orange-50 text-orange-700 border-orange-300 dark:bg-orange-900/20 dark:text-orange-300 dark:border-orange-700",
  },
  new: {
    label: "New",
    className:
      "bg-gray-100 text-gray-700 border-gray-300 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700",
  },
  "coming-soon": {
    label: "Coming Soon",
    className:
      "bg-gray-100 text-gray-700 border-gray-300 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700",
  },
};

// Logo styles for text-based logos
export const logoStyles: Record<
  string,
  { bg: string; text: string; content: string }
> = {
  aws: { bg: "bg-orange-500", text: "text-white", content: "aws" },
  azure: { bg: "bg-blue-500", text: "text-white", content: "A" },
  jaws: { bg: "bg-blue-600", text: "text-white", content: "JI" },
  powerbi: { bg: "bg-yellow-500", text: "text-white", content: "PBI" },
  jira: { bg: "bg-blue-600", text: "text-white", content: "J" },
  openai: { bg: "bg-gray-900", text: "text-white", content: "Ω" },
  adobe: { bg: "bg-red-600", text: "text-white", content: "Aa" },
  teams: { bg: "bg-purple-600", text: "text-white", content: "T" },
  "ai-remediation": {
    bg: "bg-gradient-to-br from-brand-teal to-brand-blue",
    text: "text-white",
    content: "AI",
  },
  "jira-auto": {
    bg: "bg-gradient-to-br from-blue-600 to-blue-800",
    text: "text-white",
    content: "JA",
  },
  "agentic-ai": {
    bg: "bg-gradient-to-br from-purple-600 to-indigo-700",
    text: "text-white",
    content: "AA",
  },
  SN: { bg: "bg-gray-800", text: "text-white", content: "SN" },
  GH: { bg: "bg-gray-900", text: "text-white", content: "GH" },
  C: { bg: "bg-yellow-500", text: "text-gray-900", content: "C" },
  gemma: { bg: "bg-blue-600", text: "text-white", content: "G" },
};
