import { toast as sonnerToast, ExternalToast } from "sonner";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Info,
  Loader2,
} from "lucide-react";
import { createElement } from "react";
import { getApi2ErrorMessage } from "./api/errors";

/**
 * Centralized toast notification system for Ablefield
 * Provides consistent styling and branding across all toast messages
 */

interface ToastOptions extends ExternalToast {
  duration?: number;
  description?: string;
}

const defaultDuration = 4000;

/**
 * Success Toast - Used for successful operations
 * Examples: Record saved, file uploaded, scan completed
 */
export const showSuccessToast = (message: string, options?: ToastOptions) => {
  return sonnerToast.success(message, {
    duration: defaultDuration,
    icon: createElement(CheckCircle2, {
      className: "w-5 h-5 text-teal-600",
      strokeWidth: 2.5,
    }),
    className: "toast-success",
    ...options,
    // Apply default description styling if not provided in options (after spread so it can be overridden)
    descriptionClassName: options?.descriptionClassName || "text-gray-900 dark:text-gray-100 font-medium",
  });
};

/**
 * Error Toast - Used for error messages and failed operations
 * Examples: Validation errors, API failures, network issues
 */
export const showErrorToast = (message: string, options?: ToastOptions) => {
  return sonnerToast.error(message, {
    duration: 5000, // Errors show longer
    icon: createElement(XCircle, {
      className: "w-5 h-5 text-red-600",
      strokeWidth: 2.5,
    }),
    className: "toast-error",
    ...options,
    descriptionClassName: options?.descriptionClassName || "text-gray-900 dark:text-gray-100 font-medium",
  });
};

/**
 * JIRA connector API error response shape (e.g. token expired, 401)
 */
interface JiraErrorResponse {
  error?: string;
  message?: string;
  verification_error?: string;
  verification_error_details?: {
    error_message?: string;
    reason?: string;
    status_code?: number;
  };
}

/**
 * Build message and reason for JIRA API errors.
 */
export function getJiraErrorToastParams(
  data: JiraErrorResponse | undefined
): { message: string; description?: string } {
  if (!data) {
    return { message: "Something went wrong" };
  }
  const details = data.verification_error_details;
  const message =
    details?.error_message ??
    data.error ??
    data.message ??
    data.verification_error ??
    "Something went wrong";
  const reason = details?.reason;
  return reason ? { message, description: reason } : { message };
}

/**
 * Show error toast for JIRA API errors with both error_message and reason visible.
 * Renders message and reason as separate blocks so the reason is always visible.
 */
export function showJiraErrorToast(
  data: JiraErrorResponse | undefined,
  fallbackMessage = "Something went wrong"
): void {
  const { message, description } = data
    ? getJiraErrorToastParams(data)
    : { message: fallbackMessage, description: undefined };

  if (description) {
    // Render message + reason as two visible blocks (reason often hidden in description slot)
    const content = createElement(
      "div",
      { className: "flex flex-col gap-1.5", style: { whiteSpace: "pre-wrap" } },
      createElement("span", null, message),
      createElement(
        "span",
        { className: "text-sm opacity-90 mt-0.5", style: { whiteSpace: "pre-wrap" } },
        description
      )
    );
    sonnerToast.error(content, {
      duration: 7000,
      icon: createElement(XCircle, {
        className: "w-5 h-5 text-red-600",
        strokeWidth: 2.5,
      }),
      className: "toast-error",
    });
  } else {
    showErrorToast(message);
  }
}

/**
 * Warning Toast - Used for important warnings or cautions
 * Examples: Data loss warning, accessibility issues, approaching limits
 */
export const showWarningToast = (message: string, options?: ToastOptions) => {
  return sonnerToast.warning(message, {
    duration: 4500,
    icon: createElement(AlertTriangle, {
      className: "w-5 h-5 text-orange-600",
      strokeWidth: 2.5,
    }),
    className: "toast-warning",
    ...options,
    descriptionClassName: options?.descriptionClassName || "text-gray-900 dark:text-gray-100 font-medium",
  });
};

/**
 * Info Toast - Used for informational messages
 * Examples: Tips, feature explanations, status updates
 */
export const showInfoToast = (message: string, options?: ToastOptions) => {
  return sonnerToast.info(message, {
    duration: defaultDuration,
    icon: createElement(Info, {
      className: "w-5 h-5 text-blue-800",
      strokeWidth: 2.5,
    }),
    className: "toast-info",
    ...options,
    descriptionClassName: options?.descriptionClassName || "text-gray-900 dark:text-gray-100 font-medium",
  });
};

/**
 * Loading Toast - Used for ongoing operations
 * Examples: Scanning website, uploading file, processing data
 * Returns toast ID that can be used to dismiss or update the toast
 */
