import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../ui/dialog";
import { Button } from "../../ui/button";

interface GemmaIntegrationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function GemmaIntegrationDialog({
  open,
  onOpenChange,
}: GemmaIntegrationDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] bg-white">
        <DialogHeader className="flex flex-row items-center gap-3 space-y-0 pb-4 border-b">
          <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-2xl font-bold text-white">G</span>
          </div>
          <DialogTitle className="text-2xl text-brand-blue">
            Gemma Integration
          </DialogTitle>
        </DialogHeader>

        <div className="py-6 space-y-4">
          <p className="text-gray-700 leading-relaxed">
            <span className="font-semibold text-brand-blue">Gemma</span> is
            Google DeepMind&apos;s family of open, state-of-the-art language
            models. Built for developers and researchers, Gemma models deliver
            strong performance across text generation, summarization, and
            reasoning tasks while remaining efficient and adaptable for a wide
            range of applications.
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
