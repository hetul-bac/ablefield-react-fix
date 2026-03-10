import { Button } from "./ui/button";
import {
  showSuccessToast,
  showErrorToast,
  showWarningToast,
  showInfoToast,
  showLoadingToast,
  dismissToast,
} from "../lib/toast-notifications";

/**
 * Component to demonstrate all toast notification styles
 * This is for development/testing purposes only
 */
export function ToastExamples() {
  const handleSuccessToast = () => {
    showSuccessToast("Record saved successfully!", {
      description: "Your manual check has been added to records",
    });
  };

  const handleErrorToast = () => {
    showErrorToast("Failed to scan website", {
      description: "Unable to connect to the URL. Please check and try again.",
    });
  };

  const handleWarningToast = () => {
    showWarningToast("Some accessibility issues detected", {
      description: "12 WCAG violations found on this page",
    });
  };

  const handleInfoToast = () => {
    showInfoToast("Tip: Use keyboard navigation to test accessibility", {
      description: "Press Tab to move through interactive elements",
    });
  };

  const handleLoadingToast = () => {
    const toastId = showLoadingToast("Scanning website...", {
      description: "This may take a few moments",
    });

    // Auto dismiss after 3 seconds
    setTimeout(() => {
      dismissToast(toastId);
      showSuccessToast("Scan completed!");
    }, 3000);
  };

  const handleToastWithAction = () => {
    showSuccessToast("Manual check record saved!", {
      description: "WCAG 1.1.1 - Non-text Content",
      action: {
        label: "View Records",
        onClick: () => console.log("View records clicked"),
      },
      cancel: {
        label: "Add Another",
        onClick: () => console.log("Add another clicked"),
      },
    });
  };

  return (
    <div className='space-y-4 p-8 max-w-md'>
      <h2 className='text-2xl font-bold text-brand-blue mb-6'>
        Toast Notification Examples
      </h2>

      <div className='space-y-3'>
        <Button
          onClick={handleSuccessToast}
          className='w-full bg-brand-teal hover:bg-brand-teal/90 text-white'
        >
          Show Success Toast
        </Button>

        <Button
          onClick={handleErrorToast}
          className='w-full bg-destructive hover:bg-destructive/90 text-white'
        >
          Show Error Toast
        </Button>

        <Button
          onClick={handleWarningToast}
          className='w-full bg-action hover:bg-action/90 text-white'
        >
          Show Warning Toast
        </Button>

        <Button
          onClick={handleInfoToast}
          className='w-full bg-brand-blue hover:bg-brand-blue/90 text-white'
        >
          Show Info Toast
        </Button>

        <Button
          onClick={handleLoadingToast}
          variant='outline'
          className='w-full border-brand-teal text-brand-teal hover:bg-brand-teal hover:text-white'
        >
          Show Loading Toast
        </Button>

        <Button
          onClick={handleToastWithAction}
          variant='outline'
          className='w-full border-brand-blue text-brand-blue hover:bg-brand-blue hover:text-white'
        >
          Show Toast with Actions
        </Button>
      </div>
    </div>
  );
}
