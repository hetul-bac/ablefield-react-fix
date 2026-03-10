/**
 * Company management hooks using React Query
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getCompanies,
  getCompany,
  createCompany,
  updateCompany,
} from "../lib/api/companies";
import { Company, CreateCompanyRequest } from "../types/api";

/**
 * Get list of user's companies
 * Only enabled for Platform Super Admins
 */
export const useCompanies = (enabled: boolean = true) => {
  return useQuery<Company[], Error>({
    queryKey: ["companies"],
    queryFn: getCompanies,
    enabled: enabled, // Only fetch if enabled (for Platform Super Admins)
  });
};

/**
 * Get single company by ID
 */
export const useCompany = (companyId: string | undefined) => {
  return useQuery<Company, Error>({
    queryKey: ["companies", companyId],
    queryFn: () => getCompany(companyId!),
    enabled: !!companyId,
  });
};

/**
 * Create company mutation (Platform Super Admin only)
 */
export const useCreateCompany = () => {
  const queryClient = useQueryClient();

  return useMutation<Company, Error, CreateCompanyRequest>({
    mutationFn: createCompany,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["companies"] });
    },
  });
};

/**
 * Update company mutation
 */
export const useUpdateCompany = (companyId: string) => {
  const queryClient = useQueryClient();

  return useMutation<
    Company,
    Error,
    Partial<CreateCompanyRequest>
  >({
    mutationFn: (data) => updateCompany(companyId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["companies"] });
      queryClient.invalidateQueries({ queryKey: ["companies", companyId] });
    },
  });
};

