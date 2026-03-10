import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../ui/dialog";
import { Button } from "../../ui/button";

interface PowerBIIntegrationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PowerBIIntegrationDialog({
  open,
  onOpenChange,
}: PowerBIIntegrationDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] bg-white">
        <DialogHeader className="flex flex-row items-center gap-3 space-y-0 pb-4 border-b">
          <div className="w-12 h-12 bg-yellow-500 rounded-lg flex items-center justify-center flex-shrink-0">
            <svg className="w-8 h-8 text-gray-900" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3 3h8v8H3V3zm10 0h8v8h-8V3zM3 13h8v8H3v-8zm10 0h8v8h-8v-8z"/>
            </svg>
          </div>
          <DialogTitle className="text-2xl text-brand-blue">
            Power BI Integration
          </DialogTitle>
        </DialogHeader>

        <div className="py-6 space-y-4">
          <p className="text-gray-700 leading-relaxed">
            <span className="font-semibold text-brand-blue">Power BI</span> offers advanced business intelligence & analytics
            capabilities, allowing for <span className="font-semibold">custom BI dashboards</span>, in-depth
            visualizations, and interactive data analysis. Reports can be easily
            exported to support tailored BI dashboards and provide deep
            insights.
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
