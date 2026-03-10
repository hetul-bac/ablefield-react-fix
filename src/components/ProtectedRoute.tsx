/**
 * ProtectedRoute Component
 * Replaces RoleBasedRoute with permission-based access control
 * Uses the new permission system based on API data
 */

import React from "react";
import { Navigate } from "react-router-dom";
import { PermissionGate } from "./PermissionGate";

interface ProtectedRouteProps {
  children: React.ReactNode;
  /** Required permission code to access this route */
  permission?: string;
  /** Multiple permissions (all required) */
  allPermissions?: string[];
  /** Multiple permissions (any required) */
  anyPermissions?: string[];
  /** Feature key from FEATURES config */
  feature?: string;
  /** Action type for feature access */
  action?: "view" | "edit";
  /** Require company admin role */
  requiresCompanyAdmin?: boolean;
  /** Require platform super admin role */
  requiresPlatformAdmin?: boolean;
  /** Redirect path when access is denied */
  redirectTo?: string;
  /** Show unauthorized message instead of redirect */
  showUnauthorized?: boolean;
}

/**
 * ProtectedRoute - Permission-based route protection
 *
 * @example
 * <Route
 *   path="/connectors"
 *   element={
 *     <ProtectedRoute feature="CONNECTORS" action="view">
 *       <ConnectorsPage />
 *     </ProtectedRoute>
 *   }
 * />
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  permission,
  allPermissions,
  anyPermissions,
  feature,
  action = "view",
  requiresCompanyAdmin,
  requiresPlatformAdmin,
  redirectTo = "/",
  showUnauthorized = false,
}) => {
  const fallback = showUnauthorized ? (
    <UnauthorizedPage />
  ) : (
    <Navigate to={redirectTo} replace />
  );

  return (
    <PermissionGate
      permission={permission}
      allPermissions={allPermissions}
      anyPermissions={anyPermissions}
      feature={feature}
      action={action}
      requiresCompanyAdmin={requiresCompanyAdmin}
      requiresPlatformAdmin={requiresPlatformAdmin}
      fallback={fallback}
    >
      {children}
    </PermissionGate>
  );
};

/**
 * Unauthorized Page Component
 */
function UnauthorizedPage() {
  return (
    <div className='flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-950'>
      <div className='text-center p-8 max-w-md'>
        <div className='mb-4'>
          <svg
            className='mx-auto h-16 w-16 text-red-500'
            fill='none'
            viewBox='0 0 24 24'
            stroke='currentColor'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z'
            />
          </svg>
        </div>
        <h1 className='text-2xl font-bold text-gray-900 dark:text-white mb-2'>
          Access Denied
        </h1>
        <p className='text-gray-600 dark:text-gray-400 mb-6'>
          You don't have permission to access this page.
        </p>
        <a
          href='/'
          className='inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-brand-blue hover:bg-brand-blue/90'
        >
          Go to Dashboard
        </a>
      </div>
    </div>
  );
}
