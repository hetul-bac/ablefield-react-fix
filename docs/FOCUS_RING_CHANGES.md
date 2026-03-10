# Focus Ring Changes - Master Component List

## Issue
Input fields and interactive components have thick blue focus rings (3px) that are too prominent. Need to:
1. Reduce focus ring width from **3px to 1.5px**
2. Change focus color to use **teal (brand-teal)** instead of default ring color
3. Apply consistently across all form components

## Master Components to Update

### 1. **Global CSS** (`/styles/globals.css`)
**Lines to modify:**
- Line 293-297: `:focus-visible` global styles
- Line 378-382: `[data-slot="checkbox"]:focus-visible`
- Line 425-428: `[data-slot="switch"]:focus-visible`
- Lines 477-487: Input field focus styles
- Lines 524-533: Dark mode input focus styles

**Changes:**
- Reduce `box-shadow: 0 0 0 3px` to `0 0 0 1.5px`
- Change color from blue to teal

### 2. **Input Component** (`/components/ui/input.tsx`)
**Line 13:** `focus-visible:ring-[3px]`
**Change to:** `focus-visible:ring-[1.5px]` and add `focus-visible:ring-brand-teal/50`

### 3. **Textarea Component** (`/components/ui/textarea.tsx`)
**Missing focus styles - needs to add:**
`focus-visible:border-brand-teal focus-visible:ring-brand-teal/50 focus-visible:ring-[1.5px]`

### 4. **Button Component** (`/components/ui/button.tsx`)
**Line 8:** `focus-visible:ring-[3px]`
**Change to:** `focus-visible:ring-[1.5px]` and `focus-visible:ring-brand-teal/50`

### 5. **Checkbox Component** (`/components/ui/checkbox.tsx`)
**Line 17:** `focus-visible:ring-[3px]`
**Change to:** `focus-visible:ring-[1.5px]` and `focus-visible:ring-brand-teal/50`

### 6. **Switch Component** (`/components/ui/switch.tsx`)
**Line 16:** `focus-visible:ring-[3px]`
**Change to:** `focus-visible:ring-[1.5px]` and `focus-visible:ring-brand-teal/50`

### 7. **Select Component** (`/components/ui/select.tsx`)
**Line 44:** `focus-visible:ring-[3px]`
**Change to:** `focus-visible:ring-[1.5px]` and `focus-visible:ring-brand-teal/50`

### 8. **Tabs Component** (`/components/ui/tabs.tsx`)
**Line 45:** `focus-visible:ring-[3px]`
**Change to:** `focus-visible:ring-[1.5px]` and `focus-visible:ring-brand-teal/50`

### 9. **Accordion Component** (`/components/ui/accordion.tsx`)
**Line 38:** `focus-visible:ring-[3px]`
**Change to:** `focus-visible:ring-[1.5px]` and `focus-visible:ring-brand-teal/50`

### 10. **Badge Component** (`/components/ui/badge.tsx`)
**Line 8:** `focus-visible:ring-[3px]`
**Change to:** `focus-visible:ring-[1.5px]` and `focus-visible:ring-brand-teal/50`

### 11. **Navigation Menu Component** (`/components/ui/navigation-menu.tsx`)
**Lines 62, 132:** `focus-visible:ring-[3px]`
**Change to:** `focus-visible:ring-[1.5px]` and `focus-visible:ring-brand-teal/50`

### 12. **Scroll Area Component** (`/components/ui/scroll-area.tsx`)
**Line 21:** `focus-visible:ring-[3px]`
**Change to:** `focus-visible:ring-[1.5px]` and `focus-visible:ring-brand-teal/50`

### 13. **Slider Component** (`/components/ui/slider.tsx`)
**Line 56:** Uses `ring-4` for hover/focus
**Change to:** `ring-2` and add `focus-visible:ring-brand-teal/50`

### 14. **Sidebar Components** (`/components/ui/sidebar.tsx`)
**Lines 408, 429, 477, 564, 689:** Uses `focus-visible:ring-2`
**Change to:** Add `focus-visible:ring-brand-teal/50` (keep ring-2 as it's already subtle)

### 15. **Custom Components with Manual Focus Styles**
- `/components/ConnectorConfigurationDialog.tsx` (Line 762)
- `/components/ConnectorsPageEnhanced.tsx` (Multiple lines: 2136, 2151, 2167, 2177, 2324, 2339, 2355, 2365)
- `/components/PolicyAdvisor.tsx` (Line 505)

**Change:** `focus-visible:ring-2 focus-visible:ring-brand-teal` to `focus-visible:ring-[1.5px] focus-visible:ring-brand-teal/50`

## Summary of Changes

### Find & Replace Patterns:
1. `focus-visible:ring-[3px]` → `focus-visible:ring-[1.5px]`
2. `focus-visible:ring-ring/50` → `focus-visible:ring-brand-teal/50`
3. `box-shadow: 0 0 0 3px` → `box-shadow: 0 0 0 1.5px`
4. Ring colors: Change from blue/ring to teal (`rgba(8, 145, 178, X)` or `rgba(6, 182, 212, X)` for dark mode)

### CSS Variables to Update in globals.css:
- `--ring` color: Consider updating to teal instead of neutral gray
- Dark mode `--ring` should use teal variation
