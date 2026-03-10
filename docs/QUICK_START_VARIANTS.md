# ⚡ Quick Start: Switch Between Design Variants

## 🔥 **NEW: One-Click Toggle in UI (Easiest Method!)**

A **floating toggle button** appears in the bottom-right corner of every page:

1. Login to the application
2. Look for the purple/blue button labeled "Variant A" or "Variant B"
3. Click it to instantly switch variants
4. Your preference is saved automatically
5. Click again to switch back

**That's it!** No code editing needed. ✨

See `/ONE_CLICK_VARIANT_TOGGLE.md` for full details.

---

## 🎯 **Alternative: Code-Based Switch**

If you prefer to change the default variant in code:

Open `/App.tsx` and find this section:

```typescript
const [activeVariant, setActiveVariant] = useState<VariantType>(() => {
  const saved = localStorage.getItem("ablefield_variant");
  return (saved === "A" || saved === "B") ? saved : "A";  // ← CHANGE THIS
});
```

### **To Use Variant A by Default:**
```typescript
return (saved === "A" || saved === "B") ? saved : "A";
```

### **To Use Variant B by Default:**
```typescript
return (saved === "A" || saved === "B") ? saved : "B";
```

Save the file and refresh your browser. ✨

---

## 🗑️ **Clean Removal (When You Pick a Winner)**

### **Keep Variant A, Delete Variant B:**
```bash
# Delete these files/folders:
rm AppVariantB.tsx
rm -rf components/variantB/

# Then remove these lines from App.tsx:
# - Line 15: import { AppVariantB } from "./AppVariantB";
# - Lines 16-19: const ACTIVE_VARIANT declaration
# - Lines 217-223: if (ACTIVE_VARIANT === "B") { ... }
```

### **Keep Variant B, Delete Variant A:**
Replace the authenticated section in `/App.tsx` (lines 216-397) with:

```typescript
// Authenticated - show Variant B only
return (
  <AppVariantB
    userName={username}
    userEmail={userData.email}
    onLogout={handleLogout}
    onUpdateProfile={handleUpdateProfile}
  />
);
```

Optionally delete unused Variant A components (Header.tsx, ScannerForm.tsx, etc.)

---

## 📁 **File Organization**

**Variant A Files (Original):**
- All existing components in `/components/`
- Uses `/App.tsx` main rendering logic

**Variant B Files (New - Isolated):**
- `/AppVariantB.tsx` - Main entry point
- `/components/variantB/` - All Variant B components
  - `SidebarNav.tsx`
  - `HeaderMinimal.tsx`
  - `DashboardHome.tsx`
  - `WizardScanFlow.tsx`
  - `QuickStatsCards.tsx`
  - `RecentScansWidget.tsx`

**Shared Components (Used by Both):**
- `/components/ManualCheckPage.tsx`
- `/components/PDFCheckPage.tsx`
- `/components/ConnectorsPage.tsx`
- `/components/ProfileSettingsPage.tsx`
- `/components/AccessibilitySettings.tsx`
- All `/components/ui/` (shadcn components)

---

## 🎨 **What's Different?**

| Variant A | Variant B |
|-----------|-----------|
| Top navigation bar | Left sidebar navigation |
| Scan form immediately | Dashboard with action cards |
| Two columns (form + preview) | Wizard flow (3 steps) |
| All options visible | Progressive disclosure |

---

## ✅ **Test After Switching**

1. Login works
2. Navigation works
3. Dark mode toggles correctly
4. All pages load (Manual Check, PDF Check, Profile, Connectors)
5. Keyboard shortcuts work (Alt+A, Alt+D, Alt+Plus/Minus)

---

**Need more details?** See `/VARIANT_COMPARISON.md` for full documentation.
