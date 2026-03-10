# Quick Role Testing Guide 🧪

## How to Test Each Role

### 1. Login Page
- Open the app → You'll see the new **two-column login page**
- **Left side**: Traditional login
- **Right side**: 7 colorful role buttons

---

## 🟣 Org Admin (Full Access)

### Login
Click **"Org Admin"** button (purple with shield icon)

### What You Should See
**Menu Items**:
- ✅ Dashboard (both A and B)
- ✅ Compliance (all 3 pages)
- ✅ Accessibility (all 3 tools)
- ✅ Connectors
- ✅ Reports
- ✅ Billing
- ✅ Permissions
- ✅ Sitemap
- ✅ Features
- ✅ Docs

**No Restrictions**: Everything is accessible

**Landing Page**: Dashboard A (Executive)

---

## 🟢 Billing Admin (Limited Access)

### Login
Click **"Billing Admin"** button (green with credit card icon)

### What You Should See
**Menu Items**:
- ✅ Dashboard → only Dashboard A (with "View Only" badge)
- ✅ Billing (no badge = full access)
- ✅ Permissions (with "View Only" badge)
- ✅ Sitemap (with "View Only" badge)
- ✅ Features (with "View Only" badge)
- ✅ Docs

**Hidden Items** (should NOT see):
- ❌ Dashboard B
- ❌ Compliance dropdown
- ❌ Accessibility dropdown
- ❌ Connectors
- ❌ Reports

**Landing Page**: Billing page (`/settings/billing`)

### Test These
1. Navigate to Dashboard A → Should see **amber banner** saying "Read-only access"
2. Try URL `/dashboard/operational` → Should redirect to "No Access" page
3. Try URL `/reports` → Should redirect to "No Access" page
4. Check Billing page → Should have full access (no banner)

---

## 🔵 Team Lead (Broad Access)

### Login
Click **"Team Lead"** button (blue with users icon)

### What You Should See
**Menu Items**:
- ✅ Dashboard (both A and B, full access)
- ✅ Compliance (all 3, full access)
- ✅ Accessibility (all 3, full access)
- ✅ Connectors (with "View Only" badge)
- ✅ Reports (full access)
- ✅ Permissions (with "View Only" badge)
- ✅ Sitemap, Features, Docs

**Hidden Items**:
- ❌ Billing

**Landing Page**: Dashboard A

---

## 🟠 Team Member (Limited)

### Login
Click **"Team Member"** button (orange with user icon)

### What You Should See
**Menu Items**:
- ✅ Dashboard A (with "View Only" badge)
- ✅ Dashboard B (with "View Only" badge)
- ✅ Compliance → all 3 (with "View Only" badges)
- ✅ Accessibility → all 3 (full access, no badges)
- ✅ Reports (with "View Only" badge)
- ✅ Docs

**Hidden Items**:
- ❌ Connectors
- ❌ Billing
- ❌ Permissions
- ❌ Sitemap
- ❌ Features

**Landing Page**: Dashboard A

### Test These
1. Navigate to Dashboard A → Should see **amber banner**
2. Navigate to Dashboard B → Should see **amber banner**
3. Tools (Website/Manual/PDF Check) → Should have full access (no banner)

---

## 🟣 Compliance Officer (Compliance Focus)

### Login
Click **"Compliance Officer"** button (indigo with shield-check icon)

### What You Should See
**Menu Items**:
- ✅ Dashboard (both A and B, full access)
- ✅ Compliance (all 3, full access)
- ✅ Accessibility (all 3, full access)
- ✅ Connectors (with "View Only" badge)
- ✅ Reports (full access)
- ✅ Permissions, Sitemap, Features, Docs

**Hidden Items**:
- ❌ Billing

**Landing Page**: Dashboard A

---

## 🔵 Auditor (Read-Heavy)

### Login
Click **"Auditor"** button (teal with eye icon)

### What You Should See
**Menu Items**:
- ✅ Dashboard A (with "View Only" badge)
- ✅ Dashboard B (with "View Only" badge)
- ✅ Compliance (all 3, full access)
- ✅ Accessibility → only Website Check and PDF Check (both with "View Only" badges)
  - ❌ Manual Check hidden
- ✅ Reports (full access)
- ✅ Permissions, Sitemap, Features, Docs

**Hidden Items**:
- ❌ Manual Testing (in Accessibility dropdown)
- ❌ Connectors
- ❌ Billing

**Landing Page**: Reports page

