# Compliance Pages Design System Implementation Plan

## Executive Summary

This plan establishes a comprehensive design system for all Compliance module pages (Healthcare/HIPAA, Financial/SOX_ITGC, Workforce/DCAA) to ensure visual consistency, professional appearance, and optimal user experience across all tabs and components.

## Current State Analysis

### Existing Compliance Pages
1. **ComplianceHealthcarePage.tsx** - HIPAA compliance (7 tabs)
2. **ComplianceFinancialsPage.tsx** - SOX/ITGC compliance (7 tabs)
3. **ComplianceWorkforcePage.tsx** - DCAA compliance (7 tabs)

### Shared Components
- `ComplianceDashboardLayout.tsx` - Dashboard view template
- `EvidenceLibrary.tsx` - Evidence management
- `RuleInterpreterEngine.tsx` - AI validation
- `PolicyAdvisor.tsx` - Policy generation
- Report components (HealthcareAuditReports, FinancialAuditReports, WorkforceReadinessReports)

## Phase 1: Typography Standardization

### 1.1 Font Size System

**Current State**: Application uses `styles/globals.css` for base typography
**Goal**: Ensure all compliance pages use consistent typography without override classes

#### Standard Font Sizes (Do NOT use Tailwind classes)
```css
/* From globals.css - DO NOT OVERRIDE */
h1: 2.5rem / 40px (headings)
h2: 2rem / 32px (section titles)
h3: 1.5rem / 24px (card titles)
h4: 1.25rem / 20px (subsection titles)
p: 1rem / 16px (body text)
small: 0.875rem / 14px (metadata)
```

#### Implementation Rules
- ❌ **NEVER USE**: `text-xl`, `text-2xl`, `text-3xl`, `font-bold`, `font-semibold`, `leading-tight`
- ✅ **USE**: Native HTML elements (`<h1>`, `<h2>`, `<h3>`, `<p>`, `<small>`)
- ✅ **ALLOWED**: Tailwind utility classes for color, spacing, layout (not typography)

#### Audit Checklist
- [ ] Remove all `text-*` size classes from compliance components
- [ ] Remove all `font-*` weight classes from compliance components
- [ ] Remove all `leading-*` line-height classes from compliance components
- [ ] Verify semantic HTML heading structure
- [ ] Test typography consistency across all tabs

### 1.2 Heading Hierarchy

**Standard Hierarchy for Compliance Pages:**

```tsx
// Page Title (not rendered, handled by layout)
// <h1>Compliance Module Name</h1>

// Tab Content Section Titles
<h3 className="text-lg mb-4">Section Title</h3>

// Card Titles
<h3 className="text-lg">Card Title</h3>

// Subsection Titles
<h4 className="font-medium">Subsection Title</h4>

// Metadata/Labels
<p className="text-sm text-muted-foreground">Label</p>

// Small Text
<p className="text-xs text-muted-foreground">Metadata</p>
```

**Allowed Tailwind Typography Classes:**
- `text-sm` (14px) - For labels and secondary text only
- `text-xs` (12px) - For metadata and timestamps only
- `text-muted-foreground` - For secondary text color
- `font-medium` - For subtle emphasis (sparingly)

## Phase 2: Icon Standardization

### 2.1 Icon Size System

**Standardized Icon Sizes:**

| Context | Size | Tailwind Class | Usage |
|---------|------|----------------|-------|
| Hero Metrics | 20px | `w-5 h-5` | Dashboard KPI cards |
| Tab Navigation | 16px | `w-4 h-4` | Tab trigger icons |
| Stats Cards | 32px | `w-8 h-8` | Standalone metric cards |
| Section Headers | 20px | `w-5 h-5` | Domain/safeguard headers |
| Table Actions | 16px | `w-4 h-4` | Button icons (download, edit) |
| Activity Feed | 16px | `w-4 h-4` | Timeline event icons |
| Widget Headers | 20px | `w-5 h-5` | Card/widget title icons |

### 2.2 Icon Background System

**Standard Background Sizes:**

