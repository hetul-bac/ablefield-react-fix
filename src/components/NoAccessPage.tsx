import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { ShieldAlert } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface NoAccessPageProps {
  userRole: string;
  defaultDashboard: string;
}

export function NoAccessPage({ userRole, defaultDashboard }: NoAccessPageProps) {
  const navigate = useNavigate();

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Card className="p-12 max-w-lg text-center">
        <div className="w-16 h-16 rounded-full bg-orange-100 dark:bg-orange-950 flex items-center justify-center mx-auto mb-6">
          <ShieldAlert className="w-8 h-8 text-action-orange" />
        </div>
        
        <h2 className="text-2xl text-brand-blue dark:text-white mb-3">
          Access Restricted
        </h2>
        
        <p className="text-muted-foreground mb-6">
          Your current role <span className="font-medium text-brand-blue dark:text-brand-teal">({userRole})</span> doesn't have permission to access this page.
        </p>
        
        <Button
          onClick={() => navigate(defaultDashboard)}
          className="bg-action-orange hover:bg-action-orange/90 text-white"
        >
          Go to Dashboard
        </Button>
      </Card>
    </div>
  );
}
