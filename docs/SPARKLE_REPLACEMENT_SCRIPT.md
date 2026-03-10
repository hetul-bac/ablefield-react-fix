# Sparkle Icon Replacement Guide

## Files to Update

Due to the large number of files (17 files, 49 occurrences), I'm systematically replacing the Sparkles icon from lucide-react with our custom SparkleIcon component.

### Completed:
- ✅ `/components/ui/sparkle-icon.tsx` - Created custom component
- ✅ `/components/PolicyAdvisor.tsx` - All 5 instances replaced

### Remaining Files (in priority order):
1. `/components/dashboard/AIComplianceSection.tsx` - 1 instance
2. `/components/dashboard/PersonaHeroSection.tsx` - 2 instances
3. `/components/ComplianceWorkforcePage.tsx` - 3 instances
4. `/components/ComplianceHealthcarePage.tsx` - 3 instances
5. `/components/ComplianceFinancialsPage.tsx` - 3 instances
6. `/components/RuleInterpreterEngine.tsx` - 4 instances
7. `/components/PricingPage.tsx` - 2 instances
8. `/components/BillingPricingPlans.tsx` - 1 instance
9. `/components/Header.tsx` - 1 instance
10. `/components/RequestIntegrationDialog.tsx` - 3 instances
11. `/components/landing/PricingTeaserSection.tsx` - 2 instances
12. `/components/HealthcareAuditReports.tsx` - 3 instances
13. `/components/FinancialAuditReports.tsx` - 3 instances
14. `/components/FinancialAuditReportsArchive.tsx` - 4 instances
15. `/components/WorkforceReadinessReports.tsx` - 1 instance
16. `/components/LoginPage.tsx` - (imported but may not be used)

## Replacement Pattern:

### Import Statement:
```typescript
// Remove from lucide-react imports:
- Sparkles,

// Add new import:
import { SparkleIcon } from "./ui/sparkle-icon";
// OR for nested folders:
import { SparkleIcon } from "../ui/sparkle-icon";
// OR for deeply nested:
import { SparkleIcon } from "../../ui/sparkle-icon";
```

### Usage:
```typescript
// Before:
<Sparkles className="w-4 h-4" />

// After:
<SparkleIcon className="w-4 h-4" />
```

The custom icon uses `currentColor` so it will automatically inherit the text color from the parent element's className.
