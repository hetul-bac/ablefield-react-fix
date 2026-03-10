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
import { Badge } from "./ui/badge";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { AlertCircle, Calendar, DollarSign } from "lucide-react";

interface CancelSubscriptionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentPlan: {
    name: string;
    expiresOn: string;
    price: number;
  };
  onCancelConfirm: () => void;
}

export function CancelSubscriptionDialog({
  open,
  onOpenChange,
  currentPlan,
  onCancelConfirm,
}: CancelSubscriptionDialogProps) {
  const [step, setStep] = useState<"reason" | "confirm">("reason");
  const [reason, setReason] = useState("");
  const [feedback, setFeedback] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const reasons = [
    "Too expensive",
    "Not using it enough",
    "Missing features I need",
    "Found a better alternative",
    "Temporary cancellation",
    "Technical issues",
    "Poor customer support",
    "Company shutting down",
    "Other",
  ];

  const handleContinue = () => {
    if (!reason) return;
    setStep("confirm");
  };

  const handleConfirm = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      onCancelConfirm();
      onOpenChange(false);
      // Reset state
      setStep("reason");
      setReason("");
      setFeedback("");
    }, 1500);
  };

  const handleClose = () => {
    onOpenChange(false);
    // Reset state after close
    setTimeout(() => {
      setStep("reason");
      setReason("");
      setFeedback("");
    }, 300);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px] bg-white dark:bg-card">
        {step === "reason" ? (
          <>
            <DialogHeader>
              <DialogTitle>Cancel Subscription</DialogTitle>
              <DialogDescription>
                We're sorry to see you go. Help us improve by sharing why you're cancelling.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              {/* Current Plan Info */}
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Current Plan</span>
                  <Badge className="bg-brand-teal text-white">{currentPlan.name}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Monthly Cost</span>
                  <span className="text-brand-blue dark:text-white">${currentPlan.price}</span>
                </div>
              </div>

              {/* Reason Selection */}
              <div className="space-y-2">
                <Label>Reason for cancelling *</Label>
                <Select value={reason} onValueChange={setReason}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a reason" />
                  </SelectTrigger>
                  <SelectContent>
                    {reasons.map((r) => (
                      <SelectItem key={r} value={r}>
                        {r}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Optional Feedback */}
              <div className="space-y-2">
                <Label>Additional feedback (optional)</Label>
                <Textarea
                  placeholder="Tell us more about your experience..."
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  rows={3}
                  className="resize-none"
                />
              </div>

              {/* Alternatives */}
              <div className="p-4 rounded-lg border border-brand-teal/30 bg-brand-teal/5 space-y-2">
                <p className="text-sm">Before you go, consider these options:</p>
                <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                  <li>• Downgrade to a lower tier to save money</li>
                  <li>• Pause your subscription for up to 3 months</li>
                  <li>• Contact support for a custom plan</li>
                </ul>
              </div>
            </div>

            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={handleClose}>
                Keep Subscription
              </Button>
              <Button
                onClick={handleContinue}
                disabled={!reason}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                Continue
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-600" />
                Confirm Cancellation
              </DialogTitle>
              <DialogDescription>
                Please review the cancellation details before confirming.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              {/* Warning Box */}
              <div className="p-4 rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-sm text-red-900 dark:text-red-200">
                      Your subscription will be cancelled immediately, but you'll retain access until:
                    </p>
                    <p className="text-red-700 dark:text-red-300">
                      <Calendar className="w-4 h-4 inline mr-1" />
                      {currentPlan.expiresOn}
                    </p>
                  </div>
                </div>
              </div>

              {/* What You'll Lose */}
              <div className="space-y-2">
                <p className="text-sm">After {currentPlan.expiresOn}, you will lose access to:</p>
                <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                  <li>• All {currentPlan.name} plan features</li>
                  <li>• Remaining scan credits</li>
                  <li>• AI compliance assistant</li>
                  <li>• Active connector integrations</li>
                  <li>• Historical reports and data</li>
                </ul>
              </div>

              {/* No Refund Notice */}
              <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-800 text-sm text-muted-foreground">
                <DollarSign className="w-4 h-4 inline mr-1" />
                No refunds will be issued for the remaining billing period.
              </div>

              {/* Selected Reason */}
              <div className="p-3 rounded-lg border bg-gray-50 dark:bg-gray-800">
                <p className="text-sm text-muted-foreground mb-1">Cancellation reason:</p>
                <p className="text-sm">{reason}</p>
                {feedback && (
                  <>
                    <p className="text-sm text-muted-foreground mt-2 mb-1">Your feedback:</p>
                    <p className="text-sm italic">&quot;{feedback}&quot;</p>
                  </>
                )}
              </div>
            </div>

            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => setStep("reason")} disabled={isProcessing}>
                Go Back
              </Button>
              <Button
                onClick={handleConfirm}
                disabled={isProcessing}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                {isProcessing ? "Cancelling..." : "Confirm Cancellation"}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
