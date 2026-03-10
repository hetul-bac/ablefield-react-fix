# Admin Console Implementation Plan

## Overview
This document outlines the implementation plan for the Admin Console views with a focus on **Users & Roles** and **Team Management** features for Super Admin (Org Admin).

---

## Current Status Assessment

### ✅ Already Implemented in UserManagementPage.tsx
- Basic user listing with search and filters
- Create/Delete users functionality
- Role assignment (single role per user)
- User status management (active/inactive)
- User statistics display
- Export functionality (toast notification only)
- Mock data with 7 users

### ❌ Missing Features (To Be Implemented)

#### 1. Users & Roles Features
- [ ] **Assign users to teams/groups** - No team assignment capability
- [ ] **View seat usage** - No seat quota tracking
- [ ] **Bulk upload users** - No CSV import feature
- [ ] **Enforce seat limits** - No seat limit validation when adding users
- [ ] **Bulk actions** - No multi-select for bulk role/team assignment

#### 2. Team Management Features (NEW PAGE NEEDED)
- [ ] **Team Management page** (`/admin/teams`)
- [ ] **Create teams**
- [ ] **Assign members to teams**
- [ ] **Set team limits** (max team size)
- [ ] **Team Member visibility policy** configuration
- [ ] **Org + team tree UI** for Super Admin selection

---

## Implementation Plan

### Phase 1: Enhance UserManagementPage.tsx

#### 1.1 Add Seat Management Section
**Location:** Top of UserManagementPage.tsx (above statistics cards)

**Components to Add:**
```tsx
interface SeatQuota {
  total: number;
  used: number;
  available: number;
  trialSeats: number;
}

// Seat Usage Card Component
<Card className="p-6">
  <div className="flex items-center justify-between">
    <div>
      <h3>Seat Usage</h3>
      <p className="text-sm text-muted-foreground">
        {used} of {total} seats used
      </p>
    </div>
    <Badge variant={available === 0 ? "destructive" : "default"}>
      {available} Available
    </Badge>
  </div>
  <Progress value={(used / total) * 100} className="mt-4" />
  <Button 
    onClick={() => navigate("/billing")} 
    className="mt-4 w-full"
  >
    Manage Seats
  </Button>
</Card>
```

**Features:**
- Display total licensed seats
- Show active users count
- Calculate available seats
- Progress bar visualization
- Alert when approaching limit (80%, 90%, 100%)
- Link to billing page for seat purchase

#### 1.2 Add Team Assignment to User Form
**Location:** Add User / Edit User Dialog

**Changes:**
- Add `teams` field to User interface (string[])
- Add multi-select dropdown for team assignment
- Update handleAddUser and handleEditUser to include teams
- Display team badges in user table

```tsx
// Add to User interface
interface User {
  // ... existing fields
  teams?: string[];
}

// Add to form
<div className="space-y-2">
  <Label htmlFor="teams">Teams (Optional)</Label>
  <Select
    multiple
    value={formData.teams}
    onValueChange={(value) => 
      setFormData({ ...formData, teams: value })
    }
  >
    <SelectTrigger>
      <SelectValue placeholder="Select teams" />
    </SelectTrigger>
    <SelectContent>
      {availableTeams.map((team) => (
        <SelectItem key={team.id} value={team.id}>
          {team.name}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
</div>
```

#### 1.3 Add Bulk Upload Feature
**Location:** Header action buttons area

