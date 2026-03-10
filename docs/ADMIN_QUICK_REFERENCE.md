# Admin Console - Quick Reference Guide 🚀

## Instant Access to All Admin Features

---

## 📍 **Quick Navigation**

| Feature | Route | Role Access | Status |
|---------|-------|-------------|---------|
| **Audit Log** | `/audit-log` | Org Admin, Auditor, Compliance | ✅ Live |
| **PHI Policy** | `/phi-policy` | Org Admin, Compliance | ✅ Live |
| **User Management** | `/user-management` | Org Admin | ✅ Live |
| **Team Management** | `/team-management` | Org Admin | ✅ Live |
| **Billing & Seats** | `/settings/billing` | Org Admin, Billing Admin | ✅ Live |

---

## ⚡ **Quick Actions**

### View Audit Logs
```
1. Navigate to /audit-log
2. Use filters to find specific events
3. Export to CSV/JSON if needed
```

### Update PHI Policy
```
1. Navigate to /phi-policy
2. Switch to "PHI Access Control" tab
3. Toggle settings or update role permissions
4. Click "Save Changes"
```

### Add Seats
```
1. Navigate to /settings/billing
2. Click "Add Seats" button
3. Select seat package
4. Click "Purchase"
```

### Create User
```
1. Navigate to /user-management
2. Click "Add User"
3. Fill in details
4. Assign role and teams
5. Click "Add User"
```

### Create Team
```
1. Navigate to /team-management
2. Click "Create Team"
3. Fill in team details
4. Select members
5. Choose visibility policy
6. Click "Create Team"
```

---

## 🔍 **Search & Filter Guide**

### Audit Log Filters
- **User**: Filter by user name
- **Action**: Filter by action type (30+ types)
- **Resource**: Filter by resource (user, team, connector, etc.)
- **Date Range**: Start and end dates
- **Search**: Free text search across all fields

### User Management Filters
- **Search**: Name or email
- **Role**: Filter by user role (7 types)
- **Status**: Active or Inactive
- **Bulk Mode**: Select multiple users

### Team Management
- **Search**: Team name or description

---

## 📊 **Statistics Dashboard**

### Audit Log Stats
- Total Events
- Last 24 Hours
- Successful Events
- Failed Events

### User Management Stats
- Total Users
- Active Users
- Inactive Users
- Admins Count

### Team Management Stats
- Total Teams
- Active Teams
- Archived Teams
- Total Members

### Billing Stats
- Total Seats
- Used Seats
- Available Seats
- Licensed vs Trial

---

## 💾 **Export Options**

### Audit Log
- **CSV**: Download all filtered logs
- **JSON**: Full data export with metadata

### User Management
- **CSV**: Export user list

---

## 🎯 **Common Tasks**

### Task: Add 10 New Users
```
Option 1: Individual
1. Go to /user-management
2. Click "Add User" 10 times
3. Fill in each form

Option 2: Bulk (Coming Soon)
1. Prepare CSV file
2. Click "Upload" button
3. Preview and confirm
```

### Task: Review PHI Access Events
```
1. Go to /audit-log
2. Filter by Resource: "phi"
3. Filter by Action: "phi.unmasked"
4. Export to CSV for analysis
```

### Task: Update Data Retention
```
1. Go to /phi-policy
2. Switch to "Data Retention Policies" tab
3. Update retention period for PHI
4. Enable auto-delete if needed
5. Click "Save Changes"
```

### Task: Increase Seat Limit
```
1. Go to /settings/billing
2. Review current seat usage
3. Click "Add Seats"
4. Select package (10 seats recommended)
5. Complete purchase
```

---

## 🔐 **Role-Based Access**

### Super Admin (Org Admin)
✅ Full access to ALL features
- Audit Log: Full access
- PHI Policy: Full access
- User Management: Full access
- Team Management: Full access
- Billing: Full access

### Billing Admin
- Audit Log: ❌ No access
- PHI Policy: ❌ No access
- User Management: ❌ No access
- Team Management: ❌ No access
- Billing: ✅ Full access

### Compliance Officer
- Audit Log: ✅ Full access
- PHI Policy: ✅ Full access
- User Management: 👁️ View only
- Team Management: 👁️ View only
- Billing: ❌ No access

### Auditor
- Audit Log: ✅ Full access
- PHI Policy: 👁️ View only
- User Management: ❌ No access
- Team Management: ❌ No access
- Billing: ❌ No access

### Team Lead
- Audit Log: ⚠️ Limited (own team only)
- PHI Policy: ❌ No access
- User Management: ❌ No access
- Team Management: 👁️ View only
- Billing: ❌ No access

### Other Roles
Team Member, Developer: ❌ No admin access

---

## 📝 **Audit Action Types**

### User Management
- `user.created` - User created
- `user.deleted` - User deleted
- `user.updated` - User updated
- `user.role.changed` - Role changed
- `user.status.changed` - Status changed
- `user.team.assigned` - Team assigned
- `user.bulk.upload` - Bulk upload
- `user.bulk.role.change` - Bulk role change
- `user.bulk.deactivate` - Bulk deactivate

