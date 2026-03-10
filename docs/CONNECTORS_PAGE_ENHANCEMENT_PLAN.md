# Connectors Page Enhancement Plan

## Executive Summary
This document outlines a comprehensive plan to transform the Connectors page from a basic list view into an interactive, marketplace-style experience based on client feedback. The enhancement focuses on three key areas: **Card Interactivity & Accessibility**, **Configuration UI Pattern**, and **Marketplace Features**.

---

## Current State Analysis

### Existing Implementation (ConnectorsPage.tsx)
- **Layout**: Simple 3-column card grid
- **Cards**: Static cards with logo, name, status badge, and description
- **Actions**: Three equal-weight buttons (Open, Configure, Docs)
- **Configuration**: Basic Dialog modal with single-page form
- **Connection Status**: Simple Switch toggle
- **Search/Filter**: None
- **Categorization**: Data exists but not surfaced in UI
- **Visual Feedback**: Minimal hover states, no animations

---

## Client Feedback Analysis

### 📦 Category 1: Card Interactivity & Accessibility

#### Client Comments:
> "Connectors tab - Add hover states: Slight card lift (box-shadow-md), change border or background tint"
> "Keyboard focus: Add visual focus ring for keyboard users (508 compliance)"
> "Card actions clarity: Users may not know which button to press first. Highlight primary action"
> "Static interaction - No hover animations, tabbed settings, or dynamic content swapping"

#### Problems Identified:
1. ❌ **No hover feedback** - Cards don't respond to mouse interaction
2. ❌ **Missing keyboard focus indicators** - 508 compliance issue
3. ❌ **Button hierarchy unclear** - All three actions look equally important
4. ❌ **No visual hierarchy** - Users confused about what to do first

#### Proposed Solutions:
- ✅ Add hover state with lift effect and enhanced shadow
- ✅ Add focus ring for keyboard navigation (brand-teal color)
- ✅ Make primary action dynamic based on connection status:
  - **Not Connected**: "Configure" = primary (filled blue button)
  - **Connected**: "Open" = primary (filled blue button)
- ✅ Add icons to buttons for better recognition
- ✅ Smooth transition animations

---

### 🎨 Category 2: Configuration UI Pattern

#### Client Comments:
> "Basic white modal → Use a side panel drawer (like Teams or Slack) with contextual tabs"
> "One-page form → Break into tabs: General Settings, Permissions, Status"
> "Static toggle → Replace with switch + animated 'Connected' badge once toggled"
> "No iconography → Add icon/banner of the integration provider on the top-left (brand recognition)"

#### Problems Identified:
1. ❌ **Dialog modal** - Not modern, doesn't match Teams/Slack UX patterns
2. ❌ **Single-page form** - All fields cramped in one view
3. ❌ **No tab organization** - Difficult to scan and find specific settings
4. ❌ **No branding** - Configuration panel doesn't show which connector you're configuring
5. ❌ **Static toggle** - No feedback when connecting/disconnecting

#### Proposed Solutions:
- ✅ Replace Dialog with Sheet (side panel from right)
- ✅ Increase max-width from 550px to 700px for better readability
- ✅ Add large connector logo and branding to Sheet header
- ✅ Organize fields into 3 tabs:
  - **General Settings**: Core configuration fields (URL, tokens, etc.)
  - **Permissions**: Access scopes, what data connector can access (new section)
  - **Status**: Connection status, test connection button, connection logs
- ✅ Add animation to connection toggle (motion library)
- ✅ Show intermediate states: "Connecting...", "Testing..."
- ✅ Animated checkmark on successful connection

---

### 🏪 Category 3: Marketplace Feel

#### Client Comments:
> "Make It Feel Like a Marketplace"
> "'Featured' banner for top integrations"
> "Search + Filter on top (Connected, Most Used, Category: Hosting, Automation, Monitoring)"
> "'+ Add Custom Integration' floating button or card"
> "Soft shadows, colored tags, app badges (Popular, Beta, Verified)"

#### Problems Identified:
1. ❌ **No search** - Can't find specific connectors quickly
2. ❌ **No filtering** - Can't filter by connection status or category
3. ❌ **No featured section** - Important integrations buried in grid
4. ❌ **No status badges** - Can't see which connectors are popular/new/beta
5. ❌ **No custom integration CTA** - Feature buried in footer text
6. ❌ **No category visualization** - Categories exist in data but not shown

