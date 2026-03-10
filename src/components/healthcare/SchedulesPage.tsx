import { useState } from "react";
import { motion } from "motion/react";
import { useAppSelector } from "../../store/hooks";
import { useUser } from "../../lib/user-context";
import {
  getPagePermissions,
  primaryRoleDisplayToUserRole,
} from "../../lib/role-permissions";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { DeleteConfirmationModal } from "../ui/DeleteConfirmationModal";
import { Badge } from "../ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { TableSkeleton } from "../ui/table-skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { Checkbox } from "../ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import {
  Plus,
  Calendar,
  Clock,
  Play,
  Pause,
  ChevronDown,
  ChevronRight,
  Trash2,
  Loader2,
  Eye,
  RefreshCw,
} from "lucide-react";
import { type Schedule } from "../../lib/api/healthcare";
import {
  showSuccessToast,
  showErrorToast,
} from "../../lib/toast-notifications";
import {
  useSchedules,
  useDcaaSchedules,
  useCreateSchedule,
  useCreateDcaaSchedule,
  useDeleteSchedule,
  useStopSchedule,
  useResumeSchedule,
  useScheduleResults,
} from "../../hooks/useSchedules";
import type {
  DcaaDateRangePreset,
  DcaaSchedulePreset,
  CreateDcaaScheduleRequest,
} from "../../lib/api/sox";

/** SOX control options for finance Evidence Collection Filters */
const SOX_SCHEDULE_CONTROLS: { id: string; label: string }[] = [
  { id: "P10A", label: "Approvals & Authorizations" },
  { id: "P10B", label: "Verifications & Reconciliations" },
  { id: "P10C", label: "Segregation of Duties" },
  { id: "P10D", label: "Supervisory Reviews" },
  { id: "P10E", label: "Physical & Custodial Controls" },
  { id: "P11A", label: "Logical Access Controls" },
  { id: "P11B", label: "Change Management Controls" },
  { id: "P11C", label: "IT Operations Controls" },
  { id: "P11D", label: "Application Input Controls" },
  { id: "P11E", label: "App Processing & Output Controls" },
  { id: "P12A", label: "Policies & Procedures" },
  { id: "P12B", label: "Procedure Deployment" },
  { id: "P12C", label: "Training & Communication" },
  { id: "P12D", label: "Exception Handling" },
];

/** Workforce (DCAA) – same 5 controls as AI Rule Interpreter: P10A, P10B, P11D, P11E, P12C */
const DCAA_SCHEDULE_CONTROLS = SOX_SCHEDULE_CONTROLS.filter((c) =>
  ["P10A", "P10B", "P11D", "P11E", "P12C"].includes(c.id)
);

/** DCAA schedule date range presets – pass date_range_preset to API */
const DCAA_DATE_RANGE_PRESETS: {
  value: DcaaDateRangePreset;
  label: string;
  description: string;
}[] = [
  {
    value: "current_month",
    label: "Current month",
    description: "1st to last day of current month (e.g. Feb 1 - Feb 28, 2026)",
  },
  {
    value: "last_month",
    label: "Last month",
    description:
      "1st to last day of previous month (e.g. Jan 1 - Jan 31, 2026)",
  },
  {
    value: "current_quarter",
    label: "Current quarter",
    description:
      "1st to last day of current quarter (e.g. Jan 1 - Mar 31, 2026 Q1)",
  },
  {
    value: "last_quarter",
    label: "Last quarter",
    description:
      "1st to last day of previous quarter (e.g. Oct 1 - Dec 31, 2025 Q4)",
  },
  {
    value: "last_90_days",
    label: "Last 90 days",
    description: "90 days ago to today (e.g. Nov 19, 2025 - Feb 17, 2026)",
  },
  {
    value: "last_180_days",
    label: "Last 180 days",
    description: "180 days ago to today (e.g. Aug 21, 2025 - Feb 17, 2026)",
  },
  {
    value: "ytd",
    label: "Year to date",
    description:
      "January 1st of current year to today (e.g. Jan 1 - Feb 17, 2026)",
  },
];

interface SchedulesPageProps {
  connectorId: string;
  organizationId?: string;
  /** When "financial", show SOX evidence collection filters; when "workforce", use DCAA schedules API; default "healthcare" (HIPAA). */
  moduleType?: "healthcare" | "financial" | "workforce";
}

