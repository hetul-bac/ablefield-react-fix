# Visual Testing Guide - Admin Features

## 🎯 Quick Test Scenarios

Follow these visual guides to test all new admin features.

---

## Test 1: Seat Usage Card

### What to Look For
```
Navigate to: /admin/users

✅ Seat Usage Card should appear at the TOP of the page:

┌─────────────────────────────────────────────────────────┐
│ 💳 Seat Usage                       Badge: [12 Available]│
│ 38 of 50 seats used                                     │
│ ████████████████░░░░░░░░░░ (Progress Bar - Green/Orange)│
│                                                          │
│ Licensed Seats: 33        Trial Seats: 5                │
│                                                          │
│ [💳 Manage Seats in Billing] ← Button (teal background)│
└─────────────────────────────────────────────────────────┘

Then: 4 Statistics Cards (Total, Active, Inactive, Admin)
```

### Test Actions
1. ✅ **See** the seat usage card
2. ✅ **Verify** progress bar shows percentage
3. ✅ **Check** badge color (green if >20% available, orange if 10-20%, red if 0%)
4. ✅ **Click** "Manage Seats in Billing" → Should navigate to `/billing`

---

## Test 2: Add User with Team Assignment

### What to Look For
```
Action: Click "Add User" button (teal, top right)

✅ Dialog should open with this structure:

┌─────────────────────────────────────────────┐
│ Add New User                         [X]    │
│ Create a new user account...               │
├─────────────────────────────────────────────┤
│                                             │
│ Full Name:     [_______________]            │
│ Email Address: [_______________]            │
│ Username:      [_______________]            │
│ Role:          [Team Member ▼]              │
│                                             │
│ Teams (Optional): ← NEW SECTION             │
│   ☐ Healthcare Compliance                   │
│   ☐ Financial Services                      │
│   ☐ Engineering Team                        │
│   ☐ Product Team                            │
│   0 team(s) selected ← Counter              │
│                                             │
│ Active Status: [Toggle ON/OFF]              │
│                                             │
│ [Cancel]              [Add User] ← Teal btn│
└─────────────────────────────────────────────┘
```

### Test Actions
1. ✅ **Click** "Add User"
2. ✅ **Scroll** to Teams section
3. ✅ **Check** a few team checkboxes
4. ✅ **Verify** counter updates (e.g., "2 team(s) selected")
5. ✅ **Fill** required fields (Name, Email, Username)
6. ✅ **Click** "Add User"
7. ✅ **See** success toast: "User added successfully"

---

## Test 3: Bulk Actions Mode

### What to Look For
```
Initial State - Search/Filter bar:
[🔍 Search...]  [Filter by role ▼]  [Filter by status ▼]  [Bulk Actions]
                                                            ↑ Outline button

After clicking "Bulk Actions":
[🔍 Search...]  [Filter by role ▼]  [Filter by status ▼]  [Cancel Bulk]
                                                            ↑ Teal button

Table Header Changes:
┌──────────────────────────────────────────────────────┐
│ BEFORE:                                              │
│ | User | Username | Role | Status | Created | Actions│
│                                                      │
│ AFTER (Bulk Mode):                                   │
│ |☑| User | Username | Role | Status | Created | Actions│
│  ↑ Checkbox column appears!                          │
└──────────────────────────────────────────────────────┘

Bulk Action Bar (appears when users selected):
┌──────────────────────────────────────────────────────┐
│ 3 user(s) selected                                   │
│ [Assign role ▼]  [Assign to team ▼]  [Deactivate]  │
│ [Clear Selection]                                    │
└──────────────────────────────────────────────────────┘
↑ Blue background (bg-blue-50)
```

### Test Actions
1. ✅ **Click** "Bulk Actions" button
2. ✅ **Verify** button changes to "Cancel Bulk" (teal)
3. ✅ **Verify** checkbox column appears in table
4. ✅ **Check** a few user checkboxes
5. ✅ **Verify** blue action bar appears with count
6. ✅ **Select** "Assign role" → Choose "Team Lead"
7. ✅ **See** toast: "Bulk role update completed"
8. ✅ **Verify** selected users now show "Team Lead" badge
9. ✅ **Click** "Cancel Bulk" → Exit bulk mode