#### Proposed Solutions:
- ✅ Add search bar at top with real-time filtering
- ✅ Add filter controls:
  - Status: All, Connected, Not Connected
  - Category: All, Automation, Cloud, Accessibility, Analytics, AI, etc.
  - Sort: Name (A-Z), Popular, Recently Added
- ✅ Create "Featured Integrations" section above main grid
- ✅ Add badge system: Featured, Popular, Beta, Verified, New
- ✅ Add "Add Custom Integration" card in grid with special styling
- ✅ Add colored category tags below each connector description
- ✅ Enhanced card shadows and styling for marketplace feel

---

## Implementation Roadmap

### Phase 1: Card Enhancement & Interactivity ⏱️ 2-3 hours

#### 1.1 Extract Connector Card Component
**New File**: `/components/ConnectorCard.tsx`

**Features**:
- Hover state with lift effect
- Enhanced shadow transitions
- Border color change on hover
- Focus ring for keyboard navigation
- Dynamic primary button based on connection status
- Status badges in top-right corner
- Category tag below description

**Technical Details**:
```tsx
// Hover classes
className="transition-all duration-200 
  hover:shadow-lg hover:-translate-y-1 
  hover:border-brand-teal/50
  focus-within:ring-2 focus-within:ring-brand-teal 
  focus-within:ring-offset-2"

// Primary button logic
{connector.connected ? (
  <Button className="bg-[#FF6B35] hover:bg-[#FF6B35]/90">Open</Button>
) : (
  <Button className="bg-brand-blue hover:bg-brand-blue/90">Configure</Button>
)}

// Button icons
import { Settings, ExternalLink, FileText } from "lucide-react"
```

#### 1.2 Add Badge System
**Update**: `Connector` interface in ConnectorsPage.tsx

```tsx
interface Connector {
  id: string;
  name: string;
  description: string;
  logo: string;
  logoType: "image" | "text";
  connected: boolean;
  category: string;
  tags?: ("featured" | "popular" | "beta" | "verified" | "new")[];
}
```

**Badge Component**:
```tsx
function ConnectorBadge({ type }: { type: string }) {
  const styles = {
    featured: "bg-orange-100 text-orange-700 border-orange-300",
    popular: "bg-purple-100 text-purple-700 border-purple-300",
    beta: "bg-blue-100 text-blue-700 border-blue-300",
    verified: "bg-green-100 text-green-700 border-green-300",
    new: "bg-pink-100 text-pink-700 border-pink-300",
  };
  return <Badge className={styles[type]}>{type}</Badge>;
}
```

#### 1.3 Add Category Tags
**Component**: Small colored badges showing category

```tsx
const categoryColors = {
  automation: "bg-purple-100 text-purple-700",
  cloud: "bg-blue-100 text-blue-700",
  accessibility: "bg-green-100 text-green-700",
  analytics: "bg-yellow-100 text-yellow-700",
  ai: "bg-pink-100 text-pink-700",
  // ... more categories
};
```

---

### Phase 2: Side Panel Configuration ⏱️ 3-4 hours

#### 2.1 Create Configuration Sheet Component
**New File**: `/components/ConnectorConfigSheet.tsx`

**Features**:
- Sheet (side panel) instead of Dialog
- Large connector logo in header
- Tabbed interface for settings
- Animated connection status
- Test connection functionality

**Structure**:
```tsx
<Sheet open={open} onOpenChange={setOpen}>
  <SheetContent className="sm:max-w-[700px] overflow-y-auto">
    {/* Header with branding */}
    <SheetHeader>
      <div className="flex items-center gap-4">
        <img src={logo} className="h-16 w-16" />
        <div>
          <SheetTitle>{connector.name}</SheetTitle>
          <SheetDescription>{connector.description}</SheetDescription>
        </div>
        {/* Animated connection badge */}
      </div>
    </SheetHeader>

    {/* Tabbed content */}
    <Tabs defaultValue="general" className="mt-6">
      <TabsList>
        <TabsTrigger value="general">
          <Settings className="h-4 w-4" />
          General Settings
        </TabsTrigger>
        <TabsTrigger value="permissions">
          <Shield className="h-4 w-4" />
          Permissions
        </TabsTrigger>
        <TabsTrigger value="status">
          <Activity className="h-4 w-4" />
          Status
        </TabsTrigger>
      </TabsList>

      <TabsContent value="general">
        {/* Existing form fields */}
      </TabsContent>

      <TabsContent value="permissions">
        {/* New permissions UI */}
      </TabsContent>

      <TabsContent value="status">
        {/* Connection status, test button, logs */}
      </TabsContent>
    </Tabs>

    <SheetFooter>
      <Button variant="outline">Cancel</Button>
      <Button>Save Configuration</Button>
    </SheetFooter>
  </SheetContent>
</Sheet>
```

