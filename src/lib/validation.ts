/**
 * Shared Zod schemas and helpers. No regex — use Zod and string methods only.
 */
import { z } from "zod";

/** Check string has no whitespace (space, tab, newline, carriage return) without regex */
function hasNoWhitespace(val: string): boolean {
  for (let i = 0; i < val.length; i++) {
    const c = val[i];
    if (c === " " || c === "\t" || c === "\n" || c === "\r") return false;
  }
  return true;
}

/** Check username contains only letters, numbers, underscore, hyphen — no regex */
function isUsernameAllowedChars(val: string): boolean {
  for (let i = 0; i < val.length; i++) {
    const c = val.charCodeAt(i);
    const isLetter = (c >= 65 && c <= 90) || (c >= 97 && c <= 122);
    const isDigit = c >= 48 && c <= 57;
    const isUnderscore = c === 95;
    const isHyphen = c === 45;
    if (!isLetter && !isDigit && !isUnderscore && !isHyphen) return false;
  }
  return true;
}

/** Username: required, 3–150 chars, no spaces, only letters/numbers/underscore/hyphen */
export const usernameSchema = z
  .string()
  .min(1, "Username is required")
  .transform((s) => s.trim())
  .pipe(
    z
      .string()
      .min(3, "Username must be at least 3 characters")
      .max(150, "Username must be 150 characters or less")
      .refine(hasNoWhitespace, "Username cannot contain spaces")
      .refine(isUsernameAllowedChars, "Username can only contain letters, numbers, underscore (_), and hyphen (-)")
  );

/** Email: required, valid format (Zod built-in) */
export const emailSchema = z
  .string()
  .min(1, "Email is required")
  .email("Please enter a valid email address");

/** Optional email (empty or valid) */
export const optionalEmailSchema = z
  .string()
  .optional()
  .refine(
    (val) => !val || val === "" || z.string().email().safeParse(val).success,
    "Please enter a valid email address"
  );

/** Domain: has at least one dot, parts alphanumeric or hyphen, no spaces — no regex */
function isValidDomain(d: string): boolean {
  if (!d || d.length < 4) return false;
  if (d.includes(" ") || d.includes("\t") || d.includes("\n")) return false;
  const parts = d.split(".");
  if (parts.length < 2) return false;
  const allowed = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-";
  for (const part of parts) {
    if (part.length === 0 || part.length > 63) return false;
    for (let i = 0; i < part.length; i++) {
      if (!allowed.includes(part[i])) return false;
    }
  }
  const tld = parts[parts.length - 1];
  const hasLetter = tld.split("").some((c) => (c >= "a" && c <= "z") || (c >= "A" && c <= "Z"));
  if (!hasLetter || tld.length < 2) return false;
  return true;
}

export const domainSchema = z
  .string()
  .min(1, "Domain is required")
  .refine(isValidDomain, "Please enter a valid domain (e.g., example.com)");

/** Optional domain (empty or valid) */
export const optionalDomainSchema = z
  .string()
  .refine(
    (val) => !val || val.trim() === "" || isValidDomain(val.trim()),
    "Please enter a valid domain (e.g., example.com) or leave it empty"
  );

/** Invite / edit user form */
export const inviteUserFormSchema = z.object({
  name: z.string().min(1, "Full name is required").transform((s: string) => s.trim()),
  email: emailSchema,
  username: usernameSchema,
});

/** Company admin invite form */
export const companyAdminFormSchema = z.object({
  email: emailSchema,
  username: usernameSchema,
  full_name: z.string().min(1, "Full name is required").transform((s: string) => s.trim()),
  company_id: z.string().min(1, "Company is required"),
});

/** Create company form (name + domain) */
export const createCompanyFormSchema = z.object({
  name: z.string().min(1, "Company name is required").transform((s: string) => s.trim()),
  domain: domainSchema,
});

/** Single email (for dialogs) */
export const emailOnlySchema = z.object({ email: emailSchema });

/** Login form (username can be email; when it contains @, validate as email) */
export const loginFormSchema = z
  .object({
    username: z.string().min(1, "Username or email is required"),
    password: z.string().min(6, "Password must be at least 6 characters"),
  })
  .refine(
    (data) =>
      !data.username.includes("@") ||
      z.string().email().safeParse(data.username).success,
    { message: "Please enter a valid email address", path: ["username"] }
  );

const phoneAllowedChars = "0123456789+- ()";

/** Book demo form */
export const bookDemoFormSchema = z.object({
  clientName: z.string().min(1, "Client name is required"),
  businessEmail: emailSchema,
  phoneNumber: z
    .string()
    .min(1, "Phone number is required")
    .refine(
      (val: string) => [...val].every((c) => phoneAllowedChars.includes(c)),
      "Please enter a valid phone number"
    ),
});

/** Password with strength rules (no regex): at least one uppercase, one lowercase, one digit */
function hasUppercase(s: string): boolean {
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c >= 65 && c <= 90) return true;
  }
  return false;
}
function hasLowercase(s: string): boolean {
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c >= 97 && c <= 122) return true;
  }
  return false;
}
function hasDigit(s: string): boolean {
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c >= 48 && c <= 57) return true;
  }
  return false;
}
function hasSpecialChar(s: string): boolean {
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    const isLetter = (c >= 65 && c <= 90) || (c >= 97 && c <= 122);
    const isDigit = c >= 48 && c <= 57;
    if (!isLetter && !isDigit) return true;
  }
  return false;
}

export const signupPasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .refine(hasUppercase, "Password must contain at least one uppercase letter")
  .refine(hasLowercase, "Password must contain at least one lowercase letter")
  .refine(hasDigit, "Password must contain at least one number")
  .refine(hasSpecialChar, "Password must contain at least one special character (!@#$%^&* etc.)");

/** Signup form (full name, email, username, password, confirm) */
export const signupFormSchema = z
  .object({
    username: usernameSchema,
    fullName: z.string().min(1, "Full name is required"),
    email: emailSchema,
    password: signupPasswordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

/** Forgot password step 1: email only */
export const forgotPasswordEmailSchema = z.object({ email: emailSchema });

/** OTP/code from email (required, non-empty) */
export const forgotPasswordCodeSchema = z
  .string()
  .min(1, "Verification code is required")
  .transform((s) => s.trim());

/** Confirm forgot password (email, code, new_password, confirm_password) */
export const confirmForgotPasswordSchema = z
  .object({
    email: emailSchema,
    code: forgotPasswordCodeSchema,
    new_password: signupPasswordSchema,
    confirm_password: z.string(),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

/** Change password (current, new, confirm) — new_password min 8 chars to match API */
export const changePasswordFormSchema = z
  .object({
    current_password: z.string().min(1, "Current password is required"),
    new_password: signupPasswordSchema,
    confirm_password: z.string().min(1, "Confirm password is required"),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: "New password and confirmation do not match",
    path: ["confirm_password"],
  })
  .refine((data) => data.new_password !== data.current_password, {
    message: "New password must be different from current password",
    path: ["new_password"],
  });

export type ChangePasswordFormValues = z.infer<typeof changePasswordFormSchema>;
