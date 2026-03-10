# Role-Based Pages Implementation Plan

## Overview
Create separate, streamlined experiences for different user roles, starting with Org Admin (Main Admin) and Billing Admin.

---

## 1. Login Page Customization

### Current State
- Single LoginPage.tsx with quick role buttons
- Shows all 7 roles
- Generic login experience

### Target State
- Role-specific login pages that show only relevant features
- Customized messaging per role
- Streamlined quick login experience

### Implementation

#### A. Create BillingAdminLoginPage.tsx
**Features to highlight:**
- Dashboard access (view-only executive dashboard)
- Full billing & payment management
- Compliance viewing (Financials & Healthcare)
- Profile settings

**Remove from view:**
- Website checker, manual testing, PDF checker
- Reports generation
- Connectors
- User management
- All other admin features

#### B. Create OrgAdminLoginPage.tsx
**Features to highlight:**
- Full system access
- All dashboards (Executive & Operational)
- All testing tools
- User & team management
- Billing & subscriptions
- Connectors management
- Reports & analytics

---

## 2. Header Profile Section Update

### Current State
```
🔐 billingAdmin [Logo] [Menu Items] [Settings Icon] [Theme Toggle]
```

### Target State
```
[Logo] [Menu Items] [DP | Firstname | Role Badge | ▼]
```

### Design Specifications

**Profile Button Layout:**
- Avatar/DP (32px circle with initials or image)
- Vertical separator (1px, muted color)
- User name (first name only)
- Role badge (e.g., "Billing Admin", "Main Admin")
- Dropdown chevron icon

**Dropdown Menu Items:**
- Profile Settings
- (Role-specific items)
- Logout

### Role Display Names
- `orgAdmin` → "Main Admin"
- `billingAdmin` → "Billing Admin"
- `teamLead` → "Team Lead"
- `teamMember` → "Team Member"
- `compliance` → "Compliance Officer"
- `auditor` → "Auditor"
- `dev` → "Developer"

---

## 3. Page Access Matrix

### Org Admin (Main Admin) - FULL ACCESS
| Category | Pages | Access |
|----------|-------|--------|
| **Dashboards** | Executive Dashboard | Full |
|  | Operational Dashboard | Full |
| **Accessibility Tools** | Website Checker | Full |
|  | Manual Testing | Full |
|  | PDF Checker | Full |
|  | Accessibility Audit | Full |
| **Compliance** | Financials | Full |
|  | Healthcare | Full |
|  | Workforce | Full |
| **Reports** | Reports & Analytics | Full |
|  | Scan Results | Full |
| **Connectors** | All Connectors | Full |
| **Settings** | Billing | Full |
|  | Profile Settings | Full |
|  | User Management | Full |
| **Admin** | Permissions Matrix | View |
|  | Role Access | View |
|  | Sitemap | View |
|  | Documentation | View |

### Billing Admin - LIMITED ACCESS
| Category | Pages | Access |
|----------|-------|--------|
| **Dashboards** | Executive Dashboard | View Only |
| **Compliance** | Financials | View Only |
|  | Healthcare | View Only |
| **Settings** | Billing | Full |
|  | Profile Settings | Full |

**Hidden/No Access:**
- Operational Dashboard
- All Accessibility Tools (Website, Manual, PDF, Audit)
- Workforce Compliance
- Reports & Analytics
- Scan Results
- Connectors
- User Management
- Permissions, Role Access, Sitemap, Docs

---

## 4. Component Modifications

### A. Header.tsx Changes

**Remove:**
```tsx
{/* DEBUG: Current Role Indicator - TEMPORARY */}
<div className="ml-3 px-3 py-1 bg-yellow-100...">
  🔐 {currentRole}
</div>
```

**Add:**
```tsx
{/* User Profile Dropdown */}
<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button variant="ghost" className="flex items-center gap-2">
      {/* Avatar */}
      <Avatar className="h-8 w-8">
        <AvatarFallback>{userInitials}</AvatarFallback>
      </Avatar>
      
      {/* Separator */}
      <div className="h-6 w-px bg-border" />
      
      {/* User Info */}
      <div className="flex flex-col items-start">
        <span className="text-sm font-medium">{firstName}</span>
        <span className="text-xs text-muted-foreground">
          {roleDisplayName}
        </span>
      </div>
      
      {/* Chevron */}
      <ChevronDown className="h-4 w-4 text-muted-foreground" />
    </Button>
  </DropdownMenuTrigger>
  
  <DropdownMenuContent align="end">
    <DropdownMenuItem onClick={() => navigate('/settings/profile')}>
      <User className="mr-2 h-4 w-4" />
      Profile Settings
    </DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem onClick={onLogout}>
      <LogOut className="mr-2 h-4 w-4" />
      Logout
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

### B. Menu Filtering for Billing Admin

**Desktop Menu - Show Only:**
- Dashboard → Executive Dashboard (view badge)
- Compliance → Financials (view badge)
- Compliance → Healthcare (view badge)
- Billing (full access)

**Hide:**
- Dashboard → Operational
- Accessibility (entire menu)
- Reports
- Connectors
- Settings (except Billing already moved)

### C. Menu Filtering for Org Admin (Main Admin)

**Desktop Menu - Show All:**
- Dashboard → Executive Dashboard
- Dashboard → Operational Dashboard
- Accessibility → All Tools
- Compliance → All Pages
- Reports → All Reports
- Connectors
- Billing
- Settings

---

## 5. New Components to Create

### A. BillingAdminLoginPage.tsx
- Simplified login focused on billing features
- Quick login button only for Billing Admin
- Feature list: Billing, Dashboard viewing, Compliance viewing

### B. OrgAdminLoginPage.tsx
- Comprehensive login showing all features
- Quick login button only for Org Admin
- Feature list: All features

### C. RoleBadge.tsx (Reusable Component)
```tsx
interface RoleBadgeProps {
  role: UserRole;
  variant?: 'compact' | 'full';
}
```
- Displays role in a styled badge
- Color-coded per role
- Used in header and other places

---

## 6. Routing Updates

### App.tsx Changes

**Login Routes:**
```tsx
// Public routes
<Route path="/login" element={<LoginPage />} />
<Route path="/login/billing" element={<BillingAdminLoginPage />} />
<Route path="/login/admin" element={<OrgAdminLoginPage />} />

