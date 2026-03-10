import { useEffect, useState } from "react";
import { Dialog, DialogContent } from "./ui/dialog";
import { Button } from "./ui/button";
import { AlertCircle, Loader2 } from "lucide-react";

interface PaymentFailedDialogProps {
  isOpen: boolean;
  onClose: () => void;
  /** "failed" = payment failed; "cancel" = user cancelled checkout */
  variant?: "failed" | "cancel";
}

export function PaymentFailedDialog({
  isOpen,
  onClose,
  variant = "failed",
}: PaymentFailedDialogProps) {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      const timer = setTimeout(() => setIsLoading(false), 1500);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const isCancel = variant === "cancel";
  const title = isCancel ? "Checkout cancelled" : "Payment failed";
  const message = isCancel
    ? "Checkout was cancelled. Your subscription was not changed."
    : "We couldn't complete your payment. Your subscription was not changed. Please try again or use a different payment method.";

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <div className="flex flex-col items-center justify-center py-8 px-4">
          {isLoading ? (
            <>
              <div className="relative mb-6">
                <Loader2 className="h-20 w-20 text-muted-foreground animate-spin" />
              </div>
              <h3 className="text-2xl font-semibold text-brand-blue mb-2">
                Processing...
              </h3>
              <p className="text-muted-foreground text-center">
                Please wait...
              </p>
            </>
          ) : (
            <>
              <div className="relative mb-6">
                <AlertCircle className="h-20 w-20 text-amber-500" />
              </div>
              <h3 className="text-2xl font-semibold text-brand-blue mb-2">
                {title}
              </h3>
              <p className="text-muted-foreground text-center">{message}</p>
              <Button
                className="mt-6"
                onClick={onClose}
              >
                OK
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
