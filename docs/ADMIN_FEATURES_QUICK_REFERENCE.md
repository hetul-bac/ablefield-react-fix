# Admin Features - Quick Reference Guide

## 🚀 Quick Navigation

| Feature | URL | Access Level |
|---------|-----|--------------|
| **User Management** | `/admin/users` | Super Admin only |
| **Team Management** | `/admin/teams` | Super Admin only |
| **Billing/Seats** | `/billing` or `/settings/billing` | Super Admin, Billing Admin |

---

## 👥 User Management Features

### Seat Usage Card (Top of Page)
```
┌─────────────────────────────────────────────┐
│ Seat Usage                      [12 Available]│
│ 38 of 50 seats used                          │
│ ████████████████░░░░░░░░░░░░ 76%            │
│                                               │
│ Licensed Seats: 33    Trial Seats: 5         │
│                                               │
│ [💳 Manage Seats in Billing]                 │
└─────────────────────────────────────────────┘
```

### Bulk Actions Mode
```
1. Click "Bulk Actions" button
2. Checkboxes appear in user table
3. Select users → Action bar appears:
   ┌──────────────────────────────────────────┐
   │ 3 user(s) selected                       │
   │ [Assign role ▼] [Assign to team ▼]      │
   │ [Deactivate] [Clear Selection]           │
   └──────────────────────────────────────────┘
4. Choose action → Confirm → Done!
```

### Add/Edit User with Teams
```
Add User Dialog:
├── Name ✓
├── Email ✓
├── Username ✓
├── Role (dropdown)
├── Teams (NEW)
│   ☐ Healthcare Compliance
│   ☑ Financial Services
│   ☐ Engineering Team
│   ☐ Product Team
│   → 1 team(s) selected
└── Active Status (toggle)
```

---

## 🏢 Team Management Features

### Team Card Layout
```
┌─────────────────────────────────────────┐
│ Healthcare Compliance          [⋮ Menu] │
│ HIPAA and healthcare accessibility      │
│                                          │
│ 🛡️ Lead: Michael Chen                   │
│ 👥 3 members / 10 max                   │
│                                          │
│ [Team Dashboard]                         │
│                                          │
│ [View Members]           [✏️ Edit]      │
└─────────────────────────────────────────┘
```

### Create Team Flow
```
1. Click "Create Team" button
2. Fill out form:
   ┌──────────────────────────────────────┐
   │ Team Name: _________________ ✓       │
   │ Description: ________________        │
   │ Team Lead: [Select...▼]              │
   │ Max Size: [____] (optional)          │
   │                                      │
   │ Visibility Policy:                   │
   │ ○ Personal Dashboard (Option A)      │
   │ ● Team Dashboard (Option B)          │
   │                                      │
   │ Team Members: [Search users...]      │
   │ ☑ Sarah Johnson                      │
   │ ☐ Michael Chen                       │
   │ ☑ Emily Rodriguez                    │
   │ → 2 member(s) selected               │
   │                                      │
   │ [Cancel]    [Create Team]            │
   └──────────────────────────────────────┘
3. Click "Create Team" → Success!
```

---

## 🎯 PRO Features Navigation

### Scanner Form V2 - Advanced Options
```
When user hovers over locked PRO features:
┌──────────────────────────────────────┐
│ This is a Pro feature. Upgrade your  │
│ plan to automatically create Jira    │
│ tickets for accessibility issues.    │
│                                      │
│ [🎫 Upgrade Plan]                    │
└──────────────────────────────────────┘
         ↓
  Navigates to /billing
```

**3 PRO Features with Tooltips:**
1. ✨ AI remediation learning
2. 🎫 Jira integration (auto-create tickets)
3. 🤖 Agentic AI automation

---

## 📊 Statistics Overview

### User Management Stats
```
┌────────────┬────────────┬────────────┬────────────┐
│ Total Users│Active Users│Inactive    │Admin Users │
│     7      │     6      │     1      │     2      │
└────────────┴────────────┴────────────┴────────────┘
```

### Team Management Stats
```
┌────────────┬────────────┬────────────┬────────────┐
│Total Teams │Active Teams│Archived    │Total Members│
│     3      │     3      │     0      │     8      │
└────────────┴────────────┴────────────┴────────────┘
```

---

## 🎨 UI States & Colors

### Seat Capacity Alerts
| Condition | Color | Badge | Alert |
|-----------|-------|-------|-------|
| >20% available | Green | Default | None |
| 10-20% available | Orange | Secondary | ⚠️ Warning |
| 0% available | Red | Destructive | 🚫 Error |

### Team Status
| Status | Badge Color | Icon |
|--------|-------------|------|
| Active | Default | ✅ |
| Archived | Gray | 📦 |

