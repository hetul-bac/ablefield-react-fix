import { Button } from "../../ui/button";
import { Plus, Mail } from "lucide-react";

interface AddCustomIntegrationCardProps {
  onClick: () => void;
}

export function AddCustomIntegrationCard({
  onClick,
}: AddCustomIntegrationCardProps) {
  return (
    <div
      className='bg-card rounded-lg border-2 border-dashed border-muted-foreground/25 p-6 
      flex flex-col items-center justify-center min-h-[280px]
      hover:border-brand-teal/50 hover:bg-muted/30
      transition-all duration-200 cursor-pointer group
      focus-within:ring-2 focus-within:ring-brand-teal focus-within:ring-offset-2'
      onClick={onClick}
      role='button'
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
    >
      <div className='h-16 w-16 rounded-lg bg-muted/50 flex items-center justify-center mb-4 group-hover:bg-brand-teal/10 transition-colors'>
        <Plus className='h-8 w-8 text-muted-foreground group-hover:text-brand-teal transition-colors' />
      </div>
      <h3 className='text-lg text-brand-blue dark:text-white mb-2'>
        Custom Integration
      </h3>
      <p className='text-sm text-muted-foreground text-center mb-4 max-w-[250px]'>
        Need a specific integration for your organization? We can help build it.
      </p>
      <Button
        variant='outline'
        size='sm'
        className='group-hover:border-brand-teal group-hover:text-brand-teal'
      >
        <Mail className='h-4 w-4 mr-2' />
        Request Integration
      </Button>
    </div>
  );
}
