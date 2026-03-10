import { useState, useEffect } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "./ui/sheet";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Loader2, Sparkles } from "lucide-react";
import {
  showSuccessToast,
  showErrorToast,
} from "../lib/toast-notifications";

interface RequestIntegrationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RequestIntegrationDialog({
  open,
  onOpenChange,
}: RequestIntegrationDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [formData, setFormData] = useState({
    integrationName: "",
    companyName: "",
    description: "",
    useCase: "",
    contactEmail: "",
    priority: "medium",
    additionalNotes: "",
  });

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () =>
      window.removeEventListener("resize", checkMobile);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.integrationName.trim()) {
      showErrorToast("Please enter an integration name");
      return;
    }
    if (!formData.contactEmail.trim()) {
      showErrorToast("Please enter your contact email");
      return;
    }
    if (!formData.description.trim()) {
      showErrorToast("Please provide a description");
      return;
    }

    setIsSubmitting(true);

    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      showSuccessToast(
        "Integration request submitted successfully!",
      );

      // Log the request (in a real app, this would go to a backend)
      console.log("Integration Request:", formData);

      // Reset form and close dialog
      setFormData({
        integrationName: "",
        companyName: "",
        description: "",
        useCase: "",
        contactEmail: "",
        priority: "medium",
        additionalNotes: "",
      });
      onOpenChange(false);
    }, 1500);
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side={isMobile ? "bottom" : "right"}
        className={
          isMobile
            ? "h-[90vh]"
            : "sm:max-w-[480px] overflow-y-auto"
        }
      >
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2 text-brand-blue dark:text-white">
            <Sparkles className="h-5 w-5 text-brand-teal" />
            Request Custom Integration
          </SheetTitle>
          <SheetDescription>
            Tell us about the integration you need. Our team
            will review your request.
          </SheetDescription>
        </SheetHeader>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 py-4 px-6"
        >
          {/* Integration Name & Company Name - Single Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label
                htmlFor="integrationName"
                className="text-sm"
              >
                Integration Name{" "}
                <span className="text-red-500">*</span>
              </Label>
              <Input
                id="integrationName"
                placeholder="e.g., Salesforce"
                value={formData.integrationName}
                onChange={(e) =>
                  handleChange(
                    "integrationName",
                    e.target.value,
                  )
                }
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="companyName" className="text-sm">
                Company Name
              </Label>
              <Input
                id="companyName"
                placeholder="e.g., Salesforce Inc."
                value={formData.companyName}
                onChange={(e) =>
                  handleChange("companyName", e.target.value)
                }
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm">
              Description{" "}
              <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="description"
              placeholder="What does this integration do and why do you need it?"
              value={formData.description}
              onChange={(e) =>
                handleChange("description", e.target.value)
              }
              rows={3}
              required
            />
          </div>

          {/* Use Case */}
          <div className="space-y-2">
            <Label htmlFor="useCase" className="text-sm">
              Primary Use Case
            </Label>
            <Textarea
              id="useCase"
              placeholder="How will you use this integration in your workflow?"
              value={formData.useCase}
              onChange={(e) =>
                handleChange("useCase", e.target.value)
              }
              rows={2}
            />
          </div>

          {/* Contact Email */}
          <div className="space-y-2">
            <Label htmlFor="contactEmail" className="text-sm">
              Contact Email{" "}
              <span className="text-red-500">*</span>
            </Label>
            <Input
              id="contactEmail"
              type="email"
              placeholder="your.email@company.com"
              value={formData.contactEmail}
              onChange={(e) =>
                handleChange("contactEmail", e.target.value)
              }
              required
            />
          </div>

          {/* Priority */}
          <div className="space-y-2">
            <Label htmlFor="priority" className="text-sm">
              Priority Level
            </Label>
            <Select
              value={formData.priority}
              onValueChange={(value) =>
                handleChange("priority", value)
              }
            >
              <SelectTrigger id="priority">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-blue-500" />
                    <span>Low - Nice to have</span>
                  </div>
                </SelectItem>
                <SelectItem value="medium">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-yellow-500" />
                    <span>Medium - Important</span>
                  </div>
                </SelectItem>
                <SelectItem value="high">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-orange-500" />
                    <span>High - Critical</span>
                  </div>
                </SelectItem>
                <SelectItem value="urgent">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-red-500" />
                    <span>Urgent - Blocking</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Additional Notes */}
          <div className="space-y-2">
            <Label
              htmlFor="additionalNotes"
              className="text-sm"
            >
              Additional Notes
            </Label>
            <Textarea
              id="additionalNotes"
              placeholder="Any other details that might help..."
              value={formData.additionalNotes}
              onChange={(e) =>
                handleChange("additionalNotes", e.target.value)
              }
              rows={2}
            />
          </div>

          <SheetFooter className="pt-6 flex-col-reverse sm:flex-row gap-3">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto bg-brand-blue hover:bg-brand-blue/90 text-white"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-2" />
                  Submit Request
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}