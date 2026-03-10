/**
 * Authentication hooks using React Query
 */

import { useQuery } from "@tanstack/react-query";
import { getCurrentUserInfo } from "../lib/api/auth";
import { UserInfo } from "../types/api";

/**
 * Get current authenticated user info
 */
export const useCurrentUser = () => {
  return useQuery<UserInfo, Error>({
    queryKey: ["auth", "me"],
    queryFn: getCurrentUserInfo,
    retry: 1,
    staleTime: Infinity, // Only refetch when cache is invalidated (e.g. after login, profile update)
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });
};
