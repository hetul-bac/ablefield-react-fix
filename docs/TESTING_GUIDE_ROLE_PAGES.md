# Testing Guide: Role-Specific Login Pages

## Quick Start Testing

### 🎯 Test 1: Main Login Page (All Roles)
**URL:** `/login` or `/`

**What to Check:**
- [ ] Page loads successfully
- [ ] See all 7 quick role login buttons in grid layout
- [ ] See "Quick access for specific roles" links at bottom
- [ ] Links show "Main Admin" (purple) and "Billing Admin" (green)
- [ ] Microsoft login button works
- [ ] Email/Username login form present

**Quick Test:**
1. Click any role button
2. Should log in immediately
3. Should redirect to appropriate default page
4. Should see role-specific menu

---

### 🎯 Test 2: Billing Admin Login Page
**URL:** `/login/billing`

**What to Check:**
- [ ] Page loads successfully
- [ ] See "Billing Admin Portal" badge (green theme)
- [ ] See single "Login as Billing Admin" button (green gradient)
- [ ] See exactly 5 feature cards on right:
  - Executive Dashboard (View Only badge)
  - Billing & Payments (Full Access badge)
  - Financial Compliance (View Only badge)
  - Healthcare Compliance (View Only badge)
  - Profile Settings (Full Access badge)
- [ ] See "← Back to main login" link
- [ ] Microsoft login still available
- [ ] Email/Username login still available

**Quick Test - Quick Login:**
1. Click "Login as Billing Admin" button
2. Should see "Logged in as Billing Admin" toast
3. Should redirect to `/settings/billing`
4. Should see limited menu items:
   - Dashboard → Executive Dashboard
   - Compliance → Financials
   - Compliance → Healthcare
   - Billing (in header actions)
   - Profile (in user dropdown)
5. Should NOT see:
   - Operational Dashboard
   - Accessibility tools
   - Reports
   - Connectors
   - Workforce Compliance

**Profile Check:**
```
Header should show:
[R | Ravikant     | ▼]
    | Billing Admin|
```

---

### 🎯 Test 3: Main Admin Login Page
**URL:** `/login/admin`

**What to Check:**
- [ ] Page loads successfully
- [ ] See "Main Admin Portal" badge (purple theme)
- [ ] See single "Login as Main Admin" button (purple gradient)
- [ ] See exactly 8 feature cards on right:
  1. Full Dashboard Access
  2. All Accessibility Tools
  3. Complete Compliance Suite
  4. Reports & Analytics
  5. Connector Management
  6. Billing & Subscriptions
  7. User Management
  8. System Administration
- [ ] Each feature card has colored icon
- [ ] Feature cards are scrollable
- [ ] See "← Back to main login" link
- [ ] Microsoft login still available
- [ ] Email/Username login still available

**Quick Test - Quick Login:**
1. Click "Login as Main Admin" button
2. Should see "Logged in as Main Admin" toast
3. Should redirect to `/` (Executive Dashboard)
4. Should see FULL menu with all items:
   - Dashboard → Executive Dashboard
   - Dashboard → Operational Dashboard
   - Accessibility → All Tools (4 items)
   - Compliance → All Pages (3 items)
   - Reports
   - Connectors
   - Billing
   - Settings → Profile
5. Should see ALL menu items available

**Profile Check:**
```
Header should show:
[R | Ravikant   | ▼]
    | Main Admin |
```

---

## Navigation Flow Tests

### Test 4: Navigate Between Login Pages

**From Main Login:**
1. Start at `/login`
2. Click "Main Admin" link at bottom
3. Should go to `/login/admin`
4. Click "← Back to main login"
5. Should return to `/login`
6. Click "Billing Admin" link at bottom
7. Should go to `/login/billing`
8. Click "← Back to main login"
9. Should return to `/login`

✅ **Expected:** Seamless navigation, no errors

---

### Test 5: Direct URL Access

**Test Direct URLs:**
1. Type `/login/billing` in browser
2. Should load Billing Admin page
3. Type `/login/admin` in browser
4. Should load Main Admin page
5. Type `/login` in browser
6. Should load Main Login page
7. Type `/` in browser (when logged out)
8. Should load Main Login page

✅ **Expected:** All URLs accessible, no 404 errors

