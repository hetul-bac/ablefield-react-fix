import { ReactNode } from "react";

interface PageWrapperProps {
  children: ReactNode;
}

/**
 * Standard page wrapper with max-width and padding
 * Use this for all pages that don't have PageHeader component
 */
export function PageWrapper({ children }: PageWrapperProps) {
  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      {children}
    </div>
  );
}