#### 2.2 Reorganize Configuration Forms

**Tab 1 - General Settings**:
- All current configuration fields
- Keep existing validation
- Add help text/tooltips

**Tab 2 - Permissions** (NEW):
```tsx
<TabsContent value="permissions">
  <div className="space-y-4">
    <div className="flex items-center justify-between">
      <div>
        <Label>Read Access</Label>
        <p className="text-sm text-muted-foreground">
          Allow reading data from {connector.name}
        </p>
      </div>
      <Switch checked={permissions.read} />
    </div>
    <div className="flex items-center justify-between">
      <div>
        <Label>Write Access</Label>
        <p className="text-sm text-muted-foreground">
          Allow writing data to {connector.name}
        </p>
      </div>
      <Switch checked={permissions.write} />
    </div>
    {/* More permission toggles */}
  </div>
</TabsContent>
```

**Tab 3 - Status** (NEW):
```tsx
<TabsContent value="status">
  <div className="space-y-6">
    {/* Connection status with animation */}
    <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
      <div>
        <Label>Connection Status</Label>
        <p className="text-sm">
          {connected ? "Successfully connected" : "Not connected"}
        </p>
      </div>
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring" }}
      >
        {connected ? (
          <CheckCircle2 className="h-8 w-8 text-green-500" />
        ) : (
          <XCircle className="h-8 w-8 text-muted-foreground" />
        )}
      </motion.div>
    </div>

    {/* Test connection button */}
    <Button onClick={testConnection} disabled={testing}>
      {testing ? "Testing..." : "Test Connection"}
    </Button>

    {/* Connection logs */}
    <div>
      <Label>Connection Logs</Label>
      <ScrollArea className="h-[200px] mt-2 rounded-md border p-4">
        {logs.map((log, i) => (
          <div key={i} className="text-sm mb-2">
            <span className="text-muted-foreground">{log.timestamp}</span>
            <span className="ml-2">{log.message}</span>
          </div>
        ))}
      </ScrollArea>
    </div>
  </div>
</TabsContent>
```

#### 2.3 Add Animation to Connection Toggle
**Using motion/react**:

```tsx
import { motion } from "motion/react";

<motion.div
  animate={{ 
    scale: connected ? [1, 1.2, 1] : 1,
    rotate: connected ? [0, 360] : 0 
  }}
  transition={{ duration: 0.5 }}
>
  <Switch checked={connected} onCheckedChange={handleToggle} />
</motion.div>
```

---

### Phase 3: Marketplace Features ⏱️ 4-5 hours

#### 3.1 Add Search and Filter Bar
**New File**: `/components/ConnectorSearchBar.tsx`

```tsx
export function ConnectorSearchBar({
  searchQuery,
  onSearchChange,
  filterStatus,
  onFilterStatusChange,
  filterCategory,
  onFilterCategoryChange,
  sortBy,
  onSortByChange,
}: SearchBarProps) {
  return (
    <div className="flex flex-col md:flex-row gap-4 mb-6">
      {/* Search */}
      <div className="flex-1 relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search connectors..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Status Filter */}
      <Select value={filterStatus} onValueChange={onFilterStatusChange}>
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Status</SelectItem>
          <SelectItem value="connected">Connected</SelectItem>
          <SelectItem value="not-connected">Not Connected</SelectItem>
        </SelectContent>
      </Select>

      {/* Category Filter */}
      <Select value={filterCategory} onValueChange={onFilterCategoryChange}>
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Category" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Categories</SelectItem>
          <SelectItem value="automation">Automation</SelectItem>
          <SelectItem value="cloud">Cloud</SelectItem>
          <SelectItem value="accessibility">Accessibility</SelectItem>
          {/* More categories */}
        </SelectContent>
      </Select>

      {/* Sort */}
      <Select value={sortBy} onValueChange={onSortByChange}>
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Sort by" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="name">Name (A-Z)</SelectItem>
          <SelectItem value="popular">Most Popular</SelectItem>
          <SelectItem value="recent">Recently Added</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
```

