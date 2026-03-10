import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../ui/dialog";
import { Button } from "../../ui/button";

interface ClaudeIntegrationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ClaudeIntegrationDialog({
  open,
  onOpenChange,
}: ClaudeIntegrationDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] bg-white">
        <DialogHeader className="flex flex-row items-center gap-3 space-y-0 pb-4 border-b">
          <div className="w-12 h-12 bg-yellow-500 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-2xl font-bold text-gray-900">C</span>
          </div>
          <DialogTitle className="text-2xl text-brand-blue">
            Claude Integration
          </DialogTitle>
        </DialogHeader>

        <div className="py-6 space-y-4">
          <p className="text-gray-700 leading-relaxed">
            <span className="font-semibold text-brand-blue">Claude Haiku 4.5</span> delivers near-frontier performance for a wide range of
            use cases, and stands out as one of the <span className="font-semibold">best coding</span> and agent models—with the right speed and cost to power <span className="font-semibold">free products</span> and high-volume user experiences.
          </p>
        </div>

        <div className="flex justify-center pt-4">
          <Button
            onClick={() => onOpenChange(false)}
            className="bg-brand-blue hover:bg-brand-blue/90 text-white px-12 py-6 text-lg rounded-full"
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
