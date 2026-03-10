# Email Report Recipients Feature - Implementation Plan

## 📋 Overview

Add functionality to allow users to specify email recipients and attachment format when the "Send email report after scan" option is enabled.

---

## 🎯 Requirements

Based on the screenshot provided:

### Input Fields Required:
1. **Recipient Email(s)** - Text input with comma-separated emails
   - Label: "Recipient email(s), comma-separated"
   - Example: `kaushal.panchal@bacancy.com`
   - Validation: Email format validation
   - Support: Multiple emails separated by commas

2. **Attach Report As** - Dropdown selection for report format
   - Options: PDF, CSV, HTML, JSON
   - Default: PDF
   - Visual: Badge-style display with remove (X) button
   - Allow multiple format selection

---

## 🎨 Design Approach

### Option 1: Collapsible/Expandable Section (RECOMMENDED ✅)
**Pros:**
- Cleaner UI flow
- Less disruptive to user experience
- Keeps related settings together
- No extra click to open dialog

**Implementation:**
- When "Send email report after scan" switch is enabled → expand section below
- When switch is disabled → collapse section
- Smooth animation transition

### Option 2: Dialog/Popup
**Pros:**
- More focused experience
- Can show additional information

**Cons:**
- Requires extra click
- More disruptive to workflow

**Decision: Go with Option 1 (Expandable Section)**

---

## 📐 UI Layout Design

### Current Structure:
```
┌─────────────────────────────────────────────────────┐
│ Advanced Scan Settings                              │
├─────────────────────────────────────────────────────┤
│ Send email report after scan              [Switch]  │
│ Enable AI remediation learning [PRO]      [Switch]  │
│ Create Jira tickets automatically [PRO]   [Switch]  │
│ Trigger agentic AI automation [PRO]       [Switch]  │
└─────────────────────────────────────────────────────┘
```

### New Structure (When Email Report is ON):
```
┌─────────────────────────────────────────────────────┐
│ Advanced Scan Settings                              │
├─────────────────────────────────────────────────────┤
│ Send email report after scan              [Switch]  │
│                                                      │
│ ┌─────────────────────────────────────────────────┐ │
│ │ 📧 Email Report Settings                        │ │
│ │                                                  │ │
│ │ Recipient email(s), comma-separated        ⓘ   │ │
│ │ ┌────────────────────────────────────────────┐ │ │
│ │ │ user@example.com, user2@example.com       │ │ │
│ │ └────────────────────────────────────────────┘ │ │
│ │                                                  │ │
│ │ Attach report as:                                │ │
│ │ [PDF ×] [Dropdown ▼]                            │ │
│ │                                                  │ │
│ └─────────────────────────────────────────────────┘ │
│                                                      │
│ Enable AI remediation learning [PRO]      [Switch]  │
│ Create Jira tickets automatically [PRO]   [Switch]  │
│ Trigger agentic AI automation [PRO]       [Switch]  │
└─────────────────────────────────────────────────────┘
```

---

## 🔧 Technical Implementation

### State Management

```typescript
// New state variables to add
const [sendEmailReport, setSendEmailReport] = useState(false);
const [recipientEmails, setRecipientEmails] = useState("");
const [reportFormats, setReportFormats] = useState<string[]>(["PDF"]);
const [emailError, setEmailError] = useState("");
```

### Email Validation Logic

```typescript
const validateEmails = (emailString: string): boolean => {
  if (!emailString.trim()) {
    setEmailError("Please enter at least one email address");
    return false;
  }
  
  const emails = emailString.split(",").map(e => e.trim());
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  const invalidEmails = emails.filter(email => !emailRegex.test(email));
  
  if (invalidEmails.length > 0) {
    setEmailError(`Invalid email(s): ${invalidEmails.join(", ")}`);
    return false;
  }
  
  setEmailError("");
  return true;
};
```

### Report Format Management

```typescript
const availableFormats = [
  { value: "PDF", label: "PDF" },
  { value: "CSV", label: "CSV" },
  { value: "HTML", label: "HTML" },
  { value: "JSON", label: "JSON" },
];

const addReportFormat = (format: string) => {
  if (!reportFormats.includes(format)) {
    setReportFormats([...reportFormats, format]);
  }
};

const removeReportFormat = (format: string) => {
  setReportFormats(reportFormats.filter(f => f !== format));
};
```

---

## 📦 Components to Use