### Team Management
- `team.created` - Team created
- `team.updated` - Team updated
- `team.deleted` - Team deleted
- `team.archived` - Team archived
- `team.member.added` - Member added
- `team.member.removed` - Member removed
- `team.visibility.changed` - Visibility changed

### Connector Management
- `connector.configured` - Configured
- `connector.connected` - Connected
- `connector.disconnected` - Disconnected
- `connector.credentials.updated` - Credentials updated
- `connector.tested` - Connection tested
- `connector.schedule.updated` - Schedule updated

### Billing & Seats
- `billing.plan.upgraded` - Plan upgraded
- `billing.plan.downgraded` - Plan downgraded
- `billing.seats.added` - Seats added
- `billing.seats.removed` - Seats removed
- `billing.trial.allocated` - Trial allocated

### PHI & Data Policy
- `phi.unmasked` - PHI unmasked
- `phi.policy.updated` - Policy updated
- `phi.access.granted` - Access granted
- `phi.access.revoked` - Access revoked
- `retention.policy.updated` - Retention updated

### System
- `settings.updated` - Settings updated
- `feature.flag.toggled` - Feature flag toggled
- `export.data` - Data exported
- `login.success` - Login success
- `login.failed` - Login failed
- `logout` - Logout

---

## 🎨 **UI Components Reference**

### Status Badges
- 🟢 **Success** - Green badge
- 🔴 **Failed** - Red badge
- 🟠 **Warning** - Orange badge
- 🔵 **Info** - Blue badge
- ⚪ **Default** - Gray badge

### Permission Indicators
- ✅ **Full Access** - Green check
- 👁️ **View Only** - Eye icon
- ⚠️ **Limited** - Warning icon
- ❌ **No Access** - Red X

### Progress Bars
- 🟢 Green: < 70% usage
- 🟠 Orange: 70-90% usage
- 🔴 Red: > 90% usage

---

## ⌨️ **Keyboard Shortcuts**

### Global
- `Esc` - Close modal/dialog
- `Enter` - Submit form (when focused)
- `Tab` - Navigate between fields

### Audit Log
- Type to search (search field auto-focus)

### User Management
- `Ctrl/Cmd + Click` - Multi-select (in bulk mode)

---

## 💡 **Pro Tips**

### Audit Log
- 💡 Use date range for compliance reports
- 💡 Export before making bulk changes
- 💡 Search by email for user-specific events
- 💡 Filter by "failed" status to find errors

### PHI Policy
- 💡 Save before switching tabs
- 💡 Review changes with compliance team
- 💡 Enable "Archive before delete" for safety
- 💡 Document policy changes in audit log

### Billing & Seats
- 💡 Monitor seat usage weekly
- 💡 Buy seats in bulk for discounts
- 💡 Track trial seat expiration
- 💡 Set up alerts at 80% usage

### User Management
- 💡 Use bulk actions for efficiency
- 💡 Assign teams during user creation
- 💡 Export user list for backup
- 💡 Review inactive users monthly

### Team Management
- 💡 Use descriptive team names
- 💡 Set max team size for control
- 💡 Choose visibility policy carefully
- 💡 Assign team leads early

---

## 🚨 **Troubleshooting**

### Issue: Can't see Audit Log
**Solution**: Check your role - requires Org Admin, Auditor, or Compliance Officer

### Issue: Seat purchase not working
**Solution**: This is a mock implementation - real payment gateway needed for production

### Issue: PHI policy changes not saving
**Solution**: Click the "Save Changes" button (floating button appears when changes detected)

### Issue: User creation fails
**Solution**: Check seat limits - may need to purchase more seats

### Issue: Can't filter audit logs
**Solution**: Clear all filters and try again, or refresh the page

---

## 📞 **Getting Help**

### Check Audit Logs First
Most issues leave an audit trail - check the audit log for error messages

### Component Documentation
All components have inline comments explaining their functionality

### TypeScript Types
Hover over functions/variables in your IDE to see type definitions

---

## 🔄 **Updates & Changes**

### Recent Additions (Phase 1)
- ✅ Audit Log system
- ✅ PHI Policy management
- ✅ Seat usage in Billing
- ✅ Upgrade Seat modal

### Coming Soon (Phase 2)
- 🔜 Bulk user upload
- 🔜 Org tree view
- 🔜 Trial seat allocation
- 🔜 Feature flags management

---

## 📚 **Related Documentation**

- `/PHASE_1_ADMIN_IMPLEMENTATION_COMPLETE.md` - Full implementation details
- `/ADMIN_PAGES_IMPLEMENTATION_COMPLETE.md` - Summary and testing
- `/COMPLETE_ADMIN_CONSOLE_AUDIT.md` - Original requirements audit

---

## ✨ **Quick Wins**

### Daily Admin Tasks (5 min)
1. Check audit log for overnight activity
2. Review seat usage
3. Check for pending user invites

### Weekly Admin Tasks (15 min)
1. Export audit logs for compliance
2. Review PHI access events
3. Clean up inactive users
4. Review team memberships

### Monthly Admin Tasks (30 min)
1. Full audit log review
2. PHI policy review
3. Seat usage optimization
4. Team structure review
5. User access audit

---

**Pro Tip**: Bookmark this page for quick reference! 🔖
