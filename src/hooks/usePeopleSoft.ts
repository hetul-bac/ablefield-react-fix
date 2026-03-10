/**
 * PeopleSoft / Oracle ERP connection hooks
 */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../lib/api";

export interface PeopleSoftConnectionRequest {
  organization_id: string;
  connector_name: string;
  connector_type: string;
  base_url: string;
  username: string;
  password: string;
  node_name: string;
  /** Legacy; prefer peoplesoft_connection_metadata for new API */
  connection_metadata?: {
    environment: string;
    version: string;
    modules: string[];
  };
  peoplesoft_connection_metadata?: {
    environment: string;
    version: string;
    modules: string[];
    sox_queries?: string[];
  };
  peoplesoft_dcaa_connection_metadata?: {
    environment: string;
    version: string;
    modules: string[];
    dcaa_queries: string[];
    enable_dcaa: boolean;
  };
  created_by: string;
  verify_immediately?: boolean;
}

export interface PeopleSoftConnectionResponse {
  success: boolean;
  message: string;
  connection_id?: string;
}

/** Payload for updating DCAA and SOX (PUT /api/peoplesoft/:connectionId) */
export interface PeopleSoftUpdateDcaaRequest {
  peoplesoft_dcaa_connection_metadata: {
    dcaa_queries: string[];
    enable_dcaa: boolean;
  };
  peoplesoft_connection_metadata: {
    sox_queries: string[];
    enable_sox: boolean;
  };
}

/** Payload for updating SOX queries (PUT /api/peoplesoft/:connectionId) */
export interface PeopleSoftUpdateSoxRequest {
  sox_queries: string[];
}

/**
 * Create PeopleSoft connection
 */
export const createPeopleSoftConnection = async (
  data: PeopleSoftConnectionRequest
): Promise<PeopleSoftConnectionResponse> => {
  const response = await api.post<PeopleSoftConnectionResponse>(
    "/api/peoplesoft/connections/create",
    data
  );
  return response.data;
};

/**
 * Update PeopleSoft connection (DCAA queries only).
 * PUT /api/peoplesoft/:connectionId
 */
export const updatePeopleSoftDcaaQueries = async (
  connectionId: string,
  data: PeopleSoftUpdateDcaaRequest
): Promise<PeopleSoftConnectionResponse> => {
  const response = await api.put<PeopleSoftConnectionResponse>(
    `/api/peoplesoft/${connectionId}`,
    data
  );
  return response.data;
};

/**
 * Update PeopleSoft connection (SOX queries).
 * PUT /api/peoplesoft/:connectionId with body { sox_queries: string[] }
 */
export const updatePeopleSoftSoxQueries = async (
  connectionId: string,
  data: PeopleSoftUpdateSoxRequest
): Promise<PeopleSoftConnectionResponse> => {
  const response = await api.put<PeopleSoftConnectionResponse>(
    `/api/peoplesoft/${connectionId}`,
    data
  );
  return response.data;
};

/**
 * Hook to create PeopleSoft connection
 */
export const useCreatePeopleSoftConnection = () => {
  const queryClient = useQueryClient();

  return useMutation<
    PeopleSoftConnectionResponse,
    Error,
    PeopleSoftConnectionRequest
  >({
    mutationFn: createPeopleSoftConnection,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["connectors"] });
    },
  });
};

/**
 * Hook to update PeopleSoft DCAA queries only
 */
export const useUpdatePeopleSoftDcaaQueries = () => {
  const queryClient = useQueryClient();

  return useMutation<
    PeopleSoftConnectionResponse,
    Error,
    { connectionId: string; data: PeopleSoftUpdateDcaaRequest }
  >({
    mutationFn: ({ connectionId, data }) =>
      updatePeopleSoftDcaaQueries(connectionId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["connectors"] });
    },
  });
};

/**
 * Hook to update PeopleSoft SOX queries
 */
export const useUpdatePeopleSoftSoxQueries = () => {
  const queryClient = useQueryClient();

  return useMutation<
    PeopleSoftConnectionResponse,
    Error,
    { connectionId: string; data: PeopleSoftUpdateSoxRequest }
  >({
    mutationFn: ({ connectionId, data }) =>
      updatePeopleSoftSoxQueries(connectionId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["connectors"] });
    },
  });
};
