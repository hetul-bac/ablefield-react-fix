# User Management Page Redesign Plan

## Overview
Redesign the User Management page to match the consistent design system used across all other pages in the Ablefield Web Accessibility Checker application.

## Current Issues

### 1. **Layout & Structure**
- ❌ Uses custom background wrapper: `min-h-screen bg-[#F9F9FA] dark:bg-[#171717]`
- ❌ Inconsistent padding/spacing with other pages
- ❌ Statistics cards section is commented out and not implemented
- ❌ Title section layout doesn't match standard pattern

### 2. **Color Tokens**
- ❌ Uses hardcoded colors: `#0F172A`, `#64748B`, `#E2E8F0`
- ❌ Should use brand colors: `brand-blue`, `brand-teal`, `brand-cyan`
- ❌ Dark mode colors don't match: Should use `oklch(0.205_0_0)` and `oklch(0.269_0_0)`

### 3. **Typography**
- ❌ Inconsistent heading sizes (currently using default h1)
- ❌ Should follow the typography pattern from other pages

### 4. **Components Styling**
- ❌ Card borders use `border-[#E2E8F0] dark:border-gray-800`
- ❌ Should use: `border-gray-200 dark:border-[oklch(0.269_0_0)]`
- ❌ Table header background: `bg-[#F1F5F9] dark:bg-gray-800/50`
- ❌ Should match standard table styling

## Design Pattern Analysis

### Standard Pattern (from ReportsPage, DocsPage, ProfileSettings)

#### **Container Structure**
```tsx
<div className="space-y-6">
  {/* Title Section */}
  {/* Stats Section (optional) */}
  {/* Filters/Search Card */}
  {/* Main Content Card */}
</div>
```

#### **Title Section**
```tsx
{/* No wrapper div, just direct content */}
<div className="flex items-center justify-between mb-6">
  <div>
    <h1 className="text-brand-blue dark:text-white mb-2">Page Title</h1>
    <p className="text-gray-600 dark:text-gray-400">Description</p>
  </div>
  <div className="flex gap-3">
    {/* Action buttons */}
  </div>
</div>
```

#### **Card Components**
```tsx
<Card className="p-4 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]">
  {/* Content */}
</Card>
```

#### **Stats Cards Pattern** (from DashboardA/B)
```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
  <Card className="p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]">
    {/* Stat content */}
  </Card>
</div>
```

## Implementation Steps

### **Step 1: Update Page Container**
**Current:**
```tsx
<div className="min-h-screen bg-[#F9F9FA] dark:bg-[#171717] py-8">
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
```

**New:**
```tsx
<div className="space-y-6">
```

**Rationale:** Remove outer background wrapper and let the app-level container handle the background. Use standard `space-y-6` for consistent spacing.

---

### **Step 2: Redesign Title Section**
**Current:**
```tsx
<div className="mb-8">
  <div className="flex items-center justify-between mb-4">
    <div>
      <h1 className="text-[#0F172A] dark:text-white mb-2">User Management</h1>
      <p className="text-[#64748B] dark:text-gray-400">...</p>
    </div>
```

**New:**
```tsx
<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
  <div>
    <h1 className="text-brand-blue dark:text-white mb-2">User Management</h1>
    <p className="text-gray-600 dark:text-gray-400">
      Manage users, roles, and permissions across your organization
    </p>
  </div>
  <div className="flex gap-3">
    {/* Buttons */}
  </div>
</div>
```

**Changes:**
- Use `text-brand-blue` instead of `text-[#0F172A]`
- Use `text-gray-600` instead of `text-[#64748B]`
- Add responsive flex layout with `sm:flex-row`
- Standardize margin bottom to `mb-6`

---

