import { useState } from "react";
import { PageHeader } from "./PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Typography } from "./ui/typography";
import { 
  Type, 
  Palette, 
  Layout, 
  Box, 
  Check,
  Copy,
  Eye,
  Code,
  Sparkles 
} from "lucide-react";
import { toast } from "sonner@2.0.3";

export function DesignSystemPage() {
  const [activeTheme, setActiveTheme] = useState<"light" | "dark">("light");

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`Copied ${label} to clipboard`);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <PageHeader
        title="Design System"
        description="Complete typography, color, and component reference for Ablefield"
        showBreadcrumb={true}
        icon={<Sparkles className="w-6 h-6" />}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-white dark:bg-card border-gray-200 dark:border-border">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-brand-blue/10 rounded-lg">
                  <Type className="w-6 h-6 text-brand-blue" />
                </div>
                <div>
                  <p className={Typography.StatValue}>45+</p>
                  <p className={Typography.StatLabel}>Typography Styles</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-card border-gray-200 dark:border-border">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-brand-teal/10 rounded-lg">
                  <Palette className="w-6 h-6 text-brand-teal" />
                </div>
                <div>
                  <p className={Typography.StatValue}>30+</p>
                  <p className={Typography.StatLabel}>Color Tokens</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-card border-gray-200 dark:border-border">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-action-orange/10 rounded-lg">
                  <Box className="w-6 h-6 text-action-orange" />
                </div>
                <div>
                  <p className={Typography.StatValue}>25+</p>
                  <p className={Typography.StatLabel}>Components</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-card border-gray-200 dark:border-border">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
                  <Check className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className={Typography.StatValue}>100%</p>
                  <p className={Typography.StatLabel}>WCAG AA</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="typography" className="space-y-6">
          <TabsList className="bg-white dark:bg-card border border-gray-200 dark:border-border">
            <TabsTrigger value="typography">
              <Type className="w-4 h-4 mr-2" />
              Typography
            </TabsTrigger>
            <TabsTrigger value="colors">
              <Palette className="w-4 h-4 mr-2" />
              Colors
            </TabsTrigger>
            <TabsTrigger value="spacing">
              <Layout className="w-4 h-4 mr-2" />
              Spacing
            </TabsTrigger>
            <TabsTrigger value="components">
              <Box className="w-4 h-4 mr-2" />
              Components
            </TabsTrigger>
          </TabsList>

          {/* TYPOGRAPHY TAB */}
          <TabsContent value="typography" className="space-y-6">
            {/* Page Level Typography */}
            <Card className="bg-white dark:bg-card border-gray-200 dark:border-border">
              <CardHeader>
                <CardTitle className={Typography.CardTitle}>Page Level Typography</CardTitle>
                <CardDescription className={Typography.CardDescription}>
                  Main page titles and hero text
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <TypeRow
                  label="Page Title"
                  className={Typography.PageTitle}
                  text="Main Page Title"
                  code="Typography.PageTitle"
                  onCopy={copyToClipboard}
                />
              </CardContent>
            </Card>

            {/* Section Typography */}
            <Card className="bg-white dark:bg-card border-gray-200 dark:border-border">
              <CardHeader>
                <CardTitle className={Typography.CardTitle}>Section Typography</CardTitle>
                <CardDescription className={Typography.CardDescription}>
                  Section headers and descriptions
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <TypeRow
                  label="Section Title"
                  className={Typography.SectionTitle}
                  text="Section Title"
                  code="Typography.SectionTitle"
                  onCopy={copyToClipboard}
                />
                <TypeRow
                  label="Section Subtitle"
                  className={Typography.SectionSubtitle}
                  text="Section Subtitle"
                  code="Typography.SectionSubtitle"
                  onCopy={copyToClipboard}
                />
                <TypeRow
                  label="Section Description"
                  className={Typography.SectionDescription}
                  text="Section description text that provides additional context and information"
                  code="Typography.SectionDescription"
                  onCopy={copyToClipboard}
                />
                <TypeRow
                  label="Section Description Small"
                  className={Typography.SectionDescriptionSmall}
                  text="Smaller section description for compact layouts"
                  code="Typography.SectionDescriptionSmall"
                  onCopy={copyToClipboard}
                />
              </CardContent>
            </Card>

            {/* Card Typography */}
            <Card className="bg-white dark:bg-card border-gray-200 dark:border-border">
              <CardHeader>
                <CardTitle className={Typography.CardTitle}>Card Typography</CardTitle>
                <CardDescription className={Typography.CardDescription}>
                  Card titles, descriptions, and labels
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <TypeRow
                  label="Card Title"
                  className={Typography.CardTitle}
                  text="Card Title"
                  code="Typography.CardTitle"
                  onCopy={copyToClipboard}
                />
                <TypeRow
                  label="Card Title Small"
                  className={Typography.CardTitleSmall}
                  text="Card Title Small"
                  code="Typography.CardTitleSmall"
                  onCopy={copyToClipboard}
                />
                <TypeRow
                  label="Card Description"
                  className={Typography.CardDescription}
                  text="Card description providing additional context"
                  code="Typography.CardDescription"
                  onCopy={copyToClipboard}
                />
                <TypeRow
                  label="Card Label"
                  className={Typography.CardLabel}
                  text="Card Label"
                  code="Typography.CardLabel"
                  onCopy={copyToClipboard}
                />
              </CardContent>
            </Card>

            {/* Headings */}
            <Card className="bg-white dark:bg-card border-gray-200 dark:border-border">
              <CardHeader>
                <CardTitle className={Typography.CardTitle}>Headings (H1-H6)</CardTitle>
                <CardDescription className={Typography.CardDescription}>
                  Standard heading hierarchy
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <TypeRow
                  label="H1"
                  className={Typography.H1}
                  text="Heading 1"
                  code="Typography.H1"
                  onCopy={copyToClipboard}
                />
                <TypeRow
                  label="H2"
                  className={Typography.H2}
                  text="Heading 2"
                  code="Typography.H2"
                  onCopy={copyToClipboard}
                />
                <TypeRow
                  label="H3"
                  className={Typography.H3}
                  text="Heading 3"
                  code="Typography.H3"
                  onCopy={copyToClipboard}
                />
                <TypeRow
                  label="H4"
                  className={Typography.H4}
                  text="Heading 4"
                  code="Typography.H4"
                  onCopy={copyToClipboard}
                />
                <TypeRow
                  label="H5"
                  className={Typography.H5}
                  text="Heading 5"
                  code="Typography.H5"
                  onCopy={copyToClipboard}
                />
                <TypeRow
                  label="H6"
                  className={Typography.H6}
                  text="Heading 6"
                  code="Typography.H6"
                  onCopy={copyToClipboard}
                />
              </CardContent>
            </Card>

            {/* Body Text */}
            <Card className="bg-white dark:bg-card border-gray-200 dark:border-border">
              <CardHeader>
                <CardTitle className={Typography.CardTitle}>Body Text</CardTitle>
                <CardDescription className={Typography.CardDescription}>
                  Paragraph and body text styles
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <TypeRow
                  label="Body X-Large"
                  className={Typography.BodyXLarge}
                  text="Extra large body text for emphasis"
                  code="Typography.BodyXLarge"
                  onCopy={copyToClipboard}
                />
                <TypeRow
                  label="Body Large"
                  className={Typography.BodyLarge}
                  text="Large body text for important content"
                  code="Typography.BodyLarge"
                  onCopy={copyToClipboard}
                />
                <TypeRow
                  label="Body"
                  className={Typography.Body}
                  text="Standard body text for general content"
                  code="Typography.Body"
                  onCopy={copyToClipboard}
                />
                <TypeRow
                  label="Body Small"
                  className={Typography.BodySmall}
                  text="Small body text for secondary content"
                  code="Typography.BodySmall"
                  onCopy={copyToClipboard}
                />
                <TypeRow
                  label="Body X-Small"
                  className={Typography.BodyXSmall}
                  text="Extra small body text for compact layouts"
                  code="Typography.BodyXSmall"
                  onCopy={copyToClipboard}
                />
              </CardContent>
            </Card>

            {/* Table Typography */}
            <Card className="bg-white dark:bg-card border-gray-200 dark:border-border">
              <CardHeader>
                <CardTitle className={Typography.CardTitle}>Table Typography</CardTitle>
                <CardDescription className={Typography.CardDescription}>
                  Table headers and cell text
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <TypeRow
                  label="Table Header"
                  className={Typography.TableHeader}
                  text="Table Header"
                  code="Typography.TableHeader"
                  onCopy={copyToClipboard}
                />
                <TypeRow
                  label="Table Cell"
                  className={Typography.TableCell}
                  text="Table cell content"
                  code="Typography.TableCell"
                  onCopy={copyToClipboard}
                />
                <TypeRow
                  label="Table Cell Muted"
                  className={Typography.TableCellMuted}
                  text="Table cell muted content"
                  code="Typography.TableCellMuted"
                  onCopy={copyToClipboard}
                />
                <TypeRow
                  label="Table Cell Bold"
                  className={Typography.TableCellBold}
                  text="Table cell bold content"
                  code="Typography.TableCellBold"
                  onCopy={copyToClipboard}
                />
              </CardContent>
            </Card>

            {/* Button Typography */}
            <Card className="bg-white dark:bg-card border-gray-200 dark:border-border">
              <CardHeader>
                <CardTitle className={Typography.CardTitle}>Button Typography</CardTitle>
                <CardDescription className={Typography.CardDescription}>
                  Button text sizes
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <TypeRow
                  label="Button Large"
                  className={Typography.ButtonLarge}
                  text="Large Button Text"
                  code="Typography.ButtonLarge"
                  onCopy={copyToClipboard}
                />
                <TypeRow
                  label="Button"
                  className={Typography.Button}
                  text="Default Button Text"
                  code="Typography.Button"
                  onCopy={copyToClipboard}
                />
                <TypeRow
                  label="Button Small"
                  className={Typography.ButtonSmall}
                  text="Small Button Text"
                  code="Typography.ButtonSmall"
                  onCopy={copyToClipboard}
                />
              </CardContent>
            </Card>

            {/* Pricing Typography */}
            <Card className="bg-white dark:bg-card border-gray-200 dark:border-border">
              <CardHeader>
                <CardTitle className={Typography.CardTitle}>Pricing Typography</CardTitle>
                <CardDescription className={Typography.CardDescription}>
                  Price displays and related text
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <TypeRow
                  label="Price Display Large"
                  className={Typography.PriceDisplayLarge}
                  text="$1,499"
                  code="Typography.PriceDisplayLarge"
                  onCopy={copyToClipboard}
                />
                <TypeRow
                  label="Price Display Medium"
                  className={Typography.PriceDisplayMedium}
                  text="$249"
                  code="Typography.PriceDisplayMedium"
                  onCopy={copyToClipboard}
                />
                <TypeRow
                  label="Price Display Small"
                  className={Typography.PriceDisplaySmall}
                  text="$49"
                  code="Typography.PriceDisplaySmall"
                  onCopy={copyToClipboard}
                />
                <TypeRow
                  label="Price Period"
                  className={Typography.PricePeriod}
                  text="/month"
                  code="Typography.PricePeriod"
                  onCopy={copyToClipboard}
                />
                <TypeRow
                  label="Price Savings"
                  className={Typography.PriceSavings}
                  text="Save 15%"
                  code="Typography.PriceSavings"
                  onCopy={copyToClipboard}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* COLORS TAB */}
          <TabsContent value="colors" className="space-y-6">
            {/* Brand Colors */}
            <Card className="bg-white dark:bg-card border-gray-200 dark:border-border">
              <CardHeader>
                <CardTitle className={Typography.CardTitle}>Brand Colors</CardTitle>
                <CardDescription className={Typography.CardDescription}>
                  Primary brand colors with dark mode variants
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <ColorSwatch
                    name="Brand Blue"
                    light="#1e3a8a"
                    dark="#3b82f6"
                    className="bg-brand-blue"
                    token="--color-brand-blue"
                    tailwind="bg-brand-blue"
                  />
                  <ColorSwatch
                    name="Brand Teal"
                    light="#0891b2"
                    dark="#06b6d4"
                    className="bg-brand-teal"
                    token="--color-brand-teal"
                    tailwind="bg-brand-teal"
                  />
                  <ColorSwatch
                    name="Action Orange"
                    light="#FF6B35"
                    dark="#ff8c5a"
                    className="bg-action-orange"
                    token="--color-action-orange"
                    tailwind="bg-action-orange"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Semantic Colors */}
            <Card className="bg-white dark:bg-card border-gray-200 dark:border-border">
              <CardHeader>
                <CardTitle className={Typography.CardTitle}>Semantic Colors</CardTitle>
                <CardDescription className={Typography.CardDescription}>
                  Status and feedback colors
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <ColorSwatch
                    name="Success"
                    light="#16a34a"
                    dark="#22c55e"
                    className="bg-green-600 dark:bg-green-500"
                    token="--color-success"
                    tailwind="bg-green-600"
                  />
                  <ColorSwatch
                    name="Warning"
                    light="#f59e0b"
                    dark="#fbbf24"
                    className="bg-yellow-500"
                    token="--color-warning"
                    tailwind="bg-yellow-500"
                  />
                  <ColorSwatch
                    name="Error"
                    light="#dc2626"
                    dark="#ef4444"
                    className="bg-red-600 dark:bg-red-500"
                    token="--color-error"
                    tailwind="bg-red-600"
                  />
                  <ColorSwatch
                    name="Info"
                    light="#3b82f6"
                    dark="#60a5fa"
                    className="bg-blue-500"
                    token="--color-info"
                    tailwind="bg-blue-500"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Text Colors */}
            <Card className="bg-white dark:bg-card border-gray-200 dark:border-border">
              <CardHeader>
                <CardTitle className={Typography.CardTitle}>Text Colors</CardTitle>
                <CardDescription className={Typography.CardDescription}>
                  Foreground and text color tokens
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-border rounded-lg">
                    <span className="text-foreground">Primary Text (text-foreground)</span>
                    <Badge variant="outline">text-foreground</Badge>
                  </div>
                  <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-border rounded-lg">
                    <span className="text-muted-foreground">Muted Text (text-muted-foreground)</span>
                    <Badge variant="outline">text-muted-foreground</Badge>
                  </div>
                  <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-border rounded-lg bg-brand-blue">
                    <span className="text-white">Inverse Text (text-white)</span>
                    <Badge variant="outline" className="bg-white text-brand-blue">text-white</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* SPACING TAB */}
          <TabsContent value="spacing" className="space-y-6">
            <Card className="bg-white dark:bg-card border-gray-200 dark:border-border">
              <CardHeader>
                <CardTitle className={Typography.CardTitle}>Spacing Scale</CardTitle>
                <CardDescription className={Typography.CardDescription}>
                  Consistent spacing values using gap, padding, and margin utilities
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { name: "xs", size: "4px", tailwind: "gap-1, p-1, m-1" },
                    { name: "sm", size: "8px", tailwind: "gap-2, p-2, m-2" },
                    { name: "md", size: "16px", tailwind: "gap-4, p-4, m-4" },
                    { name: "lg", size: "24px", tailwind: "gap-6, p-6, m-6" },
                    { name: "xl", size: "32px", tailwind: "gap-8, p-8, m-8" },
                    { name: "2xl", size: "48px", tailwind: "gap-12, p-12, m-12" },
                    { name: "3xl", size: "64px", tailwind: "gap-16, p-16, m-16" },
                  ].map((spacing) => (
                    <div
                      key={spacing.name}
                      className="flex items-center gap-4 p-4 border border-gray-200 dark:border-border rounded-lg"
                    >
                      <div className="w-24">
                        <Badge>{spacing.name}</Badge>
                      </div>
                      <div className="flex-1">
                        <div
                          className="bg-brand-blue h-8"
                          style={{ width: spacing.size }}
                        />
                      </div>
                      <div className="w-32 text-right">
                        <span className={Typography.BodySmall}>{spacing.size}</span>
                      </div>
                      <div className="w-64 text-right">
                        <code className={Typography.Code}>{spacing.tailwind}</code>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* COMPONENTS TAB */}
          <TabsContent value="components" className="space-y-6">
            {/* Buttons */}
            <Card className="bg-white dark:bg-card border-gray-200 dark:border-border">
              <CardHeader>
                <CardTitle className={Typography.CardTitle}>Buttons</CardTitle>
                <CardDescription className={Typography.CardDescription}>
                  Button variants and sizes
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <Label className="mb-3 block">Primary (Action Orange)</Label>
                    <div className="flex flex-wrap gap-4">
                      <Button size="lg" className="bg-action-orange hover:bg-action-orange/90 text-white">
                        Large Button
                      </Button>
                      <Button className="bg-action-orange hover:bg-action-orange/90 text-white">
                        Default Button
                      </Button>
                      <Button size="sm" className="bg-action-orange hover:bg-action-orange/90 text-white">
                        Small Button
                      </Button>
                    </div>
                  </div>

                  <div>
                    <Label className="mb-3 block">Secondary (Brand Blue)</Label>
                    <div className="flex flex-wrap gap-4">
                      <Button size="lg" className="bg-brand-blue hover:bg-brand-blue/90 text-white">
                        Large Button
                      </Button>
                      <Button className="bg-brand-blue hover:bg-brand-blue/90 text-white">
                        Default Button
                      </Button>
                      <Button size="sm" className="bg-brand-blue hover:bg-brand-blue/90 text-white">
                        Small Button
                      </Button>
                    </div>
                  </div>

                  <div>
                    <Label className="mb-3 block">Outline</Label>
                    <div className="flex flex-wrap gap-4">
                      <Button size="lg" variant="outline">
                        Large Outline
                      </Button>
                      <Button variant="outline">
                        Default Outline
                      </Button>
                      <Button size="sm" variant="outline">
                        Small Outline
                      </Button>
                    </div>
                  </div>

                  <div>
                    <Label className="mb-3 block">Ghost</Label>
                    <div className="flex flex-wrap gap-4">
                      <Button size="lg" variant="ghost">
                        Large Ghost
                      </Button>
                      <Button variant="ghost">
                        Default Ghost
                      </Button>
                      <Button size="sm" variant="ghost">
                        Small Ghost
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Badges */}
            <Card className="bg-white dark:bg-card border-gray-200 dark:border-border">
              <CardHeader>
                <CardTitle className={Typography.CardTitle}>Badges</CardTitle>
                <CardDescription className={Typography.CardDescription}>
                  Badge variants for status indicators
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-4">
                  <Badge>Default</Badge>
                  <Badge variant="secondary">Secondary</Badge>
                  <Badge variant="outline">Outline</Badge>
                  <Badge variant="destructive">Destructive</Badge>
                  <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
                    Success
                  </Badge>
                  <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100">
                    Warning
                  </Badge>
                  <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100">
                    Info
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Form Elements */}
            <Card className="bg-white dark:bg-card border-gray-200 dark:border-border">
              <CardHeader>
                <CardTitle className={Typography.CardTitle}>Form Elements</CardTitle>
                <CardDescription className={Typography.CardDescription}>
                  Input fields, labels, and helpers
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Label Text</Label>
                  <Input placeholder="Placeholder text" />
                  <p className={Typography.Helper}>Helper text providing additional context</p>
                </div>

                <div className="space-y-2">
                  <Label>Small Label</Label>
                  <Input placeholder="Small input field" className="h-8" />
                  <p className={Typography.HelperXSmall}>Small helper text</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

