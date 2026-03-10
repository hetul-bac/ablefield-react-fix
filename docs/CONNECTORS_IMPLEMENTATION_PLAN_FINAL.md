# Connectors Page Implementation Plan - Client Feedback Integration

## Document Purpose
This document analyzes client feedback, maps it to existing UI elements, and provides a detailed implementation plan for enhancing the Connectors page. **NO IMPLEMENTATION** - This is planning only.

---

## Table of Contents
1. [Client Feedback Analysis](#client-feedback-analysis)
2. [Current UI State Mapping](#current-ui-state-mapping)
3. [Change Mapping & Requirements](#change-mapping--requirements)
4. [Implementation Strategy](#implementation-strategy)
5. [Risk Assessment](#risk-assessment)

---

## Client Feedback Analysis

### Feedback Group A: Card Interactivity & Accessibility (HIGH PRIORITY - 508 Compliance)

#### Client Quote 1:
> "Connectors tab - Add hover states: Slight card lift (box-shadow-md), change border or background tint"

**What This Means:**
- Currently: Cards are completely static, no visual response to mouse hover
- Expected: Cards should provide tactile feedback when users hover over them
- Goal: Make the UI feel more modern and responsive

**User Impact:**
- Without hover states, users can't tell which card they're about to interact with
- Creates uncertainty about clickability
- Feels dated compared to modern marketplace experiences (Slack, Teams, Notion integrations)

---

#### Client Quote 2:
> "Keyboard focus: Add visual focus ring for keyboard users (508 compliance)"

**What This Means:**
- Currently: No visible focus indicators for keyboard navigation
- Expected: Clear, visible focus ring when tabbing through cards
- Goal: Meet Section 508 accessibility requirements

**User Impact:**
- **CRITICAL ACCESSIBILITY ISSUE**: Users with mobility impairments who rely on keyboard navigation cannot see where focus is
- Violates federal accessibility standards (508 compliance)
- Screen reader users get confused about which element is active
- Power users who prefer keyboard navigation are frustrated

---

#### Client Quote 3:
> "Card actions clarity: Users may not know which button to press first. Highlight primary action (e.g., Connect if not connected)"

**What This Means:**
- Currently: All three buttons (Open, Configure, Docs) look identical
- Expected: Primary action should be visually distinct based on connector state
- Goal: Reduce decision fatigue and cognitive load

**User Impact:**
- Users hesitate, not knowing which action to take first
- Common question: "Do I click Open first or Configure first?"
- Increases time-to-complete task
- Frustration for new users

---

#### Client Quote 4:
> "Static interaction - No hover animations, tabbed settings, or dynamic content swapping (like Teams apps)"

**What This Means:**
- Currently: Everything is static and non-responsive
- Expected: Modern interaction patterns like Teams/Slack
- Goal: Match enterprise SaaS expectations

**User Impact:**
- Application feels outdated and unpolished
- Doesn't match quality expectations for enterprise software
- Users compare to competitors and find experience lacking

---

### Feedback Group B: Configuration UI Pattern (MEDIUM PRIORITY - UX Improvement)

#### Client Quote 5:
> "Basic white modal → Use a side panel drawer (like Teams or Slack) with contextual tabs"

**What This Means:**
- Currently: Using Dialog component (centered modal, 550px wide)
- Expected: Sheet component (right-side panel, 700px wide)
- Goal: Modern pattern matching Teams/Slack integration settings

**User Impact:**
- Modal dialog feels modal and blocking
- Context switch is jarring (modal appears over everything)
- Limited width (550px) makes content feel cramped
- Side panel is more natural for settings/configuration

---

#### Client Quote 6:
> "One-page form → Break into tabs: General Settings, Permissions, Status"

**What This Means:**
- Currently: All configuration fields in single scrolling view
- Expected: Organized into logical tabs
- Goal: Progressive disclosure and information architecture

**User Impact:**
- Current single-page form is overwhelming
- Users can't quickly find specific settings (e.g., "Where do I test connection?")
- Information isn't logically grouped
- Scanning for specific fields is difficult

**What Each Tab Should Contain:**
- **General Settings Tab**: Core configuration (URLs, tokens, API keys, folders)
- **Permissions Tab**: Access control (Read/Write/Execute toggles) - NEW FEATURE
- **Status Tab**: Connection status, test button, logs - NEW FEATURE

---

#### Client Quote 7:
> "Static toggle → Replace with switch + animated 'Connected' badge once toggled"

**What This Means:**
- Currently: Plain Switch with no visual feedback
- Expected: Animated transition when connecting/disconnecting
- Goal: Provide immediate, delightful feedback

**User Impact:**
- No confirmation that action was successful
- Users click multiple times thinking it didn't work
- Feels unpolished and unresponsive

**Expected Animation:**
- Toggle switch animates smoothly
- Success state shows animated checkmark
- Badge changes color and pulses briefly
- "Connecting..." intermediate state visible

---

#### Client Quote 8:
> "No iconography → Add icon/banner of the integration provider on the top-left (brand recognition)"

**What This Means:**
- Currently: Configuration dialog only shows text title
- Expected: Large connector logo prominently displayed
- Goal: Reinforce which connector you're configuring

**User Impact:**
- Users forget which connector they're configuring (especially after switching tabs)
- No visual brand recognition
- Feels generic and impersonal

---

### Feedback Group C: Marketplace Features (LOW PRIORITY - Enhancement)

#### Client Quote 9:
> "Make It Feel Like a Marketplace - 'Featured' banner for top integrations"

**What This Means:**
- Currently: All connectors treated equally in flat grid
- Expected: Featured section highlighting important integrations
- Goal: Guide users to most commonly used/valuable integrations

**User Impact:**
- Important connectors get lost in alphabetical list
- New users don't know which integrations are most valuable
- No visual hierarchy to guide attention

**Featured Connectors Should Be:**
- UiPath (automation)
- JAWS Inspect (accessibility - core feature)
- Azure (enterprise identity)
- Jira Cloud (issue tracking)

---

#### Client Quote 10:
> "Search + Filter on top (Connected, Most Used, Category: Hosting, Automation, Monitoring)"

**What This Means:**
- Currently: No search, no filters
- Expected: Search bar + multiple filter dropdowns
- Goal: Rapid connector discovery

**User Impact:**
- With 9+ connectors, finding specific one is tedious
- Can't quickly see which connectors are already connected
- Can't filter by use case (e.g., "Show me all Cloud integrations")

**Required Filters:**
1. **Search Bar**: Real-time text filtering (searches name + description)
2. **Status Filter**: All / Connected / Not Connected
3. **Category Filter**: All / Automation / Cloud / Accessibility / Analytics / AI / Project Management / Documents / Communication
4. **Sort Options**: Name (A-Z) / Popular / Recently Added

---

#### Client Quote 11:
> "'+ Add Custom Integration' floating button or card"

**What This Means:**
- Currently: Custom integration CTA buried in footer text
- Expected: Prominent card in connector grid OR floating action button
- Goal: Make custom integration option discoverable

**User Impact:**
- Users miss the custom integration option
- Enterprise customers want custom connectors but can't find request form
- Low discoverability = lost business opportunities

**Recommendation**: Card in grid (not floating button)
- Fits better with existing grid layout
- Less intrusive than floating button
- Matches marketplace pattern (like "Add app" cards)

---

#### Client Quote 12:
> "Soft shadows, colored tags, app badges (Popular, Beta, Verified)"

**What This Means:**
- Currently: Minimal styling, basic shadows
- Expected: Rich visual design with status badges
- Goal: Create marketplace aesthetic

**User Impact:**
- Can't tell which connectors are production-ready vs beta
- No indication of popularity or verification status
- Visually bland, doesn't excite users

**Badge Types:**
- 🏆 **Featured**: Highlighted top integrations
- ⚡ **Popular**: Most widely used
- 🆕 **New**: Recently added
- ✓ **Verified**: Official/certified integration
- 🧪 **Beta**: Still in testing phase

---

## Current UI State Mapping

### Current ConnectorsPage.tsx Structure

```
ConnectorsPage Component
├── Page Header
│   ├── Title: "Connectors"
│   └── Description text
│
├── Connectors Grid (3 columns)
│   └── For each connector:
│       ├── Card container (div with border, padding, shadow)
│       ├── Header section
│       │   ├── ConnectorLogo component (48x48)
│       │   ├── Connector name (h3)
│       │   └── Status badge (Connected/Not connected)
│       ├── Description (p tag, muted text)
│       └── Action buttons (flex row)
│           ├── Open button (outline)
│           ├── Configure button (outline)
│           └── Docs button (outline)
│
├── Footer Note (blue info box)
│   └── Custom integration text
│
└── Configuration Dialog (Dialog component)
    ├── DialogHeader (connector name)
    ├── DialogDescription (config instruction)
    ├── Form fields (specific to connector)
    │   └── Connection toggle switch at bottom
    └── DialogFooter
        ├── Cancel button
        └── Save Configuration button
```

### Current Component Files

1. **ConnectorsPage.tsx** (main file)
   - Line 1-28: Imports
   - Line 29-42: TypeScript interfaces
   - Line 43-125: Initial connectors data array
   - Line 127-183: ConnectorLogo component
   - Line 185-624: Individual config form components (8 forms)
   - Line 626-904: Main ConnectorsPage component

2. **Connector Data Structure** (Line 29-37)
   ```typescript
   interface Connector {
     id: string;
     name: string;
     description: string;
     logo: string;
     logoType: "image" | "text";
     connected: boolean;
     category: string; // EXISTS but not used in UI
   }
   ```

3. **Current State Variables** (Line 627-631)
   - `connectors`: Array of connector objects
   - `configDialogOpen`: Boolean for modal
   - `selectedConnector`: Current connector being configured
   - `connectorConfig`: Form field values
   - `markAsConnected`: Toggle state

4. **Current Event Handlers** (Line 633-701)
   - `handleOpen`: Opens connected connector
   - `handleConfigureClick`: Opens config dialog
   - `handleSaveConfig`: Saves configuration
   - `handleDisconnect`: Disconnects connector
   - `handleDocs`: Opens documentation
   - `handleConfigChange`: Updates form fields

---

## Change Mapping & Requirements

### Phase 1: Card Interactivity & Accessibility (Est. 2-3 hours)

#### Change 1.1: Add Hover States to Cards
**Current State:**
- Line 723-726: Card container has static classes
  ```tsx
  className="bg-card rounded-lg border border-border p-6 input-card-shadow"
  ```

**Required Changes:**
- Add Tailwind transition classes
- Add hover transform (lift effect)
- Add hover shadow enhancement
- Add hover border color change

**New Classes:**
```tsx
className="bg-card rounded-lg border border-border p-6 input-card-shadow
  transition-all duration-200 ease-in-out
  hover:shadow-lg hover:-translate-y-1 hover:border-brand-teal/50
  cursor-pointer"
```

**Technical Notes:**
- Use `transition-all` for smooth animation
- `duration-200` provides snappy but not jarring feedback
- `hover:-translate-y-1` creates 4px lift effect
- `hover:shadow-lg` enhances shadow for depth
- `hover:border-brand-teal/50` adds subtle brand color highlight

---

#### Change 1.2: Add Keyboard Focus Rings (CRITICAL - 508 Compliance)
**Current State:**
- No focus indicators on cards or buttons

**Required Changes:**
- Add focus-visible classes to card container
- Add focus-visible classes to all buttons inside cards

**New Classes (Card):**
```tsx
focus-within:ring-2 
focus-within:ring-brand-teal 
focus-within:ring-offset-2
focus-within:outline-none
```

**New Classes (Buttons):**
```tsx
focus-visible:ring-2 
focus-visible:ring-brand-teal 
focus-visible:ring-offset-1
focus-visible:outline-none
```

**Accessibility Requirements:**
- Focus ring must be 2px minimum (meets WCAG 2.4.7)
- Must have sufficient color contrast (brand-teal has good contrast)
- Must be visible in both light and dark modes
- Must use `focus-visible` not `focus` (only shows for keyboard, not mouse clicks)

---

#### Change 1.3: Dynamic Primary Button Highlighting
**Current State:**
- Line 764-789: All three buttons use same variant and styling
  ```tsx
  <Button variant="outline" size="sm" ...>Open</Button>
  <Button variant="outline" size="sm" ...>Configure</Button>
  <Button variant="outline" size="sm" ...>Docs</Button>
  ```

**Required Logic:**
```tsx
// Primary action logic
const getPrimaryAction = (connector: Connector) => {
  return connector.connected ? 'open' : 'configure';
};

// In render
const primaryAction = getPrimaryAction(connector);

// Open button
<Button 
  variant={primaryAction === 'open' ? 'default' : 'outline'}
  className={primaryAction === 'open' ? 'bg-[#FF6B35] hover:bg-[#FF6B35]/90' : ''}
  size="sm"
>
  <ExternalLink className="h-4 w-4 mr-2" />
  Open
</Button>

// Configure button  
<Button 
  variant={primaryAction === 'configure' ? 'default' : 'outline'}
  className={primaryAction === 'configure' ? 'bg-brand-blue hover:bg-brand-blue/90 text-white' : ''}
  size="sm"
>
  <Settings className="h-4 w-4 mr-2" />
  Configure
</Button>
```

**Visual Hierarchy:**
- **Not Connected**: Configure button is filled (brand-blue), Open is outlined
- **Connected**: Open button is filled (orange #FF6B35), Configure is outlined
- **Docs**: Always outlined (tertiary action)

---

#### Change 1.4: Add Icons to Buttons
**Current State:**
- No icons on buttons

**Required Changes:**
- Import icons from lucide-react
- Add icons to each button

**Imports Needed:**
```tsx
import { Settings, ExternalLink, FileText } from "lucide-react";
```

**Button Updates:**
- Open: `<ExternalLink className="h-4 w-4 mr-2" />`
- Configure: `<Settings className="h-4 w-4 mr-2" />`
- Docs: `<FileText className="h-4 w-4 mr-2" />`

---

#### Change 1.5: Add Status Badges to Cards
**Current State:**
- No badges for Featured, Popular, Beta, etc.

**Required Changes:**
- Update `Connector` interface to add `tags` property
- Create badge rendering logic
- Position badges in top-right of card

**Interface Update:**
```typescript
interface Connector {
  id: string;
  name: string;
  description: string;
  logo: string;
  logoType: "image" | "text";
  connected: boolean;
  category: string;
  tags?: ("featured" | "popular" | "beta" | "verified" | "new")[]; // NEW
}
```

**Badge Component:**
```tsx
function ConnectorStatusBadge({ type }: { type: string }) {
  const config = {
    featured: { 
      label: "Featured", 
      icon: "🏆",
      className: "bg-orange-100 text-orange-700 border-orange-300 dark:bg-orange-900/30 dark:text-orange-400"
    },
    popular: { 
      label: "Popular", 
      icon: "⚡",
      className: "bg-purple-100 text-purple-700 border-purple-300 dark:bg-purple-900/30 dark:text-purple-400"
    },
    beta: { 
      label: "Beta", 
      icon: "🧪",
      className: "bg-blue-100 text-blue-700 border-blue-300 dark:bg-blue-900/30 dark:text-blue-400"
    },
    verified: { 
      label: "Verified", 
      icon: "✓",
      className: "bg-green-100 text-green-700 border-green-300 dark:bg-green-900/30 dark:text-green-400"
    },
    new: { 
      label: "New", 
      icon: "🆕",
      className: "bg-pink-100 text-pink-700 border-pink-300 dark:bg-pink-900/30 dark:text-pink-400"
    },
  };
  
  const { label, icon, className } = config[type];
  
  return (
    <Badge className={`text-xs ${className}`}>
      {icon} {label}
    </Badge>
  );
}
```

**Positioning:**
- Add `relative` to card container
- Position badges absolutely in top-right
- Stack multiple badges vertically if needed

---

#### Change 1.6: Add Category Tags Below Description
**Current State:**
- Category data exists but not displayed

**Required Changes:**
- Add category tag display below description text
- Use colored badges matching category

**Category Color Mapping:**
```tsx
const categoryStyles = {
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

**Render Location:**
- After description paragraph
- Before action buttons
- Small text size (`text-xs`)

---

### Phase 2: Configuration Sheet Redesign (Est. 3-4 hours)

#### Change 2.1: Replace Dialog with Sheet
**Current State:**
- Line 802-901: Uses Dialog component
  ```tsx
  <Dialog open={configDialogOpen} onOpenChange={setConfigDialogOpen}>
    <DialogContent className="sm:max-w-[550px]">
  ```

**Required Changes:**
- Replace with Sheet component
- Change trigger state variable name
- Update max width to 700px

**New Implementation:**
```tsx
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from "./ui/sheet";

// State change
const [configSheetOpen, setConfigSheetOpen] = useState(false);

// Component
<Sheet open={configSheetOpen} onOpenChange={setConfigSheetOpen}>
  <SheetContent className="sm:max-w-[700px] overflow-y-auto">
    {/* Content */}
  </SheetContent>
</Sheet>
```

**Why Sheet vs Dialog:**
- Sheet slides in from right (less jarring)
- Maintains page context (can still see main page)
- More space (700px vs 550px)
- Modern pattern (matches Teams, Slack, Notion)

---

#### Change 2.2: Add Large Connector Logo to Sheet Header
**Current State:**
- Line 804-808: Basic text-only header

**Required Changes:**
- Add large connector logo (64x64)
- Display connector name and description
- Add animated connection status badge

**New Header Structure:**
```tsx
<SheetHeader>
  <div className="flex items-start gap-4 mb-4">
    {/* Large Logo */}
    <div className="shrink-0">
      <ConnectorLogo 
        logo={selectedConnector.logo}
        logoType={selectedConnector.logoType}
        name={selectedConnector.name}
        size="lg" // 64x64 instead of 48x48
      />
    </div>
    
    {/* Title & Description */}
    <div className="flex-1">
      <SheetTitle className="text-2xl mb-1">
        {selectedConnector.name}
      </SheetTitle>
      <SheetDescription className="text-base">
        {selectedConnector.description}
      </SheetDescription>
    </div>
    
    {/* Animated Status Badge */}
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
    >
      {selectedConnector.connected ? (
        <Badge className="bg-green-100 text-green-700">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Connected
        </Badge>
      ) : (
        <Badge variant="outline">Not Connected</Badge>
      )}
    </motion.div>
  </div>
</SheetHeader>
```

---

#### Change 2.3: Implement Tabbed Interface
**Current State:**
- Line 811-884: All form fields in single scrolling div

**Required Changes:**
- Wrap form content in Tabs component
- Create 3 tabs: General Settings, Permissions, Status
- Move existing fields to General tab
- Create new Permissions tab
- Create new Status tab

**Tab Structure:**
```tsx
import { Tabs, TabsList, TabsTrigger, TabsContent } from "./ui/tabs";
import { Settings, Shield, Activity } from "lucide-react";

<Tabs defaultValue="general" className="mt-6">
  <TabsList className="grid w-full grid-cols-3">
    <TabsTrigger value="general">
      <Settings className="h-4 w-4 mr-2" />
      General
    </TabsTrigger>
    <TabsTrigger value="permissions">
      <Shield className="h-4 w-4 mr-2" />
      Permissions
    </TabsTrigger>
    <TabsTrigger value="status">
      <Activity className="h-4 w-4 mr-2" />
      Status
    </TabsTrigger>
  </TabsList>

  <TabsContent value="general" className="space-y-6">
    {/* Existing form fields go here */}
  </TabsContent>

  <TabsContent value="permissions" className="space-y-6">
    {/* New permissions UI */}
  </TabsContent>

  <TabsContent value="status" className="space-y-6">
    {/* New status UI */}
  </TabsContent>
</Tabs>
```

---

#### Change 2.4: Create Permissions Tab (NEW FEATURE)
**Current State:**
- No permissions management exists

**Required Changes:**
- Add `permissions` property to Connector interface
- Create permissions toggle UI
- Add permissions state management

**Interface Update:**
```typescript
interface Connector {
  // ... existing properties
  permissions?: {
    read: boolean;
    write: boolean;
    execute: boolean;
  };
}
```

**Permissions Tab UI:**
```tsx
<TabsContent value="permissions" className="space-y-6">
  <div className="space-y-4">
    <div className="flex items-center justify-between p-4 border rounded-lg">
      <div className="space-y-1">
        <Label className="text-base">Read Access</Label>
        <p className="text-sm text-muted-foreground">
          Allow {selectedConnector.name} to read data from Ablefield
        </p>
      </div>
      <Switch 
        checked={permissions.read} 
        onCheckedChange={(checked) => updatePermission('read', checked)}
      />
    </div>

    <div className="flex items-center justify-between p-4 border rounded-lg">
      <div className="space-y-1">
        <Label className="text-base">Write Access</Label>
        <p className="text-sm text-muted-foreground">
          Allow {selectedConnector.name} to write data to Ablefield
        </p>
      </div>
      <Switch 
        checked={permissions.write} 
        onCheckedChange={(checked) => updatePermission('write', checked)}
      />
    </div>

    <div className="flex items-center justify-between p-4 border rounded-lg">
      <div className="space-y-1">
        <Label className="text-base">Execute Access</Label>
        <p className="text-sm text-muted-foreground">
          Allow {selectedConnector.name} to trigger automated workflows
        </p>
      </div>
      <Switch 
        checked={permissions.execute} 
        onCheckedChange={(checked) => updatePermission('execute', checked)}
      />
    </div>
  </div>

  <div className="bg-muted p-4 rounded-lg">
    <p className="text-sm text-muted-foreground">
      <strong>Note:</strong> Changing permissions may require reconnecting the integration.
    </p>
  </div>
</TabsContent>
```

---

#### Change 2.5: Create Status Tab (NEW FEATURE)
**Current State:**
- No connection testing or logs exist

**Required Changes:**
- Add connection status display
- Add "Test Connection" button
- Add connection logs section
- Add mock testing functionality

**Status Tab UI:**
```tsx
<TabsContent value="status" className="space-y-6">
  {/* Connection Status Card */}
  <div className="border rounded-lg p-6 bg-muted/50">
    <div className="flex items-center justify-between mb-4">
      <div>
        <Label className="text-base mb-1">Connection Status</Label>
        <p className="text-sm text-muted-foreground">
          {selectedConnector.connected 
            ? "Successfully connected to " + selectedConnector.name
            : "Not currently connected"
          }
        </p>
      </div>
      
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring" }}
      >
        {selectedConnector.connected ? (
          <CheckCircle2 className="h-12 w-12 text-green-500" />
        ) : (
          <XCircle className="h-12 w-12 text-muted-foreground" />
        )}
      </motion.div>
    </div>
    
    {selectedConnector.connected && (
      <div className="text-sm space-y-2">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Connected Since:</span>
          <span className="font-medium">Jan 15, 2025 at 2:30 PM</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Last Tested:</span>
          <span className="font-medium">Oct 17, 2025 at 9:45 AM</span>
        </div>
      </div>
    )}
  </div>

  {/* Test Connection Button */}
  <Button 
    onClick={handleTestConnection}
    disabled={testing}
    className="w-full"
  >
    {testing ? (
      <>
        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
        Testing Connection...
      </>
    ) : (
      <>
        <Play className="h-4 w-4 mr-2" />
        Test Connection
      </>
    )}
  </Button>

  {/* Connection Logs */}
  <div className="space-y-2">
    <Label className="text-base">Connection Logs</Label>
    <ScrollArea className="h-[200px] rounded-md border bg-muted/30 p-4">
      {connectionLogs.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-8">
          No connection logs yet
        </p>
      ) : (
        <div className="space-y-2">
          {connectionLogs.map((log, index) => (
            <div key={index} className="flex items-start gap-3 text-sm">
              <span className="text-muted-foreground shrink-0 font-mono">
                {log.timestamp}
              </span>
              <span className={
                log.type === 'success' ? 'text-green-600' : 
                log.type === 'error' ? 'text-red-600' : 
                'text-foreground'
              }>
                {log.message}
              </span>
            </div>
          ))}
        </div>
      )}
    </ScrollArea>
  </div>
</TabsContent>
```

**Mock Test Connection Handler:**
```tsx
const [testing, setTesting] = useState(false);
const [connectionLogs, setConnectionLogs] = useState([]);

const handleTestConnection = async () => {
  setTesting(true);
  
  // Add "Testing..." log
  addLog('info', 'Initiating connection test...');
  
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // Simulate success/failure (80% success rate)
  const success = Math.random() > 0.2;
  
  if (success) {
    addLog('success', '✓ Connection test successful');
    showSuccessToast('Connection test passed!');
  } else {
    addLog('error', '✗ Connection test failed: Timeout');
    showErrorToast('Connection test failed');
  }
  
  setTesting(false);
};

const addLog = (type, message) => {
  const timestamp = new Date().toLocaleTimeString();
  setConnectionLogs(prev => [{ timestamp, type, message }, ...prev].slice(0, 20));
};
```

---

#### Change 2.6: Animate Connection Toggle
**Current State:**
- Line 232-240 (and similar in other forms): Static switch

**Required Changes:**
- Add motion animation wrapper
- Animate on state change
- Show intermediate "Connecting..." state

**Animated Toggle:**
```tsx
import { motion } from "motion/react";

{/* Replace existing toggle with: */}
<div className="flex items-center justify-between pt-4 border-t">
  <Label htmlFor="mark-connected" className="cursor-pointer">
    Connected
  </Label>
  
  <div className="flex items-center gap-3">
    {/* Show status text with animation */}
    <motion.span
      key={markAsConnected ? 'connected' : 'disconnected'}
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className="text-sm"
    >
      {markAsConnected ? (
        <span className="text-green-600 font-medium">Active</span>
      ) : (
        <span className="text-muted-foreground">Inactive</span>
      )}
    </motion.span>
    
    {/* Animated switch wrapper */}
    <motion.div
      animate={{ 
        scale: markAsConnected ? [1, 1.1, 1] : 1 
      }}
      transition={{ duration: 0.3 }}
    >
      <Switch
        id="mark-connected"
        checked={markAsConnected}
        onCheckedChange={handleConnectionToggle}
      />
    </motion.div>
  </div>
</div>
```

---

### Phase 3: Marketplace Features (Est. 4-5 hours)

#### Change 3.1: Add Search Bar
**Current State:**
- No search functionality

**Required Changes:**
- Add search input at top of page
- Add search state
- Implement real-time filtering

**Search Bar UI:**
```tsx
import { Search } from "lucide-react";

{/* Add below page header, before grid */}
<div className="mb-6">
  <div className="relative">
    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
    <Input
      type="text"
      placeholder="Search connectors by name or description..."
      value={searchQuery}
      onChange={(e) => setSearchQuery(e.target.value)}
      className="pl-10 h-12 text-base"
    />
  </div>
</div>
```

**State & Logic:**
```tsx
const [searchQuery, setSearchQuery] = useState("");

const filteredConnectors = useMemo(() => {
  return connectors.filter(connector => {
    const searchLower = searchQuery.toLowerCase();
    return (
      connector.name.toLowerCase().includes(searchLower) ||
      connector.description.toLowerCase().includes(searchLower) ||
      connector.category.toLowerCase().includes(searchLower)
    );
  });
}, [connectors, searchQuery]);
```

---

#### Change 3.2: Add Filter Controls
**Current State:**
- No filtering options

**Required Changes:**
- Add status filter dropdown
- Add category filter dropdown
- Add sort dropdown
- Implement filter logic

**Filter Bar UI:**
```tsx
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Filter } from "lucide-react";

<div className="flex flex-wrap gap-3 mb-6">
  {/* Status Filter */}
  <Select value={statusFilter} onValueChange={setStatusFilter}>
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
  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
    <SelectTrigger className="w-[200px]">
      <SelectValue placeholder="Category" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="all">All Categories</SelectItem>
      <SelectItem value="automation">Automation</SelectItem>
      <SelectItem value="cloud">Cloud</SelectItem>
      <SelectItem value="accessibility">Accessibility</SelectItem>
      <SelectItem value="analytics">Analytics</SelectItem>
      <SelectItem value="ai">AI</SelectItem>
      <SelectItem value="project-management">Project Management</SelectItem>
      <SelectItem value="documents">Documents</SelectItem>
      <SelectItem value="communication">Communication</SelectItem>
    </SelectContent>
  </Select>

  {/* Sort */}
  <Select value={sortBy} onValueChange={setSortBy}>
    <SelectTrigger className="w-[180px]">
      <SelectValue placeholder="Sort by" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="name">Name (A-Z)</SelectItem>
      <SelectItem value="popular">Most Popular</SelectItem>
      <SelectItem value="recent">Recently Added</SelectItem>
    </SelectContent>
  </Select>

  {/* Clear Filters */}
  {(searchQuery || statusFilter !== 'all' || categoryFilter !== 'all' || sortBy !== 'name') && (
    <Button 
      variant="ghost" 
      size="sm"
      onClick={clearAllFilters}
      className="ml-auto"
    >
      <X className="h-4 w-4 mr-2" />
      Clear Filters
    </Button>
  )}
</div>
```

**Filter State & Logic:**
```tsx
const [statusFilter, setStatusFilter] = useState("all");
const [categoryFilter, setCategoryFilter] = useState("all");
const [sortBy, setSortBy] = useState("name");

const filteredAndSortedConnectors = useMemo(() => {
  let result = [...connectors];

  // Search filter
  if (searchQuery) {
    const searchLower = searchQuery.toLowerCase();
    result = result.filter(c =>
      c.name.toLowerCase().includes(searchLower) ||
      c.description.toLowerCase().includes(searchLower) ||
      c.category.toLowerCase().includes(searchLower)
    );
  }

  // Status filter
  if (statusFilter === "connected") {
    result = result.filter(c => c.connected);
  } else if (statusFilter === "not-connected") {
    result = result.filter(c => !c.connected);
  }

  // Category filter
  if (categoryFilter !== "all") {
    result = result.filter(c => c.category === categoryFilter);
  }

  // Sort
  result.sort((a, b) => {
    if (sortBy === "name") {
      return a.name.localeCompare(b.name);
    } else if (sortBy === "popular") {
      const aPopular = a.tags?.includes("popular") ? 1 : 0;
      const bPopular = b.tags?.includes("popular") ? 1 : 0;
      return bPopular - aPopular;
    } else if (sortBy === "recent") {
      const aNew = a.tags?.includes("new") ? 1 : 0;
      const bNew = b.tags?.includes("new") ? 1 : 0;
      return bNew - aNew;
    }
    return 0;
  });

  return result;
}, [connectors, searchQuery, statusFilter, categoryFilter, sortBy]);

const clearAllFilters = () => {
  setSearchQuery("");
  setStatusFilter("all");
  setCategoryFilter("all");
  setSortBy("name");
};
```

---

#### Change 3.3: Add Featured Section
**Current State:**
- All connectors shown in single grid

**Required Changes:**
- Define featured connector IDs
- Separate featured from regular connectors
- Create 2-column featured section
- Keep 3-column grid for regular connectors

**Featured Section UI:**
```tsx
// Define featured connectors
const featuredIds = ["uipath", "jaws-inspect", "azure", "jira-cloud"];

// Separate connectors
const featuredConnectors = filteredAndSortedConnectors.filter(c => 
  featuredIds.includes(c.id)
);
const regularConnectors = filteredAndSortedConnectors.filter(c => 
  !featuredIds.includes(c.id)
);

return (
  <div className="w-full">
    {/* ... Search and filters ... */}

    {/* Featured Section */}
    {featuredConnectors.length > 0 && (
      <div className="mb-10">
        <div className="flex items-center gap-2 mb-4">
          <Star className="h-5 w-5 text-orange-500 fill-orange-500" />
          <h2 className="text-2xl text-brand-blue dark:text-white">
            Featured Integrations
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {featuredConnectors.map(connector => (
            <ConnectorCard 
              key={connector.id} 
              connector={connector}
              featured={true}
            />
          ))}
        </div>
      </div>
    )}

    {/* All Connectors Section */}
    <div className="mb-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl text-brand-blue dark:text-white">
          All Integrations
        </h2>
        <span className="text-sm text-muted-foreground">
          {regularConnectors.length} available
        </span>
      </div>
    </div>
    
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {regularConnectors.map(connector => (
        <ConnectorCard 
          key={connector.id} 
          connector={connector}
        />
      ))}
      
      {/* Add Custom Integration Card */}
      <AddCustomIntegrationCard />
    </div>
  </div>
);
```

---

#### Change 3.4: Create "Add Custom Integration" Card
**Current State:**
- Custom integration note buried in footer (line 795-799)

**Required Changes:**
- Remove footer note
- Create special card in grid
- Style with dashed border
- Add CTA button

**Custom Integration Card:**
```tsx
function AddCustomIntegrationCard() {
  const handleRequestIntegration = () => {
    showSuccessToast("Request form will open in new window");
    // In real implementation: window.open('/request-integration', '_blank')
  };

  return (
    <div className="bg-card rounded-lg border-2 border-dashed border-muted-foreground/25 p-6 
      flex flex-col items-center justify-center min-h-[280px]
      hover:border-brand-teal/50 hover:bg-muted/30
      transition-all duration-200 cursor-pointer group"
      onClick={handleRequestIntegration}
    >
      {/* Icon */}
      <div className="h-16 w-16 rounded-lg bg-muted/50 flex items-center justify-center mb-4
        group-hover:bg-brand-teal/10 transition-colors">
        <Plus className="h-8 w-8 text-muted-foreground group-hover:text-brand-teal transition-colors" />
      </div>
      
      {/* Title */}
      <h3 className="text-lg font-medium text-brand-blue dark:text-white mb-2">
        Custom Integration
      </h3>
      
      {/* Description */}
      <p className="text-sm text-muted-foreground text-center mb-4 max-w-[250px]">
        Need a specific integration for your organization? We can help build it.
      </p>
      
      {/* CTA Button */}
      <Button variant="outline" size="sm" className="group-hover:border-brand-teal group-hover:text-brand-teal">
        <Mail className="h-4 w-4 mr-2" />
        Request Integration
      </Button>
    </div>
  );
}
```

---

#### Change 3.5: Update Connector Data with Tags
**Current State:**
- Line 43-125: Basic connector data

**Required Changes:**
- Add `tags` array to each connector
- Define which connectors are featured/popular/beta/etc.

**Updated Data:**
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
    tags: ["featured", "popular", "verified"], // NEW
  },
  {
    id: "aws",
    name: "Amazon Web Services",
    description: "Amazon Hosting • Storage",
    logo: awsLogo,
    logoType: "image",
    connected: false,
    category: "cloud",
    tags: ["popular", "verified"], // NEW
  },
  {
    id: "azure",
    name: "Azure",
    description: "Microsoft • Identity Management",
    logo: azureLogo,
    logoType: "image",
    connected: true,
    category: "cloud",
    tags: ["featured", "popular", "verified"], // NEW
  },
  {
    id: "jaws-inspect",
    name: "JAWS Inspect",
    description: "Freedom Scientific • Screen Reader",
    logo: jawsLogo,
    logoType: "image",
    connected: true,
    category: "accessibility",
    tags: ["featured", "popular"], // NEW
  },
  {
    id: "power-bi",
    name: "Power BI",
    description: "Microsoft • Business Intelligence",
    logo: powerbiLogo,
    logoType: "image",
    connected: false,
    category: "analytics",
    tags: ["verified"], // NEW
  },
  {
    id: "jira-cloud",
    name: "Jira Cloud",
    description: "Atlassian • Issue Management",
    logo: atlassianLogo,
    logoType: "image",
    connected: true,
    category: "project-management",
    tags: ["featured", "popular", "verified"], // NEW
  },
  {
    id: "openai",
    name: "OpenAI",
    description: "OpenAI & LLM Integration",
    logo: openaiLogo,
    logoType: "image",
    connected: false,
    category: "ai",
    tags: ["new", "beta"], // NEW
  },
  {
    id: "adobe-pdf",
    name: "Adobe PDF Services",
    description: "Adobe • PDF Integration",
    logo: adobeLogo,
    logoType: "image",
    connected: false,
    category: "documents",
    tags: ["verified"], // NEW
  },
  {
    id: "teams",
    name: "Teams",
    description: "Microsoft • Messaging",
    logo: teamsLogo,
    logoType: "image",
    connected: true,
    category: "communication",
    tags: ["popular", "verified"], // NEW
  },
];
```

---

## Implementation Strategy

### Component Architecture Decision
**Option A: Refactor in Place** (Recommended)
- Modify ConnectorsPage.tsx directly
- Extract card rendering into inline component
- Keep all logic in one file
- Pros: Simple, no file coordination issues
- Cons: Large file (will grow to ~1200 lines)

**Option B: Extract Components**
- Create separate files: ConnectorCard.tsx, ConnectorConfigSheet.tsx, etc.
- Distribute logic across files
- Pros: Better separation of concerns
- Cons: More files to manage, state sharing complexity

**RECOMMENDATION**: Option A for now, can refactor to Option B later

---

### Implementation Order

#### Week 5, Session 1 (2-3 hours): Phase 1 - Card Interactivity
1. Update Connector interface (add tags property)
2. Update initialConnectors data (add tags to all)
3. Add hover states to card container
4. Add focus rings to cards and buttons
5. Add icons to buttons (import lucide-react icons)
6. Implement dynamic primary button logic
7. Create ConnectorStatusBadge inline component
8. Add status badges to cards
9. Create category tag rendering
10. Test hover states, focus rings, button hierarchy

**Validation**:
- [ ] Cards lift on hover
- [ ] Focus ring visible when tabbing
- [ ] Primary button changes based on connection state
- [ ] Icons appear on all buttons
- [ ] Status badges display correctly
- [ ] Category tags show with proper colors

---

#### Week 5, Session 2 (3-4 hours): Phase 2 - Configuration Sheet
1. Import Sheet components
2. Replace Dialog with Sheet
3. Update state variable names
4. Add large logo to Sheet header
5. Add animated status badge to header
6. Import Tabs components
7. Wrap form content in Tabs
8. Create 3 tab triggers (General, Permissions, Status)
9. Move existing form fields to General tab
10. Create Permissions tab UI (3 permission toggles)
11. Create Status tab UI (status display, test button, logs)
12. Add animation to connection toggle
13. Implement mock test connection functionality
14. Add connection logs state and display

**Validation**:
- [ ] Sheet slides in from right
- [ ] Large connector logo displays
- [ ] Tabs switch correctly
- [ ] All existing form fields work in General tab
- [ ] Permissions toggles functional
- [ ] Test connection button works
- [ ] Connection logs display
- [ ] Connection toggle animates

---

#### Week 5, Session 3 (4-5 hours): Phase 3 - Marketplace Features
1. Add search bar UI
2. Add search state and logic
3. Add filter dropdowns (status, category, sort)
4. Add filter state and logic
5. Implement combined filter/search/sort logic
6. Add "Clear Filters" button
7. Define featured connector IDs
8. Separate featured from regular connectors
9. Create Featured section layout
10. Create AddCustomIntegrationCard component
11. Remove old footer note
12. Add results count displays
13. Test all filters work correctly
14. Test responsive behavior

**Validation**:
- [ ] Search filters in real-time
- [ ] Status filter works
- [ ] Category filter works
- [ ] Sort options work
- [ ] Clear filters button works
- [ ] Featured section displays 2 columns
- [ ] Custom integration card appears in grid
- [ ] Results count accurate
- [ ] Responsive on mobile

---

### Testing Checklist

#### Functionality Testing
- [ ] All existing features still work (no regressions)
- [ ] Search filters connectors correctly
- [ ] All filter combinations work
- [ ] Sort options reorder correctly
- [ ] Primary button changes based on connection state
- [ ] Sheet opens and closes properly
- [ ] All tabs switch correctly
- [ ] Form submission still saves data
- [ ] Test connection button works
- [ ] Connection logs display
- [ ] Hover states on all cards
- [ ] Custom integration card clickable

#### Accessibility Testing (CRITICAL - 508 Compliance)
- [ ] All cards keyboard navigable
- [ ] Focus ring visible on all interactive elements
- [ ] Tab order is logical (search → filters → featured → grid)
- [ ] Sheet traps focus when open
- [ ] Focus returns to trigger on sheet close
- [ ] All buttons have accessible labels
- [ ] All images have alt text
- [ ] Status changes announced to screen readers
- [ ] Color contrast meets WCAG AA (use contrast checker)
- [ ] Works with NVDA screen reader
- [ ] Works with JAWS screen reader

#### Visual/UI Testing
- [ ] Hover states smooth on all cards
- [ ] Animations not janky (60fps)
- [ ] Badges aligned correctly
- [ ] Category tags display properly
- [ ] Icons aligned in buttons
- [ ] Sheet width appropriate (700px)
- [ ] Tabs styled correctly
- [ ] Featured section visually distinct
- [ ] Custom integration card stands out
- [ ] Spacing consistent

#### Dark Mode Testing
- [ ] All colors adjust properly
- [ ] Badges readable in dark mode
- [ ] Focus rings visible in dark mode
- [ ] Category tags visible
- [ ] Sheet background correct
- [ ] Shadows appropriate
- [ ] Hover states work in dark mode

#### Responsive Testing
- [ ] Mobile (375px): Single column, filters stack
- [ ] Tablet (768px): 2 columns
- [ ] Desktop (1024px+): 3 columns
- [ ] Search bar responsive
- [ ] Filter dropdowns stack on mobile
- [ ] Sheet width adapts on mobile
- [ ] Featured section responsive
- [ ] Buttons don't overflow on mobile

---

## Risk Assessment

### High Risk Items

#### Risk 1: 508 Compliance Failure
**Severity**: CRITICAL  
**Probability**: Low (if following plan)  
**Mitigation**:
- Use `focus-visible` not `focus` for rings
- Test with actual screen readers (NVDA, JAWS)
- Use automated accessibility checker (axe DevTools)
- Ensure all interactive elements are keyboard accessible

#### Risk 2: State Management Complexity
**Severity**: Medium  
**Probability**: Medium  
**Mitigation**:
- Keep all state in ConnectorsPage component
- Use useMemo for filtered/sorted data
- Don't overengineer with complex state libraries
- Document state flow in comments

#### Risk 3: Animation Performance
**Severity**: Low  
**Probability**: Low  
**Mitigation**:
- Use CSS transitions where possible (better performance)
- Only use Motion for complex animations
- Test on lower-end devices
- Reduce animation complexity if needed

### Medium Risk Items

#### Risk 4: Dark Mode Edge Cases
**Severity**: Medium  
**Probability**: Medium  
**Mitigation**:
- Test every new color in both light and dark modes
- Use Tailwind's dark: prefix consistently
- Check contrast ratios for all badge colors
- Test on actual dark background, not just preview

#### Risk 5: Responsive Layout Issues
**Severity**: Medium  
**Probability**: Medium  
**Mitigation**:
- Test on real devices, not just browser DevTools
- Use Tailwind's responsive breakpoints
- Test all filter combinations on mobile
- Ensure Sheet doesn't overflow on small screens

### Low Risk Items

#### Risk 6: Filter Logic Bugs
**Severity**: Low  
**Probability**: Low  
**Mitigation**:
- Use useMemo to prevent recalculation bugs
- Test all filter combinations
- Add empty state messaging
- Handle edge cases (no results)

---

## Success Criteria

### Must Have (MVP)
- ✅ Cards have hover states (lift + shadow)
- ✅ Focus rings visible for keyboard users (508 compliant)
- ✅ Primary button highlighted based on connection state
- ✅ Icons on all buttons
- ✅ Sheet (side panel) instead of Dialog
- ✅ Large connector logo in Sheet header
- ✅ Tabbed interface (General, Permissions, Status)
- ✅ Animated connection toggle
- ✅ Search bar functional
- ✅ Status filter functional
- ✅ Category filter functional
- ✅ Featured section separated
- ✅ Custom integration card in grid

### Should Have (Polish)
- ✅ Status badges (Featured, Popular, etc.)
- ✅ Category tags below descriptions
- ✅ Connection test functionality
- ✅ Connection logs
- ✅ Sort options
- ✅ Clear filters button
- ✅ Results count display
- ✅ Smooth animations throughout

### Nice to Have (Future)
- ⏸️ Entrance animations for cards (staggered)
- ⏸️ Empty state illustrations (no results)
- ⏸️ Advanced filters (tags filter)
- ⏸️ Connector analytics (usage stats)
- ⏸️ Bulk actions (disconnect all, etc.)

---

## File Modification Summary

### Files to Modify
1. **`/components/ConnectorsPage.tsx`** - MAJOR REFACTOR
   - ~500 lines of changes
   - Add imports (lucide-react icons, Sheet, Tabs, motion)
   - Update Connector interface
   - Update initialConnectors data
   - Add state variables (search, filters, sort)
   - Add filter/search logic
   - Update card rendering (hover, focus, buttons)
   - Replace Dialog with Sheet
   - Add tabs to forms
   - Add new Permissions and Status tabs
   - Separate featured/regular sections
   - Add custom integration card

### Files to Create
- **NONE** (Option A: Refactor in place)
- *Future*: Could extract components later for better organization

### Files to NOT Modify
- All individual config form components (UiPathConfigForm, etc.) - These will be wrapped in tabs but their internal structure stays the same

---

## Timeline Estimate

| Phase | Task | Time | Total |
|-------|------|------|-------|
| **Phase 1** | Card Interactivity | | **2-3 hours** |
| | Update interfaces & data | 30 min | |
| | Add hover states & focus rings | 45 min | |
| | Dynamic primary buttons | 30 min | |
| | Add icons | 15 min | |
| | Status badges | 30 min | |
| | Category tags | 30 min | |
| **Phase 2** | Configuration Sheet | | **3-4 hours** |
| | Replace Dialog with Sheet | 30 min | |
| | Add large logo to header | 30 min | |
| | Implement tabs | 45 min | |
| | Create Permissions tab | 45 min | |
| | Create Status tab | 60 min | |
| | Animate connection toggle | 30 min | |
| **Phase 3** | Marketplace Features | | **4-5 hours** |
| | Search bar | 45 min | |
| | Filter controls | 60 min | |
| | Filter logic | 60 min | |
| | Featured section | 45 min | |
| | Custom integration card | 30 min | |
| | Polish & testing | 60 min | |
| **Testing** | Full QA pass | | **2-3 hours** |
| | | **TOTAL** | **11-15 hours** |

---

## Next Steps

1. **Review this plan** with stakeholders
2. **Prioritize phases** if timeline needs compression
3. **Set up testing environment** (screen readers, devices)
4. **Begin Phase 1 implementation** when approved
5. **Conduct accessibility audit** after Phase 1
6. **Gather feedback** after each phase
7. **Document changes** as we go

---

## Questions for Stakeholders

1. **Featured Connectors**: Confirm which 4 connectors should be featured
2. **Custom Integration**: What should happen when user clicks "Request Integration"?
3. **Permissions**: Should permissions actually control API behavior or just UI?
4. **Connection Testing**: Should this actually call an API or stay mocked?
5. **Timeline**: Is 11-15 hours acceptable or do we need to cut scope?
6. **Accessibility**: Do we need formal 508 certification or just compliance?

---

*This plan represents a comprehensive analysis of client feedback and provides a clear roadmap for implementation. All changes are mapped to specific UI elements and include technical details for developers.*
