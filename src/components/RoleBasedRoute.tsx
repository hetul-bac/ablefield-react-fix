import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { hasRouteAccess, UserRole, getDefaultDashboard } from "../lib/role-permissions";

interface RoleBasedRouteProps {
  children: ReactNode;
  path: string;
  userRole: UserRole;
}

export function RoleBasedRoute({ children, path, userRole }: RoleBasedRouteProps) {
  const hasAccess = hasRouteAccess(path, userRole);
  
  if (!hasAccess) {
    // Redirect to default dashboard for this role
    return <Navigate to={getDefaultDashboard(userRole)} replace />;
  }
  
  return <>{children}</>;
}
