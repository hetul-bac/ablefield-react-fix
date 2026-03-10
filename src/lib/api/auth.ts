/**
 * Authentication API endpoints
 */

import { api2 } from "../api";
import { getCognitoSession, storeCognitoTokens } from "../auth";
import { UserInfo } from "../../types/api";

// --- Login (POST /api/auth/login/) ---

export interface LoginRequest {
  username: string;
  password: string;
}

/** Direct login success: tokens returned */
export interface LoginSuccessResponse {
  requires_otp: false;
  access_token: string;
  id_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
}

/** OTP required: user must call confirm-otp with session */
export interface LoginOtpRequiredResponse {
  requires_otp: true;
  session: string;
  challenge_name: string;
  message: string;
}

export type LoginResponse = LoginSuccessResponse | LoginOtpRequiredResponse;

export function isLoginOtpRequired(
  res: LoginResponse
): res is LoginOtpRequiredResponse {
  return res.requires_otp === true;
}

/**
 * POST /api/auth/login/
 * Returns tokens on direct success, or requires_otp + session when OTP is required.
 */
export const loginWithPassword = async (
  username: string,
  password: string
): Promise<LoginResponse> => {
  const { data } = await api2.post<LoginResponse>("/api/auth/login/", {
    username,
    password,
  });
  return data;
};

/**
 * Store backend login tokens in the same format as Cognito (idToken used in Authorization).
 */
export const storeTokensFromBackendLogin = (
  res: LoginSuccessResponse
): void => {
  storeCognitoTokens({
    idToken: res.id_token,
    accessToken: res.access_token,
    refreshToken: res.refresh_token,
  });
};

// --- Confirm OTP (POST /api/auth/login/confirm-otp/) ---

export interface ConfirmOtpRequest {
  username: string;
  session: string;
  otp_code: string;
}

/**
 * POST /api/auth/login/confirm-otp/
 * On success returns same token shape as login.
 */
export const confirmLoginOtp = async (
  username: string,
  session: string,
  otpCode: string
): Promise<LoginSuccessResponse> => {
  const { data } = await api2.post<LoginSuccessResponse>(
    "/api/auth/login/confirm-otp/",
    { username, session, otp_code: otpCode }
  );
  return data;
};

/**
 * Get current user info and permissions from backend
 * This should be called after successful Cognito authentication
 *
 * Response matches FRONTEND_API_GUIDE.md structure
 */
export const getCurrentUserInfo = async (): Promise<UserInfo> => {
  try {
    // Get ID token from Cognito session
    const session = await getCognitoSession();

    if (!session?.idToken) {
      throw new Error("No ID token available. Please sign in again.");
    }

    // Call backend API with ID token
    // The token is automatically added by the API interceptor
    // Uses api2 (VITE_API_BASE_URL_2) for workspace-related APIs
    const response = await api2.get<UserInfo>("/api/auth/me/");

    return response.data;
  } catch (error: any) {
    console.error("Error fetching user info:", error);

    // If unauthorized, clear tokens and redirect to login
    if (error.response?.status === 401) {
      localStorage.removeItem("ablefield_session");
      localStorage.removeItem("cognito_tokens");
      throw new Error("Session expired. Please sign in again.");
    }

    throw error;
  }
};

/**
 * Register Request Interface
 */
export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  full_name: string;
}

/**
 * Register Response Interface
 */
export interface RegisterResponse {
  message: string;
  user_id?: string;
}

/**
 * Register a new user
 * POST /api/auth/register/
 * Creates user in Cognito + Django with no company
 * @param data Register request data
 */
export const registerUser = async (
  data: RegisterRequest
): Promise<RegisterResponse> => {
  const response = await api2.post<RegisterResponse>(
    "/api/auth/register/",
    data
  );
  return response.data;
};

/**
 * Change Password Request Interface
 */
export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
  confirm_password: string;
}

/**
 * Change Password Response Interface (success)
 */
export interface ChangePasswordResponse {
  message: string;
  details: string;
}

/**
 * API error payload when change-password returns success: false (e.g. 400)
 */
export interface ChangePasswordErrorPayload {
  success: false;
  error: {
    code: string;
    message: string;
    field: string | null;
    details: unknown;
    action_required: unknown;
  };
  errors: unknown;
}

/**
 * Extract user-facing message from change-password API error (axios error.response.data)
 */
export function getChangePasswordErrorMessage(
  error: unknown
): string {
  const data = (error as { response?: { data?: ChangePasswordErrorPayload } })
    ?.response?.data;
  if (data && typeof data === "object" && data.success === false && data.error) {
    const msg = (data as ChangePasswordErrorPayload).error.message;
    if (typeof msg === "string" && msg) return msg;
  }
  const fallback =
    (error as { response?: { data?: { message?: string } } })?.response?.data
      ?.message ||
    (error as { message?: string })?.message;
  return typeof fallback === "string" && fallback
    ? fallback
    : "Failed to change password";
}

/**
 * Change user password
 * @param data Change password request data
 * @throws Axios error when API returns 4xx; use getChangePasswordErrorMessage(error) for user message
 */
export const changePassword = async (
  data: ChangePasswordRequest
): Promise<ChangePasswordResponse> => {
  const response = await api2.post<ChangePasswordResponse>(
    "/api/auth/change-password/",
    data
  );
  return response.data;
};

/**
 * Forgot Password (request OTP) - no auth required
 * POST /api/auth/forgot-password/
 */
export interface ForgotPasswordRequest {
  email: string;
}

export interface ForgotPasswordResponse {
  message?: string;
}

export const forgotPassword = async (
  data: ForgotPasswordRequest
): Promise<ForgotPasswordResponse> => {
  const response = await api2.post<ForgotPasswordResponse>(
    "/api/auth/forgot-password/",
    data
  );
  return response.data;
};

/**
 * Confirm Forgot Password (reset with OTP) - no auth required
 * POST /api/auth/confirm-forgot-password/
 */
export interface ConfirmForgotPasswordRequest {
  email: string;
  code: string;
  new_password: string;
  confirm_password: string;
}

export interface ConfirmForgotPasswordResponse {
  message?: string;
}

export const confirmForgotPassword = async (
  data: ConfirmForgotPasswordRequest
): Promise<ConfirmForgotPasswordResponse> => {
  const response = await api2.post<ConfirmForgotPasswordResponse>(
    "/api/auth/confirm-forgot-password/",
    data
  );
  return response.data;
};
