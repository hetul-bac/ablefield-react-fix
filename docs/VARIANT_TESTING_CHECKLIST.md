# ✅ Variant Testing Checklist

Use this checklist to thoroughly test both Variant A and Variant B before making your decision.

---

## 🔄 **Pre-Testing Setup**

- [ ] Backup your current work
- [ ] Open `/App.tsx` in your code editor
- [ ] Locate line 20: `const ACTIVE_VARIANT: "A" | "B" = "A";`
- [ ] Keep this file open to easily switch variants

---

## 🅰️ **Variant A Testing (Original Design)**

**Set:** `const ACTIVE_VARIANT: "A" | "B" = "A";`

### **Visual Check**
- [ ] Top horizontal navigation bar is visible
- [ ] Logo and brand name in top left
- [ ] User menu in top right
- [ ] All menu items visible (Website Check, Manual Check, PDF Check, etc.)

### **Homepage/Landing**
- [ ] Lands directly on "Website Accessibility Checker" page
- [ ] Two-column layout: Form on left, Preview panel on right
- [ ] Preview panel shows placeholder image
- [ ] "Scan Website" button is orange (#FF6B35)

### **Navigation Flow**
- [ ] Click "Website Check" in menu → stays on/returns to scanner
- [ ] Click "Manual Check" → navigates to manual testing page
- [ ] Click "PDF Check" → navigates to PDF checker page
- [ ] Click "Connectors" → navigates to connectors page
- [ ] Click profile menu → can access profile settings

### **Scanning Experience**
- [ ] URL input field is prominent and accessible
- [ ] WCAG level selector works (A, AA, AAA)
- [ ] Scan depth radio buttons work (Single Page, Full Website)
- [ ] Preview panel updates when URL is entered
- [ ] "Scan Website" button triggers scan animation
- [ ] Progress animation displays during scan
- [ ] Scan completes and shows results (or redirects to results page)

### **Accessibility Features**
- [ ] Dark mode toggle works (moon/sun icon in header)
- [ ] Accessibility settings button opens dialog
- [ ] Keyboard shortcuts work (Alt+A, Alt+D, Alt+Plus, Alt+Minus)
- [ ] High contrast mode toggle works
- [ ] Font size adjustments work
- [ ] Skip to main content link works (Tab key on page load)

### **Responsive Design**
- [ ] Layout adapts on tablet size (768px-1024px)
- [ ] Layout adapts on mobile size (<768px)
- [ ] Preview panel repositions or hides on mobile
- [ ] Navigation collapses to hamburger on mobile (if applicable)

### **User Feedback**
Rate from 1-5 (5 = best):
- Visual hierarchy: ___
- Ease of navigation: ___
- Clarity of purpose: ___
- Scan workflow simplicity: ___
- Overall preference: ___

**Notes:**
```
[Write any observations, likes, or dislikes]
```

---

## 🅱️ **Variant B Testing (Sidebar Design)**

**Set:** `const ACTIVE_VARIANT: "A" | "B" = "B";`

### **Visual Check**
- [ ] Left sidebar navigation is visible
- [ ] Sidebar shows logo, menu items, user info at bottom
- [ ] Collapse/expand button works (chevron icon)
- [ ] Collapsed sidebar shows only icons with tooltips
- [ ] Minimal top header with search bar
- [ ] Dark mode, accessibility, and notification icons in header

### **Dashboard Homepage**
- [ ] Lands on dashboard after login (not directly on scan form)
- [ ] Quick stats cards display (Total Scans, Issues Found, etc.)
- [ ] 4 action cards visible (Website Scanner, Manual Testing, PDF, Connectors)
- [ ] Each card has description and "Start" button
- [ ] PRO badges show on appropriate features
- [ ] Recent Scans widget displays at bottom
- [ ] Recent scans show URL, date, status, score

### **Navigation Flow**
- [ ] Click "Dashboard" in sidebar → returns to dashboard
- [ ] Click "Website Scan" in sidebar → navigates to wizard
- [ ] Click "Manual Check" in sidebar → navigates to manual testing
- [ ] Click "PDF Check" in sidebar → navigates to PDF checker
- [ ] Click "Connectors" in sidebar → navigates to connectors
- [ ] Click "Profile" in sidebar → navigates to profile settings
- [ ] Click "Logout" in sidebar → logs out successfully

### **Dashboard Actions**
- [ ] Click "Start Website Scan" card → navigates to wizard
- [ ] Click "Start Manual Check" card → navigates to manual testing
- [ ] Click "Check PDF" card → navigates to PDF checker
- [ ] Click "Setup Connector" card → navigates to connectors

### **Wizard Scan Flow**
- [ ] **Step 1:** Progress indicator shows step 1 active
- [ ] **Step 1:** Configure icon and title visible
- [ ] **Step 1:** URL input, WCAG selector, scan depth work
- [ ] **Step 1:** "Next" button disabled until URL entered
- [ ] **Step 1:** Click "Next" → advances to step 2
- [ ] **Step 2:** Progress indicator shows step 2 active
- [ ] **Step 2:** Preview icon and title visible
- [ ] **Step 2:** Configuration summary displays (URL, WCAG level, depth)
- [ ] **Step 2:** Preview image/animation shows
- [ ] **Step 2:** "What will be checked?" info box displays
- [ ] **Step 2:** "Back" button returns to step 1
- [ ] **Step 2:** Click "Next" → advances to step 3
- [ ] **Step 3:** Progress indicator shows step 3 active
- [ ] **Step 3:** Ready state shows large play icon
- [ ] **Step 3:** "Start Scanning" button is orange and prominent
- [ ] **Step 3:** Click "Start Scanning" → scan begins
- [ ] **Step 3:** Animated Lottie shows during scan
- [ ] **Step 3:** Progress bar updates (0% → 100%)
- [ ] **Step 3:** Status text updates (analyzing → checking → generating)
- [ ] **Step 3:** On completion → redirects to dashboard
- [ ] Dashboard shows new scan in Recent Scans widget

### **Sidebar Functionality**
- [ ] Click collapse button → sidebar collapses to icons only
- [ ] Collapsed sidebar shows tooltips on hover
- [ ] Expanded sidebar shows full labels
- [ ] Active page is highlighted in sidebar
- [ ] User info shows at bottom (avatar, name, plan)

### **Accessibility Features**
- [ ] Dark mode toggle works (header icon)
- [ ] Accessibility settings button opens dialog
- [ ] Keyboard shortcuts work (Alt+A, Alt+D, Alt+Plus, Alt+Minus)
- [ ] High contrast mode toggle works
- [ ] Font size adjustments work
- [ ] Skip to main content link works

### **Responsive Design**
- [ ] Sidebar adapts on tablet size
- [ ] Dashboard cards stack on smaller screens
- [ ] Wizard remains usable on mobile
- [ ] Stats cards stack on mobile (4 → 2 → 1 column)
- [ ] Recent scans widget adapts

### **User Feedback**
Rate from 1-5 (5 = best):
- Visual hierarchy: ___
- Ease of navigation: ___
- Clarity of purpose: ___
- Scan workflow simplicity: ___
- Dashboard usefulness: ___
- Wizard guidance quality: ___
- Overall preference: ___

**Notes:**
```
[Write any observations, likes, or dislikes]
```

---

## 🔍 **Side-by-Side Comparison**

### **First Impressions**

| Aspect | Variant A | Variant B |
|--------|-----------|-----------|
| Landing experience | Direct to tool | Dashboard overview |
| Navigation style | Top bar | Sidebar |
| Visual complexity | Medium (two columns) | Low (single focus) |
| Guidance level | Low (all options visible) | High (wizard steps) |
| Information density | High | Medium |

### **Task: Complete a Website Scan**

**Variant A:**
- Number of clicks: ___
- Time to complete: ___
- Confusion points: ___
- Satisfaction (1-5): ___

**Variant B:**
- Number of clicks: ___
- Time to complete: ___
- Confusion points: ___
- Satisfaction (1-5): ___

### **Task: Find Manual Testing Tool**

**Variant A:**
- Number of clicks: ___
- Time to find: ___
- Obvious? (Yes/No): ___

**Variant B:**
- Number of clicks: ___
- Time to find: ___
- Obvious? (Yes/No): ___

### **Task: Check Recent Activity**

**Variant A:**
- Location of info: ___
- Easy to find? (1-5): ___

**Variant B:**
- Location of info: Dashboard widget
- Easy to find? (1-5): ___

---

## 🎯 **Decision Matrix**

### **Choose Variant A if:**
- [ ] You prefer traditional web app layout
- [ ] Your users are technical/experienced
- [ ] Desktop is primary platform
- [ ] Quick access is more important than guidance
- [ ] You like seeing all options simultaneously

### **Choose Variant B if:**
- [ ] You want a modern, SaaS-style interface
- [ ] Your users include first-timers/non-technical
- [ ] Mobile/tablet traffic is significant
- [ ] Onboarding and discovery matter
- [ ] You prefer guided, step-by-step workflows

---

## 🧪 **Optional: User Testing Script**

If testing with real users:

1. **Setup:**
   - Don't tell them which variant they're testing
   - Have both variants ready (switch in App.tsx)
   - Test 50% with A first, 50% with B first

2. **Tasks:**
   - "Log in and scan this website: https://example.com"
   - "Find where you would do manual accessibility testing"
   - "Check if you can see your scan history"
   - "Change to dark mode"

3. **Questions:**
   - "Was anything confusing?"
   - "Which layout felt more natural?"
   - "Did you feel guided or overwhelmed?"
   - "Which version would you prefer to use daily?"

4. **Metrics:**
   - Task completion rate
   - Time to complete each task
   - Number of errors/wrong clicks
   - Subjective preference rating

---

## 📊 **Final Decision**

After testing both variants:

**Preferred Variant:** [ ] A  [ ] B  [ ] Unsure

**Primary Reasons:**
```
[List 2-3 key reasons for your choice]
```

**Concerns with Chosen Variant:**
```
[Any issues that need addressing?]
```

**Action Items:**
- [ ] Remove non-selected variant (follow `/VARIANT_B_SUMMARY.md`)
- [ ] Document decision for team
- [ ] Plan any refinements needed

---

## 🆘 **Troubleshooting**

**If variant doesn't switch:**
- Check you saved App.tsx after changing line 20
- Refresh browser (Cmd+R or Ctrl+R)
- Clear browser cache if needed
- Verify no TypeScript errors in console

**If something looks broken:**
- Check browser console for errors
- Verify all files in `/components/variantB/` exist
- Ensure AppVariantB.tsx exists
- Try switching back to Variant A to confirm it works

**If you get import errors:**
- Verify file paths are correct
- Check component names match imports
- Restart dev server

---

**Testing Date:** _____________

**Tester Name:** _____________

**Recommendation:** _____________

---

**Last Updated:** October 16, 2025
