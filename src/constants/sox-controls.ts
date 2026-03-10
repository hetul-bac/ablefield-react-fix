/**
 * SOX (Finance) Control ID to display label mapping.
 * Used in Validation History and other display components for financial compliance.
 */
export const SOX_CONTROL_ID_TO_LABEL: Record<string, string> = {
  P10A: "Approvals & Authorizations",
  P10B: "Verifications & Reconciliations",
  P10C: "Segregation of Duties",
  P10D: "Supervisory Reviews",
  P10E: "Physical & Custodial Controls",
  P11A: "Logical Access Controls",
  P11B: "Change Management Controls",
  P11C: "IT Operations Controls",
  P11D: "Application Input Controls",
  P11E: "App Processing & Output Controls",
  P12A: "Policies & Procedures",
  P12B: "Procedure Deployment",
  P12C: "Training & Communication",
  P12D: "Exception Handling",
};

/** SOX control code pattern (e.g. P10A, P12D) for extracting from strings like "A-123 Control P10A" */
const SOX_CODE_REGEX = /\b(P1[0-2][A-E])\b/i;

/**
 * Get display label for a SOX control ID.
 * Handles raw codes (P10A) or strings containing the code (e.g. "A-123 Control P10A").
 */
export function getSoxControlLabel(controlId: string): string | undefined {
  if (!controlId) return undefined;
  const trimmed = controlId.trim();
  const direct = SOX_CONTROL_ID_TO_LABEL[trimmed];
  if (direct) return direct;
  const match = trimmed.match(SOX_CODE_REGEX);
  const code = match ? match[1].toUpperCase() : null;
  return code ? SOX_CONTROL_ID_TO_LABEL[code] : undefined;
}
