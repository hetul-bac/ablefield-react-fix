import { createPortal } from "react-dom";
import { AlertTriangle, Trash2, Loader2 } from "lucide-react";
import { Button } from "./button";
import { Card } from "./card";
import { cn } from "./utils";

export interface DeleteConfirmationModalProps {
  /** Whether the modal is open */
  open: boolean;
  /** Callback when cancel is clicked */
  onCancel: () => void;
  /** Callback when confirm/delete is clicked */
  onConfirm: () => void;
  /** Whether the delete operation is in progress */
  isDeleting?: boolean;
  /** Title of the modal (default: "Delete") */
  title?: string;
  /** Name of the item being deleted (will be shown in bold in the message) */
  itemName?: string;
  /** Custom message to display. If not provided, a default message will be used */
  message?: string;
  /** Custom description text (alternative to message, will be combined with itemName) */
  description?: string;
  /** Label for the delete button (default: "Delete") */
  deleteButtonLabel?: string;
  /** Label for the cancel button (default: "Cancel") */
  cancelButtonLabel?: string;
  /** Whether to render as a modal with overlay (true) or inline (false) */
  asModal?: boolean;
  /** Variant: "modal" (full modal with card) or "inline" (simple inline version for footers) */
  variant?: "modal" | "inline";
  /** Custom z-index for the modal overlay */
  zIndex?: number;
  /** Additional className for the card or container */
  className?: string;
}

export function DeleteConfirmationModal({
  open,
  onCancel,
  onConfirm,
  isDeleting = false,
  title = "Delete",
  itemName,
  message,
  description,
  deleteButtonLabel = "Delete",
  cancelButtonLabel = "Cancel",
  asModal = true,
  variant,
  zIndex = 100,
  className,
}: DeleteConfirmationModalProps) {
  if (!open) return null;

  // Determine variant based on asModal prop if variant is not explicitly set
  const actualVariant = variant || (asModal ? "modal" : "inline");

  // Build the message
  let displayMessage: React.ReactNode;
  if (message) {
    displayMessage = message;
  } else if (description) {
    displayMessage = (
      <>
        {itemName && (
          <>
            Are you sure you want to delete <strong>{itemName}</strong>?{" "}
          </>
        )}
        {description}
      </>
    );
  } else {
    displayMessage = (
      <>
        {itemName ? (
          <>
            Are you sure you want to delete <strong>{itemName}</strong>? This
            action cannot be undone.
          </>
        ) : (
          "Are you sure you want to delete this item? This action cannot be undone."
        )}
      </>
    );
  }

  // Inline variant (for use in footers)
  if (actualVariant === "inline") {
    const inlineContent = (
      <div className={cn("w-full", className)}>
        <p className="text-sm text-red-600 dark:text-red-400 mb-3">
          {displayMessage}
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            variant="destructive"
            onClick={onConfirm}
            disabled={isDeleting}
            className="w-full sm:w-auto bg-red-600 text-white hover:bg-red-700 hover:text-white"
          >
            {isDeleting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 className="h-4 w-4 mr-2" />
                {deleteButtonLabel}
              </>
            )}
          </Button>
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={isDeleting}
            className="w-full sm:w-auto"
          >
            {cancelButtonLabel}
          </Button>
        </div>
      </div>
    );

    return inlineContent;
  }

  // Modal variant (full modal with card)
  const modalContent = (
    <Card className={cn("p-6 max-w-md w-full mx-4", className)}>
      <h3 className="text-lg font-semibold mb-2 flex items-center gap-2 text-red-600">
        <AlertTriangle className="w-5 h-5" />
        {title}
      </h3>
      <p className="text-sm text-muted-foreground mb-4">{displayMessage}</p>
      <div className="flex items-center justify-end gap-2">
        <Button variant="outline" onClick={onCancel} disabled={isDeleting}>
          {cancelButtonLabel}
        </Button>
        <Button
          variant="destructive"
          onClick={onConfirm}
          disabled={isDeleting}
          className="bg-red-600 text-white hover:bg-red-700 hover:text-white dark:bg-red-600 dark:text-white dark:hover:bg-red-700 dark:hover:text-white"
        >
          {isDeleting ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Deleting...
            </>
          ) : (
            <>
              <Trash2 className="w-4 h-4 mr-2" />
              {deleteButtonLabel}
            </>
          )}
        </Button>
      </div>
    </Card>
  );

  if (asModal) {
    return createPortal(
      <div
        className="fixed top-0 left-0 right-0 bottom-0 p-0 bg-black/50 flex items-center justify-center"
        style={{ zIndex, pointerEvents: "auto" }}
        onClick={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
      >
        {modalContent}
      </div>,
      document.body
    );
  }

  return modalContent;
}
