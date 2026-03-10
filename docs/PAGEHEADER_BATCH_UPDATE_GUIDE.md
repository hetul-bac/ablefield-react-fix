# PageHeader Batch Update Guide

## Standard Pattern for All Pages

### 1. Import Statement (Add to top of file)
```tsx
import { PageHeader } from "./PageHeader";
// If using breadcrumbs:
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "./ui/breadcrumb";
// If using tabs:
import { Tabs, TabsList, TabsTrigger } from "./ui/tabs";
```

### 2. Standard Component Structure
```tsx
export function ComponentName() {
  // ... state and logic ...

  return (
    <>
      {/* Page Header */}
      <PageHeader
        title="Page Title"
        description="Page description"
        actions={<Button>Action</Button>}  // Optional
      />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Page content goes here */}
      </div>
    </>
  );
}
```

### 3. Remove Old Header Markup
**REMOVE** any existing header markup like:
```tsx
{/* OLD - REMOVE THIS */}
<div>
  <h1 className="text-3xl...">Title</h1>
  <p className="text-muted-foreground">Description</p>
</div>
```

### 4. Wrap Content in Standard Container
**CHANGE FROM**:
```tsx
<div className="space-y-8">
  {/* content */}
</div>
```

**CHANGE TO**:
```tsx
<>
  <PageHeader title="..." description="..." />
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
    {/* content */}
  </div>
</>
```

---

## Quick Reference by Page Type

### Type A: Basic Pages (Title + Description Only)
```tsx
<PageHeader
  title="Page Name"
  description="Brief description"
/>
```
**Examples**: InfoPage, SitemapPage, RoleAccessPage, PermissionsPage

### Type B: Pages with Actions
```tsx
<PageHeader
  title="Page Name"
  description="Brief description"
  actions={
    <Button className="bg-brand-blue hover:bg-brand-blue/90 text-white">
      <Plus className="w-4 h-4 mr-2" />
      Action Name
    </Button>
  }
/>
```
**Examples**: ProjectsPage, TeamManagementPage, UserManagementPageWithTabs

### Type C: Pages with Tabs
```tsx
const [activeTab, setActiveTab] = useState("tab1");

<PageHeader
  title="Page Name"
  description="Brief description"
  tabs={
    <Tabs value={activeTab} onValueChange={setActiveTab}>
      <TabsList>
        <TabsTrigger value="tab1">Tab 1</TabsTrigger>
        <TabsTrigger value="tab2">Tab 2</TabsTrigger>
      </TabsList>
    </Tabs>
  }
/>
```
**Examples**: SettingsPage, ProfileSettingsPage, BillingPage, ManualCheckPage

### Type D: Pages with Breadcrumbs
```tsx
<PageHeader
  breadcrumb={
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/parent">Parent</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Current Page</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  }
  title="Page Name"
  description="Brief description"
  actions={<Button>Action</Button>}
/>
```
**Examples**: ReportDetailPage, ScanResultsPage, CourseDetailPage

---

## AppContent.tsx Route Wrapper Updates

**REMOVE** all duplicate header markup from AppContent.tsx routes.

**CHANGE FROM**:
```tsx
<Route
  path="/some-page"
  element={
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <div className="mb-8">
        <h1 className="text-3xl...">Title</h1>
        <p className="text-lg...">Description</p>
      </div>
      <SomePage />
    </div>
  }
/>
```

**CHANGE TO**:
```tsx
<Route
  path="/some-page"
  element={<SomePage />}
/>
```

The PageHeader component handles its own full-width background, while the content wrapper is inside each component.

---

## Compliance Pages Special Pattern

Compliance pages need badges in the header:

```tsx
<PageHeader
  title="Financial Compliance (SOX)"
  description="Navigate SOX IT General Controls with automated policy advisors"
  actions={
    <>
      <Badge className="bg-green-100 text-green-700 border-0">
        Monitoring Active
      </Badge>
      <Button>Generate Report</Button>
    </>
  }
  tabs={...}
/>
```

---

## Pages Requiring AppContent.tsx Updates

All compliance framework pages currently have headers in AppContent.tsx that need to be removed:
- /compliance/financials
- /compliance/healthcare
- /compliance/workforce
- /accessibility

These routes should be simplified to just render the component directly.

---

## Testing Checklist

After updating each page:
- [ ] PageHeader displays correctly
- [ ] Title and description are visible
- [ ] Actions/buttons work as expected
- [ ] Content container width matches other pages (max-w-7xl)
- [ ] Padding and spacing look consistent
- [ ] Breadcrumbs navigate correctly (if applicable)
- [ ] Tabs switch properly (if applicable)
- [ ] Dark mode renders correctly
- [ ] Mobile responsive layout works
- [ ] No duplicate headers visible
