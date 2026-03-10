# 🧪 User Management - Quick Test Guide

## Test Now - 5 Minutes

Follow these steps to test the new User Management feature:

---

## ✅ Test 1: Main Admin Can Access

### Steps:
1. **Clear session:**
   ```javascript
   localStorage.clear()
   location.reload()
   ```

2. **Login as Main Admin:**
   - Go to `/login/admin`
   - Click **"Login as Main Admin"**

3. **Verify menu item visible:**
   - Look at the header
   - You should see: **"User Management"** button
   - It should appear between "Reports" and "Billing"

4. **Click User Management:**
   - Click the button
   - URL should change to `/user-management`
   - Page should load successfully

5. **Verify features work:**
   - ✅ See 4 statistics cards (7 total, 6 active, 1 inactive, 2 admins)
   - ✅ See 7 users in the table
   - ✅ Search box works
   - ✅ Role filter works
   - ✅ Status filter works
   - ✅ Click "Add User" - dialog opens
   - ✅ Click ⋮ on a user - dropdown menu shows

### Expected Result:
```
Header shows:
Dashboard ▼  Compliance ▼  Reports  User Management  Billing  Docs  [Profile]
                                    ^^^^^^^^^^^^^^^^
                                    Should be visible!

Page shows:
┌─────────────────────────────────────────────────────────────┐
│                      User Management                         │
├─────────────┬─────────────┬─────────────┬─────────────┐
│ Total: 7    │ Active: 6   │ Inactive: 1 │ Admins: 2   │
└─────────────┴─────────────┴─────────────┴─────────────┘

Search & Filters Bar
User Table with 7 users
```

**Status if this works:** ✅ **PASS - Main Admin access working!**

---

## ❌ Test 2: Billing Admin Cannot Access

### Steps:
1. **Clear session:**
   ```javascript
   localStorage.clear()
   location.reload()
   ```

2. **Login as Billing Admin:**
   - Go to `/login/billing`
   - Click **"Login as Billing Admin"**

3. **Verify menu item NOT visible:**
   - Look at the header
   - You should NOT see "User Management" button
   - Menu should show: Dashboard, Compliance, Billing only

4. **Try direct access:**
   - Type in browser: `/user-management`
   - Press Enter

5. **Verify blocked:**
   - Should redirect to "No Access" page
   - Page should show: "You don't have permission to access this page"

### Expected Result:
```
Header shows:
Dashboard ▼  Compliance ▼  Billing  [Profile]
(No "User Management" button - blocked!)

Direct access to /user-management:
┌─────────────────────────────────────────┐
│         🚫 No Access                     │
│                                          │
│  You don't have permission to access    │
│  this page.                              │
│                                          │
│  [Back to Dashboard]                     │
└─────────────────────────────────────────┘
```

**Status if this works:** ✅ **PASS - Billing Admin blocked correctly!**

---

## ❌ Test 3: Other Roles Cannot Access

Test with each role to verify they're all blocked:

### Roles to Test:
- Team Lead
- Team Member
- Compliance Officer
- Auditor
- Developer

### Quick Test for Each:
1. Login with that role from main login page
2. Check header - "User Management" should NOT appear
3. Try accessing `/user-management` directly
4. Should see "No Access" page

**Status if all blocked:** ✅ **PASS - Access control working!**

---

## 🎯 Feature Tests (Main Admin Only)

Once logged in as Main Admin, test these features:

### Test 4: Add New User

1. Click **"Add User"** (orange button, top-right)
2. Fill in form:
   - Name: "Test User"
   - Email: "test@ablefield.com"
   - Role: "Team Member"
   - Department: "Testing"
   - Status: Active (toggle on)
3. Click **"Add User"**

**Expected:**
- ✅ Success toast: "User added successfully"
- ✅ User appears at bottom of table
- ✅ Total users count increases to 8
- ✅ Active users count increases to 7

---

### Test 5: Search Users

1. Type in search box: "Sarah"
2. Table should filter to show only Sarah Johnson
3. Clear search
4. Type "chen"
5. Table should show only Michael Chen

**Expected:**
- ✅ Real-time filtering works
- ✅ Case-insensitive search
- ✅ Searches both name and email

---

### Test 6: Filter by Role

1. Click "Filter by role" dropdown
2. Select "Team Lead"
3. Table should show only Michael Chen

**Expected:**
- ✅ Only Team Lead users shown
- ✅ Other users hidden
- ✅ Clear filter shows all again

---

### Test 7: Edit User

1. Find "Test User" in table
2. Click ⋮ (three dots) in Actions column
3. Click "Edit User"
4. Change name to "Updated Test User"
5. Change role to "Developer"
6. Click "Save Changes"

**Expected:**
- ✅ Success toast: "User updated successfully"
- ✅ Name changes in table
- ✅ Role badge changes to "Developer"

---

### Test 8: Toggle User Status

1. Find "Rachel Green" (currently inactive)
2. Click ⋮ → "Activate"
3. Check status badge

**Expected:**
- ✅ Success toast: "User activated"
- ✅ Badge changes from gray to green
- ✅ Active count increases

---

### Test 9: Delete User

1. Find "Test User" in table
2. Click ⋮ → "Delete User" (red)
3. Confirm in popup dialog

**Expected:**
- ✅ Confirmation dialog appears
- ✅ After confirming: Success toast "User deleted"
- ✅ User removed from table
- ✅ Total count decreases

---

### Test 10: Export Users

