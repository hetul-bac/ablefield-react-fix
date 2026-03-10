# PageHeader Component - Implementation Guide

## Overview

The `PageHeader` component is a reusable, responsive page title section that follows shadcn/ui design patterns. It provides a consistent header layout across all pages in the application.

## Features

✅ **Responsive Design** - Mobile-first with breakpoint optimizations  
✅ **Flexible Actions** - Support for multiple action buttons  
✅ **Variants** - Default (with background) and transparent  
✅ **Bordered Option** - Toggle bottom border  
✅ **Typography** - Consistent heading and description styles  
✅ **Accessibility** - Semantic HTML with proper heading hierarchy  

## Installation

The component is already created at `/components/PageHeader.tsx` and ready to use.

## Basic Usage

```tsx
import { PageHeader } from "./components/PageHeader";

export function MyPage() {
  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Monitor your compliance and accessibility metrics"
      />
      
      {/* Page content */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Your content here */}
      </div>
    </>
  );
}
```

## Props Reference

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `title` | `string` | ✅ Yes | - | Main page heading |
| `description` | `string` | ❌ No | - | Supporting text below title |
| `actions` | `ReactNode` | ❌ No | - | Action buttons (right-aligned) |
| `bordered` | `boolean` | ❌ No | `true` | Show bottom border |
| `variant` | `"default" \| "transparent"` | ❌ No | `"default"` | Background style |
| `className` | `string` | ❌ No | - | Additional CSS classes |

## Examples

### 1. Simple Title Only

```tsx
<PageHeader title="Reports" />
```

### 2. Title + Description

```tsx
<PageHeader
  title="Compliance Healthcare"
  description="Monitor HIPAA compliance controls and security safeguards"
/>
```

### 3. With Single Action

```tsx
<PageHeader
  title="User Management"
  description="Manage team members and permissions"
  actions={
    <Button className="bg-brand-blue hover:bg-brand-blue/90 text-white">
      <Plus className="h-4 w-4" />
      Add User
    </Button>
  }
/>
```

### 4. With Multiple Actions

```tsx
<PageHeader
  title="Dashboard"
  description="AI for Adaptive Assurance: Empowering organizations to achieve accessibility and compliance"
  actions={
    <>
      <Button variant="outline" size="default">
        <FileDown className="h-4 w-4" />
        Export
      </Button>
      <Button size="default" className="bg-brand-blue hover:bg-brand-blue/90 text-white">
        <Plus className="h-4 w-4" />
        New Project
      </Button>
    </>
  }
/>
```

### 5. Transparent Variant

```tsx
<PageHeader
  title="Settings"
  description="Configure workspace preferences"
  variant="transparent"
/>
```

### 6. No Border

```tsx
<PageHeader
  title="Billing"
  description="Manage subscription and payment methods"
  bordered={false}
/>
```

## Page Layout Pattern

### Recommended Structure

```tsx
export function MyPage() {
  return (
    <>
      {/* Page Header - Full width, no wrapper */}
      <PageHeader
        title="Page Title"
        description="Page description"
        actions={<Button>Action</Button>}
      />

      {/* Main Content - Wrapped in container */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Your page content */}
        </div>
      </div>
    </>
  );
}
```

### Why This Structure?

1. **PageHeader** is full-width with internal container for consistent edge-to-edge appearance
2. **Main content** uses matching container for alignment
3. **Vertical spacing** (`py-8`) separates header from content
4. **Space-y-8** provides consistent vertical rhythm for content sections

## Styling Customization

### Custom Background Color

```tsx
<PageHeader
  title="Custom Page"
  className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20"
/>
```

### Custom Border

```tsx
<PageHeader
  title="Custom Border"
  className="border-b-2 border-brand-blue"
/>
```

## Button Sizing Guidelines

For action buttons in the PageHeader:

- **Primary Actions**: Use `size="default"` (h-10 / 40px)
- **Secondary Actions**: Use `size="default"` with `variant="outline"`
- **Icon + Text**: Always include icons for better UX

```tsx
// ✅ Recommended
<Button size="default" className="bg-brand-blue hover:bg-brand-blue/90 text-white">
  <Plus className="h-4 w-4" />
  Create
</Button>

// ❌ Avoid
<Button size="sm">Create</Button> // Too small for header actions
```

