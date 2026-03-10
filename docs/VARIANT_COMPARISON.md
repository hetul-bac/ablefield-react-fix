# 🎨 Design Variant Comparison

This document explains the two UX variants available for the Ablefield Web Accessibility Checker and how to switch between them or remove one completely.

---

## 📊 **Variant Overview**

### **Variant A - Horizontal Navigation (Original)**
**Design Philosophy:** Traditional web app with top navigation, immediate access to all tools

**Key Features:**
- ✅ Horizontal top navigation bar
- ✅ Two-column layout (form left, preview panel right)
- ✅ Tab-based organization for different check types
- ✅ Immediate form presentation - all controls visible at once
- ✅ Quick access to all tools via header menu

**Best For:**
- Users who prefer traditional web app layouts
- Power users who want immediate access to all features
- Desktop-first experiences
- Users familiar with form-heavy interfaces

**Files:**
- `/App.tsx` (lines 220-397)
- `/components/Header.tsx`
- `/components/ScannerForm.tsx`
- `/components/ScannerFormV2.tsx`
- All other existing components

---

### **Variant B - Sidebar Navigation (New)**
**Design Philosophy:** Dashboard-first approach with guided workflows and progressive disclosure

**Key Features:**
- ✅ Persistent left sidebar navigation (collapsible)
- ✅ Dashboard homepage with quick action cards
- ✅ 3-step wizard for website scanning (Configure → Preview → Scan)
- ✅ Single-column focused layout
- ✅ Stats widgets and recent activity on dashboard
- ✅ Minimal top header with search and utilities

**Best For:**
- Users who prefer guided workflows
- First-time users who might be overwhelmed by options
- Dashboard-centric applications
- Users who want to see overview before diving into tools

**Files:**
- `/AppVariantB.tsx` (main entry point)
- `/components/variantB/SidebarNav.tsx`
- `/components/variantB/HeaderMinimal.tsx`
- `/components/variantB/DashboardHome.tsx`
- `/components/variantB/WizardScanFlow.tsx`
- `/components/variantB/QuickStatsCards.tsx`
- `/components/variantB/RecentScansWidget.tsx`

---

## 🔄 **How to Switch Between Variants**

### **In App.tsx (Lines 1-19):**

```typescript
// 🎨 VARIANT TOGGLE: Change this to switch between design variants
// "A" = Top navigation with horizontal layout (current/original)
// "B" = Sidebar navigation with dashboard-first approach (new variant)
const ACTIVE_VARIANT: "A" | "B" = "A";  // ← Change this line
```

**To use Variant A:** Set `const ACTIVE_VARIANT: "A" | "B" = "A";`  
**To use Variant B:** Set `const ACTIVE_VARIANT: "A" | "B" = "B";`

That's it! The entire UI will switch between variants.

---

## 🗑️ **How to Remove a Variant (Clean Removal)**

### **Option 1: Remove Variant B (Keep Original)**

1. **Delete Variant B files:**
   ```
   DELETE /AppVariantB.tsx
   DELETE /components/variantB/ (entire folder)
   ```

2. **Clean up App.tsx:**
   - Remove line 15: `import { AppVariantB } from "./AppVariantB";`
   - Remove lines 16-19: The `ACTIVE_VARIANT` constant
   - Remove lines 217-223: The variant B rendering logic

3. **Done!** Variant A remains fully functional.

---

### **Option 2: Remove Variant A (Keep Sidebar Version)**

1. **Update App.tsx:**
   Replace the entire authenticated section (lines 216-397) with:
   ```typescript
   // Authenticated - show main application
   return (
     <AppVariantB
       userName={username}
       userEmail={userData.email}
       onLogout={handleLogout}
       onUpdateProfile={handleUpdateProfile}
     />
   );
   ```

2. **Optional cleanup (delete unused files):**
   ```
   DELETE /components/Header.tsx
   DELETE /components/ScannerForm.tsx
   DELETE /components/ScannerFormV2.tsx
   DELETE /components/ScanPreviewPanel.tsx
   DELETE /components/ScanPreviewPanelV2.tsx
   DELETE /components/HeroSection.tsx
   ```
   ⚠️ **Note:** Only delete these if they're not used elsewhere!

3. **Done!** Variant B becomes the only version.

---

## 🔍 **Key UX Differences**

| Feature | Variant A | Variant B |
|---------|-----------|-----------|
| **Navigation** | Top horizontal bar | Left sidebar (collapsible) |
| **Homepage** | Direct to scan form | Dashboard with quick actions |
| **Scan Flow** | Single form (all-at-once) | 3-step wizard (progressive) |
| **Layout** | Two columns (form + preview) | Single column (focused) |
| **Mental Model** | Tool-first | Dashboard-first |
| **Visual Hierarchy** | Tabs + panels | Cards + wizard steps |
| **Space Usage** | Preview panel always visible | Full-width content area |
| **Onboarding** | Dive directly into scanning | See overview first, then choose tool |

---

## 📝 **Designer Notes**

### **Variant A (Original):**
*"Optimized for conversion with immediate CTA visibility. The two-column layout with preview panel provides instant feedback and reduces cognitive load by showing what will be scanned. Best for users who know what they want to do."*

### **Variant B (New):**
*"Dashboard-first approach reduces decision paralysis by presenting options as clear action cards. The wizard flow breaks complex scanning into digestible steps, making it more approachable for first-time users. The sidebar provides persistent navigation context while maximizing content area for focused work."*

---

## ✅ **Testing Checklist**

When switching variants or before removal, test:

- [ ] Login flow works with both variants
- [ ] Dark mode toggle works correctly
- [ ] Accessibility settings are accessible
- [ ] All navigation links work
- [ ] Profile settings page loads
- [ ] Manual check page loads
- [ ] PDF check page loads
- [ ] Connectors page loads
- [ ] Keyboard shortcuts work (Alt+A, Alt+D, Alt+Plus, Alt+Minus)
- [ ] Logout functionality works
- [ ] User session persists across page refreshes

---

## 🎯 **Recommendation for A/B Testing**

To run a proper A/B test:

1. Deploy both variants to production
2. Use a feature flag or URL parameter to switch variants
3. Track these metrics:
   - **Conversion Rate:** % of users who complete a scan
   - **Time to First Scan:** How quickly users start scanning
   - **Bounce Rate:** % of users who leave without action
   - **Feature Discovery:** Which tools get used
   - **Session Duration:** How long users engage
   - **Return Rate:** Do users come back?

4. Run test for at least 2 weeks with 50/50 traffic split
5. Analyze results and choose winner
6. Remove losing variant using instructions above

---

## 🔗 **Quick Reference**

**Switch Variant:** Change `ACTIVE_VARIANT` in `/App.tsx` line 19  
**Remove Variant B:** Delete `/AppVariantB.tsx` + `/components/variantB/`  
**Remove Variant A:** Update App.tsx to only render AppVariantB  

**Questions?** Review this document or check the individual component files.

---

**Last Updated:** October 16, 2025  
**Maintained By:** Ablefield Design Team
