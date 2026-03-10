import { useState, useEffect } from "react";
import { useAppDispatch } from "../../../store/hooks";
import { clearJiraConnectionExpired } from "../../../store/slices/jiraUsersSlice";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../ui/dialog";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Card } from "../../ui/card";
import { Globe, Loader2 } from "lucide-react";
import {
  showSuccessToast,
  showErrorToast,
  showJiraErrorToast,
} from "../../../lib/toast-notifications";
import { useUpdateJiraToken } from "../../../hooks/useJiraTicket";
import type { ConnectorConnection } from "../../../hooks/useConnectorData";

interface JiraUpdateTokenDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  connectionId: string | null;
  connectorDetails?: ConnectorConnection["details"] | null;
  onSuccess?: () => void;
}

export function JiraUpdateTokenDialog({
  open,
  onOpenChange,
  connectionId,
  connectorDetails,
  onSuccess,
}: JiraUpdateTokenDialogProps) {
  const dispatch = useAppDispatch();
  const [apiToken, setApiToken] = useState("");
  const updateTokenMutation = useUpdateJiraToken();

  useEffect(() => {
    if (open) {
      setApiToken("");
    }
  }, [open]);

  const handleUpdateToken = async () => {
    if (!connectionId || !apiToken.trim()) {
      showErrorToast("Please enter the new API token");
      return;
    }

    try {
      const response = await updateTokenMutation.mutateAsync({
        connectionId,
        api_token: apiToken.trim(),
        verify: true,
      });

      if (response?.success) {
        showSuccessToast("JIRA token updated successfully");
        dispatch(clearJiraConnectionExpired(connectionId));
        onSuccess?.();
        onOpenChange(false);
      } else {
        showJiraErrorToast(response, "Failed to update token");
      }
    } catch (error: unknown) {
      const data = (error as { response?: { data?: unknown } })?.response?.data;
      const fallback =
        error instanceof Error ? error.message : "Failed to update token";
      showJiraErrorToast(data as undefined | Record<string, unknown>, fallback);
    }
  };

  const readOnlyValue = (value: string | undefined) =>
    value ?? "—";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Globe className="h-5 w-5 text-blue-600" />
            Update JIRA token
          </DialogTitle>
          <DialogDescription>
            Your JIRA token has expired. Enter a new API token below; other
            connection details are read-only.
          </DialogDescription>
        </DialogHeader>

        <Card className="p-4 border-2 border-blue-500/30 bg-gradient-to-br from-blue-500/5 to-transparent space-y-4 mt-4">
          {/* Server URL - read-only */}
          <div className="space-y-1.5">
            <Label
              htmlFor="jira-update-server-url"
              className="text-sm font-medium text-muted-foreground"
            >
              Server URL
            </Label>
            <Input
              id="jira-update-server-url"
              value={readOnlyValue(connectorDetails?.server_url as string)}
              readOnly
              disabled
              className="bg-muted"
              aria-label="Server URL"
            />
          </div>

          {/* Email - read-only */}
          <div className="space-y-1.5">
            <Label
              htmlFor="jira-update-email"
              className="text-sm font-medium text-muted-foreground"
            >
              Email
            </Label>
            <Input
              id="jira-update-email"
              value={readOnlyValue(connectorDetails?.email as string)}
              readOnly
              disabled
              className="bg-muted"
              aria-label="Email"
            />
          </div>

          {/* API Token - editable */}
          <div className="space-y-1.5">
            <Label
              htmlFor="jira-update-api-token"
              className="text-sm font-medium text-brand-blue dark:text-white"
            >
              New API token <span className="text-red-500">*</span>
            </Label>
            <Input
              id="jira-update-api-token"
              type="password"
              value={apiToken}
              onChange={(e) => setApiToken(e.target.value)}
              placeholder="Enter your new JIRA API token"
              className="font-mono text-sm"
            />
          </div>
        </Card>

        <div className="flex justify-end gap-2 mt-6">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleUpdateToken}
            disabled={updateTokenMutation.isPending || !apiToken.trim()}
            className="bg-blue-600 hover:bg-blue-700 text-white"
            aria-label={updateTokenMutation.isPending ? "Updating token" : "Update token"}
          >
            {updateTokenMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden />
                Updating...
              </>
            ) : (
              "Update token"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
