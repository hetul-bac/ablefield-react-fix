import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { CreditCard, Lock } from "lucide-react";
import { toast } from "sonner";

interface PaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedPlan: {
    name: string;
    price: string;
    period: string;
  } | null;
  onPaymentComplete?: () => void;
}

export function PaymentDialog({
  open,
  onOpenChange,
  selectedPlan,
  onPaymentComplete,
}: PaymentDialogProps) {
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePayment = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    // Simulate payment processing
    setTimeout(() => {
      setIsProcessing(false);
      toast.success("Payment successful! Your plan has been upgraded.");
      onOpenChange(false);
      if (onPaymentComplete) {
        onPaymentComplete();
      }
    }, 2000);
  };

  if (!selectedPlan) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-[420px] max-h-[90vh] overflow-y-auto p-4 sm:p-5'>
        <DialogHeader className='space-y-1'>
          <DialogTitle className='text-lg text-brand-blue dark:text-white'>
            Complete Your Purchase
          </DialogTitle>
          <DialogDescription className='text-sm'>
            Enter payment details for {selectedPlan.name}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handlePayment} className='space-y-3 mt-3'>
          <div className='space-y-1.5'>
            <Label htmlFor='cardNumber' className='text-sm'>Card Number</Label>
            <div className='relative'>
              <Input
                id='cardNumber'
                type='text'
                placeholder='1234 5678 9012 3456'
                className='pl-9 h-9 text-sm'
                required
              />
              <CreditCard className='absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground' />
            </div>
          </div>

          <div className='grid grid-cols-2 gap-3'>
            <div className='space-y-1.5'>
              <Label htmlFor='expiry' className='text-sm'>Expiry</Label>
              <Input id='expiry' type='text' placeholder='MM/YY' className='h-9 text-sm' required />
            </div>
            <div className='space-y-1.5'>
              <Label htmlFor='cvv' className='text-sm'>CVV</Label>
              <Input id='cvv' type='text' placeholder='123' maxLength={4} className='h-9 text-sm' required />
            </div>
          </div>

          <div className='space-y-1.5'>
            <Label htmlFor='cardName' className='text-sm'>Cardholder Name</Label>
            <Input id='cardName' type='text' placeholder='John Doe' className='h-9 text-sm' required />
          </div>

          <div className='flex items-start gap-2 p-2 bg-blue-50 dark:bg-blue-950/30 rounded border border-blue-200 dark:border-blue-800'>
            <Lock className='w-3.5 h-3.5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0' />
            <p className='text-xs text-blue-900 dark:text-blue-100'>
              Payment data is encrypted and secure.
            </p>
          </div>

          <div className='flex gap-2 pt-1'>
            <Button type='button' variant='outline' onClick={() => onOpenChange(false)} className='flex-1 h-9 text-sm'>
              Cancel
            </Button>
            <Button type='submit' className='flex-1 h-9 text-sm bg-brand-blue hover:bg-brand-blue/90 text-white' disabled={isProcessing}>
              {isProcessing ? "Processing..." : `Pay ${selectedPlan.price}`}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
