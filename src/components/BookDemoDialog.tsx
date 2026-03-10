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
import { toast } from "sonner";
import { bookDemoFormSchema } from "../lib/validation";

interface BookDemoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  triggerSource?: "book-demo" | "lets-talk";
}

export function BookDemoDialog({
  open,
  onOpenChange,
  triggerSource = "book-demo",
}: BookDemoDialogProps) {
  const [formData, setFormData] = useState({
    clientName: "",
    businessEmail: "",
    phoneNumber: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const parsed = bookDemoFormSchema.safeParse(formData);
    if (!parsed.success) {
      const err = parsed.error.flatten().fieldErrors;
      const msg =
        err.clientName?.[0] ??
        err.businessEmail?.[0] ??
        err.phoneNumber?.[0] ??
        "Please fix the form errors.";
      toast.error(msg);
      return;
    }

    // Success
    toast.success(
      triggerSource === "book-demo"
        ? "Demo request submitted! We'll contact you within 24 hours."
        : "Thank you! Our team will reach out to you shortly."
    );

    // Reset form and close
    setFormData({
      clientName: "",
      businessEmail: "",
      phoneNumber: "",
    });
    onOpenChange(false);
  };

  const handleInputChange = (field: keyof typeof formData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-[500px]'>
        <DialogHeader>
          <DialogTitle className='text-2xl text-brand-blue dark:text-white'>
            {triggerSource === "book-demo" ? "Book a Demo" : "Let's Talk"}
          </DialogTitle>
          <DialogDescription>
            {triggerSource === "book-demo"
              ? "Schedule a personalized demo with our team to see how Ablefield can help your organization."
              : "Get in touch with our team to discuss your specific needs and find the perfect solution."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className='space-y-6 mt-4'>
          {/* Client Name */}
          <div className='space-y-2'>
            <Label htmlFor='clientName'>
              Client Name <span className='text-red-500'>*</span>
            </Label>
            <Input
              id='clientName'
              placeholder='John Doe'
              value={formData.clientName}
              onChange={(e) => handleInputChange("clientName", e.target.value)}
              required
            />
          </div>

          {/* Business Email */}
          <div className='space-y-2'>
            <Label htmlFor='businessEmail'>
              Business Email Domain <span className='text-red-500'>*</span>
            </Label>
            <Input
              id='businessEmail'
              type='email'
              placeholder='john.doe@company.com'
              value={formData.businessEmail}
              onChange={(e) =>
                handleInputChange("businessEmail", e.target.value)
              }
              required
            />
          </div>

          {/* Phone Number */}
          <div className='space-y-2'>
            <Label htmlFor='phoneNumber'>
              Phone Number <span className='text-red-500'>*</span>
            </Label>
            <Input
              id='phoneNumber'
              type='tel'
              placeholder='+1 (555) 123-4567'
              value={formData.phoneNumber}
              onChange={(e) => handleInputChange("phoneNumber", e.target.value)}
              required
            />
          </div>

          {/* Action Buttons */}
          <div className='flex gap-3 pt-4'>
            <Button
              type='button'
              variant='outline'
              onClick={() => onOpenChange(false)}
              className='flex-1'
              aria-label='Cancel'
            >
              Cancel
            </Button>
            <Button
              type='submit'
              className='flex-1 bg-[#FF6B35] hover:bg-[#FF6B35]/90 text-white'
              aria-label={
                triggerSource === "book-demo" ? "Book Demo" : "Submit"
              }
            >
              {triggerSource === "book-demo" ? "Book Demo" : "Submit"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