#### 3.2 Add Featured Connectors Section

**In ConnectorsPage.tsx**:

```tsx
// Separate featured and regular connectors
const featuredConnectorIds = ["uipath", "jaws-inspect", "azure", "jira-cloud"];
const featuredConnectors = filteredConnectors.filter(c => 
  featuredConnectorIds.includes(c.id)
);
const regularConnectors = filteredConnectors.filter(c => 
  !featuredConnectorIds.includes(c.id)
);

return (
  <div>
    {/* Search and filters */}
    <ConnectorSearchBar {...searchProps} />

    {/* Featured Section */}
    {featuredConnectors.length > 0 && (
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Star className="h-5 w-5 text-orange-500 fill-orange-500" />
          <h2 className="text-xl font-semibold">Featured Integrations</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {featuredConnectors.map(connector => (
            <ConnectorCard 
              key={connector.id} 
              connector={connector}
              featured 
            />
          ))}
        </div>
      </div>
    )}

    {/* All Connectors */}
    <div className="mb-4">
      <h2 className="text-xl font-semibold">All Integrations</h2>
      <p className="text-sm text-muted-foreground">
        {regularConnectors.length} available
      </p>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {regularConnectors.map(connector => (
        <ConnectorCard key={connector.id} connector={connector} />
      ))}
      
      {/* Add Custom Integration Card */}
      <AddCustomConnectorCard />
    </div>
  </div>
);
```

#### 3.3 Create "Add Custom Integration" Card
**New File**: `/components/AddCustomConnectorCard.tsx`

```tsx
export function AddCustomConnectorCard() {
  return (
    <div className="bg-card rounded-lg border-2 border-dashed border-muted-foreground/25 p-6 flex flex-col items-center justify-center min-h-[200px] hover:border-brand-teal/50 hover:bg-muted/50 transition-all cursor-pointer">
      <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center mb-3">
        <Plus className="h-6 w-6 text-muted-foreground" />
      </div>
      <h3 className="font-semibold mb-1">Custom Integration</h3>
      <p className="text-sm text-muted-foreground text-center mb-4">
        Need a specific integration? Contact our team
      </p>
      <Button variant="outline" size="sm">
        Request Integration
      </Button>
    </div>
  );
}
```

#### 3.4 Implement Search and Filter Logic

**In ConnectorsPage.tsx**:

```tsx
const [searchQuery, setSearchQuery] = useState("");
const [filterStatus, setFilterStatus] = useState<"all" | "connected" | "not-connected">("all");
const [filterCategory, setFilterCategory] = useState("all");
const [sortBy, setSortBy] = useState<"name" | "popular" | "recent">("name");

// Filtering logic
const filteredConnectors = useMemo(() => {
  let filtered = [...connectors];

  // Search
  if (searchQuery) {
    filtered = filtered.filter(c =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }

  // Status filter
  if (filterStatus === "connected") {
    filtered = filtered.filter(c => c.connected);
  } else if (filterStatus === "not-connected") {
    filtered = filtered.filter(c => !c.connected);
  }

  // Category filter
  if (filterCategory !== "all") {
    filtered = filtered.filter(c => c.category === filterCategory);
  }

  // Sort
  filtered.sort((a, b) => {
    if (sortBy === "name") {
      return a.name.localeCompare(b.name);
    } else if (sortBy === "popular") {
      // Sort by tags containing "popular"
      const aPopular = a.tags?.includes("popular") ? 1 : 0;
      const bPopular = b.tags?.includes("popular") ? 1 : 0;
      return bPopular - aPopular;
    }
    return 0;
  });

  return filtered;
}, [connectors, searchQuery, filterStatus, filterCategory, sortBy]);
```

---

## Updated Data Structure

### Enhanced Connector Interface

```tsx
interface Connector {
  id: string;
  name: string;
  description: string;
  logo: string;
  logoType: "image" | "text";
  connected: boolean;
  category: string;
  tags?: ("featured" | "popular" | "beta" | "verified" | "new")[];
  permissions?: {
    read: boolean;
    write: boolean;
    execute: boolean;
  };
  connectionLogs?: {
    timestamp: string;
    message: string;
    type: "success" | "error" | "info";
  }[];
}
```

