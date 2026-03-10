# 🎯 Variant Toggle - Quick Reference Card

## ⚡ **How to Switch Variants**

### **Option 1: Click the Floating Button** (Easiest!)
- Look for purple/blue button in **bottom-right corner**
- Shows current variant ("Variant A" or "Variant B")
- Click to switch instantly

### **Option 2: Keyboard Shortcut**
- Press **Alt + V** anywhere in the app
- Instant toggle, same as clicking button

### **Option 3: Clear Saved Preference**
- Open browser DevTools (F12)
- Go to Application → Local Storage
- Delete `ablefield_variant` key
- Refresh page → defaults to Variant A

---

## 🎨 **Visual Differences**

| Feature | Variant A | Variant B |
|---------|-----------|-----------|
| **Nav** | Top bar | Sidebar |
| **Landing** | Scan form | Dashboard |
| **Layout** | 2 columns | 1 column |
| **Flow** | Single form | 3-step wizard |

---

## 📍 **Toggle Button Location**

```
┌───────────────────────────┐
│                           │
│     Your App Here         │
│                           │
│                ┌────────┐ │
│                │Variant │ │
│                │  A   ⇄ │ │
│                │ Alt+V  │ │
│                └────────┘ │
└───────────────────────────┘
     Bottom-right corner
```

---

## ✅ **What Persists**

When you toggle:
- ✓ Your choice is saved
- ✓ Stays after refresh
- ✓ Stays after closing browser
- ✓ Toast confirms the switch

When you toggle, these stay the same:
- ✓ Login session
- ✓ Dark mode setting
- ✓ Font size
- ✓ Accessibility preferences

---

## 🔧 **For Developers**

### **Files Added:**
- `/components/VariantToggle.tsx`

### **Files Modified:**
- `/App.tsx` (state management + keyboard shortcut)

### **State Location:**
- Component: `App.tsx` line ~48
- Storage: `localStorage.ablefield_variant`
- Values: `"A"` or `"B"`

### **To Remove Toggle:**
Remove this line from App.tsx (3 locations):
```typescript
<VariantToggle currentVariant={activeVariant} onToggle={toggleVariant} />
```

### **To Change Default:**
Edit App.tsx line ~50:
```typescript
return (saved === "A" || saved === "B") ? saved : "A"; // Change "A" to "B"
```

---

## 📊 **For Testing**

### **Quick Test:**
1. Login → see button
2. Click button → variant switches
3. Refresh → preference saved
4. Press Alt+V → toggles again

### **Demo Flow:**
1. Start in Variant A
2. Show key features
3. Click toggle button
4. Show Variant B features
5. Toggle back to compare
6. Gather feedback

---

## 🎯 **All Keyboard Shortcuts**

| Key | Action |
|-----|--------|
| **Alt + V** | **Toggle variant** |
| Alt + A | Accessibility settings |
| Alt + D | Dark mode |
| Alt + Plus | Font size up |
| Alt + Minus | Font size down |

---

## 📚 **More Info**

- Full details: `/ONE_CLICK_VARIANT_TOGGLE.md`
- Quick start: `/QUICK_START_VARIANTS.md`
- Comparison: `/VARIANT_COMPARISON.md`
- Testing: `/VARIANT_TESTING_CHECKLIST.md`

---

**Quick Questions?**

**Q: Toggle not showing?**  
A: Check console for errors, verify VariantToggle.tsx exists

**Q: Preference not saving?**  
A: Check localStorage in DevTools (F12 → Application tab)

**Q: Want to hide it?**  
A: Comment out `<VariantToggle />` in App.tsx

**Q: Want different shortcut?**  
A: Change `'v'` to another key in App.tsx keyboard handler

---

**Status:** ✅ Ready  
**Shortcut:** Alt + V  
**Location:** Bottom-right  
**Docs:** See links above