**Components:**
```tsx
// Bulk Upload Dialog
<Dialog>
  <DialogTrigger asChild>
    <Button variant="outline">
      <Upload className="h-4 w-4 mr-2" />
      Bulk Upload
    </Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Bulk Upload Users</DialogTitle>
      <DialogDescription>
        Upload a CSV file with user information
      </DialogDescription>
    </DialogHeader>
    
    {/* CSV Template Download */}
    <Button variant="outline" onClick={downloadCSVTemplate}>
      <Download className="h-4 w-4 mr-2" />
      Download CSV Template
    </Button>
    
    {/* File Upload */}
    <input 
      type="file" 
      accept=".csv"
      onChange={handleCSVUpload}
    />
    
    {/* Preview Table */}
    {csvData && (
      <Table>
        {/* Preview parsed CSV data */}
      </Table>
    )}
    
    <DialogFooter>
      <Button onClick={handleBulkImport}>
        Import {csvData?.length || 0} Users
      </Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

**CSV Format:**
```csv
email,name,role,teams,status
user@example.com,John Doe,teamMember,"Team A,Team B",active
```

**Validation:**
- Check for duplicate emails
- Validate role values
- Validate team names exist
- Enforce seat limits before import
- Show preview before confirmation

#### 1.4 Add Seat Limit Enforcement
**Location:** handleAddUser function

```tsx
const handleAddUser = () => {
  // Check seat limit before adding
  if (users.length >= seatQuota.total) {
    toast.error("Seat limit reached", {
      description: `You've used all ${seatQuota.total} seats. Please purchase additional seats.`,
      action: {
        label: "Upgrade",
        onClick: () => navigate("/billing"),
      },
    });
    return;
  }
  
  // Proceed with user creation
  // ... existing code
};
```

**Features:**
- Check available seats before adding user
- Show error toast with upgrade link
- Prevent user creation if limit reached
- Account for trial seats

#### 1.5 Add Bulk Actions
**Location:** Below search/filter bar

**Components:**
```tsx
// Bulk selection state
const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
const [isBulkMode, setIsBulkMode] = useState(false);

// Bulk action bar
{isBulkMode && selectedUserIds.length > 0 && (
  <Card className="p-4 mb-4 bg-blue-50 dark:bg-blue-900/20">
    <div className="flex items-center justify-between">
      <span>
        {selectedUserIds.length} user(s) selected
      </span>
      <div className="flex gap-2">
        <Select onValueChange={handleBulkRoleChange}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Assign role" />
          </SelectTrigger>
          <SelectContent>
            {/* Role options */}
          </SelectContent>
        </Select>
        
        <Select onValueChange={handleBulkTeamAssign}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Assign to team" />
          </SelectTrigger>
          <SelectContent>
            {/* Team options */}
          </SelectContent>
        </Select>
        
        <Button 
          variant="destructive" 
          onClick={handleBulkDeactivate}
        >
          Deactivate
        </Button>
        
        <Button 
          variant="outline" 
          onClick={() => {
            setSelectedUserIds([]);
            setIsBulkMode(false);
          }}
        >
          Cancel
        </Button>
      </div>
    </div>
  </Card>
)}

// Add checkbox column to table
<TableCell>
  <Checkbox
    checked={selectedUserIds.includes(user.id)}
    onCheckedChange={(checked) => {
      if (checked) {
        setSelectedUserIds([...selectedUserIds, user.id]);
      } else {
        setSelectedUserIds(
          selectedUserIds.filter((id) => id !== user.id)
        );
      }
    }}
  />
</TableCell>
```

---

### Phase 2: Create Team Management Page

#### 2.1 Create TeamManagementPage.tsx
**Path:** `/components/TeamManagementPage.tsx`

**Route:** `/admin/teams` (Super Admin only)

**Data Structure:**
```tsx
interface Team {
  id: string;
  name: string;
  description?: string;
  leadId: string | null;
  leadName?: string;
  memberIds: string[];
  memberCount: number;
  maxMembers?: number;
  visibilityPolicy: "personal" | "team";
  status: "active" | "archived";
  createdAt: string;
  createdBy: string;
}

interface TeamMember {
  userId: string;
  userName: string;
  userEmail: string;
  userRole: UserRole;
  joinedAt: string;
}
```

#### 2.2 Team List View
**Layout:** Grid of team cards

```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  {teams.map((team) => (
    <Card key={team.id} className="p-6">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-lg font-semibold">{team.name}</h3>
          <p className="text-sm text-muted-foreground">
            {team.description}
          </p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => openEditDialog(team)}>
              <Edit2 className="h-4 w-4 mr-2" />
              Edit Team
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleArchiveTeam(team)}>
              Archive Team
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              onClick={() => handleDeleteTeam(team)}
              className="text-red-600"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete Team
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      
      {/* Team Lead */}
      <div className="mt-4 flex items-center gap-2">
        <Shield className="h-4 w-4 text-brand-teal" />
        <span className="text-sm">
          Lead: {team.leadName || "Unassigned"}
        </span>
      </div>
      
      {/* Member Count */}
      <div className="mt-2 flex items-center gap-2">
        <Users className="h-4 w-4 text-brand-teal" />
        <span className="text-sm">
          {team.memberCount} members
          {team.maxMembers && ` / ${team.maxMembers} max`}
        </span>
      </div>
      
      {/* Visibility Badge */}
      <Badge className="mt-3" variant="outline">
        {team.visibilityPolicy === "personal" 
          ? "Personal Dashboards" 
          : "Team Dashboard"}
      </Badge>
      
      {/* Actions */}
      <div className="mt-4 flex gap-2">
        <Button 
          variant="outline" 
          size="sm"
          onClick={() => navigate(`/admin/teams/${team.id}`)}
        >
          View Members
        </Button>
      </div>
    </Card>
  ))}
