import { Download, Link2, Trash2 } from "lucide-react";
import { Button } from "./ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { format } from "date-fns";

export interface JawsReportRow {
  id: string;
  pageUrl?: string | null;
  originalFilename?: string | null;
  fileFormat?: string | null;
  manualCheck?: string | null;
  uploadedByEmail?: string | null;
  uploadedAt?: string | null;
}

interface JawsRecordsTableProps {
  reports: JawsReportRow[];
  onLinkReport: (reportId: string) => void;
  onDeleteReport: (reportId: string) => void;
  onExportReport: (reportId: string, format: "csv" | "xlsx") => void;
}

export function JawsRecordsTable({
  reports,
  onLinkReport,
  onDeleteReport,
  onExportReport,
}: JawsRecordsTableProps) {
  if (reports.length === 0) {
    return (
      <div className="border border-gray-200 rounded-lg p-12 text-center bg-white">
        <div className="max-w-md mx-auto">
          <h3 className="text-brand-blue dark:text-white mb-2">
            No JAWS Reports Yet
          </h3>
          <p className="text-muted-foreground mb-6">
            Upload a JAWS Inspect report to see it listed here.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Records Table */}
      <div className="border border-gray-200 rounded-lg bg-white overflow-hidden">
        <div className="overflow-x-auto px-3 py-2">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="min-w-[160px]">Uploaded</TableHead>
                <TableHead className="min-w-[240px]">Page URL</TableHead>
                <TableHead className="min-w-[140px]">Filename</TableHead>
                <TableHead className="min-w-[120px]">Format</TableHead>
                <TableHead className="min-w-[220px]">Uploaded By</TableHead>
                <TableHead className="min-w-[140px]">Linked</TableHead>
                <TableHead className="min-w-[140px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reports.map((report) => (
                <TableRow key={report.id}>
                  <TableCell className="text-sm">
                    {report.uploadedAt
                      ? format(new Date(report.uploadedAt), "MMM dd, yyyy HH:mm")
                      : "—"}
                  </TableCell>
                  <TableCell className="text-sm">
                    {report.pageUrl ? (
                      <a
                        href={report.pageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-brand-teal hover:text-brand-blue text-sm underline"
                      >
                        {report.pageUrl}
                      </a>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell className="text-sm max-w-[180px] truncate">
                    {report.originalFilename || "—"}
                  </TableCell>
                  <TableCell className="text-sm">
                    {report.fileFormat?.toUpperCase?.() || "—"}
                  </TableCell>
                  <TableCell className="text-sm">
                    {report.uploadedByEmail || "—"}
                  </TableCell>
                  <TableCell className="text-sm">
                    {report.manualCheck ? "Linked" : "Not linked"}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onLinkReport(report.id)}
                        className="text-brand-teal border-brand-teal hover:bg-brand-teal hover:text-white"
                      >
                        <Link2 className="w-4 h-4 mr-1" />
                        Link
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-muted-foreground hover:text-foreground"
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40">
                          <DropdownMenuItem
                            onClick={() => onExportReport(report.id, "csv")}
                            className="cursor-pointer"
                          >
                            Export CSV
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => onExportReport(report.id, "xlsx")}
                            className="cursor-pointer"
                          >
                            Export XLSX
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDeleteReport(report.id)}
                        className="text-destructive hover:text-destructive hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <div className="text-sm text-muted-foreground">
        <p>
          Total reports:{" "}
          <span className="text-brand-blue">{reports.length}</span>
        </p>
      </div>
    </div>
  );
}