| Icon Size | Background Size | Border Radius | Usage |
|-----------|----------------|---------------|-------|
| `w-5 h-5` | `w-10 h-10` | `rounded-full` | Hero metrics, section headers |
| `w-4 h-4` | `w-8 h-8` | `rounded-full` | Activity feed |
| `w-6 h-6` | `w-12 h-12` | `rounded-lg` | Integration cards |
| `w-8 h-8` | N/A | N/A | Stats cards (no background) |

### 2.3 Icon Color System

**Semantic Colors (Status/Informational):**

```tsx
// Success / Active / Passing
icon: "text-green-600"
background: "bg-green-100 dark:bg-green-900/30"

// Warning / Expiring / Attention
icon: "text-yellow-600"
background: "bg-yellow-100 dark:bg-yellow-900/30"

// Error / Critical / Failing
icon: "text-red-600"
background: "bg-red-100 dark:bg-red-900/30"

// Info / Neutral / General
icon: "text-blue-600"
background: "bg-blue-100 dark:bg-blue-900/30"

// Purple Accent
icon: "text-purple-600"
background: "bg-purple-100 dark:bg-purple-900/30"

// Cyan Accent
icon: "text-cyan-600"
background: "bg-cyan-100 dark:bg-cyan-900/30"

// Orange Accent
icon: "text-orange-600"
background: "bg-orange-100 dark:bg-orange-900/30"
```

**Neutral Colors (Non-informational):**

```tsx
// Muted icons (decorative)
icon: "text-muted-foreground"

// Brand actions
icon: "text-brand-blue"

// Inherited (buttons, tabs)
icon: "" // No class, inherits from parent
```

### 2.4 Icon Implementation Checklist

- [ ] Audit all icons in ComplianceHealthcarePage.tsx
- [ ] Audit all icons in ComplianceFinancialsPage.tsx
- [ ] Audit all icons in ComplianceWorkforcePage.tsx
- [ ] Audit all icons in ComplianceDashboardLayout.tsx
- [ ] Audit all icons in EvidenceLibrary.tsx
- [ ] Audit all icons in RuleInterpreterEngine.tsx
- [ ] Audit all icons in PolicyAdvisor.tsx
- [ ] Audit all icons in audit report components
- [ ] Create icon usage documentation
- [ ] Add visual regression tests

## Phase 3: Spacing & Layout Standardization

### 3.1 Page-Level Spacing

**Root Container:**
```tsx
<div className="space-y-6">
  {/* All page content */}
</div>
```

**Standard**: `space-y-6` (24px) between major sections

### 3.2 Tab Spacing

**Tab Content Wrapper:**
```tsx
<TabsContent value="dashboard" className="mt-4">
  {/* Content with consistent top margin */}
</TabsContent>
```

**Standard**: `mt-4` (16px) space between tab navigation and content

### 3.3 Card Spacing

**Card Padding Standards:**

| Card Type | Padding Class | Usage |
|-----------|--------------|-------|
| Main Content Cards | `p-6` | Dashboard sections, evidence library, reports |
| Stats Cards | `p-4` | KPI cards, metric cards |
| List Items | `p-4` | Recent reports, vendors, integrations |
| Nested Cards | `p-6` | Domain sections within tabs |

**Card Gap Standards:**
```tsx
// Grid layouts
<div className="grid grid-cols-1 md:grid-cols-4 gap-4">

// Vertical stacking
<div className="space-y-6"> // Major sections
<div className="space-y-4"> // Related items
<div className="space-y-3"> // List items
```

### 3.4 Component Spacing Checklist

- [ ] Verify root container uses `space-y-6`
- [ ] Verify all TabsContent have `mt-4`
- [ ] Standardize card padding (`p-6` for main, `p-4` for stats)
- [ ] Standardize grid gaps (`gap-4` for grids)
- [ ] Standardize vertical spacing (`space-y-6` > `space-y-4` > `space-y-3`)

## Phase 4: Color System Standardization

### 4.1 Brand Colors

**Primary Brand Colors (from globals.css):**
```css
--brand-blue: #0B4F6C
--brand-teal: #20A39E
--brand-cyan: #23C2C9
--brand-orange: #FF6B35 (CTA color)
```

### 4.2 Semantic Color Usage

**Status Colors:**
- ✅ Success: `green-600` (controls passing, active BAAs, validated evidence)
- ⚠️ Warning: `yellow-600` (expiring items, partial compliance, attention needed)
- ❌ Error: `red-600` (failed controls, critical issues, expired items)
- ℹ️ Info: `blue-600` (general information, neutral status)