</div>
```

#### 2.3 Create Team Dialog
**Components:**

```tsx
<Dialog open={isCreateTeamOpen} onOpenChange={setIsCreateTeamOpen}>
  <DialogContent className="max-w-2xl">
    <DialogHeader>
      <DialogTitle>Create New Team</DialogTitle>
      <DialogDescription>
        Set up a new team with members and visibility settings
      </DialogDescription>
    </DialogHeader>
    
    <div className="space-y-4">
      {/* Team Name */}
      <div>
        <Label htmlFor="team-name">Team Name *</Label>
        <Input
          id="team-name"
          value={teamFormData.name}
          onChange={(e) => 
            setTeamFormData({ ...teamFormData, name: e.target.value })
          }
          placeholder="e.g., Healthcare Compliance Team"
        />
      </div>
      
      {/* Description */}
      <div>
        <Label htmlFor="team-description">Description</Label>
        <Textarea
          id="team-description"
          value={teamFormData.description}
          onChange={(e) => 
            setTeamFormData({ 
              ...teamFormData, 
              description: e.target.value 
            })
          }
          placeholder="Brief description of the team's purpose"
          rows={3}
        />
      </div>
      
      {/* Team Lead */}
      <div>
        <Label htmlFor="team-lead">Team Lead</Label>
        <Select
          value={teamFormData.leadId}
          onValueChange={(value) => 
            setTeamFormData({ ...teamFormData, leadId: value })
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Select team lead" />
          </SelectTrigger>
          <SelectContent>
            {users
              .filter((u) => 
                u.role === "teamLead" || u.role === "orgAdmin"
              )
              .map((user) => (
                <SelectItem key={user.id} value={user.id}>
                  {user.name} ({user.email})
                </SelectItem>
              ))}
          </SelectContent>
        </Select>
      </div>
      
      {/* Max Members */}
      <div>
        <Label htmlFor="max-members">
          Maximum Team Size (Optional)
        </Label>
        <Input
          id="max-members"
          type="number"
          min="1"
          value={teamFormData.maxMembers || ""}
          onChange={(e) => 
            setTeamFormData({ 
              ...teamFormData, 
              maxMembers: e.target.value ? 
                parseInt(e.target.value) : undefined 
            })
          }
          placeholder="No limit"
        />
        <p className="text-xs text-muted-foreground mt-1">
          Leave empty for unlimited team size
        </p>
      </div>
      
      {/* Visibility Policy */}
      <div className="space-y-3">
        <Label>Team Member Visibility Policy</Label>
        <RadioGroup
          value={teamFormData.visibilityPolicy}
          onValueChange={(value) => 
            setTeamFormData({ 
              ...teamFormData, 
              visibilityPolicy: value as "personal" | "team" 
            })
          }
        >
          <div className="flex items-start space-x-2 p-4 border rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800">
            <RadioGroupItem value="personal" id="personal" />
            <div className="flex-1">
              <Label 
                htmlFor="personal" 
                className="cursor-pointer font-medium"
              >
                Personal Dashboard (Option A)
              </Label>
              <p className="text-sm text-muted-foreground mt-1">
                Team members can only see their own data and 
                dashboards. Privacy-focused for individual work.
              </p>
            </div>
          </div>
          
          <div className="flex items-start space-x-2 p-4 border rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800">
            <RadioGroupItem value="team" id="team" />
            <div className="flex-1">
              <Label 
                htmlFor="team" 
                className="cursor-pointer font-medium"
              >
                Team Dashboard (Option B)
              </Label>
              <p className="text-sm text-muted-foreground mt-1">
                Team members can see aggregated team data and 
                dashboards. Collaborative approach for team visibility.
              </p>
            </div>
          </div>
        </RadioGroup>
      </div>
      
      {/* Member Selection */}
      <div>
        <Label>Team Members</Label>
        <p className="text-sm text-muted-foreground mb-2">
          Select users to add to this team
        </p>
        
        {/* Search users */}
        <Input
          placeholder="Search users..."
          value={memberSearchQuery}
          onChange={(e) => setMemberSearchQuery(e.target.value)}
          className="mb-2"
        />
        
        {/* User list with checkboxes */}
        <div className="border rounded-lg max-h-64 overflow-y-auto">
          {availableUsers
            .filter((user) =>
              user.name
                .toLowerCase()
                .includes(memberSearchQuery.toLowerCase()) ||
              user.email
                .toLowerCase()
                .includes(memberSearchQuery.toLowerCase())
            )
            .map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between p-3 border-b last:border-b-0 hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <div className="flex items-center gap-3">
                  <Checkbox
                    checked={teamFormData.memberIds.includes(
                      user.id
                    )}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setTeamFormData({
                          ...teamFormData,
                          memberIds: [
                            ...teamFormData.memberIds,
                            user.id,
                          ],
                        });
                      } else {
                        setTeamFormData({
                          ...teamFormData,
                          memberIds: teamFormData.memberIds.filter(
                            (id) => id !== user.id
                          ),
                        });
                      }
                    }}
                  />
                  <Avatar className="h-8 w-8">
                    <AvatarFallback>
                      {getInitials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">
                      {user.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </div>
                <Badge className={roleConfig[user.role].color}>
                  {roleConfig[user.role].label}
                </Badge>
              </div>
            ))}
        </div>
        
        <p className="text-sm text-muted-foreground mt-2">
          {teamFormData.memberIds.length} member(s) selected
          {teamFormData.maxMembers && 
            ` (Max: ${teamFormData.maxMembers})`
          }
        </p>
      </div>
    </div>
    
    <DialogFooter>
      <Button 
        variant="outline" 
        onClick={() => setIsCreateTeamOpen(false)}
      >
        Cancel
      </Button>
      <Button onClick={handleCreateTeam}>
        Create Team
      </Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