// Redirect based on detected role/context
<Route path="/" element={
  authStep === 'login' 
    ? <Navigate to="/login" />
    : <AuthenticatedApp />
} />
```

### Role-Based Default Routes

**Org Admin:**
- Default: `/` (Executive Dashboard)
- Full navigation access

**Billing Admin:**
- Default: `/settings/billing`
- Limited navigation (Dashboard view, Compliance view, Billing, Profile)

---

## 7. Implementation Phases

### Phase 1: Header Profile Update ✅
1. Remove debug role badge
2. Add Avatar component
3. Create user profile dropdown with name + role
4. Add role display name mapping
5. Test with both roles

### Phase 2: Menu Refinement ✅
1. Verify role-based menu filtering works correctly
2. Add "view-only" badges where needed
3. Test menu visibility for Billing Admin
4. Test menu visibility for Org Admin

### Phase 3: Role-Specific Login Pages 🚧
1. Create BillingAdminLoginPage.tsx
2. Create OrgAdminLoginPage.tsx
3. Update routing to support /login/billing and /login/admin
4. Add role detection and auto-routing

### Phase 4: Page Access Controls ⏳
1. Verify all RoleBasedRoute implementations
2. Add proper redirects for unauthorized access
3. Test navigation for both roles
4. Add helpful error messages

### Phase 5: Polish & Testing ⏳
1. Test complete user flows for both roles
2. Verify localStorage persistence
3. Test logout/login cycles
4. Browser testing (Chrome, Firefox, Safari)
5. Accessibility audit

---

## 8. Design Specifications

### Colors & Styling

**Main Admin Badge:**
- Background: `bg-gradient-to-r from-purple-500 to-purple-600`
- Text: `text-white`
- Border: `border-purple-400`

**Billing Admin Badge:**
- Background: `bg-gradient-to-r from-green-500 to-emerald-600`
- Text: `text-white`
- Border: `border-green-400`

### User Profile Button States
- Default: `bg-transparent hover:bg-accent`
- Active (menu open): `bg-accent`
- Focus: `ring-2 ring-brand-blue`

---

## 9. Testing Checklist

### Org Admin (Main Admin)
- [ ] Can see all menu items
- [ ] Can access all pages
- [ ] Dashboard shows full data
- [ ] Can manage users (future)
- [ ] Can access all tools
- [ ] Can view all reports
- [ ] Full billing access
- [ ] Can configure connectors

### Billing Admin
- [ ] Sees only: Dashboard (view), Compliance (view), Billing (full), Profile (full)
- [ ] Cannot access: Tools, Reports, Connectors, Operational Dashboard
- [ ] Redirected from unauthorized pages
- [ ] View-only badges show correctly
- [ ] Can manage billing fully
- [ ] Can update own profile
- [ ] Cannot see user management

### Both Roles
- [ ] Profile dropdown shows correct name and role
- [ ] Avatar shows initials correctly
- [ ] Logout works properly
- [ ] Session persists on refresh
- [ ] Theme toggle works
- [ ] Accessibility settings persist
- [ ] Mobile menu works correctly

---

## 10. Next Steps

1. **Immediate:** Remove debug badge and implement new profile dropdown
2. **Short-term:** Create role-specific login pages
3. **Medium-term:** Implement full page access controls
4. **Long-term:** Add more roles with specific experiences

---

## File Changes Summary

### New Files to Create:
- `/components/BillingAdminLoginPage.tsx`
- `/components/OrgAdminLoginPage.tsx`
- `/components/RoleBadge.tsx` (optional, for reusability)

### Files to Modify:
- `/components/Header.tsx` - Profile dropdown implementation
- `/App.tsx` - Routing updates
- `/lib/role-permissions.ts` - Ensure correct permissions
- `/components/LoginPage.tsx` - May redirect to role-specific pages

### Files to Keep:
- All existing page components
- Permission system
- RoleBasedRoute wrapper

---

## Success Metrics

- Clean, role-specific login experiences
- Intuitive header with clear user identity
- Zero unauthorized access attempts
- Smooth navigation experience
- Fast page loads with no permission checks blocking UI
- Positive user feedback on clarity

---

**Status:** Ready for Phase 1 Implementation
**Priority:** High
**Estimated Time:** 3-4 hours for complete implementation
