import React, { useState, useEffect } from "react";
import { Shield, X, ExternalLink } from "lucide-react";
import { Button } from "../ui/button";
import { cn } from "../ui/utils";

interface PrivacyBannerProps {
  className?: string;
}

export function PrivacyBanner({ className }: PrivacyBannerProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if user has already dismissed the banner
    const dismissed = localStorage.getItem("privacy-banner-dismissed");
    if (!dismissed) {
      setIsVisible(true);
    }
  }, []);

  const handleDismiss = () => {
    localStorage.setItem("privacy-banner-dismissed", "true");
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div
      className={cn(
        "fixed bottom-0 left-0 right-0 z-50 animate-in slide-in-from-bottom duration-300",
        className
      )}
    >
      <div className='bg-brand-blue text-white shadow-2xl border-t-4 border-brand-teal'>
        <div className='container mx-auto px-4 py-4 max-w-7xl'>
          <div className='flex items-start gap-4'>
            {/* Icon */}
            <div className='shrink-0 p-2 bg-white/10 rounded-lg'>
              <Shield className='h-6 w-6' />
            </div>

            {/* Content */}
            <div className='flex-1'>
              <h4 className='mb-1'>🔒 Your Scan Data is Private & Secure</h4>
              <p className='text-sm text-white/90 leading-relaxed'>
                We take your privacy seriously. All scan data is encrypted in
                transit and at rest. We never share your data with third
                parties. Your accessibility scan results belong to you.
              </p>
              <div className='mt-3 flex items-center gap-3 flex-wrap'>
                <Button
                  variant='secondary'
                  size='sm'
                  asChild
                  className='bg-white text-brand-blue hover:bg-gray-100'
                  aria-label='Privacy Policy'
                >
                  <a
                    href='/privacy-policy'
                    target='_blank'
                    rel='noopener noreferrer'
                    aria-label='Privacy Policy'
                  >
                    Privacy Policy
                    <ExternalLink className='h-3 w-3 ml-1.5' />
                  </a>
                </Button>
                <Button
                  variant='ghost'
                  size='sm'
                  asChild
                  className='text-white hover:bg-white/10'
                  aria-label='Security Practices'
                >
                  <a
                    href='/security'
                    target='_blank'
                    rel='noopener noreferrer'
                    aria-label='Security Practices'
                  >
                    Security Practices
                    <ExternalLink className='h-3 w-3 ml-1.5' />
                  </a>
                </Button>
              </div>
            </div>

            {/* Close Button */}
            <button
              onClick={handleDismiss}
              className='shrink-0 p-2 hover:bg-white/10 rounded-lg transition-colors'
              aria-label='Dismiss privacy banner'
            >
              <X className='h-5 w-5' />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
