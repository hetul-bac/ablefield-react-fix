# 🔄 One-Click Variant Toggle Feature

## ✨ **Feature Overview**

A floating toggle button has been added to **both Variant A and Variant B** that allows instant switching between design variants with a single click. No code editing required!

---

## 📍 **Location**

The toggle button appears as a **purple-to-blue gradient floating button** in the bottom-right corner of the screen:

```
┌─────────────────────────────────────────┐
│                                         │
│                                         │
│         Your App Content Here           │
│                                         │
│                                         │
│                                         │
│                              ┌────────┐ │
│                              │Variant │ │
│                              │   A  ⇄ │ │
│                              └────────┘ │
└─────────────────────────────────────────┘
```

**Position:** Fixed to bottom-right, always visible  
**z-index:** 50 (floats above all content)  
**Available on:** Login, OTP, and all authenticated pages

---

## 🎯 **How It Works**

### **Method 1: Click the Button**
1. Click the floating button labeled "Variant A" or "Variant B"
2. The app instantly switches to the other variant
3. You'll see a success toast notification
4. Your preference is automatically saved

### **Method 2: Keyboard Shortcut**
- Press **Alt + V** anywhere in the app
- Instantly toggles between variants
- Works on all pages (login, authenticated pages, etc.)
- Same toast notification and persistence

### **Persistent Preference:**
- Your variant choice is saved to **localStorage**
- Persists across page refreshes
- Persists across browser sessions
- Key: `ablefield_variant` (value: "A" or "B")

### **Visual Feedback:**
- Button shows current active variant ("Variant A" or "Variant B")
- Arrow icon rotates 180° on hover
- Toast notification confirms the switch
- Smooth transition between variants

---

## 🎨 **Button Styles**

**Default State:**
- Purple-to-blue gradient background
- White text
- Rounded full (pill shape)
- Drop shadow

**Hover State:**
- Darker gradient
- Larger shadow (lifted effect)
- Arrow icon rotates 180°
- Smooth transition

**Accessibility:**
- Proper ARIA labels
- Keyboard accessible
- Tooltip on hover
- High contrast compatible

---

## 📱 **Responsive Behavior**

The toggle button adapts to different screen sizes:

- **Desktop:** Bottom-right corner (24px from edges)
- **Tablet:** Same position, slightly smaller if needed
- **Mobile:** Bottom-right corner (may need to adjust if conflicts with other floating elements)

---

## 🔧 **Technical Details**

### **State Management:**
```typescript
// In App.tsx
const [activeVariant, setActiveVariant] = useState<VariantType>(() => {
  const saved = localStorage.getItem("ablefield_variant");
  return (saved === "A" || saved === "B") ? saved : "A";
});
```

### **Toggle Function:**
```typescript
const toggleVariant = () => {
  const newVariant: VariantType = activeVariant === "A" ? "B" : "A";
  setActiveVariant(newVariant);
  localStorage.setItem("ablefield_variant", newVariant);
  toast.success(`Switched to Variant ${newVariant}`, {
    description: newVariant === "A" 
      ? "Top navigation layout" 
      : "Sidebar navigation layout"
  });
};
```

### **Component:**
```typescript
// /components/VariantToggle.tsx
<VariantToggle 
  currentVariant={activeVariant} 
  onToggle={toggleVariant} 
/>
```

---

## 🎯 **Usage for Testing**

### **Quick Comparison:**
1. Login to the application
2. Notice the current variant layout
3. Click the "Variant A" or "Variant B" button
4. Instantly see the alternative design
5. Click again to switch back
6. Repeat to compare features

### **Testing Checklist:**
Use the toggle button to compare:

- [ ] Navigation styles (top bar vs. sidebar)
- [ ] Landing experience (scan form vs. dashboard)
- [ ] Scan workflow (single form vs. wizard)
- [ ] Layout density (two columns vs. single column)
- [ ] Mobile responsiveness
- [ ] Dark mode appearance
- [ ] Accessibility features
- [ ] Overall user experience

### **Demo for Stakeholders:**
1. Start with Variant A (default)
2. Walk through key features
3. Click toggle button
4. Show Variant B features
5. Toggle back and forth to highlight differences
6. Gather feedback on preferences

---

## 🔍 **What Changes When You Toggle**

### **Variant A → Variant B:**
- ✓ Top navigation → Sidebar navigation
- ✓ Scan form → Dashboard homepage
- ✓ Two-column layout → Single-column layout
- ✓ Direct tool access → Quick action cards
- ✓ Immediate form → 3-step wizard

