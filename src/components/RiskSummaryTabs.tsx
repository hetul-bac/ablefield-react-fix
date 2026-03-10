import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { AlertTriangle } from "lucide-react";
import { Loader2 } from "lucide-react";
import {
  useConnectorData,
  extractConnectionIds,
} from "../hooks/useConnectorData";
import { useValidationResultsSummaryQuery } from "../hooks/useHealthcare";
import { getSoxControlLabel } from "../constants/sox-controls";

interface RiskSummaryTabsProps {
  /** When provided (e.g. PeopleSoft for finance), use this connector ID. Otherwise uses AWS HIPAA. */
  connectorId?: string | null;
}

export function RiskSummaryTabs({
  connectorId: connectorIdProp,
}: RiskSummaryTabsProps = {}) {
  const { data: connectorData } = useConnectorData();
  const connectionIds = connectorData
    ? extractConnectionIds(connectorData)
    : {};
  const awsHipaaConnectionId = connectionIds["aws-hipaa"];
  const effectiveConnectorId = connectorIdProp ?? awsHipaaConnectionId;

  const { data: validationSummary = null, isPending: loadingSummary } =
    useValidationResultsSummaryQuery(effectiveConnectorId ?? null);

  const getSeverityBadgeColor = (severity: string) => {
    switch (severity.toUpperCase()) {
      case "CRITICAL":
        return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-300";
      case "HIGH":
        return "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-orange-300";
      case "MEDIUM":
        return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 border-yellow-300";
      case "LOW":
        return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-300";
      default:
        return "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400 border-gray-300";
    }
  };

  return (
    <div className='w-full'>
      <div className='mb-6'>
        <div className='flex items-center gap-2'>
          <AlertTriangle className='w-5 h-5 text-red-600' />
          <h2 className='text-xl font-semibold text-brand-blue dark:text-white'>
            Recurring Violations
          </h2>
        </div>
      </div>

      {loadingSummary ? (
        <div className='flex items-center justify-center py-12'>
          <Loader2 className='h-8 w-8 animate-spin text-brand-teal' />
          <span className='ml-3 text-gray-600 dark:text-gray-400'>
            Loading validation results...
          </span>
        </div>
      ) : validationSummary ? (
        <Card className='p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]'>
          <div className='flex items-center justify-between mb-6'>
            <h3 className='text-lg font-semibold text-brand-blue dark:text-white'>
              Control Breakdown
            </h3>
            <Badge variant='outline'>
              Total Controls: {validationSummary.breakdown_count}
            </Badge>
          </div>
          <div className='space-y-4'>
            {validationSummary.breakdown_by_control?.length > 0 ? (
              validationSummary.breakdown_by_control.map((control) => (
                <div
                  key={control.control_id}
                  className='p-4 border border-gray-200 dark:border-[oklch(0.269_0_0)] rounded-lg'
                >
                  <div className='flex items-start justify-between gap-4 mb-3'>
                    <div className='flex-1'>
                      <h4 className='font-semibold text-brand-blue dark:text-white'>
                        {getSoxControlLabel(control.control_id) ??
                          control.control_id}
                      </h4>
                      <p className='text-sm text-gray-600 dark:text-gray-400 mt-1'>
                        {getSoxControlLabel(control.control_id) && (
                          <span className='text-muted-foreground'>
                            {control.control_id}
                          </span>
                        )}
                        {getSoxControlLabel(control.control_id) && " • "}
                        Failure Rate: {Math.round(control.fail_rate)}% •
                        Failures: {control.fail_count} / {control.total}
                      </p>
                    </div>
                    <Badge
                      className={getSeverityBadgeColor(control.fail_level)}
                    >
                      {control.fail_level}
                    </Badge>
                  </div>

                  {control.latest_validation?.gaps &&
                    control.latest_validation.gaps.length > 0 && (
                      <div className='mt-3'>
                        <p className='text-sm font-medium text-red-700 dark:text-red-400 mb-2'>
                          Gaps Identified:
                        </p>
                        <ul
                          className='list-disc list-inside space-y-1 text-sm text-gray-600 dark:text-gray-400'
                          aria-label='Gaps Identified'
                        >
                          {control.latest_validation.gaps.map((gap, idx) => (
                            <li key={`gap-${idx}`}>{gap}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                  {control.latest_validation?.recommendations &&
                    control.latest_validation.recommendations.length > 0 && (
                      <div className='mt-3 pt-3 border-t border-gray-200 dark:border-[oklch(0.269_0_0)]'>
                        <p className='text-sm font-medium text-brand-blue dark:text-white mb-2'>
                          Recommendations:
                        </p>
                        <ul
                          className='list-disc list-inside space-y-1 text-sm text-gray-600 dark:text-gray-400'
                          aria-label='Recommendations'
                        >
                          {control.latest_validation.recommendations.map(
                            (rec, idx) => (
                              <li key={`rec-${idx}`}>{rec}</li>
                            )
                          )}
                        </ul>
                      </div>
                    )}
                </div>
              ))
            ) : (
              <p className='text-sm text-gray-600 dark:text-gray-400 text-center py-8'>
                No violations found
              </p>
            )}
          </div>
        </Card>
      ) : (
        <div className='text-center py-12 text-gray-600 dark:text-gray-400'>
          No summary data available
        </div>
      )}
    </div>
  );
}
