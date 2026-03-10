import { useState, useEffect } from "react";
import {
  Moon,
  Sun,
  Type,
  Contrast,
  Keyboard,
  Eye,
} from "lucide-react";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Switch } from "./ui/switch";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./ui/sheet";
import { Separator } from "./ui/separator";
import { toast } from "sonner@2.0.3";

type FontSize = "small" | "medium" | "large" | "x-large";
type Theme = "light" | "dark" | "auto";

interface AccessibilitySettings {
  theme: Theme;
  fontSize: FontSize;
  highContrast: boolean;
  reducedMotion: boolean;
}

const fontSizeMap = {
  small: "14px",
  medium: "16px",
  large: "18px",
  "x-large": "20px",
};

interface AccessibilitySettingsProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function AccessibilitySettings({ isOpen: externalIsOpen, onClose: externalOnClose }: AccessibilitySettingsProps = {}) {
  const [settings, setSettings] =
    useState<AccessibilitySettings>({
      theme: "light",
      fontSize: "medium",
      highContrast: false,
      reducedMotion: false,
    });

  const [internalIsOpen, setInternalIsOpen] = useState(false);
  
  // Use external control if provided, otherwise use internal state
  const isOpen = externalIsOpen !== undefined ? externalIsOpen : internalIsOpen;
  const setIsOpen = externalOnClose ? externalOnClose : () => setInternalIsOpen(false);
  const handleTrigger = () => setInternalIsOpen(true);

