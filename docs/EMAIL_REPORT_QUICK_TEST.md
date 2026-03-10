# Email Report Feature - Quick Testing Guide

## 🚀 Quick Test (2 Minutes)

### **Test Location:**
- Navigate to **Website Checker** page
- Scroll to **Advanced Scan Settings** section

---

## ✅ Test Checklist

### **1. Toggle Email Report Switch**
```
Action: Click "Send email report after scan" switch
Expected: ✓ Email settings section smoothly expands below
Expected: ✓ Shows "Email Report Settings" with mail icon
Expected: ✓ Email input field appears
Expected: ✓ PDF badge is already selected
Expected: ✓ "Add format" dropdown appears
```

### **2. Test Email Input - Valid**
```
Action: Type "john@example.com" in email field
Action: Click outside the field
Expected: ✓ No error appears
Expected: ✓ Input border stays normal (gray)
```

### **3. Test Email Input - Invalid**
```
Action: Clear field and type "invalid-email"
Action: Click outside the field
Expected: ✓ Red border appears on input
Expected: ✓ Error message: "Invalid email(s): invalid-email"
```

### **4. Test Multiple Emails - Valid**
```
Action: Type "john@example.com, sarah@company.org"
Action: Click outside the field
Expected: ✓ No error appears
Expected: ✓ Input border normal
```

### **5. Test Multiple Emails - Mixed Valid/Invalid**
```
Action: Type "invalid, john@test.com, bad-email"
Action: Click outside the field
Expected: ✓ Red border appears
Expected: ✓ Error: "Invalid email(s): invalid, bad-email"
```

### **6. Test Format Selection - Add CSV**
```
Action: Click "Add format" dropdown
Action: Select "CSV"
Expected: ✓ CSV badge appears next to PDF
Expected: ✓ Both show: [PDF ×] [CSV ×]
Expected: ✓ Dropdown still visible for HTML/JSON
```

### **7. Test Format Selection - Add All**
```
Action: Add HTML from dropdown
Action: Add JSON from dropdown
Expected: ✓ All 4 badges appear: [PDF ×] [CSV ×] [HTML ×] [JSON ×]
Expected: ✓ Dropdown disappears (all formats selected)
```

### **8. Test Format Removal**
```
Action: Click X on CSV badge
Expected: ✓ CSV badge disappears
Expected: ✓ CSV reappears in dropdown
Expected: ✓ Still have [PDF ×] [HTML ×] [JSON ×]
```

### **9. Test Last Format Protection**
```
Action: Remove all formats except PDF
Expected: ✓ Only [PDF] badge remains
Expected: ✓ NO X button on PDF badge (cannot remove last format)
```

### **10. Test Scan with Email Report**
```
Action: Enter valid email: "test@example.com"
Action: Add CSV format
Action: Enter URL: "https://example.com"
Action: Click "Scan Website"
Expected: ✓ Toast: "Scanning... Report will be sent to 1 recipient."
Expected: ✓ After 12 seconds...
Expected: ✓ Toast: "Scan completed! Reports (PDF, CSV) sent to 1 recipient(s)."
```

### **11. Test Scan Validation - Empty Email**
```
Action: Enable email report
Action: Leave email field empty
Action: Click "Scan Website"
Expected: ✓ Error: "Please enter at least one email address"
Expected: ✓ Scan does NOT start
```

### **12. Test Scan Validation - Invalid Email**
```
Action: Enter "invalid-email"
Action: Click "Scan Website"
Expected: ✓ Error: "Invalid email(s): invalid-email"
Expected: ✓ Scan does NOT start
```

### **13. Test Switch OFF Behavior**
```
Action: Configure emails and formats
Action: Toggle switch OFF
Expected: ✓ Email settings section smoothly collapses
Action: Toggle switch back ON
Expected: ✓ Email field is empty
Expected: ✓ Only PDF format selected (reset to default)
```

### **14. Test Tooltip**
```
Action: Hover over info icon (ⓘ) next to email label
Expected: ✓ Tooltip appears
Expected: ✓ Shows: "Enter one or more email addresses..."
Expected: ✓ Tooltip disappears when not hovering
```

### **15. Test Dark Mode**
```
Action: Switch to dark mode (if available)
Expected: ✓ Container background is dark
Expected: ✓ Text is white/light
Expected: ✓ Borders are visible
Expected: ✓ Badge colors adjusted
Expected: ✓ Error text is red (lighter shade)
```

---

## 🎨 Visual Inspection

### **Check These Elements:**

✓ **Mail Icon:** Should be teal/cyan color
✓ **Title:** "Email Report Settings" in brand blue (light) or white (dark)
✓ **Container:** Light gray background (light mode) or dark background (dark mode)
✓ **Borders:** Subtle, consistent with design system
✓ **Badges:** Blue (light) or teal (dark) with white text
✓ **X Buttons:** Visible on hover, properly sized
✓ **Dropdown:** Proper width (140px), aligned with badges
✓ **Error Text:** Red, easily visible
✓ **Error Border:** Red, clearly indicates error state
✓ **Spacing:** Consistent gaps between elements
✓ **Animation:** Smooth, no jank or jumping

---

## 🎯 Quick Success Criteria

| Feature | Status |
|---------|--------|
| Switch toggles smoothly | ☐ |
| Email validation works | ☐ |
| Multiple emails work | ☐ |
| Format selection works | ☐ |
| Format removal works | ☐ |
| Cannot remove last format | ☐ |
| Scan validation works | ☐ |
| Toast notifications correct | ☐ |
| Switch reset works | ☐ |
| Tooltip works | ☐ |
| Dark mode looks good | ☐ |
| Animation is smooth | ☐ |

---

## 🐛 Common Issues to Check