### Visibility Policy
| Type | Description | Icon |
|------|-------------|------|
| Personal | Members see only their data | 👤 |
| Team | Members see aggregated data | 👥 |

---

## ⚡ Quick Actions

### User Management
```
Action Menu (⋮):
├── ✏️ Edit User
├── ✉️ Send Invitation
├── 🛡️ Activate/Deactivate
└── 🗑️ Delete User
```

### Team Management
```
Action Menu (⋮):
├── 👥 View Members
├── ✏️ Edit Team
├── 📦 Archive Team
└── 🗑️ Delete Team
```

---

## 🔍 Search & Filters

### User Management Filters
```
[🔍 Search by name or email...]
[Filter by role ▼] [Filter by status ▼] [Bulk Actions]
```

### Team Management Search
```
[🔍 Search teams...]
→ Searches: name, description
```

---

## 💡 Keyboard Shortcuts (Future)

| Action | Shortcut |
|--------|----------|
| Create User | `Ctrl + N` |
| Create Team | `Ctrl + Shift + N` |
| Toggle Bulk Mode | `Ctrl + B` |
| Search | `/` |
| Escape Dialog | `Esc` |

---

## 🚨 Error Messages

### Seat Limit Reached
```
❌ Seat limit reached
You've used all 50 seats. Please purchase additional seats.
[Upgrade] ← Navigates to /billing
```

### Required Field Missing
```
❌ Team name is required
Please enter a team name to continue.
```

### Confirmation Prompts
```
Archive Team:
⚠️ Are you sure you want to archive Healthcare Compliance?
Members will no longer have access to this team.
[Cancel] [Archive]

Delete User:
⚠️ Are you sure you want to delete Sarah Johnson?
This action cannot be undone.
[Cancel] [Delete]
```

---

## 📱 Responsive Breakpoints

| Screen Size | User Table | Team Grid | Statistics |
|-------------|------------|-----------|------------|
| Mobile (<640px) | Stacked | 1 column | 1 column |
| Tablet (640-1024px) | Scrollable | 2 columns | 2 columns |
| Desktop (>1024px) | Full width | 3 columns | 4 columns |

---

## 🎨 Brand Colors in Use

### Primary Colors
- **Brand Blue:** `#1e3a8a` (Headings, primary text)
- **Brand Teal:** `#0d9488` (Accent, CTAs, icons)
- **Action Orange:** `#FF6B35` (Conversions, PRO badges)

### Semantic Colors
- **Success:** Green (`#22c55e`)
- **Warning:** Orange (`#f59e0b`)
- **Error:** Red (`#ef4444`)
- **Info:** Blue (`#3b82f6`)

---

## 🔐 Role-Based Access

| Feature | Super Admin | Billing Admin | Others |
|---------|-------------|---------------|--------|
| User Management | ✅ Full | ❌ No Access | ❌ No Access |
| Team Management | ✅ Full | ❌ No Access | ❌ No Access |
| View Billing | ✅ Yes | ✅ Yes | ❌ No Access |
| Manage Seats | ✅ Yes | ✅ Yes | ❌ No Access |

---

## 🧪 Testing Checklist

### User Management
- [ ] View seat usage card
- [ ] Add user (success)
- [ ] Add user when full (error + upgrade link)
- [ ] Assign teams to user
- [ ] Edit user and update teams
- [ ] Enter bulk mode
- [ ] Select multiple users
- [ ] Bulk assign role
- [ ] Bulk assign to team
- [ ] Bulk deactivate
- [ ] Exit bulk mode

### Team Management
- [ ] View team statistics
- [ ] Search teams
- [ ] Create new team
- [ ] Assign team lead
- [ ] Set max members
- [ ] Choose visibility policy
- [ ] Add members to team
- [ ] Edit team
- [ ] Archive team
- [ ] Delete team
- [ ] Navigate to team detail (route exists)

### Navigation
- [ ] Click "Upgrade Plan" from PRO tooltip → Goes to `/billing`
- [ ] Click "Manage Seats in Billing" → Goes to `/billing`
- [ ] Access `/admin/users` as Super Admin → Works
- [ ] Access `/admin/teams` as Super Admin → Works
- [ ] Access `/admin/teams` as other role → Blocked

---

## 📚 Documentation Files

| File | Purpose |
|------|---------|
| `ADMIN_FEATURES_REQUIREMENTS.md` | Full specification (850+ lines) |
| `ADMIN_CONSOLE_IMPLEMENTATION_PLAN.md` | Detailed implementation plan |
| `ADMIN_FEATURES_IMPLEMENTATION_COMPLETE.md` | Complete summary |
| `ADMIN_FEATURES_QUICK_REFERENCE.md` | This file - quick guide |

---

## 🎯 Common Use Cases

