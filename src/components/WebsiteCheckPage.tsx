import { ScannerForm } from "./ScannerForm";

export function WebsiteCheckPage() {
  return (
    <>
      {/* Full-width Header */}
      <div className='w-full bg-background border-b'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6'>
          <div className='flex items-start justify-between'>
            <div>
              <h1 className='text-3xl text-brand-blue dark:text-white mb-2'>
                Website Scanner
              </h1>
              <p className='text-muted-foreground'>
                Scan websites for WCAG compliance and accessibility issues
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Page Content - Center aligned */}
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
        <ScannerForm showPreview={true} />
      </div>
    </>
  );
}
