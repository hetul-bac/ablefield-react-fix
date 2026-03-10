/**
 * Healthcare/HIPAA API hooks using React Query
 */

import { useMutation, useQuery } from "@tanstack/react-query";
import {
  getRiskDashboard,
  getRiskSummary,
  getRecurringViolations,
  getRiskyBehaviors,
  getValidationResultsSummary,
  type RiskDashboardResponse,
  type RiskSummaryResponse,
  type RecurringViolationsResponse,
  type RiskyBehaviorsResponse,
  type ValidationResultsSummaryResponse,
} from "../lib/api/healthcare";

/** Query key for validation results summary (shared so overview only hits API once). */
export const VALIDATION_RESULTS_SUMMARY_QUERY_KEY = [
  "healthcare",
  "validationResultsSummary",
] as const;

/**
 * Hook to fetch risk dashboard data using mutation
 * This allows manual control over when the API is called
 */
export const useRiskDashboard = () => {
  return useMutation<RiskDashboardResponse, Error, string>({
    mutationFn: (connectorId: string) => getRiskDashboard(connectorId),
  });
};

/**
 * Hook to fetch risk summary data using mutation
 * This allows manual control over when the API is called
 */
export const useRiskSummary = () => {
  return useMutation<RiskSummaryResponse, Error, string>({
    mutationFn: (connectorId: string) => getRiskSummary(connectorId),
  });
};

/**
 * Hook to fetch recurring violations data using mutation
 * This allows manual control over when the API is called
 */
export const useRecurringViolations = () => {
  return useMutation<
    RecurringViolationsResponse,
    Error,
    { connectorId: string; timeWindowDays?: number }
  >({
    mutationFn: ({ connectorId, timeWindowDays = 90 }) =>
      getRecurringViolations(connectorId, timeWindowDays),
  });
};

/**
 * Hook to fetch risky behaviors data using mutation
 * This allows manual control over when the API is called
 */
export const useRiskyBehaviors = () => {
  return useMutation<
    RiskyBehaviorsResponse,
    Error,
    { connectorId: string; timeWindowDays?: number }
  >({
    mutationFn: ({ connectorId, timeWindowDays = 90 }) =>
      getRiskyBehaviors(connectorId, timeWindowDays),
  });
};

/**
 * Hook to fetch validation results summary using mutation
 * This allows manual control over when the API is called
 */
export const useValidationResultsSummary = () => {
  return useMutation<ValidationResultsSummaryResponse, Error, string>({
    mutationFn: (connectorId: string) =>
      getValidationResultsSummary(connectorId),
  });
};

/**
 * Shared query for validation results summary. Use this on the healthcare overview
 * so the summary API is only hit once (ComplianceHealthcarePage and RiskSummaryTabs
 * share the same cache).
 * @param connectorId AWS HIPAA connector ID, or null to disable the query
 */
export const useValidationResultsSummaryQuery = (
  connectorId: string | null
) => {
  return useQuery({
    queryKey: [...VALIDATION_RESULTS_SUMMARY_QUERY_KEY, connectorId],
    queryFn: () => getValidationResultsSummary(connectorId!),
    enabled: !!connectorId,
  });
};