### **Animation Problems:**
- ❌ Section jumps instead of smooth expand
- ❌ Content visible during collapse
- ❌ Layout shifts when expanding

**Fix:** Check `overflow: hidden` on motion.div

### **Validation Issues:**
- ❌ Valid emails showing errors
- ❌ Invalid emails not caught
- ❌ Error persists after fixing

**Fix:** Check validateEmails function, check error clearing on input change

### **Format Badge Issues:**
- ❌ Can remove last format
- ❌ Duplicate formats allowed
- ❌ X button not working

**Fix:** Check removeReportFormat logic, check format array includes() check

### **Dark Mode Issues:**
- ❌ Text not visible
- ❌ Borders not visible
- ❌ Colors don't match brand

**Fix:** Check dark: classes on all elements

---

## 📱 Mobile Testing

### **On Mobile/Small Screen:**

1. **Responsive Layout:**
   - ✓ Email input full width
   - ✓ Badges wrap to multiple lines if needed
   - ✓ Dropdown proper size
   - ✓ Touch targets minimum 44px

2. **Interaction:**
   - ✓ Switch easy to toggle
   - ✓ Input easy to focus
   - ✓ X buttons easy to tap
   - ✓ Dropdown easy to open

3. **Visual:**
   - ✓ Text readable
   - ✓ Spacing appropriate
   - ✓ No horizontal scroll
   - ✓ Animation smooth

---

## ⚡ Performance Check

### **Animation:**
```
Action: Toggle switch ON/OFF rapidly 10 times
Expected: ✓ No lag or stuttering
Expected: ✓ Animation completes each time
Expected: ✓ No memory leaks
```

### **Input:**
```
Action: Type very long email list (20+ emails)
Expected: ✓ Input accepts all text
Expected: ✓ Validation completes quickly
Expected: ✓ No lag while typing
```

### **Format Selection:**
```
Action: Add/remove formats rapidly
Expected: ✓ UI updates immediately
Expected: ✓ No duplicate badges
Expected: ✓ Dropdown updates correctly
```

---

## 🎬 Step-by-Step Demo Scenario

### **"Happy Path" Demo:**

1. ✅ Navigate to Website Checker
2. ✅ Scroll to Advanced Scan Settings
3. ✅ Toggle "Send email report after scan" ON
4. ✅ Watch smooth expand animation
5. ✅ Enter email: "demo@example.com, test@company.org"
6. ✅ Click "Add format" dropdown
7. ✅ Select "CSV"
8. ✅ See badges: [PDF ×] [CSV ×]
9. ✅ Add "HTML" format
10. ✅ See badges: [PDF ×] [CSV ×] [HTML ×]
11. ✅ Remove CSV (click X)
12. ✅ See badges: [PDF ×] [HTML ×]
13. ✅ Enter URL: "https://example.com"
14. ✅ Click "Scan Website"
15. ✅ See toast: "Report will be sent to 2 recipients"
16. ✅ Wait for scan to complete
17. ✅ See toast: "Reports (PDF, HTML) sent to 2 recipient(s)"
18. ✅ Demo complete! ✨

**Time:** ~60 seconds

---

## 🔍 Detailed Validation Tests

### **Email Format Tests:**

| Input | Expected Result |
|-------|-----------------|
| `john@example.com` | ✅ Valid |
| `john@example` | ❌ Invalid |
| `@example.com` | ❌ Invalid |
| `john@` | ❌ Invalid |
| `example.com` | ❌ Invalid |
| `john.doe@company.co.uk` | ✅ Valid |
| `user+tag@example.com` | ✅ Valid |
| `john@example.com, sarah@test.org` | ✅ Valid (both) |
| `invalid, john@test.com` | ❌ Invalid: invalid |
| `john@test.com,sarah@test.com` | ✅ Valid (no space after comma OK) |
| `  john@test.com  ` | ✅ Valid (trimmed) |

### **Edge Cases:**

| Input | Expected Result |
|-------|-----------------|
| Empty string | ❌ "Please enter at least one email address" |
| Just spaces | ❌ "Please enter at least one email address" |
| `john@test.com,` | ✅ Valid (trailing comma ignored) |
| `john@test.com,,sarah@test.com` | ✅ Valid (double comma handled) |
| 50 valid emails | ✅ All validated |

---

## 🎉 Test Complete Checklist

After testing, verify:

- [ ] All 15 main tests passed
- [ ] Visual inspection looks good
- [ ] Dark mode works correctly
- [ ] Mobile responsive
- [ ] Animation is smooth
- [ ] No console errors
- [ ] Email validation works
- [ ] Format management works
- [ ] Scan validation works
- [ ] Toast notifications correct

**If all checked: Feature is working correctly! ✅**

---

## 📸 Screenshots to Take (Optional)

1. Email settings collapsed (switch OFF)
2. Email settings expanded (switch ON)
3. Email input with valid emails
4. Email input with error state
5. Multiple format badges
6. Dropdown showing available formats
7. Toast notification with email info
8. Dark mode version
9. Mobile view

---

## 💬 Expected User Feedback

### **Positive:**
✅ "The animation is smooth and professional"
✅ "Easy to add multiple recipients"
✅ "Love the format selection badges"
✅ "Error messages are clear"
✅ "Tooltip is helpful"

### **Potential Questions:**
❓ "Can I save recipient lists?"
❓ "Can I customize the email message?"
❓ "Will I get a delivery confirmation?"
❓ "Can I schedule the report?"

**Note:** These are future enhancement opportunities!

---

## 🚀 Ready for Production

If all tests pass:
✅ Feature is complete
✅ Feature is tested
✅ Feature is production-ready

**Note:** Backend integration still required for actual email sending.

---

**Happy Testing! 🎉**
