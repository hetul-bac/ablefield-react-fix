import { useEffect, useState } from "react";
import { Dialog, DialogContent } from "./ui/dialog";
import { CheckCircle2, Loader2 } from "lucide-react";

interface PaymentSuccessDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PaymentSuccessDialog({ isOpen, onClose }: PaymentSuccessDialogProps) {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      // Show loading for 2 seconds, then show success
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 2000);

      // Auto-close after 4 seconds total
      const closeTimer = setTimeout(() => {
        onClose();
      }, 4000);

      return () => {
        clearTimeout(timer);
        clearTimeout(closeTimer);
      };
    }
  }, [isOpen, onClose]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <div className="flex flex-col items-center justify-center py-8 px-4">
          {isLoading ? (
            <>
              {/* Loading State */}
              <div className="relative mb-6">
                <Loader2 className="h-20 w-20 text-brand-blue animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="h-12 w-12 rounded-full bg-brand-blue/10" />
                </div>
              </div>
              <h3 className="text-2xl font-semibold text-brand-blue mb-2">
                Processing Payment
              </h3>
              <p className="text-muted-foreground text-center">
                Please wait while we update your subscription...
              </p>
            </>
          ) : (
            <>
              {/* Success State with Animation */}
              <div className="relative mb-6">
                <div className="animate-scale-in">
                  <CheckCircle2 className="h-20 w-20 text-green-500" />
                </div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="h-24 w-24 rounded-full bg-green-500/10 animate-ping" />
                </div>
              </div>
              <h3 className="text-2xl font-semibold text-brand-blue mb-2 animate-fade-in">
                Payment Successful!
              </h3>
              <p className="text-muted-foreground text-center animate-fade-in">
                Your subscription has been updated successfully.
              </p>
              <p className="text-sm text-muted-foreground mt-2 animate-fade-in">
                Refreshing your billing details...
              </p>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
