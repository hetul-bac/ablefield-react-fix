# 🚶 Variant B - User Experience Walkthrough

## 📱 **Visual Flow: From Login to Scan Completion**

This document walks through the entire user journey in Variant B to illustrate the UX differences.

---

## 🎬 **Scene 1: Login (Same as Variant A)**

User sees the login page with:
- Email/username input
- OTP verification option
- Microsoft SSO option

**No change from Variant A** - Login flow is identical.

---

## 🏠 **Scene 2: Dashboard Home (NEW!)**

After login, user lands on a **dashboard homepage** instead of directly on a scan form.

### **Layout:**
```
┌─────────────────────────────────────────────────────────────┐
│ [Sidebar] │ [Search Bar]              🌙 🎯 🔔              │
├───────────┼─────────────────────────────────────────────────┤
│           │                                                  │
│  🏠 Dash  │  Welcome back! 👋                               │
│  🌐 Scan  │  Choose a tool below to start checking...       │
│  ✓ Manual │                                                  │
│  📄 PDF   │  ┌──────────┬──────────┬──────────┬──────────┐  │
│  🔗 Conn  │  │ 📊 147   │ ⚠ 3,842 │ ✓ 2,156  │ 📈 82%   │  │
│           │  │ Total    │ Issues   │ Resolved │ Avg      │  │
│  ─────    │  │ Scans    │ Found    │          │ Comp     │  │
│  👤 Prof  │  └──────────┴──────────┴──────────┴──────────┘  │
│  🚪 Logout│                                                  │
│           │  Quick Actions                                   │
│  ─────    │  ┌────────────────────┬────────────────────┐    │
│           │  │ 🌐 Website Scanner │ ✓ Manual Testing   │    │
│  Ravi     │  │ Scan any website.. │ Record manual...   │    │
│  Free Plan│  │ [Start Scan →]     │ [Start Check →]    │    │
└───────────┴  └────────────────────┴────────────────────┘    │
```

### **What User Sees:**
- **Top:** Search bar, dark mode, accessibility, notifications
- **Stats Row:** 4 cards showing scan activity, issues, resolutions, compliance
- **Quick Actions:** Large cards for each tool with descriptions and CTA buttons
- **Recent Activity:** Widget showing last few scans with scores

### **User Thinking:** 
*"This looks organized. I can see my recent activity and choose what to do next. The cards make it clear what each tool does."*

---

## 🌐 **Scene 3: Starting a Website Scan**

User clicks **"Start Website Scan"** button on dashboard.

### **Transition:** 
Smooth navigation to scan page with **3-step wizard** visible at top.

---

## 🔧 **Scene 4: Step 1 - Configure**

### **Layout:**
```
┌─────────────────────────────────────────────────────────────┐
│ [Sidebar] │ Website Accessibility Scanner                   │
│           │ Follow the steps below to scan your website     │
├───────────┼─────────────────────────────────────────────────┤
│           │                                                  │
│  🏠 Dash  │     ●────────○────────○                         │
│  🌐 Scan  │  Configure Preview  Scan                        │
│  ✓ Manual │                                                  │
│  📄 PDF   │  ┌────────────────────────────────────────┐     │
│  🔗 Conn  │  │ ⚙️ Configure Your Scan                 │     │
│           │  │ Enter the website URL and settings     │     │
│  👤 Prof  │  │                                        │     │
│  🚪 Logout│  │ Website URL *                          │     │
│           │  │ [https://example.com              ]    │     │
│  Ravi     │  │                                        │     │
│  Free Plan│  │ WCAG Compliance Level                  │     │
└───────────┤  │ [Level AA - Recommended ▼]             │     │
            │  │                                        │     │
            │  │ Scan Depth                             │     │
            │  │ ○ Single Page                          │     │
            │  │ ○ Full Website (up to 100 pages) [PRO] │     │
            │  │                                        │     │
            │  │ ☐ Include subdomains [PRO]             │     │
            │  │                                        │     │
            │  │                    [← Back] [Next →]   │     │
            │  └────────────────────────────────────────┘     │
```

### **User Experience:**
- Clean, focused form
- Only Step 1 controls visible
- Progress indicator shows 3 steps
- PRO features clearly badged
- Can't proceed without URL

### **User Thinking:**
*"This is simple. I just need to enter the URL and pick settings. I can see I'm on step 1 of 3, so I know what's coming."*

---

## 👁️ **Scene 5: Step 2 - Preview**

User clicks **Next** → Wizard advances to Step 2.

### **Layout:**
```
┌─────────────────────────────────────────────────────────────┐
│ [Sidebar] │ Website Accessibility Scanner                   │
├───────────┼─────────────────────────────────────────────────┤
│           │                                                  │
│  🏠 Dash  │     ✓────────●────────○                         │
│  🌐 Scan  │  Configure Preview  Scan                        │
│           │                                                  │
│           │  ┌────────────────────────────────────────┐     │
│           │  │ 🌐 Preview Your Scan                   │     │
│           │  │ Review the configuration before...     │     │
│           │  │                                        │     │
│           │  │ ┌─────────────────────────────────┐   │     │
│           │  │ │ [Website Preview Image]         │   │     │
│           │  │ │                                 │   │     │
│           │  │ │ Target URL:                     │   │     │
│           │  │ │ https://example.com             │   │     │
│           │  │ │                                 │   │     │
│           │  │ │ WCAG Level: [Level AA]          │   │     │
│           │  │ │ Scan Depth: [Single Page]       │   │     │
│           │  │ └─────────────────────────────────┘   │     │
│           │  │                                        │     │
│           │  │ ℹ️ What will be checked?               │     │
│           │  │ ✓ Color contrast ratios                │     │
│           │  │ ✓ Image alt text attributes            │     │
│           │  │ ✓ Heading structure hierarchy          │     │
│           │  │ ✓ Form label associations              │     │
│           │  │                                        │     │
│           │  │                    [← Back] [Next →]   │     │
│           │  └────────────────────────────────────────┘     │
```