  // Load settings from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(
      "accessibility_settings",
    );
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setSettings(parsed);
        applySettings(parsed);
      } catch (error) {
        console.error(
          "Failed to parse accessibility settings:",
          error,
        );
      }
    } else {
      // Check system preferences
      const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)",
      ).matches;
      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      const defaultSettings = {
        ...settings,
        theme: prefersDark
          ? ("dark" as Theme)
          : ("light" as Theme),
        reducedMotion: prefersReducedMotion,
      };

      setSettings(defaultSettings);
      applySettings(defaultSettings);
    }
  }, []);

  // Apply settings to the document
  const applySettings = (
    newSettings: AccessibilitySettings,
  ) => {
    const root = document.documentElement;

    // Theme
    if (newSettings.theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }

    // Font size
    root.style.setProperty(
      "--font-size",
      fontSizeMap[newSettings.fontSize],
    );

    // High contrast
    if (newSettings.highContrast) {
      root.classList.add("high-contrast");
    } else {
      root.classList.remove("high-contrast");
    }

    // Reduced motion
    if (newSettings.reducedMotion) {
      root.classList.add("reduce-motion");
    } else {
      root.classList.remove("reduce-motion");
    }
  };

  // Save and apply settings
  const updateSettings = (
    newSettings: AccessibilitySettings,
  ) => {
    setSettings(newSettings);
    applySettings(newSettings);
    localStorage.setItem(
      "accessibility_settings",
      JSON.stringify(newSettings),
    );
  };

  const handleThemeChange = (theme: Theme) => {
    updateSettings({ ...settings, theme });
    toast.success(`Switched to ${theme} mode`);
  };

  const handleFontSizeChange = (fontSize: FontSize) => {
    updateSettings({ ...settings, fontSize });
    toast.success(`Font size changed to ${fontSize}`);
  };

  const handleHighContrastToggle = (highContrast: boolean) => {
    updateSettings({ ...settings, highContrast });
    toast.success(
      highContrast
        ? "High contrast enabled"
        : "High contrast disabled",
    );
  };

  const handleReducedMotionToggle = (
    reducedMotion: boolean,
  ) => {
    updateSettings({ ...settings, reducedMotion });
    toast.success(
      reducedMotion
        ? "Reduced motion enabled"
        : "Reduced motion disabled",
    );
  };

  const resetToDefaults = () => {
    const defaults: AccessibilitySettings = {
      theme: "light",
      fontSize: "medium",
      highContrast: false,
      reducedMotion: false,
    };
    updateSettings(defaults);
    toast.success("Settings reset to defaults");
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => open ? handleTrigger() : setIsOpen()}>
      {!externalIsOpen && (
        <SheetTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className="rounded-full dark:hover:bg-card dark:hover:text-white dark:[&_svg]:hover:text-white high-contrast:hover:!bg-accent high-contrast:hover:!text-accent-foreground high-contrast:[&_svg]:hover:!text-accent-foreground"
            title="Accessibility Settings"
            aria-label="Open accessibility settings"
          >
            <Eye className="h-5 w-5" />
          </Button>
        </SheetTrigger>
      )}
      <SheetContent className="w-[400px] sm:w-[480px]">
        <SheetHeader className="pb-4">
          <SheetTitle className="flex items-center gap-2 text-brand-blue">
            <Eye className="h-5 w-5" />
            Accessibility Settings
          </SheetTitle>
          <SheetDescription className="text-sm">
            Customize your viewing experience
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-4 overflow-y-auto max-h-[calc(100vh-140px)] px-4 py-3">
          {/* Theme Selection */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-brand-blue dark:text-white text-sm font-medium">
              {settings.theme === "dark" ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4" />
              )}
              Color Theme
            </Label>
            <RadioGroup
              value={settings.theme}
              onValueChange={(value) =>
                handleThemeChange(value as Theme)
              }
              className="grid grid-cols-3 gap-2"
            >
              <div>
                <RadioGroupItem
                  value="light"
                  id="theme-light"
                  className="peer sr-only"
                />
                <Label
                  htmlFor="theme-light"
                  className="flex flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-gray-200 dark:border-gray-600 bg-card px-3 py-2.5 hover:border-brand-teal hover:bg-blue-50 dark:hover:bg-brand-blue/20 peer-data-[state=checked]:border-brand-blue peer-data-[state=checked]:bg-brand-blue/10 cursor-pointer transition-all"
                >
                  <Sun className="h-4 w-4 text-brand-teal" />
                  <span className="text-xs">Light</span>
                </Label>
              </div>
              <div>
                <RadioGroupItem
                  value="dark"
                  id="theme-dark"
                  className="peer sr-only"
                />
                <Label
                  htmlFor="theme-dark"
                  className="flex flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-gray-200 dark:border-gray-600 bg-card px-3 py-2.5 hover:border-brand-teal hover:bg-blue-50 dark:hover:bg-brand-blue/20 peer-data-[state=checked]:border-brand-blue peer-data-[state=checked]:bg-brand-blue/10 cursor-pointer transition-all"
                >
                  <Moon className="h-4 w-4 text-brand-teal" />
                  <span className="text-xs">Dark</span>
                </Label>
              </div>
              <div>
                <RadioGroupItem
                  value="auto"
                  id="theme-auto"
                  className="peer sr-only"
                />
                <Label
                  htmlFor="theme-auto"
                  className="flex flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-gray-200 dark:border-gray-600 bg-card px-3 py-2.5 hover:border-brand-teal hover:bg-blue-50 dark:hover:bg-brand-blue/20 peer-data-[state=checked]:border-brand-blue peer-data-[state=checked]:bg-brand-blue/10 cursor-pointer transition-all"
                >
                  <div className="flex">
                    <Sun className="h-3.5 w-3.5 text-brand-teal" />
                    <Moon className="h-3.5 w-3.5 -ml-1 text-brand-teal" />
                  </div>
                  <span className="text-xs">Auto</span>
                </Label>
              </div>
            </RadioGroup>
          </div>

          <Separator className="my-3" />

          {/* Font Size Selection */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <Type className="h-4 w-4" />
              Font Size
            </Label>
            <RadioGroup
              value={settings.fontSize}
              onValueChange={(value) =>
                handleFontSizeChange(value as FontSize)
              }
              className="grid grid-cols-4 gap-2"
            >
              <div>
                <RadioGroupItem
                  value="small"
                  id="font-small"
                  className="peer sr-only"
                />
                <Label
                  htmlFor="font-small"
                  className="flex flex-col items-center justify-center gap-1 rounded-lg border-2 border-gray-200 dark:border-gray-600 bg-card px-2 py-2 hover:border-brand-teal hover:bg-blue-50 dark:hover:bg-brand-blue/20 peer-data-[state=checked]:border-brand-blue peer-data-[state=checked]:bg-brand-blue/10 cursor-pointer transition-all"
                >
                  <span className="text-xs text-brand-teal">
                    A
                  </span>
                  <span className="text-[10px]">Small</span>
                </Label>
              </div>
              <div>
                <RadioGroupItem
                  value="medium"
                  id="font-medium"
                  className="peer sr-only"
                />
                <Label
                  htmlFor="font-medium"
                  className="flex flex-col items-center justify-center gap-1 rounded-lg border-2 border-gray-200 dark:border-gray-600 bg-card px-2 py-2 hover:border-brand-teal hover:bg-blue-50 dark:hover:bg-brand-blue/20 peer-data-[state=checked]:border-brand-blue peer-data-[state=checked]:bg-brand-blue/10 cursor-pointer transition-all"
                >
                  <span className="text-sm text-brand-teal">
                    A
                  </span>
                  <span className="text-[10px]">Medium</span>
                </Label>
              </div>
              <div>
                <RadioGroupItem
                  value="large"
                  id="font-large"
                  className="peer sr-only"
                />
                <Label
                  htmlFor="font-large"
                  className="flex flex-col items-center justify-center gap-1 rounded-lg border-2 border-gray-200 dark:border-gray-600 bg-card px-2 py-2 hover:border-brand-teal hover:bg-blue-50 dark:hover:bg-brand-blue/20 peer-data-[state=checked]:border-brand-blue peer-data-[state=checked]:bg-brand-blue/10 cursor-pointer transition-all"
                >
                  <span className="text-base text-brand-teal">
                    A
                  </span>
                  <span className="text-[10px]">Large</span>
                </Label>
              </div>
              <div>
                <RadioGroupItem
                  value="x-large"
                  id="font-xlarge"
                  className="peer sr-only"
                />
                <Label
                  htmlFor="font-xlarge"
                  className="flex flex-col items-center justify-center gap-1 rounded-lg border-2 border-gray-200 dark:border-gray-600 bg-card px-2 py-2 hover:border-brand-teal hover:bg-blue-50 dark:hover:bg-brand-blue/20 peer-data-[state=checked]:border-brand-blue peer-data-[state=checked]:bg-brand-blue/10 cursor-pointer transition-all"
                >
                  <span className="text-lg text-brand-teal">
                    A
                  </span>
                  <span className="text-[10px]">X-Large</span>
                </Label>
              </div>
            </RadioGroup>
          </div>

          <Separator className="my-3" />

          {/* High Contrast Mode */}
          <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-2 flex-1">
              <Contrast className="h-4 w-4 text-brand-teal" />
              <div>
                <Label
                  htmlFor="high-contrast"
                  className="cursor-pointer text-sm text-brand-blue dark:text-white font-medium"
                >
                  High Contrast
                </Label>
              </div>
            </div>
            <Switch
              id="high-contrast"
              checked={settings.highContrast}
              onCheckedChange={handleHighContrastToggle}
            />
          </div>

          <Separator className="my-3" />

          {/* Reduced Motion */}
          <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-2 flex-1">
              <Keyboard className="h-4 w-4 text-brand-teal" />
              <div>
                <Label
                  htmlFor="reduced-motion"
                  className="cursor-pointer text-sm text-brand-blue dark:text-white font-medium"
                >
                  Reduce Motion
                </Label>
              </div>
            </div>
            <Switch
              id="reduced-motion"
              checked={settings.reducedMotion}
              onCheckedChange={handleReducedMotionToggle}
            />
          </div>

          {/* Reset Button */}
          <Button
            variant="outline"
            onClick={resetToDefaults}
            className="w-full mt-2"
          >
            Reset to Defaults
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}