export function SchedulesPage({
  connectorId,
  organizationId,
  moduleType = "healthcare",
}: SchedulesPageProps) {
  const { primaryRole } = useUser();
  const roleKey = primaryRoleDisplayToUserRole(primaryRole ?? null) ?? "teamMember";
  const compliancePath =
    moduleType === "healthcare"
      ? "/compliance/healthcare"
      : moduleType === "financial"
        ? "/compliance/financials"
        : "/compliance/workforce";
  const pagePerms = getPagePermissions(compliancePath, roleKey);

  // Get user info from Redux
  const { userInfo } = useAppSelector((state) => state.user);
  const companyMembership = userInfo?.company_memberships?.[0];
  const finalOrganizationId =
    organizationId ||
    companyMembership?.id ||
    companyMembership?.company_id ||
    "";
  const userId = userInfo?.id || "";

  // React Query hooks – DCAA (workforce) uses separate API; healthcare/financial use HIPAA schedules
  const schedulesQuery = useSchedules(
    moduleType === "workforce" ? undefined : connectorId,
    finalOrganizationId
  );
  const dcaaSchedulesQuery = useDcaaSchedules(
    moduleType === "workforce" ? connectorId : undefined,
    finalOrganizationId
  );
  const {
    data: schedulesData,
    isLoading: loading,
    isFetching: isFetchingSchedules,
    refetch: refetchSchedules,
  } = moduleType === "workforce" ? dcaaSchedulesQuery : schedulesQuery;
  const schedules = schedulesData?.schedules || [];
  const createScheduleMutation = useCreateSchedule();
  const createDcaaScheduleMutation = useCreateDcaaSchedule();
  const deleteScheduleMutation = useDeleteSchedule();
  const stopScheduleMutation = useStopSchedule();
  const resumeScheduleMutation = useResumeSchedule();

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [deletingScheduleId, setDeletingScheduleId] = useState<string | null>(
    null
  );
  const [togglingScheduleId, setTogglingScheduleId] = useState<string | null>(
    null
  );
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [scheduleToDelete, setScheduleToDelete] = useState<Schedule | null>(
    null
  );
  const [isResultsDialogOpen, setIsResultsDialogOpen] = useState(false);
  const [selectedScheduleForResults, setSelectedScheduleForResults] =
    useState<Schedule | null>(null);
  const [expandedRuns, setExpandedRuns] = useState<Set<string>>(new Set());

  // Form state for creating schedule
  const [scheduleName, setScheduleName] = useState("");
  const [description, setDescription] = useState("");
  const [schedulePreset, setSchedulePreset] = useState<string>("");
  const [scheduleTime, setScheduleTime] = useState<string>("09:00");
  const [dayOfWeek, setDayOfWeek] = useState<string>("");
  const [checkboxStates, setCheckboxStates] = useState({
    encryptionAtRest: false,
    encryptionInTransit: false,
    auditControls: false,
    accessControl: false,
    authentication: false,
    accessManagement: false,
    dataBackupPlan: false,
    loginMonitoring: false,
    evaluation: false,
  });
  const [financialCheckboxStates, setFinancialCheckboxStates] = useState<
    Record<string, boolean>
  >(() => Object.fromEntries(SOX_SCHEDULE_CONTROLS.map((c) => [c.id, false])));
  const [dcaaDateRangePreset, setDcaaDateRangePreset] = useState<string>("");

  // Map checkboxes to control IDs (HIPAA or SOX based on moduleType)
  /** Convert local time HH:MM to UTC HH:MM for API (backend stores UTC). */
  const localTimeToUTC = (localTimeHHMM: string): string => {
    const [hours, minutes] = localTimeHHMM.split(":").map(Number);
    const d = new Date();
    d.setHours(hours, minutes, 0, 0);
    const utcHours = d.getUTCHours();
    const utcMinutes = d.getUTCMinutes();
    return `${String(utcHours).padStart(2, "0")}:${String(utcMinutes).padStart(
      2,
      "0"
    )}`;
  };

  const getControlIds = (): string[] => {
    if (moduleType === "financial") {
      return SOX_SCHEDULE_CONTROLS.filter(
        (c) => financialCheckboxStates[c.id]
      ).map((c) => c.id);
    }
    if (moduleType === "workforce") {
      return DCAA_SCHEDULE_CONTROLS.filter(
        (c) => financialCheckboxStates[c.id]
      ).map((c) => c.id);
    }
    const controls: string[] = [];
    if (checkboxStates.encryptionAtRest) {
      controls.push("HIPAA-164.312(a)(2)(iv)");
    }
    if (checkboxStates.encryptionInTransit) {
      controls.push("HIPAA-164.312(e)(1)");
    }
    if (checkboxStates.auditControls) {
      controls.push("HIPAA-164.312(b)");
    }
    if (checkboxStates.accessControl) {
      controls.push("HIPAA-164.312(a)(1)");
    }
    if (checkboxStates.authentication) {
      controls.push("HIPAA-164.312(d)");
    }
    if (checkboxStates.accessManagement) {
      controls.push("HIPAA-164.308(a)(4)");
    }
    if (checkboxStates.dataBackupPlan) {
      controls.push("HIPAA-164.308(a)(7)");
    }
    if (checkboxStates.loginMonitoring) {
      controls.push("HIPAA-164.308(a)(5)");
    }
    if (checkboxStates.evaluation) {
      controls.push("HIPAA-164.308(a)(8)");
    }
    return controls;
  };

  const handleCreateSchedule = async () => {
    if (!scheduleName.trim() || !schedulePreset) {
      showErrorToast("Please fill in all required fields");
      return;
    }

    // Validate day_of_week for weekly preset (healthcare/financial only)
    if (
      moduleType !== "workforce" &&
      schedulePreset === "weekly" &&
      !dayOfWeek
    ) {
      showErrorToast("Please select a day of week for weekly schedule");
      return;
    }

    const controlIdsArray = getControlIds();

    if (moduleType === "workforce") {
      if (schedulePreset === "weekly" && !dayOfWeek) {
        showErrorToast("Please select a day of week for weekly schedule");
        return;
      }
      const dateRangePreset = (dcaaDateRangePreset || "").trim() as DcaaDateRangePreset;
      if (!dateRangePreset) {
        showErrorToast("Please select a date range preset");
        return;
      }
      const dcaaData: CreateDcaaScheduleRequest = {
        connector_id: connectorId,
        organization_id: finalOrganizationId,
        control_ids: controlIdsArray.length > 0 ? controlIdsArray : [],
        schedule_preset: schedulePreset as DcaaSchedulePreset,
        user_id: userId,
        schedule_name: scheduleName.trim(),
        description: description.trim() || "",
        date_range_preset: dateRangePreset,
      };
      if (scheduleTime) dcaaData.time = localTimeToUTC(scheduleTime);
      if (schedulePreset === "weekly" && dayOfWeek)
        dcaaData.day_of_week = dayOfWeek;
      try {
        const response = await createDcaaScheduleMutation.mutateAsync(dcaaData);
        if (response.success) {
          showSuccessToast("Schedule created successfully");
          setIsCreateDialogOpen(false);
          resetForm();
        } else {
          showErrorToast(response.message || "Failed to create schedule");
        }
      } catch (error: any) {
        console.error("Error creating DCAA schedule:", error);
        showErrorToast(error.message || "Failed to create schedule");
      }
      return;
    }

    // Healthcare/Financial: existing payload with schedule_preset, time, day_of_week
    const scheduleData: any = {
      connector_id: connectorId,
      organization_id: finalOrganizationId,
      control_ids: controlIdsArray.length > 0 ? controlIdsArray : [],
      schedule_preset: schedulePreset,
      user_id: userId,
      schedule_name: scheduleName.trim(),
      description: description.trim() || "",
    };
    if (scheduleTime) scheduleData.time = localTimeToUTC(scheduleTime);
    if (schedulePreset === "weekly" && dayOfWeek)
      scheduleData.day_of_week = dayOfWeek;

    try {
      const response = await createScheduleMutation.mutateAsync(scheduleData);
      if (response.success) {
        showSuccessToast("Schedule created successfully");
        setIsCreateDialogOpen(false);
        resetForm();
      } else {
        showErrorToast(response.message || "Failed to create schedule");
      }
    } catch (error: any) {
      console.error("Error creating schedule:", error);
      showErrorToast(error.message || "Failed to create schedule");
    }
  };

  const resetForm = () => {
    setScheduleName("");
    setDescription("");
    setSchedulePreset("");
    setScheduleTime("09:00");
    setDayOfWeek("");
    setCheckboxStates({
      encryptionAtRest: false,
      encryptionInTransit: false,
      auditControls: false,
      accessControl: false,
      authentication: false,
      accessManagement: false,
      dataBackupPlan: false,
      loginMonitoring: false,
      evaluation: false,
    });
    setFinancialCheckboxStates(() =>
      Object.fromEntries(SOX_SCHEDULE_CONTROLS.map((c) => [c.id, false]))
    );
    setDcaaDateRangePreset("");
  };

  const handleToggleSchedule = async (
    scheduleId: string,
    isCurrentlyActive: boolean
  ) => {
    try {
      setTogglingScheduleId(scheduleId);

      // Call stop or resume API based on current status
      const response = isCurrentlyActive
        ? await stopScheduleMutation.mutateAsync(scheduleId)
        : await resumeScheduleMutation.mutateAsync(scheduleId);

      if (response.success) {
        showSuccessToast(
          isCurrentlyActive
            ? "Schedule stopped successfully"
            : "Schedule resumed successfully"
        );
      } else {
        showErrorToast(response.message || "Failed to toggle schedule");
      }
    } catch (error: any) {
      console.error("Error toggling schedule:", error);
      showErrorToast(error.message || "Failed to toggle schedule");
    } finally {
      setTogglingScheduleId(null);
    }
  };

  const openDeleteDialog = (schedule: Schedule) => {
    setScheduleToDelete(schedule);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteSchedule = async () => {
    if (!scheduleToDelete) return;

    try {
      setDeletingScheduleId(scheduleToDelete.schedule_id);
      const response = await deleteScheduleMutation.mutateAsync(
        scheduleToDelete.schedule_id
      );

      if (response.success) {
        showSuccessToast("Schedule deleted successfully");
        setIsDeleteDialogOpen(false);
        setScheduleToDelete(null);
      } else {
        showErrorToast(response.message || "Failed to delete schedule");
      }
    } catch (error: any) {
      console.error("Error deleting schedule:", error);
      showErrorToast(error.message || "Failed to delete schedule");
    } finally {
      setDeletingScheduleId(null);
    }
  };

  const formatDate = (dateString: string | null): string => {
    if (!dateString) return "Never";
    try {
      // Ensure the date string is properly formatted
      // If it doesn't have timezone info, assume it's UTC and append 'Z'
      let normalizedDateString = dateString.trim();

      // If it's an ISO string without timezone, assume UTC
      if (normalizedDateString.match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/)) {
        normalizedDateString += "Z";
      }

      // Parse the date - this will handle UTC conversion automatically
      const date = new Date(normalizedDateString);

      // Check if date is valid
      if (isNaN(date.getTime())) {
        console.warn("Invalid date string:", dateString);
        return "Invalid date";
      }

      // Format: "Jan 13, 2026, 08:12 PM"
      // toLocaleString automatically converts UTC to local timezone
      // This ensures consistent display for both last_run_at and next_run_at
      const formatted = date.toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });

      return formatted;
    } catch (error) {
      console.error("Error formatting date:", error, dateString);
      return "Invalid date";
    }
  };

  const getStatusBadge = (isActive: boolean) => {
    if (isActive) {
      return (
        <Badge className='bg-green-100 text-green-700 border-0 text-xs'>
          Active
        </Badge>
      );
    }
    return (
      <Badge className='bg-gray-100 text-gray-700 border-0 text-xs'>
        Inactive
      </Badge>
    );
  };

  // Convert cron expression to a simple, user-friendly description
  const formatCronExpression = (cron: string): string => {
    const parts = cron.trim().split(/\s+/);
    if (parts.length !== 5) return cron;

    const [minute, hour, dayOfMonth, month, dayOfWeek] = parts;
    const MONTH_NAMES = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];
    const DAY_NAMES = [
      "Sunday", "Monday", "Tuesday", "Wednesday",
      "Thursday", "Friday", "Saturday",
    ];

    const formatTime = (h: number, m: number): string => {
      if (h === 0 && m === 0) return "midnight";
      const period = h >= 12 ? "PM" : "AM";
      const displayHour = h === 0 ? 12 : h > 12 ? h - 12 : h;
      return m === 0
        ? `${displayHour}:00 ${period}`
        : `${displayHour}:${String(m).padStart(2, "0")} ${period}`;
    };

    const formatDaySuffix = (day: number): string => {
      const suffix = day === 1 ? "st" : day === 2 ? "nd" : day === 3 ? "rd" : "th";
      return `${day}${suffix}`;
    };

    const formatMonths = (monthStr: string): string | null => {
      if (monthStr === "*") return null;
      const nums = monthStr.split(",").map((s) => parseInt(s.trim(), 10)).filter((n) => !isNaN(n) && n >= 1 && n <= 12);
      if (nums.length === 0) return null;
      if (nums.length === 1) return MONTH_NAMES[nums[0] - 1];
      return nums.map((n) => MONTH_NAMES[n - 1]).join(", ");
    };

    // Common patterns
    if (cron === "* * * * *") return "Every minute";
    if (cron === "0 * * * *") return "Every hour (on the hour)";
    if (cron === "0 0 * * *") return "Daily at midnight";
    if (cron === "0 0 * * 0") return "Weekly on Sunday at midnight";
    if (cron === "0 0 1 * *") return "Monthly on the 1st at midnight";

    const h = hour !== "*" ? parseInt(hour, 10) : 0;
    const m = minute !== "*" ? parseInt(minute, 10) : 0;
    const timeStr = formatTime(isNaN(h) ? 0 : h, isNaN(m) ? 0 : m);

    // Monthly: fixed day, every month, specific time
    if (
      month === "*" &&
      dayOfWeek === "*" &&
      dayOfMonth !== "*" &&
      !dayOfMonth.includes(",")
    ) {
      const day = parseInt(dayOfMonth, 10);
      if (!isNaN(day) && day >= 1 && day <= 31) {
        if (h === 0 && m === 0) return `Monthly on the ${formatDaySuffix(day)} at midnight`;
        return `Monthly on the ${formatDaySuffix(day)} at ${timeStr}`;
      }
    }

    // Daily at a specific time
    if (
      dayOfMonth === "*" &&
      month === "*" &&
      dayOfWeek === "*" &&
      hour !== "*"
    ) {
      return `Daily at ${timeStr}`;
    }

    // Quarterly: 1st of Jan, Apr, Jul, Oct (e.g. 0 14 1 1,4,7,10 *)
    const quarterMonths = "1,4,7,10";
    const monthNormalized = month.split(",").map((s) => s.trim()).sort((a, b) => parseInt(a, 10) - parseInt(b, 10)).join(",");
    if (
      dayOfMonth !== "*" &&
      !dayOfMonth.includes(",") &&
      (month === quarterMonths || monthNormalized === quarterMonths)
    ) {
      const day = parseInt(dayOfMonth, 10);
      const dayPart = !isNaN(day) ? ` on the ${formatDaySuffix(day)}` : "";
      if (h === 0 && m === 0) return `Quarterly${dayPart} at midnight (Jan, Apr, Jul, Oct)`;
      return `Quarterly${dayPart} at ${timeStr} (Jan, Apr, Jul, Oct)`;
    }

    // Generic: build one clear sentence
    const monthNames = formatMonths(month);
    const dayNum = dayOfMonth !== "*" && !dayOfMonth.includes(",") ? parseInt(dayOfMonth, 10) : null;
    const dayOfWeekNum = dayOfWeek !== "*" && dayOfWeek.match(/^\d$/) ? parseInt(dayOfWeek, 10) : null;

    const when: string[] = [];
    if (dayNum != null && !isNaN(dayNum)) when.push(`the ${formatDaySuffix(dayNum)}`);
    if (monthNames) when.push(monthNames);
    if (dayOfWeekNum != null && !isNaN(dayOfWeekNum)) when.push(DAY_NAMES[dayOfWeekNum]);

    let out = "";
    if (when.length > 0) {
      out = `Runs at ${timeStr} on ${when.join(" of ")}`;
    } else if (hour !== "*" || minute !== "*") {
      out = `Runs at ${timeStr}`;
    }
    return out || cron;
  };

  const handleViewResults = (schedule: Schedule) => {
    setSelectedScheduleForResults(schedule);
    setIsResultsDialogOpen(true);
    setExpandedRuns(new Set());
  };

  const toggleRunExpansion = (runId: string) => {
    setExpandedRuns((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(runId)) {
        newSet.delete(runId);
      } else {
        newSet.add(runId);
      }
      return newSet;
    });
  };

  if (!connectorId) {
    return (
      <div className='flex items-center justify-center py-12'>
        <div className='text-center'>
          <Calendar className='h-12 w-12 mx-auto mb-4 text-gray-400' />
          <p className='text-lg font-medium text-gray-600 dark:text-gray-400'>
            Connector not available
          </p>
          <p className='text-sm text-muted-foreground mt-2'>
            Please configure a connector to view schedules
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className='space-y-6'>
        {/* Header */}
        <div className='flex items-center justify-between'>
          <div>
            <h2 className='text-2xl font-semibold text-brand-blue dark:text-white'>
              Validation Schedules
            </h2>
            <p className='text-muted-foreground mt-1'>
              Manage automated validation schedules for HIPAA controls
            </p>
          </div>
        </div>

        {/* Schedules Table Skeleton */}
        <Card className='border-gray-200 dark:border-border bg-white dark:bg-card'>
          <div className='overflow-x-auto'>
            <TableSkeleton columns={9} rows={5} />
          </div>
        </Card>
      </div>
    );
  }

  return (
    <>
      <div className='space-y-6'>
        {/* Header */}
        <div className='flex items-center justify-between'>
          <div>
            <h2 className='text-2xl font-semibold text-brand-blue dark:text-white'>
              Validation Schedules
            </h2>
            <p className='text-muted-foreground mt-1'>
              Manage automated validation schedules for HIPAA controls
            </p>
          </div>
          <div className='flex items-center gap-2'>
            <Button
              variant='outline'
              size='default'
              onClick={() => refetchSchedules()}
              disabled={loading || isFetchingSchedules}
            >
              <RefreshCw
                className={`h-4 w-4 mr-2 ${
                  isFetchingSchedules ? "animate-spin" : ""
                }`}
              />
              Refresh
            </Button>
            {pagePerms.canCreate && (
            <Dialog
              open={isCreateDialogOpen}
              onOpenChange={(open) => {
                setIsCreateDialogOpen(open);
                if (!open) {
                  resetForm();
                }
              }}
            >
              <DialogTrigger asChild>
                <Button className='bg-brand-blue hover:bg-brand-blue/90 text-white'>
                  <Plus className='h-4 w-4 mr-2' />
                  Create Schedule
                </Button>
              </DialogTrigger>
              <DialogContent className='max-w-[500px] max-h-[90vh] overflow-hidden flex flex-col'>
                <DialogHeader>
                  <DialogTitle>Create New Schedule</DialogTitle>
                  <DialogDescription>
                    Create a new automated validation schedule. The schedule
                    will run monthly on the selected day.
                  </DialogDescription>
                </DialogHeader>
                <div className='space-y-4 py-4 overflow-y-auto flex-1'>
                  <div className='space-y-2'>
                    <Label htmlFor='schedule-name'>
                      Schedule Name <span className='text-destructive'>*</span>
                    </Label>
                    <Input
                      id='schedule-name'
                      placeholder='e.g., Daily Validation'
                      value={scheduleName}
                      onChange={(e) => setScheduleName(e.target.value)}
                    />
                  </div>
                  <div className='space-y-2'>
                    <Label htmlFor='description'>Description</Label>
                    <Textarea
                      id='description'
                      placeholder='Describe what this schedule does...'
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={3}
                    />
                  </div>
                  <div className='space-y-2'>
                    <Label htmlFor='schedule-preset'>
                      Schedule Preset <span className='text-destructive'>*</span>
                    </Label>
                    <Select
                      value={schedulePreset}
                      onValueChange={setSchedulePreset}
                    >
                      <SelectTrigger id='schedule-preset'>
                        <SelectValue placeholder='Select a schedule preset' />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='hourly'>Hourly</SelectItem>
                        <SelectItem value='daily'>Daily</SelectItem>
                        <SelectItem value='weekly'>Weekly</SelectItem>
                        <SelectItem value='monthly_1st'>
                          Monthly (1st of month)
                        </SelectItem>
                        <SelectItem value='monthly_15th'>
                          Monthly (15th of month)
                        </SelectItem>
                        <SelectItem value='monthly_last'>
                          Monthly (Last day of month)
                        </SelectItem>
                        <SelectItem value='quarterly'>Quarterly</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className='text-xs text-muted-foreground'>
                      Choose how often the schedule should run
                    </p>
                  </div>
                  {moduleType === "workforce" && (
                    <div className='space-y-2'>
                      <Label htmlFor='dcaa-date-range-preset'>
                        Date range preset <span className='text-destructive'>*</span>
                      </Label>
                      <Select
                        value={dcaaDateRangePreset}
                        onValueChange={setDcaaDateRangePreset}
                      >
                        <SelectTrigger id='dcaa-date-range-preset'>
                          <SelectValue placeholder='Select date range' />
                        </SelectTrigger>
                        <SelectContent>
                          {DCAA_DATE_RANGE_PRESETS.map((preset) => (
                            <SelectItem key={preset.value} value={preset.value}>
                              {preset.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className='text-xs text-muted-foreground'>
                        Validation will run for the selected date range
                      </p>
                    </div>
                  )}
                  <div className='space-y-2'>
                    <Label htmlFor='schedule-time'>Time (Optional)</Label>
                    <Input
                      id='schedule-time'
                      type='time'
                      value={scheduleTime}
                      onChange={(e) => setScheduleTime(e.target.value)}
                      className='w-full'
                    />
                    <p className='text-xs text-muted-foreground'>
                      Time in your local timezone (24-hour). Stored as UTC.
                      Default: 09:00
                    </p>
                  </div>
                  {schedulePreset === "weekly" && (
                    <div className='space-y-2'>
                      <Label htmlFor='day-of-week'>
                        Day of Week{" "}
                        <span className='text-destructive'>*</span>
                      </Label>
                      <Select
                        value={dayOfWeek}
                        onValueChange={setDayOfWeek}
                      >
                        <SelectTrigger id='day-of-week'>
                          <SelectValue placeholder='Select a day' />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value='monday'>Monday</SelectItem>
                          <SelectItem value='tuesday'>Tuesday</SelectItem>
                          <SelectItem value='wednesday'>
                            Wednesday
                          </SelectItem>
                          <SelectItem value='thursday'>Thursday</SelectItem>
                          <SelectItem value='friday'>Friday</SelectItem>
                          <SelectItem value='saturday'>Saturday</SelectItem>
                          <SelectItem value='sunday'>Sunday</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className='text-xs text-muted-foreground'>
                        Select which day of the week the schedule should run
                      </p>
                    </div>
                  )}
                  <div className='space-y-2'>
                    <Label>Evidence Collection Filters</Label>
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-3 p-4 border rounded-lg bg-gray-50 dark:bg-gray-900'>
                      {moduleType === "financial" ? (
                        SOX_SCHEDULE_CONTROLS.map((control) => (
                          <div
                            key={control.id}
                            className='flex items-center space-x-2'
                          >
                            <Checkbox
                              id={`schedule-sox-${control.id}`}
                              checked={
                                financialCheckboxStates[control.id] ?? false
                              }
                              onCheckedChange={(checked) =>
                                setFinancialCheckboxStates((prev) => ({
                                  ...prev,
                                  [control.id]: checked as boolean,
                                }))
                              }
                            />
                            <Label
                              htmlFor={`schedule-sox-${control.id}`}
                              className='text-sm font-normal cursor-pointer'
                            >
                              {control.label}
                            </Label>
                          </div>
                        ))
                      ) : moduleType === "workforce" ? (
                        DCAA_SCHEDULE_CONTROLS.map((control) => (
                          <div
                            key={control.id}
                            className='flex items-center space-x-2'
                          >
                            <Checkbox
                              id={`schedule-dcaa-${control.id}`}
                              checked={
                                financialCheckboxStates[control.id] ?? false
                              }
                              onCheckedChange={(checked) =>
                                setFinancialCheckboxStates((prev) => ({
                                  ...prev,
                                  [control.id]: checked as boolean,
                                }))
                              }
                            />
                            <Label
                              htmlFor={`schedule-dcaa-${control.id}`}
                              className='text-sm font-normal cursor-pointer'
                            >
                              {control.label}
                            </Label>
                          </div>
                        ))
                      ) : (
                        <>
                          <div className='flex items-center space-x-2'>
                            <Checkbox
                              id='schedule-encryption-at-rest'
                              checked={checkboxStates.encryptionAtRest}
                              onCheckedChange={(checked) =>
                                setCheckboxStates((prev) => ({
                                  ...prev,
                                  encryptionAtRest: checked as boolean,
                                }))
                              }
                            />
                            <Label
                              htmlFor='schedule-encryption-at-rest'
                              className='text-sm font-normal cursor-pointer'
                            >
                              Encryption at Rest
                            </Label>
                          </div>
                          <div className='flex items-center space-x-2'>
                            <Checkbox
                              id='schedule-encryption-in-transit'
                              checked={checkboxStates.encryptionInTransit}
                              onCheckedChange={(checked) =>
                                setCheckboxStates((prev) => ({
                                  ...prev,
                                  encryptionInTransit: checked as boolean,
                                }))
                              }
                            />
                            <Label
                              htmlFor='schedule-encryption-in-transit'
                              className='text-sm font-normal cursor-pointer'
                            >
                              Encryption in Transit
                            </Label>
                          </div>
                          <div className='flex items-center space-x-2'>
                            <Checkbox
                              id='schedule-audit-controls'
                              checked={checkboxStates.auditControls}
                              onCheckedChange={(checked) =>
                                setCheckboxStates((prev) => ({
                                  ...prev,
                                  auditControls: checked as boolean,
                                }))
                              }
                            />
                            <Label
                              htmlFor='schedule-audit-controls'
                              className='text-sm font-normal cursor-pointer'
                            >
                              Audit Controls
                            </Label>
                          </div>
                          <div className='flex items-center space-x-2'>
                            <Checkbox
                              id='schedule-access-control'
                              checked={checkboxStates.accessControl}
                              onCheckedChange={(checked) =>
                                setCheckboxStates((prev) => ({
                                  ...prev,
                                  accessControl: checked as boolean,
                                }))
                              }
                            />
                            <Label
                              htmlFor='schedule-access-control'
                              className='text-sm font-normal cursor-pointer'
                            >
                              Access Control
                            </Label>
                          </div>
                          <div className='flex items-center space-x-2'>
                            <Checkbox
                              id='schedule-authentication'
                              checked={checkboxStates.authentication}
                              onCheckedChange={(checked) =>
                                setCheckboxStates((prev) => ({
                                  ...prev,
                                  authentication: checked as boolean,
                                }))
                              }
                            />
                            <Label
                              htmlFor='schedule-authentication'
                              className='text-sm font-normal cursor-pointer'
                            >
                              Authentication
                            </Label>
                          </div>
                          <div className='flex items-center space-x-2'>
                            <Checkbox
                              id='schedule-access-management'
                              checked={checkboxStates.accessManagement}
                              onCheckedChange={(checked) =>
                                setCheckboxStates((prev) => ({
                                  ...prev,
                                  accessManagement: checked as boolean,
                                }))
                              }
                            />
                            <Label
                              htmlFor='schedule-access-management'
                              className='text-sm font-normal cursor-pointer'
                            >
                              Access Management
                            </Label>
                          </div>
                          <div className='flex items-center space-x-2'>
                            <Checkbox
                              id='schedule-data-backup-plan'
                              checked={checkboxStates.dataBackupPlan}
                              onCheckedChange={(checked) =>
                                setCheckboxStates((prev) => ({
                                  ...prev,
                                  dataBackupPlan: checked as boolean,
                                }))
                              }
                            />
                            <Label
                              htmlFor='schedule-data-backup-plan'
                              className='text-sm font-normal cursor-pointer'
                            >
                              Data Backup Plan
                            </Label>
                          </div>
                          <div className='flex items-center space-x-2'>
                            <Checkbox
                              id='schedule-login-monitoring'
                              checked={checkboxStates.loginMonitoring}
                              onCheckedChange={(checked) =>
                                setCheckboxStates((prev) => ({
                                  ...prev,
                                  loginMonitoring: checked as boolean,
                                }))
                              }
                            />
                            <Label
                              htmlFor='schedule-login-monitoring'
                              className='text-sm font-normal cursor-pointer'
                            >
                              Login Monitoring
                            </Label>
                          </div>
                          <div className='flex items-center space-x-2'>
                            <Checkbox
                              id='schedule-evaluation'
                              checked={checkboxStates.evaluation}
                              onCheckedChange={(checked) =>
                                setCheckboxStates((prev) => ({
                                  ...prev,
                                  evaluation: checked as boolean,
                                }))
                              }
                            />
                            <Label
                              htmlFor='schedule-evaluation'
                              className='text-sm font-normal cursor-pointer'
                            >
                              Evaluation
                            </Label>
                          </div>
                        </>
                      )}
                    </div>
                    <p className='text-xs text-muted-foreground'>
                      Select controls to validate. Leave empty to validate all
                      controls.
                    </p>
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant='outline'
                    onClick={() => setIsCreateDialogOpen(false)}
                    disabled={
                      moduleType === "workforce"
                        ? createDcaaScheduleMutation.isPending
                        : createScheduleMutation.isPending
                    }
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleCreateSchedule}
                    disabled={
                      moduleType === "workforce"
                        ? createDcaaScheduleMutation.isPending
                        : createScheduleMutation.isPending
                    }
                    className='bg-brand-blue hover:bg-brand-blue/90'
                  >
                    {(
                      moduleType === "workforce"
                        ? createDcaaScheduleMutation.isPending
                        : createScheduleMutation.isPending
                    ) ? (
                      <>
                        <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                        Creating...
                      </>
                    ) : (
                      "Create Schedule"
                    )}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            )}
          </div>
        </div>

        {/* Summary Stats */}
        {schedules.length > 0 && (
          <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
            <Card className='p-4'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-sm text-muted-foreground'>
                    Total Schedules
                  </p>
                  <p className='text-2xl font-semibold mt-1'>
                    {schedules.length}
                  </p>
                </div>
                <Calendar className='h-8 w-8 text-brand-blue' />
              </div>
            </Card>
            <Card className='p-4'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-sm text-muted-foreground'>Active</p>
                  <p className='text-2xl font-semibold mt-1 text-green-600'>
                    {schedules.filter((s) => s.is_active).length}
                  </p>
                </div>
                <Play className='h-8 w-8 text-green-600' />
              </div>
            </Card>
            <Card className='p-4'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-sm text-muted-foreground'>Total Runs</p>
                  <p className='text-2xl font-semibold mt-1'>
                    {schedules.reduce((sum, s) => sum + s.run_count, 0)}
                  </p>
                </div>
                <Clock className='h-8 w-8 text-brand-blue' />
              </div>
            </Card>
            <Card className='p-4'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-sm text-muted-foreground'>Failures</p>
                  <p className='text-2xl font-semibold mt-1 text-red-600'>
                    {schedules.reduce((sum, s) => sum + s.failure_count, 0)}
                  </p>
                </div>
                <Pause className='h-8 w-8 text-red-600' />
              </div>
            </Card>
          </div>
        )}

        {/* Schedules Table */}
        <Card className='border-gray-200 dark:border-border bg-white dark:bg-card'>
          <div className='overflow-x-auto'>
            <Table>
              <TableHeader>
                <TableRow className='border-b border-gray-200 dark:border-border'>
                  <TableHead className='text-gray-600 dark:text-gray-400'>
                    Schedule Name
                  </TableHead>
                  <TableHead className='text-gray-600 dark:text-gray-400'>
                    Description
                  </TableHead>
                  <TableHead className='text-gray-600 dark:text-gray-400'>
                    Schedule
                  </TableHead>
                  <TableHead className='text-gray-600 dark:text-gray-400'>
                    Controls
                  </TableHead>
                  <TableHead className='text-gray-600 dark:text-gray-400'>
                    Status
                  </TableHead>
                  <TableHead className='text-gray-600 dark:text-gray-400'>
                    Runs
                  </TableHead>
                  <TableHead className='text-gray-600 dark:text-gray-400'>
                    Last Run
                  </TableHead>
                  <TableHead className='text-gray-600 dark:text-gray-400'>
                    Next Run
                  </TableHead>
                  <TableHead className='text-gray-600 dark:text-gray-400 text-right'>
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {schedules.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={9}
                      className='text-center py-12 text-muted-foreground'
                    >
                      <Calendar className='h-12 w-12 mx-auto mb-4 text-gray-400' />
                      <p className='text-lg font-medium'>No schedules found</p>
                      <p className='text-sm mt-2'>
                        Create your first validation schedule to get started
                      </p>
                    </TableCell>
                  </TableRow>
                ) : (
                  schedules.map((schedule, index) => (
                    <motion.tr
                      key={schedule.schedule_id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className='border-b border-gray-200 dark:border-border'
                    >
                      <TableCell className='font-medium'>
                        {schedule.schedule_name}
                      </TableCell>
                      <TableCell>
                        <div
                          className='max-w-[200px] truncate'
                          title={schedule.description}
                        >
                          {schedule.description || "-"}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className='space-y-1'>
                          <div className='text-sm font-medium'>
                            {formatCronExpression(schedule.cron_expression)}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className='flex flex-wrap gap-1'>
                          {schedule.control_ids.slice(0, 2).map((controlId) => (
                            <Badge
                              key={controlId}
                              variant='outline'
                              className='text-xs'
                            >
                              {controlId}
                            </Badge>
                          ))}
                          {schedule.control_ids.length > 2 && (
                            <Badge variant='outline' className='text-xs'>
                              +{schedule.control_ids.length - 2} more
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(schedule.is_active)}
                      </TableCell>
                      <TableCell>
                        <div className='flex items-center gap-1'>
                          <Play className='h-3 w-3 text-gray-500' />
                          <span>{schedule.run_count}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className='flex items-center gap-1 text-sm'>
                          <Clock className='h-3 w-3 text-gray-500' />
                          <span>{formatDate(schedule.last_run_at)}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className='flex items-center gap-1 text-sm'>
                          <Calendar className='h-3 w-3 text-gray-500' />
                          <span>{formatDate(schedule.next_run_at)}</span>
                        </div>
                      </TableCell>
                      <TableCell className='text-right'>
                        <div className='flex items-center justify-end gap-2'>
                          <Button
                            variant='outline'
                            size='sm'
                            onClick={() => handleViewResults(schedule)}
                            title='View Results'
                            className='border-brand-blue text-brand-blue hover:bg-brand-blue hover:text-white'
                          >
                            <Eye className='h-4 w-4' />
                          </Button>
                          {pagePerms.canEdit && (
                            <Button
                              variant='ghost'
                              size='sm'
                              onClick={() =>
                                handleToggleSchedule(
                                  schedule.schedule_id,
                                  schedule.is_active
                                )
                              }
                              disabled={
                                togglingScheduleId === schedule.schedule_id
                              }
                              title={
                                schedule.is_active
                                  ? "Stop Schedule"
                                  : "Resume Schedule"
                              }
                              className={
                                schedule.is_active
                                  ? ""
                                  : "text-green-600 hover:text-green-700 hover:bg-green-50"
                              }
                            >
                              {togglingScheduleId === schedule.schedule_id ? (
                                <Loader2 className='h-4 w-4 animate-spin' />
                              ) : schedule.is_active ? (
                                <Pause className='h-4 w-4' />
                              ) : (
                                <Play className='h-4 w-4' />
                              )}
                            </Button>
                          )}
                          {pagePerms.canDelete && (
                            <Button
                              variant='outline'
                              size='sm'
                              onClick={() => openDeleteDialog(schedule)}
                              title='Delete'
                              className='border-red-500 text-red-500 hover:bg-red-500 hover:text-white'
                            >
                              <Trash2 className='h-4 w-4' />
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
      </div>

      {/* Delete Confirmation Dialog - Outside space-y-6 container */}
      <DeleteConfirmationModal
        open={isDeleteDialogOpen && scheduleToDelete !== null}
        onCancel={() => {
          setIsDeleteDialogOpen(false);
          setScheduleToDelete(null);
        }}
        onConfirm={handleDeleteSchedule}
        title='Delete Schedule'
        itemName={scheduleToDelete?.schedule_name}
        description='This action cannot be undone and will permanently remove the schedule.'
        isDeleting={deletingScheduleId !== null}
        zIndex={100}
      />

      {/* Schedule Results Dialog */}
      <ScheduleResultsDialog
        isOpen={isResultsDialogOpen}
        onClose={() => setIsResultsDialogOpen(false)}
        schedule={selectedScheduleForResults}
        expandedRuns={expandedRuns}
        onToggleRunExpansion={toggleRunExpansion}
      />
    </>
  );
}

// Separate component for Schedule Results Dialog to use React Query hook
function ScheduleResultsDialog({
  isOpen,
  onClose,
  schedule,
  expandedRuns,
  onToggleRunExpansion,
}: {
  isOpen: boolean;
  onClose: () => void;
  schedule: Schedule | null;
  expandedRuns: Set<string>;
  onToggleRunExpansion: (runId: string) => void;
}) {
  const { data: scheduleResults, isLoading: loadingResults } =
    useScheduleResults(schedule?.schedule_id);

  const formatRunTimestamp = (timestamp: string): string => {
    const date = new Date(timestamp);
    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getResultBadge = (result: string) => {
    const resultLower = result.toLowerCase();
    if (resultLower === "pass") {
      return (
        <Badge className='bg-green-100 text-green-700 border-0 text-xs'>
          PASS
        </Badge>
      );
    } else if (resultLower === "fail") {
      return (
        <Badge className='bg-red-100 text-red-700 border-0 text-xs'>FAIL</Badge>
      );
    } else if (resultLower === "partial") {
      return (
        <Badge className='bg-yellow-100 text-yellow-700 border-0 text-xs'>
          PARTIAL
        </Badge>
      );
    }
    return (
      <Badge className='bg-gray-100 text-gray-700 border-0 text-xs'>
        UNKNOWN
      </Badge>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='w-[65rem] max-w-[65rem] sm:max-w-[65rem] md:max-w-[65rem] lg:max-w-[65rem] xl:max-w-[65rem] max-h-[90vh] overflow-hidden flex flex-col'>
        <DialogHeader>
          <DialogTitle>Schedule Results: {schedule?.schedule_name}</DialogTitle>
          <DialogDescription>
            View execution results for this schedule
          </DialogDescription>
        </DialogHeader>
        <div className='overflow-y-auto flex-1 py-4'>
          {loadingResults ? (
            <div className='flex items-center justify-center py-12'>
              <div className='text-center'>
                <Loader2 className='h-8 w-8 animate-spin mx-auto mb-4 text-brand-blue' />
                <p className='text-muted-foreground'>Loading results...</p>
              </div>
            </div>
          ) : !scheduleResults ||
            !scheduleResults.runs ||
            scheduleResults.runs.length === 0 ? (
            <div className='flex items-center justify-center py-12'>
              <div className='text-center'>
                <Clock className='h-12 w-12 mx-auto mb-4 text-gray-400' />
                <p className='text-lg font-medium text-muted-foreground'>
                  No results found
                </p>
                <p className='text-sm text-muted-foreground mt-2'>
                  This schedule hasn't run yet or no results are available
                </p>
              </div>
            </div>
          ) : (
            <div className='space-y-4'>
              {/* Summary Stats */}
              <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
                <Card className='p-4'>
                  <div className='flex items-center justify-between'>
                    <div>
                      <p className='text-sm text-muted-foreground'>
                        Cron Job Runs
                      </p>
                      <p className='text-2xl font-semibold mt-1'>
                        {scheduleResults.total_runs ||
                          scheduleResults.runs.length}
                      </p>
                    </div>
                    <Play className='h-8 w-8 text-brand-blue' />
                  </div>
                </Card>
                <Card className='p-4'>
                  <div className='flex items-center justify-between'>
                    <div>
                      <p className='text-sm text-muted-foreground'>
                        Total Compliance Passed
                      </p>
                      <p className='text-2xl font-semibold mt-1 text-green-600'>
                        {scheduleResults.runs.reduce(
                          (sum: number, run: any) =>
                            sum + (run.passed_controls || 0),
                          0
                        )}
                      </p>
                    </div>
                    <Play className='h-8 w-8 text-green-600' />
                  </div>
                </Card>
                <Card className='p-4'>
                  <div className='flex items-center justify-between'>
                    <div>
                      <p className='text-sm text-muted-foreground'>
                        Total Compliance Failed
                      </p>
                      <p className='text-2xl font-semibold mt-1 text-red-600'>
                        {scheduleResults.runs.reduce(
                          (sum: number, run: any) =>
                            sum + (run.failed_controls || 0),
                          0
                        )}
                      </p>
                    </div>
                    <Pause className='h-8 w-8 text-red-600' />
                  </div>
                </Card>
                <Card className='p-4'>
                  <div className='flex items-center justify-between'>
                    <div>
                      <p className='text-sm text-muted-foreground'>Partial</p>
                      <p className='text-2xl font-semibold mt-1 text-yellow-600'>
                        {scheduleResults.runs.reduce(
                          (sum: number, run: any) =>
                            sum + (run.partial_controls || 0),
                          0
                        )}
                      </p>
                    </div>
                    <Clock className='h-8 w-8 text-yellow-600' />
                  </div>
                </Card>
              </div>

              {/* Runs List */}
              <div className='space-y-3'>
                {scheduleResults.runs.map((run: any) => (
                  <Card
                    key={run.run_id}
                    className='border-gray-200 dark:border-border overflow-hidden'
                  >
                    <div
                      className={`p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors rounded-t-lg ${
                        !expandedRuns.has(run.run_id) ? "rounded-b-lg" : ""
                      }`}
                      onClick={() => onToggleRunExpansion(run.run_id)}
                    >
                      <div className='flex items-center justify-between'>
                        <div className='flex-1'>
                          <div className='flex items-center gap-3 mb-2'>
                            <span className='font-medium text-sm'>
                              {run.run_id}
                            </span>
                            <Badge
                              className={
                                run.run_status === "COMPLETED"
                                  ? "bg-green-100 text-green-700 border-0 text-xs"
                                  : "bg-gray-100 text-gray-700 border-0 text-xs"
                              }
                            >
                              {run.run_status}
                            </Badge>
                          </div>
                          <div className='flex items-center gap-4 text-sm text-muted-foreground'>
                            <span>{formatRunTimestamp(run.run_timestamp)}</span>
                            <span>•</span>
                            <span>{run.run_duration_seconds}s duration</span>
                            <span>•</span>
                            <span>{run.total_controls} controls</span>
                          </div>
                          {run.notes && (
                            <p className='text-xs text-muted-foreground mt-1'>
                              {run.notes}
                            </p>
                          )}
                        </div>
                        <div className='flex items-center gap-4 ml-4'>
                          <div className='text-right'>
                            <div className='text-sm font-medium text-green-600'>
                              {run.passed_controls} Pass
                            </div>
                            <div className='text-sm font-medium text-red-600'>
                              {run.failed_controls} Fail
                            </div>
                            {run.partial_controls > 0 && (
                              <div className='text-sm font-medium text-yellow-600'>
                                {run.partial_controls} Partial
                              </div>
                            )}
                          </div>
                          <div className='text-right'>
                            <div className='text-xs text-muted-foreground'>
                              Pass Rate
                            </div>
                            <div className='text-sm font-semibold'>
                              {run.overall_pass_rate.toFixed(1)}%
                            </div>
                          </div>
                          <div className='flex items-center'>
                            {expandedRuns.has(run.run_id) ? (
                              <ChevronDown className='h-5 w-5 text-muted-foreground' />
                            ) : (
                              <ChevronRight className='h-5 w-5 text-muted-foreground' />
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Expanded Results */}
                    {expandedRuns.has(run.run_id) &&
                      run.results &&
                      run.results.length > 0 && (
                        <div className='border-t border-gray-200 dark:border-border p-4 space-y-4'>
                          {run.results.map((result: any, idx: number) => (
                            <Card
                              key={idx}
                              className='p-4 bg-gray-50 dark:bg-gray-900'
                            >
                              <div className='space-y-3'>
                                <div className='flex items-center justify-between'>
                                  <div>
                                    <div className='font-medium text-sm'>
                                      {result.control_id}
                                    </div>
                                    {result.control_name && (
                                      <div className='text-xs text-muted-foreground mt-1'>
                                        {result.control_name}
                                      </div>
                                    )}
                                  </div>
                                  <div className='flex items-center gap-2'>
                                    {getResultBadge(result.result)}
                                    <span className='text-xs text-muted-foreground'>
                                      {result.confidence}% confidence
                                    </span>
                                  </div>
                                </div>

                                {result.gaps && result.gaps.length > 0 && (
                                  <div>
                                    <div className='text-xs font-semibold text-red-600 mb-1'>
                                      Gaps:
                                    </div>
                                    <ul className='list-disc list-inside text-xs text-muted-foreground space-y-1'>
                                      {result.gaps.map(
                                        (gap: string, gapIdx: number) => (
                                          <li key={gapIdx}>{gap}</li>
                                        )
                                      )}
                                    </ul>
                                  </div>
                                )}

                                {result.reasoning && (
                                  <div>
                                    <div className='text-xs font-semibold mb-1'>
                                      Reasoning:
                                    </div>
                                    <p className='text-xs text-muted-foreground'>
                                      {result.reasoning}
                                    </p>
                                  </div>
                                )}

                                {result.recommendations &&
                                  result.recommendations.length > 0 && (
                                    <div>
                                      <div className='text-xs font-semibold text-blue-600 mb-1'>
                                        Recommendations:
                                      </div>
                                      <ul className='list-disc list-inside text-xs text-muted-foreground space-y-1'>
                                        {result.recommendations.map(
                                          (rec: string, recIdx: number) => (
                                            <li key={recIdx}>{rec}</li>
                                          )
                                        )}
                                      </ul>
                                    </div>
                                  )}
                              </div>
                            </Card>
                          ))}
                        </div>
                      )}
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant='outline' onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
