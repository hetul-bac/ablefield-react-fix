import { Alert, AlertTitle, AlertDescription } from "./ui/alert";
import { Eye } from "lucide-react";

interface ReadOnlyBannerProps {
  message?: string;
}

export function ReadOnlyBanner({ message }: ReadOnlyBannerProps) {
  return (
    <Alert className="mb-4 border-amber-500 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-600">
      <Eye className="h-4 w-4 text-amber-600 dark:text-amber-500" />
      <AlertTitle className="text-amber-900 dark:text-amber-400">Read-Only Access</AlertTitle>
      <AlertDescription className="text-amber-800 dark:text-amber-500">
        {message || "You can view this page but cannot make changes. Contact your administrator for full access."}
      </AlertDescription>
    </Alert>
  );
}