### Existing Components:
- ✅ `Switch` - For toggling email report
- ✅ `Input` - For email input
- ✅ `Label` - For labels
- ✅ `Select` - For format dropdown
- ✅ `Badge` - For displaying selected formats
- ✅ `Tooltip` - For help icon

### New Components Needed:
- ✅ Motion/Animation (from `motion/react`) - For smooth expand/collapse
- ✅ `X` icon from `lucide-react` - For removing formats

---

## 🎯 Implementation Steps

### Step 1: Update State Variables (Both Scanner Forms)
- [ ] Add `sendEmailReport` state
- [ ] Add `recipientEmails` state
- [ ] Add `reportFormats` state
- [ ] Add `emailError` state

### Step 2: Create Email Validation Function
- [ ] Create `validateEmails()` function
- [ ] Handle comma-separated validation
- [ ] Set appropriate error messages

### Step 3: Create Format Management Functions
- [ ] Create `addReportFormat()` function
- [ ] Create `removeReportFormat()` function
- [ ] Ensure no duplicates

### Step 4: Build Email Report Settings Section
- [ ] Create expandable container
- [ ] Add email input field with label
- [ ] Add tooltip with help text
- [ ] Add error message display
- [ ] Add format selection dropdown
- [ ] Add selected format badges with remove buttons

### Step 5: Add Animation
- [ ] Import `motion` from `motion/react`
- [ ] Wrap email settings in `motion.div`
- [ ] Add smooth expand/collapse animation
- [ ] Set appropriate animation duration

### Step 6: Wire Up Switch Toggle
- [ ] Connect switch to `sendEmailReport` state
- [ ] Show/hide email settings based on switch
- [ ] Clear email data when switch is turned off

### Step 7: Update Scan Logic
- [ ] Validate emails before scanning (if enabled)
- [ ] Include email settings in scan request
- [ ] Show appropriate toast messages

### Step 8: Testing
- [ ] Test email validation
- [ ] Test multiple emails (comma-separated)
- [ ] Test format selection
- [ ] Test format removal
- [ ] Test animation smoothness
- [ ] Test in both ScannerForm and ScannerFormV2

---

## 🎨 Styling Details

### Colors (Brand Consistency):
- **Input Border:** `border-gray-200 dark:border-[oklch(0.269_0_0)]`
- **Background:** `bg-gray-50 dark:bg-[oklch(0.205_0_0)]`
- **Error Text:** `text-red-600 dark:text-red-400`
- **Help Icon:** `text-gray-400 hover:text-gray-600`

### Spacing:
- **Container Padding:** `p-4`
- **Section Gap:** `space-y-3`
- **Label Margin:** `mb-2`

### Animation:
```typescript
<motion.div
  initial={{ height: 0, opacity: 0 }}
  animate={{ height: "auto", opacity: 1 }}
  exit={{ height: 0, opacity: 0 }}
  transition={{ duration: 0.3, ease: "easeInOut" }}
>
```

---

## 📝 Example Code Structure

### Email Report Settings Section:

```tsx
{/* Email Report Switch */}
<div className="flex items-center justify-between">
  <Label htmlFor="email-report" className="cursor-pointer font-normal">
    Send email report after scan
  </Label>
  <Switch
    id="email-report"
    checked={sendEmailReport}
    onCheckedChange={setSendEmailReport}
  />
</div>

{/* Expandable Email Settings */}
{sendEmailReport && (
  <motion.div
    initial={{ height: 0, opacity: 0 }}
    animate={{ height: "auto", opacity: 1 }}
    exit={{ height: 0, opacity: 0 }}
    transition={{ duration: 0.3, ease: "easeInOut" }}
    className="overflow-hidden"
  >
    <div className="mt-4 p-4 border rounded-lg bg-gray-50 dark:bg-[oklch(0.205_0_0)] border-gray-200 dark:border-[oklch(0.269_0_0)] space-y-4">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-sm font-medium text-brand-blue dark:text-white">
          📧 Email Report Settings
        </span>
      </div>

      {/* Email Input */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Label htmlFor="recipient-emails" className="text-sm">
            Recipient email(s), comma-separated
          </Label>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>
                <Info className="h-4 w-4 text-gray-400" />
              </TooltipTrigger>
              <TooltipContent>
                <p className="max-w-xs">
                  Enter one or more email addresses separated by commas.
                  Reports will be sent to all recipients after the scan completes.
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <Input
          id="recipient-emails"
          type="text"
          placeholder="user@example.com, user2@example.com"
          value={recipientEmails}
          onChange={(e) => {
            setRecipientEmails(e.target.value);
            setEmailError("");
          }}
          onBlur={() => validateEmails(recipientEmails)}
          className={emailError ? "border-red-500" : ""}
        />
        {emailError && (
          <p className="text-sm text-red-600 dark:text-red-400">
            {emailError}
          </p>
        )}
      </div>

      {/* Report Format Selection */}
      <div className="space-y-2">
        <Label htmlFor="report-format" className="text-sm">
          Attach report as:
        </Label>
        <div className="flex items-center gap-2 flex-wrap">
          {/* Display selected formats as badges */}
          {reportFormats.map((format) => (
            <Badge
              key={format}
              className="bg-brand-blue dark:bg-brand-teal text-white flex items-center gap-1 px-3 py-1"
            >
              {format}
              <button
                onClick={() => removeReportFormat(format)}
                className="ml-1 hover:text-gray-200"
                aria-label={`Remove ${format}`}
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
          
          {/* Dropdown to add more formats */}
          <Select onValueChange={addReportFormat}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Add format" />
            </SelectTrigger>
            <SelectContent>
              {availableFormats
                .filter(f => !reportFormats.includes(f.value))
                .map((format) => (
                  <SelectItem key={format.value} value={format.value}>
                    {format.label}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  </motion.div>
)}
```

