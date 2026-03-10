import { Link } from "react-router-dom";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { Badge } from "../ui/badge";
import { Check, ArrowRight, Sparkles } from "lucide-react";
import { useState } from "react";
import { SignupModal } from "../modals/SignupModal";
import { DemoBookingModal } from "../modals/DemoBookingModal";

export function PricingTeaserSection() {
  const [isSignupModalOpen, setIsSignupModalOpen] = useState(false);
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);

  const plans = [
    {
      name: "Starter",
      description: "Essential accessibility testing for small teams",
      price: "$510",
      period: "/year",
      features: [
        "50 scans/month",
        "Unlimited users",
        "WCAG 2.1 compliance reports",
        "Email support",
      ],
      cta: "Sign Up",
      highlighted: false,
      ctaAction: "trial",
    },
    {
      name: "Expansion",
      description: "Advanced features for growing organizations",
      price: "$2,500",
      period: "/year",
      features: [
        "250 scans/month",
        "Unlimited users",
        "API access (500 calls/month)",
        "Standard support",
      ],
      cta: "Sign Up",
      highlighted: false,
      ctaAction: "trial",
    },
    {
      name: "Advanced",
      description: "Complete compliance and accessibility platform",
      price: "$15,000",
      period: "/year",
      features: [
        "1,500 scans/month",
        "Unlimited users",
        "AI-powered remediation",
        "Dedicated account manager",
      ],
      cta: "Sign Up",
      highlighted: true,
      badge: "Recommended",
      ctaAction: "trial",
    },
    {
      name: "Enterprise",
      description: "Custom solutions at scale",
      price: "Custom",
      period: "pricing",
      features: [
        "Unlimited scans",
        "Unlimited users",
        "Custom ML models",
        "24/7 premium support",
      ],
      cta: "Contact Admin",
      highlighted: false,
      ctaAction: "demo",
    },
  ];

  const handleCTAClick = (action: string) => {
    if (action === "demo") {
      setIsDemoModalOpen(true);
    } else {
      setIsSignupModalOpen(true);
    }
  };

  return (
    <div className='py-12 sm:py-16 px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-950'>
      <div className='max-w-7xl mx-auto'>
        {/* Section Header */}
        <div className='text-center mb-8 sm:mb-12'>
          <h2 className='text-2xl sm:text-3xl md:text-4xl font-bold text-brand-blue dark:text-white mb-2 sm:mb-3'>
            Simple Pricing. No Surprises.
          </h2>
          <p className='text-base sm:text-lg font-normal text-muted-foreground max-w-2xl mx-auto px-4'>
            Scan-based annual pricing with unlimited users. Scale as you grow.
          </p>
        </div>

        {/* Pricing Cards Grid */}
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8'>
          {plans.map((plan, index) => (
            <Card
              key={index}
              className={`p-4 sm:p-6 relative ${
                plan.highlighted
                  ? "border-2 border-[#FF6B35] shadow-lg ring-2 ring-[#FF6B35]/20"
                  : "border border-gray-200 dark:border-gray-800"
              }`}
            >
              {/* Badge for highlighted plan */}
              {plan.badge && (
                <Badge className='absolute -top-3 left-1/2 -translate-x-1/2 bg-[#FF6B35] text-white'>
                  <Sparkles className='w-3 h-3 mr-1' />
                  {plan.badge}
                </Badge>
              )}

              {/* Plan Name */}
              <div className='mb-3 sm:mb-4'>
                <h3 className='text-xl sm:text-2xl font-bold text-brand-blue dark:text-white mb-1'>
                  {plan.name}
                </h3>
                <p className='text-xs sm:text-sm font-normal text-muted-foreground min-h-[36px] sm:min-h-[40px]'>
                  {plan.description}
                </p>
              </div>

              {/* Price */}
              <div className='mb-4 sm:mb-6'>
                <div className='flex items-baseline gap-1'>
                  <span className='text-3xl sm:text-4xl font-bold text-brand-blue dark:text-white'>
                    {plan.price}
                  </span>
                  {plan.period && (
                    <span className='text-sm sm:text-base text-muted-foreground'>
                      {plan.period}
                    </span>
                  )}
                </div>
              </div>

              {/* Features */}
              <ul
                className='space-y-2 sm:space-y-3 mb-4 sm:mb-6'
                aria-label={`${plan.name} features`}
              >
                {plan.features.map((feature, fIndex) => (
                  <li
                    key={`plan-${plan.name}-feature-${fIndex}`}
                    className='flex items-start gap-2 text-xs sm:text-sm font-normal'
                  >
                    <Check className='h-4 w-4 text-green-500 mt-0.5 flex-shrink-0' />
                    <span className='text-muted-foreground'>{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA Button */}
              <Button
                onClick={() => handleCTAClick(plan.ctaAction)}
                className={`w-full min-h-[44px] ${
                  plan.highlighted
                    ? "bg-[#FF6B35] hover:bg-[#FF6B35]/90 text-white"
                    : "bg-brand-blue hover:bg-brand-blue/90 text-white"
                }`}
                aria-label={plan.cta + " for " + plan.name}
              >
                {plan.cta}
              </Button>
            </Card>
          ))}
        </div>

        {/* View Full Pricing Link */}
        <div className='text-center'>
          <Link to='/pricing'>
            <Button
              variant='outline'
              className='text-brand-teal hover:text-brand-blue hover:border-brand-blue dark:text-brand-teal dark:hover:text-white gap-2 w-full sm:w-auto min-h-[44px]'
              aria-label='View Full Pricing Details'
            >
              View Full Pricing Details
              <ArrowRight className='h-4 w-4' />
            </Button>
          </Link>
        </div>
      </div>

      {/* Modals */}
      <SignupModal
        isOpen={isSignupModalOpen}
        onClose={() => setIsSignupModalOpen(false)}
      />
      <DemoBookingModal
        isOpen={isDemoModalOpen}
        onClose={() => setIsDemoModalOpen(false)}
      />
    </div>
  );
}
