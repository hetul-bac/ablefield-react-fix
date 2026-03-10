/**
 * Financial/SOX API hooks using React Query
 * Same summary API pattern as healthcare; uses PeopleSoft connector ID.
 */

import { useMutation } from "@tanstack/react-query";
import {
  getValidationResultsSummary,
  type ValidationResultsSummaryResponse,
} from "../lib/api/sox";

/**
 * Hook to fetch validation results summary for finance overview
 * Pass PeopleSoft connector ID (same API pattern as healthcare overview with AWS HIPAA connector ID)
 */
export const useFinancialValidationResultsSummary = () => {
  return useMutation<ValidationResultsSummaryResponse, Error, string>({
    mutationFn: (connectorId: string) =>
      getValidationResultsSummary(connectorId),
  });
};