#### 2.4 Team Detail Page
**Route:** `/admin/teams/:teamId`

**Features:**
- View all team members
- Add/remove members
- Change team lead
- Edit team settings
- View team statistics
- Manage member roles within team

```tsx
// Team Detail View
<div className="space-y-6">
  {/* Team Header */}
  <Card className="p-6">
    <div className="flex items-start justify-between">
      <div>
        <h2 className="text-2xl font-semibold">{team.name}</h2>
        <p className="text-muted-foreground mt-1">
          {team.description}
        </p>
      </div>
      <Button onClick={() => setIsEditTeamOpen(true)}>
        <Edit2 className="h-4 w-4 mr-2" />
        Edit Team
      </Button>
    </div>
    
    {/* Team Metrics */}
    <div className="grid grid-cols-3 gap-4 mt-6">
      <div>
        <p className="text-sm text-muted-foreground">Team Lead</p>
        <p className="font-medium">{team.leadName}</p>
      </div>
      <div>
        <p className="text-sm text-muted-foreground">Members</p>
        <p className="font-medium">
          {team.memberCount}
          {team.maxMembers && ` / ${team.maxMembers}`}
        </p>
      </div>
      <div>
        <p className="text-sm text-muted-foreground">
          Visibility
        </p>
        <Badge variant="outline">
          {team.visibilityPolicy === "personal" 
            ? "Personal" 
            : "Team"}
        </Badge>
      </div>
    </div>
  </Card>
  
  {/* Members Table */}
  <Card className="p-6">
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-lg font-semibold">Team Members</h3>
      <Button onClick={() => setIsAddMemberOpen(true)}>
        <UserPlus className="h-4 w-4 mr-2" />
        Add Member
      </Button>
    </div>
    
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>User</TableHead>
          <TableHead>Role</TableHead>
          <TableHead>Joined</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {teamMembers.map((member) => (
          <TableRow key={member.userId}>
            <TableCell>
              <div className="flex items-center gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarFallback>
                    {getInitials(member.userName)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{member.userName}</p>
                  <p className="text-sm text-muted-foreground">
                    {member.userEmail}
                  </p>
                </div>
              </div>
            </TableCell>
            <TableCell>
              <Badge className={roleConfig[member.userRole].color}>
                {roleConfig[member.userRole].label}
              </Badge>
            </TableCell>
            <TableCell>{member.joinedAt}</TableCell>
            <TableCell>
              {team.leadId === member.userId && (
                <Badge variant="outline">
                  <Shield className="h-3 w-3 mr-1" />
                  Team Lead
                </Badge>
              )}
            </TableCell>
            <TableCell className="text-right">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {team.leadId !== member.userId && (
                    <DropdownMenuItem
                      onClick={() => 
                        handleSetTeamLead(member.userId)
                      }
                    >
                      <Shield className="h-4 w-4 mr-2" />
                      Make Team Lead
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem
                    onClick={() => 
                      handleRemoveMember(member.userId)
                    }
                    className="text-red-600"
                  >
                    <UserX className="h-4 w-4 mr-2" />
                    Remove from Team
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </Card>
</div>
```

