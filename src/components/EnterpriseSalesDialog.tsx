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
import { Textarea } from "./ui/textarea";
import { Mail, User, MessageSquare, Sparkles, FileText } from "lucide-react";
import { toast } from "sonner@2.0.3";
import { useAppSelector } from "../store/hooks";
import { submitSupportRequest } from "../lib/api/support";

const QUERY_MAX_LENGTH = 5000;

interface EnterpriseSalesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  planName: string;
  planDescription?: string;
}

export function EnterpriseSalesDialog({
  open,
  onOpenChange,
  planName,
  planDescription,
}: EnterpriseSalesDialogProps) {
  const { userInfo } = useAppSelector((state: any) => state.user);
  const isLoggedIn = !!userInfo?.email;

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: `${planName} - Contact Support`,
    query: `I'm interested in the ${planName} plan for our organization. Please contact me to discuss pricing and features.`,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const queryTrimmed = formData.query.trim();
    if (!queryTrimmed) {
      toast.error("Please enter your message.");
      return;
    }
    if (!isLoggedIn && !formData.email.trim()) {
      toast.error("Please enter your email address.");
      return;
    }

    setIsSubmitting(true);
    try {
      await submitSupportRequest({
        query: queryTrimmed.slice(0, QUERY_MAX_LENGTH),
        subject: formData.subject.trim() || `${planName} - Contact Support`,
        ...(formData.name.trim() && { name: formData.name.trim() }),
        ...(formData.email.trim() && { email: formData.email.trim() }),
      });
      toast.success("Request submitted! Our sales team will contact you soon.");
      onOpenChange(false);
    } catch (err: any) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to submit. Please try again.";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px] bg-white">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-brand-blue" />
            {planName} - Contact Support
          </DialogTitle>
          <DialogDescription>
            {planDescription ||
              "Our sales team will contact you to discuss custom pricing and enterprise features tailored to your organization's needs."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          {/* Message (query) - required */}
          <div className="space-y-2">
            <Label htmlFor="query" className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-brand-teal" />
              Message <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="query"
              placeholder="Tell us about your requirements (pricing, features, etc.)"
              value={formData.query}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  query: e.target.value.slice(0, QUERY_MAX_LENGTH),
                })
              }
              required
              rows={4}
              maxLength={QUERY_MAX_LENGTH}
              className="bg-gray-50"
            />
            <p className="text-xs text-muted-foreground">
              {formData.query.length} / {QUERY_MAX_LENGTH} characters
            </p>
          </div>

          {/* Subject - optional */}
          <div className="space-y-2">
            <Label htmlFor="subject" className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-brand-teal" />
              Subject (optional)
            </Label>
            <Input
              id="subject"
              type="text"
              placeholder={`${planName} - Contact Support`}
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              className="bg-gray-50"
            />
          </div>

          {/* Name - optional */}
          <div className="space-y-2">
            <Label htmlFor="name" className="flex items-center gap-2">
              <User className="w-4 h-4 text-brand-teal" />
              Full name (optional)
            </Label>
            <Input
              id="name"
              type="text"
              placeholder="John Doe"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="bg-gray-50"
            />
          </div>

          {/* Email - required when not logged in */}
          <div className="space-y-2">
            <Label htmlFor="email" className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-brand-teal" />
              Email {!isLoggedIn && <span className="text-red-500">*</span>}
            </Label>
            <Input
              id="email"
              type="email"
              placeholder={
                isLoggedIn ? userInfo?.email || "your@email.com" : "you@example.com"
              }
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required={!isLoggedIn}
              className="bg-gray-50"
            />
            {isLoggedIn && (
              <p className="text-xs text-muted-foreground">
                Leave blank to use your account email.
              </p>
            )}
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-brand-blue hover:bg-brand-blue/90 text-white"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Sending…" : "Submit Request"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
