# Compliance Pages Icon Standardization Guide

## Overview
This document defines the standard icon sizes, colors, and styles across all compliance module pages (Healthcare, Financial, Workforce).

## Icon Size Standards

### 1. Hero Metric Icons
- **Size**: `w-5 h-5`
- **Background**: `w-10 h-10 rounded-full` with color-specific backgrounds
- **Usage**: Top-level KPI cards in dashboard view
- **Example**: Overall Compliance Score, Controls Validated, Evidence Items

```tsx
<div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
  <Shield className="w-5 h-5 text-green-600" />
</div>
```

### 2. Tab Navigation Icons
- **Size**: `w-4 h-4`
- **Color**: Inherits from TabsTrigger (no explicit color needed)
- **Usage**: All tab navigation items
- **Example**: Dashboard, Evidence Library, AI Validation tabs

```tsx
<TabsTrigger value="dashboard">
  <Shield className="w-4 h-4 mr-2" />
  Dashboard
</TabsTrigger>
```

### 3. Stats Card Icons
- **Size**: `w-8 h-8`
- **Color**: Semantic colors based on status (green-600, yellow-600, red-600, blue-600)
- **Usage**: Standalone metric cards in special tabs (BAA, SOC Reports, Integrations)
- **Example**: Total Vendors, Active BAAs, Expiring Soon

```tsx
<Card className="p-4">
  <div className="flex items-center justify-between">
    <div>
      <p className="text-sm text-muted-foreground">Total Vendors</p>
      <p className="text-2xl mt-1">12</p>
    </div>
    <Users className="w-8 h-8 text-blue-600" />
  </div>
</Card>
```

### 4. Domain/Section Header Icons
- **Size**: `w-5 h-5`
- **Background**: `w-10 h-10 rounded-full` with semantic color backgrounds
- **Usage**: Section headers in Safeguards, Domains tabs
- **Example**: Administrative Safeguards, Access to Programs & Data

```tsx
<div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
  <Shield className="w-5 h-5 text-green-600" />
</div>
```

### 5. Table Action Icons
- **Size**: `w-4 h-4`
- **Color**: Inherits from Button variant
- **Usage**: Download, View, Edit, Delete actions in tables

```tsx
<Button size="sm" variant="ghost">
  <Download className="w-4 h-4" />
</Button>
```

### 6. Activity Feed Icons
- **Size**: `w-4 h-4`
- **Background**: `w-8 h-8 rounded-full` with semantic color backgrounds
- **Color**: Semantic colors (green-600, yellow-600, blue-600)
- **Usage**: Recent activity timeline items

```tsx
<div className="w-8 h-8 rounded-full flex items-center justify-center bg-green-100 dark:bg-green-900/30">
  <CheckCircle2 className="w-4 h-4 text-green-600" />
</div>
```

## Color Standards

### Semantic Colors (Status/Informational)
Use these colors for status indicators and informational icons:

- **Success/Active**: `text-green-600` with `bg-green-100 dark:bg-green-900/30`
- **Warning/Expiring**: `text-yellow-600` with `bg-yellow-100 dark:bg-yellow-900/30`
- **Error/Critical**: `text-red-600` with `bg-red-100 dark:bg-red-900/30`
- **Info/Neutral**: `text-blue-600` with `bg-blue-100 dark:bg-blue-900/30`
- **Purple accent**: `text-purple-600` with `bg-purple-100 dark:bg-purple-900/30`
- **Cyan accent**: `text-cyan-600` with `bg-cyan-100 dark:bg-cyan-900/30`
- **Orange accent**: `text-orange-600` with `bg-orange-100 dark:bg-orange-900/30`

### Neutral Icons
For non-informational icons, use:
- `text-muted-foreground` for subtle icons
- `text-brand-blue` for brand-related actions
- Inherit from parent component (buttons, tabs)

## Implementation Checklist

### Healthcare Page
- [x] Hero metrics: w-5 h-5
- [x] Tab icons: w-4 h-4
- [x] BAA stats cards: w-8 h-8
- [x] Safeguards section icons: w-5 h-5
- [x] Activity feed icons: w-4 h-4
- [x] Table action icons: w-4 h-4

### Financial Page
- [x] Hero metrics: w-5 h-5
- [x] Tab icons: w-4 h-4
- [x] SOC Reports stats cards: w-8 h-8
- [x] ITGC Domains section icons: w-5 h-5
- [x] Activity feed icons: w-4 h-4
- [x] Table action icons: w-4 h-4

### Workforce Page
- [x] Hero metrics: w-5 h-5
- [x] Tab icons: w-4 h-4
- [x] Integrations stats cards: w-8 h-8
- [x] Cost systems section icons: w-5 h-5
- [x] Activity feed icons: w-4 h-4
- [x] Table action icons: w-4 h-4

## Notes

- All icons use Lucide React library with default stroke-width of 2
- Icon colors should only be used for semantic/informational purposes
- Maintain consistency across all three compliance modules
- Background circles maintain consistent sizing relative to icon size
- Dark mode variations use opacity variants (e.g., `/30`) for backgrounds