**Accent Colors:**
- Purple: Evidence, policies, documentation
- Cyan: AI features, automation, scanning
- Orange: Primary CTAs, important actions

### 4.3 Background Colors

**Card Backgrounds:**
```tsx
// Default cards
<Card> // White in light mode, dark background in dark mode

// List items / Nested content
className="bg-gray-50 dark:bg-gray-900"

// Hover states
className="hover:bg-gray-100 dark:hover:bg-gray-800"

// Alert cards (use sparingly)
className="bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-950/20 dark:to-orange-950/20"
```

### 4.4 Text Colors

```tsx
// Primary text
<p> // Default text color

// Secondary text
<p className="text-muted-foreground">

// Success text
<span className="text-green-600">

// Warning text
<span className="text-yellow-600">

// Error text
<span className="text-red-600">

// Brand text
<span className="text-brand-blue">
```

## Phase 5: Component Pattern Standardization

### 5.1 Stats Card Pattern

**Standard Stats Card:**
```tsx
<Card className="p-4">
  <div className="flex items-center justify-between">
    <div>
      <p className="text-sm text-muted-foreground">
        Metric Label
      </p>
      <p className="text-2xl mt-1">
        Value
      </p>
    </div>
    <IconComponent className="w-8 h-8 text-blue-600" />
  </div>
</Card>
```

**Key Elements:**
- Padding: `p-4`
- Layout: `flex items-center justify-between`
- Label: `text-sm text-muted-foreground`
- Value: `text-2xl mt-1`
- Icon: `w-8 h-8` with semantic color
- Margin: `mt-1` between label and value

### 5.2 Domain/Section Header Pattern

**Standard Section Header:**
```tsx
<div className="p-6 border rounded-lg">
  <div className="flex items-center justify-between mb-4">
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
        <Shield className="w-5 h-5 text-green-600" />
      </div>
      <div>
        <h4 className="font-medium">
          Section Title
        </h4>
        <p className="text-sm text-muted-foreground">
          Section description
        </p>
      </div>
    </div>
    <Badge className="bg-green-100 text-green-700 border-0">
      Status
    </Badge>
  </div>
  <p className="text-sm text-muted-foreground mb-4">
    Detailed description
  </p>
  <Button size="sm" variant="outline">
    Action
  </Button>
</div>
```

### 5.3 List Item Pattern

**Standard List Item:**
```tsx
<div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
  <div className="flex items-center gap-3">
    <div className="w-10 h-10 rounded bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
      <FileText className="w-5 h-5 text-blue-600" />
    </div>
    <div>
      <p className="font-medium">Item title</p>
      <p className="text-xs text-muted-foreground">
        Metadata
      </p>
    </div>
  </div>
  <Button size="sm" variant="ghost">
    <Download className="w-4 h-4" />
  </Button>
</div>
```

### 5.4 Table Pattern

**Standard Table Row:**
```tsx
<motion.tr
  initial={{ opacity: 0, y: 10 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: index * 0.05 }}
  className="border-b hover:bg-gray-50 dark:hover:bg-gray-900/50"
>
  <td className="p-3">
    <p className="font-medium">Primary data</p>
    <p className="text-xs text-muted-foreground">Secondary data</p>
  </td>
  <td className="p-3 text-sm">Data</td>
  <td className="p-3 text-right">
    <div className="flex items-center justify-end gap-2">
      <Button size="sm" variant="ghost">
        <Download className="w-4 h-4" />
      </Button>
    </div>
  </td>
</motion.tr>
```

### 5.5 Hero Metric Pattern

**Standard Hero Metric (used in dashboard):**
```tsx
<Card className="p-6">
  <div className="flex items-center justify-between mb-3">
    <p className="text-sm text-muted-foreground">Metric Label</p>
    <div className="w-10 h-10 rounded-full flex items-center justify-center bg-green-100 dark:bg-green-900/30">
      <Shield className="w-5 h-5 text-green-600" />
    </div>
  </div>
  <div className="flex items-end justify-between">
    <div>
      <p className="text-3xl">87%</p>
      <div className="flex items-center gap-1 mt-1">
        <TrendingUp className="w-4 h-4 text-green-600" />
        <span className="text-xs text-green-600">
          +2% from last month
        </span>
      </div>
    </div>
  </div>
</Card>
```