---

## Test 4: Seat Limit Enforcement

### What to Look For
```
When trying to add user with FULL seats:

Toast appears (top right):
┌─────────────────────────────────────────┐
│ ❌ Seat limit reached                   │
│ You've used all 50 seats. Please       │
│ purchase additional seats.              │
│                                         │
│ [Upgrade] ← Orange button (action color)│
└─────────────────────────────────────────┘
```

### Test Actions (Mock Full Seats)
To test, temporarily modify mock data:
```typescript
// In UserManagementPage.tsx, change:
const mockSeatQuota = {
  total: 7,  // Set to current user count
  used: 7,
  available: 0,
  trialSeats: 0,
};
```

1. ✅ **Verify** seat usage shows 0 available (red badge)
2. ✅ **Verify** red alert appears: "All seats are in use..."
3. ✅ **Click** "Add User"
4. ✅ **Fill** form and click "Add User"
5. ✅ **See** error toast with "Upgrade" button
6. ✅ **Click** "Upgrade" → Navigate to `/billing`

---

## Test 5: Team Management - Statistics

### What to Look For
```
Navigate to: /admin/teams

Top Section - 4 Statistics Cards:
┌──────────┬──────────┬──────────┬──────────┐
│ Total    │ Active   │ Archived │ Total    │
│ Teams    │ Teams    │ Teams    │ Members  │
│          │          │          │          │
│    3     │    3     │    0     │    8     │
│ 👥 Icon  │ 🏢 Icon  │ 📦 Icon  │ 👤 Icon  │
│ Teal bg  │ Green bg │ Gray bg  │ Purple bg│
└──────────┴──────────┴──────────┴──────────┘
```

### Test Actions
1. ✅ **Navigate** to `/admin/teams`
2. ✅ **Verify** 4 statistic cards appear
3. ✅ **Verify** icons have colored backgrounds
4. ✅ **Verify** numbers match team data

---

## Test 6: Team Management - Team Cards

### What to Look For
```
Team Grid (below statistics):

┌──────────────────────────────────┐  ┌──────────────────────────────────┐
│ Healthcare Compliance      [⋮]  │  │ Financial Services         [⋮]  │
│ HIPAA and healthcare...          │  │ Banking and financial...         │
│                                  │  │                                  │
│ 🛡️ Lead: Michael Chen           │  │ 🛡️ Lead: Lisa Anderson          │
│ 👥 3 members / 10 max            │  │ 👥 3 members                     │
│                                  │  │                                  │
│ [Team Dashboard] ← Badge         │  │ [Personal Dashboards]            │
│                                  │  │                                  │
│ [View Members]      [✏️]         │  │ [View Members]      [✏️]         │
└──────────────────────────────────┘  └──────────────────────────────────┘
```

### Test Actions
1. ✅ **Verify** teams display in grid (3 columns on desktop)
2. ✅ **Verify** each card shows:
   - Team name (heading)
   - Description (gray text)
   - Lead with shield icon
   - Member count
   - Visibility badge
   - Action buttons
3. ✅ **Click** dropdown menu (⋮) → See options
4. ✅ **Hover** cards → See shadow effect

---

## Test 7: Create Team Dialog