export const showLoadingToast = (message: string, options?: ToastOptions) => {
  return sonnerToast.loading(message, {
    icon: createElement(Loader2, {
      className: "w-5 h-5 text-teal-600 animate-spin",
      strokeWidth: 2.5,
    }),
    className: "toast-loading",
    ...options,
    descriptionClassName: options?.descriptionClassName || "text-gray-900 dark:text-gray-100 font-medium",
  });
};

/**
 * Promise Toast - Used for async operations
 * Automatically shows loading, success, or error based on promise state
 */
export const showPromiseToast = <T>(
  promise: Promise<T>,
  messages: {
    loading: string;
    success: string | ((data: T) => string);
    error: string | ((error: Error) => string);
  },
  options?: ToastOptions
) => {
  return sonnerToast.promise(promise, {
    loading: messages.loading,
    success: messages.success,
    error: messages.error,
    ...options,
  });
};

/**
 * Dismiss a specific toast by ID
 */
export const dismissToast = (toastId: string | number) => {
  sonnerToast.dismiss(toastId);
};

/**
 * Dismiss all active toasts
 */
export const dismissAllToasts = () => {
  sonnerToast.dismiss();
};

/**
 * Custom toast with full control
 * Use this when you need complete customization
 */
export const showCustomToast = (message: string, options?: ToastOptions) => {
  return sonnerToast(message, {
    duration: defaultDuration,
    ...options,
  });
};

/**
 * Convert technical error messages (like status codes) to user-friendly messages
 * 
 * @param error - Error object or string to convert
 * @returns User-friendly error message
 * 
 * @example
 * // Instead of showing "401" or "Unauthorized"
 * showErrorToast(getUserFriendlyErrorMessage(error));
 * // Shows: "Your session has expired. Please sign in again."
 * 
 * @example
 * // Instead of showing "400"
 * showErrorToast(getUserFriendlyErrorMessage(error));
 * // Shows: "Invalid request. Please check your input and try again."
 */
export const getUserFriendlyErrorMessage = (error: any): string => {
  if (!error) {
    return "An unexpected error occurred. Please try again.";
  }

  // Prefer API2 error format when present (success: false, error: { message } or errors: [{ message }])
  const data = error.response?.data;
  const api2Message = data && getApi2ErrorMessage(data);
  if (api2Message) {
    return api2Message;
  }

  const errorMessage = typeof error === "string"
    ? error
    : error.message || (typeof error.error === "string" ? error.error : null) || error.detail || "";

  const statusCode = error.response?.status || error.status;

  if (statusCode === 400 || errorMessage.includes("400")) {
    return "Invalid request. Please check your input and try again.";
  }

  if (statusCode === 401 || errorMessage.includes("401") || errorMessage.toLowerCase().includes("unauthorized")) {
    return "Your session has expired. Please sign in again.";
  }

  if (statusCode === 403 || errorMessage.includes("403") || errorMessage.toLowerCase().includes("forbidden")) {
    return "You don't have permission to perform this action.";
  }

  if (statusCode === 404 || errorMessage.includes("404") || errorMessage.toLowerCase().includes("not found")) {
    return "The requested resource was not found.";
  }

  if (statusCode === 409 || errorMessage.includes("409") || errorMessage.toLowerCase().includes("conflict")) {
    return "This action conflicts with existing data. Please refresh and try again.";
  }

  if (statusCode === 422 || errorMessage.includes("422")) {
    return "Unable to process your request. Please check your input.";
  }

  if (statusCode === 429 || errorMessage.includes("429") || errorMessage.toLowerCase().includes("rate limit")) {
    return "Too many requests. Please wait a moment and try again.";
  }

  if (statusCode === 500 || errorMessage.includes("500") || errorMessage.toLowerCase().includes("internal server")) {
    return "A server error occurred. Our team has been notified.";
  }

  if (statusCode === 502 || errorMessage.includes("502") || errorMessage.toLowerCase().includes("bad gateway")) {
    return "Service temporarily unavailable. Please try again in a moment.";
  }

  if (statusCode === 503 || errorMessage.includes("503") || errorMessage.toLowerCase().includes("service unavailable")) {
    return "Service is temporarily down for maintenance. Please try again later.";
  }

  if (statusCode === 504 || errorMessage.includes("504") || errorMessage.toLowerCase().includes("gateway timeout")) {
    return "Request timed out. Please try again.";
  }

  if (errorMessage.toLowerCase().includes("network") || errorMessage.toLowerCase().includes("connection")) {
    return "Network connection issue. Please check your internet and try again.";
  }

  if (errorMessage.toLowerCase().includes("timeout")) {
    return "Request timed out. Please try again.";
  }

  if (errorMessage && !errorMessage.match(/^\d{3}$/)) {
    return errorMessage;
  }

  return "An unexpected error occurred. Please try again.";
};

// Re-export the main toast object for backward compatibility
export { sonnerToast as toast };
