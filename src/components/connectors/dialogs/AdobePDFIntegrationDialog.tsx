import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../ui/dialog";
import { Button } from "../../ui/button";

interface AdobePDFIntegrationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AdobePDFIntegrationDialog({
  open,
  onOpenChange,
}: AdobePDFIntegrationDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] bg-white">
        <DialogHeader className="flex flex-row items-center gap-3 space-y-0 pb-4 border-b">
          <div className="w-12 h-12 bg-red-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8.75 5.5h-3v13h3v-13zm7.5 0h-3v13h3v-13z"/>
            </svg>
          </div>
          <DialogTitle className="text-2xl text-brand-blue">
            Adobe PDF Integration
          </DialogTitle>
        </DialogHeader>

        <div className="py-6 space-y-4">
          <p className="text-gray-700 leading-relaxed">
            <span className="font-semibold text-brand-blue">Adobe PDF</span> enables reliable, secure document generation and
            processing for business workflows. Create, modify, and manage high-quality PDF documents programmatically—<span className="font-semibold">supporting reporting,
            compliance documentation</span>, contracts, and automated document
            delivery at scale.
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