#### 2.5 Org + Team Tree UI for Super Admin
**Location:** Main navigation or dashboard selector

**Component:**
```tsx
<Popover>
  <PopoverTrigger asChild>
    <Button variant="outline" className="w-full justify-between">
      <span className="flex items-center gap-2">
        <Building className="h-4 w-4" />
        {selectedContext.type === "org" 
          ? "Organization View"
          : `Team: ${selectedContext.name}`
        }
      </span>
      <ChevronsUpDown className="h-4 w-4 opacity-50" />
    </Button>
  </PopoverTrigger>
  <PopoverContent className="w-[300px] p-0">
    <Command>
      <CommandInput placeholder="Search teams..." />
      <CommandList>
        <CommandGroup heading="Organization">
          <CommandItem
            onSelect={() => setSelectedContext({
              type: "org",
              id: "org-1",
              name: "Ablefield Inc."
            })}
          >
            <Building className="h-4 w-4 mr-2" />
            Ablefield Inc. (All Teams)
          </CommandItem>
        </CommandGroup>
        
        <CommandSeparator />
        
        <CommandGroup heading="Teams">
          {teams.map((team) => (
            <CommandItem
              key={team.id}
              onSelect={() => setSelectedContext({
                type: "team",
                id: team.id,
                name: team.name
              })}
            >
              <Users className="h-4 w-4 mr-2" />
              {team.name}
              <span className="ml-auto text-xs text-muted-foreground">
                {team.memberCount} members
              </span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </Command>
  </PopoverContent>
</Popover>
```

---

### Phase 3: Update Routes

**Add to routes.tsx:**
```tsx
import TeamManagementPage from "./components/TeamManagementPage";

// Add route for Team Management
<Route
  path="/admin/teams"
  element={
    <RoleBasedRoute allowedRoles={["orgAdmin"]}>
      <TeamManagementPage />
    </RoleBasedRoute>
  }
/>

<Route
  path="/admin/teams/:teamId"
  element={
    <RoleBasedRoute allowedRoles={["orgAdmin"]}>
      <TeamDetailPage />
    </RoleBasedRoute>
  }
/>
```

---

### Phase 4: Update Navigation

**Add Team Management to Header navigation for Super Admin:**
```tsx
// In Header.tsx or navigation component
{userRole === "orgAdmin" && (
  <NavigationMenuItem>
    <Link to="/admin/teams">
      <NavigationMenuLink>
        <Users className="h-4 w-4 mr-2" />
        Team Management
      </NavigationMenuLink>
    </Link>
  </NavigationMenuItem>
)}
```

---

## Data Models

### Extended User Model
```tsx
interface User {
  id: string;
  name: string;
  email: string;
  username: string;
  role: UserRole;
  teams: string[]; // Array of team IDs
  status: "active" | "inactive" | "pending";
  seatType: "licensed" | "trial";
  trialExpiresAt?: string;
  createdAt: string;
  createdBy: string;
  lastLogin?: string;
}
```

### Seat Quota Model
```tsx
interface SeatQuota {
  organizationId: string;
  totalSeats: number;
  usedSeats: number;
  availableSeats: number;
  trialSeats: number;
  planTier: "starter" | "professional" | "business" | "enterprise";
  nextBillingDate: string;
}
```

### Team Model
```tsx
interface Team {
  id: string;
  name: string;
  description?: string;
  leadId: string | null;
  leadName?: string;
  memberIds: string[];
  memberCount: number;
  maxMembers?: number;
  visibilityPolicy: "personal" | "team";
  status: "active" | "archived";
  createdAt: string;
  createdBy: string;
  updatedAt?: string;
}
```

---

## Mock Data

### Sample Seat Quota
```tsx
const mockSeatQuota: SeatQuota = {
  organizationId: "org-1",
  totalSeats: 50,
  usedSeats: 38,
  availableSeats: 12,
  trialSeats: 5,
  planTier: "business",
  nextBillingDate: "2025-11-29",
};
```

