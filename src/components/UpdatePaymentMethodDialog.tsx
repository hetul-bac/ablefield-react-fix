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
import { Badge } from "./ui/badge";
import { CreditCard, Lock, Shield, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

interface UpdatePaymentMethodDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentPaymentMethod?: {
    type: string;
    last4: string;
    expiry: string;
  };
  onUpdateComplete: () => void;
}

export function UpdatePaymentMethodDialog({
  open,
  onOpenChange,
  currentPaymentMethod,
  onUpdateComplete,
}: UpdatePaymentMethodDialogProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [zipCode, setZipCode] = useState("");

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || "";
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length) {
      return parts.join(" ");
    } else {
      return value;
    }
  };

  const formatExpiry = (value: string) => {
    const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
    if (v.length >= 2) {
      return v.slice(0, 2) + "/" + v.slice(2, 4);
    }
    return v;
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCardNumber(e.target.value);
    if (formatted.replace(/\s/g, "").length <= 16) {
      setCardNumber(formatted);
    }
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatExpiry(e.target.value);
    if (formatted.replace(/\//g, "").length <= 4) {
      setExpiry(formatted);
    }
  };

  const handleCvcChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/gi, "");
    if (value.length <= 4) {
      setCvc(value);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (cardNumber.replace(/\s/g, "").length < 13) {
      toast.error("Please enter a valid card number");
      return;
    }
    if (!cardName.trim()) {
      toast.error("Please enter the cardholder name");
      return;
    }
    if (expiry.length !== 5) {
      toast.error("Please enter a valid expiry date (MM/YY)");
      return;
    }
    if (cvc.length < 3) {
      toast.error("Please enter a valid CVC");
      return;
    }
    if (zipCode.length < 5) {
      toast.error("Please enter a valid ZIP code");
      return;
    }

    setIsProcessing(true);

    // Simulate payment method update
    setTimeout(() => {
      setIsProcessing(false);
      toast.success("Payment method updated successfully");
      onUpdateComplete();
      onOpenChange(false);
      // Reset form
      setCardNumber("");
      setCardName("");
      setExpiry("");
      setCvc("");
      setZipCode("");
    }, 2000);
  };

  const handleClose = () => {
    if (!isProcessing) {
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className='sm:max-w-[500px] bg-white dark:bg-card'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2'>
            <CreditCard className='w-5 h-5 text-brand-blue' />
            Update Payment Method
          </DialogTitle>
          <DialogDescription>
            Add or update your payment information. Your data is secure and
            encrypted.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className='space-y-4 py-4'>
            {/* Current Payment Method */}
            {currentPaymentMethod && (
              <div className='p-4 rounded-lg border bg-gray-50 dark:bg-gray-800'>
                <p className='text-sm text-muted-foreground mb-2'>
                  Current Payment Method
                </p>
                <div className='flex items-center justify-between'>
                  <div className='flex items-center gap-2'>
                    <CreditCard className='w-4 h-4 text-muted-foreground' />
                    <span className='text-sm'>
                      {currentPaymentMethod.type} ending in{" "}
                      {currentPaymentMethod.last4}
                    </span>
                  </div>
                  <Badge variant='outline' className='text-xs'>
                    Expires {currentPaymentMethod.expiry}
                  </Badge>
                </div>
              </div>
            )}

            {/* New Card Details */}
            <div className='space-y-4'>
              {/* Card Number */}
              <div className='space-y-2'>
                <Label htmlFor='cardNumber'>Card Number *</Label>
                <Input
                  id='cardNumber'
                  placeholder='1234 5678 9012 3456'
                  value={cardNumber}
                  onChange={handleCardNumberChange}
                  required
                  disabled={isProcessing}
                />
              </div>

              {/* Cardholder Name */}
              <div className='space-y-2'>
                <Label htmlFor='cardName'>Cardholder Name *</Label>
                <Input
                  id='cardName'
                  placeholder='JOHN DOE'
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value.toUpperCase())}
                  required
                  disabled={isProcessing}
                />
              </div>

              {/* Expiry & CVC */}
              <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                <div className='space-y-2'>
                  <Label htmlFor='expiry'>Expiry Date *</Label>
                  <Input
                    id='expiry'
                    placeholder='MM/YY'
                    value={expiry}
                    onChange={handleExpiryChange}
                    required
                    disabled={isProcessing}
                  />
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='cvc'>CVC *</Label>
                  <Input
                    id='cvc'
                    placeholder='123'
                    value={cvc}
                    onChange={handleCvcChange}
                    type='password'
                    required
                    disabled={isProcessing}
                  />
                </div>
              </div>

              {/* ZIP Code */}
              <div className='space-y-2'>
                <Label htmlFor='zipCode'>ZIP Code *</Label>
                <Input
                  id='zipCode'
                  placeholder='12345'
                  value={zipCode}
                  onChange={(e) => {
                    const value = e.target.value.replace(/[^0-9]/gi, "");
                    if (value.length <= 10) setZipCode(value);
                  }}
                  required
                  disabled={isProcessing}
                />
              </div>
            </div>

            {/* Security Badges */}
            <div className='p-4 rounded-lg bg-brand-blue/5 border border-brand-blue/30'>
              <div className='flex items-start gap-2 mb-3'>
                <Lock className='w-4 h-4 text-brand-blue mt-0.5 flex-shrink-0' />
                <div>
                  <p className='text-sm text-brand-blue dark:text-white'>
                    Your payment information is secure
                  </p>
                  <p className='text-xs text-muted-foreground mt-1'>
                    We use bank-level 256-bit SSL encryption
                  </p>
                </div>
              </div>
              <div className='flex flex-wrap gap-2'>
                <Badge
                  variant='outline'
                  className='text-xs bg-white dark:bg-card'
                >
                  <Shield className='w-3 h-3 mr-1' />
                  PCI DSS Compliant
                </Badge>
                <Badge
                  variant='outline'
                  className='text-xs bg-white dark:bg-card'
                >
                  <CheckCircle2 className='w-3 h-3 mr-1' />
                  SSL Secured
                </Badge>
                <Badge
                  variant='outline'
                  className='text-xs bg-white dark:bg-card'
                >
                  <Lock className='w-3 h-3 mr-1' />
                  256-bit Encryption
                </Badge>
              </div>
            </div>

            {/* Test Mode Banner */}
            <div className='p-3 rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800'>
              <p className='text-sm text-amber-900 dark:text-amber-200'>
                <strong>Test Mode:</strong> This is a demo. No actual charges
                will be made.
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              type='button'
              variant='outline'
              onClick={handleClose}
              disabled={isProcessing}
            >
              Cancel
            </Button>
            <Button
              type='submit'
              disabled={isProcessing}
              className='bg-brand-blue hover:bg-brand-blue/90 text-white'
            >
              {isProcessing ? "Processing..." : "Update Payment Method"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
