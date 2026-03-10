# 🎨 Quick Toggles - Visual Guide

A visual reference for the new quick accessibility toggle buttons.

---

## 📍 **Button Layout**

### **Variant A - Top Navigation Header**

```
┌────────────────────────────────────────────────────────────────────┐
│ [Logo]  [Website Scan] [Manual] [PDF] [Info] [Connectors]         │
│                                                                     │
│                                    [Aa] [◐] [🌙] [⚙️] [Profile ▼] │
│                                     │   │   │    │                 │
│                                   Font High Dark More              │
│                                   Size Cont Mode Settings          │
└────────────────────────────────────────────────────────────────────┘
```

**Right side controls (left to right):**
1. **Aa** - Font Size Toggle
2. **◐** - High Contrast Toggle
3. **🌙/☀️** - Dark Mode Toggle
4. **⚙️** - Full Accessibility Settings
5. **Profile** - User Dropdown

---

### **Variant B - Minimal Header**

```
┌────────────────────────────────────────────────────────────────────┐
│ [Search bar........................]   [Aa][◐][🌙][⚙️][🔔]         │
│                                         │  │  │   │   │            │
│                                       Font High Dark More Notif    │
│                                       Size Cont Mode Settings      │
└────────────────────────────────────────────────────────────────────┘
```

**Right side controls (left to right):**
1. **Aa** - Font Size Toggle
2. **◐** - High Contrast Toggle
3. **🌙/☀️** - Dark Mode Toggle
4. **⚙️** - Full Accessibility Settings
5. **🔔** - Notifications

---

## 🎯 **Icon Details**

### **1. Font Size Toggle**

```
┌─────────┐
│   Aa    │  ← Default state (any size level)
│         │
└─────────┘

Tooltip: "Font size: Default" (or Medium/Large/Extra Large)
Color: Teal in light mode, Gray-300 in dark mode
```

**Click behavior:**
- 1st click: Default → Medium (18px)
- 2nd click: Medium → Large (20px)
- 3rd click: Large → Extra Large (22px)
- 4th click: Extra Large → Default (16px)
- Toast: "Font size: [Level]"

---

### **2. High Contrast Toggle**

```
┌─────────┐         ┌─────────┐
│    ◐    │  OFF    │    ◐    │  ON
│  (Gray) │   →     │ (Orange)│
└─────────┘         └─────────┘

Tooltip: "Enable high contrast" / "Disable high contrast"
```

