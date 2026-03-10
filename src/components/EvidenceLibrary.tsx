import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "react-router-dom";
import { useAppSelector } from "../store/hooks";
import { useUser } from "../lib/user-context";
import {
  getPagePermissions,
  primaryRoleDisplayToUserRole,
} from "../lib/role-permissions";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { DeleteConfirmationModal } from "./ui/DeleteConfirmationModal";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import {
  Upload,
  Search,
  FileText,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Trash2,
  Filter,
  Calendar,
  User,
  Tag,
  Eye,
} from "lucide-react";
import { motion } from "motion/react";
import {
  showSuccessToast,
  showErrorToast,
  showLoadingToast,
  dismissToast,
} from "../lib/toast-notifications";
import {
  uploadManualEvidence,
  ManualEvidenceUploadResponse,
  analyzeEvidence,
  getManualEvidenceList,
  ManualEvidenceItem,
  deleteManualEvidence,
  getManualEvidenceDetails,
  ManualEvidenceDetailsResponse,
} from "../lib/api/healthcare";
import {
  uploadSoxEvidence,
  SoxEvidenceUploadResponse,
  analyzeSoxEvidence,
  getSoxEvidenceList,
  SoxEvidenceItem,
  deleteSoxEvidence,
  getSoxEvidenceDetails,
  SoxEvidenceDetailsResponse,
  type SoxAnalysisData,
} from "../lib/api/sox";
import {
  uploadDcaaEvidence,
  DcaaEvidenceUploadResponse,
  analyzeDcaaEvidence,
  getDcaaEvidenceList,
  DcaaEvidenceItem,
  deleteDcaaEvidence,
  getDcaaEvidenceDetails,
  DcaaEvidenceDetailsResponse,
} from "../lib/api/dcaa";
import { useConnectorData, extractCreatedByUserIds } from "../hooks/useConnectorData";
import { X } from "lucide-react";

interface EvidenceItem {
  id: string;
  evidenceId?: number; // API ID for manual evidence (used for delete/view operations)
  title: string;
  originalFilename?: string;
  category: string;
  controlMapping: string;
  uploadedDate: string;
  uploadedBy: string;
  source: "manual" | "auto-sync";
  validationStatus: "pass" | "partial" | "fail" | "pending";
  fileType: string;
  fileSize: string;
  connectorSource?: string;
}

interface EvidenceLibraryProps {
  moduleType: "healthcare" | "financial" | "workforce";
  onValidateEvidence?: (evidenceId: string) => void;
}

const mockEvidence: Record<string, EvidenceItem[]> = {
  healthcare: [
    {
      id: "EV-2024-001234",
      title: "Q4 2024 Access Audit Logs - Epic EHR",
      category: "Technical Safeguards",
      controlMapping: "164.308(a)(1)(ii)(D) - Access Audit Logs",
      uploadedDate: "Nov 5, 2024 9:45 AM",
      uploadedBy: "John Smith",
      source: "auto-sync",
      validationStatus: "pass",
      fileType: "CSV",
      fileSize: "2.3 MB",
      connectorSource: "Epic EHR",
    },
    {
      id: "EV-2024-001235",
      title: "AWS S3 Bucket Configuration Export",
      category: "Technical Safeguards",
      controlMapping: "164.312(e)(2)(i) - Encryption of ePHI",
      uploadedDate: "Nov 5, 2024 8:20 AM",
      uploadedBy: "Auto-sync",
      source: "auto-sync",
      validationStatus: "fail",
      fileType: "JSON",
      fileSize: "450 KB",
      connectorSource: "AWS",
    },
    {
      id: "EV-2024-001236",
      title: "Vendor BAA - HealthTech Labs",
      category: "Administrative Safeguards",
      controlMapping: "164.308(b)(1) - Business Associate Contracts",
      uploadedDate: "Nov 3, 2024 2:15 PM",
      uploadedBy: "Sarah Chen",
      source: "manual",
      validationStatus: "pass",
      fileType: "PDF",
      fileSize: "1.2 MB",
    },
    {
      id: "EV-2024-001237",
      title: "Disaster Recovery Plan v3.2",
      category: "Administrative Safeguards",
      controlMapping: "164.308(a)(7)(i) - Contingency Plan",
      uploadedDate: "Nov 2, 2024 11:30 AM",
      uploadedBy: "Maria Garcia",
      source: "manual",
      validationStatus: "partial",
      fileType: "DOCX",
      fileSize: "890 KB",
    },
  ],
  financial: [
    {
      id: "EV-SOX-004567",
      title: "Change Ticket CHG-2024-1234 - Payment Module",
      category: "Change Management",
      controlMapping: "ITGC-CM-03 - Production Change Approval",
      uploadedDate: "Nov 5, 2024 10:15 AM",
      uploadedBy: "Auto-sync",
      source: "auto-sync",
      validationStatus: "partial",
      fileType: "JSON",
      fileSize: "125 KB",
      connectorSource: "Jira",
    },
    {
      id: "EV-SOX-004568",
      title: "Okta User Role Export - Monthly",
      category: "Access Controls",
      controlMapping: "ITGC-AC-07 - Segregation of Duties",
      uploadedDate: "Nov 5, 2024 2:00 AM",
      uploadedBy: "Auto-sync",
      source: "auto-sync",
      validationStatus: "fail",
      fileType: "CSV",
      fileSize: "3.2 MB",
      connectorSource: "Okta",
    },
    {
      id: "EV-SOX-004569",
      title: "Salesforce SOC 2 Type II Report",
      category: "Vendor Assurance",
      controlMapping: "ITGC-VA-01 - Vendor SOC Reports",
      uploadedDate: "Nov 1, 2024 4:30 PM",
      uploadedBy: "John Doe",
      source: "manual",
      validationStatus: "pass",
      fileType: "PDF",
      fileSize: "4.5 MB",
    },
  ],
  workforce: [
    {
      id: "EV-DCAA-012345",
      title: "Time Entry - John Smith - Week of 11/4/2024",
      category: "Labor Charging",
      controlMapping: "FAR 31.201-2(d) - Contemporaneous Recording",
      uploadedDate: "Nov 5, 2024 9:45 AM",
      uploadedBy: "Auto-sync",
      source: "auto-sync",
      validationStatus: "partial",
      fileType: "JSON",
      fileSize: "45 KB",
      connectorSource: "Deltek Costpoint",
    },
    {
      id: "EV-DCAA-012346",
      title: "QuickBooks G&A Cost Pool Detail - Q3 2024",
      category: "Indirect Costs",
      controlMapping: "FAR 31.203 - Indirect Cost Segregation",
      uploadedDate: "Nov 4, 2024 3:20 PM",
      uploadedBy: "Auto-sync",
      source: "auto-sync",
      validationStatus: "fail",
      fileType: "CSV",
      fileSize: "890 KB",
      connectorSource: "QuickBooks",
    },
    {
      id: "EV-DCAA-012347",
      title: "Labor Charging Policy v2.0",
      category: "System Adequacy",
      controlMapping: "DCAA-SA-02 - Documented Procedures",
      uploadedDate: "Oct 28, 2024 1:45 PM",
      uploadedBy: "Sarah Johnson",
      source: "manual",
      validationStatus: "pass",
      fileType: "PDF",
      fileSize: "1.1 MB",
    },
  ],
};

