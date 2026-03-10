# Debug Guide: Billing Admin Menu Issue

## 🔍 How to Debug

### Step 1: Open Browser Console
1. Press `F12` (or right-click → Inspect)
2. Click "Console" tab
3. Keep it open while testing

### Step 2: Clear Everything and Start Fresh
```javascript
// Run this in console:
localStorage.clear()
sessionStorage.clear()
location.reload()
```

### Step 3: Login as Billing Admin
1. Navigate to `/login/billing`
2. Click "Login as Billing Admin"
3. **Watch the console logs**

### Step 4: Check Console Output
You should see logs like:
```
Header: Setting role from prop: billingAdmin
🔍 Header Debug: {
  initialRole: "billingAdmin",
  currentRole: "billingAdmin",
  userName: "Billing Admin",
  dashboardVisible: true,        ← Executive dashboard (should be true)
  operationalVisible: false,     ← Operational (should be false)
  reportsVisible: false,         ← Reports (should be false)
  docsVisible: false            ← Docs (should be false)
}
```

## ✅ Expected Console Output for Billing Admin

```javascript
{
  initialRole: "billingAdmin",
  currentRole: "billingAdmin",
  userName: "Billing Admin",
  dashboardVisible: true,        // ✅ Can view Executive
  operationalVisible: false,     // ❌ No Operational
  reportsVisible: false,         // ❌ No Reports
  docsVisible: false            // ❌ No Docs
}
```

## ❌ If You See Wrong Values

### Problem 1: currentRole is "orgAdmin" instead of "billingAdmin"
**This means the role isn't being passed correctly**

**Solution:**
```javascript
// Check localStorage in console:
JSON.parse(localStorage.getItem('ablefield_session'))

// Should show:
{
  role: "billingAdmin",  // ← Should be billingAdmin
  username: "Billing Admin",
  email: "billingAdmin@ablefield.com",
  ...
}
```

If it shows `role: "orgAdmin"`, the login isn't setting the role correctly.

---

### Problem 2: All *Visible values are true
**This means the permission checks aren't working**

**Check:**
1. Is `currentRole` correct in the debug log?
2. If yes, then there's a bug in `shouldShowInHeader()`

**Test in console:**
```javascript
// Import the function (won't work in console, but you can check the file)
// Check /lib/role-permissions.ts

// Manually test:
const role = "billingAdmin";
const reports = "/reports";

// Check the permissions array - billingAdmin should have "no" for reports
```

---

### Problem 3: Menu items still showing even though *Visible is false
**This means the JSX rendering isn't respecting the checks**

**Look for:**
- Menu items without `shouldShowInHeader()` check
- Hardcoded menu items
- Conditional rendering bugs

---

## 🧪 Manual Permission Tests

Run these in your browser console after logging in as Billing Admin:

```javascript
// Get current session
const session = JSON.parse(localStorage.getItem('ablefield_session'));
console.log("Current role:", session.role);

// Expected: "billingAdmin"
```

```javascript
// Test individual route permissions
// (You'll need to open the permission file to see the matrix)

// For billingAdmin, these should be:
// "/" (Executive Dashboard) → "view"
// "/dashboard/operational" → "no"
// "/reports" → "no"
// "/docs" → "no"
// "/tools/website-checker" → "no"
// "/compliance/financials" → "view"
// "/compliance/healthcare" → "view"
// "/compliance/workforce" → "no"
// "/settings/billing" → "full"
```

---

## 📸 What to Screenshot

If the issue persists, take screenshots of:

1. **Console logs** showing the debug output
2. **Header menu** showing all visible items
3. **localStorage** content:
   ```javascript
   localStorage.getItem('ablefield_session')
   ```
4. **Network tab** showing the login request/response

---

## 🔧 Quick Fixes to Try

### Fix 1: Force Role Update
```javascript
// In browser console:
const session = JSON.parse(localStorage.getItem('ablefield_session'));
session.role = 'billingAdmin';
localStorage.setItem('ablefield_session', JSON.stringify(session));
location.reload();
```

### Fix 2: Check Role Prop
The App.tsx passes `userRole={userRole}` to Header.
Check if the state is actually "billingAdmin":

In `App.tsx`, the `handleQuickRoleLogin` should set:
```javascript
setUserRole(role);  // role should be "billingAdmin"
```

### Fix 3: Verify Permission File
Check `/lib/role-permissions.ts` line 28:
```typescript
{ path: "/reports", access: { 
  orgAdmin: "full", 
  billingAdmin: "no",  // ← Must be "no"
  ...
}}
```

---

## 🎯 Root Cause Analysis

The issue is likely one of these:

### A. Role Not Being Set
- `handleQuickRoleLogin` is called with wrong parameter
- State update isn't happening
- localStorage isn't being written

**Check:** Console log in `App.tsx` at line 141:
```javascript
console.log("Setting userRole to:", role);
setUserRole(role);
```

### B. Role Not Being Read
- Header isn't receiving the prop
- Header is ignoring the prop
- Header is reverting to default "orgAdmin"

**Check:** Console log in Header shows currentRole

### C. Permission Check Not Working
- `shouldShowInHeader()` function has a bug
- Route matching isn't working
- Permission matrix is wrong

**Check:** Console log shows *Visible values

---

## 🚨 Emergency Workaround

If nothing works, here's a temporary fix to verify the UI:

1. Open `/lib/role-permissions.ts`
2. Temporarily change line 13 to set everyone as billingAdmin:
   ```typescript
   // TEMPORARY - REMOVE AFTER TESTING
   export function shouldShowInHeader(path: string, role: UserRole): boolean {
     const access = getRouteAccess(path, "billingAdmin" as UserRole);  // Force billingAdmin
     return access !== "no";
   }
   ```
3. Refresh page
4. ALL users will now see Billing Admin menu
5. **IMPORTANT:** Remove this after testing!

---

## ✅ Success Indicators

You know it's working when:

1. ✅ Console shows `currentRole: "billingAdmin"`
2. ✅ Console shows `operationalVisible: false`
3. ✅ Console shows `reportsVisible: false`
4. ✅ Console shows `docsVisible: false`
5. ✅ Menu only shows 3 items: Dashboard, Compliance, Billing
6. ✅ Dashboard dropdown only shows "Executive"
7. ✅ No Accessibility, Reports, Connectors, or Docs buttons

---

## 📞 Next Steps

1. **Clear cache and try again**
2. **Check console logs** - Share the debug output
3. **Verify localStorage** - Share the session object
4. **Test with different roles** - Does orgAdmin show everything?
5. **Hard refresh** - Ctrl+Shift+R or Cmd+Shift+R

---

## 🆘 If Still Broken

Share these details:

```
1. Console debug output (the 🔍 Header Debug log)
2. localStorage.getItem('ablefield_session')
3. Which menu items are visible
4. Screenshot of header menu
5. Browser and version
```

Then we can pinpoint the exact issue!