### What to Look For
```
Action: Click "Create Team" button (teal, top right)

✅ Large dialog should open:

┌─────────────────────────────────────────────────┐
│ Create New Team                          [X]    │
│ Set up a new team with members...              │
├─────────────────────────────────────────────────┤
│ (Scrollable content if long)                    │
│                                                 │
│ Team Name *:     [_______________]              │
│ Description:     [_______________]              │
│                  [_______________]              │
│                  [_______________]              │
│ Team Lead:       [Select... ▼]                  │
│ Max Team Size:   [___] (optional)               │
│                                                 │
│ Team Member Visibility Policy:                  │
│ ┌──────────────────────────────────────┐       │
│ │ ○ Personal Dashboard (Option A)      │       │
│ │   Team members can only see their... │       │
│ └──────────────────────────────────────┘       │
│ ┌──────────────────────────────────────┐       │
│ │ ● Team Dashboard (Option B)          │       │
│ │   Team members can see aggregated... │       │
│ └──────────────────────────────────────┘       │
│                                                 │
│ Team Members:                                   │
│ [🔍 Search users...]                            │
│ ┌────────────────────────────────┐             │
│ │ ☑ 👤 Sarah Johnson              │             │
│ │    sarah.johnson@...            │             │
│ │ ☐ 👤 Michael Chen               │             │
│ │    michael.chen@...             │             │
│ │ ☑ 👤 Emily Rodriguez            │             │
│ │    emily.rodriguez@...          │             │
│ └────────────────────────────────┘             │
│ 2 member(s) selected                            │
│                                                 │
│ [Cancel]              [Create Team] ← Teal btn │
└─────────────────────────────────────────────────┘
```

### Test Actions
1. ✅ **Click** "Create Team"
2. ✅ **Enter** team name: "Test Team"
3. ✅ **Enter** description
4. ✅ **Select** team lead from dropdown
5. ✅ **Enter** max members: 10
6. ✅ **Choose** visibility policy (radio button)
7. ✅ **Search** users in member list
8. ✅ **Check** 2-3 users
9. ✅ **Verify** counter updates
10. ✅ **Click** "Create Team"
11. ✅ **See** toast: "Team created successfully"
12. ✅ **Verify** new team appears in grid

---

## Test 8: PRO Feature Navigation

### What to Look For
```
Navigate to: /tools/website-checker/v2

Scroll to: Advanced Options section

Three locked features with PRO badges:
┌─────────────────────────────────────────┐
│ ✨ AI remediation learning      [PRO]  │
│ [Toggle - Disabled] ← Cursor: help     │
└─────────────────────────────────────────┘
       ↓ HOVER
┌─────────────────────────────────────────┐
│ Tooltip appears:                        │
│                                         │
│ This is a Pro feature. Upgrade your    │
│ plan to unlock AI-powered remediation  │
│ learning.                               │
│                                         │
│ [🎫 Upgrade Plan] ← Orange button      │
└─────────────────────────────────────────┘
```

### Test Actions
1. ✅ **Navigate** to `/tools/website-checker/v2`
2. ✅ **Expand** "Advanced Options" accordion
3. ✅ **Verify** 3 PRO features visible:
   - AI remediation learning
   - Create Jira tickets automatically
   - Agentic AI automation
4. ✅ **Hover** over Jira integration
5. ✅ **Verify** tooltip appears
6. ✅ **Verify** "Upgrade Plan" button (orange)
7. ✅ **Click** "Upgrade Plan"
8. ✅ **Verify** navigation to `/billing` page

---

## Test 9: Search Functionality

### User Search
```
In User Management:
[🔍 Search by name or email...]
         ↓ Type "sarah"
Table updates to show only:
- Sarah Johnson
```

### Team Search
```
In Team Management:
[🔍 Search teams...]
         ↓ Type "health"
Grid updates to show only:
- Healthcare Compliance
```

### Test Actions
1. ✅ **Type** in search box
2. ✅ **Verify** real-time filtering
3. ✅ **Clear** search → All items return
4. ✅ **Type** non-existent term → Empty state

---

## Test 10: Toast Notifications

### What to Look For
```
Toasts appear in TOP RIGHT corner:

Success (Green):
┌─────────────────────────────────┐
│ ✓ User added successfully       │
│ Sarah Johnson has been added... │
└─────────────────────────────────┘

Error (Red):
┌─────────────────────────────────┐
│ ✗ Seat limit reached            │
│ You've used all 50 seats...     │
│ [Upgrade]                       │
└─────────────────────────────────┘
```

### Toast Types to Test
1. ✅ User added successfully
2. ✅ User updated successfully
3. ✅ User deleted
4. ✅ Bulk role update completed
5. ✅ Bulk team assignment completed
6. ✅ Users deactivated
7. ✅ Team created successfully
8. ✅ Team updated successfully
9. ✅ Team archived
10. ✅ Team deleted
11. ✅ Seat limit reached (error)

