import React, { useState } from "react";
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
import { Card } from "./ui/card";
import {
  Users,
  CreditCard,
  Check,
  AlertCircle,
  TrendingUp,
  Plus,
  Minus,
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import { logAudit } from "../lib/audit-logger";
import { Input } from "./ui/input";

interface SeatPackage {
  id: string;
  seats: number;
  pricePerSeat: number;
  totalPrice: number;
  savings?: number;
  recommended?: boolean;
}

const seatPackages: SeatPackage[] = [
  {
    id: "package-5",
    seats: 5,
    pricePerSeat: 25,
    totalPrice: 125,
  },
  {
    id: "package-10",
    seats: 10,
    pricePerSeat: 23,
    totalPrice: 230,
    savings: 20,
    recommended: true,
  },
  {
    id: "package-20",
    seats: 20,
    pricePerSeat: 20,
    totalPrice: 400,
    savings: 100,
  },
  {
    id: "package-50",
    seats: 50,
    pricePerSeat: 18,
    totalPrice: 900,
    savings: 350,
  },
];

interface UpgradeSeatModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentSeats: number;
  usedSeats: number;
  onUpgradeComplete?: (seatsAdded: number) => void;
}

export function UpgradeSeatModal({
  open,
  onOpenChange,
  currentSeats,
  usedSeats,
  onUpgradeComplete,
}: UpgradeSeatModalProps) {
  const [seatCount, setSeatCount] = useState(5);
  const [isProcessing, setIsProcessing] = useState(false);

  const pricePerSeat = 25; // Base price per seat

  // Current user (mock)
  const currentUser = {
    id: "1",
    name: "Sarah Johnson",
    email: "sarah.johnson@ablefield.com",
    role: "Super Admin",
  };

  const handleIncrement = () => {
    setSeatCount((prev) => prev + 1);
  };

  const handleDecrement = () => {
    if (seatCount > 1) {
      setSeatCount((prev) => prev - 1);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    if (!isNaN(value) && value >= 1) {
      setSeatCount(value);
    }
  };

  const handleUpgrade = async () => {
    if (seatCount < 1) return;

    setIsProcessing(true);

    // Simulate payment processing
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const totalPrice = seatCount * pricePerSeat;

    // Log audit event
    logAudit(
      currentUser,
      "billing.seats.added",
      "billing",
      `Added ${seatCount} seats to organization`,
      {
        resourceId: `custom-${seatCount}`,
        resourceName: `${seatCount} Seat Package`,
        metadata: {
          seatsAdded: seatCount,
          totalPrice: totalPrice,
          pricePerSeat: pricePerSeat,
        },
        status: "success",
      }
    );

    toast.success("Seats added successfully!", {
      description: `${seatCount} new seats have been added to your plan`,
    });

    setIsProcessing(false);
    onUpgradeComplete?.(seatCount);
    onOpenChange(false);
  };

  const newTotal = currentSeats + seatCount;
  const totalPrice = seatCount * pricePerSeat;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-brand-teal" />
            Add Seat
          </DialogTitle>
          <DialogDescription>
            Your organization currently has {currentSeats} seats with {usedSeats} in use. Add more seats to grow your team.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-4">
          {/* Seat Input */}
          <div>
            <label className="block text-sm font-medium text-brand-blue dark:text-white mb-3">
              Number of Seats to Add
            </label>
            <div className="flex items-center gap-3 justify-center">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-12 w-12 rounded-full"
                onClick={handleDecrement}
                disabled={seatCount <= 1}
              >
                <Minus className="h-4 w-4" />
              </Button>
              
              <Input
                type="number"
                min="1"
                value={seatCount}
                onChange={handleInputChange}
                className="w-32 text-center text-2xl font-semibold h-12"
              />
              
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-12 w-12 rounded-full"
                onClick={handleIncrement}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-2">
              {`${typeof pricePerSeat === "number" ? pricePerSeat.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : pricePerSeat} per seat / month`}
            </p>
          </div>

          {/* Summary */}
          <Card className="p-4 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]">
            <h3 className="text-brand-blue dark:text-white mb-3">
              Summary
            </h3>
            <div className="space-y-2.5">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">
                  Current Seats
                </span>
                <span className="font-medium text-brand-blue dark:text-white">
                  {currentSeats}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">
                  Seats to Add
                </span>
                <span className="font-medium text-brand-blue dark:text-white">
                  +{seatCount}
                </span>
              </div>
              <div className="border-t border-gray-200 dark:border-[oklch(0.269_0_0)] pt-2.5 mt-2.5">
                <div className="flex justify-between text-sm mb-3">
                  <span className="text-brand-blue dark:text-white font-medium">
                    New Total
                  </span>
                  <span className="font-medium text-brand-blue dark:text-white">
                    {newTotal} seats
                  </span>
                </div>
                <div className="flex justify-between items-baseline">
                  <span className="text-brand-blue dark:text-white font-medium">
                    Amount Due Today
                  </span>
                  <div className="text-right">
                    <span className="text-2xl font-semibold text-brand-blue dark:text-white">
                      ${totalPrice}
                    </span>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {`then ${typeof totalPrice === "number" ? totalPrice.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : totalPrice} / month`}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isProcessing}
          >
            Cancel
          </Button>
          <Button
            onClick={handleUpgrade}
            disabled={seatCount < 1 || isProcessing}
            className="bg-brand-teal hover:bg-brand-teal/90 text-white"
          >
            {isProcessing ? (
              <>
                <div className="h-4 w-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Processing Payment...
              </>
            ) : (
              <>
                <CreditCard className="h-4 w-4 mr-2" />
                Confirm & Add {seatCount} {seatCount === 1 ? 'Seat' : 'Seats'}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}