### Updated Initial Data

```tsx
const initialConnectors: Connector[] = [
  {
    id: "uipath",
    name: "UiPath",
    description: "UiPath Inc. • Robotic Automation",
    logo: uipathLogo,
    logoType: "image",
    connected: true,
    category: "automation",
    tags: ["featured", "popular", "verified"],
    permissions: { read: true, write: true, execute: true },
  },
  {
    id: "jaws-inspect",
    name: "JAWS Inspect",
    description: "Freedom Scientific • Screen Reader",
    logo: jawsLogo,
    logoType: "image",
    connected: true,
    category: "accessibility",
    tags: ["featured", "popular"],
    permissions: { read: true, write: false, execute: false },
  },
  // ... update all connectors with tags
];
```

---

## Component Breakdown

### New Components to Create

1. **`ConnectorCard.tsx`** - Enhanced card with hover states
2. **`ConnectorConfigSheet.tsx`** - Side panel configuration
3. **`ConnectorSearchBar.tsx`** - Search and filter controls  
4. **`AddCustomConnectorCard.tsx`** - Custom integration card
5. **`ConnectorBadge.tsx`** - Status badge component
6. **`ConnectorCategoryTag.tsx`** - Category tag component

### Components to Modify

1. **`ConnectorsPage.tsx`** - Main page orchestration
   - Add search/filter state
   - Add filtering logic
   - Separate featured/regular sections
   - Replace Dialog with Sheet

2. **Individual Config Forms** - Reorganize into tabs
   - `UiPathConfigForm` → Split into 3 tabs
   - `AWSConfigForm` → Split into 3 tabs
   - (Same for all connector forms)

---

## Accessibility Considerations (508 Compliance)

### Keyboard Navigation
- ✅ All cards are keyboard focusable
- ✅ Focus ring clearly visible (2px solid brand-teal)
- ✅ Tab order is logical (search → filters → cards)
- ✅ Buttons inside cards are tabbable
- ✅ Sheet can be closed with Escape key

### Screen Readers
- ✅ All images have alt text
- ✅ Buttons have aria-labels
- ✅ Status badges have aria-live regions
- ✅ Search results announce count
- ✅ Connection status changes announced

### Focus Management
- ✅ Focus trapped in Sheet when open
- ✅ Focus returns to trigger button on close
- ✅ Skip links for keyboard users
- ✅ Focus indicators on all interactive elements

---

## Visual Design Details

### Card Hover State
```css
/* From static */
shadow: 0 1px 3px rgba(0,0,0,0.1);
transform: translateY(0);
border-color: hsl(var(--border));

/* To hover */
shadow: 0 10px 15px rgba(0,0,0,0.15);
transform: translateY(-4px);
border-color: hsl(var(--brand-teal) / 0.5);
transition: all 200ms ease-in-out;
```

### Focus Ring
```css
focus-visible:ring-2 
focus-visible:ring-brand-teal 
focus-visible:ring-offset-2
focus-visible:outline-none
```

### Badge Colors (Light Mode)
- **Featured**: Orange `bg-orange-100 text-orange-700 border-orange-300`
- **Popular**: Purple `bg-purple-100 text-purple-700 border-purple-300`
- **Beta**: Blue `bg-blue-100 text-blue-700 border-blue-300`
- **Verified**: Green `bg-green-100 text-green-700 border-green-300`
- **New**: Pink `bg-pink-100 text-pink-700 border-pink-300`

### Badge Colors (Dark Mode)
- **Featured**: `bg-orange-900/30 text-orange-400 border-orange-800`
- **Popular**: `bg-purple-900/30 text-purple-400 border-purple-800`
- (Similar adjustments for all badges)

### Category Tag Colors
```tsx
const categoryColors = {
  automation: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  cloud: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  accessibility: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  analytics: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  ai: "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400",
  "project-management": "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400",
  documents: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  communication: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400",
};
```

---

## Animation Details

### Connection Success Animation
```tsx
import { motion } from "motion/react";

<motion.div
  initial={{ scale: 0, rotate: -180 }}
  animate={{ scale: 1, rotate: 0 }}
  transition={{ 
    type: "spring",
    stiffness: 260,
    damping: 20 
  }}
>
  <CheckCircle2 className="h-12 w-12 text-green-500" />
</motion.div>
```

