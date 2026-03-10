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
import { Card, CardContent } from "./ui/card";
import { Shield, Check, AlertCircle } from "lucide-react";
import { toast } from "sonner@2.0.3";
import { Checkbox } from "./ui/checkbox";
import { Label } from "./ui/label";

interface PurchaseComplianceModuleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPurchase?: (moduleName: string) => void;
}

const complianceModules = [
  {
    id: "healthcare",
    name: "Healthcare/HIPAA",
    description: "HIPAA compliance module with evidence library and AI rule interpreter",
    price: 12000,
    period: "year",
    features: [
      "Evidence Library",
      "AI Rule Interpreter",
      "Compliance Dashboard",
      "Policy Advisor",
      "Connector Integrations",
      "Report Generation",
    ],
  },
  {
    id: "financial",
    name: "Financial/SOX_ITGC",
    description: "SOX IT General Controls compliance module",
    price: 8000,
    period: "year",
    features: [
      "Evidence Library",
      "AI Rule Interpreter",
      "Compliance Dashboard",
      "Policy Advisor",
      "Connector Integrations",
      "Report Generation",
    ],
  },
  {
    id: "workforce",
    name: "Workforce/DCAA",
    description: "DCAA compliance module for government contractors",
    price: 8000,
    period: "year",
    features: [
      "Evidence Library",
      "AI Rule Interpreter",
      "Compliance Dashboard",
      "Policy Advisor",
      "Connector Integrations",
      "Report Generation",
    ],
  },
];

export function PurchaseComplianceModuleDialog({
  open,
  onOpenChange,
  onPurchase,
}: PurchaseComplianceModuleDialogProps) {
  const [selectedModules, setSelectedModules] = useState<string[]>([]);

  const toggleModule = (moduleId: string) => {
    setSelectedModules((prev) =>
      prev.includes(moduleId)
        ? prev.filter((id) => id !== moduleId)
        : [...prev, moduleId]
    );
  };

  const totalPrice = complianceModules
    .filter((module) => selectedModules.includes(module.id))
    .reduce((sum, module) => sum + module.price, 0);

  const handlePurchase = () => {
    if (selectedModules.length === 0) {
      toast.error("Please select at least one compliance module");
      return;
    }

    const moduleNames = complianceModules
      .filter((module) => selectedModules.includes(module.id))
      .map((module) => module.name)
      .join(", ");

    toast.success("Compliance module(s) added successfully!", {
      description: `Added: ${moduleNames}`,
    });

    // Call onPurchase callback for each module
    selectedModules.forEach((moduleId) => {
      const module = complianceModules.find(m => m.id === moduleId);
      if (module && onPurchase) {
        onPurchase(module.name);
      }
    });

    onOpenChange(false);
    setSelectedModules([]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-brand-blue">
            <Shield className="w-5 h-5" />
            Add Compliance Module
          </DialogTitle>
          <DialogDescription>
            Select compliance modules to add to your subscription
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {complianceModules.map((module) => {
            const isSelected = selectedModules.includes(module.id);

            return (
              <Card
                key={module.id}
                className={`bg-white border-2 cursor-pointer transition-all ${
                  isSelected
                    ? "border-brand-blue bg-blue-50 dark:bg-blue-950/20"
                    : "border-border hover:border-brand-teal"
                }`}
                onClick={() => toggleModule(module.id)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id={module.id}
                      checked={isSelected}
                      onCheckedChange={() => toggleModule(module.id)}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <Label
                            htmlFor={module.id}
                            className="text-brand-blue dark:text-white cursor-pointer"
                          >
                            {module.name}
                          </Label>
                          <p className="text-sm text-muted-foreground mt-1">
                            {module.description}
                          </p>
                        </div>
                        <div className="text-right ml-4">
                          <div className="text-brand-blue dark:text-white">
                            ${module.price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            /{module.period}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
                        {module.features.map((feature, index) => (
                          <div
                            key={index}
                            className="flex items-center gap-1 text-sm"
                          >
                            <Check className="w-3 h-3 text-green-600 flex-shrink-0" />
                            <span className="text-muted-foreground">{feature}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {selectedModules.length > 1 && (
            <div className="flex items-start gap-2 p-3 bg-orange-50 dark:bg-orange-950/20 rounded-lg border border-orange-200 dark:border-orange-800">
              <AlertCircle className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm text-orange-900 dark:text-orange-200">
                  <strong>Bundle Discount Available!</strong>
                </p>
                <p className="text-sm text-orange-900 dark:text-orange-200 mt-1">
                  Purchase 2 or more modules together and save 15% on the total price.
                </p>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <div className="flex-1 text-left">
            {selectedModules.length > 0 && (
              <div className="space-y-1">
                <div className="text-sm text-muted-foreground">
                  {selectedModules.length} module{selectedModules.length > 1 ? "s" : ""}{" "}
                  selected
                </div>
                <div className="text-brand-blue dark:text-white">
                  Total: ${totalPrice.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / year
                  {selectedModules.length > 1 && (
                    <span className="text-sm text-orange-600 ml-2">
                      (15% discount at checkout)
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
          <Button
            variant="outline"
            onClick={() => {
              onOpenChange(false);
              setSelectedModules([]);
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handlePurchase}
            disabled={selectedModules.length === 0}
            className="bg-brand-blue hover:bg-brand-blue/90 text-white"
          >
            Add to Subscription
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}