## Responsive Behavior

### Mobile (< 640px)
- Stack vertically: Title/description on top, actions below
- Actions wrap if multiple buttons
- Full width buttons can be achieved with `className="w-full sm:w-auto"` on Button

### Tablet (640px - 1024px)
- Side-by-side layout
- Actions remain right-aligned
- Flexible spacing

### Desktop (> 1024px)
- Optimal layout with generous spacing
- Actions never wrap

## Migration Guide

### Before (Old Pattern)

```tsx
<div className="space-y-8">
  <div>
    <h1 className="text-3xl text-brand-blue dark:text-white">
      Dashboard
    </h1>
    <p className="text-muted-foreground mt-2">
      Monitor compliance controls
    </p>
  </div>
  {/* content */}
</div>
```

### After (New Pattern)

```tsx
<>
  <PageHeader
    title="Dashboard"
    description="Monitor compliance controls"
  />
  <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
    {/* content */}
  </div>
</>
```

## Implementation Checklist

When implementing PageHeader on a new page:

- [ ] Import `PageHeader` component
- [ ] Remove old title/heading markup
- [ ] Add `PageHeader` before main content
- [ ] Wrap main content in container with padding
- [ ] Add appropriate action buttons (if needed)
- [ ] Test responsive behavior (mobile, tablet, desktop)
- [ ] Verify dark mode appearance
- [ ] Check accessibility (heading hierarchy)

## Button Color Guidelines

Following the UI Improvement Plan:

### ✅ Use Primary Blue for Internal Actions

```tsx
<Button className="bg-brand-blue hover:bg-brand-blue/90 text-white">
  Internal Action
</Button>
```

### ⚠️ Orange Only for Conversion CTAs

Orange buttons (`variant="action"`) should **only** be used on:
- Landing pages
- Conversion modals
- Payment/checkout flows

**DO NOT** use orange in PageHeader actions for internal pages.

## Dark Mode Support

The component automatically supports dark mode through:
- `text-foreground` for title
- `text-muted-foreground` for description
- `bg-muted/40` for default background
- `border-b` adapts to theme

No additional dark mode configuration needed!

## Accessibility

The component follows accessibility best practices:

- Uses semantic `<h1>` for page title
- Proper heading hierarchy (h1 → h2 → h3)
- Sufficient color contrast
- Focus states on action buttons
- Screen reader friendly text

## Common Patterns by Page Type

### Dashboard Pages
```tsx
<PageHeader
  title="Dashboard Name"
  description="AI-powered monitoring and analytics"
  actions={
    <>
      <Button variant="outline"><FileDown />Export</Button>
      <Button className="bg-brand-blue"><Plus />New Project</Button>
    </>
  }
/>
```

### List/Table Pages
```tsx
<PageHeader
  title="Items List"
  description="View and manage all items"
  actions={
    <>
      <Button variant="outline"><Filter />Filter</Button>
      <Button className="bg-brand-blue"><Plus />Add Item</Button>
    </>
  }
/>
```

### Settings Pages
```tsx
<PageHeader
  title="Settings"
  description="Configure your preferences"
  variant="transparent"
  bordered={false}
/>
```

### Detail Pages
```tsx
<PageHeader
  title="Item Details"
  description="View and edit item information"
  actions={
    <Button variant="outline"><Settings />Configure</Button>
  }
/>
```

## FAQ

**Q: Should I use PageHeader on every page?**  
A: Yes, for consistency. Even modal pages can benefit from the structured layout.

**Q: Can I have more than 3 action buttons?**  
A: Technically yes, but limit to 2-3 for better UX. Consider using a dropdown menu for additional actions.

**Q: How do I align actions to the left?**  
A: Wrap the entire header in a custom layout, but this breaks the design system pattern.

**Q: Can I use custom typography?**  
A: The component uses semantic sizing. For special cases, pass `className` but maintain accessibility.

**Q: What if my description is very long?**  
A: The component limits width to `max-w-3xl` for readability. Consider shortening to 1-2 sentences.

## Live Examples

View all examples at `/button` route (UI Components page) or check `/components/PageHeaderExamples.tsx`.

---

**Last Updated**: November 2024  
**Component Version**: 1.0  
**Maintainer**: Design System Team
