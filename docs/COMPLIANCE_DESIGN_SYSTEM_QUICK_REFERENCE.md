# Compliance Design System - Quick Reference

## 📐 Icon Sizes

```tsx
// Hero Metrics
<Icon className="w-5 h-5 text-green-600" />
<div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30">

// Tab Icons
<Icon className="w-4 h-4 mr-2" />

// Stats Cards
<Icon className="w-8 h-8 text-blue-600" />

// Section Headers
<Icon className="w-5 h-5 text-green-600" />
<div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30">

// Table Actions
<Icon className="w-4 h-4" />

// Activity Feed
<Icon className="w-4 h-4 text-green-600" />
<div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/30">
```

## 🎨 Semantic Colors

```tsx
// Success/Active
text-green-600 + bg-green-100 dark:bg-green-900/30

// Warning/Expiring
text-yellow-600 + bg-yellow-100 dark:bg-yellow-900/30

// Error/Critical
text-red-600 + bg-red-100 dark:bg-red-900/30

// Info/Neutral
text-blue-600 + bg-blue-100 dark:bg-blue-900/30

// Purple Accent
text-purple-600 + bg-purple-100 dark:bg-purple-900/30

// Cyan Accent
text-cyan-600 + bg-cyan-100 dark:bg-cyan-900/30

// Orange Accent
text-orange-600 + bg-orange-100 dark:bg-orange-900/30
```

## 📏 Spacing

```tsx
// Root Container
<div className="space-y-6">

// Tab Content
<TabsContent value="dashboard" className="mt-4">

// Card Padding
<Card className="p-6">      // Main content
<Card className="p-4">      // Stats cards

// Grid Gaps
className="gap-6"  // Major sections
className="gap-4"  // Stats/cards

// Vertical Spacing
space-y-6  // Major sections
space-y-4  // Related items
space-y-3  // List items
```

## 📝 Typography

```tsx
// Page Title
<h2>{moduleTitle}</h2>

// Section Titles
<h3 className="text-lg">Section Title</h3>

// Subsection Titles
<h4 className="font-medium">Subsection</h4>

// Body Text
<p>Default paragraph</p>

// Labels
<p className="text-sm text-muted-foreground">Label</p>

// Metadata
<p className="text-xs text-muted-foreground">Timestamp</p>

// Hero Metrics (exception)
<p className="text-3xl">87%</p>
```

## 🎯 Component Patterns

### Stats Card
```tsx
<Card className="p-4">
  <div className="flex items-center justify-between">
    <div>
      <p className="text-sm text-muted-foreground">Label</p>
      <p className="text-2xl mt-1">Value</p>
    </div>
    <Icon className="w-8 h-8 text-blue-600" />
  </div>
</Card>
```

### Section Header
```tsx
<div className="p-6 border rounded-lg">
  <div className="flex items-center justify-between mb-4">
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
        <Shield className="w-5 h-5 text-green-600" />
      </div>
      <div>
        <h4 className="font-medium">Title</h4>
        <p className="text-sm text-muted-foreground">Description</p>
      </div>
    </div>
    <Badge className="bg-green-100 text-green-700 border-0">
      Status
    </Badge>
  </div>
  <p className="text-sm text-muted-foreground mb-4">Details</p>
  <Button size="sm" variant="outline">Action</Button>
</div>
```

### Hero Metric
```tsx
<Card className="p-6">
  <div className="flex items-center justify-between mb-3">
    <p className="text-sm text-muted-foreground">Label</p>
    <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
      <Shield className="w-5 h-5 text-green-600" />
    </div>
  </div>
  <div className="flex items-end justify-between">
    <div>
      <p className="text-3xl">87%</p>
      <div className="flex items-center gap-1 mt-1">
        <TrendingUp className="w-4 h-4 text-green-600" />
        <span className="text-xs text-green-600">+2%</span>
      </div>
    </div>
  </div>
</Card>
```

### List Item
```tsx
<div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
  <div className="flex items-center gap-3">
    <div className="w-10 h-10 rounded bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
      <FileText className="w-5 h-5 text-blue-600" />
    </div>
    <div>
      <p className="font-medium">Title</p>
      <p className="text-xs text-muted-foreground">Metadata</p>
    </div>
  </div>
  <Button size="sm" variant="ghost">
    <Download className="w-4 h-4" />
  </Button>
</div>
```

## 🏷️ Badge Patterns

```tsx
// Success
<Badge className="bg-green-100 text-green-700 border-0 text-xs">
  Active
</Badge>

// Warning
<Badge className="bg-yellow-100 text-yellow-700 border-0 text-xs">
  Expiring Soon
</Badge>

// Error
<Badge className="bg-red-100 text-red-700 border-0 text-xs">
  Failed
</Badge>

// Info
<Badge className="bg-blue-100 text-blue-700 border-0 text-xs">
  Pending
</Badge>
```

