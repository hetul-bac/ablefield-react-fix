/**
 * HIPAA Control ID Mappings
 * Shared constants for HIPAA compliance controls across the application
 */

// Evidence type to Control ID mapping (used in RuleInterpreterEngine)
export const EVIDENCE_TO_CONTROL_MAPPING: Record<string, string> = {
  access_key_rotation: "HIPAA-164.308(a)(4)(ii)",
  backup_recovery: "HIPAA-164.308(a)(7)(ii)(A)",
  login_monitoring: "HIPAA-164.308(a)(5)(ii)(C)",
  evaluation: "HIPAA-164.308(a)(8)",
  access_control: "HIPAA-164.312(a)(1)",
  audit_logging: "HIPAA-164.312(b)",
  authentication_mfa: "HIPAA-164.312(d)",
  encryption_in_transit: "HIPAA-164.312(e)(1)",
  encryption_at_rest: "HIPAA-164.312(a)(2)(iv)",
};

// Control ID to Display Name mapping (used in ValidationHistoryPage and other display components)
export const CONTROL_ID_TO_NAME_MAPPING: Record<string, string> = {
  "HIPAA-164.308(a)(4)(ii)": "Access Key Rotation",
  "HIPAA-164.308(a)(5)(ii)(C)": "Login Monitoring",
  "HIPAA-164.308(a)(7)(ii)(A)": "Backup & Recovery",
  "HIPAA-164.308(a)(8)": "Evaluation / Periodic Review",
  "HIPAA-164.312(a)(1)": "Access Control",
  "HIPAA-164.312(a)(2)(iv)": "Encryption at Rest",
  "HIPAA-164.312(b)": "Audit Logging",
  "HIPAA-164.312(d)": "Authentication (MFA)",
  "HIPAA-164.312(e)(1)": "Encryption in Transit",
};

// Helper function to get control name from control ID
export const getControlName = (controlId: string): string | undefined => {
  return CONTROL_ID_TO_NAME_MAPPING[controlId];
};

// Helper function to get control ID from evidence type
export const getControlIdFromEvidence = (
  evidenceType: string
): string | undefined => {
  return EVIDENCE_TO_CONTROL_MAPPING[evidenceType];
};
