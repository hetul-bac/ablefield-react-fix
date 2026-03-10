import { Link } from "react-router-dom";
import { Button } from "../ui/button";
import { Calendar } from "lucide-react";
import { useState } from "react";
import { DemoBookingModal } from "../modals/DemoBookingModal";

export function LandingPageHero() {
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);

  return (
    <div className="relative bg-gradient-to-br from-[#1F3A5A] via-[#2A4A6A] to-[#1F3A5A] dark:from-[#1F3A5A] dark:via-[#2A4A6A] dark:to-[#1F3A5A] pt-24 sm:pt-28 md:pt-32 pb-16 sm:pb-20 md:pb-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Hero Content */}
        <div className="text-center">
          {/* Headline */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 sm:mb-6 max-w-5xl mx-auto leading-tight">
            Stop Chasing Compliance.
            <br />
            Start Proving It in Minutes, Not Months.
          </h1>
          
          {/* Sub-headline */}
          <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-white mb-6 sm:mb-8 max-w-3xl mx-auto leading-relaxed px-4">
            AI-powered continuous compliance for HIPAA, SOX/ITGC, and DCAA. Automatically collect evidence, validate controls, and generate audit-ready reports—giving you real-time visibility instead of last-minute scrambles.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 px-4">
            {/* Primary CTA */}
            <Link to="/login" className="w-full sm:w-auto">
              <Button
                size="lg"
                className="bg-[#FF6B35] hover:bg-[#FF6B35]/90 text-white h-12 sm:h-14 px-6 sm:px-8 md:px-10 w-full sm:w-auto sm:min-w-[220px]"
              >
                Sign Up
              </Button>
            </Link>

            {/* Secondary CTA */}
            <Button
              size="lg"
              variant="outline"
              className="bg-white/10 hover:bg-white/20 text-white hover:text-white border-white/30 h-12 sm:h-14 px-6 sm:px-8 md:px-10 gap-2 w-full sm:w-auto sm:min-w-[220px] backdrop-blur-sm"
              onClick={() => setIsDemoModalOpen(true)}
            >
              <Calendar className="h-5 w-5" />
              Schedule a Demo
            </Button>
          </div>

          {/* Trust Subtext */}
          <p className="text-xs sm:text-sm text-white/80 mt-4 sm:mt-6 px-4">
            For Enterprise plans, please contact admin • For regular plans, please sign up • Trusted by 500+ healthcare, finance & government teams
          </p>
        </div>
      </div>

      {/* Decorative gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white/5 pointer-events-none" />

      {/* Demo Booking Modal */}
      <DemoBookingModal 
        isOpen={isDemoModalOpen} 
        onClose={() => setIsDemoModalOpen(false)} 
      />
    </div>
  );
}