### **User Experience:**
- Visual preview of what will be scanned
- Configuration summary clearly displayed
- Educational info box explains what's checked
- User can go back to edit or proceed

### **User Thinking:**
*"Good, I can review everything before committing. I see exactly what will be checked. This builds confidence."*

---

## ▶️ **Scene 6: Step 3 - Scan**

User clicks **Next** → Wizard advances to Step 3.

### **Initial State (Before Scan Starts):**
```
┌─────────────────────────────────────────────────────────────┐
│           │     ✓────────✓────────●                         │
│           │  Configure Preview  Scan                        │
│           │                                                  │
│           │  ┌────────────────────────────────────────┐     │
│           │  │ ▶️ Ready to Scan                        │     │
│           │  │ Click the button below to start...     │     │
│           │  │                                        │     │
│           │  │         ┌───────────────┐             │     │
│           │  │         │    ▶️         │             │     │
│           │  │         │               │             │     │
│           │  │         └───────────────┘             │     │
│           │  │                                        │     │
│           │  │    All systems ready.                  │     │
│           │  │    Click below to begin.               │     │
│           │  │                                        │     │
│           │  │        [▶️ Start Scanning]              │     │
│           │  │                                        │     │
│           │  │                    [← Back]            │     │
│           │  └────────────────────────────────────────┘     │
```

### **During Scan (After Clicking Start):**
```
┌─────────────────────────────────────────────────────────────┐
│           │  ┌────────────────────────────────────────┐     │
│           │  │ 🔄 Scanning in Progress                │     │
│           │  │ Please wait while we analyze...        │     │
│           │  │                                        │     │
│           │  │    [Animated scanning Lottie]          │     │
│           │  │                                        │     │
│           │  │                                        │     │
│           │  │  Progress              67%             │     │
│           │  │  ▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░                   │     │
│           │  │                                        │     │
│           │  │  Checking WCAG compliance...           │     │
│           │  │                                        │     │
│           │  └────────────────────────────────────────┘     │
```

### **User Experience:**
- Clear "ready" state before scan
- Large, obvious start button
- Animated progress with percentage
- Status messages update (analyzing → checking → evaluating → generating)
- No way to accidentally leave during scan

### **User Thinking:**
*"I like that I have control over when to start. The progress bar and messages let me know it's working."*

---

## 🎉 **Scene 7: Results (Redirect to Dashboard)**

When scan reaches 100%, user is automatically redirected to **dashboard homepage**.

The **Recent Scans** widget now shows:
```
Recent Scans                                    [View All]
┌──────────────────────────────────────────────────────┐
│ ✓ https://example.com            [87%] 12 issues  →  │
│   2 hours ago                                         │
└──────────────────────────────────────────────────────┘
```

### **User Thinking:**
*"Great! My scan is done and I can see the results. I can click to view details or start another scan."*

---

## 🔄 **Scene 8: Navigation Flow**

User can now:
1. **Click scan result** → View detailed results page
2. **Start another scan** → Click "Website Scanner" card again
3. **Try another tool** → Click "Manual Testing" or "PDF Checker"
4. **View profile** → Click profile in sidebar
5. **Check recent activity** → Review dashboard stats

### **Sidebar Always Available:**
- Dashboard (hub)
- Website Scan
- Manual Check
- PDF Check
- Connectors
- Profile
- Logout

---

## 🆚 **Key Differences from Variant A**

| Moment | Variant A | Variant B |
|--------|-----------|-----------|
| **After Login** | Lands on scan form | Lands on dashboard |
| **Scan UI** | Two-column (form + preview) | 3-step wizard |
| **Navigation** | Top bar menu | Sidebar menu |
| **Preview** | Always visible in right column | Step 2 in wizard |
| **Progress** | In-form progress | Full-screen progress |
| **Completion** | Shows results inline | Redirects to dashboard |
| **Overview** | No overview | Stats + recent scans |

---

## 🎯 **UX Benefits of Variant B**

1. **Reduces Cognitive Load**
   - One step at a time instead of all-at-once form
   - Dashboard provides context before diving in

2. **Better Onboarding**
   - New users see options before being asked to act
   - Clear descriptions on action cards

3. **Increased Confidence**
   - Preview step lets users verify before scanning
   - Progress indicators show system status

4. **Feature Discovery**
   - Dashboard showcases all tools
   - Stats provide value even before first scan

5. **Persistent Context**
   - Sidebar always shows where you are
   - Can switch tools anytime

6. **Progressive Disclosure**
   - Advanced options hidden until needed
   - PRO features clearly marked but not overwhelming

---

## 📊 **When to Choose Each Variant**

**Choose Variant A if:**
- Your users are power users who know what they want
- Desktop is primary platform
- Speed is more important than guidance
- Users prefer seeing all options at once

**Choose Variant B if:**
- Many first-time or occasional users
- Mobile/tablet traffic is significant
- Onboarding and discovery are priorities
- Users benefit from guided workflows

---

## ✅ **Try It Yourself**

1. Open `/App.tsx`
2. Change line 20 to: `const ACTIVE_VARIANT: "A" | "B" = "B";`
3. Save and refresh browser
4. Walk through the flow described above
5. Switch back to Variant A to compare
6. Decide which feels better for your users

---

**Created:** October 16, 2025  
**Purpose:** Help client understand Variant B user experience  
**Next Step:** Test both variants and choose winner