### **Step 3: Add Statistics Cards**
**Implementation:**
```tsx
{/* Statistics Cards */}
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
  {/* Total Users */}
  <Card className="p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
          Total Users
        </p>
        <p className="text-3xl text-brand-blue dark:text-white">
          {stats.total}
        </p>
      </div>
      <div className="p-3 rounded-lg bg-brand-teal/10 dark:bg-brand-teal/20">
        <Users className="h-5 w-5 text-brand-teal" />
      </div>
    </div>
  </Card>

  {/* Active Users */}
  <Card className="p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
          Active Users
        </p>
        <p className="text-3xl text-brand-blue dark:text-white">
          {stats.active}
        </p>
      </div>
      <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900/20">
        <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
      </div>
    </div>
  </Card>

  {/* Inactive Users */}
  <Card className="p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
          Inactive Users
        </p>
        <p className="text-3xl text-brand-blue dark:text-white">
          {stats.inactive}
        </p>
      </div>
      <div className="p-3 rounded-lg bg-gray-100 dark:bg-gray-800">
        <UserX className="h-5 w-5 text-gray-600 dark:text-gray-400" />
      </div>
    </div>
  </Card>

  {/* Admin Users */}
  <Card className="p-6 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
          Admin Users
        </p>
        <p className="text-3xl text-brand-blue dark:text-white">
          {stats.admins}
        </p>
      </div>
      <div className="p-3 rounded-lg bg-purple-100 dark:bg-purple-900/20">
        <Shield className="h-5 w-5 text-purple-600 dark:text-purple-400" />
      </div>
    </div>
  </Card>
</div>
```

**Rationale:** Add visual statistics similar to DashboardB to give users quick insights.

---

### **Step 4: Update Search & Filters Card**
**Current:**
```tsx
<Card className="p-4 border-[#E2E8F0] dark:border-gray-800">
```

**New:**
```tsx
<Card className="p-4 border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]">
```

**Changes:**
- Update border color to `border-gray-200 dark:border-[oklch(0.269_0_0)]`
- Add explicit background: `bg-white dark:bg-[oklch(0.205_0_0)]`

---

### **Step 5: Update Table Card & Styling**
**Current:**
```tsx
<Card className="border-[#E2E8F0] dark:border-gray-800">
  <div className="overflow-x-auto">
    <Table>
      <TableHeader>
        <TableRow className="bg-[#F1F5F9] dark:bg-gray-800/50">
          <TableHead className="text-[#0F172A] dark:text-white">
```

**New:**
```tsx
<Card className="border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)]">
  <div className="overflow-x-auto">
    <Table>
      <TableHeader>
        <TableRow className="border-b border-gray-200 dark:border-[oklch(0.269_0_0)]">
          <TableHead className="text-gray-600 dark:text-gray-400">
```

**Changes:**
- Update card border/background to standard
- Remove background from TableRow header
- Use `text-gray-600 dark:text-gray-400` for headers
- Add border-b to header row

---

### **Step 6: Update Table Cell Colors**
**Current:**
```tsx
<TableCell className="text-[#64748B] dark:text-gray-400">
<div className="text-[#0F172A] dark:text-white">
```

**New:**
```tsx
<TableCell className="text-gray-600 dark:text-gray-400">
<div className="text-brand-blue dark:text-white">
```

**Changes:**
- Replace all `text-[#64748B]` with `text-gray-600`
- Replace all `text-[#0F172A]` with `text-brand-blue`

---

### **Step 7: Update Avatar Colors**
**Current:**
```tsx
<AvatarFallback className="bg-[#0EA5E9] text-white">
```

**New:**
```tsx
<AvatarFallback className="bg-brand-teal text-white">
```

**Rationale:** Use brand color for consistency

---

### **Step 8: Update Action Buttons**
**Current:**
```tsx
<Button className="gap-2 bg-brand-blue hover:bg-brand-blue/90 dark:bg-brand-teal dark:hover:bg-brand-teal/90 text-white">
```

**New:**
```tsx
<Button className="bg-brand-teal hover:bg-brand-teal/90 text-white">
  <UserPlus className="h-4 w-4 mr-2" />
  Add User
</Button>
```

