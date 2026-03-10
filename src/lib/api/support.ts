/**
 * Support / Contact form API
 * POST /api/support/submit/ — optional auth; anonymous users must send email.
 */

import { api2 } from "../api";
import { SupportSubmitRequest } from "../../types/api";

const DEFAULT_SUBJECT = "Support Request - Ablefield";

/**
 * Submit a contact support request.
 * Logged-in users: email and name are optional (profile used if omitted).
 * Anonymous users: email is required.
 */
export const submitSupportRequest = async (
  data: SupportSubmitRequest
): Promise<{ message?: string }> => {
  const body: Record<string, string> = {
    query: data.query.trim().slice(0, 5000),
    subject: (data.subject?.trim() || DEFAULT_SUBJECT),
  };
  if (data.name?.trim()) body.name = data.name.trim();
  if (data.email?.trim()) body.email = data.email.trim();
  const response = await api2.post<{ message?: string }>(
    "/api/support/submit/",
    body
  );
  return response.data;
};
