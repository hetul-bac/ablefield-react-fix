import { LandingPageNav } from "./landing/LandingPageNav";
import { LandingPageHero } from "./landing/LandingPageHero";
import { CIOSnapshotCard } from "./landing/CIOSnapshotCard";
import { ContinuousValidationSection } from "./landing/ContinuousValidationSection";
import { ControlsEvidenceSection } from "./landing/ControlsEvidenceSection";
import { DriftAlertsSection } from "./landing/DriftAlertsSection";
import { AuditPackSection } from "./landing/AuditPackSection";
import { HowItWorksSection } from "./landing/HowItWorksSection";
import { IntegrationShowcase } from "./landing/IntegrationShowcase";
import { SecurityPostureSection } from "./landing/SecurityPostureSection";
import { PricingTeaserSection } from "./landing/PricingTeaserSection";
import { LandingPageFooter } from "./landing/LandingPageFooter";
import { TrustBadges } from "./TrustBadges";

export function LandingPage() {
  return (
    <div className='min-h-screen bg-white dark:bg-gray-950'>
      {/* Navigation */}
      <LandingPageNav />

      {/* Hero Section */}
      <LandingPageHero />

      {/* CIO Snapshot / Compliance Dashboard */}
      <div id='features'>
        <CIOSnapshotCard />
      </div>

      {/* Continuous Validation Features */}
      <ContinuousValidationSection />

      {/* Controls & Evidence Viewer */}
      <ControlsEvidenceSection />

      {/* Drift Detection & Alerts */}
      <DriftAlertsSection />

      {/* Audit Pack & Reports Generator */}
      <AuditPackSection />

      {/* How It Works (3-Step Process) */}
      <HowItWorksSection />

      {/* Integrations Showcase */}
      <div id='integrations'>
        <IntegrationShowcase />
      </div>

      {/* Pricing Teaser */}
      <div id='pricing'>
        <PricingTeaserSection />
      </div>

      {/* Trust Badges Section */}
      {/* <div className="py-12 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <p className="text-muted-foreground">
              Trusted by government agencies and enterprises worldwide
            </p>
          </div>
          <TrustBadges variant="detailed" layout="grid" />
        </div>
      </div> */}

      {/* Security & Compliance Posture */}
      <div id='security'>
        <SecurityPostureSection />
      </div>

      {/* Footer with Final CTAs */}
      <LandingPageFooter />
    </div>
  );
}
