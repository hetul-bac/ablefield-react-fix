import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../ui/dialog";
import { Button } from "../../ui/button";
import openaiLogo from "../../../assets/openai.png";

interface OpenAIIntegrationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function OpenAIIntegrationDialog({
  open,
  onOpenChange,
}: OpenAIIntegrationDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] bg-white">
        <DialogHeader className="flex flex-row items-center gap-3 space-y-0 pb-4 border-b">
          <div className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 bg-[#10a37f]/10">
            <img
              src={openaiLogo}
              alt="OpenAI logo"
              className="h-8 w-8 object-contain"
              aria-label="OpenAI"
            />
          </div>
          <DialogTitle className="text-2xl text-brand-blue">
            OpenAI Integration
          </DialogTitle>
        </DialogHeader>

        <div className="py-6 space-y-4">
          <p className="text-gray-700 leading-relaxed">
            OpenAI leads the AI landscape with powerful models like GPT-4-turbo,
            delivering breakthroughs in natural language processing, code
            generation, and creative tasks. OpenAI&apos;s solutions are known for
            their cutting-edge research, scalability, and adaptability across a
            wide range of applications.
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