**Changes:**
- Simplify to just use `brand-teal` for primary actions
- Use consistent icon sizing `h-4 w-4`
- Use `mr-2` for icon spacing

---

### **Step 9: Add Import for UserX Icon**
Add to imports section:
```tsx
import { UserX, CheckCircle2, Users } from "lucide-react";
```

---

## Color Token Mapping Reference

### Complete Replacement Map

| Current Token | New Token | Usage |
|--------------|-----------|-------|
| `#0F172A` | `brand-blue` | Primary text, headings |
| `#64748B` | `gray-600` | Secondary text, labels |
| `text-[#64748B] dark:text-gray-400` | `text-gray-600 dark:text-gray-400` | Muted text |
| `#E2E8F0` | `gray-200` | Borders (light mode) |
| `gray-800` | `oklch(0.269_0_0)` | Borders (dark mode) |
| `bg-[#F9F9FA]` | Remove | Background handled by app |
| `bg-[#171717]` | Remove | Dark background handled by app |
| `bg-[#F1F5F9]` | Remove | No background for table headers |
| `#0EA5E9` | `brand-teal` | Avatar, accent colors |

---

## Implementation Checklist

### Phase 1: Structure
- [ ] Remove outer `min-h-screen` wrapper
- [ ] Update container to use `space-y-6`
- [ ] Redesign title section with responsive layout
- [ ] Add statistics cards section

### Phase 2: Colors
- [ ] Replace all `#0F172A` with `brand-blue`
- [ ] Replace all `#64748B` with `gray-600`
- [ ] Replace all `#E2E8F0` with `gray-200`
- [ ] Update dark mode borders to `oklch(0.269_0_0)`
- [ ] Update dark mode backgrounds to `oklch(0.205_0_0)`
- [ ] Update avatar color to `brand-teal`

### Phase 3: Components
- [ ] Update search/filter card styling
- [ ] Update table card styling
- [ ] Remove table header background
- [ ] Update table cell text colors
- [ ] Standardize button styling

### Phase 4: Icons & Spacing
- [ ] Import UserX, CheckCircle2 icons
- [ ] Verify all icon sizes are `h-4 w-4` or `h-5 w-5`
- [ ] Check spacing consistency

### Phase 5: Testing
- [ ] Test light mode
- [ ] Test dark mode
- [ ] Test responsive layouts (mobile, tablet, desktop)
- [ ] Verify consistency with other pages
- [ ] Test all interactive elements

---

## Expected Outcome

### Visual Consistency
✅ Matches ReportsPage, DocsPage, ProfileSettings design pattern
✅ Uses consistent brand colors throughout
✅ Proper dark mode support
✅ Responsive design maintained

### User Experience
✅ Quick stats overview at a glance
✅ Clean, professional appearance
✅ Consistent with other pages in the app
✅ Better visual hierarchy

### Code Quality
✅ Uses design tokens instead of hardcoded colors
✅ Follows established patterns
✅ Maintainable and extensible
✅ Reduced technical debt

---

## Files to Update

1. `/components/UserManagementPage.tsx` - Main implementation

---

## Timeline Estimate

- Structure changes: 15 minutes
- Color token updates: 20 minutes
- Statistics cards: 15 minutes
- Component refinements: 15 minutes
- Testing: 15 minutes

**Total: ~1.5 hours**

---

## Notes

- Keep all existing functionality intact (add, edit, delete users)
- Maintain all existing state management
- Keep all dialog/modal components unchanged
- Only update visual styling and layout
- Ensure backward compatibility with existing user data

---

## Success Criteria

1. ✅ Page matches design system of other pages
2. ✅ All color tokens use brand colors
3. ✅ Statistics cards provide quick insights
4. ✅ Dark mode works perfectly
5. ✅ Responsive on all screen sizes
6. ✅ All functionality still works
7. ✅ No console errors
8. ✅ Passes visual QA against other pages
