# Design System Location

## ✅ **COMPLETE!** All Design System components are now integrated into the **UI Component Library** page

### Location:
Navigate to: **`/ui-components`** route

The UI Component Library page (`/components/UIComponentShowcase.tsx`) now includes ALL design system elements in one place:

## What's Included:

### 1. **Page Header Component** (NEW!)
- Full examples with all variants
- Props reference table
- Usage tips

### 2. **Buttons** (Complete Redesign)
- CTA Orange (with restrictions)
- Primary Blue (main action)
- Secondary Teal
- Outline, Ghost, Destructive, Link variants
- All sizes: sm, default, lg, xl
- Icon buttons

### 3. **Badges**
- Status badges (Active, In Progress, Pending, Failed)
- Risk level badges (High, Medium, Low)
- Brand badges with icons
- Outline variants

### 4. **Cards**
- Standard cards (white bg, grey border)
- Cards with icons
- Metric cards

### 5. **Form Inputs**
- Default inputs
- Disabled states
- Input with icons
- Error states
- Textarea
- Select dropdowns

### 6. **Progress Bars**
- All using brand teal
- Multiple completion states

### 7. **Switches & Checkboxes**
- Enabled/disabled states
- Proper labels

### 8. **Icon Buttons**
- All variants
- Icon + text combinations
- Icon backgrounds (circular)

### 9. **State Indicators**
- Success states (green)
- Warning states (yellow)
- Error states (red)
- Info states (blue/teal)

### 10. **Brand Colors**
- Primary colors (Orange, Blue, Teal, Cyan)
- Semantic colors (Success, Warning, Error, Info)
- Color swatches with hex/class codes

### 11. **Typography**
- Default HTML typography
- H1, H2, H3 examples
- Paragraph, small text, muted text
- All using globals.css defaults

### 12. **Focus States**
- Interactive demo
- Teal focus states
- Single border transitions

### 13. **Design Principles**
- Do's and Don'ts
- Design guidelines

## Typography Design System (NEW - Separate File)

I also created `/components/ui/typography.tsx` with **45+ semantic typography constants**:

### Usage:
```tsx
import { Typography } from './ui/typography';

<h1 className={Typography.PageTitle}>Welcome</h1>
<p className={Typography.SectionDescription}>Description text</p>
<span className={Typography.CardTitle}>Card Title</span>
```

### Categories Include:
- Page titles
- Section headers (titles, subtitles, descriptions)
- Card typography (titles, descriptions, labels)
- Headings (H1-H6)
- Body text (5 sizes)
- Labels & inputs
- Tables
- Buttons
- Badges
- Accordions
- Dialogs/modals
- Tooltips/popovers
- Navigation
- Special elements (code, links)
- Pricing displays
- Statistics/metrics
- Lists

## CSS Variables (Enhanced)

All CSS variables are in `/styles/globals.css`:
- Font sizes (8 levels)
- Line heights (5 levels)  
- Font weights (4 levels)
- Letter spacing (3 levels)
- Spacing scale (8 levels)

## How to Use:

1. **View the Component Library**: Navigate to `/ui-components` 
2. **Use Typography Constants**: Import from `/components/ui/typography.tsx`
3. **Reference CSS Variables**: Defined in `/styles/globals.css`
4. **Read the Full Plan**: See `/DESIGN_SYSTEM_AUDIT_AND_PLAN.md`

## Next Steps:

Week 2-10: Migrate pages to use the new typography constants and standardized components according to the implementation roadmap in the audit document.

---

**Everything is now in ONE place: the UI Component Library page at `/ui-components`!** 🎉