---

## Role Permission Tests

### Test 6: Billing Admin Permissions

**Login as Billing Admin:**
1. Go to `/login/billing`
2. Click "Login as Billing Admin"
3. Try accessing these URLs:

**Should Work (200 OK):**
- `/` - Redirects to `/settings/billing`
- `/settings/billing` - Full access, can edit
- `/compliance/financials` - View only (read-only banner)
- `/compliance/healthcare` - View only (read-only banner)
- `/settings/profile` - Full access, can edit

**Should Block (Redirect to NoAccessPage):**
- `/dashboard/operational` - No access
- `/tools/website-checker` - No access
- `/tools/manual-testing` - No access
- `/tools/pdf-checker` - No access
- `/tools/accessibility-audit` - No access
- `/reports` - No access
- `/scan-results` - No access
- `/connectors` - No access
- `/compliance/workforce` - No access

✅ **Expected:** Proper access control, clear error messages

---

### Test 7: Main Admin Permissions

**Login as Main Admin:**
1. Go to `/login/admin`
2. Click "Login as Main Admin"
3. Try accessing ALL URLs

**Should Work (Full Access to Everything):**
- `/` - Executive Dashboard
- `/dashboard/operational` - Operational Dashboard
- `/tools/website-checker` - Website Checker
- `/tools/manual-testing` - Manual Testing
- `/tools/pdf-checker` - PDF Checker
- `/tools/accessibility-audit` - Accessibility Audit
- `/compliance/financials` - Full access
- `/compliance/healthcare` - Full access
- `/compliance/workforce` - Full access
- `/reports` - Reports & Analytics
- `/scan-results` - Scan Results
- `/connectors` - Connectors
- `/settings/billing` - Billing
- `/settings/profile` - Profile Settings
- `/permissions` - Permissions Matrix
- `/sitemap` - Sitemap
- `/role-access` - Role Access
- `/docs` - Documentation

✅ **Expected:** Full access to all pages, no restrictions

---

## Visual Regression Tests

### Test 8: Billing Admin Page Design

**Check These Elements:**
1. **Badge:**
   - Text: "Billing Admin Portal"
   - Icon: CreditCard
   - Colors: Green gradient background
   
2. **Quick Login Button:**
   - Text: "Login as Billing Admin"
   - Colors: Green to emerald gradient
   - Icon: CreditCard
   - Hover effect works

3. **Feature Cards (5 total):**
   - Each has colored icon circle
   - Each has title and description
   - Access badges visible (View Only / Full Access)
   - Cards have hover effects

4. **Colors Used:**
   - Blue for Dashboard
   - Green for Billing
   - Purple for Financials
   - Pink for Healthcare
   - Gray for Profile

---

### Test 9: Main Admin Page Design

**Check These Elements:**
1. **Badge:**
   - Text: "Main Admin Portal"
   - Icon: Shield
   - Colors: Purple gradient background

2. **Quick Login Button:**
   - Text: "Login as Main Admin"
   - Colors: Purple gradient
   - Icon: Shield
   - Hover effect works

3. **Feature Cards (8 total):**
   - Scrollable container
   - Each has colored icon circle
   - Each has title and description
   - No access badges (all full access implied)

4. **Colors Used:**
   - Blue for Dashboards
   - Green for Tools
   - Purple for Compliance
   - Orange for Reports
   - Cyan for Connectors
   - Emerald for Billing
   - Pink for User Management
   - Indigo for System Admin

---

## Session Persistence Tests

### Test 10: Login Session Management

**Test Session Storage:**
1. Login as Billing Admin
2. Refresh the page (F5)
3. Should stay logged in
4. Should still be Billing Admin
5. Navigate to another page
6. Refresh again
7. Should still be logged in

**Test Logout:**
1. Click profile dropdown
2. Click "Logout"
3. Should return to `/login`
4. Refresh the page
5. Should NOT auto-login
6. LocalStorage should be cleared

✅ **Expected:** Session persists across refreshes, logout clears session

---

## Mobile Responsiveness Tests

### Test 11: Mobile View (< 768px)

**Main Login:**
- [ ] Two-column layout stacks vertically
- [ ] Logo remains centered
- [ ] Form inputs are full width
- [ ] Role buttons remain visible
- [ ] Grid adjusts to 2 columns

