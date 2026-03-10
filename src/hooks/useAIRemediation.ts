/**
 * AI Remediation Learning API hook
 */

import { useMutation } from "@tanstack/react-query";
import api from "../lib/api";
import { useAppSelector } from "../store/hooks";

export interface EnableAIRemediationResponse {
  success: boolean;
  message: string;
  connector?: {
    connection_status: string;
    connector_id: string;
    connector_name: string;
    connector_type: string;
    created_at: string;
    created_by: string;
    is_active: boolean;
    organization_id: string;
    user_info: {
      email: string;
      full_name: string;
      user_id: string;
    };
  };
}

export interface EnableAIRemediationRequest {
  user_id?: string;
  org_id?: string;
}

/**
 * API function to enable AI remediation learning
 */
async function enableAIRemediation(
  userId: string,
  organizationId: string
): Promise<EnableAIRemediationResponse> {
  const { data } = await api.post<EnableAIRemediationResponse>(
    "/api/connector/ai-learning/create",
    {
      user_id: userId,
      org_id: organizationId,
    }
  );

  return data;
}

/**
 * Hook to enable AI remediation learning
 */
export function useEnableAIRemediation() {
  const { userInfo } = useAppSelector((state) => state.user);
  const companyMembership = userInfo?.company_memberships?.[0];
  const organizationId = companyMembership?.id || companyMembership?.company_id || "";
  const userId = userInfo?.id || "";

  return useMutation({
    mutationFn: () => enableAIRemediation(userId, organizationId),
    retry: 0,
  });
}

export interface DisableAIRemediationResponse {
  success: boolean;
  message: string;
}

/**
 * API function to disable/delete AI remediation learning connector
 */
async function disableAIRemediation(
  connectorId: string
): Promise<DisableAIRemediationResponse> {
  const { data } = await api.delete<DisableAIRemediationResponse>(
    `/api/connector/ai-learning/${connectorId}`
  );

  return data;
}

/**
 * Hook to disable/delete AI remediation learning
 */
export function useDisableAIRemediation() {
  return useMutation({
    mutationFn: disableAIRemediation,
    retry: 0,
  });
}

