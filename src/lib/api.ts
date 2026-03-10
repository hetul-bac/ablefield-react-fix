/**
 * Axios API Configuration
 * Centralized axios instances with base configuration
 *
 * api: Uses VITE_API_BASE_URL for connectors, HIPAA, WCAG, and transcript APIs
 * api2: Uses VITE_API_BASE_URL_2 for workspace-related APIs (auth, projects, users, companies, members)
 * API2 errors: success false, error: { code, message, field, details, action_required } or errors: [{ code, message, field }]
 */

import axios, { AxiosInstance } from "axios";
import { getApi2ErrorMessage } from "./api/errors";
import {
  getCognitoSession,
  signOutFromCognito,
  getStoredCognitoTokens,
  refreshWithCognitoApi,
  storeCognitoTokens,
  isTokenExpired,
} from "./auth";

// Track if we're currently refreshing to avoid multiple refresh attempts (for 401 response retry)
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: any) => void;
  reject: (error?: any) => void;
}> = [];

// Single in-flight refresh for request interceptor (expired token) so concurrent requests don't each trigger refresh
let requestRefreshPromise: Promise<Awaited<
  ReturnType<typeof getCognitoSession>
> | null> | null = null;

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

/**
 * Setup request interceptor for an axios instance
 */
const setupRequestInterceptor = (instance: AxiosInstance) => {
  instance.interceptors.request.use(
    async (config) => {
      // Add Cognito ID token if available
      try {
        // Only skip token for request URLs that are truly unauthenticated (not by current page path).
        // This ensures API calls from any page (e.g. home, pricing) still get the token when the user is logged in.
        const publicRequestPaths = [
          "/api/auth/register",
          "/api/auth/login",
          "/api/auth/forgot-password",
          "/api/auth/confirm-forgot-password",
          "/login",
          "/pricing",
          "/permissions",
          "/sitemap",
          "/role-access",
        ];
        const requestUrl = config.url ?? "";
        const isPublicEndpoint = publicRequestPaths.some(
          (path) => requestUrl.includes(path)
        );

        if (isPublicEndpoint) {
          if (import.meta.env.DEV) {
            console.log(
              `[API] Public endpoint - skipping token for ${config.url}`
            );
          }
          return config;
        }

        // Prefer synchronous stored token when valid so the first request has the token (avoids 401 then retry).
        const stored = getStoredCognitoTokens();
        if (
          stored?.idToken &&
          !isTokenExpired(String(stored.idToken).trim())
        ) {
          const token = String(stored.idToken).trim();
          if (token.split(".").length === 3) {
            config.headers.Authorization = `Bearer ${token}`;
            if (import.meta.env.DEV) {
              console.log(`[API] ✅ Token from storage for ${config.url}`);
            }
            if (config.data instanceof FormData) {
              delete config.headers["Content-Type"];
            }
            return config;
          }
        }

        // Try to get session without force refresh first (faster)
        let session = await getCognitoSession(false);

        // If we have a token but it's already expired, refresh before sending (avoids 401 on first request)
        if (
          session?.idToken &&
          isTokenExpired(String(session.idToken).trim())
        ) {
          if (import.meta.env.DEV) {
            console.log(
              `[API] Token expired or expiring soon, refreshing before ${config.url}`
            );
          }
          if (!requestRefreshPromise) {
            requestRefreshPromise = getCognitoSession(true).finally(() => {
              requestRefreshPromise = null;
            });
          }
          session = await requestRefreshPromise;
        }

        // If no session, check if we should even try to make this request
        if (!session?.idToken) {
          // Check if this is a protected endpoint that requires authentication
          const requiresAuth =
            config.url?.includes("/api/companies/") ||
            config.url?.includes("/api/projects/") ||
            config.url?.includes("/api/scans/") ||
            config.url?.includes("/api/connectors/") ||
            config.url?.includes("/api/dashboard/") ||
            config.url?.includes("/pdf-accessibility/") ||
            config.url?.includes("/website-compliance/") ||
            config.url?.includes("/validate/") ||
            config.url?.includes("/users/") ||
            config.url?.includes("/api/wcag/") ||
            config.url?.includes("/api/auth/me");

          if (requiresAuth) {
            console.warn(
              `[API] 🚫 BLOCKING request to ${config.url} - no token available`
            );
            return Promise.reject({
              message: "No authentication token available",
              config,
              code: "NO_AUTH_TOKEN",
              isAxiosError: false,
            });
          }

          // For non-protected endpoints, try force refresh as fallback
          console.log(
            `[API] No token found, trying force refresh for ${config.url}`
          );
          session = await getCognitoSession(true);
        }

        if (session?.idToken) {
          // Ensure token is a clean string (trim any whitespace)
          const token = String(session.idToken).trim();

          // Validate token format (should be a JWT with 3 parts)
          if (token && token.split(".").length === 3) {
            config.headers.Authorization = `Bearer ${token}`;

            // Debug logging in development
            if (import.meta.env.DEV) {
              console.log(`[API] ✅ Token attached for ${config.url}`, {
                tokenLength: token.length,
                tokenPrefix: token.substring(0, 20) + "...",
              });
            }
          } else {
            console.error(`[API] ❌ Invalid token format for ${config.url}`);
            if (import.meta.env.DEV) {
              console.warn(
                `[API] Token format is invalid. Request may fail with 401.`
              );
            }
          }
        } else {
          // Log warning if no token is available (only in development)
          console.warn(
            `[API] ⚠️ No ID token available for request to ${config.url}. Request may fail with 401.`
          );

          // For billing/plans endpoint during onboarding, allow without token
          if (config.url?.includes("/api/billing/plans")) {
            console.log(
              `[API] Billing plans endpoint - allowing without token for onboarding`
            );
            return config;
          }

          // For first-time-checkout endpoint during onboarding, token is required
          if (config.url?.includes("/api/billing/first-time-checkout")) {
            console.warn(
              `[API] 🚫 BLOCKING first-time-checkout - no token available`
            );
            return Promise.reject({
              message: "No authentication token available for checkout",
              config,
              code: "NO_AUTH_TOKEN",
              isAxiosError: false,
            });
          }

          // Debug: Check localStorage to see what's stored
          if (import.meta.env.DEV) {
            console.log("[API] Checking localStorage for tokens...");
            console.log(
              "cognito_tokens:",
              localStorage.getItem("cognito_tokens")
            );
            console.log(
              "ablefield_session:",
              localStorage.getItem("ablefield_session")
            );

            // Check for Amplify format tokens
            const keys = Object.keys(localStorage).filter((k) =>
              k.includes("CognitoIdentityServiceProvider")
            );
            console.log("Amplify token keys:", keys);
          }

          // Block ALL other requests that don't have a token
          console.warn(
            `[API] 🚫 BLOCKING request to ${config.url} - no token available`
          );
          return Promise.reject({
            message: "No authentication token available",
            config,
            code: "NO_AUTH_TOKEN",
            isAxiosError: false,
          });
        }
      } catch (error) {
        // If getting session fails, continue without token
        // The backend will handle unauthorized requests
        console.error(
          "[API] ❌ Failed to get Cognito session for API request:",
          error
        );
        if (import.meta.env.DEV) {
          console.warn(
            `[API] Continuing without token for request to ${config.url}`
          );
        }
      }

      // If data is FormData, remove Content-Type header to let axios set it automatically with boundary
      if (config.data instanceof FormData) {
        delete config.headers["Content-Type"];
      }

      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );
};

/**
 * Logout and redirect to login page (only if not already on login/public pages)
 */
const handleLogoutAndRedirect = async () => {
  // Don't redirect if already on login or public pages
  const publicPaths = [
    "/login",
    "/",
    "/pricing",
    "/permissions",
    "/sitemap",
    "/role-access",
    "/login/admin",
    "/login/billing",
    "/onboarding", // Don't redirect during onboarding
  ];
  const currentPath = window.location.pathname;
  const isOnPublicPage = publicPaths.some(
    (path) => currentPath === path || currentPath.startsWith(path)
  );

  if (isOnPublicPage) {
    console.log("[API] 401 on public/onboarding page, not redirecting");
    return;
  }

  try {
    // Sign out from Cognito
    await signOutFromCognito();
  } catch (error) {
    console.error("Error signing out from Cognito:", error);
    // Continue with logout even if signOut fails
  }

  // Clear all local storage
  localStorage.removeItem("ablefield_session");
  localStorage.removeItem("cognito_tokens");

  // Redirect to login page
  window.location.href = "/login";
};

/**
 * Setup response interceptor for an axios instance
 */
const setupResponseInterceptor = (instance: AxiosInstance) => {
  instance.interceptors.response.use(
    (response) => response,
    async (error) => {
      // Handle cancelled requests (no token available)
      if (error.code === "NO_AUTH_TOKEN") {
        console.log(`[API] Request cancelled - no auth token available`);
        return Promise.reject(error);
      }

      const originalRequest = error.config;

      // Handle all 401 Unauthorized errors (treat as expired/invalid token; refresh and retry once)
      if (error.response?.status === 401) {
        if (!originalRequest._retry) {
          if (isRefreshing) {
            return new Promise((resolve, reject) => {
              failedQueue.push({ resolve, reject });
            })
              .then((token) => {
                originalRequest.headers.Authorization = `Bearer ${token}`;
                return instance(originalRequest);
              })
              .catch((err) => Promise.reject(err));
          }

          originalRequest._retry = true;
          isRefreshing = true;

          try {
            const session = await getCognitoSession(true);

            if (session?.idToken) {
              const token = String(session.idToken).trim();
              processQueue(null, token);
              originalRequest.headers.Authorization = `Bearer ${token}`;
              isRefreshing = false;
              return instance(originalRequest);
            } else {
              // Last resort: try direct Cognito API refresh
              const stored = getStoredCognitoTokens();
              if (stored?.refreshToken) {
                const refreshed = await refreshWithCognitoApi(
                  String(stored.refreshToken).trim()
                );
                if (refreshed?.idToken) {
                  storeCognitoTokens(refreshed);
                  const token = String(refreshed.idToken).trim();
                  processQueue(null, token);
                  originalRequest.headers.Authorization = `Bearer ${token}`;
                  isRefreshing = false;
                  console.log(
                    "[API] ✅ Cognito API refresh succeeded on 401 retry"
                  );
                  return instance(originalRequest);
                }
              }
              processQueue(new Error("No valid session available"));
              isRefreshing = false;
              await handleLogoutAndRedirect();
              return Promise.reject(
                new Error("Session expired. Please sign in again.")
              );
            }
          } catch (refreshError) {
            processQueue(refreshError);
            isRefreshing = false;
            await handleLogoutAndRedirect();
            return Promise.reject(
              new Error("Session expired. Please sign in again.")
            );
          }
        }
        // Retry already attempted, still 401 → logout
        await handleLogoutAndRedirect();
        return Promise.reject(
          new Error(
            error.response?.data?.message ||
              error.response?.data?.detail ||
              "Unauthorized. Please sign in again."
          )
        );
      }

      // Handle common errors
      const data = error.response?.data;

      // API2 format: { success: false, error: { message, ... } } or { success: false, errors: [...] }
      const api2Message = data && getApi2ErrorMessage(data);
      if (api2Message) {
        const newError = new Error(api2Message);
        (newError as any).response = error.response;
        return Promise.reject(newError);
      }

      // Preserve the original error object with response data for field-specific errors (e.g. validation)
      if (data && typeof data === "object") {
        const hasFieldErrors = Object.values(data).some((val) =>
          Array.isArray(val)
        );
        if (hasFieldErrors) {
          return Promise.reject(error);
        }
      }

      // For non-field errors, create a simple error with a message
      const message =
        data?.message ||
        data?.detail ||
        (typeof data?.error === "string" ? data.error : null) ||
        error.message ||
        "An unexpected error occurred";

      const newError = new Error(message);
      (newError as any).response = error.response;
      return Promise.reject(newError);
    }
  );
};

// API instance for connectors, HIPAA, WCAG, and transcript
// Uses VITE_API_BASE_URL
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 120000, // 2 minutes
});

// API instance for workspace-related APIs (auth, projects, users, companies, members)
// Uses VITE_API_BASE_URL_2
const api2 = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL_2,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 120000, // 2 minutes
});

// Setup interceptors for both instances
setupRequestInterceptor(api);
setupResponseInterceptor(api);
setupRequestInterceptor(api2);
setupResponseInterceptor(api2);

export default api;
export { api2 };