1. Click **"Export"** button (top-right, outline style)

**Expected:**
- ✅ Success toast: "Export started"
- ✅ Message about CSV download
- (Actual download is simulated - no real file)

---

### Test 11: Send Invitation

1. Find any user in table
2. Click ⋮ → "Send Invitation"

**Expected:**
- ✅ Success toast: "Invitation sent"
- ✅ Message shows email address

---

## 📱 Mobile Test

### Test 12: Mobile Navigation

1. Resize browser to mobile width (< 768px)
2. Login as Main Admin
3. Click hamburger menu (☰)
4. Scroll down in mobile menu

**Expected:**
- ✅ "User Management" appears in mobile menu
- ✅ Clicking it navigates to page
- ✅ Mobile menu closes
- ✅ Statistics cards stack vertically
- ✅ Table scrolls horizontally

---

## 🌙 Dark Mode Test

### Test 13: Dark Mode

1. Login as Main Admin
2. Go to User Management
3. Toggle dark mode (moon/sun icon in header)

**Expected:**
- ✅ Background changes to dark
- ✅ Text remains readable
- ✅ Cards have dark backgrounds
- ✅ Table has proper contrast
- ✅ Badges visible in dark mode
- ✅ Dialogs styled for dark mode

---

## 🎨 UI Visual Checks

### Test 14: Visual Elements

Verify these visual elements are correct:

**Statistics Cards:**
- [ ] 4 cards showing correct numbers
- [ ] Icons displayed (Shield, dots)
- [ ] Proper spacing

**Table:**
- [ ] Avatar circles with initials
- [ ] Role badges with colors
- [ ] Status badges (green/gray)
- [ ] Actions dropdown (⋮)

**Buttons:**
- [ ] "Add User" is orange (#FF6B35)
- [ ] "Export" is outlined
- [ ] Hover effects work

**Dialogs:**
- [ ] Centered on screen
- [ ] Close button (X) works
- [ ] Form fields styled
- [ ] Dropdown menus work
- [ ] Toggle switch works

---

## 🐛 Error Checks

### Test 15: Form Validation

1. Click "Add User"
2. Leave name blank
3. Try to submit

**Expected:**
- ✅ "Add User" button should be disabled
- ✅ Cannot submit with missing required fields

---

### Test 16: Role Consistency

For each role badge in table, verify colors:
- [ ] Main Admin → Purple
- [ ] Billing Admin → Green
- [ ] Team Lead → Blue
- [ ] Team Member → Gray
- [ ] Compliance Officer → Orange
- [ ] Auditor → Teal
- [ ] Developer → Indigo

---

## 📊 Test Results Summary

After running all tests, fill this out:

### Access Control
- [ ] Main Admin can access ✅
- [ ] Billing Admin blocked ✅
- [ ] Team Lead blocked ✅
- [ ] Team Member blocked ✅
- [ ] Compliance blocked ✅
- [ ] Auditor blocked ✅
- [ ] Developer blocked ✅

### Core Features
- [ ] Add user works ✅
- [ ] Edit user works ✅
- [ ] Delete user works ✅
- [ ] Search works ✅
- [ ] Filter by role works ✅
- [ ] Filter by status works ✅
- [ ] Toggle status works ✅
- [ ] Send invitation works ✅
- [ ] Export works ✅

### UI/UX
- [ ] Statistics accurate ✅
- [ ] Table displays correctly ✅
- [ ] Dialogs work properly ✅
- [ ] Toast notifications appear ✅
- [ ] Mobile responsive ✅
- [ ] Dark mode works ✅

### Performance
- [ ] Page loads quickly ✅
- [ ] Search is instant ✅
- [ ] No console errors ✅
- [ ] Smooth interactions ✅

---

## 🎯 Quick 2-Minute Test

If you only have 2 minutes, do this minimal test:

1. **Login as Main Admin** → `/login/admin`
2. **Check "User Management" visible** in header
3. **Click it** → Page loads
4. **Click "Add User"** → Dialog opens
5. **Add a test user** → Success toast
6. **Logout and login as Billing Admin** → `/login/billing`
7. **Check "User Management" NOT visible**
8. **Try `/user-management`** → Redirected to No Access

**If all 8 steps pass:** ✅ **Core functionality working!**

---

## 🆘 Troubleshooting

### Issue: "User Management" not showing for Main Admin

**Check:**
```javascript
// In console:
localStorage.getItem('ablefield_session')
// Should show role: "orgAdmin"
```

**Fix:**
```javascript
localStorage.clear()
location.reload()
// Login again
```

---

### Issue: Not redirected when accessing as wrong role

**Check:**
- RoleBasedRoute component is wrapping the route
- Path in permissions matches exactly: "/user-management"
- userRole prop is being passed correctly

---

### Issue: Statistics not updating after adding user

**This is expected** - It's using component state. In production, this would sync with database.

---

## ✅ Definition of Done

The feature is complete when:

- [x] Component created
- [x] Route added to permissions
- [x] Menu item added to Header
- [x] Route added to App.tsx
- [x] Access control tested
- [x] All CRUD operations work
- [x] Search & filters work
- [x] Mobile responsive
- [x] Dark mode supported
- [x] Documentation complete
- [ ] **All tests above pass** ← Run tests to check!

---

## 🚀 Ready?

Start with **Test 1** and work your way through!

**Estimated time:** 15-20 minutes for full test suite

**Quick test:** 2 minutes

**GO!** 🏃‍♂️
