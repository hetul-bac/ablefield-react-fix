# Font Hierarchy System - Ablefield Web Accessibility Checker

## Overview
This document defines the standardized font hierarchy across the entire application. All pages should follow these guidelines for consistent typography.

## Font Size Variables (defined in `styles/globals.css`)

```css
--text-xs: 0.75rem;    /* 12px */
--text-sm: 0.875rem;   /* 14px */
--text-base: 1rem;     /* 16px */
--text-lg: 1.125rem;   /* 18px */
--text-xl: 1.25rem;    /* 20px */
--text-2xl: 1.5rem;    /* 24px */
--text-3xl: 1.875rem;  /* 30px */
--text-4xl: 2.25rem;   /* 36px */
```

## Typography Hierarchy

### Page-Level Headers

#### 1. Page Title (H1)
- **Size:** `text-3xl` (30px)
- **Usage:** Main page titles in PageHeader component
- **Example:** "Reports", "Manual Check", "Projects", "Dashboard"
- **Classes:** `text-3xl text-brand-blue dark:text-white`

```tsx
<h1 className="text-3xl text-brand-blue dark:text-white">
  Ablefield Academy
</h1>
```

#### 2. Tab Content Section Titles (H3)
- **Size:** `text-2xl` (24px) - **THIS IS THE STANDARD**
- **Usage:** Main section titles within tab content
- **Example:** 
  - "Select WCAG Criteria to Test"
  - "Saved Manual Test Records (5)"
  - "JAWS Inspect Reports"
  - "Upload PDF Document"
  - "How We Evaluate Your PDF"
  - "Scan History"
  - "Accessibility Analytics"
- **Classes:** `text-2xl text-brand-blue dark:text-white`

```tsx
<h3 className="text-2xl text-brand-blue dark:text-white mb-3">
  Select WCAG Criteria to Test
</h3>
```

### Content Headers

#### 3. Subsection Headers (H3/H4)
- **Size:** `text-xl` (20px)
- **Usage:** Subsection titles within content areas
- **Example:** "Feature Comparison", "In-App Guidance System"
- **Classes:** `text-xl text-brand-blue dark:text-white`

```tsx
<h3 className="text-xl text-brand-blue dark:text-white mb-4">
  Feature Comparison
</h3>
```

#### 4. Card/Component Titles (H4)
- **Size:** `text-lg` (18px)
- **Usage:** Card titles, component headers
- **Example:** Module titles, feature cards
- **Classes:** `text-lg text-brand-blue dark:text-white`

```tsx
<h4 className="text-lg text-brand-blue dark:text-white mb-2">
  WCAG 2.1 Fundamentals
</h4>
```

### Body Text

#### 5. Base Text (P, Labels, Inputs)
- **Size:** `text-base` (16px) - default
- **Usage:** Body paragraphs, form labels, input fields
- **Note:** NO EXPLICIT CLASS NEEDED - this is the default
- **Classes:** None (or `text-base` if explicitly needed)

```tsx
<p className="text-muted-foreground">
  This is body text at the default 16px size
</p>
```

#### 6. Small Text
- **Size:** `text-sm` (14px)
- **Usage:** Descriptions, helper text, secondary information
- **Classes:** `text-sm text-muted-foreground`

```tsx
<p className="text-sm text-muted-foreground">
  Track your PDF accessibility improvements over time
</p>
```

#### 7. Extra Small Text
- **Size:** `text-xs` (12px)
- **Usage:** Badges, tags, timestamps, fine print
- **Classes:** `text-xs text-muted-foreground`

```tsx
<span className="text-xs text-muted-foreground">
  Last updated 2 days ago
</span>
```

### Special Elements

#### 8. Stat/Metric Numbers
- **Size:** `text-2xl` or `text-3xl`
- **Usage:** Dashboard statistics, key metrics
- **Classes:** `text-2xl text-brand-blue dark:text-white` or `text-3xl`

```tsx
<span className="text-3xl">88%</span>
<span className="text-2xl text-brand-blue">{stats.total}</span>
```

## Implementation Rules

### ✅ DO:
- Use `text-2xl` for all tab content section titles
- Keep page titles at `text-3xl`
- Use `text-brand-blue dark:text-white` for all headings
- Use `text-muted-foreground` for secondary text
- Rely on default `text-base` (16px) for body text
- Use Tailwind classes (`text-2xl`, `text-xl`, etc.) instead of custom font-size

### ❌ DON'T:
- Don't add custom font-size classes unless absolutely necessary
- Don't use text-lg or text-xl for main section titles (use text-2xl)
- Don't override font-weight unless required (default is medium for headings)
- Don't use explicit text-base class unless needed for override

## Pages Updated with text-2xl Standard

### Manual Check Page
1. ✅ `Select WCAG Criteria to Test` - ManualCheckFormTab.tsx
2. ✅ `Saved Manual Test Records (5)` - SavedRecordsTable.tsx
3. ✅ `JAWS Inspect Reports` - JawsImportTab.tsx

### PDF Check Page
1. ✅ `Upload PDF Document` - PDFScanTab.tsx
2. ✅ `How We Evaluate Your PDF` - PDFScanTab.tsx
3. ✅ `Scan History` - PDFScanResultsList.tsx
4. ✅ `Accessibility Analytics` - PDFAnalyticsTab.tsx

### Other Major Pages
- Dashboard
- Projects
- Reports (4 tabs)
- Compliance Modules (HIPAA, SOX, DCAA)
- Academy
- Connectors
- Settings

## Font Weight System

```css
--font-weight-medium: 500;  /* Headings, labels, buttons */
--font-weight-normal: 400;  /* Body text, inputs */
```

## Line Height

All elements use `line-height: 1.5` for accessibility and readability.

## Color System for Typography

### Light Mode:
- Headings: `#1e3a8a` (brand-blue)
- Body: `oklch(0.145 0 0)` (foreground)
- Muted: `#717182` (muted-foreground)

### Dark Mode:
- Headings: `#3b82f6` (brand-blue) or `white`
- Body: `oklch(0.985 0 0)` (foreground)
- Muted: `oklch(0.708 0 0)` (muted-foreground)

## Accessibility Notes

- Minimum font size: 12px (text-xs) for labels/badges
- Default body text: 16px for optimal readability
- Line height of 1.5 ensures proper spacing for screen readers
- Color contrast ratios meet WCAG AA standards
- Font weights use CSS variables for consistency

## Migration Checklist

When updating a page to match this hierarchy:

1. [ ] Check all H3 section titles → should be `text-2xl`
2. [ ] Verify page titles (H1) → should be `text-3xl`
3. [ ] Remove unnecessary font-size classes on body text
4. [ ] Ensure all headings use `text-brand-blue dark:text-white`
5. [ ] Verify badge and label text uses `text-xs`
6. [ ] Check descriptions use `text-sm`
7. [ ] Test in both light and dark modes

---

**Last Updated:** November 13, 2025
**Version:** 1.0
**Status:** ✅ Implemented and Active