## Phase 6: Tab Structure Standardization

### 6.1 Standard Tab Configuration

**All Compliance Pages Must Have:**
1. **Dashboard** tab (overview with ComplianceDashboardLayout)
2. **Evidence Library** tab (EvidenceLibrary component)
3. **AI Validation** tab (RuleInterpreterEngine component)
4. **Policy Advisor** tab (PolicyAdvisor component)
5. **Reports** tab (module-specific reports component)
6. **Module-Specific Tab 1** (BAA/SOC/Integrations)
7. **Module-Specific Tab 2** (Safeguards/Domains/Domains)

### 6.2 Tab Navigation Pattern

**Standard Tab Structure:**
```tsx
<Tabs value={activeTab} onValueChange={setActiveTab}>
  <TabsList className="grid w-full grid-cols-7 lg:w-auto lg:inline-grid">
    <TabsTrigger value="dashboard">
      <Shield className="w-4 h-4 mr-2" />
      Dashboard
    </TabsTrigger>
    {/* ... other tabs */}
  </TabsList>

  <TabsContent value="dashboard" className="mt-4">
    {/* Content */}
  </TabsContent>
</Tabs>
```

**Key Requirements:**
- All TabsTrigger icons: `w-4 h-4 mr-2`
- All TabsContent: `className="mt-4"`
- TabsList: `grid grid-cols-7 lg:w-auto lg:inline-grid` (responsive)
- Consistent icon usage across similar tabs

### 6.3 Tab Content Wrapper Pattern

**Standard Wrapper for Custom Tabs:**
```tsx
<TabsContent value="custom" className="mt-4">
  <div className="space-y-6">
    {/* Stats cards */}
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {/* Stats */}
    </div>

    {/* Main content card */}
    <Card className="p-6">
      {/* Content */}
    </Card>
  </div>
</TabsContent>
```

## Phase 7: Animation & Interaction Standardization

### 7.1 Motion Patterns

**Card Entrance Animation:**
```tsx
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: index * 0.1 }}
>
  <Card>...</Card>
</motion.div>
```

**List Item Animation:**
```tsx
<motion.div
  initial={{ opacity: 0, y: 10 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: index * 0.05 }}
>
  {/* List item */}
</motion.div>
```

**Slide-in Animation:**
```tsx
<motion.div
  initial={{ opacity: 0, x: -20 }}
  animate={{ opacity: 1, x: 0 }}
  transition={{ delay: index * 0.1 }}
>
  {/* Content */}
</motion.div>
```

### 7.2 Hover States

**Standard Hover Classes:**
```tsx
// Cards
className="hover:shadow-lg transition-shadow"

// List items
className="hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"

// Buttons (use shadcn defaults)
// No custom hover needed

// Table rows
className="hover:bg-gray-50 dark:hover:bg-gray-900/50"
```

### 7.3 Loading States

**Standard Loading Pattern:**
```tsx
{isLoading ? (
  <div className="flex items-center justify-center py-8">
    <div className="text-center">
      <Loader2 className="w-8 h-8 animate-spin text-brand-blue mx-auto mb-3" />
      <p className="text-sm text-muted-foreground">Loading...</p>
    </div>
  </div>
) : (
  {/* Content */}
)}
```

## Phase 8: Responsive Design Standards

### 8.1 Breakpoints

**Standard Tailwind Breakpoints:**
- `sm`: 640px
- `md`: 768px
- `lg`: 1024px
- `xl`: 1280px
- `2xl`: 1536px

### 8.2 Grid Patterns

**Stats Cards:**
```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
```

**Two-Column Layout:**
```tsx
<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
  <div className="lg:col-span-2">{/* Main content */}</div>
  <div>{/* Sidebar */}</div>
</div>
```

### 8.3 Tab Navigation Responsive

```tsx
<TabsList className="grid w-full grid-cols-7 lg:w-auto lg:inline-grid">
```

**Behavior:**
- Mobile: Full-width grid, stacked
- Desktop: Inline grid, horizontal tabs

