import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Loader2 } from "lucide-react";
import { showSuccessToast, showErrorToast } from "../lib/toast-notifications";
import { emailOnlySchema } from "../lib/validation";
import { updateUserMicrosoftEmail } from "../lib/api/users";
import { useAppDispatch } from "../store/hooks";
import { fetchUserInfo } from "../store/slices/userSlice";
import { useQueryClient } from "@tanstack/react-query";

interface NotifyUserEmailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  onSuccess?: () => void;
}

export function NotifyUserEmailDialog({
  open,
  onOpenChange,
  userId,
  onSuccess,
}: NotifyUserEmailDialogProps) {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  const handleSubmit = async () => {
    const parsed = emailOnlySchema.safeParse({ email });
    if (!parsed.success) {
      const msg =
        parsed.error.flatten().fieldErrors.email?.[0] ??
        "Please enter a valid email address";
      showErrorToast(msg);
      return;
    }

    setIsSubmitting(true);

    try {
      await updateUserMicrosoftEmail(userId, parsed.data.email);

      // Call /me API to get updated user information
      try {
        await dispatch(fetchUserInfo()).unwrap();
        // Also invalidate React Query cache to keep it in sync
        queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      } catch (error) {
        console.error("Failed to refresh user info:", error);
        // Don't show error toast as email update was successful
      }

      showSuccessToast("User email updated successfully!");
      setEmail("");
      onSuccess?.();
      onOpenChange(false);
    } catch (error) {
      showErrorToast(
        error instanceof Error ? error.message : "Failed to update user email"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    setEmail("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-[425px]'>
        <DialogHeader>
          <DialogTitle>Notify User Email</DialogTitle>
          <DialogDescription>
            Enter the email address to notify when the connector is connected.
          </DialogDescription>
        </DialogHeader>
        <div className='space-y-4 py-4'>
          <div className='space-y-1.5'>
            <Label
              htmlFor='notify-email'
              className='text-sm font-medium text-brand-blue dark:text-white'
            >
              Notify User Email <span className='text-red-500'>*</span>
            </Label>
            <Input
              id='notify-email'
              type='email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder='user@microsoft.com'
              className='text-sm'
              disabled={isSubmitting}
            />
            <p className='text-xs text-muted-foreground'>
              Email address to notify when connector is connected
            </p>
          </div>
        </div>
        <DialogFooter>
          <Button
            variant='outline'
            onClick={handleCancel}
            disabled={isSubmitting}
            aria-label='Cancel'
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className='bg-brand-blue hover:bg-brand-blue/90 text-white'
            aria-label='Submit'
          >
            {isSubmitting ? (
              <>
                <Loader2 className='h-4 w-4 mr-2 animate-spin' />
                Submitting...
              </>
            ) : (
              "Submit"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
