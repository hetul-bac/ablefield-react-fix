# 📋 MANUAL CHECK PAGE - WIDTH CONSISTENCY FIX PLAN

## 🎯 Goal
Make all tab content widths align perfectly with PageHeader container (as shown by red vertical lines in wireframe).

---

## 📊 Current Structure Analysis

### **ManualCheckPage.tsx (Lines 195-219):**
```tsx
<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
  <TabsContent value="form" className="mt-0">
    <ManualCheckFormTab />          // Has "w-full" wrapper
  </TabsContent>
  
  <TabsContent value="records" className="mt-0">
    <SavedRecordsTab />             // Has "space-y-8" wrapper
  </TabsContent>
  
  <TabsContent value="jaws" className="mt-0">
    <JawsImportTab />               // Has "space-y-6" wrapper
  </TabsContent>
</div>
```

### **PageHeader.tsx (Line 34):**
```tsx
<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
  {/* Header content */}
</div>
```

---

## ❌ PROBLEM IDENTIFIED

**ALL tabs are wrapped in ONE shared container**, which should work BUT:
- Each tab component has its own wrapper div
- These wrappers don't add any constraints BUT they exist
- The spacing from PageHeader is controlled by `mb-4` (16px)

**The structure is CORRECT for width alignment!** ✅

BUT the issue is likely:
1. **Spacing inconsistency** - PageHeader has `mb-4` which might be too small
2. **Visual perception** - Need to verify actual width alignment

---

## ✅ SOLUTION

### **Option 1: Increase Header Bottom Margin**
Change PageHeader `mb-4` → `mb-6` (24px) for better visual separation

### **Option 2: Verify Width Alignment**
The width SHOULD already be correct since:
- PageHeader container: `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`
- Tab content container: `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`

Both use **identical** max-width and padding!

---

## 🔍 VERIFICATION NEEDED

Before making changes, please confirm:
1. **Which tabs** are showing incorrect width? (Form / Records / JAWS?)
2. **Is content too narrow or too wide?**
3. **Does it align with the header or not?**

The current structure SHOULD work correctly. The issue might be:
- Browser rendering
- Content inside tab components that's breaking out
- Visual spacing making it LOOK misaligned when it's actually correct

---

## 📝 RECOMMENDED FIX

**If spacing is the issue:**
```tsx
// In PageHeader.tsx line 29:
className={cn(
  "w-full bg-background mb-6",  // Change mb-4 to mb-6
  bordered && "border-b",
  className
)}
```

**The width should already be perfect!** ✅