### Sample Teams
```tsx
const mockTeams: Team[] = [
  {
    id: "team-1",
    name: "Healthcare Compliance",
    description: "HIPAA and healthcare accessibility compliance",
    leadId: "2",
    leadName: "Michael Chen",
    memberIds: ["2", "3", "7"],
    memberCount: 3,
    maxMembers: 10,
    visibilityPolicy: "team",
    status: "active",
    createdAt: "Jan 15, 2024",
    createdBy: "Sarah Johnson",
  },
  {
    id: "team-2",
    name: "Financial Services",
    description: "Banking and financial compliance team",
    leadId: "5",
    leadName: "Lisa Anderson",
    memberIds: ["4", "5", "6"],
    memberCount: 3,
    visibilityPolicy: "personal",
    status: "active",
    createdAt: "Feb 10, 2024",
    createdBy: "Sarah Johnson",
  },
];
```

---

## Technical Implementation Notes

### Validation Rules
1. **Seat Limits:**
   - Check `usedSeats < totalSeats` before adding users
   - Trial seats don't count against licensed seat limit
   - Show warning at 80% capacity
   - Block at 100% with upgrade prompt

2. **Team Limits:**
   - Validate `memberCount <= maxMembers` when adding members
   - Team lead must have role "teamLead" or "orgAdmin"
   - Team name must be unique within organization

3. **Bulk Upload:**
   - Max 100 users per upload
   - Validate email format
   - Check for duplicate emails
   - Validate role values against allowed roles
   - Validate team names exist
   - Enforce seat limits for entire batch

### State Management
- Use React useState for component-level state
- Consider moving to Context API if shared across many components
- Mock API calls with setTimeout for demo purposes
- Toast notifications for all CRUD operations

### Accessibility
- All forms must have proper labels
- Keyboard navigation support
- Screen reader friendly
- Focus management in dialogs
- Error states clearly communicated

---

## Next Steps

1. **Priority 1 (High):**
   - Implement seat usage display in UserManagementPage
   - Add seat limit enforcement
   - Add team assignment to user forms

2. **Priority 2 (Medium):**
   - Create TeamManagementPage component
   - Implement team CRUD operations
   - Add team tree selector for Super Admin

3. **Priority 3 (Lower):**
   - Add bulk upload functionality
   - Implement bulk actions
   - Add advanced team analytics

---

## Testing Checklist

- [ ] Seat usage displays correctly
- [ ] Seat limit prevents user creation when full
- [ ] Team assignment works in user forms
- [ ] Team creation succeeds with valid data
- [ ] Team member limits are enforced
- [ ] Visibility policy is saved correctly
- [ ] Bulk actions work for multiple users
- [ ] CSV upload validates and imports correctly
- [ ] Navigation to /admin/teams works for Super Admin only
- [ ] Team tree selector filters data correctly

---

## Dependencies Required

### Existing (Already in project):
- `lucide-react` - Icons ✓
- `@radix-ui` components via shadcn - UI components ✓
- `sonner` - Toast notifications ✓
- `react-router-dom` - Routing ✓

### Potential Additions:
- `papaparse` - For CSV parsing (bulk upload)
- `react-select` - For better multi-select (optional)
- `recharts` - For seat usage charts (optional)

---

## Estimated Implementation Time

- **Phase 1 (User Management Enhancements):** 6-8 hours
- **Phase 2 (Team Management Page):** 8-10 hours
- **Phase 3 (Routes & Navigation):** 1-2 hours
- **Phase 4 (Testing & Refinement):** 3-4 hours

**Total:** ~18-24 hours of development

---

## Questions for Clarification

1. Should trial seats have an expiration date that auto-deactivates users?
2. Can a user be assigned to multiple teams simultaneously?
3. Should team leads have special permissions within their team?
4. Do we need team-level dashboards or just visibility policy?
5. Should we implement role-based permissions within teams (e.g., team admin)?
6. What happens to team members when a team is archived/deleted?

---

## Success Criteria

✅ Super Admin can view and manage seat usage
✅ Super Admin can create/edit/delete teams
✅ Super Admin can assign users to teams
✅ Team size limits are enforced
✅ Visibility policies are configurable per team
✅ Bulk user upload works with validation
✅ Seat limits are enforced when adding users
✅ All CRUD operations show appropriate toast notifications
✅ UI is responsive and accessible
✅ Navigation includes Team Management menu item