// Helper component for typography rows
interface TypeRowProps {
  label: string;
  className: string;
  text: string;
  code: string;
  onCopy: (text: string, label: string) => void;
}

function TypeRow({ label, className, text, code, onCopy }: TypeRowProps) {
  return (
    <div className="flex items-start gap-4 p-4 border border-gray-200 dark:border-border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors">
      <div className="w-48 flex-shrink-0">
        <Badge variant="outline">{label}</Badge>
      </div>
      <div className="flex-1">
        <p className={className}>{text}</p>
      </div>
      <Button
        size="sm"
        variant="ghost"
        onClick={() => onCopy(code, label)}
        className="flex-shrink-0"
      >
        <Copy className="w-4 h-4" />
      </Button>
    </div>
  );
}

// Helper component for color swatches
interface ColorSwatchProps {
  name: string;
  light: string;
  dark: string;
  className: string;
  token: string;
  tailwind: string;
}

function ColorSwatch({ name, light, dark, className, token, tailwind }: ColorSwatchProps) {
  return (
    <div className="space-y-2">
      <div className={`${className} h-24 rounded-lg border border-gray-200 dark:border-border`} />
      <div className="space-y-1">
        <p className={Typography.LabelSmall}>{name}</p>
        <p className={Typography.BodyXSmallMuted}>Light: {light}</p>
        <p className={Typography.BodyXSmallMuted}>Dark: {dark}</p>
        <code className={`${Typography.Code} text-[10px]`}>{token}</code>
        <br />
        <code className={`${Typography.Code} text-[10px]`}>{tailwind}</code>
      </div>
    </div>
  );
}