## Phase 9: Badge & Status Standardization

### 9.1 Status Badge Patterns

**Success Badge:**
```tsx
<Badge className="bg-green-100 text-green-700 border-0 text-xs">
  Active
</Badge>
```

**Warning Badge:**
```tsx
<Badge className="bg-yellow-100 text-yellow-700 border-0 text-xs">
  Expiring Soon
</Badge>
```

**Error Badge:**
```tsx
<Badge className="bg-red-100 text-red-700 border-0 text-xs">
  Failed
</Badge>
```

**Info Badge:**
```tsx
<Badge className="bg-blue-100 text-blue-700 border-0 text-xs">
  Pending
</Badge>
```

### 9.2 Badge Sizing

- Default: `text-xs` (12px)
- Outline variant: `variant="outline"`
- Always: `border-0` for filled badges

## Phase 10: Button Standardization

### 10.1 Button Patterns

**Primary CTA:**
```tsx
<Button className="bg-[#FF6B35] hover:bg-[#FF6B35]/90 text-white">
  <Icon className="w-4 h-4 mr-2" />
  Action Text
</Button>
```

**Brand Action:**
```tsx
<Button className="bg-brand-blue hover:bg-brand-blue/90 text-white">
  <Icon className="w-4 h-4 mr-2" />
  Action Text
</Button>
```

**Secondary Action:**
```tsx
<Button variant="outline" className="text-brand-blue border-brand-blue hover:bg-brand-blue/10">
  <Icon className="w-4 h-4 mr-2" />
  Action Text
</Button>
```

**Tertiary Action:**
```tsx
<Button variant="ghost">
  <Icon className="w-4 h-4" />
</Button>
```

### 10.2 Button Icon Sizing

- All button icons: `w-4 h-4`
- Icon-only buttons: No `mr-2` spacing
- Icon + text buttons: `mr-2` after icon

## Implementation Checklist

### Phase 1: Typography
- [ ] Audit all headings for proper semantic HTML
- [ ] Remove unauthorized font size classes
- [ ] Remove unauthorized font weight classes
- [ ] Remove unauthorized line-height classes
- [ ] Test typography hierarchy
- [ ] Verify dark mode text contrast

### Phase 2: Icons
- [ ] Audit ComplianceHealthcarePage icons
- [ ] Audit ComplianceFinancialsPage icons
- [ ] Audit ComplianceWorkforcePage icons
- [ ] Audit shared component icons
- [ ] Standardize icon sizes per context
- [ ] Standardize icon colors per semantic meaning
- [ ] Verify icon backgrounds are consistent

### Phase 3: Spacing
- [ ] Add `space-y-6` to root containers
- [ ] Add `mt-4` to all TabsContent
- [ ] Standardize card padding
- [ ] Standardize grid gaps
- [ ] Standardize vertical spacing hierarchy

### Phase 4: Colors
- [ ] Audit status color usage
- [ ] Audit badge colors
- [ ] Audit icon colors
- [ ] Verify semantic color meanings
- [ ] Test dark mode color contrasts

### Phase 5: Components
- [ ] Standardize stats card pattern
- [ ] Standardize section header pattern
- [ ] Standardize list item pattern
- [ ] Standardize table pattern
- [ ] Standardize hero metric pattern

### Phase 6: Tabs
- [ ] Verify all tabs have `mt-4`
- [ ] Verify all tab icons are `w-4 h-4`
- [ ] Verify tab structure consistency
- [ ] Test responsive tab behavior

### Phase 7: Animations
- [ ] Verify motion animations use standard patterns
- [ ] Verify hover states are consistent
- [ ] Add loading states where missing
- [ ] Test animation performance

### Phase 8: Responsive
- [ ] Test on mobile (320px - 640px)
- [ ] Test on tablet (640px - 1024px)
- [ ] Test on desktop (1024px+)
- [ ] Verify grid responsiveness
- [ ] Verify tab responsiveness

### Phase 9: Badges
- [ ] Standardize success badges
- [ ] Standardize warning badges
- [ ] Standardize error badges
- [ ] Standardize info badges
- [ ] Remove inconsistent badge styles

