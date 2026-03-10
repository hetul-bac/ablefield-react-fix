# Header.tsx Update Summary

## Changes Still Needed

The Header.tsx file has been partially updated but still needs the following changes to meet requirements:

### 1. Remove ALL Icons from Main Navigation ❌
**Current State**: Icons are still present with conditional rendering
```typescript
{!(fontSizeLevel === "large" || fontSizeLevel === "extra-large") && (
  <Sparkles className="w-4 h-4 mr-2" />
)}
Website Check
```

**Required State**: NO icons at all
```typescript
Website Check
```

### 2. Change Inactive Color to #717182 ❌
**Current State**: Using `text-brand-teal`
```typescript
className="text-brand-teal hover:text-brand-blue ..."
```

**Required State**: Using `text-[#717182]`
```typescript
className="text-[#717182] hover:text-brand-blue ..."
```

### 3. Add Dashboard Dropdown to Main Navigation ❌
**Current State**: Not present in desktop nav

**Required State**: Add dropdown before other nav items
```typescript
<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button 
      variant="ghost" 
      size="sm"
      className={
        currentPage.startsWith("dashboard")
          ? "text-brand-blue bg-card ..."
          : "text-[#717182] hover:text-brand-blue ..."
      }
    >
      Dashboard
      <ChevronDown className="w-4 h-4 ml-1" />
    </Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem onClick={() => onNavigate("dashboard-a")}>
      Dashboard A (Operational)
    </DropdownMenuItem>
    <DropdownMenuItem onClick={() => onNavigate("dashboard-b")}>
      Dashboard B (Reports)
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

### 4. Add Historical Reports to Main Navigation ❌
**Current State**: Not present in desktop nav

**Required State**: Add after Connectors
```typescript
<Button 
  variant="ghost" 
  size="sm" 
  onClick={() => onNavigate("historical-reports")}
  className={
    currentPage === "historical-reports"
      ? "text-brand-blue bg-card ..."
      : "text-[#717182] hover:text-brand-blue ..."
  }
>
  Historical Reports
</Button>
```

### 5. Update User Dropdown - Remove Dashboard & Historical Reports ❌
**Current State**: Still has these items

**Required State**: Only show:
- Profile Settings
- Logout

### 6. Fix Dashboard and Historical Reports Handlers ❌
**Current State**:
```typescript
const handleDashboard = () => {
  console.log("Opening dashboard...");
};
```

**Required State**:
```typescript
const handleDashboard = () => {
  onNavigate("dashboard-a");
};

const handleHistoricalReports = () => {
  onNavigate("historical-reports");
};
```

### 7. Update Mobile Menu ❌
**Current State**: Has Dashboard and Historical Reports in user section

**Required State**: Add to main navigation section
```typescript
<nav className="flex flex-col gap-2 mt-6">
  {/* Dashboard Section */}
  <div className="mb-2">
    <p className="text-xs uppercase text-muted-foreground px-3 mb-2">
      Dashboard
    </p>
    <Button onClick={() => handleMobileNavigate("dashboard-a")}>
      Dashboard A (Operational)
    </Button>
    <Button onClick={() => handleMobileNavigate("dashboard-b")}>
      Dashboard B (Reports)
    </Button>
  </div>
  
  {/* Main Nav Items */}
  <Button onClick={() => handleMobileNavigate("website-check-v2")}>
    Website Check
  </Button>
  {/* ... other items ... */}
  <Button onClick={() => handleMobileNavigate("historical-reports")}>
    Historical Reports
  </Button>
</nav>
```

## Summary Checklist

- [ ] Remove ALL icons from desktop main navigation
- [ ] Change inactive color from `text-brand-teal` to `text-[#717182]`
- [ ] Add Dashboard dropdown to desktop nav
- [ ] Add Historical Reports button to desktop nav
- [ ] Remove Dashboard from user dropdown
- [ ] Remove Historical Reports from user dropdown
- [ ] Fix dashboard handler to navigate to dashboard-a
- [ ] Fix historical reports handler to navigate to historical-reports
- [ ] Update mobile menu structure
- [ ] Remove icons from mobile menu (optional, but consistent)
