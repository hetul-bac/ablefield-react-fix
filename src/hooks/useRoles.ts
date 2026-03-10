/**
 * Roles management hooks using React Query
 */

import { useQuery } from "@tanstack/react-query";
import { getCompanyRoles } from "../lib/api/companies";
import { Role } from "../types/api";

/**
 * Get list of company roles (admin panel).
 * Fetches from GET /api/company-roles/
 */
export const useCompanyRoles = (enabled: boolean = true) => {
  return useQuery<Role[], Error>({
    queryKey: ["company-roles"],
    queryFn: getCompanyRoles,
    enabled,
  });
};