export function EvidenceLibrary({
  moduleType,
  onValidateEvidence,
}: EvidenceLibraryProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isDragging, setIsDragging] = useState(false);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);

  const location = useLocation();
  const { primaryRole } = useUser();
  const roleKey = primaryRoleDisplayToUserRole(primaryRole ?? null) ?? "teamMember";
  const compliancePath =
    moduleType === "healthcare"
      ? "/compliance/healthcare"
      : moduleType === "financial"
        ? "/compliance/financials"
        : "/compliance/workforce";
  const pagePerms = getPagePermissions(compliancePath, roleKey);

  // Get user info from Redux to get actual org_id and user_id
  const userInfo = useAppSelector((state) => state.user.userInfo);
  const companyMembership = userInfo?.company_memberships?.[0];
  const orgId = companyMembership?.id || companyMembership?.company_id || "";
  const currentUserId = userInfo?.id || "";

  // For org-level connectors, compliance APIs need created_by_user.user_id from get connected connectors response
  const { data: connectorData } = useConnectorData();
  const createdByUserIds = connectorData ? extractCreatedByUserIds(connectorData) : {};
  const userId =
    moduleType === "workforce"
      ? createdByUserIds["peoplesoft-dcaa"] ?? currentUserId
      : moduleType === "financial"
        ? createdByUserIds["peoplesoft-oracle"] ?? currentUserId
        : currentUserId;

  // Manual evidence upload state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResponse, setUploadResponse] = useState<
    | ManualEvidenceUploadResponse
    | SoxEvidenceUploadResponse
    | DcaaEvidenceUploadResponse
    | null
  >(null);
  const [showRunValidation, setShowRunValidation] = useState(false);
  const [isValidating, setIsValidating] = useState(false);

  // Evidence details dialog state
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [evidenceDetails, setEvidenceDetails] = useState<
    | ManualEvidenceDetailsResponse
    | SoxEvidenceDetailsResponse
    | DcaaEvidenceDetailsResponse
    | null
  >(null);

  // Delete confirmation dialog state
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [evidenceToDelete, setEvidenceToDelete] = useState<{
    id: string;
    title: string;
    evidenceId: number | null;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch manual evidence list for healthcare module
  const {
    data: manualEvidenceList,
    refetch: refetchManualEvidence,
    isLoading: isLoadingManualEvidence,
  } = useQuery({
    queryKey: ["manualEvidenceList", orgId, moduleType],
    queryFn: () => getManualEvidenceList(orgId),
    enabled: moduleType === "healthcare" && !!orgId,
    staleTime: 30000, // 30 seconds
  });

  // Fetch SOX evidence list for financial module
  const {
    data: soxEvidenceList,
    refetch: refetchSoxEvidence,
    isLoading: isLoadingSoxEvidence,
  } = useQuery({
    queryKey: ["soxEvidenceList", orgId, userId, moduleType],
    queryFn: () => getSoxEvidenceList(orgId, userId),
    enabled: moduleType === "financial" && !!orgId && !!userId,
    staleTime: 30000, // 30 seconds
  });

  // Fetch DCAA evidence list for workforce module (GET /api/dcaa/evidence/view/all)
  const {
    data: dcaaEvidenceList,
    refetch: refetchDcaaEvidence,
    isLoading: isLoadingDcaaEvidence,
  } = useQuery({
    queryKey: ["dcaaEvidenceList", orgId, userId, moduleType],
    queryFn: () => getDcaaEvidenceList(orgId, userId),
    enabled: moduleType === "workforce" && !!orgId && !!userId,
    staleTime: 30000, // 30 seconds
  });

  // Convert manual evidence to EvidenceItem format for healthcare module
  const manualEvidenceItems: EvidenceItem[] =
    manualEvidenceList?.map((item: ManualEvidenceItem) => {
      // Map compliance_status to validationStatus
      let validationStatus: "pass" | "partial" | "fail" | "pending" = "pending";
      if (item.compliance_status === "COMPLIANT") {
        validationStatus = "pass";
      } else if (item.compliance_status === "PARTIALLY_COMPLIANT") {
        validationStatus = "partial";
      } else if (item.compliance_status === "NON_COMPLIANT") {
        validationStatus = "fail";
      }

      // Format uploaded date
      const uploadedDate = new Date(item.upload_timestamp).toLocaleString(
        "en-US",
        {
          month: "short",
          day: "numeric",
          year: "numeric",
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        }
      );

      // Control Mapping: use applicable_control_names from API when available
      const controlMapping =
        item.applicable_control_names?.length &&
        Array.isArray(item.applicable_control_names)
          ? item.applicable_control_names.join(", ")
          : item.document_type || "Manual Evidence Upload";

      return {
        id: `EV-MANUAL-${item.id}`,
        evidenceId: item.id, // Store the actual API ID for delete/view operations
        title: item.filename,
        originalFilename: item.original_filename || item.filename,
        category: item.document_type || "Manual Upload",
        controlMapping,
        uploadedDate: uploadedDate,
        uploadedBy: "User",
        source: "manual" as const,
        validationStatus: validationStatus,
        fileType: item.file_type?.toUpperCase() || "CSV",
        fileSize: "N/A",
      };
    }) || [];

  // Convert SOX evidence to EvidenceItem format for financial module
  const soxEvidenceItems: EvidenceItem[] =
    soxEvidenceList?.map((item: SoxEvidenceItem) => {
      // Map compliance_status to validationStatus
      let validationStatus: "pass" | "partial" | "fail" | "pending" = "pending";
      if (item.compliance_status === "COMPLIANT") {
        validationStatus = "pass";
      } else if (
        item.compliance_status === "PARTIAL" ||
        item.compliance_status === "PARTIALLY_COMPLIANT"
      ) {
        validationStatus = "partial";
      } else if (item.compliance_status === "NON_COMPLIANT") {
        validationStatus = "fail";
      }

      // Format uploaded date
      const uploadedDate = new Date(item.upload_timestamp).toLocaleString(
        "en-US",
        {
          month: "short",
          day: "numeric",
          year: "numeric",
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        }
      );

      // Control Mapping: use applicable_control_names from API when available
      const controlMapping =
        item.applicable_control_names?.length &&
        Array.isArray(item.applicable_control_names)
          ? item.applicable_control_names.join(", ")
          : item.document_type || "Manual Evidence Upload";

      return {
        id: `EV-SOX-${item.id}`,
        evidenceId: item.id, // Store the actual API ID for delete/view operations
        title: item.filename,
        originalFilename: item.original_filename || item.filename,
        category: item.document_type || "Manual Upload",
        controlMapping,
        uploadedDate: uploadedDate,
        uploadedBy: "User",
        source: "manual" as const,
        validationStatus: validationStatus,
        fileType: item.file_type?.toUpperCase() || "CSV",
        fileSize: "N/A",
      };
    }) || [];

  // Convert DCAA evidence to EvidenceItem format for workforce module
  const dcaaEvidenceItems: EvidenceItem[] =
    dcaaEvidenceList?.map((item: DcaaEvidenceItem) => {
      // Map compliance_status to validationStatus
      let validationStatus: "pass" | "partial" | "fail" | "pending" = "pending";
      if (item.compliance_status === "COMPLIANT") {
        validationStatus = "pass";
      } else if (
        item.compliance_status === "PARTIAL" ||
        item.compliance_status === "PARTIALLY_COMPLIANT"
      ) {
        validationStatus = "partial";
      } else if (item.compliance_status === "NON_COMPLIANT") {
        validationStatus = "fail";
      }

      // Format uploaded date
      const uploadedDate = new Date(item.upload_timestamp).toLocaleString(
        "en-US",
        {
          month: "short",
          day: "numeric",
          year: "numeric",
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        }
      );

      // Control Mapping: use applicable_control_names from API when available
      const controlMapping =
        item.applicable_control_names?.length &&
        Array.isArray(item.applicable_control_names)
          ? item.applicable_control_names.join(", ")
          : item.document_type || "Manual Evidence Upload";

      return {
        id: `EV-DCAA-${item.id}`,
        evidenceId: item.id, // Store the actual API ID for delete/view operations
        title: item.filename,
        originalFilename: item.original_filename || item.filename,
        category: item.document_type || "Manual Upload",
        controlMapping,
        uploadedDate: uploadedDate,
        uploadedBy: "User",
        source: "manual" as const,
        validationStatus: validationStatus,
        fileType: item.file_type?.toUpperCase() || "CSV",
        fileSize: "N/A",
      };
    }) || [];

  // Use API data based on module type
  const evidence =
    moduleType === "healthcare"
      ? manualEvidenceItems
      : moduleType === "financial"
      ? soxEvidenceItems
      : moduleType === "workforce"
      ? dcaaEvidenceItems
      : mockEvidence[moduleType] || [];

  // Get unique categories for the current module
  const categories = Array.from(new Set(evidence.map((item) => item.category)));

  // Filter evidence based on search and filters
  const filteredEvidence = evidence.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.controlMapping.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      categoryFilter === "all" || item.category === categoryFilter;
    const matchesStatus =
      statusFilter === "all" || item.validationStatus === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setSelectedFile(files[0]);
    }
  };

  const handleFileRemove = () => {
    setSelectedFile(null);
  };

  const handleUploadManualEvidence = async () => {
    if (!selectedFile) {
      showErrorToast("Please select a file to upload");
      return;
    }

    if (
      moduleType !== "healthcare" &&
      moduleType !== "financial" &&
      moduleType !== "workforce"
    ) {
      showErrorToast(
        "Manual evidence upload is only available for healthcare, financial, and workforce modules"
      );
      return;
    }

    setIsUploading(true);
    const loadingToastId = showLoadingToast("Uploading evidence...");

    try {
      // Use actual org_id and user_id from Redux store
      let response:
        | ManualEvidenceUploadResponse
        | SoxEvidenceUploadResponse
        | DcaaEvidenceUploadResponse
        | null = null;

      if (moduleType === "healthcare") {
        response = await uploadManualEvidence(
          selectedFile,
          orgId, // org_id - from user's company membership
          userId // user_id - from user info
        );
      } else if (moduleType === "financial") {
        response = await uploadSoxEvidence(
          selectedFile,
          orgId, // org_id - from user's company membership
          userId // user_id - from user info
        );
      } else if (moduleType === "workforce") {
        response = await uploadDcaaEvidence(
          selectedFile,
          orgId, // org_id - from user's company membership
          userId // user_id - from user info
        );
      }

      dismissToast(loadingToastId);
      setUploadResponse(response);
      setShowRunValidation(true);
      showSuccessToast(response?.message || "Evidence uploaded successfully");

      // Refetch evidence list to show the new upload
      if (moduleType === "healthcare") {
        refetchManualEvidence();
      } else if (moduleType === "workforce") {
        refetchDcaaEvidence();
      }
      // Note: Financial module does not auto-refetch after upload
    } catch (error: any) {
      dismissToast(loadingToastId);
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to upload evidence";
      showErrorToast(errorMessage);
      console.error("Error uploading evidence:", error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleRunValidation = async () => {
    if (!uploadResponse) {
      showErrorToast("No upload response found. Please upload evidence first.");
      return;
    }

    setIsValidating(true);
    const loadingToastId = showLoadingToast("Analyzing evidence...");

    try {
      let evidenceItem:
        | ManualEvidenceItem
        | SoxEvidenceItem
        | DcaaEvidenceItem
        | undefined;
      let uploadId: number | undefined;

      // For healthcare, get upload_id from the uploads list by matching filename
      // For financial, use upload_id directly from the upload response
      // For workforce (DCAA), get upload_id from the uploads list by matching filename
      if (moduleType === "healthcare") {
        const uploadsListResult = await refetchManualEvidence();
        const uploadsList = uploadsListResult.data || [];
        evidenceItem = uploadsList.find(
          (item: ManualEvidenceItem) =>
            item.filename === uploadResponse.filename
        );
        uploadId = evidenceItem?.id;
      } else if (moduleType === "financial") {
        // For financial module, use upload_id from the response without fetching list
        uploadId = (uploadResponse as any).upload_id;
        if (uploadId) {
          // Create a minimal evidence item for later use
          evidenceItem = {
            id: uploadId,
            filename: uploadResponse.filename,
            evidence_type: uploadResponse.evidence_type,
            file_type: uploadResponse.file_type,
            org_id: orgId,
            user_id: userId,
            upload_timestamp: uploadResponse.upload_timestamp,
            original_filename: uploadResponse.original_filename,
          } as SoxEvidenceItem;
        }
      } else if (moduleType === "workforce") {
        const uploadsListResult = await refetchDcaaEvidence();
        const uploadsList = uploadsListResult.data || [];
        evidenceItem = uploadsList.find(
          (item: DcaaEvidenceItem) =>
            item.filename === uploadResponse.filename
        );
        uploadId = evidenceItem?.id;
      }

      if (!uploadId) {
        dismissToast(loadingToastId);
        showErrorToast("Upload ID not found. Please try uploading again.");
        setUploadDialogOpen(false);
        setSelectedFile(null);
        setUploadResponse(null);
        setShowRunValidation(false);
        return;
      }

      // Call analyze API with upload_id
      // Use actual org_id and user_id from Redux store
      let analyzeResponse;
      if (moduleType === "healthcare") {
        analyzeResponse = await analyzeEvidence(
          uploadId, // upload_id from the uploads list
          orgId, // org_id - from user's company membership
          userId // user_id - from user info
        );
      } else if (moduleType === "financial") {
        analyzeResponse = await analyzeSoxEvidence(
          uploadId, // upload_id from the upload response
          orgId // org_id - from user's company membership
        );
      } else if (moduleType === "workforce") {
        analyzeResponse = await analyzeDcaaEvidence(
          uploadId, // upload_id from the uploads list
          orgId // org_id - from user's company membership
        );
      }

      dismissToast(loadingToastId);

      if (analyzeResponse?.success) {
        showSuccessToast(
          analyzeResponse.message || "Evidence analyzed successfully"
        );

        // Refetch the evidence list after successful analysis
        if (moduleType === "healthcare") {
          await refetchManualEvidence();
        } else if (moduleType === "financial") {
          await refetchSoxEvidence();
        } else if (moduleType === "workforce") {
          await refetchDcaaEvidence();
        }

        // For healthcare, refetch the list to get the updated evidence with latest status
        // For financial, directly fetch details without refetching the entire list
        // For workforce, refetch the list to get the updated evidence with latest status
        let updatedEvidenceItem:
          | ManualEvidenceItem
          | SoxEvidenceItem
          | DcaaEvidenceItem
          | undefined;

        if (moduleType === "healthcare") {
          const updatedListResult = await refetchManualEvidence();
          const updatedList = updatedListResult.data || [];
          updatedEvidenceItem = updatedList.find(
            (item: ManualEvidenceItem) => item.id === uploadId
          );
        } else if (moduleType === "financial") {
          // For financial module, use the existing evidenceItem without refetching
          updatedEvidenceItem = evidenceItem;
        } else if (moduleType === "workforce") {
          const updatedListResult = await refetchDcaaEvidence();
          const updatedList = updatedListResult.data || [];
          updatedEvidenceItem = updatedList.find(
            (item: DcaaEvidenceItem) => item.id === uploadId
          );
        }

        if (uploadId) {
          // Fetch the details and show the dialog
          const detailsLoadingToastId = showLoadingToast(
            "Loading analysis results..."
          );
          try {
            let details:
              | ManualEvidenceDetailsResponse
              | SoxEvidenceDetailsResponse
              | DcaaEvidenceDetailsResponse;

            if (moduleType === "healthcare") {
              details = await getManualEvidenceDetails(uploadId, orgId);
            } else if (moduleType === "financial") {
              details = await getSoxEvidenceDetails(uploadId, orgId);
            } else if (moduleType === "workforce") {
              details = await getDcaaEvidenceDetails(uploadId, orgId);
            } else {
              throw new Error("Unsupported module type");
            }

            dismissToast(detailsLoadingToastId);

            // Set details and open the view results dialog
            setEvidenceDetails(details);
            setDetailsDialogOpen(true);

            // Close upload dialog and reset state
            setUploadDialogOpen(false);
            setSelectedFile(null);
            setUploadResponse(null);
            setShowRunValidation(false);
          } catch (error: any) {
            dismissToast(detailsLoadingToastId);
            const errorMessage =
              error?.response?.data?.message ||
              error?.message ||
              "Failed to load analysis results";
            showErrorToast(errorMessage);
            console.error("Error loading analysis results:", error);

            // Still close upload dialog even if details fetch fails
            setUploadDialogOpen(false);
            setSelectedFile(null);
            setUploadResponse(null);
            setShowRunValidation(false);
          }
        } else {
          // If evidence not found in list, close upload dialog
          setUploadDialogOpen(false);
          setSelectedFile(null);
          setUploadResponse(null);
          setShowRunValidation(false);
          showErrorToast(
            "Evidence not found in list. Please refresh and try again."
          );
        }
      } else {
        showErrorToast(
          analyzeResponse?.message || "Failed to analyze evidence"
        );
      }
    } catch (error: any) {
      dismissToast(loadingToastId);
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to analyze evidence";
      showErrorToast(errorMessage);
      console.error("Error analyzing evidence:", error);
    } finally {
      setIsValidating(false);
    }
  };

  const handleDialogClose = (open: boolean) => {
    setUploadDialogOpen(open);
    if (!open) {
      // Reset state when dialog closes
      setSelectedFile(null);
      setUploadResponse(null);
      setShowRunValidation(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer) e.dataTransfer.dropEffect = "copy";
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      setSelectedFile(files[0]);
    }
  };

  const handleDeleteClick = (id: string, title: string) => {
    // Extract evidenceId from the id string (format: EV-MANUAL-{evidenceId} or EV-SOX-{evidenceId} or EV-DCAA-{evidenceId})
    const evidenceIdMatch =
      id.match(/EV-MANUAL-(\d+)/) ||
      id.match(/EV-SOX-(\d+)/) ||
      id.match(/EV-DCAA-(\d+)/);
    const evidenceId = evidenceIdMatch ? parseInt(evidenceIdMatch[1]) : null;

    // Set evidence to delete and open confirmation dialog
    setEvidenceToDelete({ id, title, evidenceId });
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!evidenceToDelete) return;

    const { id, title, evidenceId } = evidenceToDelete;

    // For healthcare, financial, and workforce modules, call the respective delete API
    if (
      (moduleType === "healthcare" ||
        moduleType === "financial" ||
        moduleType === "workforce") &&
      evidenceId
    ) {
      setIsDeleting(true);
      const loadingToastId = showLoadingToast("Deleting evidence...");
      try {
        if (moduleType === "healthcare") {
          await deleteManualEvidence(evidenceId, orgId);
        } else if (moduleType === "financial") {
          await deleteSoxEvidence(evidenceId, orgId);
        } else if (moduleType === "workforce") {
          await deleteDcaaEvidence(evidenceId, orgId);
        }

        dismissToast(loadingToastId);
        showSuccessToast(`Deleted: ${title}`);

        // Refetch the list to update the UI
        if (moduleType === "healthcare") {
          refetchManualEvidence();
        } else if (moduleType === "financial") {
          refetchSoxEvidence();
        } else if (moduleType === "workforce") {
          refetchDcaaEvidence();
        }

        // Close confirmation dialog
        setDeleteConfirmOpen(false);
        setEvidenceToDelete(null);
      } catch (error: any) {
        dismissToast(loadingToastId);
        const errorMessage =
          error?.response?.data?.message ||
          error?.message ||
          "Failed to delete evidence";
        showErrorToast(errorMessage);
        console.error("Error deleting evidence:", error);
      } finally {
        setIsDeleting(false);
      }
    } else {
      // For other modules, just show success (mock behavior)
      showSuccessToast(`Deleted: ${title}`);
      setDeleteConfirmOpen(false);
      setEvidenceToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteConfirmOpen(false);
    setEvidenceToDelete(null);
  };

  const handleViewEvidenceDetails = async (id: string) => {
    // Extract evidenceId from the id string (format: EV-MANUAL-{evidenceId} or EV-SOX-{evidenceId} or EV-DCAA-{evidenceId})
    const evidenceIdMatch =
      id.match(/EV-MANUAL-(\d+)/) ||
      id.match(/EV-SOX-(\d+)/) ||
      id.match(/EV-DCAA-(\d+)/);
    const evidenceId = evidenceIdMatch ? parseInt(evidenceIdMatch[1]) : null;

    // For healthcare, financial, and workforce modules, fetch and show details
    if (
      (moduleType === "healthcare" ||
        moduleType === "financial" ||
        moduleType === "workforce") &&
      evidenceId
    ) {
      const loadingToastId = showLoadingToast("Loading evidence details...");
      try {
        let details:
          | ManualEvidenceDetailsResponse
          | SoxEvidenceDetailsResponse
          | DcaaEvidenceDetailsResponse;

        if (moduleType === "healthcare") {
          details = await getManualEvidenceDetails(evidenceId, orgId);
        } else if (moduleType === "financial") {
          details = await getSoxEvidenceDetails(evidenceId, orgId);
        } else if (moduleType === "workforce") {
          details = await getDcaaEvidenceDetails(evidenceId, orgId);
        } else {
          throw new Error("Unsupported module type");
        }

        dismissToast(loadingToastId);

        // Set details and open dialog
        setEvidenceDetails(details);
        setDetailsDialogOpen(true);
      } catch (error: any) {
        dismissToast(loadingToastId);
        const errorMessage =
          error?.response?.data?.message ||
          error?.message ||
          "Failed to load evidence details";
        showErrorToast(errorMessage);
        console.error("Error loading evidence details:", error);
      }
    } else {
      showSuccessToast("Viewing evidence details...");
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pass":
        return <CheckCircle2 className='w-4 h-4 text-green-600' />;
      case "partial":
        return <AlertTriangle className='w-4 h-4 text-yellow-600' />;
      case "fail":
        return <XCircle className='w-4 h-4 text-red-600' />;
      default:
        return <FileText className='w-4 h-4 text-gray-400' />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pass":
        return (
          <Badge className='bg-green-100 text-green-700 border-0 text-xs'>
            ✓ Validated
          </Badge>
        );
      case "partial":
        return (
          <Badge className='bg-yellow-100 text-yellow-700 border-0 text-xs'>
            ⚠ Partial Pass
          </Badge>
        );
      case "fail":
        return (
          <Badge className='bg-red-100 text-red-700 border-0 text-xs'>
            ✗ Failed
          </Badge>
        );
      default:
        return (
          <Badge className='bg-gray-100 text-gray-700 border-0 text-xs'>
            Pending
          </Badge>
        );
    }
  };

  // Calculate stats
  const totalEvidence = evidence.length;
  const passedEvidence = evidence.filter(
    (e) => e.validationStatus === "pass"
  ).length;
  const failedEvidence = evidence.filter(
    (e) => e.validationStatus === "fail"
  ).length;
  const partialEvidence = evidence.filter(
    (e) => e.validationStatus === "partial"
  ).length;

  return (
    <div className='space-y-6'>
      {/* Stats Cards */}
      <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
        <Card className='p-4'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-sm text-muted-foreground'>Total Evidence</p>
              <p className='text-2xl mt-1'>{totalEvidence}</p>
            </div>
            <div className='w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center'>
              <FileText className='w-5 h-5 text-blue-600' />
            </div>
          </div>
        </Card>

        <Card className='p-4'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-sm text-muted-foreground'>Validated</p>
              <p className='text-2xl mt-1 text-green-600'>{passedEvidence}</p>
            </div>
            <div className='w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center'>
              <CheckCircle2 className='w-5 h-5 text-green-600' />
            </div>
          </div>
        </Card>

        <Card className='p-4'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-sm text-muted-foreground'>Partial Pass</p>
              <p className='text-2xl mt-1 text-yellow-600'>{partialEvidence}</p>
            </div>
            <div className='w-10 h-10 rounded-full bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center'>
              <AlertTriangle className='w-5 h-5 text-yellow-600' />
            </div>
          </div>
        </Card>

        <Card className='p-4'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-sm text-muted-foreground'>Failed</p>
              <p className='text-2xl mt-1 text-red-600'>{failedEvidence}</p>
            </div>
            <div className='w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center'>
              <XCircle className='w-5 h-5 text-red-600' />
            </div>
          </div>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card className='p-6'>
        <div className='flex flex-col md:flex-row gap-4'>
          <div className='flex-1'>
            <div className='relative'>
              <Search className='absolute left-3 top-3/4 -translate-y-1/2 mt-[-1px] w-4 h-4 text-muted-foreground' />
              <Input
                placeholder='Search evidence by title or control mapping...'
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className='pl-10'
              />
            </div>
          </div>

          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className='w-full md:w-[15rem]'>
              <div className='flex items-center gap-2'>
                <Tag className='w-4 h-4' />
                <SelectValue placeholder='All Categories' />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>All Categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className='w-full md:w-[10rem]'>
              <div className='flex items-center gap-2'>
                <Filter className='w-4 h-4' />
                <SelectValue placeholder='All Status' />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>All Status</SelectItem>
              <SelectItem value='pass'>Validated</SelectItem>
              <SelectItem value='partial'>Partial Pass</SelectItem>
              <SelectItem value='fail'>Failed</SelectItem>
              <SelectItem value='pending'>Pending</SelectItem>
            </SelectContent>
          </Select>

          {pagePerms.canCreate && (
            <Button
              onClick={() => setUploadDialogOpen(true)}
              className='bg-brand-blue hover:bg-brand-blue/90 text-white w-full md:w-auto'
            >
              <Upload className='w-4 h-4' />
            </Button>
          )}
        </div>
      </Card>

      {/* Upload Dialog */}
      <Dialog open={uploadDialogOpen} onOpenChange={handleDialogClose}>
        <DialogContent className='sm:max-w-2xl'>
          <DialogHeader>
            <DialogTitle>Upload Evidence Documents</DialogTitle>
            <DialogDescription>
              {moduleType === "healthcare"
                ? "Upload manual evidence for HIPAA compliance"
                : moduleType === "financial"
                ? "Upload audit logging evidence for SOX compliance"
                : moduleType === "workforce"
                ? "Upload manual evidence for DCAA compliance"
                : "Upload compliance evidence documents to your library"}
            </DialogDescription>
          </DialogHeader>

          <Card
            className={`p-8 border-2 border-dashed transition-colors ${
              isDragging
                ? "border-brand-blue bg-brand-blue/5"
                : "border-gray-300 dark:border-gray-700"
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div className='flex flex-col items-center justify-center text-center space-y-4'>
              <div className='w-16 h-16 rounded-full bg-brand-blue/10 flex items-center justify-center'>
                <Upload className='w-8 h-8 text-brand-blue' />
              </div>
              <div>
                <h3 className='text-lg mb-2'>Upload Evidence Documents</h3>
                <p className='text-sm text-muted-foreground mb-4'>
                  Drag and drop files here or click to browse
                </p>
                <input
                  type='file'
                  id='evidence-upload'
                  onChange={handleFileUpload}
                  className='hidden'
                  accept={
                    moduleType === "healthcare" ||
                    moduleType === "financial" ||
                    moduleType === "workforce"
                      ? ".csv,.pdf,.docx"
                      : undefined
                  }
                />
                <label htmlFor='evidence-upload'>
                  <Button
                    type='button'
                    className='bg-brand-blue hover:bg-brand-blue/90 text-white'
                    onClick={() =>
                      document.getElementById("evidence-upload")?.click()
                    }
                    disabled={isUploading}
                  >
                    <Upload className='w-4 h-4 mr-2' />
                    {selectedFile ? selectedFile.name : "Choose File"}
                  </Button>
                </label>
                {selectedFile && (
                  <div className='mt-2 flex items-center justify-center gap-2'>
                    <span className='text-sm text-muted-foreground'>
                      {selectedFile.name}
                    </span>
                    <Button
                      type='button'
                      variant='ghost'
                      size='sm'
                      onClick={handleFileRemove}
                      className='h-6 w-6 p-0'
                    >
                      <X className='w-4 h-4' />
                    </Button>
                  </div>
                )}
              </div>
              <p className='text-xs text-muted-foreground'>
                Supported formats:{" "}
                {moduleType === "healthcare" ||
                moduleType === "financial" ||
                moduleType === "workforce"
                  ? "CSV, PDF, DOCX"
                  : "PDF, DOCX, CSV, JSON, Excel"}{" "}
                • Max size: 50 MB per file
              </p>
            </div>
          </Card>

          {/* Success Message - Show above buttons */}
          {(moduleType === "healthcare" ||
            moduleType === "financial" ||
            moduleType === "workforce") &&
            uploadResponse && (
              <div className='mt-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg'>
                <p className='text-sm text-green-800 dark:text-green-200 font-medium'>
                  {uploadResponse.message}
                </p>
                {uploadResponse.note && (
                  <p className='text-xs text-green-600 dark:text-green-300 mt-1'>
                    {uploadResponse.note}
                  </p>
                )}
              </div>
            )}

          {/* Upload Button and Run Validation Button (hidden for auditor view-only) */}
          {pagePerms.canCreate &&
            (moduleType === "healthcare" ||
              moduleType === "financial" ||
              moduleType === "workforce") && (
              <div className='flex justify-end gap-2 mt-4'>
                <Button
                  variant='outline'
                  onClick={() => handleDialogClose(false)}
                  disabled={isUploading}
                >
                  Cancel
                </Button>
                {!showRunValidation ? (
                  <Button
                    onClick={handleUploadManualEvidence}
                    disabled={isUploading || !selectedFile}
                    className='bg-brand-blue hover:bg-brand-blue/90 text-white'
                  >
                    {isUploading ? "Uploading..." : "Upload"}
                  </Button>
                ) : (
                  <Button
                    onClick={handleRunValidation}
                    disabled={isValidating}
                    className='bg-brand-blue hover:bg-brand-blue/90 text-white'
                  >
                    {isValidating ? (
                      <>
                        <div className='w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2' />
                        Validating...
                      </>
                    ) : (
                      "Run Validation"
                    )}
                  </Button>
                )}
              </div>
            )}
        </DialogContent>
      </Dialog>

      {/* Evidence Table - min-width so table grows with content; overflow-x-auto for small screens */}
      <Card>
        <div className='overflow-x-auto'>
          <Table className='min-w-[900px] table-auto'>
            <TableHeader>
              <TableRow>
                <TableHead className='min-w-[180px]'>Evidence Item</TableHead>
                <TableHead className='min-w-[100px]'>Category</TableHead>
                <TableHead className='min-w-[280px]'>Control Mapping</TableHead>
                <TableHead className='min-w-[90px]'>Source</TableHead>
                <TableHead className='min-w-[120px]'>Uploaded</TableHead>
                <TableHead className='min-w-[90px]'>Status</TableHead>
                <TableHead className='text-right min-w-[120px]'>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEvidence.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className='text-center py-8 text-muted-foreground'
                  >
                    No evidence items found. Upload documents or connect
                    integrations to get started.
                  </TableCell>
                </TableRow>
              ) : (
                filteredEvidence.map((item) => (
                  <motion.tr
                    key={item.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className='border-b'
                  >
                    <TableCell>
                      <div className='flex items-start gap-3'>
                        {getStatusIcon(item.validationStatus)}
                        <div>
                          <p className='font-medium'>
                            {item.originalFilename || item.title}
                          </p>
                          <p className='text-xs text-muted-foreground'>
                            {item.id} • {item.fileType} • {item.fileSize}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant='outline' className='text-xs'>
                        {item.category}
                      </Badge>
                    </TableCell>
                    <TableCell className='align-top whitespace-normal break-words min-w-[280px]'>
                      <div className='flex flex-wrap gap-1.5'>
                        {item.controlMapping.includes(", ")
                          ? item.controlMapping.split(", ").map((name, idx) => (
                              <Badge
                                key={idx}
                                variant='secondary'
                                className='text-xs font-normal py-0.5 px-2 whitespace-normal text-left'
                                title={name}
                              >
                                {name}
                              </Badge>
                            ))
                          : (
                              <span className='text-sm break-words'>{item.controlMapping}</span>
                            )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {item.source === "auto-sync" ? (
                        <div>
                          <Badge className='bg-blue-100 text-blue-700 border-0 text-xs'>
                            Auto-Sync
                          </Badge>
                          {item.connectorSource && (
                            <p className='text-xs text-muted-foreground mt-1'>
                              {item.connectorSource}
                            </p>
                          )}
                        </div>
                      ) : (
                        <Badge className='bg-gray-100 text-gray-700 border-0 text-xs'>
                          Manual Upload
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                        <Calendar className='w-3 h-3' />
                        <p className='text-xs'>{item.uploadedDate}</p>
                      </div>
                      <div className='flex items-center gap-2 text-xs text-muted-foreground mt-1'>
                        <User className='w-3 h-3' />
                        {item.uploadedBy}
                      </div>
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(item.validationStatus)}
                    </TableCell>
                    <TableCell className='text-right'>
                      <div className='flex items-center justify-end gap-2'>
                        <Button
                          size='sm'
                          variant='ghost'
                          onClick={() => handleViewEvidenceDetails(item.id)}
                          title='View Details'
                          className='text-brand-blue hover:text-brand-blue/90'
                        >
                          <Eye className='w-4 h-4 mr-1' />
                          View
                        </Button>
                        {pagePerms.canEdit &&
                          item.validationStatus !== "pass" &&
                          onValidateEvidence && (
                            <Button
                              size='sm'
                              variant='ghost'
                              onClick={() => onValidateEvidence(item.id)}
                              className='text-brand-blue hover:text-brand-blue/90'
                            >
                              Re-validate
                            </Button>
                          )}
                        {pagePerms.canDelete && (
                          <Button
                            size='sm'
                            variant='ghost'
                            onClick={() => handleDeleteClick(item.id, item.title)}
                            className='text-red-600 hover:text-red-700'
                          >
                            <Trash2 className='w-4 h-4' />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </motion.tr>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Results Summary */}
      {filteredEvidence.length > 0 && (
        <div className='flex items-center justify-between text-sm text-muted-foreground'>
          <p>
            Showing {filteredEvidence.length} of {totalEvidence} evidence items
          </p>
          <p>
            Last auto-sync: 2 hours ago •{" "}
            <button className='text-brand-blue hover:underline'>
              Sync now
            </button>
          </p>
        </div>
      )}

      {/* Evidence Details Dialog */}
      <Dialog open={detailsDialogOpen} onOpenChange={setDetailsDialogOpen}>
        <DialogContent className='sm:max-w-4xl max-h-[90vh] overflow-y-auto'>
          <DialogHeader>
            <DialogTitle>Evidence Analysis Details</DialogTitle>
            <DialogDescription>
              {evidenceDetails?.upload?.filename || "Evidence Details"}
            </DialogDescription>
          </DialogHeader>

          {evidenceDetails?.upload?.analysis_data && (
            <div className='space-y-6 mt-4'>
              {/* Document meta (finance: document type, evidence type, filename, analyzed at) */}
              {(evidenceDetails.upload.analysis_data.document_type_detected ||
                evidenceDetails.upload.analysis_data.evidence_type ||
                (moduleType === "financial" &&
                  ((evidenceDetails.upload as Record<string, unknown>)
                    .original_filename ||
                    (evidenceDetails.upload as Record<string, unknown>)
                      .analyzed_at))) && (
                <Card className='p-4'>
                  <h3 className='text-lg font-semibold mb-3'>Document Info</h3>
                  <div className='grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm'>
                    {evidenceDetails.upload.analysis_data
                      .document_type_detected && (
                      <div>
                        <span className='text-muted-foreground'>
                          Document Type:
                        </span>{" "}
                        {
                          evidenceDetails.upload.analysis_data
                            .document_type_detected
                        }
                      </div>
                    )}
                    {evidenceDetails.upload.analysis_data.evidence_type && (
                      <div>
                        <span className='text-muted-foreground'>
                          Evidence Type:
                        </span>{" "}
                        {evidenceDetails.upload.analysis_data.evidence_type}
                      </div>
                    )}
                    {moduleType === "financial" &&
                      Boolean(
                        (evidenceDetails.upload as Record<string, unknown>)
                          .original_filename
                      ) && (
                        <div>
                          <span className='text-muted-foreground'>
                            Original Filename:
                          </span>{" "}
                          {String(
                            (evidenceDetails.upload as Record<string, unknown>)
                              .original_filename ?? ""
                          )}
                        </div>
                      )}
                    {moduleType === "financial" &&
                      Boolean(
                        (evidenceDetails.upload as Record<string, unknown>)
                          .analyzed_at
                      ) && (
                        <div>
                          <span className='text-muted-foreground'>
                            Analyzed At:
                          </span>{" "}
                          {new Date(
                            String(
                              (evidenceDetails.upload as Record<string, unknown>)
                                .analyzed_at ?? ""
                            )
                          ).toLocaleString()}
                        </div>
                      )}
                  </div>
                </Card>
              )}

              {/* Summary Section */}
              <Card className='p-4'>
                <h3 className='text-lg font-semibold mb-3'>Summary</h3>
                <p className='text-sm text-muted-foreground'>
                  {evidenceDetails.upload.analysis_data.summary}
                </p>
                <div className='flex items-center gap-4 mt-3 flex-wrap'>
                  <div>
                    <span className='text-xs text-muted-foreground'>
                      Compliance Status:
                    </span>
                    <Badge
                      className={`ml-2 ${
                        evidenceDetails.upload.analysis_data
                          .compliance_status === "COMPLIANT"
                          ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                          : evidenceDetails.upload.analysis_data
                                .compliance_status === "PARTIAL" ||
                              evidenceDetails.upload.analysis_data
                                .compliance_status === "PARTIALLY_COMPLIANT"
                          ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300"
                          : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"
                      }`}
                    >
                      {evidenceDetails.upload.analysis_data.compliance_status}
                    </Badge>
                  </div>
                  <div>
                    <span className='text-xs text-muted-foreground'>
                      Confidence Score:
                    </span>
                    <span className='ml-2 font-semibold'>
                      {evidenceDetails.upload.analysis_data.confidence_score}%
                    </span>
                  </div>
                </div>
              </Card>

              {/* Data Quality Assessment */}
              {evidenceDetails.upload.analysis_data.data_quality_assessment && (
              <Card className='p-4'>
                <h3 className='text-lg font-semibold mb-3'>
                  Data Quality Assessment
                </h3>
                <div className='grid grid-cols-3 gap-4'>
                  <div>
                    <span className='text-xs text-muted-foreground'>
                      Accuracy
                    </span>
                    <p className='text-lg font-semibold'>
                      {
                        evidenceDetails.upload.analysis_data
                          .data_quality_assessment.accuracy
                      }
                      %
                    </p>
                  </div>
                  <div>
                    <span className='text-xs text-muted-foreground'>
                      Completeness
                    </span>
                    <p className='text-lg font-semibold'>
                      {
                        evidenceDetails.upload.analysis_data
                          .data_quality_assessment.completeness
                      }
                      %
                    </p>
                  </div>
                  <div>
                    <span className='text-xs text-muted-foreground'>
                      Relevance
                    </span>
                    <p className='text-lg font-semibold'>
                      {
                        evidenceDetails.upload.analysis_data
                          .data_quality_assessment.relevance
                      }
                      %
                    </p>
                  </div>
                </div>
                {evidenceDetails.upload.analysis_data.data_quality_assessment
                  .notes && (
                  <p className='text-sm text-muted-foreground mt-3'>
                    {
                      evidenceDetails.upload.analysis_data
                        .data_quality_assessment.notes
                    }
                  </p>
                )}
              </Card>
              )}

              {/* Applicable Controls */}
              {(("applicable_hipaa_controls" in
                evidenceDetails.upload.analysis_data &&
                evidenceDetails.upload.analysis_data.applicable_hipaa_controls
                  ?.length &&
                evidenceDetails.upload.analysis_data.applicable_hipaa_controls
                  .length > 0) ||
                ("applicable_sox_controls" in
                  evidenceDetails.upload.analysis_data &&
                  evidenceDetails.upload.analysis_data.applicable_sox_controls
                    ?.length &&
                  evidenceDetails.upload.analysis_data.applicable_sox_controls
                    .length > 0) ||
                ("applicable_dcaa_controls" in
                  evidenceDetails.upload.analysis_data &&
                  evidenceDetails.upload.analysis_data.applicable_dcaa_controls
                    ?.length &&
                  evidenceDetails.upload.analysis_data.applicable_dcaa_controls
                    .length > 0)) && (
                <Card className='p-4'>
                  <h3 className='text-lg font-semibold mb-3'>
                    {moduleType === "healthcare"
                      ? "Applicable HIPAA Controls"
                      : moduleType === "financial"
                      ? "Applicable SOX Controls"
                      : "Applicable DCAA Controls"}
                  </h3>
                  <div className='space-y-3'>
                    {(
                      ("applicable_hipaa_controls" in
                      evidenceDetails.upload.analysis_data
                        ? evidenceDetails.upload.analysis_data
                            .applicable_hipaa_controls
                        : "applicable_sox_controls" in
                          evidenceDetails.upload.analysis_data
                        ? evidenceDetails.upload.analysis_data
                            .applicable_sox_controls
                        : (evidenceDetails.upload.analysis_data as any)
                            .applicable_dcaa_controls) || []
                    ).map((control: any, index: number) => (
                      <div
                        key={index}
                        className='border-l-4 border-brand-blue pl-3'
                      >
                        <p className='font-medium'>
                          {control.control_id} - {control.control_name}
                          {control.relevance && (
                            <Badge
                              variant='outline'
                              className='ml-2 text-xs'
                            >
                              {control.relevance}
                            </Badge>
                          )}
                        </p>
                        {control.requirement && (
                          <p className='text-sm text-muted-foreground mt-1'>
                            {control.requirement}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {/* Document Specific Analysis */}
              {(evidenceDetails.upload.analysis_data.document_specific_analysis
                ?.phi_log_analysis ||
                evidenceDetails.upload.analysis_data.document_specific_analysis
                  ?.audit_log_analysis) && (
                <Card className='p-4'>
                  <h3 className='text-lg font-semibold mb-3'>
                    {moduleType === "healthcare"
                      ? "PHI Access Log Analysis"
                      : "Audit Log Analysis"}
                  </h3>
                  {(() => {
                    const logAnalysis =
                      evidenceDetails.upload.analysis_data
                        .document_specific_analysis.phi_log_analysis ||
                      evidenceDetails.upload.analysis_data
                        .document_specific_analysis.audit_log_analysis;
                    if (!logAnalysis) return null;

                    return (
                      <>
                        <div className='grid grid-cols-2 gap-4'>
                          <div>
                            <span className='text-xs text-muted-foreground'>
                              Total Access Events
                            </span>
                            <p className='text-lg font-semibold'>
                              {logAnalysis.total_access_events}
                            </p>
                          </div>
                          <div>
                            <span className='text-xs text-muted-foreground'>
                              Success Rate
                            </span>
                            <p className='text-lg font-semibold'>
                              {logAnalysis.success_rate}%
                            </p>
                          </div>
                          <div>
                            <span className='text-xs text-muted-foreground'>
                              Denied Attempts
                            </span>
                            <p className='text-lg font-semibold text-red-600'>
                              {logAnalysis.denied_attempts}
                            </p>
                          </div>
                          <div>
                            <span className='text-xs text-muted-foreground'>
                              Export Events
                            </span>
                            <p className='text-lg font-semibold'>
                              {logAnalysis.export_events}
                            </p>
                          </div>
                        </div>
                        {logAnalysis.high_risk_users?.length > 0 && (
                          <div className='mt-4'>
                            <span className='text-xs text-muted-foreground'>
                              High Risk Users:
                            </span>
                            <div className='flex flex-wrap gap-2 mt-1'>
                              {logAnalysis.high_risk_users.map(
                                (user: string, idx: number) => (
                                  <Badge
                                    key={idx}
                                    variant='outline'
                                    className='bg-red-50 text-red-700'
                                  >
                                    {user}
                                  </Badge>
                                )
                              )}
                            </div>
                          </div>
                        )}
                        {logAnalysis.missing_fields?.length > 0 && (
                          <div className='mt-4'>
                            <span className='text-xs text-muted-foreground'>
                              Missing Fields:
                            </span>
                            <div className='flex flex-wrap gap-2 mt-1'>
                              {logAnalysis.missing_fields.map(
                                (field: string, idx: number) => (
                                  <Badge key={idx} variant='outline'>
                                    {field}
                                  </Badge>
                                )
                              )}
                            </div>
                          </div>
                        )}
                        {logAnalysis.unusual_patterns?.length > 0 && (
                          <div className='mt-4'>
                            <span className='text-xs text-muted-foreground'>
                              Unusual Patterns:
                            </span>
                            <ul className='list-disc list-inside mt-1 text-sm text-muted-foreground'>
                              {logAnalysis.unusual_patterns.map(
                                (pattern: string, idx: number) => (
                                  <li key={idx}>{pattern}</li>
                                )
                              )}
                            </ul>
                          </div>
                        )}
                      </>
                    );
                  })()}
                </Card>
              )}

              {/* SOX Specific Findings (finance only) */}
              {moduleType === "financial" &&
                (evidenceDetails.upload.analysis_data as SoxAnalysisData)
                  ?.sox_specific_findings && (
                  <Card className='p-4'>
                    <h3 className='text-lg font-semibold mb-3'>
                      SOX Specific Findings
                    </h3>
                    <div className='grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm'>
                      {(
                        evidenceDetails.upload.analysis_data as SoxAnalysisData
                      ).sox_specific_findings?.access_control_effectiveness && (
                        <div>
                          <span className='text-muted-foreground'>
                            Access Control Effectiveness:
                          </span>{" "}
                          <span className='font-medium'>
                            {
                              (
                                evidenceDetails.upload.analysis_data as SoxAnalysisData
                              ).sox_specific_findings
                                ?.access_control_effectiveness
                            }
                          </span>
                        </div>
                      )}
                      {(
                        evidenceDetails.upload.analysis_data as SoxAnalysisData
                      ).sox_specific_findings?.audit_trail_quality && (
                        <div>
                          <span className='text-muted-foreground'>
                            Audit Trail Quality:
                          </span>{" "}
                          <span className='font-medium'>
                            {
                              (
                                evidenceDetails.upload.analysis_data as SoxAnalysisData
                              ).sox_specific_findings?.audit_trail_quality
                            }
                          </span>
                        </div>
                      )}
                      {(
                        evidenceDetails.upload.analysis_data as SoxAnalysisData
                      ).sox_specific_findings?.change_management_compliance && (
                        <div>
                          <span className='text-muted-foreground'>
                            Change Management Compliance:
                          </span>{" "}
                          <span className='font-medium'>
                            {
                              (
                                evidenceDetails.upload.analysis_data as SoxAnalysisData
                              ).sox_specific_findings
                                ?.change_management_compliance
                            }
                          </span>
                        </div>
                      )}
                    </div>
                    {((evidenceDetails.upload.analysis_data as SoxAnalysisData)
                      .sox_specific_findings?.segregation_of_duties_concerns
                      ?.length ?? 0) > 0 && (
                      <div className='mt-4'>
                        <span className='text-sm text-muted-foreground'>
                          Segregation of Duties Concerns:
                        </span>
                        <ul className='list-disc list-inside mt-2 space-y-1 text-sm'>
                          {(
                            evidenceDetails.upload.analysis_data as SoxAnalysisData
                          ).sox_specific_findings?.segregation_of_duties_concerns?.map(
                            (concern: string, idx: number) => (
                              <li key={idx}>{concern}</li>
                            )
                          )}
                        </ul>
                      </div>
                    )}
                  </Card>
                )}

              {/* Issues Found */}
              {(evidenceDetails.upload.analysis_data.issues_found?.length ??
                0) > 0 && (
                <Card className='p-4'>
                  <h3 className='text-lg font-semibold mb-3'>Issues Found</h3>
                  <div className='space-y-4'>
                    {evidenceDetails.upload.analysis_data.issues_found?.map(
                      (issue: any, index: number) => (
                        <div
                          key={index}
                          className='border-l-4 border-red-500 pl-3'
                        >
                          <div className='flex items-center justify-between mb-1 flex-wrap gap-2'>
                            <p className='font-medium'>{issue.issue}</p>
                            <Badge
                              className={`${
                                issue.severity === "HIGH"
                                  ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"
                                  : issue.severity === "MEDIUM"
                                  ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300"
                                  : "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
                              }`}
                            >
                              {issue.severity}
                            </Badge>
                          </div>
                          {issue?.sox_impact && (
                            <p className='text-sm text-muted-foreground mt-1'>
                              SOX Impact: {issue.sox_impact}
                            </p>
                          )}
                          {issue.affected_control && (
                            <p className='text-sm text-muted-foreground'>
                              Affected Control: {issue.affected_control}
                            </p>
                          )}
                          {issue.impact && (
                            <p className='text-sm text-muted-foreground mt-1'>
                              Impact: {issue.impact}
                            </p>
                          )}
                          {issue.location && (
                            <p className='text-sm text-muted-foreground mt-1'>
                              Location: {issue.location}
                            </p>
                          )}
                          {issue.evidence && (
                            <p className='text-sm text-muted-foreground mt-1'>
                              Evidence: {issue.evidence}
                            </p>
                          )}
                        </div>
                      )
                    )}
                  </div>
                </Card>
              )}

              {/* Positive Findings */}
              {(evidenceDetails.upload.analysis_data.positive_findings
                ?.length ?? 0) > 0 && (
                <Card className='p-4'>
                  <h3 className='text-lg font-semibold mb-3'>
                    Positive Findings
                  </h3>
                  <ul className='list-disc list-inside space-y-2 text-sm text-muted-foreground'>
                    {evidenceDetails.upload.analysis_data.positive_findings?.map(
                      (finding, index) => (
                        <li key={index} className='text-green-700'>
                          {finding}
                        </li>
                      )
                    )}
                  </ul>
                </Card>
              )}

              {/* Recommendations */}
              {(evidenceDetails.upload.analysis_data.recommendations?.length ??
                0) > 0 && (
                <Card className='p-4'>
                  <h3 className='text-lg font-semibold mb-3'>
                    Recommendations
                  </h3>
                  <div className='space-y-4'>
                    {evidenceDetails.upload.analysis_data.recommendations?.map(
                      (rec: any, index: number) =>
                        typeof rec === "string" ? (
                          <div
                            key={index}
                            className='border-l-4 border-brand-blue pl-3'
                          >
                            <p className='text-sm'>{rec}</p>
                          </div>
                        ) : (
                          <div
                            key={index}
                            className='border-l-4 border-brand-blue pl-3'
                          >
                            <div className='flex items-center justify-between mb-1 flex-wrap gap-2'>
                              <p className='font-medium'>{rec.action}</p>
                              {rec.priority && (
                                <Badge
                                  className={`${
                                    rec.priority === "HIGH"
                                      ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"
                                      : rec.priority === "MEDIUM"
                                      ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300"
                                      : "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
                                  }`}
                                >
                                  {rec.priority}
                                </Badge>
                              )}
                            </div>
                            {(rec.hipaa_control_addressed ||
                              rec.sox_control_addressed ||
                              rec.dcaa_control_addressed) && (
                              <p className='text-sm text-muted-foreground'>
                                {moduleType === "healthcare"
                                  ? "HIPAA Control"
                                  : moduleType === "financial"
                                  ? "SOX Control"
                                  : "DCAA Control"}
                                :{" "}
                                {rec.hipaa_control_addressed ||
                                  rec.sox_control_addressed ||
                                  rec.dcaa_control_addressed}
                              </p>
                            )}
                            {rec.expected_outcome && (
                              <p className='text-sm text-muted-foreground mt-1'>
                                Expected Outcome: {rec.expected_outcome}
                              </p>
                            )}
                            {rec.estimated_effort && (
                              <p className='text-sm text-muted-foreground mt-1'>
                                Estimated Effort: {rec.estimated_effort}
                              </p>
                            )}
                            {rec.dependencies?.length > 0 && (
                              <div className='mt-2'>
                                <span className='text-xs text-muted-foreground'>
                                  Dependencies:
                                </span>
                                <ul className='list-disc list-inside ml-2 text-sm text-muted-foreground'>
                                  {rec.dependencies.map(
                                    (dep: string, idx: number) => (
                                      <li key={idx}>{dep}</li>
                                    )
                                  )}
                                </ul>
                              </div>
                            )}
                          </div>
                        )
                    )}
                  </div>
                </Card>
              )}

              {/* Next Steps */}
              {(evidenceDetails.upload.analysis_data.next_steps?.length ?? 0) >
                0 && (
                <Card className='p-4'>
                  <h3 className='text-lg font-semibold mb-3'>Next Steps</h3>
                  <ol className='list-decimal list-inside space-y-2 text-sm text-muted-foreground'>
                    {evidenceDetails.upload.analysis_data.next_steps?.map(
                      (step, index) => (
                        <li key={index}>{step}</li>
                      )
                    )}
                  </ol>
                </Card>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationModal
        open={deleteConfirmOpen}
        onCancel={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        title='Delete Evidence'
        itemName={evidenceToDelete?.title}
        description='This action cannot be undone and will permanently remove the evidence and all associated analysis data.'
        isDeleting={isDeleting}
        zIndex={100}
      />
    </div>
  );
}
