import {
  Download,
  Upload,
  Play,
  FileText,
  Settings,
  Plus,
  Trash2,
  Edit,
  Check,
  X,
  AlertTriangle,
  CheckCircle2,
  Info,
  Sparkles,
  Shield,
  Users,
  Clock,
  TrendingUp,
  Search,
  Filter,
  ArrowRight,
  ExternalLink,
  FileDown,
  Type,
  Copy,
} from "lucide-react";
import { PageHeader } from "./PageHeader";
import { useState } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Progress } from "./ui/progress";
import { Switch } from "./ui/switch";
import { Checkbox } from "./ui/checkbox";
import { Label } from "./ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

export function UIComponentShowcase() {
  const [switchChecked, setSwitchChecked] = useState(false);
  const [checkboxChecked, setCheckboxChecked] = useState(false);

  return (
    <div className='min-h-screen bg-gray-50 dark:bg-gray-900'>
      {/* Page Header Example */}
      <PageHeader
        title='UI Component Library'
        description='A comprehensive showcase of all UI components and design patterns used across Ablefield Web Accessibility Checker'
        actions={
          <>
            <Button variant='outline' size='default'>
              <FileDown className='h-4 w-4' />
              Export Guide
            </Button>
            <Button
              size='default'
              className='bg-brand-blue hover:bg-brand-blue/90 text-white'
            >
              <ExternalLink className='h-4 w-4' />
              Documentation
            </Button>
          </>
        }
      />

      {/* Main Content */}
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8'>
        {/* PageHeader Component Section */}
        <Card className='p-6 bg-white border border-border'>
          <h2 className='text-2xl mb-6'>PageHeader Component (New!)</h2>

          <div className='space-y-6'>
            <div>
              <h3 className='text-xl mb-3'>Overview</h3>
              <p className='text-muted-foreground mb-4'>
                The PageHeader component provides a consistent, reusable page
                title section that follows shadcn/ui design patterns. Use it at
                the top of every page for a unified user experience.
              </p>
            </div>

            <div className='space-y-4'>
              <h3 className='text-xl mb-3'>Examples</h3>

              {/* Example 1 */}
              <div className='border rounded-lg overflow-hidden'>
                <div className='bg-muted/50 px-4 py-2 border-b'>
                  <p className='text-sm'>Basic Title Only</p>
                </div>
                <div className='bg-background'>
                  <PageHeader title='Reports' bordered={false} />
                </div>
                <div className='bg-muted/20 px-4 py-3 border-t'>
                  <code className='text-sm'>
                    {'<PageHeader title="Reports" />'}
                  </code>
                </div>
              </div>

              {/* Example 2 */}
              <div className='border rounded-lg overflow-hidden'>
                <div className='bg-muted/50 px-4 py-2 border-b'>
                  <p className='text-sm'>Title + Description</p>
                </div>
                <div className='bg-background'>
                  <PageHeader
                    title='Compliance Healthcare'
                    description='Monitor HIPAA compliance controls, security safeguards, and evidence management'
                    bordered={false}
                  />
                </div>
                <div className='bg-muted/20 px-4 py-3 border-t'>
                  <code className='text-sm'>
                    {'<PageHeader title="..." description="..." />'}
                  </code>
                </div>
              </div>

              {/* Example 3 */}
              <div className='border rounded-lg overflow-hidden'>
                <div className='bg-muted/50 px-4 py-2 border-b'>
                  <p className='text-sm'>
                    Full Featured (Title + Description + Actions)
                  </p>
                </div>
                <div className='bg-background'>
                  <PageHeader
                    title='Dashboard'
                    description='AI for Adaptive Assurance: Empowering organizations to achieve accessibility and compliance'
                    bordered={false}
                    actions={
                      <>
                        <Button variant='outline' size='default'>
                          <FileDown className='h-4 w-4' />
                          Export
                        </Button>
                        <Button
                          size='default'
                          className='bg-brand-blue hover:bg-brand-blue/90 text-white'
                        >
                          <Plus className='h-4 w-4' />
                          New Project
                        </Button>
                      </>
                    }
                  />
                </div>
                <div className='bg-muted/20 px-4 py-3 border-t'>
                  <code className='text-sm block'>
                    {
                      '<PageHeader title="..." description="..." actions={<>...</>} />'
                    }
                  </code>
                </div>
              </div>

              {/* Example 4 - Transparent */}
              <div className='border rounded-lg overflow-hidden'>
                <div className='bg-muted/50 px-4 py-2 border-b'>
                  <p className='text-sm'>Settings Page</p>
                </div>
                <div className='bg-background'>
                  <PageHeader
                    title='Settings'
                    description='Configure your workspace preferences and integrations'
                    bordered={false}
                    actions={
                      <Button variant='outline' size='default'>
                        <Settings className='h-4 w-4' />
                        Advanced
                      </Button>
                    }
                  />
                </div>
                <div className='bg-muted/20 px-4 py-3 border-t'>
                  <code className='text-sm'>
                    {'<PageHeader title="..." description="..." />'}
                  </code>
                </div>
              </div>
            </div>

            {/* Props Reference */}
            <div className='mt-6 p-4 bg-muted/30 rounded-lg'>
              <h4 className='text-lg mb-3'>Props Reference</h4>
              <div className='space-y-2 text-sm'>
                <div className='grid grid-cols-4 gap-4 pb-2 border-b'>
                  <div className='font-semibold'>Prop</div>
                  <div className='font-semibold'>Type</div>
                  <div className='font-semibold'>Required</div>
                  <div className='font-semibold'>Description</div>
                </div>
                <div className='grid grid-cols-4 gap-4 py-2'>
                  <div>
                    <code>title</code>
                  </div>
                  <div>string</div>
                  <div>✅ Yes</div>
                  <div>Page title text</div>
                </div>
                <div className='grid grid-cols-4 gap-4 py-2 bg-background/50'>
                  <div>
                    <code>description</code>
                  </div>
                  <div>string</div>
                  <div>❌ No</div>
                  <div>Supporting text</div>
                </div>
                <div className='grid grid-cols-4 gap-4 py-2'>
                  <div>
                    <code>actions</code>
                  </div>
                  <div>ReactNode</div>
                  <div>❌ No</div>
                  <div>Action buttons</div>
                </div>
                <div className='grid grid-cols-4 gap-4 py-2 bg-background/50'>
                  <div>
                    <code>bordered</code>
                  </div>
                  <div>boolean</div>
                  <div>❌ No</div>
                  <div>Show border (default: true)</div>
                </div>
                <div className='grid grid-cols-4 gap-4 py-2'>
                  <div>
                    <code>variant</code>
                  </div>
                  <div>"default" | "transparent"</div>
                  <div>❌ No</div>
                  <div>Background style</div>
                </div>
              </div>
            </div>

            {/* Usage Tips */}
            <div className='mt-6 p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg'>
              <h4 className='text-lg mb-3 text-blue-900 dark:text-blue-100'>
                💡 Usage Tips
              </h4>
              <ul className='space-y-2 text-sm text-blue-800 dark:text-blue-200'>
                <li>
                  • Use PageHeader at the top of every page before main content
                </li>
                <li>
                  • Wrap main content in container with padding:{" "}
                  <code className='bg-blue-100 dark:bg-blue-900 px-2 py-0.5 rounded'>
                    container mx-auto px-4 sm:px-6 lg:px-8 py-8
                  </code>
                </li>
                <li>• Limit action buttons to 2-3 for better UX</li>
                <li>• Keep descriptions concise (1-2 sentences max)</li>
                <li>
                  • Use Primary Blue for internal page actions (not Orange)
                </li>
              </ul>
            </div>
          </div>
        </Card>

        {/* Buttons Section */}
        <Card className='p-6 bg-white border border-border'>
          <h2 className='text-2xl mb-6'>Buttons</h2>

          {/* Primary CTA Buttons (Orange) - RESTRICTED USE */}
          <div className='space-y-4 mb-8'>
            <h3 className='text-xl'>
              CTA Button (Orange #FF6B35) - RESTRICTED USE ONLY
            </h3>
            <p className='text-sm text-muted-foreground mb-2'>
              <strong>⚠️ Use ONLY on:</strong> Landing page hero, Website Scan
              button, Manual Entry save, PDF Scan button, JAWS Upload
            </p>
            <p className='text-sm text-muted-foreground mb-4 italic'>
              This is the high-contrast action color for primary conversion
              elements only. Most buttons should use Primary Blue instead.
            </p>
            <div className='flex flex-wrap gap-4'>
              <Button className='bg-[#FF6B35] hover:bg-[#FF6B35]/90 text-white'>
                Start Free Trial
              </Button>
              <Button
                className='bg-[#FF6B35] hover:bg-[#FF6B35]/90 text-white'
                size='sm'
              >
                <Upload className='w-4 h-4 mr-2' />
                Scan Website
              </Button>
              <Button
                className='bg-[#FF6B35] hover:bg-[#FF6B35]/90 text-white'
                size='lg'
              >
                <Plus className='w-5 h-5 mr-2' />
                Save Manual Check
              </Button>
              <Button
                className='bg-[#FF6B35] hover:bg-[#FF6B35]/90 text-white'
                size='xl'
              >
                <CheckCircle2 className='w-5 h-5 mr-2' />
                Hero CTA - XL Size
              </Button>
            </div>
          </div>

          {/* Primary Blue Buttons */}
          <div className='space-y-4 mb-8'>
            <h3 className='text-xl'>Primary Button (Brand Blue #1e3a8a)</h3>
            <p className='text-sm text-muted-foreground mb-4'>
              <strong>Main action buttons</strong> used throughout the
              application for primary actions. This is the standard button for
              most use cases.
            </p>
            <div className='flex flex-wrap gap-4'>
              <Button
                className='bg-brand-blue hover:bg-brand-blue/90 text-white'
                size='sm'
              >
                <Play className='w-4 h-4 mr-2' />
                Small (h-8)
              </Button>
              <Button className='bg-brand-blue hover:bg-brand-blue/90 text-white'>
                Default (h-10)
              </Button>
              <Button
                className='bg-brand-blue hover:bg-brand-blue/90 text-white'
                size='lg'
              >
                <Plus className='w-5 h-5 mr-2' />
                Large (h-12)
              </Button>
              <Button
                className='bg-brand-blue hover:bg-brand-blue/90 text-white'
                size='xl'
              >
                <Download className='w-5 h-5 mr-2' />
                Extra Large (h-14)
              </Button>
              <Button
                className='bg-brand-blue hover:bg-brand-blue/90 text-white'
                disabled
              >
                Processing...
              </Button>
            </div>
          </div>

          {/* Secondary Teal Buttons */}
          <div className='space-y-4 mb-8'>
            <h3 className='text-xl'>Secondary Button (Teal #0d9488)</h3>
            <p className='text-sm text-muted-foreground mb-4'>
              <strong>Secondary actions</strong> and alternative options. Use
              when you need visual distinction from primary blue.
            </p>
            <div className='flex flex-wrap gap-4'>
              <Button
                className='bg-brand-teal hover:bg-brand-teal/90 text-white'
                size='sm'
              >
                <Users className='w-4 h-4 mr-2' />
                Small (h-8)
              </Button>
              <Button className='bg-brand-teal hover:bg-brand-teal/90 text-white'>
                Save Changes
              </Button>
              <Button
                className='bg-brand-teal hover:bg-brand-teal/90 text-white'
                size='lg'
              >
                <Check className='w-5 h-5 mr-2' />
                Large (h-12)
              </Button>
              <Button
                className='bg-brand-teal hover:bg-brand-teal/90 text-white'
                disabled
              >
                Saving...
              </Button>
            </div>
          </div>

          {/* Outline Buttons */}
          <div className='space-y-4 mb-8'>
            <h3 className='text-xl'>Outline Buttons</h3>
            <p className='text-sm text-muted-foreground mb-4'>
              <strong>Tertiary actions</strong> with 1px border. Available in
              default (gray), blue, and teal variants.
            </p>
            <div className='flex flex-wrap gap-4'>
              <Button variant='outline'>Default Outline</Button>
              <Button variant='outline' size='sm'>
                <FileText className='w-4 h-4 mr-2' />
                Small
              </Button>
              <Button
                variant='outline'
                className='border border-brand-blue text-brand-blue hover:bg-brand-blue hover:text-white'
              >
                <Shield className='w-4 h-4 mr-2' />
                Blue Outline (1px)
              </Button>
              <Button
                variant='outline'
                className='border border-brand-teal text-brand-teal hover:bg-brand-teal hover:text-white'
              >
                <Download className='w-4 h-4 mr-2' />
                Teal Outline (1px)
              </Button>
              <Button variant='outline' disabled>
                Disabled
              </Button>
            </div>
          </div>

          {/* Ghost Buttons */}
          <div className='space-y-4 mb-8'>
            <h3 className='text-xl'>Ghost/Tertiary Buttons</h3>
            <p className='text-sm text-muted-foreground mb-4'>
              <strong>Minimal visual weight</strong> for tertiary actions, icon
              buttons, and menu items.
            </p>
            <div className='flex flex-wrap gap-4'>
              <Button variant='ghost'>More Options</Button>
              <Button variant='ghost' size='sm'>
                <Settings className='w-4 h-4 mr-2' />
                Settings
              </Button>
              <Button variant='ghost' size='icon' aria-label='Edit'>
                <Edit className='w-4 h-4' aria-hidden='true' />
              </Button>
              <Button variant='ghost' size='icon' aria-label='Search'>
                <Search className='w-4 h-4' aria-hidden='true' />
              </Button>
            </div>
          </div>

          {/* Destructive Buttons */}
          <div className='space-y-4 mb-8'>
            <h3 className='text-xl'>Destructive Buttons</h3>
            <p className='text-sm text-muted-foreground mb-4'>
              <strong>Dangerous actions</strong> like delete, remove, or
              irreversible operations.
            </p>
            <div className='flex flex-wrap gap-4'>
              <Button variant='destructive'>Delete Account</Button>
              <Button variant='destructive' size='sm'>
                <Trash2 className='w-4 h-4 mr-2' />
                Remove
              </Button>
              <Button variant='destructive' disabled>
                Deleting...
              </Button>
            </div>
          </div>

          {/* Link Buttons */}
          <div className='space-y-4'>
            <h3 className='text-xl'>Link Buttons</h3>
            <p className='text-sm text-muted-foreground mb-4'>
              <strong>Text-based navigation</strong> with underline on hover.
              Standardized with icon on right.
            </p>
            <div className='flex flex-wrap gap-4'>
              <Button
                variant='link'
                className='text-brand-blue hover:text-brand-teal'
              >
                Learn More
                <ArrowRight className='w-4 h-4 ml-1' />
              </Button>
              <Button
                variant='link'
                size='sm'
                className='text-brand-blue hover:text-brand-teal'
              >
                View Documentation
                <ExternalLink className='w-3 h-3 ml-1' />
              </Button>
              <Button
                variant='link'
                className='text-brand-teal hover:text-brand-blue'
              >
                View All Reports
                <ArrowRight className='w-4 h-4 ml-1' />
              </Button>
            </div>
          </div>
        </Card>

        {/* Badges Section */}
        <Card className='p-6 bg-white border border-border'>
          <h2 className='text-2xl mb-6'>Badges</h2>

          <div className='space-y-6'>
            {/* Status Badges */}
            <div className='space-y-4'>
              <h3 className='text-xl'>Status Badges</h3>
              <div className='flex flex-wrap gap-3'>
                <Badge className='bg-green-100 text-green-700 border-0'>
                  Active
                </Badge>
                <Badge className='bg-blue-100 text-blue-700 border-0'>
                  In Progress
                </Badge>
                <Badge className='bg-yellow-100 text-yellow-700 border-0'>
                  Pending
                </Badge>
                <Badge className='bg-red-100 text-red-700 border-0'>
                  Failed
                </Badge>
                <Badge className='bg-gray-100 text-gray-700 border-0'>
                  Inactive
                </Badge>
              </div>
            </div>

            {/* Risk Level Badges */}
            <div className='space-y-4'>
              <h3 className='text-xl'>Risk Level Badges</h3>
              <div className='flex flex-wrap gap-3'>
                <Badge className='bg-red-100 text-red-700 border-0'>High</Badge>
                <Badge className='bg-yellow-100 text-yellow-700 border-0'>
                  Medium
                </Badge>
                <Badge className='bg-blue-100 text-blue-700 border-0'>
                  Low
                </Badge>
              </div>
            </div>

            {/* Brand Badges */}
            <div className='space-y-4'>
              <h3 className='text-xl'>Brand Badges</h3>
              <div className='flex flex-wrap gap-3'>
                <Badge className='bg-[#FF6B35] text-white border-0'>
                  <Sparkles className='w-3 h-3 mr-1' />
                  Best Value
                </Badge>
                <Badge className='bg-brand-blue text-white border-0'>
                  Live
                </Badge>
                <Badge className='bg-brand-teal text-white border-0'>New</Badge>
              </div>
            </div>

            {/* Outline Badges */}
            <div className='space-y-4'>
              <h3 className='text-xl'>Outline Badges</h3>
              <div className='flex flex-wrap gap-3'>
                <Badge variant='outline'>Default</Badge>
                <Badge variant='outline' className='text-xs'>
                  Small
                </Badge>
                <Badge
                  variant='outline'
                  className='border-brand-blue text-brand-blue'
                >
                  Brand Blue
                </Badge>
                <Badge
                  variant='outline'
                  className='border-brand-teal text-brand-teal'
                >
                  Brand Teal
                </Badge>
              </div>
            </div>
          </div>
        </Card>

        {/* Cards Section */}
        <Card className='p-6 bg-white border border-border'>
          <h2 className='text-2xl mb-6'>Cards</h2>
          <p className='text-sm text-muted-foreground mb-6'>
            All cards have white backgrounds and grey borders throughout the
            application
          </p>

          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
            <Card className='p-4 bg-white border border-border'>
              <h3 className='mb-2'>Standard Card</h3>
              <p className='text-sm text-muted-foreground'>
                Default card with white background and grey border
              </p>
            </Card>

            <Card className='p-4 bg-white border border-border'>
              <div className='flex items-center justify-between mb-3'>
                <h3>Card with Icon</h3>
                <Shield className='w-5 h-5 text-brand-blue' />
              </div>
              <p className='text-sm text-muted-foreground'>
                Card with header icon
              </p>
            </Card>

            <Card className='p-4 bg-white border border-border'>
              <div className='flex items-center gap-3 mb-3'>
                <div className='w-10 h-10 rounded-full bg-brand-blue/10 flex items-center justify-center'>
                  <Users className='w-5 h-5 text-brand-blue' />
                </div>
                <div>
                  <h3>Metric Card</h3>
                  <p className='text-2xl'>1,234</p>
                </div>
              </div>
            </Card>
          </div>
        </Card>

        {/* Form Inputs Section */}
        <Card className='p-6 bg-white border border-border'>
          <h2 className='text-2xl mb-6'>Form Inputs</h2>
          <p className='text-sm text-muted-foreground mb-6'>
            All inputs use teal focus with single border transition (no double
            borders or rings)
          </p>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
            <div className='space-y-2'>
              <Label htmlFor='input-default'>Default Input</Label>
              <Input id='input-default' placeholder='Enter text...' />
            </div>

            <div className='space-y-2'>
              <Label htmlFor='input-disabled'>Disabled Input</Label>
              <Input id='input-disabled' placeholder='Disabled' disabled />
            </div>

            <div className='space-y-2'>
              <Label htmlFor='input-icon'>Input with Icon</Label>
              <div className='relative'>
                <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground' />
                <Input
                  id='input-icon'
                  placeholder='Search...'
                  className='pl-9'
                />
              </div>
            </div>

            <div className='space-y-2'>
              <Label htmlFor='input-error'>Input with Error</Label>
              <Input
                id='input-error'
                placeholder='Error state'
                className='border-red-500'
              />
              <p className='text-xs text-red-600'>This field is required</p>
            </div>

            <div className='space-y-2 md:col-span-2'>
              <Label htmlFor='textarea-default'>Textarea</Label>
              <Textarea
                id='textarea-default'
                placeholder='Enter longer text...'
                rows={4}
              />
            </div>

            <div className='space-y-2'>
              <Label htmlFor='select-default'>Select</Label>
              <Select>
                <SelectTrigger id='select-default'>
                  <SelectValue placeholder='Select an option' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='option1'>Option 1</SelectItem>
                  <SelectItem value='option2'>Option 2</SelectItem>
                  <SelectItem value='option3'>Option 3</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className='space-y-2'>
              <Label htmlFor='select-disabled'>Disabled Select</Label>
              <Select disabled>
                <SelectTrigger id='select-disabled'>
                  <SelectValue placeholder='Disabled' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='option1'>Option 1</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>

        {/* Progress Bars Section */}
        <Card className='p-6 bg-white border border-border'>
          <h2 className='text-2xl mb-6'>Progress Bars</h2>
          <p className='text-sm text-muted-foreground mb-6'>
            All progress bars use teal color (#0891b2)
          </p>

          <div className='space-y-6'>
            <div className='space-y-2'>
              <div className='flex items-center justify-between'>
                <span>25% Complete</span>
                <span className='text-sm text-muted-foreground'>25%</span>
              </div>
              <Progress
                value={25}
                className='h-2 [&>[data-slot=progress-indicator]]:bg-brand-teal'
              />
            </div>

            <div className='space-y-2'>
              <div className='flex items-center justify-between'>
                <span>50% Complete</span>
                <span className='text-sm text-muted-foreground'>50%</span>
              </div>
              <Progress
                value={50}
                className='h-2 [&>[data-slot=progress-indicator]]:bg-brand-teal'
              />
            </div>

            <div className='space-y-2'>
              <div className='flex items-center justify-between'>
                <span>75% Complete</span>
                <span className='text-sm text-muted-foreground'>75%</span>
              </div>
              <Progress
                value={75}
                className='h-2 [&>[data-slot=progress-indicator]]:bg-brand-teal'
              />
            </div>

            <div className='space-y-2'>
              <div className='flex items-center justify-between'>
                <span>88% Complete</span>
                <span className='text-sm text-muted-foreground'>88%</span>
              </div>
              <Progress
                value={88}
                className='h-2 [&>[data-slot=progress-indicator]]:bg-brand-teal'
              />
            </div>
          </div>
        </Card>

        {/* Switches and Checkboxes Section */}
        <Card className='p-6 bg-white border border-border'>
          <h2 className='text-2xl mb-6'>Switches & Checkboxes</h2>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
            <div className='space-y-4'>
              <h3 className='text-xl'>Switches</h3>
              <div className='flex items-center space-x-2'>
                <Switch
                  id='switch-1'
                  checked={switchChecked}
                  onCheckedChange={setSwitchChecked}
                />
                <Label htmlFor='switch-1'>Enable notifications</Label>
              </div>
              <div className='flex items-center space-x-2'>
                <Switch id='switch-2' />
                <Label htmlFor='switch-2'>Auto-save changes</Label>
              </div>
              <div className='flex items-center space-x-2'>
                <Switch id='switch-3' disabled />
                <Label htmlFor='switch-3' className='text-muted-foreground'>
                  Disabled switch
                </Label>
              </div>
            </div>

            <div className='space-y-4'>
              <h3 className='text-xl'>Checkboxes</h3>
              <div className='flex items-center space-x-2'>
                <Checkbox
                  id='checkbox-1'
                  checked={checkboxChecked}
                  onCheckedChange={(checked) =>
                    setCheckboxChecked(checked as boolean)
                  }
                />
                <Label htmlFor='checkbox-1'>Accept terms and conditions</Label>
              </div>
              <div className='flex items-center space-x-2'>
                <Checkbox id='checkbox-2' />
                <Label htmlFor='checkbox-2'>Subscribe to newsletter</Label>
              </div>
              <div className='flex items-center space-x-2'>
                <Checkbox id='checkbox-3' disabled />
                <Label htmlFor='checkbox-3' className='text-muted-foreground'>
                  Disabled checkbox
                </Label>
              </div>
            </div>
          </div>
        </Card>

        {/* Icon Buttons Section */}
        <Card className='p-6 bg-white border border-border'>
          <h2 className='text-2xl mb-6'>Icon Buttons</h2>

          <div className='space-y-6'>
            <div className='space-y-4'>
              <h3 className='text-xl'>Default Icon Buttons</h3>
              <div className='flex flex-wrap gap-3'>
                <Button size='icon'>
                  <Settings className='w-4 h-4' />
                </Button>
                <Button size='icon' variant='outline'>
                  <Edit className='w-4 h-4' />
                </Button>
                <Button size='icon' variant='ghost' aria-label='Filter'>
                  <Filter className='w-4 h-4' aria-hidden='true' />
                </Button>
                <Button size='icon' variant='destructive' aria-label='Delete'>
                  <Trash2 className='w-4 h-4' aria-hidden='true' />
                </Button>
              </div>
            </div>

            <div className='space-y-4'>
              <h3 className='text-xl'>Icon + Text Combinations</h3>
              <div className='flex flex-wrap gap-3'>
                <Button className='bg-[#FF6B35] hover:bg-[#FF6B35]/90 text-white'>
                  <Download className='w-4 h-4 mr-2' aria-hidden='true' />
                  Download
                </Button>
                <Button className='bg-brand-blue hover:bg-brand-blue/90 text-white'>
                  <Play className='w-4 h-4 mr-2' aria-hidden='true' />
                  Start
                </Button>
                <Button variant='outline' aria-label='Add New'>
                  <Plus className='w-4 h-4 mr-2' aria-hidden='true' />
                  Add New
                </Button>
                <Button variant='ghost' aria-label='Settings'>
                  <Settings className='w-4 h-4 mr-2' aria-hidden='true' />
                  Settings
                </Button>
              </div>
            </div>

            <div className='space-y-4'>
              <h3 className='text-xl'>Icon Backgrounds</h3>
              <div className='flex flex-wrap gap-4'>
                <div className='w-10 h-10 rounded-full bg-brand-blue/10 flex items-center justify-center'>
                  <Shield className='w-5 h-5 text-brand-blue' />
                </div>
                <div className='w-10 h-10 rounded-full bg-green-100 flex items-center justify-center'>
                  <CheckCircle2 className='w-5 h-5 text-green-600' />
                </div>
                <div className='w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center'>
                  <AlertTriangle className='w-5 h-5 text-yellow-600' />
                </div>
                <div className='w-10 h-10 rounded-full bg-red-100 flex items-center justify-center'>
                  <X className='w-5 h-5 text-red-600' />
                </div>
                <div className='w-10 h-10 rounded-full bg-brand-teal/10 flex items-center justify-center'>
                  <TrendingUp className='w-5 h-5 text-brand-teal' />
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* State Indicators Section */}
        <Card className='p-6 bg-white border border-border'>
          <h2 className='text-2xl mb-6'>State Indicators</h2>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
            <div className='space-y-4'>
              <h3 className='text-xl'>Success States</h3>
              <div className='flex items-center gap-2 text-green-600'>
                <CheckCircle2 className='w-5 h-5' />
                <span>Operation completed successfully</span>
              </div>
              <div className='flex items-center gap-2 text-green-600'>
                <Check className='w-5 h-5' />
                <span>All tests passed</span>
              </div>
            </div>

            <div className='space-y-4'>
              <h3 className='text-xl'>Warning States</h3>
              <div className='flex items-center gap-2 text-yellow-600'>
                <AlertTriangle className='w-5 h-5' />
                <span>Action required</span>
              </div>
              <div className='flex items-center gap-2 text-yellow-600'>
                <Clock className='w-5 h-5' />
                <span>Pending approval</span>
              </div>
            </div>

            <div className='space-y-4'>
              <h3 className='text-xl'>Error States</h3>
              <div className='flex items-center gap-2 text-red-600'>
                <X className='w-5 h-5' />
                <span>Operation failed</span>
              </div>
              <div className='flex items-center gap-2 text-red-600'>
                <AlertTriangle className='w-5 h-5' />
                <span>Critical error detected</span>
              </div>
            </div>

            <div className='space-y-4'>
              <h3 className='text-xl'>Info States</h3>
              <div className='flex items-center gap-2 text-brand-blue'>
                <Info className='w-5 h-5' />
                <span>Additional information</span>
              </div>
              <div className='flex items-center gap-2 text-brand-teal'>
                <Sparkles className='w-5 h-5' />
                <span>New feature available</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Color Palette Section */}
        <Card className='p-6 bg-white border border-border'>
          <h2 className='text-2xl mb-6'>Brand Colors</h2>

          <div className='space-y-6'>
            <div className='space-y-4'>
              <h3 className='text-xl'>Primary Colors</h3>
              <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
                <div className='space-y-2'>
                  <div className='w-full h-20 bg-[#FF6B35] rounded-lg border'></div>
                  <p className='text-sm'>CTA Orange</p>
                  <code className='text-xs'>#FF6B35</code>
                </div>
                <div className='space-y-2'>
                  <div className='w-full h-20 bg-brand-blue rounded-lg border'></div>
                  <p className='text-sm'>Brand Blue</p>
                  <code className='text-xs'>brand-blue</code>
                </div>
                <div className='space-y-2'>
                  <div className='w-full h-20 bg-brand-teal rounded-lg border'></div>
                  <p className='text-sm'>Brand Teal</p>
                  <code className='text-xs'>brand-teal</code>
                </div>
                <div className='space-y-2'>
                  <div className='w-full h-20 bg-brand-cyan rounded-lg border'></div>
                  <p className='text-sm'>Brand Cyan</p>
                  <code className='text-xs'>brand-cyan</code>
                </div>
              </div>
            </div>

            <div className='space-y-4'>
              <h3 className='text-xl'>Semantic Colors</h3>
              <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
                <div className='space-y-2'>
                  <div className='w-full h-20 bg-green-600 rounded-lg border'></div>
                  <p className='text-sm'>Success</p>
                  <code className='text-xs'>green-600</code>
                </div>
                <div className='space-y-2'>
                  <div className='w-full h-20 bg-yellow-600 rounded-lg border'></div>
                  <p className='text-sm'>Warning</p>
                  <code className='text-xs'>yellow-600</code>
                </div>
                <div className='space-y-2'>
                  <div className='w-full h-20 bg-red-600 rounded-lg border'></div>
                  <p className='text-sm'>Error</p>
                  <code className='text-xs'>red-600</code>
                </div>
                <div className='space-y-2'>
                  <div className='w-full h-20 bg-blue-600 rounded-lg border'></div>
                  <p className='text-sm'>Info</p>
                  <code className='text-xs'>blue-600</code>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Typography Section */}
        <Card className='p-6 bg-white border border-border'>
          <h2 className='text-2xl mb-6'>Typography</h2>
          <p className='text-sm text-muted-foreground mb-6'>
            Default typography from globals.css - no Tailwind font classes
            unless specifically requested
          </p>

          <div className='space-y-4'>
            <div>
              <p className='text-xs text-muted-foreground mb-1'>Heading 1</p>
              <h1>The quick brown fox jumps over the lazy dog</h1>
            </div>
            <div>
              <p className='text-xs text-muted-foreground mb-1'>Heading 2</p>
              <h2>The quick brown fox jumps over the lazy dog</h2>
            </div>
            <div>
              <p className='text-xs text-muted-foreground mb-1'>Heading 3</p>
              <h3>The quick brown fox jumps over the lazy dog</h3>
            </div>
            <div>
              <p className='text-xs text-muted-foreground mb-1'>Paragraph</p>
              <p>
                The quick brown fox jumps over the lazy dog. This is a sample
                paragraph demonstrating the default typography styles used
                throughout the application.
              </p>
            </div>
            <div>
              <p className='text-xs text-muted-foreground mb-1'>Small Text</p>
              <p className='text-sm'>
                The quick brown fox jumps over the lazy dog (text-sm)
              </p>
            </div>
            <div>
              <p className='text-xs text-muted-foreground mb-1'>Muted Text</p>
              <p className='text-muted-foreground'>
                The quick brown fox jumps over the lazy dog
                (text-muted-foreground)
              </p>
            </div>
          </div>
        </Card>

        {/* Focus States Section */}
        <Card className='p-6 bg-white border border-border'>
          <h2 className='text-2xl mb-6'>Focus States</h2>
          <p className='text-sm text-muted-foreground mb-6'>
            All interactive elements use teal focus with single border
            transitions (no double borders or rings)
          </p>

          <div className='space-y-4'>
            <div className='space-y-2'>
              <Label>Try tabbing through these elements:</Label>
              <div className='flex flex-wrap gap-3'>
                <Button className='bg-[#FF6B35] hover:bg-[#FF6B35]/90 text-white'>
                  Focus Me
                </Button>
                <Button className='bg-brand-blue hover:bg-brand-blue/90 text-white'>
                  And Me
                </Button>
                <Input placeholder='Tab to this input' className='max-w-xs' />
                <Button variant='outline'>Outline Button</Button>
              </div>
            </div>
          </div>
        </Card>

        {/* Design Principles */}
        <Card className='p-6 bg-white border border-border'>
          <h2 className='text-2xl mb-6'>Design Principles</h2>
        </Card>

        {/* Footer */}
        <div className='text-center py-8'>
          <p className='text-sm text-muted-foreground'>
            Last updated: {new Date().toLocaleDateString()} • Ablefield Web
            Accessibility Checker
          </p>
        </div>
      </div>
    </div>
  );
}
