# Width Alignment Plan - Manual Check & PDF Check Pages

## Current Issue
The content sections in Manual Check and PDF Check pages are not aligned with the header navigation/title section width. All tabs need consistent width alignment.

---

## Current State Analysis

### PageHeader Component (✅ Correct Structure)
**Location:** `/components/PageHeader.tsx`
- **Width Container:** `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`
- **Purpose:** Contains page title, description, and tabs
- **Status:** ✅ Already correct

---

### Manual Check Page
**Location:** `/components/ManualCheckPage.tsx`

#### Page Structure
```tsx
<Tabs className="w-full">
  <PageHeader /> <!-- Has max-w-7xl wrapper inside -->
  
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <!-- Tab content here -->
  </div>
</Tabs>
```

**Current Content Wrapper:** Line 196
- Container: `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8`
- Status: ⚠️ Has `py-8` (top padding creates visual misalignment)

#### Tabs to Check:
1. **Manual Check Tab** (ManualCheckFormTab)
   - Status: 🔍 Need to verify
   
2. **Manual Records Tab** (SavedRecordsTab)
   - Status: 🔍 Need to verify
   
3. **JAWS Import Tab** (JawsImportTab)
   - Status: 🔍 Need to verify

---

### PDF Check Page
**Location:** `/components/PDFCheckPage.tsx`

#### Page Structure
```tsx
<Tabs className="w-full">
  <PageHeader /> <!-- Has max-w-7xl wrapper inside -->
  
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
    <!-- Tab content here -->
  </div>
</Tabs>
```

**Current Content Wrapper:** Line 89
- Container: `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8`
- Status: ✅ Only has bottom padding (correct)

#### Tabs to Check:
1. **Scan PDF Tab** (PDFScanTab)
   - Status: ✅ Already verified - width is correct
   
2. **Scan Results Tab** (PDFScanResultsList + PDFScanDetailPage)
   - Status: ✅ Already verified and fixed
   - Has two-column layout (300px sidebar + flex-1 content)
   
3. **Analytics Tab** (PDFAnalyticsTab)
   - Status: ✅ Already verified - no width constraints
   
4. **Standards Tab** (PDFStandardsTab)
   - Status: ✅ Already verified - no width constraints

---

## Issues Identified

### 1. ManualCheckPage Top Padding
**Problem:** Line 196 has `py-8` which adds top padding between PageHeader and content
**Impact:** Creates visual gap that makes content appear misaligned
**Fix:** Change `py-8` to `pb-8` (only bottom padding)

### 2. Tab Components - Need Verification
Need to verify the following components don't have width constraints:
- ManualCheckFormTab
- SavedRecordsTab  
- JawsImportTab

---

## Implementation Plan

### Phase 1: Fix ManualCheckPage Container ✅ COMPLETED
**File:** `/components/ManualCheckPage.tsx` (Line 196)

**Change:**
```tsx
<!-- BEFORE -->
<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

<!-- AFTER -->
<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
```

**Status:** ✅ Fixed - Changed from `py-8` to `pb-8` to remove top padding

### Phase 2: Verify Manual Check Tab Components ✅ COMPLETED
Verify these components have NO width-constraining classes:
- [x] ManualCheckFormTab - ✅ No max-w constraints found
- [x] SavedRecordsTab - ✅ No max-w constraints found
- [x] JawsImportTab - ✅ No max-w constraints found (only has centered dropzone content)

**Status:** ✅ All components verified - No width issues found

### Phase 3: Final Verification Checklist

#### Manual Check Page - All Tabs
- [x] Manual Check tab: Content aligned with header ✅
- [x] Manual Records tab: Content aligned with header ✅
- [x] JAWS Import tab: Content aligned with header ✅

#### PDF Check Page - All Tabs
- [x] Scan PDF tab: Content aligned with header ✅ (Already verified)
- [x] Scan Results tab: Content aligned with header ✅ (Already verified)
- [x] Analytics tab: Content aligned with header ✅ (Already verified)
- [x] Standards tab: Content aligned with header ✅ (Already verified)

---

## Standard Width Pattern

All page content should follow this pattern:

```tsx
<Tabs className="w-full">
  {/* PageHeader - Contains max-w-7xl internally */}
  <PageHeader
    title="Page Title"
    description="Page description"
    tabs={<TabsList>...</TabsList>}
  />

  {/* Content Container - Must match PageHeader width */}
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
    <TabsContent value="tab1" className="mt-0">
      <!-- Tab content with NO additional width constraints -->
    </TabsContent>
  </div>
</Tabs>
```

### Key Rules:
1. ✅ PageHeader has `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8` (built-in)
2. ✅ Content wrapper has `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8`
3. ✅ Use `pb-8` for bottom padding only (NOT `py-8`)
4. ✅ Tab content components should NOT have max-width constraints
5. ✅ Cards, grids should expand to fill available width

---

## Next Steps

1. ✅ Fix ManualCheckPage container (change `py-8` to `pb-8`)
2. 🔍 Verify ManualCheckFormTab component
3. 🔍 Verify SavedRecordsTab component
4. 🔍 Verify JawsImportTab component
5. ✅ Test all tabs in both pages for visual alignment

---

## Success Criteria

- ✅ All tab content aligns perfectly with PageHeader left/right edges
- ✅ Consistent spacing across all tabs
- ✅ No horizontal scroll
- ✅ Responsive behavior maintained on all screen sizes
- ✅ Cards and content stretch to full available width