---

## Test 11: Dark Mode

### What to Look For
```
Switch to Dark Mode (if toggle exists):

All components should have:
- Dark backgrounds (oklch colors)
- Light text (white/gray-300)
- Adjusted borders (gray-800)
- Maintained color accents (teal, orange)

Specific checks:
✅ Seat usage card: dark bg, light text
✅ Statistics cards: dark bg, colored icons
✅ Team cards: dark bg, light text
✅ Dialogs: dark bg, light text
✅ Tables: dark rows, light text
✅ Badges: adjusted for dark mode
✅ Toasts: dark theme
```

---

## Test 12: Responsive Design

### Mobile (< 640px)
```
✅ Statistics: 1 column stack
✅ Team grid: 1 column
✅ Table: Horizontal scroll
✅ Dialogs: Full width
✅ Buttons: Stack vertically
```

### Tablet (640px - 1024px)
```
✅ Statistics: 2 columns
✅ Team grid: 2 columns
✅ Table: Fit width
✅ Dialogs: Medium width
```

### Desktop (> 1024px)
```
✅ Statistics: 4 columns
✅ Team grid: 3 columns
✅ Table: Full width
✅ Dialogs: Max width constraint
```

---

## Quick Checklist

### User Management Page
- [ ] Seat usage card displays
- [ ] Progress bar shows correct percentage
- [ ] Badge color matches capacity
- [ ] Alert shows when low on seats
- [ ] "Manage Seats" button navigates to billing
- [ ] Statistics cards show correct counts
- [ ] Search filters users
- [ ] Role filter works
- [ ] Status filter works
- [ ] "Add User" opens dialog
- [ ] Team checkboxes appear in dialog
- [ ] Team counter updates
- [ ] User creation works
- [ ] Seat quota updates after creation
- [ ] "Bulk Actions" toggle works
- [ ] Checkbox column appears
- [ ] Bulk selection works
- [ ] Bulk role change works
- [ ] Bulk team assign works
- [ ] Bulk deactivate works
- [ ] All toasts appear

### Team Management Page
- [ ] Statistics cards display
- [ ] Team grid shows all teams
- [ ] Search filters teams
- [ ] "Create Team" opens dialog
- [ ] All form fields work
- [ ] Visibility policy selection works
- [ ] Member search works
- [ ] Member checkboxes work
- [ ] Counter updates
- [ ] Team creation works
- [ ] New team appears in grid
- [ ] Edit team works
- [ ] Archive team works
- [ ] Delete team works
- [ ] All toasts appear

### Navigation
- [ ] `/admin/users` accessible as Super Admin
- [ ] `/admin/teams` accessible as Super Admin
- [ ] `/billing` route works
- [ ] PRO tooltip "Upgrade Plan" buttons work

---

## Color Reference

For visual verification:

| Element | Light Mode | Dark Mode |
|---------|-----------|-----------|
| Seat Usage Progress (>20%) | Green | Green |
| Seat Usage Progress (10-20%) | Orange | Orange |
| Seat Usage Progress (0%) | Red | Red |
| Teal Buttons | #0d9488 | #0d9488 |
| Orange Action | #FF6B35 | #FF6B35 |
| Blue Action Bar | bg-blue-50 | bg-blue-900/20 |
| Card Background | white | oklch(0.205 0 0) |
| Card Border | gray-200 | oklch(0.269 0 0) |

---

## Performance Checks

- [ ] Page loads in < 1 second
- [ ] Search is instant (< 100ms)
- [ ] Dialogs open smoothly
- [ ] No console errors
- [ ] No console warnings
- [ ] Images/icons load
- [ ] Tooltips appear on hover
- [ ] Toasts auto-dismiss after 3-5 seconds

---

**Testing Time Estimate:** 15-20 minutes for full test
**Pass Criteria:** All ✅ checkboxes checked
**Status:** Ready for testing!