**Billing Admin Login:**
- [ ] Two-column layout stacks vertically
- [ ] Feature cards stack nicely
- [ ] Quick login button is full width
- [ ] All text is readable

**Main Admin Login:**
- [ ] Two-column layout stacks vertically
- [ ] Feature cards scroll if needed
- [ ] Quick login button is full width
- [ ] 8 feature cards remain accessible

---

## Browser Compatibility Tests

### Test 12: Cross-Browser Testing

Test in:
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)

**Check:**
- Page loads correctly
- Gradients render properly
- Buttons work
- Navigation works
- Sessions persist

---

## Accessibility Tests

### Test 13: Keyboard Navigation

**Test Tab Order:**
1. Tab through main login page
2. Should reach all interactive elements
3. Tab through billing login page
4. Should reach all buttons and links
5. Tab through admin login page
6. Should reach all buttons and links

**Test Enter Key:**
1. Tab to quick login button
2. Press Enter
3. Should trigger login

✅ **Expected:** Full keyboard accessibility

---

### Test 14: Screen Reader Testing

**With Screen Reader Enabled:**
1. Navigate to each login page
2. Listen to page structure
3. Verify headings are announced
4. Verify button labels are clear
5. Verify badge text is read
6. Verify feature descriptions are read

✅ **Expected:** Logical reading order, clear labels

---

## Error Handling Tests

### Test 15: Invalid URLs

**Try These URLs:**
1. `/login/invalid` - Should redirect to main login
2. `/login/` - Should work (main login)
3. `/login/billing/extra` - Should 404 or redirect
4. `/login/admin/extra` - Should 404 or redirect

---

### Test 16: Missing Data

**Edge Cases:**
1. Clear localStorage
2. Try to access protected page
3. Should redirect to login
4. Login with quick button
5. Should set proper session data

---

## Performance Tests

### Test 17: Page Load Speed

**Measure Load Times:**
- Main login: Should load < 2 seconds
- Billing login: Should load < 2 seconds
- Admin login: Should load < 2 seconds

**Check Network:**
- No unnecessary API calls
- Images load properly
- No console errors

---

## Final Checklist

### ✅ All Login Pages Working
- [ ] Main Login (`/login`)
- [ ] Billing Admin Login (`/login/billing`)
- [ ] Main Admin Login (`/login/admin`)

### ✅ Navigation Working
- [ ] Can navigate between login pages
- [ ] Back links work
- [ ] Direct URLs work
- [ ] Browser back button works

### ✅ Authentication Working
- [ ] Quick login works for each role
- [ ] Microsoft login still works
- [ ] OTP login still works
- [ ] Sessions persist
- [ ] Logout clears session

### ✅ Permissions Working
- [ ] Billing Admin sees limited menu
- [ ] Main Admin sees full menu
- [ ] Unauthorized access blocked
- [ ] Redirects work correctly

### ✅ UI/UX Working
- [ ] Themes correct (green/purple)
- [ ] Badges display correctly
- [ ] Feature cards render properly
- [ ] Access badges show correctly
- [ ] Mobile responsive
- [ ] Dark mode works

### ✅ Profile Header Working
- [ ] Shows user's first name
- [ ] Shows correct role name
- [ ] Shows avatar with initial
- [ ] Dropdown works
- [ ] Profile Settings accessible
- [ ] Logout accessible

---

## Bug Report Template

If you find issues, report them like this:

```
**Page:** [Main Login / Billing Login / Admin Login]
**Issue:** [Describe the problem]
**Steps to Reproduce:**
1. 
2. 
3. 

**Expected:** [What should happen]
**Actual:** [What actually happens]
**Browser:** [Chrome/Firefox/Safari/Edge]
**Screenshot:** [If applicable]
```

---

## Success Criteria

✅ All 3 login pages load without errors
✅ Quick demo login works for each role
✅ Menu visibility is correct per role
✅ Navigation between pages works
✅ Sessions persist correctly
✅ Mobile responsive
✅ Keyboard accessible
✅ No console errors
✅ Performance is good (<2s load)
✅ Professional appearance

---

**Happy Testing! 🧪**
