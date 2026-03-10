import { Link } from "react-router-dom";
import { Button } from "../ui/button";
import ablefieldLogoDark from "../../assets/ablefieldLogoDark.png";
import { useState } from "react";
import { SignupModal } from "../modals/SignupModal";
import { DemoBookingModal } from "../modals/DemoBookingModal";

export function LandingPageFooter() {
  const [isSignupModalOpen, setIsSignupModalOpen] = useState(false);
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);

  return (
    <footer className='bg-[#1F3A5A] dark:bg-[#1F3A5A] text-white'>
      {/* Final CTA Section */}
      <div className='border-b border-white/10 py-16 px-4 sm:px-6 lg:px-8'>
        <div className='max-w-4xl mx-auto text-center'>
          <h2 className='text-3xl sm:text-4xl font-bold text-white mb-4'>
            Ready to Sleep Better? Your First Audit Pack is 5 Minutes Away
          </h2>
          <p className='text-base sm:text-lg text-gray-300 mb-8'>
            Join healthcare, finance, and government teams who sleep better
            knowing compliance is covered.
          </p>
          <div className='flex flex-col sm:flex-row items-center justify-center gap-4'>
            <Button
              size='lg'
              className='bg-[#FF6B35] hover:bg-[#FF6B35]/90 text-white h-12 px-8 min-w-[200px]'
              onClick={() => setIsSignupModalOpen(true)}
              aria-label='Start Free Trial'
            >
              Start Free Trial
            </Button>
            <Button
              size='lg'
              variant='outline'
              className='bg-white/10 hover:bg-white/20 text-white hover:text-white border-white/30 h-12 px-8 min-w-[200px]'
              onClick={() => setIsDemoModalOpen(true)}
              aria-label='Schedule Demo'
            >
              Schedule Demo
            </Button>
          </div>
        </div>
      </div>

      {/* Footer Links */}
      <div className='py-12 px-4 sm:px-6 lg:px-8'>
        <div className='max-w-7xl mx-auto'>
          <div className='grid grid-cols-2 md:grid-cols-4 gap-8 mb-8'>
            {/* Product Column */}
            <div>
              <h4 className='text-white mb-4'>Product</h4>
              <ul className='space-y-2'>
                <li>
                  <Link
                    to='#features'
                    className='text-gray-300 hover:text-brand-teal text-sm transition-colors'
                    aria-label='Features'
                  >
                    Features
                  </Link>
                </li>
                <li>
                  <Link
                    to='/pricing'
                    className='text-gray-300 hover:text-brand-teal text-sm transition-colors'
                    aria-label='Pricing'
                  >
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link
                    to='#integrations'
                    className='text-gray-300 hover:text-brand-teal text-sm transition-colors'
                    aria-label='Integrations'
                  >
                    Integrations
                  </Link>
                </li>
                <li>
                  <Link
                    to='#security'
                    className='text-gray-300 hover:text-brand-teal text-sm transition-colors'
                    aria-label='Security'
                  >
                    Security
                  </Link>
                </li>
              </ul>
            </div>

            {/* Company Column */}
            <div>
              <h4 className='text-white mb-4'>Company</h4>
              <ul className='space-y-2'>
                <li>
                  <a
                    href='#about'
                    className='text-gray-300 hover:text-brand-teal text-sm transition-colors'
                    aria-label='About'
                  >
                    About
                  </a>
                </li>
                <li>
                  <a
                    href='#careers'
                    className='text-gray-300 hover:text-brand-teal text-sm transition-colors'
                    aria-label='Careers'
                  >
                    Careers
                  </a>
                </li>
                <li>
                  <a
                    href='#contact'
                    className='text-gray-300 hover:text-brand-teal text-sm transition-colors'
                    aria-label='Contact'
                  >
                    Contact
                  </a>
                </li>
                <li>
                  <a
                    href='#partners'
                    className='text-gray-300 hover:text-brand-teal text-sm transition-colors'
                    aria-label='Partners'
                  >
                    Partners
                  </a>
                </li>
              </ul>
            </div>

            {/* Resources Column */}
            <div>
              <h4 className='text-white mb-4'>Resources</h4>
              <ul className='space-y-2'>
                <li>
                  <Link
                    to='/docs'
                    className='text-gray-300 hover:text-brand-teal text-sm transition-colors'
                    aria-label='Documentation'
                  >
                    Documentation
                  </Link>
                </li>
                <li>
                  <a
                    href='#blog'
                    className='text-gray-300 hover:text-brand-teal text-sm transition-colors'
                    aria-label='Blog'
                  >
                    Blog
                  </a>
                </li>
                <li>
                  <a
                    href='#support'
                    className='text-gray-300 hover:text-brand-teal text-sm transition-colors'
                    aria-label='Support'
                  >
                    Support
                  </a>
                </li>
                <li>
                  <a
                    href='#api'
                    className='text-gray-300 hover:text-brand-teal text-sm transition-colors'
                    aria-label='API Reference'
                  >
                    API Reference
                  </a>
                </li>
              </ul>
            </div>

            {/* Legal Column */}
            <div>
              <h4 className='text-white mb-4'>Legal</h4>
              <ul className='space-y-2'>
                <li>
                  <a
                    href='#privacy'
                    className='text-gray-300 hover:text-brand-teal text-sm transition-colors'
                    aria-label='Privacy Policy'
                  >
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a
                    href='#terms'
                    className='text-gray-300 hover:text-brand-teal text-sm transition-colors'
                    aria-label='Terms of Service'
                  >
                    Terms of Service
                  </a>
                </li>
                <li>
                  <a
                    href='#security'
                    className='text-gray-300 hover:text-brand-teal text-sm transition-colors'
                    aria-label='Security'
                  >
                    Security
                  </a>
                </li>
                <li>
                  <a
                    href='#compliance'
                    className='text-gray-300 hover:text-brand-teal text-sm transition-colors'
                    aria-label='Compliance'
                  >
                    Compliance
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className='border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4'>
            <div className='flex items-center gap-4'>
              <img
                src={ablefieldLogoDark}
                alt='Ablefield'
                className='h-8 w-auto'
                aria-label='Ablefield Logo'
              />
              <span className='text-sm text-gray-400'>
                © {new Date().getFullYear()} Ablefield. All rights reserved.
              </span>
            </div>

            {/* Social Links (optional) */}
            <div className='flex items-center gap-4'>
              <a
                href='#linkedin'
                className='text-gray-400 hover:text-brand-teal transition-colors'
                aria-label='LinkedIn'
              >
                <svg
                  className='h-5 w-5'
                  fill='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path d='M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z' />
                </svg>
              </a>
              <a
                href='#twitter'
                className='text-gray-400 hover:text-brand-teal transition-colors'
                aria-label='Twitter'
              >
                <svg
                  className='h-5 w-5'
                  fill='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path d='M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z' />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Signup Modal */}
      <SignupModal
        isOpen={isSignupModalOpen}
        onClose={() => setIsSignupModalOpen(false)}
      />
      {/* Demo Modal */}
      <DemoBookingModal
        isOpen={isDemoModalOpen}
        onClose={() => setIsDemoModalOpen(false)}
      />
    </footer>
  );
}