**Visual states:**
- **OFF:** Icon in teal/gray (matches other icons)
- **ON:** Icon in action-orange (#FF6B35)
- Toast: "High contrast enabled/disabled"

---

### **3. Dark Mode Toggle**

```
┌─────────┐         ┌─────────┐
│    🌙   │  Light  │    ☀️   │  Dark
│  (Moon) │   ⇄     │  (Sun)  │
└─────────┘         └─────────┘

Tooltip: "Dark mode" / "Light mode"
```

**Visual states:**
- **Light Mode:** Shows moon icon
- **Dark Mode:** Shows sun icon
- Toast: "Dark mode enabled" / "Light mode enabled"

---

### **4. More Settings Toggle**

```
┌─────────┐
│    ⚙️   │  Opens full accessibility panel
│  (Gear) │
└─────────┘

Tooltip: "More settings" / "Accessibility settings"
Color: Teal in light mode, Gray-300 in dark mode
```

**Click behavior:**
- Opens full Accessibility Settings sheet
- Shows all advanced options
- Changes sync with quick toggles

---

## 🎨 **Color Reference**

### **Light Mode:**
```
Background: White (#FFFFFF)
Border: Gray-200
Icon Default: Teal (#14B8A6)
Icon Hover: Blue
High Contrast Active: Orange (#FF6B35)
```

### **Dark Mode:**
```
Background: oklch(0.205_0_0) - Very dark gray
Border: oklch(0.269_0_0) - Dark gray
Icon Default: Gray-300 (#D1D5DB)
Icon Hover: White
High Contrast Active: Orange (#FF6B35)
```

---

## 📏 **Sizing & Spacing**

### **Button Specifications:**
```
Size: 36px × 36px (h-9 w-9)
Icon Size: 20px × 20px (h-5 w-5)
Border Radius: rounded (4px)
Padding: None (icon centered)
```

### **Spacing:**
```
Gap between buttons: 8px (gap-2)
Margin from edge: Varies by variant
Hover state: bg-gray-100 (light) / bg-[oklch(0.269_0_0)] (dark)
```

---

## 🎬 **Interaction States**

### **Default State:**
```
┌─────────┐
│   Aa    │
│         │
└─────────┘
Background: Transparent
Icon: Teal/Gray-300
Border: None
```

### **Hover State:**
```
┌─────────┐
│   Aa    │  ← Cursor over button
│         │
└─────────┘
Background: Light gray (adaptive)
Icon: Slightly darker
Cursor: pointer
```

### **Active/Pressed State:**
```
┌─────────┐
│   Aa    │  ← Button being clicked
│         │
└─────────┘
Background: Slightly darker gray
Icon: Darkest shade
Transform: None (no scale)
```

### **Focus State (Keyboard):**
```
┌─────────┐
│   Aa    │  ← Focused via Tab key
│         │
└─────────┘
Outline: 2px solid focus ring
Offset: 2px
```

---

## 💬 **Toast Notifications**

All toggle actions show toast notifications at bottom of screen:

```
┌────────────────────────────────┐
│ ✓ Font size: Medium            │
│   Applied successfully          │
└────────────────────────────────┘

┌────────────────────────────────┐
│ ✓ High contrast enabled         │
│   Visual changes applied        │
└────────────────────────────────┘

┌────────────────────────────────┐
│ ✓ Dark mode enabled             │
│   Theme switched                │
└────────────────────────────────┘
```

**Position:** Bottom-right corner  
**Duration:** 3 seconds  
**Style:** Success variant (green checkmark)

---

## 🖱️ **Tooltip Display**

Tooltips appear on hover with slight delay:

```
      ┌──────────────────────┐
      │ Font size: Medium    │  ← Tooltip
      └──────────┬───────────┘
                 │
            ┌────┴────┐
            │   Aa    │  ← Button
            └─────────┘
```

**Behavior:**
- Delay: ~300ms on hover
- Position: Above button (auto-adjusts if near edge)
- Dark background with white text
- Small arrow pointing to button

---

## 📱 **Responsive Behavior**

### **Desktop (1024px+):**
```
All buttons visible
Tooltips on hover
Full spacing maintained
```

### **Tablet (768px - 1023px):**
```
Variant A: Buttons may be hidden (mobile menu)
Variant B: All buttons visible
Touch-friendly tap targets
```

### **Mobile (<768px):**
```
Variant A: Moved to mobile menu
Variant B: Visible in header
36px tap targets (touch-optimized)
```

---

## 🎨 **Variant B Sidebar Logo**

### **Expanded Sidebar (w-64):**
```
┌──────────────────────────────┐
│ [Ablefield Logo]        [←]  │
├──────────────────────────────┤
│  🏠  Dashboard               │
│  🌐  Website Scan            │
│  📋  Manual Testing          │
│  📄  PDF Checker             │
│  🔗  Connectors              │
├──────────────────────────────┤
│  👤  Profile                 │
│  🚪  Logout                  │
├──────────────────────────────┤
│  [R]  Ravikant               │
│       Free Plan              │
└──────────────────────────────┘
```

**Logo:**
- Full Ablefield logo displayed
- Height: 32px
- Auto-width
- Left-aligned

**Theme Switching:**
- Light theme: Dark blue logo
- Dark theme: Light blue/white logo
- Smooth transition on theme change

---

### **Collapsed Sidebar (w-16):**
```
┌────┐
│ A  │  ← Logo becomes "A" icon
├────┤
│ →  │  ← Expand button
├────┤
│ 🏠 │
│ 🌐 │
│ 📋 │
│ 📄 │
│ 🔗 │
├────┤
│ 👤 │
│ 🚪 │
└────┘
```

**Icon:**
- Teal circle background
- White "A" letter
- 32px × 32px
- Centered in sidebar

---

## 🎯 **User Flows**

### **Flow 1: Increasing Font Size**
```
1. User sees "Aa" icon
   ↓
2. Hovers → Tooltip: "Font size: Default"
   ↓
3. Clicks button
   ↓
4. Toast: "Font size: Medium"
   ↓
5. Text throughout app increases to 18px
   ↓
6. Setting saved to localStorage
```

### **Flow 2: Enabling High Contrast**
```
1. User sees "◐" icon (gray)
   ↓
2. Hovers → Tooltip: "Enable high contrast"
   ↓
3. Clicks button
   ↓
4. Icon turns orange
   ↓
5. Toast: "High contrast enabled"
   ↓
6. Visual changes applied
   ↓
7. Setting saved to localStorage
```

### **Flow 3: Switching to Dark Mode**
```
1. User sees "🌙" moon icon
   ↓
2. Hovers → Tooltip: "Dark mode"
   ↓
3. Clicks button
   ↓
4. Icon changes to "☀️" sun
   ↓
5. Toast: "Dark mode enabled"
   ↓
6. Entire app switches to dark theme
   ↓
7. Variant B logo updates to light version
   ↓
8. Setting saved to localStorage
```

---

## 🔄 **State Synchronization**

```
Quick Toggles ←→ Full Settings Panel
      ↓               ↓
   localStorage   localStorage
      ↓               ↓
   On Load ← → On Settings Change
```

**Example:**
1. User clicks font size toggle (Medium)
2. localStorage updated
3. Full settings panel reflects Medium selection
4. User opens settings, changes to Large
5. Quick toggle state updates to Large
6. Both stay in sync

---

## 📊 **Visual Comparison**

### **Before (Old Design):**
```
[Logo] [Nav Items...]               [👁️ Settings] [Profile]
                                      ↑
                                Only one button
                                Opens full panel for everything
```

### **After (New Design):**
```
[Logo] [Nav Items...]    [Aa][◐][🌙][⚙️] [Profile]
                          ↑   ↑  ↑   ↑
                        Font High Dark More
                        Size Cont Mode Settings
                        
Quick access to common features + Full panel for advanced
```

**Benefits:**
- 3 quick toggles for instant access
- No need to open panel for common changes
- More button still available for advanced options
- Better user experience

---

## ✅ **Accessibility Checklist**

Each button includes:
- ✅ Descriptive aria-label
- ✅ Keyboard accessible (Tab navigation)
- ✅ Focus visible (outline on focus)
- ✅ Tooltip for context
- ✅ Visual feedback (toast)
- ✅ State indication (color changes)
- ✅ 36px tap target (touch-friendly)
- ✅ Contrast ratio > 4.5:1

---

## 🎨 **Design Tokens**

```css
/* Button Sizing */
--quick-toggle-size: 36px;
--quick-toggle-icon-size: 20px;
--quick-toggle-gap: 8px;

/* Colors */
--toggle-icon-light: #14B8A6;  /* Teal */
--toggle-icon-dark: #D1D5DB;   /* Gray-300 */
--toggle-active: #FF6B35;      /* Orange */
--toggle-hover-light: #F3F4F6; /* Gray-100 */
--toggle-hover-dark: oklch(0.269_0_0);

/* Animations */
--toggle-transition: 200ms ease-in-out;
--tooltip-delay: 300ms;
```

---

## 🎯 **Implementation Status**

- ✅ Font Size Toggle - Complete
- ✅ High Contrast Toggle - Complete  
- ✅ Dark Mode Toggle - Complete
- ✅ Tooltips - Complete
- ✅ Toast Notifications - Complete
- ✅ localStorage Persistence - Complete
- ✅ Settings Panel Sync - Complete
- ✅ Variant A Integration - Complete
- ✅ Variant B Integration - Complete
- ✅ Sidebar Logo - Complete
- ✅ Dark Mode Logo Switch - Complete
- ✅ Responsive Design - Complete
- ✅ Accessibility - Complete

**Status:** ✅ Production Ready  
**Last Updated:** October 16, 2025

---

**Happy toggling! 🎨**
