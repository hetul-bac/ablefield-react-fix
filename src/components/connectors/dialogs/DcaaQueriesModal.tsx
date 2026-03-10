import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../ui/dialog";
import { Badge } from "../../ui/badge";
import { CheckCircle2, XCircle, Database } from "lucide-react";

/** Connection details shape for PeopleSoft DCAA (from get connected connector API) */
export interface DcaaConnectionMetadata {
  dcaa_queries?: string[];
  query_validation?: {
    dcaa?: Record<
      string,
      {
        accessible?: boolean;
        message?: string;
        rows_available?: number;
        status?: string;
      }
    >;
  };
  [key: string]: unknown;
}

export interface DcaaQueriesModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Connector details from API (details.connection_metadata must contain dcaa_queries and query_validation.dcaa) */
  connectionDetails?: {
    connection_metadata?: DcaaConnectionMetadata;
    [key: string]: unknown;
} | null;
}

export function DcaaQueriesModal({
  open,
  onOpenChange,
  connectionDetails,
}: DcaaQueriesModalProps) {
  const metadata = connectionDetails?.connection_metadata;
  const dcaaQueries = metadata?.dcaa_queries ?? [];
  const validation = metadata?.query_validation?.dcaa ?? {};

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Database className="h-5 w-5 text-brand-blue" />
            DCAA checked queries
          </DialogTitle>
          <DialogDescription>
            Queries validated for the PeopleSoft Production (DCAA) connector and their status.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-2 max-h-[60vh] overflow-y-auto">
          {dcaaQueries.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No DCAA queries have been checked yet.
            </p>
          ) : (
            <ul className="space-y-2" aria-label="DCAA queries">{dcaaQueries.map((queryName) => {
                const result = validation[queryName];
                const success = result?.status === "success" || result?.accessible === true;
                return (
                  <li
                    key={queryName}
                    className="flex items-start gap-3 rounded-lg border border-border bg-card p-3 text-sm"
                  >
                    <span className="mt-0.5 shrink-0">
                      {success ? (
                        <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                      ) : (
                        <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-brand-blue dark:text-white break-all">
                        {queryName}
                      </p>
                      {result?.message != null && (
                        <p className="text-muted-foreground mt-1">
                          {result.message}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-2 mt-2">
                        {result?.status != null && (
                          <Badge
                            variant={success ? "default" : "secondary"}
                            className={
                              success
                                ? "bg-green-600 hover:bg-green-600"
                                : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                            }
                          >
                            {result.status}
                          </Badge>
                        )}
                        {result?.rows_available != null && (
                          <Badge variant="outline">
                            {result.rows_available} row
                            {result.rows_available !== 1 ? "s" : ""} available
                          </Badge>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}</ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