### Phase 10: Buttons
- [ ] Audit primary CTAs
- [ ] Audit secondary actions
- [ ] Audit tertiary actions
- [ ] Standardize button icon sizes
- [ ] Verify button states (hover, active, disabled)

## Testing Protocol

### Visual Regression Testing

**Test Each Page:**
1. ComplianceHealthcarePage.tsx (7 tabs)
2. ComplianceFinancialsPage.tsx (7 tabs)
3. ComplianceWorkforcePage.tsx (7 tabs)

**For Each Tab:**
- [ ] Typography hierarchy correct
- [ ] Icons properly sized
- [ ] Spacing consistent
- [ ] Colors match standards
- [ ] Animations smooth
- [ ] Hover states work
- [ ] Dark mode works
- [ ] Mobile responsive

### Checklist per Tab

**Dashboard Tab:**
- [ ] Hero metrics consistent (w-5 h-5 icons, p-6 cards)
- [ ] Compliance posture chart styled correctly
- [ ] Critical issues card styled correctly
- [ ] Recent activity styled correctly
- [ ] Action buttons styled correctly

**Evidence Library Tab:**
- [ ] Stats cards consistent (w-8 h-8 icons, p-4 cards)
- [ ] Table styled correctly
- [ ] Filters styled correctly
- [ ] Upload section styled correctly

**AI Validation Tab:**
- [ ] Validation results styled correctly
- [ ] Progress indicators styled correctly
- [ ] Rule cards styled correctly

**Policy Advisor Tab:**
- [ ] Policy cards styled correctly
- [ ] Generation dialog styled correctly
- [ ] Template list styled correctly

**Reports Tab:**
- [ ] Report templates styled correctly
- [ ] Recent reports list styled correctly
- [ ] Email dialog styled correctly

**Module-Specific Tab 1:**
- [ ] Stats cards consistent
- [ ] Table/list styled correctly
- [ ] Actions styled correctly

**Module-Specific Tab 2:**
- [ ] Domain sections styled correctly
- [ ] Progress bars styled correctly
- [ ] Badge colors consistent

## Documentation Deliverables

1. **COMPLIANCE_DESIGN_SYSTEM.md** - Complete design system reference
2. **COMPLIANCE_COMPONENT_LIBRARY.md** - Reusable component patterns
3. **COMPLIANCE_ICON_GUIDE.md** - Icon usage guide with examples
4. **COMPLIANCE_COLOR_PALETTE.md** - Color system with semantic meanings
5. **COMPLIANCE_TESTING_CHECKLIST.md** - QA testing protocol

## Success Criteria

✅ **Visual Consistency:**
- All icons use standardized sizes
- All typography follows globals.css
- All spacing follows standard system
- All colors follow semantic system

✅ **Code Quality:**
- No hardcoded font sizes
- No hardcoded font weights
- Consistent component patterns
- Proper TypeScript types

✅ **User Experience:**
- Smooth animations
- Clear visual hierarchy
- Intuitive interactions
- Professional appearance

✅ **Accessibility:**
- Proper heading structure
- Sufficient color contrast
- Keyboard navigation
- Screen reader support

✅ **Maintainability:**
- Documented patterns
- Reusable components
- Clear naming conventions
- Easy to extend

## Timeline Estimate

- **Phase 1-2** (Typography & Icons): 2-3 hours
- **Phase 3-4** (Spacing & Colors): 1-2 hours
- **Phase 5-6** (Components & Tabs): 2-3 hours
- **Phase 7-8** (Animations & Responsive): 1-2 hours
- **Phase 9-10** (Badges & Buttons): 1-2 hours
- **Testing & Documentation**: 2-3 hours

**Total Estimated Time**: 9-15 hours

## Next Steps

1. Review and approve this plan
2. Begin Phase 1 (Typography Audit)
3. Create component pattern library
4. Implement standardizations systematically
5. Test thoroughly across all pages
6. Document final design system
7. Create visual style guide

## References

- `/COMPLIANCE_ICON_STANDARDIZATION.md` - Icon standards (already created)
- `/COMPLIANCE_STANDARDIZATION_COMPLETE.md` - Current standardization status
- `/styles/globals.css` - Base typography system
- shadcn/ui documentation - Component patterns
- Tailwind CSS documentation - Utility classes