### Test These
1. Check Accessibility dropdown → Should only see 2 items (Website & PDF)
2. Both should have "View Only" badges
3. Manual Testing should be completely hidden

---

## ⚫ Developer (Technical Focus)

### Login
Click **"Developer"** button (gray with code icon)

### What You Should See
**Menu Items**:
- ✅ Dashboard A (with "View Only" badge)
- ✅ Dashboard B (full access)
- ✅ Accessibility (all 3, full access)
- ✅ Connectors (full access)
- ✅ Docs

**Hidden Items**:
- ❌ Compliance dropdown
- ❌ Reports
- ❌ Billing
- ❌ Permissions
- ❌ Sitemap
- ❌ Features

**Landing Page**: Dashboard B (Operational)

---

## 🎯 Quick Test Scenarios

### Scenario 1: Menu Visibility
1. Login as **Billing Admin**
2. Count menu items → Should see 6 items (Dashboard, Billing, Permissions, Sitemap, Features, Docs)
3. Open Dashboard dropdown → Should only see "Dashboard A (Executive)" with badge

### Scenario 2: View-Only Badges
1. Login as **Team Member**
2. Check all menu items
3. Should see "View Only" badges on: Dashboard A, Dashboard B, all Compliance items, Reports

### Scenario 3: Read-Only Banner
1. Login as **Auditor**
2. Navigate to Dashboard A
3. Should see amber banner at top: "You have view-only access to this dashboard..."

### Scenario 4: Access Denied
1. Login as **Billing Admin**
2. Manually type URL: `/dashboard/operational`
3. Should redirect to "No Access" page

### Scenario 5: Responsive Design
1. Login as **any role**
2. Resize browser to mobile width
3. Open hamburger menu
4. Should see same filtering as desktop (hidden items stay hidden)

---

## 🐛 Common Issues to Check

### Issue: "View Only" badge not showing
- **Check**: Is the user's access level actually "view"?
- **Fix**: Verify `/lib/role-permissions.ts` has correct access level for that route

### Issue: Menu item showing when it shouldn't
- **Check**: Is `shouldShowInHeader()` wrapping the item?
- **Fix**: Add conditional wrapper around menu item

### Issue: Dropdown showing but empty
- **Check**: Are all child items hidden?
- **Fix**: Dropdown should hide if no children have access

### Issue: Banner not showing on page
- **Check**: Is component checking `permissions.isReadOnly`?
- **Fix**: Add permission check and `<ReadOnlyBanner />` component

---

## 📸 Screenshot Checklist

For each role, capture:
1. **Login page** with role button highlighted
2. **Desktop menu** showing visible items
3. **Dashboard A** with or without read-only banner
4. **Mobile menu** showing same filtering
5. **Any unique landing page** (e.g., Billing Admin → Billing Page)

---

## ✅ Final Verification

Test these for EVERY role:

- [ ] Login button works and logs in correctly
- [ ] Lands on correct default page
- [ ] Menu shows only allowed items
- [ ] "View Only" badges appear where expected
- [ ] Hidden items are truly hidden (not just disabled)
- [ ] Dropdowns hide when all children hidden
- [ ] Read-only banners show on view-only pages
- [ ] Direct URL access to forbidden pages redirects
- [ ] Mobile menu matches desktop menu
- [ ] Dark mode works (badges and banners visible)
- [ ] Can navigate to all allowed pages
- [ ] Cannot navigate to forbidden pages

---

## 🎨 Visual Reference

### Expected Badge Colors
- **View Only**: Amber/Yellow (`bg-amber-100 text-amber-800`)
- **PRO**: Orange (`bg-action-orange/10 text-action-orange`)

### Expected Banner Style
- Background: Light amber (`bg-amber-50`)
- Border: Amber (`border-amber-500`)
- Icon: Eye icon in amber color
- Title: "Read-Only Access"

---

## 🔄 Role Switching

To test multiple roles quickly:
1. Logout (profile menu → Logout)
2. You'll return to login page
3. Click different role button
4. Instantly logged in as new role
5. Menu updates automatically

**No need to refresh page!** The menu dynamically updates based on the logged-in role.

---

## 📝 Notes

- All role accounts use `{role}@ablefield.com` format
- Sessions are stored in `localStorage`
- Role information visible in profile dropdown
- Menu filtering is real-time (no page refresh needed)

---

**Happy Testing!** 🚀

If you find any issues, check `/lib/role-permissions.ts` first - that's where all the permission rules are defined.