## 🔘 Button Patterns

```tsx
// Primary CTA
<Button className="bg-[#FF6B35] hover:bg-[#FF6B35]/90 text-white">
  <Icon className="w-4 h-4 mr-2" />
  Action Text
</Button>

// Brand Action
<Button className="bg-brand-blue hover:bg-brand-blue/90 text-white">
  <Icon className="w-4 h-4 mr-2" />
  Action Text
</Button>

// Secondary
<Button variant="outline" className="text-brand-blue border-brand-blue hover:bg-brand-blue/10">
  <Icon className="w-4 h-4 mr-2" />
  Action Text
</Button>

// Tertiary
<Button variant="ghost">
  <Icon className="w-4 h-4" />
</Button>
```

## 🎬 Animations

```tsx
// Card Entrance
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: index * 0.1 }}
>

// List Item
<motion.div
  initial={{ opacity: 0, y: 10 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: index * 0.05 }}
>

// Slide-in
<motion.div
  initial={{ opacity: 0, x: -20 }}
  animate={{ opacity: 1, x: 0 }}
  transition={{ delay: index * 0.1 }}
>
```

## 📱 Responsive Grids

```tsx
// Hero Metrics (4 columns)
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

// Stats Cards (4 columns)
<div className="grid grid-cols-1 md:grid-cols-4 gap-4">

// Two-Column Layout
<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
  <div className="lg:col-span-2">{/* Main */}</div>
  <div>{/* Sidebar */}</div>
</div>

// Tabs (Responsive)
<TabsList className="grid w-full grid-cols-7 lg:w-auto lg:inline-grid">
```

## 📋 Tab Structure

```tsx
<Tabs value={activeTab} onValueChange={setActiveTab}>
  <TabsList className="grid w-full grid-cols-7 lg:w-auto lg:inline-grid">
    <TabsTrigger value="dashboard">
      <Shield className="w-4 h-4 mr-2" />
      Dashboard
    </TabsTrigger>
    {/* ... 6 more tabs */}
  </TabsList>

  <TabsContent value="dashboard" className="mt-4">
    <div className="space-y-6">
      {/* Content */}
    </div>
  </TabsContent>
</Tabs>
```

## 🎨 Hover States

```tsx
// Cards
hover:shadow-lg transition-shadow

// List Items
hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors

// Table Rows
hover:bg-gray-50 dark:hover:bg-gray-900/50
```

## ✅ Do's and Don'ts

### ✅ DO
- Use semantic HTML (h2, h3, h4, p)
- Use `text-sm` for labels only
- Use `text-xs` for metadata only
- Use `font-medium` for subtle emphasis
- Follow icon size standards
- Use semantic colors for status
- Include `mt-4` on all TabsContent
- Use `space-y-6` for page root

### ❌ DON'T
- Don't use `font-bold` or `font-semibold`
- Don't override h1/h2/h3 sizes unnecessarily
- Don't use random icon sizes
- Don't use colors without semantic meaning
- Don't forget dark mode variants
- Don't skip motion animations
- Don't hardcode spacing values

## 🚀 Quick Start Checklist

When creating a new compliance tab:

- [ ] Add `className="mt-4"` to TabsContent
- [ ] Use `space-y-6` for root container
- [ ] Stats cards: `p-4` with `w-8 h-8` icons
- [ ] Section headers: `p-6` with `w-5 h-5` icons in `w-10 h-10` backgrounds
- [ ] All tab icons: `w-4 h-4 mr-2`
- [ ] Use semantic colors for status
- [ ] Add motion animations
- [ ] Test responsive breakpoints
- [ ] Verify dark mode

## 📚 Reference Files

- `/COMPLIANCE_DESIGN_SYSTEM_PLAN.md` - Complete plan
- `/COMPLIANCE_DESIGN_SYSTEM_IMPLEMENTATION.md` - Implementation details
- `/COMPLIANCE_ICON_STANDARDIZATION.md` - Icon guide
- `/COMPLIANCE_TITLE_UPDATE_SUMMARY.md` - Title updates
- `/COMPLIANCE_STANDARDIZATION_COMPLETE.md` - Standardization work

## 🎯 Key Principles

1. **Consistency** - Same patterns everywhere
2. **Semantic** - Colors and sizes have meaning
3. **Responsive** - Works on all devices
4. **Accessible** - Proper HTML and contrast
5. **Maintainable** - Clear patterns and docs
