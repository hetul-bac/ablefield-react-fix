import { showSuccessToast } from "../lib/toast-notifications";
import { PageHeader } from "./PageHeader";
import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "motion/react";
import {
  Search,
  Download,
  FileText,
  Calendar,
  Filter,
  Eye,
  Trash2,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  BarChart3,
  LineChart,
  CheckCircle2,
  AlertCircle,
  Star,
  Shield,
  DollarSign,
  Clock,
  Activity,
  Users,
  RefreshCw,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getScans, getAllScans, Scan } from "../lib/api/scans";
import { ScansTable } from "./ScansTable";
import { useAppSelector, useAppDispatch } from "../store/hooks";
import { setSelectedProjectId } from "../store/slices/projectsSlice";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { ReportDetailPage } from "./ReportDetailPage";
import {
  LineChart as RechartsLineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

// TypeScript Interfaces
interface AccessibilityReport {
  id: number;
  type: "accessibility";
  url: string;
  scanDate: string;
  timestamp: Date;
  lastModified?: Date;
  wcagLevel: string;
  score: number;
  issuesFound: number;
  status: "Pass" | "Warning" | "Fail";
  tester: string;
  assignedTo?: {
    userId: string;
    userName: string;
    userGroup?: string;
  };
  assignedDate?: Date;
  isSaved: boolean;
  savedBy?: string[];
  savedDate?: Date;
}

interface ComplianceReport {
  id: number;
  type: "compliance";
  complianceType: "HIPAA" | "SOX" | "DCAA";
  projectName: string;
  reportTitle: string;
  reportDate: string;
  timestamp: Date;
  lastModified?: Date;
  complianceScore: number;
  findingsCount: number;
  status: "Compliant" | "Non-Compliant" | "In Progress" | "Review Required";
  riskLevel: "Critical" | "High" | "Medium" | "Low";
  assignedTo?: {
    userId: string;
    userName: string;
    userGroup?: string;
  };
  assignedDate?: Date;
  isSaved: boolean;
  savedBy?: string[];
  evidenceItems?: number;
  controlsTested?: number;
}

interface JAWSReport {
  id: number;
  type: "jaws";
  url: string;
  scanDate: string;
  timestamp: Date;
  lastModified?: Date;
  jawsVersion: string;
  issuesFound: number;
  criticalIssues: number;
  status: "Pass" | "Warning" | "Fail";
  tester: string;
  assignedTo?: {
    userId: string;
    userName: string;
    userGroup?: string;
  };
  assignedDate?: Date;
  isSaved: boolean;
  savedBy?: string[];
  savedDate?: Date;
}

// Mock data for accessibility reports (enhanced)
const accessibilityReports: AccessibilityReport[] = [
  {
    id: 1,
    type: "accessibility",
    url: "example.com/products",
    scanDate: "Oct 23, 2025",
    timestamp: new Date("2025-10-23T14:30:00"),
    lastModified: new Date("2025-10-23T15:45:00"),
    wcagLevel: "AA",
    score: 92,
    issuesFound: 12,
    status: "Pass",
    tester: "Abel",
    assignedTo: {
      userId: "user-001",
      userName: "Abel Smith",
      userGroup: "QA Team",
    },
    assignedDate: new Date("2025-10-20T09:00:00"),
    isSaved: true,
    savedBy: ["user-001", "user-003"],
    savedDate: new Date("2025-10-23T16:00:00"),
  },
  {
    id: 2,
    type: "accessibility",
    url: "mysite.org/about",
    scanDate: "Oct 22, 2025",
    timestamp: new Date("2025-10-22T11:15:00"),
    wcagLevel: "AAA",
    score: 87,
    issuesFound: 18,
    status: "Pass",
    tester: "Carrie",
    assignedTo: {
      userId: "user-002",
      userName: "Carrie Johnson",
      userGroup: "QA Team",
    },
    isSaved: false,
  },
  {
    id: 3,
    type: "accessibility",
    url: "testsite.io/login",
    scanDate: "Oct 21, 2025",
    timestamp: new Date("2025-10-21T09:45:00"),
    wcagLevel: "AA",
    score: 76,
    issuesFound: 24,
    status: "Warning",
    tester: "KT",
    assignedTo: {
      userId: "user-005",
      userName: "KT Williams",
      userGroup: "Development Team",
    },
    isSaved: true,
    savedBy: ["user-005"],
  },
  {
    id: 4,
    type: "accessibility",
    url: "demo.app/dashboard",
    scanDate: "Oct 20, 2025",
    timestamp: new Date("2025-10-20T16:20:00"),
    wcagLevel: "AA",
    score: 58,
    issuesFound: 38,
    status: "Fail",
    tester: "Devin",
    assignedTo: {
      userId: "user-004",
      userName: "Devin Lee",
      userGroup: "Development Team",
    },
    isSaved: false,
  },
  {
    id: 5,
    type: "accessibility",
    url: "website.com/checkout",
    scanDate: "Oct 19, 2025",
    timestamp: new Date("2025-10-19T13:00:00"),
    wcagLevel: "AAA",
    score: 94,
    issuesFound: 8,
    status: "Pass",
    tester: "Abel",
    isSaved: false,
  },
  {
    id: 6,
    type: "accessibility",
    url: "portal.org/settings",
    scanDate: "Oct 18, 2025",
    timestamp: new Date("2025-10-18T10:30:00"),
    wcagLevel: "AA",
    score: 81,
    issuesFound: 16,
    status: "Pass",
    tester: "Carrie",
    isSaved: true,
    savedBy: ["user-002"],
  },
  {
    id: 7,
    type: "accessibility",
    url: "app.io/profile",
    scanDate: "Oct 17, 2025",
    timestamp: new Date("2025-10-17T14:45:00"),
    wcagLevel: "AA",
    score: 69,
    issuesFound: 28,
    status: "Warning",
    tester: "KT",
    isSaved: false,
  },
  {
    id: 8,
    type: "accessibility",
    url: "shop.com/catalog",
    scanDate: "Oct 16, 2025",
    timestamp: new Date("2025-10-16T11:20:00"),
    wcagLevel: "AAA",
    score: 45,
    issuesFound: 52,
    status: "Fail",
    tester: "Devin",
    isSaved: false,
  },
  {
    id: 9,
    type: "accessibility",
    url: "blog.net/articles",
    scanDate: "Oct 15, 2025",
    timestamp: new Date("2025-10-15T15:10:00"),
    wcagLevel: "AA",
    score: 88,
    issuesFound: 14,
    status: "Pass",
    tester: "Abel",
    isSaved: false,
  },
  {
    id: 10,
    type: "accessibility",
    url: "platform.io/admin",
    scanDate: "Oct 14, 2025",
    timestamp: new Date("2025-10-14T09:25:00"),
    wcagLevel: "AA",
    score: 72,
    issuesFound: 22,
    status: "Warning",
    tester: "Carrie",
    isSaved: false,
  },
];

// Mock data for compliance reports (new)
const complianceReports: ComplianceReport[] = [
  {
    id: 101,
    type: "compliance",
    complianceType: "HIPAA",
    projectName: "PatientPortal",
    reportTitle: "HIPAA Gap Analysis - Q4 2025",
    reportDate: "Nov 01, 2025",
    timestamp: new Date("2025-11-01T10:00:00"),
    lastModified: new Date("2025-11-02T14:20:00"),
    complianceScore: 87,
    findingsCount: 8,
    status: "Review Required",
    riskLevel: "Medium",
    assignedTo: {
      userId: "user-002",
      userName: "Carrie Johnson",
      userGroup: "Compliance Team",
    },
    assignedDate: new Date("2025-10-28T09:00:00"),
    isSaved: true,
    savedBy: ["user-002"],
    evidenceItems: 45,
    controlsTested: 32,
  },
  {
    id: 102,
    type: "compliance",
    complianceType: "SOX",
    projectName: "FinanceApp",
    reportTitle: "SOX ITGC Audit - Q4 2025",
    reportDate: "Nov 03, 2025",
    timestamp: new Date("2025-11-03T11:30:00"),
    complianceScore: 94,
    findingsCount: 3,
    status: "Compliant",
    riskLevel: "Low",
    assignedTo: {
      userId: "user-004",
      userName: "Devin Lee",
      userGroup: "Finance Audit",
    },
    assignedDate: new Date("2025-10-30T09:00:00"),
    isSaved: true,
    savedBy: ["user-004"],
    evidenceItems: 38,
    controlsTested: 36,
  },
  {
    id: 103,
    type: "compliance",
    complianceType: "DCAA",
    projectName: "TimekeepingPro",
    reportTitle: "DCAA Compliance Audit - Oct 2025",
    reportDate: "Oct 28, 2025",
    timestamp: new Date("2025-10-28T13:15:00"),
    complianceScore: 78,
    findingsCount: 12,
    status: "Non-Compliant",
    riskLevel: "High",
    assignedTo: {
      userId: "user-005",
      userName: "KT Williams",
      userGroup: "Contract Compliance",
    },
    assignedDate: new Date("2025-10-25T09:00:00"),
    isSaved: false,
    evidenceItems: 52,
    controlsTested: 48,
  },
  {
    id: 104,
    type: "compliance",
    complianceType: "HIPAA",
    projectName: "EHRSystem",
    reportTitle: "HIPAA Security Assessment - Q3 2025",
    reportDate: "Sep 15, 2025",
    timestamp: new Date("2025-09-15T14:00:00"),
    complianceScore: 91,
    findingsCount: 5,
    status: "Compliant",
    riskLevel: "Low",
    assignedTo: {
      userId: "user-002",
      userName: "Carrie Johnson",
      userGroup: "Compliance Team",
    },
    isSaved: false,
    evidenceItems: 40,
    controlsTested: 38,
  },
  {
    id: 105,
    type: "compliance",
    complianceType: "SOX",
    projectName: "AccountingPro",
    reportTitle: "SOX Internal Controls Review - Q3 2025",
    reportDate: "Sep 20, 2025",
    timestamp: new Date("2025-09-20T10:30:00"),
    complianceScore: 82,
    findingsCount: 11,
    status: "In Progress",
    riskLevel: "Medium",
    assignedTo: {
      userId: "user-004",
      userName: "Devin Lee",
      userGroup: "Finance Audit",
    },
    isSaved: true,
    savedBy: ["user-004", "user-001"],
    evidenceItems: 35,
    controlsTested: 30,
  },
  {
    id: 106,
    type: "compliance",
    complianceType: "DCAA",
    projectName: "ContractorHub",
    reportTitle: "DCAA Labor Charging Compliance - Oct 2025",
    reportDate: "Oct 10, 2025",
    timestamp: new Date("2025-10-10T09:00:00"),
    complianceScore: 88,
    findingsCount: 7,
    status: "Review Required",
    riskLevel: "Medium",
    assignedTo: {
      userId: "user-005",
      userName: "KT Williams",
      userGroup: "Contract Compliance",
    },
    isSaved: false,
    evidenceItems: 44,
    controlsTested: 42,
  },
];

// Mock data for JAWS Inspect reports
const jawsReports: JAWSReport[] = [
  {
    id: 201,
    type: "jaws",
    url: "example.com/dashboard",
    scanDate: "Nov 12, 2025",
    timestamp: new Date("2025-11-12T10:30:00"),
    lastModified: new Date("2025-11-12T11:00:00"),
    jawsVersion: "2024.2411.30",
    issuesFound: 8,
    criticalIssues: 2,
    status: "Warning",
    tester: "Sarah Chen",
    assignedTo: {
      userId: "user-001",
      userName: "Mike Johnson",
      userGroup: "Accessibility Team",
    },
    isSaved: true,
  },
  {
    id: 202,
    type: "jaws",
    url: "example.com/checkout",
    scanDate: "Nov 10, 2025",
    timestamp: new Date("2025-11-10T14:20:00"),
    jawsVersion: "2024.2411.30",
    issuesFound: 15,
    criticalIssues: 5,
    status: "Fail",
    tester: "David Lee",
    assignedTo: {
      userId: "user-002",
      userName: "Emily Rodriguez",
      userGroup: "Development Team",
    },
    isSaved: false,
  },
  {
    id: 203,
    type: "jaws",
    url: "example.com/profile",
    scanDate: "Nov 8, 2025",
    timestamp: new Date("2025-11-08T09:15:00"),
    jawsVersion: "2024.2410.15",
    issuesFound: 3,
    criticalIssues: 0,
    status: "Pass",
    tester: "Abel",
    isSaved: false,
  },
  {
    id: 204,
    type: "jaws",
    url: "example.com/search",
    scanDate: "Nov 5, 2025",
    timestamp: new Date("2025-11-05T16:45:00"),
    jawsVersion: "2024.2411.30",
    issuesFound: 11,
    criticalIssues: 3,
    status: "Warning",
    tester: "Sarah Chen",
    assignedTo: {
      userId: "user-003",
      userName: "James Wilson",
      userGroup: "QA Team",
    },
    isSaved: true,
  },
  {
    id: 205,
    type: "jaws",
    url: "example.com/settings",
    scanDate: "Nov 2, 2025",
    timestamp: new Date("2025-11-02T13:30:00"),
    jawsVersion: "2024.2410.15",
    issuesFound: 6,
    criticalIssues: 1,
    status: "Warning",
    tester: "David Lee",
    isSaved: false,
  },
];

export function ReportsPage() {
  const [viewingReport, setViewingReport] = useState<number | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();

  // Get active tab from query params, default to "accessibility"
  const tabFromParams = searchParams.get("tab") || "accessibility";
  const [activeTab, setActiveTab] = useState(tabFromParams);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const dispatch = useAppDispatch();

  // Sync activeTab with query params on mount and when params change
  useEffect(() => {
    const tabFromQuery = searchParams.get("tab");
    if (tabFromQuery && tabFromQuery !== activeTab) {
      setActiveTab(tabFromQuery);
    } else if (!tabFromQuery) {
      // If no tab in params, set it to accessibility
      setSearchParams({ tab: "accessibility" }, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Update query params when tab changes
  const handleTabChange = (value: string) => {
    setActiveTab(value);
    setSearchParams({ tab: value });
  };

  // Get projects from Redux
  const { projects, isLoading: isLoadingProjects } = useAppSelector(
    (state) => state.projects
  );
  const { selectedProjectId: reduxSelectedProjectId } = useAppSelector(
    (state) => state.projects
  );

  // Project ID state - default to "all" for "All Projects"
  const [projectId, setProjectId] = useState<string>(
    reduxSelectedProjectId || "all"
  );

  // Note: Project selection is now handled by the dropdown onChange handler
  // Redux sync happens when user selects a specific project (not "all")

  // Check if any scan is running
  const hasRunningScans = (scans: Scan[]) => {
    if (!scans || scans.length === 0) return false;
    return scans.some(
      (scan) =>
        scan.status?.toLowerCase() === "running" ||
        scan.status?.toLowerCase() === "in_progress"
    );
  };

  // Fetch scans - either all scans or project-specific scans
  const {
    data: scans = [],
    isLoading: isLoadingScans,
    refetch: refetchScans,
  } = useQuery({
    queryKey: ["scans", projectId, "website"],
    queryFn: () => {
      if (projectId === "all") {
        return getAllScans();
      }
      return getScans(projectId, { scan_type: "website" });
    },
    enabled: activeTab === "accessibility",
    refetchOnMount: true,
    // Auto-refresh every 30 seconds if any scan is running
    refetchInterval: (query) => {
      const data = query.state.data as Scan[];
      if (data && hasRunningScans(data)) {
        return 30000; // 30 seconds
      }
      return false; // Don't auto-refresh if no running scans
    },
  });

  // Refetch scans when activeTab or projectId changes to "accessibility"
  useEffect(() => {
    if (activeTab === "accessibility") {
      refetchScans();
    }
  }, [activeTab, projectId, refetchScans]);

  // Accessibility reports state
  const [accessibilitySearchQuery, setAccessibilitySearchQuery] = useState("");
  const [wcagFilter, setWcagFilter] = useState("all");
  const [accessibilityStatusFilter, setAccessibilityStatusFilter] =
    useState("all");
  const [accessibilityAssignedFilter, setAccessibilityAssignedFilter] =
    useState("all");
  const [accessibilityUserFilter, setAccessibilityUserFilter] = useState("all");
  const [accessibilityCurrentPage, setAccessibilityCurrentPage] = useState(1);
  const [savedAccessibilityReports, setSavedAccessibilityReports] = useState<
    number[]
  >(accessibilityReports.filter((r) => r.isSaved).map((r) => r.id));

  // Compliance reports state
  const [complianceSearchQuery, setComplianceSearchQuery] = useState("");
  const [complianceTypeFilter, setComplianceTypeFilter] = useState("all");
  const [complianceStatusFilter, setComplianceStatusFilter] = useState("all");
  const [complianceAssignedFilter, setComplianceAssignedFilter] =
    useState("all");
  const [complianceUserFilter, setComplianceUserFilter] = useState("all");
  const [complianceCurrentPage, setComplianceCurrentPage] = useState(1);
  const [savedComplianceReports, setSavedComplianceReports] = useState<
    number[]
  >(complianceReports.filter((r) => r.isSaved).map((r) => r.id));

  // JAWS reports state
  const [jawsSearchQuery, setJawsSearchQuery] = useState("");
  const [jawsStatusFilter, setJawsStatusFilter] = useState("all");
  const [jawsAssignedFilter, setJawsAssignedFilter] = useState("all");
  const [jawsUserFilter, setJawsUserFilter] = useState("all");
  const [jawsCurrentPage, setJawsCurrentPage] = useState(1);
  const [savedJawsReports, setSavedJawsReports] = useState<number[]>(
    jawsReports.filter((r) => r.isSaved).map((r) => r.id)
  );

  const itemsPerPage = 10;

  // Get unique users and teams from accessibility reports
  const accessibilityUsersAndTeams = useMemo(() => {
    const users: string[] = [];
    const teams: string[] = [];

    accessibilityReports.forEach((report) => {
      if (report.assignedTo) {
        if (!users.includes(report.assignedTo.userName)) {
          users.push(report.assignedTo.userName);
        }
        if (
          report.assignedTo.userGroup &&
          !teams.includes(report.assignedTo.userGroup)
        ) {
          teams.push(report.assignedTo.userGroup);
        }
      }
    });

    return { users: users.sort(), teams: teams.sort() };
  }, []);

  // Get unique users and teams from compliance reports
  const complianceUsersAndTeams = useMemo(() => {
    const users: string[] = [];
    const teams: string[] = [];

    complianceReports.forEach((report) => {
      if (report.assignedTo) {
        if (!users.includes(report.assignedTo.userName)) {
          users.push(report.assignedTo.userName);
        }
        if (
          report.assignedTo.userGroup &&
          !teams.includes(report.assignedTo.userGroup)
        ) {
          teams.push(report.assignedTo.userGroup);
        }
      }
    });

    return { users: users.sort(), teams: teams.sort() };
  }, []);

  // Get unique users and teams from JAWS reports
  const jawsUsersAndTeams = useMemo(() => {
    const users: string[] = [];
    const teams: string[] = [];

    jawsReports.forEach((report) => {
      if (report.assignedTo) {
        if (!users.includes(report.assignedTo.userName)) {
          users.push(report.assignedTo.userName);
        }
        if (
          report.assignedTo.userGroup &&
          !teams.includes(report.assignedTo.userGroup)
        ) {
          teams.push(report.assignedTo.userGroup);
        }
      }
    });

    return { users: users.sort(), teams: teams.sort() };
  }, []);

  // If viewing a report, show the detail page
  if (viewingReport !== null) {
    return (
      <ReportDetailPage
        scanId={`scan-00${viewingReport}`}
        onBack={() => setViewingReport(null)}
      />
    );
  }

  // Filter scans (for Accessibility tab)
  const filteredScans = useMemo(() => {
    return scans.filter((scan) => {
      const matchesSearch = scan.target_url
        .toLowerCase()
        .includes(accessibilitySearchQuery.toLowerCase());
      const matchesStatus =
        accessibilityStatusFilter === "all" ||
        scan.status.toLowerCase() === accessibilityStatusFilter.toLowerCase();
      return matchesSearch && matchesStatus;
    });
  }, [scans, accessibilitySearchQuery, accessibilityStatusFilter]);

  // Filter accessibility reports
  const filteredAccessibilityReports = accessibilityReports.filter((report) => {
    const matchesSearch = report.url
      .toLowerCase()
      .includes(accessibilitySearchQuery.toLowerCase());
    const matchesWcag = wcagFilter === "all" || report.wcagLevel === wcagFilter;
    const matchesStatus =
      accessibilityStatusFilter === "all" ||
      report.status === accessibilityStatusFilter;
    const matchesAssigned =
      accessibilityAssignedFilter === "all" ||
      (accessibilityAssignedFilter === "assigned" && report.assignedTo) ||
      (accessibilityAssignedFilter === "unassigned" && !report.assignedTo);
    const matchesUser =
      accessibilityUserFilter === "all" ||
      (report.assignedTo &&
        (report.assignedTo.userName === accessibilityUserFilter ||
          report.assignedTo.userGroup === accessibilityUserFilter));
    return (
      matchesSearch &&
      matchesWcag &&
      matchesStatus &&
      matchesAssigned &&
      matchesUser
    );
  });

  // Filter compliance reports
  const filteredComplianceReports = complianceReports.filter((report) => {
    const matchesSearch =
      report.projectName
        .toLowerCase()
        .includes(complianceSearchQuery.toLowerCase()) ||
      report.reportTitle
        .toLowerCase()
        .includes(complianceSearchQuery.toLowerCase());
    const matchesType =
      complianceTypeFilter === "all" ||
      report.complianceType === complianceTypeFilter;
    const matchesStatus =
      complianceStatusFilter === "all" ||
      report.status === complianceStatusFilter;
    const matchesAssigned =
      complianceAssignedFilter === "all" ||
      (complianceAssignedFilter === "assigned" && report.assignedTo) ||
      (complianceAssignedFilter === "unassigned" && !report.assignedTo);
    const matchesUser =
      complianceUserFilter === "all" ||
      (report.assignedTo &&
        (report.assignedTo.userName === complianceUserFilter ||
          report.assignedTo.userGroup === complianceUserFilter));
    return (
      matchesSearch &&
      matchesType &&
      matchesStatus &&
      matchesAssigned &&
      matchesUser
    );
  });

  // Filter JAWS reports
  const filteredJawsReports = jawsReports.filter((report) => {
    const matchesSearch = report.url
      .toLowerCase()
      .includes(jawsSearchQuery.toLowerCase());
    const matchesStatus =
      jawsStatusFilter === "all" || report.status === jawsStatusFilter;
    const matchesAssigned =
      jawsAssignedFilter === "all" ||
      (jawsAssignedFilter === "assigned" && report.assignedTo) ||
      (jawsAssignedFilter === "unassigned" && !report.assignedTo);
    const matchesUser =
      jawsUserFilter === "all" ||
      (report.assignedTo &&
        (report.assignedTo.userName === jawsUserFilter ||
          report.assignedTo.userGroup === jawsUserFilter));
    return matchesSearch && matchesStatus && matchesAssigned && matchesUser;
  });

  // Pagination for accessibility reports
  const totalAccessibilityPages = Math.ceil(
    filteredAccessibilityReports.length / itemsPerPage
  );
  const accessibilityStartIndex = (accessibilityCurrentPage - 1) * itemsPerPage;
  const paginatedAccessibilityReports = filteredAccessibilityReports.slice(
    accessibilityStartIndex,
    accessibilityStartIndex + itemsPerPage
  );

  // Pagination for compliance reports
  const totalCompliancePages = Math.ceil(
    filteredComplianceReports.length / itemsPerPage
  );
  const complianceStartIndex = (complianceCurrentPage - 1) * itemsPerPage;
  const paginatedComplianceReports = filteredComplianceReports.slice(
    complianceStartIndex,
    complianceStartIndex + itemsPerPage
  );

  // Pagination for JAWS reports
  const totalJawsPages = Math.ceil(filteredJawsReports.length / itemsPerPage);
  const jawsStartIndex = (jawsCurrentPage - 1) * itemsPerPage;
  const paginatedJawsReports = filteredJawsReports.slice(
    jawsStartIndex,
    jawsStartIndex + itemsPerPage
  );

  // Saved reports
  const savedAccessibilityReportsList = accessibilityReports.filter((r) =>
    savedAccessibilityReports.includes(r.id)
  );
  const savedComplianceReportsList = complianceReports.filter((r) =>
    savedComplianceReports.includes(r.id)
  );
  const savedJawsReportsList = jawsReports.filter((r) =>
    savedJawsReports.includes(r.id)
  );

  // Handlers
  const handleExportAll = () => {
    showSuccessToast("Exporting all reports...");
  };

  const handleViewReport = (id: number) => {
    setViewingReport(id);
  };

  const handleDeleteReport = (id: number) => {
    showSuccessToast(`Report ${id} deleted successfully`);
  };

  const handleToggleSaveAccessibility = (id: number) => {
    setSavedAccessibilityReports((prev) =>
      prev.includes(id) ? prev.filter((rid) => rid !== id) : [...prev, id]
    );
    const isSaved = !savedAccessibilityReports.includes(id);
    showSuccessToast(isSaved ? "Report saved!" : "Report unsaved");
  };

  const handleToggleSaveCompliance = (id: number) => {
    setSavedComplianceReports((prev) =>
      prev.includes(id) ? prev.filter((rid) => rid !== id) : [...prev, id]
    );
    const isSaved = !savedComplianceReports.includes(id);
    showSuccessToast(isSaved ? "Report saved!" : "Report unsaved");
  };

  const handleToggleSaveJaws = (id: number) => {
    setSavedJawsReports((prev) =>
      prev.includes(id) ? prev.filter((rid) => rid !== id) : [...prev, id]
    );
    const isSaved = !savedJawsReports.includes(id);
    showSuccessToast(isSaved ? "Report saved!" : "Report unsaved");
  };

  // Prepare trend data (using accessibility reports for now)
  const trendData = [...accessibilityReports].reverse().map((report) => ({
    date: report.scanDate.split(",")[0],
    score: report.score,
    issues: report.issuesFound,
  }));

  // Calculate trend statistics
  const recentScans = accessibilityReports.slice(0, 5);
  const averageScore = Math.round(
    recentScans.reduce((acc, r) => acc + r.score, 0) / recentScans.length
  );
  const totalIssues = recentScans.reduce((acc, r) => acc + r.issuesFound, 0);
  const scoreTrend = recentScans[0].score - recentScans[4].score;
  const isImproving = scoreTrend > 0;

  const handleDownloadTrends = () => {
    showSuccessToast("Trend report downloaded successfully!");
  };

  // Format timestamp helper
  const formatTimestamp = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffHours < 24) {
      return `${diffHours} hour${diffHours !== 1 ? "s" : ""} ago`;
    } else if (diffDays < 7) {
      return `${diffDays} day${diffDays !== 1 ? "s" : ""} ago`;
    } else {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    }
  };

  // Get compliance badge config
  const getComplianceBadge = (type: "HIPAA" | "SOX" | "DCAA") => {
    switch (type) {
      case "HIPAA":
        return {
          icon: Shield,
          className:
            "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
        };
      case "SOX":
        return {
          icon: DollarSign,
          className:
            "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
        };
      case "DCAA":
        return {
          icon: Clock,
          className:
            "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
        };
    }
  };

  // Get risk level badge
  const getRiskBadge = (level: "Critical" | "High" | "Medium" | "Low") => {
    switch (level) {
      case "Critical":
        return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-0";
      case "High":
        return "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-0";
      case "Medium":
        return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 border-0";
      case "Low":
        return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-0";
    }
  };

  return (
    <>
      <Tabs
        value={activeTab}
        onValueChange={handleTabChange}
        className='w-full'
      >
        {/* Page Header */}
        <PageHeader
          title='Reports'
          description='View and analyze accessibility scan reports and compliance trends'
          tabs={
            <TabsList className='grid w-full grid-cols-1 lg:w-auto lg:inline-grid'>
              {/* Hidden tabs - only showing Accessibility for now */}
              {/* <TabsTrigger value='overview'>
                <Activity className='h-4 w-4 mr-2' />
                <span className='hidden sm:inline'>Overview</span>
                <span className='sm:hidden'>Overview</span>
              </TabsTrigger> */}
              <TabsTrigger value='accessibility'>
                <FileText className='h-4 w-4 mr-2' />
                <span className='hidden sm:inline'>Accessibility</span>
                <span className='sm:hidden'>Access.</span>
                {filteredScans.length > 0 && (
                  <Badge className='ml-2 rounded-full bg-brand-teal text-white hover:bg-brand-teal'>
                    {filteredScans.length}
                  </Badge>
                )}
              </TabsTrigger>
              {/* <TabsTrigger value='compliance'>
                <Shield className='h-4 w-4 mr-2' />
                <span className='hidden sm:inline'>Compliance</span>
                <span className='sm:hidden'>Comply.</span>
                <Badge className='ml-2 rounded-full bg-gray-300 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300'>
                  6
                </Badge>
            </TabsTrigger>
              <TabsTrigger value='jaws'>
                <Users className='h-4 w-4 mr-2' />
                <span className='hidden sm:inline'>JAWS Records</span>
                <span className='sm:hidden'>JAWS</span>
                <Badge className='ml-2 rounded-full bg-gray-300 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300'>
                  5
                </Badge>
            </TabsTrigger>
              <TabsTrigger value='saved'>
                <Star className='h-4 w-4 mr-2' />
                <span className='hidden sm:inline'>Saved</span>
                <span className='sm:hidden'>Saved</span>
                <Badge className='ml-2 rounded-full bg-gray-300 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300'>
                  8
                </Badge>
              </TabsTrigger> */}
            </TabsList>
          }
          // actions={
          //   <Button
          //     onClick={handleExportAll}
          //     variant='outline'
          //     className='border-brand-teal text-brand-teal hover:bg-brand-teal hover:text-white'
          //   >
          //     <Download className='h-4 w-4 mr-2' />
          //     Export All
          //   </Button>
          // }
        />

        {/* Main Content */}
        <div className='w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8'>
          {/* OVERVIEW TAB */}
          <TabsContent value='overview' className='space-y-6 mt-0 w-full'>
            {/* Trend Analysis & Progress Visualization */}
            <Card className='p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
              <div className='flex items-center justify-between mb-6'>
                <div className='flex items-center gap-2'>
                  <BarChart3 className='w-5 h-5 text-brand-blue' />
                  <h3 className='text-lg'>Progress Trends (Last 10 Scans)</h3>
                </div>
                <Button
                  onClick={handleDownloadTrends}
                  variant='outline'
                  className='border-brand-teal text-brand-teal hover:bg-brand-teal hover:text-white'
                >
                  <Download className='h-4 w-4 mr-2' />
                  Download Trend Report
                </Button>
              </div>

              {/* Stats Overview */}
              <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-4 sm:mb-6'>
                <Card className='p-3 sm:p-4 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20 border-brand-blue/20'>
                  <div className='flex items-center justify-between'>
                    <div>
                      <p className='text-sm text-muted-foreground mb-1'>
                        Avg Score (Last 5)
                      </p>
                      <p className='text-2xl'>{averageScore}%</p>
                    </div>
                    <BarChart3 className='w-8 h-8 text-brand-blue opacity-50' />
                  </div>
                </Card>

                <Card className='p-3 sm:p-4 bg-gradient-to-br from-orange-50 to-yellow-50 dark:from-orange-950/20 dark:to-yellow-950/20 border-orange-200/50'>
                  <div className='flex items-center justify-between'>
                    <div>
                      <p className='text-sm text-muted-foreground mb-1'>
                        Total Issues (Last 5)
                      </p>
                      <p className='text-2xl'>{totalIssues}</p>
                    </div>
                    <FileText className='w-8 h-8 text-orange-500 opacity-50' />
                  </div>
                </Card>

                <Card
                  className={`p-3 sm:p-4 ${
                    isImproving
                      ? "bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 border-green-200/50"
                      : "bg-gradient-to-br from-red-50 to-pink-50 dark:from-red-950/20 dark:to-pink-950/20 border-red-200/50"
                  }`}
                >
                  <div className='flex items-center justify-between'>
                    <div>
                      <p className='text-sm text-muted-foreground mb-1'>
                        Score Trend
                      </p>
                      <p
                        className={`text-2xl ${
                          isImproving ? "text-green-600" : "text-red-600"
                        }`}
                      >
                        {scoreTrend > 0 ? "+" : ""}
                        {scoreTrend}%
                      </p>
                    </div>
                    {isImproving ? (
                      <TrendingUp className='w-8 h-8 text-green-500 opacity-50' />
                    ) : (
                      <TrendingDown className='w-8 h-8 text-red-500 opacity-50' />
                    )}
                  </div>
                </Card>

                <Card className='p-3 sm:p-4 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 border-purple-200/50'>
                  <div className='flex items-center justify-between'>
                    <div>
                      <p className='text-sm text-muted-foreground mb-1'>
                        Status
                      </p>
                      <p
                        className={`text-lg ${
                          isImproving ? "text-green-600" : "text-red-600"
                        }`}
                      >
                        {isImproving ? "✓ Improving" : "⚠ Declining"}
                      </p>
                    </div>
                    {isImproving ? (
                      <CheckCircle2 className='w-8 h-8 text-green-500 opacity-50' />
                    ) : (
                      <AlertCircle className='w-8 h-8 text-orange-500 opacity-50' />
                    )}
                  </div>
                </Card>
              </div>

              {/* Charts */}
              <div className='grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6'>
                {/* Score Trend Line Chart */}
                <div>
                  <h4 className='text-sm font-medium mb-3 flex items-center gap-2'>
                    <LineChart className='w-4 h-4 text-brand-blue' />
                    Accessibility Score Over Time
                  </h4>
                  <ResponsiveContainer width='100%' height={250}>
                    <RechartsLineChart
                      data={trendData}
                      margin={{ top: 5, right: 20, left: -20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray='3 3' stroke='#e0e0e0' />
                      <XAxis
                        dataKey='date'
                        tick={{ fontSize: 12 }}
                        stroke='#666'
                      />
                      <YAxis
                        domain={[0, 100]}
                        tick={{ fontSize: 12 }}
                        stroke='#666'
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "rgba(255, 255, 255, 0.95)",
                          border: "1px solid #ccc",
                          borderRadius: "4px",
                        }}
                      />
                      <Line
                        type='monotone'
                        dataKey='score'
                        stroke='#0EA5E9'
                        strokeWidth={3}
                        dot={{ fill: "#0EA5E9", r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                    </RechartsLineChart>
                  </ResponsiveContainer>
                </div>

                {/* Issues Trend Area Chart */}
                <div>
                  <h4 className='text-sm font-medium mb-3 flex items-center gap-2'>
                    <BarChart3 className='w-4 h-4 text-orange-500' />
                    Issues Found Over Time
                  </h4>
                  <ResponsiveContainer width='100%' height={250}>
                    <AreaChart
                      data={trendData}
                      margin={{ top: 5, right: 20, left: -20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray='3 3' stroke='#e0e0e0' />
                      <XAxis
                        dataKey='date'
                        tick={{ fontSize: 12 }}
                        stroke='#666'
                      />
                      <YAxis tick={{ fontSize: 12 }} stroke='#666' />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "rgba(255, 255, 255, 0.95)",
                          border: "1px solid #ccc",
                          borderRadius: "4px",
                        }}
                      />
                      <Area
                        type='monotone'
                        dataKey='issues'
                        stroke='#F97316'
                        fill='rgba(249, 115, 22, 0.2)'
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Timeline View */}
              <div className='mt-6 pt-6 border-t'>
                <h4 className='text-sm font-medium mb-4 flex items-center gap-2'>
                  <Calendar className='w-4 h-4 text-brand-blue' />
                  Recent Scan Timeline
                </h4>
                <div className='space-y-2'>
                  {recentScans.map((scan, index) => (
                    <div
                      key={scan.id}
                      className='flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-900/50 hover:bg-gray-100 dark:hover:bg-gray-900 transition-colors'
                    >
                      <div className='flex-shrink-0 w-12 text-sm text-muted-foreground'>
                        {scan.scanDate.split(",")[0]}
                      </div>
                      <div className='flex-1'>
                        <div className='flex items-center gap-2 mb-1'>
                          <span className='text-sm truncate max-w-[200px]'>
                            {scan.url}
                          </span>
                          <Badge variant='outline' className='text-xs'>
                            {scan.wcagLevel}
                          </Badge>
                        </div>
                        <div className='w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2'>
                          <div
                            className={`h-2 rounded-full ${
                              scan.score >= 80
                                ? "bg-green-500"
                                : scan.score >= 60
                                ? "bg-orange-500"
                                : "bg-red-500"
                            }`}
                            style={{ width: `${scan.score}%` }}
                          />
                        </div>
                      </div>
                      <div className='flex-shrink-0 flex items-center gap-4'>
                        <div className='text-right'>
                          <div
                            className={`text-sm font-medium ${
                              scan.score >= 80
                                ? "text-green-600"
                                : scan.score >= 60
                                ? "text-orange-600"
                                : "text-red-600"
                            }`}
                          >
                            {scan.score}%
                          </div>
                          <div className='text-xs text-muted-foreground'>
                            {scan.issuesFound} issues
                          </div>
                        </div>
                        {index === 0 && (
                          <Badge className='bg-brand-blue text-white border-0 text-xs'>
                            Latest
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            {/* Combined Summary Statistics */}
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6'>
              <Card className='p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
                <div className='flex items-center gap-4'>
                  <div className='p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg'>
                    <FileText className='h-6 w-6 text-brand-blue' />
                  </div>
                  <div>
                    <p className='text-sm text-muted-foreground'>
                      Total Accessibility Reports
                    </p>
                    <p className='text-2xl'>{accessibilityReports.length}</p>
                  </div>
                </div>
              </Card>

              <Card className='p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
                <div className='flex items-center gap-4'>
                  <div className='p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg'>
                    <Shield className='h-6 w-6 text-purple-600' />
                  </div>
                  <div>
                    <p className='text-sm text-muted-foreground'>
                      Total Compliance Reports
                    </p>
                    <p className='text-2xl'>{complianceReports.length}</p>
                  </div>
                </div>
              </Card>

              <Card className='p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
                <div className='flex items-center gap-4'>
                  <div className='p-3 bg-orange-100 dark:bg-orange-900/30 rounded-lg'>
                    <Star className='h-6 w-6 text-orange-600' />
                  </div>
                  <div>
                    <p className='text-sm text-muted-foreground'>
                      Saved Reports
                    </p>
                    <p className='text-2xl'>
                      {savedAccessibilityReports.length +
                        savedComplianceReports.length}
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* ACCESSIBILITY REPORTS TAB - Website Scans */}
          <TabsContent value='accessibility' className='space-y-6 mt-0 w-full'>
            {/* Filters Bar - White Background Card */}
            <Card className='p-4 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
              <div className='flex flex-col lg:flex-row gap-3 items-stretch'>
                {/* Search Bar */}
                <div className='flex-1 min-w-0'>
                  <div className='relative flex items-center'>
                    <Search className='absolute left-3 h-4 w-4 text-gray-400 pointer-events-none' />
                    <Input
                      type='text'
                      placeholder='Search by URL...'
                      value={accessibilitySearchQuery}
                      onChange={(e) =>
                        setAccessibilitySearchQuery(e.target.value)
                      }
                      className='pl-10 w-full bg-white dark:bg-gray-950 border border-gray-300 dark:border-gray-700 rounded-md'
                    />
                  </div>
                </div>

                {/* Status Filter */}
                <Select
                  value={accessibilityStatusFilter}
                  onValueChange={setAccessibilityStatusFilter}
                >
                  <SelectTrigger className='w-full lg:w-[200px] bg-gray-100 dark:bg-gray-900 border border-gray-300 dark:border-gray-700'>
                    <Filter className='h-4 w-4 mr-2 text-gray-500 flex-shrink-0' />
                    <SelectValue placeholder='All Status' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='all'>All Status</SelectItem>
                    <SelectItem value='completed'>Completed</SelectItem>
                    <SelectItem value='running'>Running</SelectItem>
                    <SelectItem value='failed'>Failed</SelectItem>
                    <SelectItem value='pending'>Pending</SelectItem>
                  </SelectContent>
                </Select>

                {/* Project Filter */}
                <Select
                  value={projectId}
                  onValueChange={(value) => {
                    setProjectId(value);
                    if (value !== "all") {
                      dispatch(setSelectedProjectId(value));
                      localStorage.setItem(
                        "ablefield_last_scan_project_id",
                        value
                      );
                    } else {
                      dispatch(setSelectedProjectId(null));
                      localStorage.removeItem("ablefield_last_scan_project_id");
                    }
                  }}
                  disabled={isLoadingProjects}
                >
                  <SelectTrigger className='w-full lg:w-[240px] bg-gray-100 dark:bg-gray-900 border border-gray-300 dark:border-gray-700'>
                    <Users className='h-4 w-4 mr-2 text-gray-500 flex-shrink-0' />
                    <SelectValue
                      placeholder={
                        isLoadingProjects ? "Loading..." : "All Projects"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='all'>All Projects</SelectItem>
                    {projects && projects.length > 0 ? (
                      projects.map((project) => (
                        <SelectItem key={project.id} value={project.id}>
                          {project.name}
                        </SelectItem>
                      ))
                    ) : (
                      <SelectItem value='no-projects' disabled>
                        No projects available
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>

                {/* Refresh Button */}
                <Button
                  onClick={async () => {
                    setIsRefreshing(true);
                    await refetchScans();
                    setIsRefreshing(false);
                  }}
                  variant='outline'
                  className='w-full lg:w-auto bg-white dark:bg-gray-950 border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-900'
                  disabled={isLoadingScans || isRefreshing}
                >
                  <RefreshCw
                    className={`h-4 w-4 mr-2 ${
                      isLoadingScans || isRefreshing ? "animate-spin" : ""
                    }`}
                  />
                  <span className='hidden sm:inline'>Refresh</span>
                </Button>
              </div>
            </Card>

            {/* Results Summary */}
            <div className='text-sm text-gray-600 dark:text-gray-400'>
              Showing 1-{filteredScans.length} of {filteredScans.length} reports
            </div>

            {/* Scans Table */}
            <ScansTable
              scans={filteredScans}
              onRefreshScans={refetchScans}
              isLoading={isLoadingScans}
            />
          </TabsContent>

          {/* COMPLIANCE REPORTS TAB */}
          <TabsContent value='compliance' className='space-y-6 mt-0 w-full'>
            {/* Filters Bar */}
            <Card className='p-4 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
              <div className='flex flex-col lg:flex-row gap-4'>
                {/* Search */}
                <div className='flex-1'>
                  <div className='relative flex items-center'>
                    <Search className='absolute left-3 h-4 w-4 text-gray-400 pointer-events-none' />
                    <Input
                      type='text'
                      placeholder='Search by project or title...'
                      value={complianceSearchQuery}
                      onChange={(e) => setComplianceSearchQuery(e.target.value)}
                      className='pl-10'
                    />
                  </div>
                </div>

                {/* Compliance Type Filter */}
                <Select
                  value={complianceTypeFilter}
                  onValueChange={setComplianceTypeFilter}
                >
                  <SelectTrigger className='w-full lg:w-[180px]'>
                    <Filter className='h-4 w-4 mr-2' />
                    <SelectValue placeholder='Type' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='all'>All Types</SelectItem>
                    <SelectItem value='HIPAA'>HIPAA</SelectItem>
                    <SelectItem value='SOX'>SOX/ITGC</SelectItem>
                    <SelectItem value='DCAA'>DCAA</SelectItem>
                  </SelectContent>
                </Select>

                {/* Status Filter */}
                <Select
                  value={complianceStatusFilter}
                  onValueChange={setComplianceStatusFilter}
                >
                  <SelectTrigger className='w-full lg:w-[180px]'>
                    <Filter className='h-4 w-4 mr-2' />
                    <SelectValue placeholder='Status' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='all'>All Status</SelectItem>
                    <SelectItem value='Compliant'>Compliant</SelectItem>
                    <SelectItem value='Non-Compliant'>Non-Compliant</SelectItem>
                    <SelectItem value='In Progress'>In Progress</SelectItem>
                    <SelectItem value='Review Required'>
                      Review Required
                    </SelectItem>
                  </SelectContent>
                </Select>

                {/* Assigned To Filter */}
                <Select
                  value={complianceAssignedFilter}
                  onValueChange={setComplianceAssignedFilter}
                >
                  <SelectTrigger className='w-full lg:w-[180px]'>
                    <Filter className='h-4 w-4 mr-2' />
                    <SelectValue placeholder='Assigned To' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='all'>All</SelectItem>
                    <SelectItem value='assigned'>Assigned</SelectItem>
                    <SelectItem value='unassigned'>Unassigned</SelectItem>
                  </SelectContent>
                </Select>

                {/* User/Team Filter */}
                <Select
                  value={complianceUserFilter}
                  onValueChange={setComplianceUserFilter}
                >
                  <SelectTrigger className='w-full lg:w-[200px]'>
                    <Users className='h-4 w-4 mr-2' />
                    <SelectValue placeholder='User/Team' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='all'>All Users/Teams</SelectItem>
                    {complianceUsersAndTeams.users.length > 0 && (
                      <>
                        <SelectItem
                          value='users-header'
                          disabled
                          className='text-xs text-muted-foreground'
                        >
                          — Users —
                        </SelectItem>
                        {complianceUsersAndTeams.users.map((user) => (
                          <SelectItem key={user} value={user}>
                            {user}
                          </SelectItem>
                        ))}
                      </>
                    )}
                    {complianceUsersAndTeams.teams.length > 0 && (
                      <>
                        <SelectItem
                          value='teams-header'
                          disabled
                          className='text-xs text-muted-foreground'
                        >
                          — Teams —
                        </SelectItem>
                        {complianceUsersAndTeams.teams.map((team) => (
                          <SelectItem key={team} value={team}>
                            {team}
                          </SelectItem>
                        ))}
                      </>
                    )}
                  </SelectContent>
                </Select>
              </div>
            </Card>

            {/* Results Summary */}
            <div className='flex items-center justify-between'>
              <p className='text-sm text-gray-600 dark:text-gray-400'>
                Showing {complianceStartIndex + 1}-
                {Math.min(
                  complianceStartIndex + itemsPerPage,
                  filteredComplianceReports.length
                )}{" "}
                of {filteredComplianceReports.length} reports
              </p>
            </div>

            {/* Reports Table */}
            <Card className='border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
              <div className='overflow-x-auto px-3 py-2'>
                <Table>
                  <TableHeader>
                    <TableRow className='border-b border-gray-200 dark:border-[oklch(0.269_0_0)]'>
                      <TableHead>Type</TableHead>
                      <TableHead>Project</TableHead>
                      <TableHead>Report Date</TableHead>
                      <TableHead>Score</TableHead>
                      <TableHead>Findings</TableHead>
                      <TableHead>Risk Level</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Assigned To</TableHead>
                      <TableHead className='text-right'>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedComplianceReports.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={9}
                          className='text-center py-12 text-gray-500 dark:text-gray-400'
                        >
                          <div className='flex flex-col items-center gap-2'>
                            <Shield className='h-12 w-12 text-gray-300 dark:text-gray-600' />
                            <p>No compliance reports found</p>
                            <p className='text-sm'>
                              Try adjusting your filters or search query
                            </p>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      paginatedComplianceReports.map((report) => {
                        const badgeConfig = getComplianceBadge(
                          report.complianceType
                        );
                        const BadgeIcon = badgeConfig.icon;
                        return (
                          <TableRow
                            key={report.id}
                            className='border-b border-gray-100 dark:border-[oklch(0.269_0_0)] hover:bg-gray-50 dark:hover:bg-[oklch(0.269_0_0)]'
                          >
                            <TableCell>
                              <Badge
                                className={`text-xs ${badgeConfig.className} border-0`}
                              >
                                <BadgeIcon className='h-3 w-3 mr-1' />
                                {report.complianceType}
                              </Badge>
                            </TableCell>
                            <TableCell className='text-gray-900 dark:text-white'>
                              <div className='flex flex-col'>
                                <span>{report.projectName}</span>
                                <span className='text-xs text-muted-foreground truncate max-w-[200px]'>
                                  {report.reportTitle}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell className='text-gray-600 dark:text-gray-400'>
                              <div className='flex flex-col'>
                                <span>{report.reportDate}</span>
                                <span className='text-xs text-muted-foreground'>
                                  {formatTimestamp(report.timestamp)}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <span
                                className={`${
                                  report.complianceScore >= 90
                                    ? "text-green-600 dark:text-green-400"
                                    : report.complianceScore >= 75
                                    ? "text-orange-600 dark:text-orange-400"
                                    : "text-red-600 dark:text-red-400"
                                }`}
                              >
                                {report.complianceScore}%
                              </span>
                            </TableCell>
                            <TableCell className='text-gray-600 dark:text-gray-400'>
                              {report.findingsCount}
                            </TableCell>
                            <TableCell>
                              <Badge
                                className={`text-xs ${getRiskBadge(
                                  report.riskLevel
                                )}`}
                              >
                                {report.riskLevel}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant='outline' className='text-xs'>
                                {report.status}
                              </Badge>
                            </TableCell>
                            <TableCell className='text-gray-600 dark:text-gray-400'>
                              {report.assignedTo ? (
                                <div className='flex flex-col'>
                                  <span className='text-sm'>
                                    {report.assignedTo.userName}
                                  </span>
                                  {report.assignedTo.userGroup && (
                                    <span className='text-xs text-muted-foreground'>
                                      {report.assignedTo.userGroup}
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <span className='text-xs text-muted-foreground'>
                                  Unassigned
                                </span>
                              )}
                            </TableCell>
                            <TableCell className='text-right'>
                              <div className='flex items-center justify-end gap-2'>
                                <Button
                                  variant='ghost'
                                  size='sm'
                                  onClick={() =>
                                    handleToggleSaveCompliance(report.id)
                                  }
                                  className='h-8 w-8 p-0'
                                >
                                  {savedComplianceReports.includes(
                                    report.id
                                  ) ? (
                                    <Star className='h-4 w-4 fill-orange-500 text-orange-500' />
                                  ) : (
                                    <Star className='h-4 w-4' />
                                  )}
                                </Button>
                                <Button
                                  variant='ghost'
                                  size='sm'
                                  onClick={() => handleViewReport(report.id)}
                                  className='h-8 w-8 p-0'
                                >
                                  <Eye className='h-4 w-4' />
                                </Button>
                                <Button
                                  variant='ghost'
                                  size='sm'
                                  onClick={() => handleDeleteReport(report.id)}
                                  className='h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-red-50'
                                >
                                  <Trash2 className='h-4 w-4' />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            </Card>

            {/* Pagination */}
            {filteredComplianceReports.length > itemsPerPage && (
              <div className='flex items-center justify-between'>
                <p className='text-sm text-gray-600 dark:text-gray-400'>
                  Page {complianceCurrentPage} of {totalCompliancePages}
                </p>
                <div className='flex items-center gap-2'>
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={() =>
                      setComplianceCurrentPage((p) => Math.max(1, p - 1))
                    }
                    disabled={complianceCurrentPage === 1}
                  >
                    <ChevronLeft className='h-4 w-4 mr-1' />
                    Previous
                  </Button>
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={() =>
                      setComplianceCurrentPage((p) =>
                        Math.min(totalCompliancePages, p + 1)
                      )
                    }
                    disabled={complianceCurrentPage === totalCompliancePages}
                  >
                    Next
                    <ChevronRight className='h-4 w-4 ml-1' />
                  </Button>
                </div>
              </div>
            )}
          </TabsContent>

          {/* JAWS RECORDS TAB */}
          <TabsContent value='jaws' className='space-y-6 mt-0 w-full'>
            {/* Filters Bar */}
            <Card className='p-4 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
              <div className='flex flex-col lg:flex-row gap-4'>
                {/* Search */}
                <div className='flex-1'>
                  <div className='relative flex items-center'>
                    <Search className='absolute left-3 h-4 w-4 text-muted-foreground pointer-events-none' />
                    <Input
                      placeholder='Search by URL...'
                      value={jawsSearchQuery}
                      onChange={(e) => setJawsSearchQuery(e.target.value)}
                      className='pl-10 border-gray-200 dark:border-[oklch(0.269_0_0)]'
                    />
                  </div>
                </div>

                {/* Status Filter */}
                <Select
                  value={jawsStatusFilter}
                  onValueChange={setJawsStatusFilter}
                >
                  <SelectTrigger className='w-full lg:w-[180px] border-gray-200 dark:border-[oklch(0.269_0_0)]'>
                    <Filter className='h-4 w-4 mr-2' />
                    <SelectValue placeholder='Status' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='all'>All Status</SelectItem>
                    <SelectItem value='Pass'>Pass</SelectItem>
                    <SelectItem value='Warning'>Warning</SelectItem>
                    <SelectItem value='Fail'>Fail</SelectItem>
                  </SelectContent>
                </Select>

                {/* Assigned Filter */}
                <Select
                  value={jawsAssignedFilter}
                  onValueChange={setJawsAssignedFilter}
                >
                  <SelectTrigger className='w-full lg:w-[180px] border-gray-200 dark:border-[oklch(0.269_0_0)]'>
                    <SelectValue placeholder='Assignment' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='all'>All Reports</SelectItem>
                    <SelectItem value='assigned'>Assigned</SelectItem>
                    <SelectItem value='unassigned'>Unassigned</SelectItem>
                  </SelectContent>
                </Select>

                {/* User/Team Filter */}
                <Select
                  value={jawsUserFilter}
                  onValueChange={setJawsUserFilter}
                >
                  <SelectTrigger className='w-full lg:w-[180px] border-gray-200 dark:border-[oklch(0.269_0_0)]'>
                    <SelectValue placeholder='User/Team' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='all'>All Users/Teams</SelectItem>
                    {jawsUsersAndTeams.users.length > 0 && (
                      <>
                        <div className='px-2 py-1.5 text-xs font-semibold text-muted-foreground'>
                          Users
                        </div>
                        {jawsUsersAndTeams.users.map((user) => (
                          <SelectItem key={user} value={user}>
                            {user}
                          </SelectItem>
                        ))}
                      </>
                    )}
                    {jawsUsersAndTeams.teams.length > 0 && (
                      <>
                        <div className='px-2 py-1.5 text-xs font-semibold text-muted-foreground'>
                          Teams
                        </div>
                        {jawsUsersAndTeams.teams.map((team) => (
                          <SelectItem key={team} value={team}>
                            {team}
                          </SelectItem>
                        ))}
                      </>
                    )}
                  </SelectContent>
                </Select>
              </div>
            </Card>

            {/* Reports Table */}
            {filteredJawsReports.length === 0 ? (
              <Card className='p-12 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
                <div className='flex flex-col items-center gap-4 text-center'>
                  <div className='p-4 bg-gray-100 dark:bg-gray-800 rounded-full'>
                    <FileText className='h-12 w-12 text-gray-400' />
                  </div>
                  <div>
                    <h3 className='text-xl text-gray-900 dark:text-white mb-2'>
                      No JAWS reports found
                    </h3>
                    <p className='text-muted-foreground'>
                      {jawsSearchQuery ||
                      jawsStatusFilter !== "all" ||
                      jawsAssignedFilter !== "all" ||
                      jawsUserFilter !== "all"
                        ? "Try adjusting your filters"
                        : "Upload JAWS Inspect reports to get started"}
                    </p>
                  </div>
                </div>
              </Card>
            ) : (
              <div className='space-y-4'>
                <Card className='border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
                  <div className='overflow-x-auto px-3 py-2'>
                    <Table>
                      <TableHeader>
                        <TableRow className='border-b border-gray-200 dark:border-[oklch(0.269_0_0)]'>
                          <TableHead>URL</TableHead>
                          <TableHead>Scan Date</TableHead>
                          <TableHead>JAWS Version</TableHead>
                          <TableHead>Issues</TableHead>
                          <TableHead>Critical</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Tester</TableHead>
                          <TableHead>Assigned To</TableHead>
                          <TableHead className='text-right'>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {paginatedJawsReports.map((report) => (
                          <TableRow
                            key={report.id}
                            className='border-b border-gray-100 dark:border-[oklch(0.269_0_0)] hover:bg-gray-50 dark:hover:bg-[oklch(0.269_0_0)]'
                          >
                            <TableCell className='text-gray-900 dark:text-white max-w-[200px] truncate'>
                              {report.url}
                            </TableCell>
                            <TableCell className='text-gray-600 dark:text-gray-400'>
                              <div className='flex flex-col'>
                                <span>{report.scanDate}</span>
                                <span className='text-xs text-muted-foreground'>
                                  {formatTimestamp(report.timestamp)}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell className='text-gray-600 dark:text-gray-400 text-sm'>
                              {report.jawsVersion}
                            </TableCell>
                            <TableCell>
                              <span
                                className={`${
                                  report.issuesFound === 0
                                    ? "text-green-600 dark:text-green-400"
                                    : report.issuesFound < 10
                                    ? "text-orange-600 dark:text-orange-400"
                                    : "text-red-600 dark:text-red-400"
                                }`}
                              >
                                {report.issuesFound}
                              </span>
                            </TableCell>
                            <TableCell>
                              <span
                                className={`${
                                  report.criticalIssues === 0
                                    ? "text-green-600 dark:text-green-400"
                                    : report.criticalIssues < 3
                                    ? "text-orange-600 dark:text-orange-400"
                                    : "text-red-600 dark:text-red-400"
                                }`}
                              >
                                {report.criticalIssues}
                              </span>
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant={
                                  report.status === "Pass"
                                    ? "default"
                                    : report.status === "Warning"
                                    ? "secondary"
                                    : "destructive"
                                }
                                className='text-xs'
                              >
                                {report.status === "Pass" && (
                                  <CheckCircle2 className='h-3 w-3 mr-1' />
                                )}
                                {report.status === "Warning" && (
                                  <AlertCircle className='h-3 w-3 mr-1' />
                                )}
                                {report.status === "Fail" && (
                                  <AlertCircle className='h-3 w-3 mr-1' />
                                )}
                                {report.status}
                              </Badge>
                            </TableCell>
                            <TableCell className='text-gray-600 dark:text-gray-400'>
                              {report.tester}
                            </TableCell>
                            <TableCell className='text-gray-600 dark:text-gray-400'>
                              {report.assignedTo ? (
                                <div className='flex flex-col'>
                                  <span className='text-sm'>
                                    {report.assignedTo.userName}
                                  </span>
                                  {report.assignedTo.userGroup && (
                                    <span className='text-xs text-muted-foreground'>
                                      {report.assignedTo.userGroup}
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <span className='text-xs text-muted-foreground'>
                                  Unassigned
                                </span>
                              )}
                            </TableCell>
                            <TableCell className='text-right'>
                              <div className='flex items-center justify-end gap-2'>
                                <Button
                                  variant='ghost'
                                  size='sm'
                                  onClick={() =>
                                    handleToggleSaveJaws(report.id)
                                  }
                                  className='h-8 w-8 p-0'
                                  title={
                                    savedJawsReports.includes(report.id)
                                      ? "Unsave report"
                                      : "Save report"
                                  }
                                >
                                  <Star
                                    className={`h-4 w-4 ${
                                      savedJawsReports.includes(report.id)
                                        ? "fill-orange-500 text-orange-500"
                                        : ""
                                    }`}
                                  />
                                </Button>
                                <Button
                                  variant='ghost'
                                  size='sm'
                                  onClick={() => handleViewReport(report.id)}
                                  className='h-8 w-8 p-0'
                                >
                                  <Eye className='h-4 w-4' />
                                </Button>
                                <Button
                                  variant='ghost'
                                  size='sm'
                                  onClick={() => handleDeleteReport(report.id)}
                                  className='h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-red-50'
                                >
                                  <Trash2 className='h-4 w-4' />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </Card>

                {/* Pagination */}
                {totalJawsPages > 1 && (
                  <div className='flex items-center justify-between'>
                    <p className='text-sm text-muted-foreground'>
                      Showing {jawsStartIndex + 1} to{" "}
                      {Math.min(
                        jawsStartIndex + itemsPerPage,
                        filteredJawsReports.length
                      )}{" "}
                      of {filteredJawsReports.length} reports
                    </p>
                    <div className='flex items-center gap-2'>
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={() =>
                          setJawsCurrentPage((p) => Math.max(1, p - 1))
                        }
                        disabled={jawsCurrentPage === 1}
                        className='border-gray-200 dark:border-[oklch(0.269_0_0)]'
                      >
                        <ChevronLeft className='h-4 w-4' />
                      </Button>
                      <span className='text-sm text-gray-900 dark:text-white'>
                        Page {jawsCurrentPage} of {totalJawsPages}
                      </span>
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={() =>
                          setJawsCurrentPage((p) =>
                            Math.min(totalJawsPages, p + 1)
                          )
                        }
                        disabled={jawsCurrentPage === totalJawsPages}
                        className='border-gray-200 dark:border-[oklch(0.269_0_0)]'
                      >
                        <ChevronRight className='h-4 w-4' />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </TabsContent>

          {/* SAVED REPORTS TAB */}
          <TabsContent value='saved' className='space-y-6 mt-0 w-full'>
            {savedAccessibilityReports.length === 0 &&
            savedComplianceReports.length === 0 &&
            savedJawsReports.length === 0 ? (
              <Card className='p-12 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
                <div className='flex flex-col items-center gap-4 text-center'>
                  <div className='p-4 bg-gray-100 dark:bg-gray-800 rounded-full'>
                    <Star className='h-12 w-12 text-gray-400' />
                  </div>
                  <div>
                    <h3 className='text-lg font-medium mb-2'>
                      No Saved Reports
                    </h3>
                    <p className='text-sm text-muted-foreground max-w-md'>
                      Start saving reports by clicking the star icon on any
                      accessibility, compliance, or JAWS report. Saved reports
                      will appear here for quick access.
                    </p>
                  </div>
                </div>
              </Card>
            ) : (
              <div className='space-y-6'>
                {/* Saved Accessibility Reports */}
                {savedAccessibilityReportsList.length > 0 && (
                  <div className='space-y-4'>
                    <div className='flex items-center gap-2'>
                      <FileText className='h-5 w-5 text-brand-blue' />
                      <h3 className='text-lg'>Saved Accessibility Reports</h3>
                      <Badge variant='secondary' className='text-xs'>
                        {savedAccessibilityReportsList.length}
                      </Badge>
                    </div>

                    <Card className='border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
                      <div className='overflow-x-auto px-3 py-2'>
                        <Table>
                          <TableHeader>
                            <TableRow className='border-b border-gray-200 dark:border-[oklch(0.269_0_0)]'>
                              <TableHead>URL</TableHead>
                              <TableHead>Scan Date</TableHead>
                              <TableHead>WCAG Level</TableHead>
                              <TableHead>Score</TableHead>
                              <TableHead>Issues</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead>Assigned To</TableHead>
                              <TableHead className='text-right'>
                                Actions
                              </TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {savedAccessibilityReportsList.map(
                              (report, index) => (
                                <motion.tr
                                  key={report.id}
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: index * 0.05 }}
                                  className='border-b border-gray-100 dark:border-[oklch(0.269_0_0)] hover:bg-gray-50 dark:hover:bg-[oklch(0.269_0_0)]'
                                >
                                  <TableCell className='text-gray-900 dark:text-white max-w-[200px] truncate'>
                                    {report.url}
                                  </TableCell>
                                  <TableCell className='text-gray-600 dark:text-gray-400'>
                                    <div className='flex flex-col'>
                                      <span>{report.scanDate}</span>
                                      <span className='text-xs text-muted-foreground'>
                                        {formatTimestamp(report.timestamp)}
                                      </span>
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    <Badge
                                      variant='outline'
                                      className='text-xs'
                                    >
                                      {report.wcagLevel}
                                    </Badge>
                                  </TableCell>
                                  <TableCell>
                                    <span
                                      className={`${
                                        report.score >= 80
                                          ? "text-green-600 dark:text-green-400"
                                          : report.score >= 60
                                          ? "text-orange-600 dark:text-orange-400"
                                          : "text-red-600 dark:text-red-400"
                                      }`}
                                    >
                                      {report.score}%
                                    </span>
                                  </TableCell>
                                  <TableCell className='text-gray-600 dark:text-gray-400'>
                                    {report.issuesFound}
                                  </TableCell>
                                  <TableCell>
                                    <Badge
                                      variant={
                                        report.status === "Pass"
                                          ? "default"
                                          : report.status === "Warning"
                                          ? "secondary"
                                          : "destructive"
                                      }
                                      className='text-xs'
                                    >
                                      {report.status}
                                    </Badge>
                                  </TableCell>
                                  <TableCell className='text-gray-600 dark:text-gray-400'>
                                    {report.assignedTo ? (
                                      <div className='flex flex-col'>
                                        <span className='text-sm'>
                                          {report.assignedTo.userName}
                                        </span>
                                        {report.assignedTo.userGroup && (
                                          <span className='text-xs text-muted-foreground'>
                                            {report.assignedTo.userGroup}
                                          </span>
                                        )}
                                      </div>
                                    ) : (
                                      <span className='text-xs text-muted-foreground'>
                                        Unassigned
                                      </span>
                                    )}
                                  </TableCell>
                                  <TableCell className='text-right'>
                                    <div className='flex items-center justify-end gap-2'>
                                      <Button
                                        variant='ghost'
                                        size='sm'
                                        onClick={() =>
                                          handleToggleSaveAccessibility(
                                            report.id
                                          )
                                        }
                                        className='h-8 w-8 p-0'
                                        title='Unsave report'
                                      >
                                        <Star className='h-4 w-4 fill-orange-500 text-orange-500' />
                                      </Button>
                                      <Button
                                        variant='ghost'
                                        size='sm'
                                        onClick={() =>
                                          handleViewReport(report.id)
                                        }
                                        className='h-8 w-8 p-0'
                                      >
                                        <Eye className='h-4 w-4' />
                                      </Button>
                                      <Button
                                        variant='ghost'
                                        size='sm'
                                        onClick={() =>
                                          handleDeleteReport(report.id)
                                        }
                                        className='h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-red-50'
                                      >
                                        <Trash2 className='h-4 w-4' />
                                      </Button>
                                    </div>
                                  </TableCell>
                                </motion.tr>
                              )
                            )}
                          </TableBody>
                        </Table>
                      </div>
                    </Card>
                  </div>
                )}

                {/* Saved Compliance Reports */}
                {savedComplianceReportsList.length > 0 && (
                  <div className='space-y-4'>
                    <div className='flex items-center gap-2'>
                      <Shield className='h-5 w-5 text-purple-600' />
                      <h3 className='text-lg'>Saved Compliance Reports</h3>
                      <Badge variant='secondary' className='text-xs'>
                        {savedComplianceReportsList.length}
                      </Badge>
                    </div>

                    <Card className='border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
                      <div className='overflow-x-auto px-3 py-2'>
                        <Table>
                          <TableHeader>
                            <TableRow className='border-b border-gray-200 dark:border-[oklch(0.269_0_0)]'>
                              <TableHead>Type</TableHead>
                              <TableHead>Project</TableHead>
                              <TableHead>Report Date</TableHead>
                              <TableHead>Score</TableHead>
                              <TableHead>Findings</TableHead>
                              <TableHead>Risk Level</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead>Assigned To</TableHead>
                              <TableHead className='text-right'>
                                Actions
                              </TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {savedComplianceReportsList.map((report, index) => {
                              const badgeConfig = getComplianceBadge(
                                report.complianceType
                              );
                              const BadgeIcon = badgeConfig.icon;
                              return (
                                <motion.tr
                                  key={report.id}
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: index * 0.05 }}
                                  className='border-b border-gray-100 dark:border-[oklch(0.269_0_0)] hover:bg-gray-50 dark:hover:bg-[oklch(0.269_0_0)]'
                                >
                                  <TableCell>
                                    <Badge
                                      className={`text-xs ${badgeConfig.className} border-0`}
                                    >
                                      <BadgeIcon className='h-3 w-3 mr-1' />
                                      {report.complianceType}
                                    </Badge>
                                  </TableCell>
                                  <TableCell className='text-gray-900 dark:text-white'>
                                    <div className='flex flex-col'>
                                      <span>{report.projectName}</span>
                                      <span className='text-xs text-muted-foreground truncate max-w-[200px]'>
                                        {report.reportTitle}
                                      </span>
                                    </div>
                                  </TableCell>
                                  <TableCell className='text-gray-600 dark:text-gray-400'>
                                    <div className='flex flex-col'>
                                      <span>{report.reportDate}</span>
                                      <span className='text-xs text-muted-foreground'>
                                        {formatTimestamp(report.timestamp)}
                                      </span>
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    <span
                                      className={`${
                                        report.complianceScore >= 90
                                          ? "text-green-600 dark:text-green-400"
                                          : report.complianceScore >= 75
                                          ? "text-orange-600 dark:text-orange-400"
                                          : "text-red-600 dark:text-red-400"
                                      }`}
                                    >
                                      {report.complianceScore}%
                                    </span>
                                  </TableCell>
                                  <TableCell className='text-gray-600 dark:text-gray-400'>
                                    {report.findingsCount}
                                  </TableCell>
                                  <TableCell>
                                    <Badge
                                      className={`text-xs ${getRiskBadge(
                                        report.riskLevel
                                      )}`}
                                    >
                                      {report.riskLevel}
                                    </Badge>
                                  </TableCell>
                                  <TableCell>
                                    <Badge
                                      variant='outline'
                                      className='text-xs'
                                    >
                                      {report.status}
                                    </Badge>
                                  </TableCell>
                                  <TableCell className='text-gray-600 dark:text-gray-400'>
                                    {report.assignedTo ? (
                                      <div className='flex flex-col'>
                                        <span className='text-sm'>
                                          {report.assignedTo.userName}
                                        </span>
                                        {report.assignedTo.userGroup && (
                                          <span className='text-xs text-muted-foreground'>
                                            {report.assignedTo.userGroup}
                                          </span>
                                        )}
                                      </div>
                                    ) : (
                                      <span className='text-xs text-muted-foreground'>
                                        Unassigned
                                      </span>
                                    )}
                                  </TableCell>
                                  <TableCell className='text-right'>
                                    <div className='flex items-center justify-end gap-2'>
                                      <Button
                                        variant='ghost'
                                        size='sm'
                                        onClick={() =>
                                          handleToggleSaveCompliance(report.id)
                                        }
                                        className='h-8 w-8 p-0'
                                        title='Unsave report'
                                      >
                                        <Star className='h-4 w-4 fill-orange-500 text-orange-500' />
                                      </Button>
                                      <Button
                                        variant='ghost'
                                        size='sm'
                                        onClick={() =>
                                          handleViewReport(report.id)
                                        }
                                        className='h-8 w-8 p-0'
                                      >
                                        <Eye className='h-4 w-4' />
                                      </Button>
                                      <Button
                                        variant='ghost'
                                        size='sm'
                                        onClick={() =>
                                          handleDeleteReport(report.id)
                                        }
                                        className='h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-red-50'
                                      >
                                        <Trash2 className='h-4 w-4' />
                                      </Button>
                                    </div>
                                  </TableCell>
                                </motion.tr>
                              );
                            })}
                          </TableBody>
                        </Table>
                      </div>
                    </Card>
                  </div>
                )}

                {/* Saved JAWS Reports */}
                {savedJawsReportsList.length > 0 && (
                  <div className='space-y-4'>
                    <div className='flex items-center gap-2'>
                      <Users className='h-5 w-5 text-brand-teal' />
                      <h3 className='text-lg'>Saved JAWS Reports</h3>
                      <Badge variant='secondary' className='text-xs'>
                        {savedJawsReportsList.length}
                      </Badge>
                    </div>

                    <Card className='border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
                      <div className='overflow-x-auto px-3 py-2'>
                        <Table>
                          <TableHeader>
                            <TableRow className='border-b border-gray-200 dark:border-[oklch(0.269_0_0)]'>
                              <TableHead>URL</TableHead>
                              <TableHead>Scan Date</TableHead>
                              <TableHead>JAWS Version</TableHead>
                              <TableHead>Issues</TableHead>
                              <TableHead>Critical</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead>Tester</TableHead>
                              <TableHead>Assigned To</TableHead>
                              <TableHead className='text-right'>
                                Actions
                              </TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {savedJawsReportsList.map((report) => (
                              <TableRow
                                key={report.id}
                                className='border-b border-gray-100 dark:border-[oklch(0.269_0_0)] hover:bg-gray-50 dark:hover:bg-[oklch(0.269_0_0)]'
                              >
                                <TableCell className='text-gray-900 dark:text-white max-w-[200px] truncate'>
                                  {report.url}
                                </TableCell>
                                <TableCell className='text-gray-600 dark:text-gray-400'>
                                  <div className='flex flex-col'>
                                    <span>{report.scanDate}</span>
                                    <span className='text-xs text-muted-foreground'>
                                      {formatTimestamp(report.timestamp)}
                                    </span>
                                  </div>
                                </TableCell>
                                <TableCell className='text-gray-600 dark:text-gray-400 text-sm'>
                                  {report.jawsVersion}
                                </TableCell>
                                <TableCell>
                                  <span
                                    className={`${
                                      report.issuesFound === 0
                                        ? "text-green-600 dark:text-green-400"
                                        : report.issuesFound < 10
                                        ? "text-orange-600 dark:text-orange-400"
                                        : "text-red-600 dark:text-red-400"
                                    }`}
                                  >
                                    {report.issuesFound}
                                  </span>
                                </TableCell>
                                <TableCell>
                                  <span
                                    className={`${
                                      report.criticalIssues === 0
                                        ? "text-green-600 dark:text-green-400"
                                        : report.criticalIssues < 3
                                        ? "text-orange-600 dark:text-orange-400"
                                        : "text-red-600 dark:text-red-400"
                                    }`}
                                  >
                                    {report.criticalIssues}
                                  </span>
                                </TableCell>
                                <TableCell>
                                  <Badge
                                    variant={
                                      report.status === "Pass"
                                        ? "default"
                                        : report.status === "Warning"
                                        ? "secondary"
                                        : "destructive"
                                    }
                                    className='text-xs'
                                  >
                                    {report.status}
                                  </Badge>
                                </TableCell>
                                <TableCell className='text-gray-600 dark:text-gray-400'>
                                  {report.tester}
                                </TableCell>
                                <TableCell className='text-gray-600 dark:text-gray-400'>
                                  {report.assignedTo ? (
                                    <div className='flex flex-col'>
                                      <span className='text-sm'>
                                        {report.assignedTo.userName}
                                      </span>
                                      {report.assignedTo.userGroup && (
                                        <span className='text-xs text-muted-foreground'>
                                          {report.assignedTo.userGroup}
                                        </span>
                                      )}
                                    </div>
                                  ) : (
                                    <span className='text-xs text-muted-foreground'>
                                      Unassigned
                                    </span>
                                  )}
                                </TableCell>
                                <TableCell className='text-right'>
                                  <div className='flex items-center justify-end gap-2'>
                                    <Button
                                      variant='ghost'
                                      size='sm'
                                      onClick={() =>
                                        handleToggleSaveJaws(report.id)
                                      }
                                      className='h-8 w-8 p-0'
                                      title='Unsave report'
                                    >
                                      <Star className='h-4 w-4 fill-orange-500 text-orange-500' />
                                    </Button>
                                    <Button
                                      variant='ghost'
                                      size='sm'
                                      onClick={() =>
                                        handleViewReport(report.id)
                                      }
                                      className='h-8 w-8 p-0'
                                    >
                                      <Eye className='h-4 w-4' />
                                    </Button>
                                    <Button
                                      variant='ghost'
                                      size='sm'
                                      onClick={() =>
                                        handleDeleteReport(report.id)
                                      }
                                      className='h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-red-50'
                                    >
                                      <Trash2 className='h-4 w-4' />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </Card>
                  </div>
                )}
              </div>
            )}
          </TabsContent>
        </div>
      </Tabs>
    </>
  );
}
