import {
  Globe,
  CheckCircle,
  FileStack,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Star,
  User,
  MoreVertical,
} from "lucide-react";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";

interface ScanPreviewPanelProps {
  url: string;
  isUrlValid: boolean;
  wcagLevel: string;
  selectedChecksCount: number;
  useSitemap: boolean;
  /** When useSitemap is true, show this as page count (e.g. "~10 pages" or "~200 pages" based on plan). When false, single-page label is used. */
  sitemapPagesLabel?: string;
}

export function ScanPreviewPanel({
  url,
  isUrlValid,
  wcagLevel,
  selectedChecksCount,
  useSitemap,
  sitemapPagesLabel,
}: ScanPreviewPanelProps) {
  const getDomain = (urlString: string) => {
    try {
      const urlObj = new URL(urlString);
      return urlObj.hostname;
    } catch {
      return "";
    }
  };

  const getWcagLevelLabel = (level: string) => {
    const labels: { [key: string]: string } = {
      a: "WCAG A Level",
      aa: "WCAG AA Level",
      aaa: "WCAG AAA Level",
      all: "All WCAG Levels",
    };
    return labels[level] || "WCAG AA Level";
  };

  const estimatedPages = useSitemap
    ? sitemapPagesLabel ?? "~10 pages"
    : "1 page";

  return (
    <Card className='border rounded-lg p-4 bg-muted/20'>
      <div className='space-y-6'>
        {/* Header */}
        <div>
          <h3 className='text-brand-blue mb-1'>Scan Preview</h3>
          <p className='text-sm text-muted-foreground'>
            Review your scan configuration
          </p>
        </div>

        {/* Website Preview */}
        <div className='bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden'>
          {/* Browser Chrome Header - Tab Bar */}
          <div className='bg-[#dee1e6] px-3 pt-2 pb-0 flex items-center gap-1'>
            {/* Traffic Light Controls (Mac Style) */}
            <div className='flex items-center gap-1.5'>
              <div className='w-3 h-3 rounded-full bg-[#ff5f57]'></div>
              <div className='w-3 h-3 rounded-full bg-[#febc2e]'></div>
              <div className='w-3 h-3 rounded-full bg-[#28c840]'></div>
            </div>

            {/* Active Tab */}
            <div className='flex-1 flex items-center gap-1 ml-2'>
              <div className='bg-white rounded-t-lg px-4 py-1.5 flex items-center gap-2 min-w-[150px] max-w-[200px]'>
                <Globe className='w-3.5 h-3.5 text-gray-500' />
                <span className='text-xs text-gray-700 truncate'>
                  {isUrlValid ? getDomain(url) : "New Tab"}
                </span>
              </div>
            </div>

            {/* New Tab Button */}
            <button
              className='w-6 h-6 hover:bg-gray-300/50 rounded-md transition-colors flex items-center justify-center'
              aria-label='New Tab'
            >
              <svg
                className='w-3.5 h-3.5 text-gray-600'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2.5}
                  d='M12 4v16m8-8H4'
                />
              </svg>
            </button>
          </div>

          {/* Address Bar Section */}
          <div className='bg-white px-3 py-1.5 flex items-center gap-2'>
            {/* Navigation Buttons */}
            <div className='flex items-center gap-0.5'>
              <button
                className='p-2 hover:bg-gray-100 rounded-full transition-colors'
                title='Back'
                aria-label='Back'
              >
                <ChevronLeft className='w-4 h-4 text-gray-600' />
              </button>
              <button
                className='p-2 hover:bg-gray-100 rounded-full transition-colors'
                title='Forward'
                aria-label='Forward'
              >
                <ChevronRight className='w-4 h-4 text-gray-600' />
              </button>
              <button
                className='p-2 hover:bg-gray-100 rounded-full transition-colors'
                title='Refresh'
                aria-label='Refresh'
              >
                <RotateCw className='w-4 h-4 text-gray-600' />
              </button>
            </div>

            {/* Address Bar */}
            <div className='flex-1 flex items-center gap-2 bg-[#f1f3f4] rounded-full px-4 py-2 hover:bg-white hover:shadow-sm border border-transparent hover:border-gray-200 transition-all'>
              {isUrlValid && (
                <svg
                  className='w-4 h-4 text-gray-500 flex-shrink-0'
                  fill='currentColor'
                  viewBox='0 0 20 20'
                >
                  <path
                    fillRule='evenodd'
                    d='M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z'
                    clipRule='evenodd'
                  />
                </svg>
              )}
              <div className='flex-1 min-w-0'>
                {isUrlValid ? (
                  <span className='text-sm text-gray-700 truncate block'>
                    {url}
                  </span>
                ) : (
                  <span className='text-sm text-gray-500'></span>
                )}
              </div>
            </div>

            {/* Right Side Icons */}
            <div className='flex items-center gap-1'>
              <button
                className='p-2 hover:bg-gray-100 rounded-full transition-colors'
                title='More'
              >
                <MoreVertical className='w-4 h-4 text-gray-600' />
              </button>
            </div>
          </div>

          {/* Browser Content Area */}
          <div className='bg-white min-h-[200px] border-t border-gray-200 p-6'>
            {/* Scan Configuration */}
            {isUrlValid && (
              <div className='space-y-4'>
                <div>
                  <div className='text-sm text-muted-foreground mb-3'>
                    Scan Configuration
                  </div>
                  <div className='space-y-2'>
                    <div className='flex items-center gap-2 text-sm'>
                      <CheckCircle className='w-4 h-4 text-brand-teal' />
                      <span>{getWcagLevelLabel(wcagLevel)}</span>
                    </div>
                    <div className='flex items-center gap-2 text-sm'>
                      <CheckCircle className='w-4 h-4 text-brand-teal' />
                      <span>{selectedChecksCount} automated checks</span>
                    </div>
                    <div className='flex items-center gap-2 text-sm'>
                      <FileStack className='w-4 h-4 text-brand-teal' />
                      <span>
                        {useSitemap ? "Sitemap enabled" : "Single page scan"}
                      </span>
                      {useSitemap && (
                        <Badge variant='secondary' className='text-xs ml-auto'>
                          {estimatedPages}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Pre-flight Checklist */}
        {isUrlValid && (
          <div className='pt-4 border-t'>
            <div className='text-sm text-muted-foreground mb-3'>
              Pre-flight Check
            </div>
            <div className='space-y-2'>
              <div className='flex items-center gap-2 text-sm text-green-600'>
                <CheckCircle className='w-4 h-4' />
                <span>Valid URL format</span>
              </div>
              <div className='flex items-center gap-2 text-sm text-green-600'>
                <CheckCircle className='w-4 h-4' />
                <span>Compliance level selected</span>
              </div>
              <div className='flex items-center gap-2 text-sm text-green-600'>
                <CheckCircle className='w-4 h-4' />
                <span>Ready to scan</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