### Card Entrance Animation (Stagger)
```tsx
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: index * 0.1 }}
>
  <ConnectorCard connector={connector} />
</motion.div>
```

### Badge Pulse (for "New" tag)
```tsx
<motion.div
  animate={{ scale: [1, 1.1, 1] }}
  transition={{ 
    repeat: Infinity, 
    duration: 2,
    ease: "easeInOut"
  }}
>
  <Badge>New</Badge>
</motion.div>
```

---

## Testing Checklist

### Functionality
- [ ] Search filters connectors in real-time
- [ ] Status filter shows correct connectors
- [ ] Category filter works properly
- [ ] Sort options reorder correctly
- [ ] Featured section shows only featured connectors
- [ ] Primary button changes based on connection status
- [ ] Sheet opens with correct connector data
- [ ] Tabs switch correctly in configuration sheet
- [ ] Connection toggle updates state
- [ ] Test connection button works
- [ ] Save configuration persists changes
- [ ] Custom integration card opens contact form

### Accessibility
- [ ] All cards keyboard navigable
- [ ] Focus ring visible on all elements
- [ ] Sheet traps focus when open
- [ ] Focus returns to trigger on close
- [ ] Screen reader announces status changes
- [ ] All images have alt text
- [ ] All buttons have proper labels
- [ ] Color contrast meets WCAG AA

### Responsiveness
- [ ] Search bar stacks on mobile
- [ ] Filters stack on mobile
- [ ] Grid adjusts columns (1/2/3)
- [ ] Sheet width adjusts on mobile
- [ ] Featured cards display properly on all sizes
- [ ] Hover states work on touch devices (tap feedback)

### Dark Mode
- [ ] All colors adjust properly
- [ ] Badges readable in dark mode
- [ ] Category tags visible
- [ ] Shadows appropriate for dark mode
- [ ] Focus rings visible
- [ ] Sheet background correct

---

## Migration Path

### Step 1: Update Connector Data
Add tags and permissions to all connectors in `initialConnectors` array.

### Step 2: Extract Card Component
Create `ConnectorCard.tsx` with hover states and move card rendering logic.

### Step 3: Add Search/Filter
Create `ConnectorSearchBar.tsx` and add state management to `ConnectorsPage.tsx`.

### Step 4: Create Configuration Sheet
Create `ConnectorConfigSheet.tsx` and migrate form logic from Dialog.

### Step 5: Add Tabs to Forms
Reorganize each config form component into 3 tabs.

### Step 6: Add Featured Section
Separate connectors into featured/regular and update layout.

### Step 7: Add Custom Integration Card
Create `AddCustomConnectorCard.tsx` and add to grid.

### Step 8: Polish & Test
Add animations, test accessibility, refine responsive behavior.

---

## Files to Create

1. `/components/ConnectorCard.tsx`
2. `/components/ConnectorConfigSheet.tsx`
3. `/components/ConnectorSearchBar.tsx`
4. `/components/AddCustomConnectorCard.tsx`
5. `/components/ConnectorBadge.tsx` (optional, can be inline)
6. `/components/ConnectorCategoryTag.tsx` (optional, can be inline)

## Files to Modify

1. `/components/ConnectorsPage.tsx` - Major refactor
2. All config form components - Tab reorganization

---

## Summary

This enhancement plan transforms the Connectors page into a modern, marketplace-style experience while maintaining the Ablefield brand identity and meeting 508 accessibility compliance. The changes prioritize:

1. **User Clarity** - Clear visual hierarchy and primary actions
2. **Discoverability** - Search, filters, and featured sections
3. **Modern UX** - Side panels, tabs, and animations matching Teams/Slack
4. **Accessibility** - Keyboard navigation, focus indicators, screen reader support
5. **Branding** - Connector logos prominent, status badges colorful
6. **Scalability** - Easy to add new connectors and features

**Estimated Total Time**: 9-12 hours of development + 2-3 hours testing

**Priority Order**: 
1. Phase 1 (Card Enhancement) - Immediate visual impact
2. Phase 2 (Configuration Sheet) - Better UX pattern
3. Phase 3 (Marketplace Features) - Scalability and discovery