---

## 🧪 Testing Checklist

### Functionality:
- [ ] Switch toggles email settings visibility
- [ ] Email input accepts text
- [ ] Comma-separated emails are validated correctly
- [ ] Invalid emails show error message
- [ ] Valid emails clear error message
- [ ] Format dropdown shows available options
- [ ] Selected formats display as badges
- [ ] Format removal (X button) works
- [ ] Cannot select duplicate formats
- [ ] Scan validation checks email if enabled
- [ ] Toast messages appear appropriately

### UI/UX:
- [ ] Animation is smooth
- [ ] No layout shift during expand/collapse
- [ ] Proper spacing between elements
- [ ] Colors match brand design system
- [ ] Tooltip appears on hover
- [ ] Error states are visible
- [ ] Dark mode works correctly
- [ ] Responsive on mobile/tablet

### Edge Cases:
- [ ] Empty email string validation
- [ ] Single email validation
- [ ] Multiple valid emails
- [ ] Multiple invalid emails
- [ ] Mixed valid/invalid emails
- [ ] Email with spaces
- [ ] All formats selected
- [ ] No formats selected (validation)
- [ ] Switch toggled multiple times quickly

---

## 📂 Files to Modify

### Primary Files:
1. **`/components/ScannerFormV2.tsx`** - Main implementation
2. **`/components/ScannerForm.tsx`** - Legacy implementation (same feature)

### Supporting Files:
- None (uses existing components)

---

## 🎯 Success Criteria

✅ User can toggle email report feature on/off
✅ Email settings appear smoothly when enabled
✅ User can enter multiple comma-separated emails
✅ Email validation works correctly
✅ User can select multiple report formats
✅ User can remove selected formats
✅ Settings are validated before scan
✅ Appropriate error messages are shown
✅ Design matches brand system
✅ Works in both light and dark mode
✅ Responsive on all devices
✅ Animation is smooth and professional

---

## 🚀 Estimated Timeline

- **State Setup:** 15 minutes
- **Email Validation Logic:** 20 minutes
- **Format Management Logic:** 15 minutes
- **UI Implementation:** 45 minutes
- **Animation Setup:** 15 minutes
- **Testing & Bug Fixes:** 30 minutes

**Total: ~2.5 hours**

---

## 💡 Future Enhancements (Out of Scope)

- [ ] Email preview before sending
- [ ] Save email templates
- [ ] Schedule report delivery
- [ ] Custom email subject/message
- [ ] Report delivery history
- [ ] Email verification/confirmation

---

## 📌 Notes

- Feature will be implemented in both `ScannerForm.tsx` and `ScannerFormV2.tsx` for consistency
- Email sending is simulated (backend integration required for production)
- Validation happens on blur and before scan
- Default format is PDF
- At least one format must be selected if email report is enabled
- Maximum 10 email addresses recommended (can add validation)

---

## ✅ Ready to Implement

This plan provides a complete blueprint for implementing the email report recipients feature. The implementation will use existing UI components and follow the established design system.

**Next Step:** Begin implementation in `/components/ScannerFormV2.tsx`
