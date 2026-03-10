import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Button } from "./ui/button";
import {
  AlertCircle,
  Calendar,
  DollarSign,
  CheckCircle2,
  XCircle,
} from "lucide-react";

interface AutoRenewalConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  action: "enable" | "disable";
  nextChargeDate: string;
  nextChargeAmount: number;
  planName: string;
  onConfirm: () => void;
}

export function AutoRenewalConfirmDialog({
  open,
  onOpenChange,
  action,
  nextChargeDate,
  nextChargeAmount,
  planName,
  onConfirm,
}: AutoRenewalConfirmDialogProps) {
  const isDisabling = action === "disable";

  const handleConfirm = () => {
    onConfirm();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-[450px] bg-white dark:bg-card'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2'>
            {isDisabling ? (
              <>
                <XCircle className='w-5 h-5 text-red-600' />
                Disable Auto-Renewal
              </>
            ) : (
              <>
                <CheckCircle2 className='w-5 h-5 text-green-600' />
                Enable Auto-Renewal
              </>
            )}
          </DialogTitle>
          <DialogDescription>
            {isDisabling
              ? "Your subscription will not automatically renew"
              : "Your subscription will automatically renew each billing period"}
          </DialogDescription>
        </DialogHeader>

        <div className='space-y-4 py-4'>
          {/* Main Message */}
          <div
            className={`p-4 rounded-lg border ${
              isDisabling
                ? "bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800"
                : "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800"
            }`}
          >
            <div className='flex items-start gap-3'>
              {isDisabling ? (
                <AlertCircle className='w-5 h-5 text-red-600 flex-shrink-0 mt-0.5' />
              ) : (
                <CheckCircle2 className='w-5 h-5 text-green-600 flex-shrink-0 mt-0.5' />
              )}
              <div className='space-y-2'>
                {isDisabling ? (
                  <>
                    <p
                      className={`text-sm ${
                        isDisabling
                          ? "text-red-900 dark:text-red-200"
                          : "text-green-900 dark:text-green-200"
                      }`}
                    >
                      Your <strong>{planName}</strong> subscription will end on:
                    </p>
                    <p
                      className={
                        isDisabling
                          ? "text-red-700 dark:text-red-300"
                          : "text-green-700 dark:text-green-300"
                      }
                    >
                      <Calendar className='w-4 h-4 inline mr-1' />
                      {nextChargeDate}
                    </p>
                    <p className='text-sm text-red-900 dark:text-red-200 mt-2'>
                      After this date, you will lose access to all plan features
                      unless you manually renew.
                    </p>
                  </>
                ) : (
                  <>
                    <p className='text-sm text-green-900 dark:text-green-200'>
                      Your <strong>{planName}</strong> subscription will
                      automatically renew on:
                    </p>
                    <p className='text-green-700 dark:text-green-300'>
                      <Calendar className='w-4 h-4 inline mr-1' />
                      {nextChargeDate}
                    </p>
                    <p className='text-sm text-green-900 dark:text-green-200 mt-2'>
                      You'll be charged automatically and won't experience any
                      service interruption.
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Charge Amount */}
          <div className='p-4 rounded-lg border bg-gray-50 dark:bg-gray-800'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-2'>
                <DollarSign className='w-4 h-4 text-muted-foreground' />
                <span className='text-sm text-muted-foreground'>
                  {isDisabling ? "Final charge" : "Next charge"}
                </span>
              </div>
              <span className='text-brand-blue dark:text-white'>
                $
                {nextChargeAmount.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
            </div>
          </div>

          {/* What Happens */}
          <div className='space-y-2'>
            <p className='text-sm'>
              {isDisabling
                ? "What happens when auto-renewal is disabled:"
                : "What happens next:"}
            </p>
            <ul
              className='text-sm text-muted-foreground space-y-1 ml-4 list-disc list-inside'
              aria-label={
                isDisabling
                  ? "What happens when auto-renewal is disabled:"
                  : "What happens next:"
              }
            >
              {(isDisabling
                ? [
                    `You keep full access until ${nextChargeDate}`,
                    "No automatic charges will be made",
                    "You'll receive email reminders before expiration",
                    "You can re-enable auto-renewal anytime",
                    "You can manually renew after expiration",
                  ]
                : [
                    `Subscription automatically renews on ${nextChargeDate}`,
                    `Payment method will be charged $${nextChargeAmount}`,
                    "No service interruption or downtime",
                    "You'll receive a receipt after each charge",
                    "You can disable auto-renewal anytime",
                  ]
              ).map((text, index) => (
                <li key={`auto-renewal-${index}`}>{text}</li>
              ))}
            </ul>
          </div>

          {/* Important Note */}
          {!isDisabling && (
            <div className='p-3 rounded-lg bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800'>
              <p className='text-sm text-blue-900 dark:text-blue-200'>
                <strong>Note:</strong> We'll send you a reminder email 7 days
                before your renewal date.
              </p>
            </div>
          )}
        </div>

        <DialogFooter className='gap-2'>
          <Button
            variant='outline'
            onClick={() => onOpenChange(false)}
            aria-label='Cancel'
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            className={
              isDisabling
                ? "bg-red-600 hover:bg-red-700 text-white"
                : "bg-brand-blue hover:bg-brand-blue/90 text-white"
            }
            aria-label={
              isDisabling ? "Disable Auto-Renewal" : "Enable Auto-Renewal"
            }
          >
            {isDisabling ? "Disable Auto-Renewal" : "Enable Auto-Renewal"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
