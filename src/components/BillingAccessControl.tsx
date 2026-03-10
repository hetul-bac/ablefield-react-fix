import { ReactNode } from "react";
import { Card, CardContent } from "./ui/card";
import { Shield, Lock } from "lucide-react";
import { Button } from "./ui/button";
import { useNavigate } from "react-router-dom";
import type { UserRole } from "../utils/billingPermissions";
import { getBillingPermissions, getBillingRoleName } from "../utils/billingPermissions";

interface BillingAccessControlProps {
  children: ReactNode;
  userRole: UserRole;
  requiredPermission: keyof ReturnType<typeof getBillingPermissions>;
  fallbackMessage?: string;
  showFallback?: boolean;
}

/**
 * Wrapper component that enforces billing access control
 * Shows content only if user has required permission
 */
export function BillingAccessControl({
  children,
  userRole,
  requiredPermission,
  fallbackMessage,
  showFallback = true,
}: BillingAccessControlProps) {
  const navigate = useNavigate();
  const permissions = getBillingPermissions(userRole);
  const hasAccess = permissions[requiredPermission];

  if (hasAccess) {
    return <>{children}</>;
  }

  if (!showFallback) {
    return null;
  }

  // Show access denied message
  return (
    <Card className="border-2 border-red-200 dark:border-red-800 bg-red-50/50 dark:bg-red-900/10">
      <CardContent className="p-12 text-center">
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
            <Lock className="w-8 h-8 text-red-600 dark:text-red-400" />
          </div>
        </div>

        <h2 className="text-2xl text-brand-blue dark:text-white mb-2">
          Access Restricted
        </h2>

        <p className="text-muted-foreground mb-1">
          {fallbackMessage ||
            "You don't have permission to access this billing feature."}
        </p>

        <p className="text-sm text-muted-foreground mb-6">
          Your current role: <strong>{getBillingRoleName(userRole)}</strong>
        </p>

        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800 mb-6 max-w-2xl mx-auto">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-brand-blue mt-0.5 flex-shrink-0" />
            <div className="text-left">
              <p className="text-sm text-brand-blue dark:text-white mb-2">
                <strong>Who can access billing features?</strong>
              </p>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• <strong>Billing Administrator:</strong> Full access to all billing features</li>
                <li>• <strong>Super Administrator:</strong> Full access to all billing features</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex gap-3 justify-center">
          <Button
            variant="outline"
            onClick={() => navigate("/dashboard")}
          >
            Go to Dashboard
          </Button>
          <Button
            className="bg-brand-blue hover:bg-brand-blue/90 text-white"
            onClick={() => navigate("/user-management")}
          >
            Request Access
          </Button>
        </div>

        <p className="text-xs text-muted-foreground mt-6">
          Contact your Organization Administrator or Billing Administrator to request access to billing features.
        </p>
      </CardContent>
    </Card>
  );
}

interface BillingFeatureGuardProps {
  children: ReactNode;
  userRole: UserRole;
  requiredPermission: keyof ReturnType<typeof getBillingPermissions>;
}

/**
 * Guard component that hides content if user doesn't have permission
 * Doesn't show fallback - just returns null
 */
export function BillingFeatureGuard({
  children,
  userRole,
  requiredPermission,
}: BillingFeatureGuardProps) {
  return (
    <BillingAccessControl
      userRole={userRole}
      requiredPermission={requiredPermission}
      showFallback={false}
    >
      {children}
    </BillingAccessControl>
  );
}
