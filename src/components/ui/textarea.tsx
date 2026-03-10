import * as React from "react";

import { cn } from "./utils";

function Textarea({ className, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledby, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot='textarea'
      aria-label={ariaLabel ?? (ariaLabelledby ? undefined : "Text input")}
      aria-labelledby={ariaLabelledby}
      className={cn(
        "resize-none placeholder:text-muted-foreground aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive flex field-sizing-content min-h-16 min-w-0 w-full max-w-full rounded-md px-3 py-2 text-base transition-[color,box-shadow,border-color] outline-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm break-words overflow-x-hidden",
        "focus-visible:border-brand-teal",
        className
      )}
      {...props}
    />
  );
}

export { Textarea };
