/**
 * AWS Connection Hooks
 * TanStack Query hooks for AWS HIPAA connector
 */

import { useMutation } from "@tanstack/react-query";
import { v4 as uuidv4 } from "uuid";
import api from "../lib/api";
import { useAppSelector } from "../store/hooks";

// Response type for generate external ID API
export interface AWSExternalIdResponse {
  external_id: string;
  instructions: {
    step_1: string;
    step_2: string;
    step_3: string;
    step_4: string;
    step_5: string;
    step_6: string;
    step_7: string;
  };
  organization_id: string;
  sample_trust_policy: {
    Version: string;
    Statement: Array<{
      Action: string;
      Effect: string;
      Principal: { AWS: string };
      Condition?: { StringEquals?: { "sts:ExternalId": string } };
    }>;
  };
  success: boolean;
  trust_account_id: string;
}

// Request type for create connection API
export interface AWSCreateConnectionRequest {
  role_arn: string;
  external_id: string;
  organization_id: string;
  verify_immediately: boolean;
  created_by: string;
}

// Response type for create connection API
export interface AWSCreateConnectionResponse {
  success: boolean;
  message?: string;
  connection_id?: string;
}

/**
 * API function to generate external ID
 */
async function generateExternalId(organizationId: string): Promise<AWSExternalIdResponse> {
  const { data } = await api.post<AWSExternalIdResponse>(
    "/api/aws/connection/generate-external-id",
    {
      organization_id: organizationId,
    }
  );

  return data;
}

/**
 * API function to create AWS connection
 */
async function createAWSConnection(
  payload: Omit<AWSCreateConnectionRequest, "created_by">,
  userId: string
): Promise<AWSCreateConnectionResponse> {
  const { data } = await api.post<AWSCreateConnectionResponse>(
    "/api/aws/connection/create",
    {
      ...payload,
      created_by: userId,
    }
  );

  return data;
}

/**
 * Hook to generate AWS external ID
 */
export function useGenerateExternalId() {
  const { userInfo } = useAppSelector((state) => state.user);
  const companyMembership = userInfo?.company_memberships?.[0];
  const organizationId = companyMembership?.id || companyMembership?.company_id || "";

  return useMutation({
    mutationFn: () => generateExternalId(organizationId),
    retry: 1,
  });
}

/**
 * Hook to create AWS connection
 */
export function useCreateAWSConnection() {
  const { userInfo } = useAppSelector((state) => state.user);
  const userId = userInfo?.id || "";

  return useMutation({
    mutationFn: (payload: Omit<AWSCreateConnectionRequest, "created_by">) =>
      createAWSConnection(payload, userId),
    retry: 0,
  });
}
