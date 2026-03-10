import { Construction } from "lucide-react";

interface ComingSoonWrapperProps {
  children: React.ReactNode;
}

/**
 * Wrapper that displays a "Coming Soon" overlay above the wrapped content.
 * Fills 100vh and centers the message. The underlying page code is still
 * rendered (not removed) so it can be enabled later by removing the wrapper.
 */
export function ComingSoonWrapper({ children }: ComingSoonWrapperProps) {
  return (
    <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
      {/* Coming Soon overlay - fills container, content centered */}
      <div
        className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-background/95 backdrop-blur-sm"
        aria-hidden="false"
      >
        <div className="flex flex-col items-center gap-4 rounded-xl border border-border bg-muted/50 px-12 py-10 shadow-sm">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
            <Construction className="h-7 w-7 text-primary" aria-hidden />
          </div>
          <div className="text-center">
            <h2 className="text-xl font-semibold text-foreground">
              Coming Soon
            </h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              This section is under development. Check back later for updates.
            </p>
          </div>
        </div>
      </div>
      {/* Original page content - kept in DOM but covered by overlay */}
      <div className="pointer-events-none select-none opacity-30">{children}</div>
    </div>
  );
}
