import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { CreditCard, Lock } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner@2.0.3";

interface PaymentGatewayPageProps {
  selectedPlan: {
    name: string;
    price: string;
    period: string;
  };
  onPaymentComplete: () => void;
}

export function PaymentGatewayPage({ selectedPlan, onPaymentComplete }: PaymentGatewayPageProps) {
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePayment = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    // Simulate payment processing
    setTimeout(() => {
      setIsProcessing(false);
      toast.success("Payment successful! Your plan has been upgraded.");
      onPaymentComplete();
    }, 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Order Summary */}
      <Card className="p-6 bg-gradient-to-br from-brand-blue/5 to-brand-teal/5 border-brand-blue/20">
        <h2 className="text-xl text-brand-blue dark:text-white mb-4">Order Summary</h2>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Plan</span>
            <span className="text-brand-blue dark:text-white">{selectedPlan.name}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Billing Period</span>
            <span className="text-brand-blue dark:text-white">{selectedPlan.period.replace("/", "")}</span>
          </div>
          <div className="border-t pt-3 mt-3 flex justify-between items-center">
            <span className="text-brand-blue dark:text-white">Total Due Today</span>
            <span className="text-2xl text-brand-blue dark:text-white">{selectedPlan.price}</span>
          </div>
        </div>
      </Card>

      {/* Payment Form */}
      <form onSubmit={handlePayment}>
        <Card className="p-6">
          <h2 className="text-xl text-brand-blue dark:text-white mb-4">Card Information</h2>
          <div className="space-y-4">
            <div>
              <Label htmlFor="cardNumber">Card Number</Label>
              <div className="relative">
                <Input
                  id="cardNumber"
                  type="text"
                  placeholder="1234 5678 9012 3456"
                  className="pl-10"
                  required
                />
                <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="expiry">Expiry Date</Label>
                <Input
                  id="expiry"
                  type="text"
                  placeholder="MM/YY"
                  required
                />
              </div>
              <div>
                <Label htmlFor="cvv">CVV</Label>
                <Input
                  id="cvv"
                  type="text"
                  placeholder="123"
                  maxLength={4}
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="cardName">Cardholder Name</Label>
              <Input
                id="cardName"
                type="text"
                placeholder="John Doe"
                required
              />
            </div>

            <div className="border-t pt-4 mt-4">
              <h3 className="text-brand-blue dark:text-white mb-4">Billing Address</h3>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="country">Country</Label>
                  <Input
                    id="country"
                    type="text"
                    placeholder="United States"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="zipCode">ZIP / Postal Code</Label>
                  <Input
                    id="zipCode"
                    type="text"
                    placeholder="12345"
                    required
                  />
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Security Notice */}
        <Card className="p-4 bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800 mt-4">
          <div className="flex items-center gap-3">
            <Lock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <p className="text-sm text-blue-900 dark:text-blue-100">
              Your payment information is encrypted and secure. We use industry-standard 
              SSL encryption to protect your data.
            </p>
          </div>
        </Card>

        {/* Submit Button */}
        <div className="flex justify-end gap-4 mt-6">
          <Button
            type="submit"
            className="bg-brand-blue hover:bg-brand-blue/90 text-white px-8"
            disabled={isProcessing}
          >
            {isProcessing ? "Processing..." : `Pay ${selectedPlan.price}`}
          </Button>
        </div>
      </form>
    </div>
  );
}