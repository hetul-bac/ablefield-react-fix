# Email Tag/Chip System - Quick Test Guide

## 🚀 2-Minute Quick Test

### **Location:**
Website Checker → Advanced Scan Settings → Send email report after scan (toggle ON)

---

## ✅ Quick Test Checklist

### **Test 1: Add Email with Enter**
```
✓ Toggle "Send email report" ON
✓ Type: "john@test.com"
✓ Press: Enter
✓ Expected: Tag appears → [john@test.com ×]
```

### **Test 2: Add Email with Comma**
```
✓ Type: "sarah@example.org"
✓ Press: , (comma)
✓ Expected: Tag appears → [sarah@example.org ×]
```

### **Test 3: Remove Tag**
```
✓ Click: X button on any tag
✓ Expected: Tag disappears
```

### **Test 4: Invalid Email**
```
✓ Type: "invalid-email"
✓ Press: Enter
✓ Expected: RED tag appears → [invalid-email ×]
✓ Expected: Error message → "Some emails are invalid"
```

### **Test 5: Backspace Removal**
```
✓ Clear input field (make it empty)
✓ Press: Backspace
✓ Expected: Last tag is removed
```

### **Test 6: Duplicate Prevention**
```
✓ Type: "john@test.com" (already exists)
✓ Press: Enter
✓ Expected: Nothing happens (duplicate ignored)
```

### **Test 7: Scan Validation**
```
✓ Add invalid email (red tag)
✓ Click: "Scan Website"
✓ Expected: Error → "Invalid email(s): [list]"
✓ Expected: Scan does NOT start
```

### **Test 8: Visual Design**
```
✓ Check: Tags wrap to multiple lines
✓ Check: Blue/Teal color for valid tags
✓ Check: Red color for invalid tags
✓ Check: X button visible and clickable
✓ Check: Focus ring appears when focused
```

---

## 🎯 Visual Verification

### **Empty State:**
```
Should see:
┌─────────────────────────────────────────────┐
│ Type email and press Enter or comma...     │
└─────────────────────────────────────────────┘
```

### **With Tags:**
```
Should see:
┌─────────────────────────────────────────────┐
│ [john@test.com ×] [sarah@test.org ×]       │
└─────────────────────────────────────────────┘
```

### **With Invalid:**
```
Should see:
┌─────────────────────────────────────────────┐ ← Red border
│ [john@test.com ×] [invalid ×]               │
│                    ↑ RED TAG                │
└─────────────────────────────────────────────┘
⚠️ Some emails are invalid ← Red text
```

---

## 🎨 Color Check

| Element | Light Mode | Dark Mode |
|---------|------------|-----------|
| Valid Tag | Blue | Teal |
| Invalid Tag | Red | Red |
| Container | White bg | Dark bg |
| Container (Error) | Red border | Red border |
| Text | Dark gray | White |

---

## ⌨️ Keyboard Test

| Key | Expected Behavior |
|-----|-------------------|
| **Enter** | Creates tag from current input |
| **Comma (,)** | Creates tag from current input |
| **Backspace** | Removes last tag (when input empty) |
| **Tab** | Moves focus to next field |

---

## 🐛 Common Issues to Check

### ❌ **Problem: Tags don't appear**
- Check: Did you press Enter or comma?
- Check: Is email valid?
- Check: Is it a duplicate?

### ❌ **Problem: Can't remove tags**
- Check: Is X button visible?
- Check: Are you clicking the X button?
- Check: Is scan in progress? (disabled during scan)

### ❌ **Problem: All tags are red**
- Check: Email format (must have @ and domain)
- Check: Example: john@example.com ✅
- Check: Example: john@example ❌

### ❌ **Problem: Backspace doesn't work**
- Check: Is input field empty?
- Check: Are there any tags to remove?
- Check: Is cursor in the input field?

---

## 🎬 Demo Scenario (30 seconds)

```
1. Toggle email report ON
2. Type "demo@test.com" → Press Enter
   ✓ Tag appears: [demo@test.com ×]

3. Type "invalid" → Press Enter
   ✓ RED tag appears: [invalid ×]
   ✓ Error shows: "Some emails are invalid"

4. Click X on "invalid" tag
   ✓ Tag disappears
   ✓ Error disappears

5. Type "user@example.org" → Press comma
   ✓ Tag appears: [user@example.org ×]

6. Clear input, press Backspace
   ✓ Last tag removed

7. Done! ✨
```

---

## ✅ Pass Criteria

All of these should work:
- [ ] Enter key creates tags
- [ ] Comma creates tags
- [ ] X button removes tags
- [ ] Backspace removes last tag
- [ ] Invalid emails show in red
- [ ] Valid emails show in blue/teal
- [ ] Duplicates are ignored
- [ ] Error message appears for invalid
- [ ] Scan is blocked if invalid emails exist
- [ ] Tags wrap to multiple lines
- [ ] Focus ring appears on focus
- [ ] Dark mode colors work

**If all checked: Feature is working! ✅**

---

## 📸 Screenshot Examples

### **Take screenshots of:**
1. Empty state (no tags)
2. Single valid tag
3. Multiple valid tags
4. Invalid tag (red)
5. Error state with message
6. Long list wrapping to multiple lines
7. Focus state (with blue ring)
8. Dark mode version

---

## 🚦 Status Indicator

✅ **GREEN:** All tests pass, feature working perfectly
⚠️ **YELLOW:** Minor issues, most features work
❌ **RED:** Major issues, feature not working

**Expected Status: ✅ GREEN**

---

**Happy Testing! 🎉**
