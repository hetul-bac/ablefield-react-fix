import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { TableSkeleton } from "./ui/table-skeleton";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Scan } from "../lib/api/scans";
import { format } from "date-fns";
import { ExternalLink, Calendar, Globe, Eye, Trash2 } from "lucide-react";
import { DeleteConfirmationModal } from "./ui/DeleteConfirmationModal";
import { deleteScan } from "../lib/api/scans";
import {
  showSuccessToast,
  showErrorToast,
  showLoadingToast,
  dismissToast,
} from "../lib/toast-notifications";

interface ScansTableProps {
  scans: Scan[];
  onRefreshScans?: () => void;
  isLoading?: boolean;
}

const getStatusBadgeVariant = (status: string) => {
  switch (status.toLowerCase()) {
    case "completed":
      return "default";
    case "running":
    case "in_progress":
      return "secondary";
    case "failed":
    case "error":
      return "destructive";
    case "pending":
      return "outline";
    default:
      return "secondary";
  }
};

/** Format duration in seconds to e.g. "2m 30s" or "1h 5m 20s" */
function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  if (m < 60) return s > 0 ? `${m}m ${s}s` : `${m}m`;
  const h = Math.floor(m / 60);
  const min = m % 60;
  const parts = [`${h}h`, min > 0 ? `${min}m` : null, s > 0 ? `${s}s` : null].filter(Boolean);
  return parts.join(" ");
}

export function ScansTable({
  scans,
  onRefreshScans,
  isLoading = false,
}: ScansTableProps) {
  const navigate = useNavigate();
  const [scanToDelete, setScanToDelete] = useState<Scan | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleViewResults = (scan: Scan) => {
    // Navigate to the scan report detail page
    navigate(`/reports/scan/${scan.project}/${scan.id}`);
  };

  const handleDeleteClick = (scan: Scan) => {
    setScanToDelete(scan);
  };

  const handleDeleteConfirm = async () => {
    if (!scanToDelete) return;

    setIsDeleting(true);
    const toastId = showLoadingToast("Deleting scan...");

    try {
      await deleteScan(scanToDelete.project, scanToDelete.id);
      dismissToast(toastId);
      showSuccessToast("Scan deleted successfully");
      setScanToDelete(null);
      // Refresh the scans list
      if (onRefreshScans) {
        onRefreshScans();
      }
    } catch (error: any) {
      dismissToast(toastId);
      const errorMessage =
        error.response?.data?.error ||
        error.response?.data?.message ||
        error.message ||
        "Failed to delete scan";
      showErrorToast(errorMessage);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setScanToDelete(null);
  };

  if (isLoading) {
    return (
      <div className='rounded-md border'>
        <TableSkeleton columns={8} rows={5} />
      </div>
    );
  }

  if (scans.length === 0) {
    return (
      <div className='text-center py-12 text-muted-foreground'>
        <Globe className='w-12 h-12 mx-auto mb-4 opacity-20' />
        <p className='text-sm'>No scans found for this project</p>
      </div>
    );
  }

  return (
    <>
      <div className='rounded-md border'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Target URL</TableHead>
              <TableHead>Project</TableHead>
              <TableHead>Scan Type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
              <TableHead>Completed</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead className='text-center'>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {scans.map((scan, index) => (
              <motion.tr
                key={scan.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className='border-b'
              >
                <TableCell>
                  <div className='flex items-center gap-2'>
                    <a
                      href={scan.target_url}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='text-brand-teal hover:text-brand-teal/80 inline-flex items-center gap-1'
                      aria-label='Open target URL'
                    >
                      <ExternalLink className='h-3 w-3 flex-shrink-0' />
                    </a>
                    <a
                      href={scan.target_url}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='text-brand-teal hover:underline truncate max-w-xs'
                    >
                      {scan.target_url}
                    </a>
                  </div>
                </TableCell>
                <TableCell>
                  <span className='text-sm'>{scan.project_name || "N/A"}</span>
                </TableCell>
                <TableCell>
                  <Badge variant='outline' className='capitalize'>
                    {scan.scan_type}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={getStatusBadgeVariant(scan.status)}>
                    {scan.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                    <Calendar className='w-4 h-4' />
                    {format(new Date(scan.created_at), "MMM dd, yyyy HH:mm:ss")}
                  </div>
                </TableCell>
                <TableCell>
                  {scan.completed_at ? (
                    <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                      <Calendar className='w-4 h-4' />
                      {format(
                        new Date(scan.completed_at),
                        "MMM dd, yyyy HH:mm:ss"
                      )}
                    </div>
                  ) : (
                    <span className='text-sm text-muted-foreground'>-</span>
                  )}
                </TableCell>
                <TableCell>
                  {scan.duration_seconds != null && scan.duration_seconds >= 0 ? (
                    <span className='text-sm text-muted-foreground'>
                      {formatDuration(scan.duration_seconds)}
                    </span>
                  ) : (
                    <span className='text-sm text-muted-foreground'>-</span>
                  )}
                </TableCell>
                <TableCell>
                  <div className='flex justify-center gap-2'>
                    <Button
                      variant='ghost'
                      size='sm'
                      onClick={() => handleViewResults(scan)}
                      className='text-gray-700 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-300 dark:hover:text-white dark:hover:bg-gray-800'
                      title='View scan results'
                    >
                      <Eye className='w-4 h-4' />
                    </Button>
                    <Button
                      variant='ghost'
                      size='sm'
                      onClick={() => handleDeleteClick(scan)}
                      className='text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20'
                      title='Delete scan'
                    >
                      <Trash2 className='w-4 h-4' />
                    </Button>
                  </div>
                </TableCell>
              </motion.tr>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        open={scanToDelete !== null}
        onCancel={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        isDeleting={isDeleting}
        title='Delete Scan'
        itemName={scanToDelete?.target_url}
        description='This action cannot be undone. All scan results and data will be permanently deleted.'
        deleteButtonLabel='Delete Scan'
      />
    </>
  );
}