### 1. Onboard New User
```
1. Go to /admin/users
2. Check seat availability
3. Click "Add User"
4. Fill name, email, username
5. Select role
6. Assign to team(s)
7. Click "Add User"
8. ✅ User created with seat allocated
```

### 2. Create Department Team
```
1. Go to /admin/teams
2. Click "Create Team"
3. Enter team name: "Marketing"
4. Add description
5. Select team lead
6. Set max members: 15
7. Choose "Team Dashboard" visibility
8. Search and select members
9. Click "Create Team"
10. ✅ Team created with members assigned
```

### 3. Bulk Update Roles
```
1. Go to /admin/users
2. Click "Bulk Actions"
3. Select users via checkboxes
4. Choose new role from dropdown
5. Confirm action
6. ✅ All selected users updated
```

### 4. Monitor Seat Usage
```
1. Go to /admin/users
2. Check seat usage card at top
3. View progress bar and metrics
4. If low: Click "Manage Seats in Billing"
5. Upgrade plan or buy seats
6. ✅ Seats increased
```

---

## 🔄 State Management

### Current Implementation
```
Component State (useState):
├── users[] - User list
├── teams[] - Team list
├── seatQuota{} - Seat information
├── selectedUserIds[] - Bulk selection
├── isBulkMode - Bulk mode toggle
├── formData{} - Form inputs
└── Dialog states - Open/close
```

### Future (Backend Integration)
```
Will need:
├── API calls for CRUD
├── Real-time seat quota
├── User authentication context
├── Error handling
└── Loading states
```

---

## 💬 Toast Notification Messages

### User Management
```
✅ User added successfully
   Sarah Johnson has been added to the system.

✅ User updated successfully
   Changes to Sarah Johnson have been saved.

✅ User deleted
   Sarah Johnson has been removed from the system.

✅ Bulk role update completed
   Updated 3 user(s)

✅ Bulk team assignment completed
   Assigned 3 user(s) to Healthcare Compliance

❌ Seat limit reached
   You've used all 50 seats. [Upgrade]
```

### Team Management
```
✅ Team created successfully
   Healthcare Compliance has been created with 3 member(s).

✅ Team updated successfully
   Changes to Healthcare Compliance have been saved.

✅ Team archived
   Healthcare Compliance has been archived.

✅ Team deleted
   Healthcare Compliance has been removed from the system.

❌ Team name is required
```

---

## 🎨 Component Library

### ShadCN Components Used
```
User Management:
├── Button, Input, Badge
├── Card, Avatar
├── Table (full table components)
├── Dialog, DropdownMenu, Select
├── Label, Switch
├── Progress ⭐ NEW
├── Checkbox ⭐ NEW
└── Alert ⭐ NEW

Team Management:
├── Button, Input, Badge
├── Card (with header variants)
├── Avatar, AvatarFallback
├── Dialog, DropdownMenu, Select
├── Label, RadioGroup, Checkbox
└── Textarea
```

### Lucide Icons Used
```
User Management:
├── Search, Plus, MoreVertical
├── UserPlus, Edit2, Trash2
├── Mail, Shield, Filter
├── Download, Upload, Users
├── UserX, CheckCircle2
├── AlertCircle ⭐ NEW
└── CreditCard ⭐ NEW

Team Management:
├── Users, UserPlus, Edit2
├── Trash2, Shield, Archive
├── Search, Plus, UserX
└── Building
```

---

## ⚙️ Configuration

### Mock Data Locations
```typescript
// UserManagementPage.tsx
- Line ~145: mockTeams[]
- Line ~155: mockSeatQuota{}

// TeamManagementPage.tsx
- Line ~70: mockUsers[]
- Line ~110: initialTeams[]
```

### Route Configuration
```typescript
// App.tsx
- Line ~39: TeamManagementPage import
- Line ~710: /billing route (alias)
- Line ~723: /admin/teams route
```

---

## 🚀 Deployment Checklist

Before going live:
- [ ] Replace mock data with API calls
- [ ] Add error boundaries
- [ ] Implement loading states
- [ ] Add retry logic for failed requests
- [ ] Configure rate limiting
- [ ] Set up monitoring/analytics
- [ ] Test with real seat quotas
- [ ] Verify role-based access works
- [ ] Test on mobile devices
- [ ] Run accessibility audit
- [ ] Review security (XSS, CSRF)
- [ ] Set up error logging

---

## 📞 Support & Help

For questions or issues:
1. Check `ADMIN_FEATURES_REQUIREMENTS.md` for specs
2. Review `ADMIN_FEATURES_IMPLEMENTATION_COMPLETE.md` for details
3. Test with mock data first
4. Verify route configuration in `App.tsx`
5. Check console for errors

---

**Last Updated:** December 2024  
**Version:** 1.0.0  
**Status:** ✅ Implementation Complete - Ready for Backend Integration
