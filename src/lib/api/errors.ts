/**
 * API2 error response format
 * All API errors follow a consistent JSON structure for single or multiple (validation) errors.
 */

/** Single error object in API2 responses */
export interface Api2ErrorItem {
  code: string;
  message: string;
  field: string | null;
  details?: Record<string, unknown> | null;
  action_required?: string | null;
}

/** Single error response: success false + error object */
export interface Api2SingleErrorResponse {
  success: false;
  error: Api2ErrorItem;
  errors: null;
}

/** Validation (multiple) error response: success false + errors array */
export interface Api2ValidationErrorResponse {
  success: false;
  error: null;
  errors: Array<{
    code: string;
    message: string;
    field?: string | null;
    details?: Record<string, unknown> | null;
    action_required?: string | null;
  }>;
}

export type Api2ErrorResponse = Api2SingleErrorResponse | Api2ValidationErrorResponse;

/** HTTP status codes used by API2 */
export const API2_STATUS = {
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  METHOD_NOT_ALLOWED: 405,
  CONFLICT: 409,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
} as const;

/**
 * Check if response data is an API2 error response.
 */
export function isApi2ErrorResponse(data: unknown): data is Api2ErrorResponse {
  if (!data || typeof data !== "object") return false;
  const d = data as Record<string, unknown>;
  return d.success === false && (d.error != null || (Array.isArray(d.errors) && d.errors.length > 0));
}

/**
 * Get a single human-readable message from API2 error response.
 * Prefers error.message for single errors, or the first validation error message.
 */
export function getApi2ErrorMessage(data: unknown): string | null {
  if (!isApi2ErrorResponse(data)) return null;
  if (data.error) return data.error.message;
  if (data.errors?.length) return data.errors[0].message;
  return null;
}

/**
 * Get all messages (e.g. for validation summary).
 * Returns one message for single error, or array of messages for validation errors.
 */
export function getApi2ErrorMessages(data: unknown): string[] {
  if (!isApi2ErrorResponse(data)) return [];
  if (data.error) return [data.error.message];
  if (data.errors?.length) return data.errors.map((e) => e.message);
  return [];
}

/**
 * Get field-to-message map for validation errors (useful for form field errors).
 */
export function getApi2FieldErrors(data: unknown): Record<string, string> {
  const map: Record<string, string> = {};
  if (!data || typeof data !== "object") return map;
  const d = data as Record<string, unknown>;
  if (d.success !== false || !Array.isArray(d.errors)) return map;
  for (const e of d.errors as Array<{ field?: string | null; message?: string }>) {
    const field = e.field ?? "form";
    if (e.message) map[field] = e.message;
  }
  return map;
}