### **Variant B → Variant A:**
- ✓ Sidebar navigation → Top navigation
- ✓ Dashboard homepage → Scan form
- ✓ Single-column layout → Two-column layout
- ✓ Quick action cards → Direct tool access
- ✓ 3-step wizard → Immediate form

### **What Stays the Same:**
- ✓ All functionality (scanning, manual checks, PDF, etc.)
- ✓ Dark mode and accessibility settings
- ✓ User authentication and session
- ✓ Brand colors and styling
- ✓ Data and preferences
- ✓ Keyboard shortcuts

---

## 🎨 **Customization**

### **To Hide the Toggle Button:**
If you want to hide it after testing:

```typescript
// In App.tsx, comment out or remove:
<VariantToggle currentVariant={activeVariant} onToggle={toggleVariant} />
```

### **To Change Default Variant:**
```typescript
// In App.tsx, change the default:
const [activeVariant, setActiveVariant] = useState<VariantType>(() => {
  const saved = localStorage.getItem("ablefield_variant");
  return (saved === "A" || saved === "B") ? saved : "B"; // ← Changed to "B"
});
```

### **To Style Differently:**
Edit `/components/VariantToggle.tsx` to customize:
- Colors (gradient, text, hover)
- Size (padding, font size, icon size)
- Position (bottom, right, top, left)
- Shape (rounded-full, rounded-lg, etc.)

---

## 🚀 **For Production**

### **Option 1: Keep the Toggle**
- Leave it visible for power users
- Users can choose their preferred layout
- Add a setting in Profile to hide it

### **Option 2: Remove the Toggle**
- Choose winning variant from A/B test
- Remove toggle button from code
- Keep only the chosen variant

### **Option 3: Admin-Only Toggle**
- Add permission check
- Only show to admins/testers
- Hide from regular users

### **Option 4: Feature Flag**
- Use environment variable
- Show only in development/staging
- Hide in production

---

## 📊 **Analytics Recommendations**

If keeping the toggle in production, track:

- Number of variant switches per user
- Time spent in each variant
- Which variant users end up staying on
- Conversion rates per variant
- User demographics per variant preference

This data helps validate A/B test results and understand user preferences.

---

## ✅ **Benefits of This Approach**

1. **Easy Testing:** No code changes needed to switch
2. **User Empowerment:** Users can choose their preference
3. **Quick Demos:** Instantly show both variants to stakeholders
4. **Persistent:** Remembers user choice across sessions
5. **Accessible:** Works with keyboard, screen readers
6. **Visual Feedback:** Clear indication of current variant
7. **Non-Intrusive:** Small, out of the way, but always accessible

---

## 🎯 **Next Steps**

1. **Test the Toggle:**
   - Login to the app
   - Click the toggle button
   - Verify it switches correctly
   - Check that preference persists after refresh

2. **Demo to Team:**
   - Show both variants to Abel, Carrie, KT, Devin
   - Use toggle to highlight differences
   - Gather feedback

3. **Run A/B Test:**
   - Option A: Let users choose (keep toggle)
   - Option B: Randomly assign users
   - Track metrics and gather data

4. **Make Decision:**
   - Choose winning variant
   - Optionally remove toggle
   - Remove losing variant using cleanup guide

---

## 🔗 **Related Documentation**

- **Full Comparison:** `/VARIANT_COMPARISON.md`
- **Testing Guide:** `/VARIANT_TESTING_CHECKLIST.md`
- **Quick Start:** `/QUICK_START_VARIANTS.md`
- **Walkthrough:** `/VARIANT_B_WALKTHROUGH.md`

---

## 🆘 **Troubleshooting**

**Toggle button not appearing:**
- Check browser console for errors
- Verify VariantToggle.tsx exists
- Ensure it's imported in App.tsx
- Check z-index isn't being overridden

**Variant doesn't switch:**
- Check localStorage in browser DevTools
- Verify state is updating (React DevTools)
- Clear localStorage and try again
- Check for JavaScript errors

**Preference not persisting:**
- Check localStorage quota
- Verify localStorage isn't disabled
- Try incognito/private mode
- Check browser settings

**Button positioned incorrectly:**
- Check for CSS conflicts
- Verify parent elements don't have fixed positioning
- Adjust bottom/right values in VariantToggle.tsx
- Check responsive breakpoints

---

**Created:** October 16, 2025  
**Status:** ✅ Production Ready  
**Location:** Bottom-right corner of all pages  
**Keyboard Shortcut:** **Alt + V** to toggle variants

---

**Enjoy seamless variant testing! 🎉**
