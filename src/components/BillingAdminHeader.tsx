import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { 
  Settings, 
  LogOut, 
  ChevronDown, 
  Menu, 
  Type, 
  Contrast, 
  Moon, 
  Sun, 
  DollarSign,
  Building2,
  HeartPulse,
  LayoutDashboard
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import ablefieldLogo from "../assets/ablefieldLogo.png";
import ablefieldLogoDark from "../assets/ablefieldLogoDark.png";
import AblefieldLogo1 from "../imports/AblefieldLogo1";
import profilePicture from "../assets/profilePicture.png";

interface BillingAdminHeaderProps {
  onLogout?: () => void;
}

type FontSizeLevel = "default" | "medium" | "large" | "extra-large";

export function BillingAdminHeader({ onLogout }: BillingAdminHeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [fontSizeLevel, setFontSizeLevel] = useState<FontSizeLevel>("default");
  const [isHighContrast, setIsHighContrast] = useState(false);

  // Billing Admin user info
  const user = {
    firstName: "Ravikant",
    email: "ravikant@ablefield.com"
  };

  // Check for dark mode on mount and listen for changes
  useEffect(() => {
    const checkDarkMode = () => {
      setIsDarkMode(document.documentElement.classList.contains('dark'));
    };
    
    checkDarkMode();
    
    // Create observer to watch for dark mode changes
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });
    
    return () => observer.disconnect();
  }, []);

  // Load saved accessibility preferences
  useEffect(() => {
    try {
      const savedFontSize = localStorage.getItem("ablefield_font_size");
      if (savedFontSize) {
        setFontSizeLevel(savedFontSize as FontSizeLevel);
        applyFontSize(savedFontSize as FontSizeLevel);
      }

      const savedContrast = localStorage.getItem("ablefield_high_contrast");
      if (savedContrast === "true") {
        setIsHighContrast(true);
        document.documentElement.classList.add("high-contrast");
      }
    } catch (e) {
      console.error("Failed to load accessibility preferences", e);
    }
  }, []);

  const currentLogo = isDarkMode ? ablefieldLogoDark : ablefieldLogo;

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    }
    navigate("/");
  };

  const handleProfileSettings = () => {
    navigate("/settings/profile");
  };

  const handleMobileNavigate = (path: string) => {
    navigate(path);
    setIsMobileMenuOpen(false);
  };

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const applyFontSize = (level: FontSizeLevel) => {
    document.documentElement.classList.remove(
      "font-default",
      "font-medium",
      "font-large",
      "font-extra-large"
    );
    document.documentElement.classList.add(`font-${level}`);
  };

  const toggleFontSize = () => {
    const levels: FontSizeLevel[] = ["default", "medium", "large", "extra-large"];
    const currentIndex = levels.indexOf(fontSizeLevel);
    const nextIndex = (currentIndex + 1) % levels.length;
    const nextLevel = levels[nextIndex];
    
    setFontSizeLevel(nextLevel);
    applyFontSize(nextLevel);
    localStorage.setItem("ablefield_font_size", nextLevel);
  };

  const toggleHighContrast = () => {
    const newValue = !isHighContrast;
    setIsHighContrast(newValue);
    
    if (newValue) {
      document.documentElement.classList.add("high-contrast");
    } else {
      document.documentElement.classList.remove("high-contrast");
    }
    
    localStorage.setItem("ablefield_high_contrast", String(newValue));
  };

  const toggleDarkMode = () => {
    const newValue = !isDarkMode;
    setIsDarkMode(newValue);
    
    if (newValue) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    
    localStorage.setItem("ablefield_dark_mode", String(newValue));
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center px-4 md:px-6 lg:px-8">
        {/* Left Side: Logo + Navigation */}
        <div className="flex items-center gap-6 flex-1">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 flex items-center justify-center">
              <AblefieldLogo1 />
            </div>
            <span className="hidden sm:inline-block text-brand-blue dark:text-white transition-colors">
              Ablefield
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {/* Dashboard - Direct Link (No Dropdown) */}
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => navigate("/")}
              className={
                isActive("/") && !location.pathname.startsWith("/compliance") && !location.pathname.startsWith("/settings")
                  ? "text-brand-blue bg-card dark:bg-card dark:text-white hover:bg-card dark:hover:bg-card"
                  : "text-[#717182] hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white"
              }
            >
              Dashboard
            </Button>

            {/* Compliance Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className={
                    location.pathname.startsWith("/compliance")
                      ? "text-brand-blue bg-card dark:bg-card dark:text-white hover:bg-card dark:hover:bg-card"
                      : "text-[#717182] hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white"
                  }
                >
                  Compliance
                  <ChevronDown className="w-4 h-4 ml-1" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => navigate("/compliance/financials")} className="cursor-pointer flex items-center justify-between">
                  <span>Financials</span>
                  <Badge variant="secondary" className="ml-2 text-xs bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300">View Only</Badge>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/compliance/healthcare")} className="cursor-pointer flex items-center justify-between">
                  <span>Healthcare</span>
                  <Badge variant="secondary" className="ml-2 text-xs bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300">View Only</Badge>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Billing - Direct Link */}
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => navigate("/settings/billing")}
              className={
                isActive("/settings/billing")
                  ? "text-brand-blue bg-card dark:bg-card dark:text-white hover:bg-card dark:hover:bg-card"
                  : "text-[#717182] hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white"
              }
            >
              Billing
            </Button>
          </nav>

          {/* Mobile Menu Sheet */}
          <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                className="md:hidden text-brand-blue dark:text-white hover:bg-card/50 dark:hover:bg-card"
              >
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[300px] sm:w-[400px]">
              <SheetHeader>
                <SheetTitle className="text-brand-blue dark:text-white">Navigation</SheetTitle>
                <SheetDescription>
                  Access all features and settings
                </SheetDescription>
              </SheetHeader>
              <nav className="flex flex-col gap-2 mt-6">
                {/* Dashboard */}
                <Button
                  variant="ghost"
                  onClick={() => handleMobileNavigate("/")}
                  className={`justify-start ${
                    isActive("/")
                      ? "text-brand-blue bg-card dark:bg-card dark:text-white"
                      : "text-[#717182] hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white"
                  }`}
                >
                  <LayoutDashboard className="w-5 h-5 mr-3" />
                  Dashboard
                </Button>

                {/* Compliance Section */}
                <div className="mt-2">
                  <p className="px-3 mb-2 text-xs text-muted-foreground uppercase tracking-wider">
                    Compliance
                  </p>
                  <Button
                    variant="ghost"
                    onClick={() => handleMobileNavigate("/compliance/financials")}
                    className={`justify-start ${
                      isActive("/compliance/financials")
                        ? "text-brand-blue bg-card dark:bg-card dark:text-white"
                        : "text-[#717182] hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white"
                    }`}
                  >
                    <Building2 className="w-5 h-5 mr-3" />
                    Financials
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => handleMobileNavigate("/compliance/healthcare")}
                    className={`justify-start ${
                      isActive("/compliance/healthcare")
                        ? "text-brand-blue bg-card dark:bg-card dark:text-white"
                        : "text-[#717182] hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white"
                    }`}
                  >
                    <HeartPulse className="w-5 h-5 mr-3" />
                    Healthcare
                  </Button>
                </div>

                {/* Billing */}
                <Button
                  variant="ghost"
                  onClick={() => handleMobileNavigate("/settings/billing")}
                  className={`justify-start ${
                    isActive("/settings/billing")
                      ? "text-brand-blue bg-card dark:bg-card dark:text-white"
                      : "text-[#717182] hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white"
                  }`}
                >
                  <DollarSign className="w-5 h-5 mr-3" />
                  Billing
                </Button>

                {/* User Actions in Mobile Menu */}
                <div className="border-t mt-4 pt-4">
                  <div className="px-3 mb-4">
                    <p className="text-sm font-medium text-brand-blue">{user.firstName}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                  </div>
                  <Button
                    variant="ghost"
                    onClick={handleProfileSettings}
                    className="justify-start text-muted-foreground hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white w-full"
                  >
                    <Settings className="w-5 h-5 mr-3" />
                    Profile Settings
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={handleLogout}
                    className="justify-start text-destructive hover:text-destructive hover:bg-red-50 w-full"
                  >
                    <LogOut className="w-5 h-5 mr-3" />
                    Logout
                  </Button>
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>

        {/* Right Side: Quick Toggles + User Profile Dropdown */}
        <div className="flex items-center gap-2">
          <TooltipProvider>
            {/* Font Size Toggle */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleFontSize}
                  className="h-9 w-9 hover:bg-card/50 dark:hover:bg-card"
                  aria-label="Toggle font size"
                >
                  <Type className="h-5 w-5 text-brand-teal dark:text-gray-300" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Font size: {fontSizeLevel === "default" ? "Default" : fontSizeLevel === "medium" ? "Medium" : fontSizeLevel === "large" ? "Large" : "Extra Large"}</p>
              </TooltipContent>
            </Tooltip>

            {/* High Contrast Toggle */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleHighContrast}
                  className="h-9 w-9 hover:bg-card/50 dark:hover:bg-card"
                  aria-label="Toggle high contrast"
                >
                  <Contrast className={`h-5 w-5 ${isHighContrast ? 'text-action-orange' : 'text-brand-teal dark:text-gray-300'}`} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{isHighContrast ? "Disable high contrast" : "Enable high contrast"}</p>
              </TooltipContent>
            </Tooltip>

            {/* Dark Mode Toggle */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleDarkMode}
                  className="h-9 w-9 hover:bg-card/50 dark:hover:bg-card"
                  aria-label="Toggle dark mode"
                >
                  {isDarkMode ? (
                    <Sun className="h-5 w-5 text-brand-teal dark:text-gray-300" />
                  ) : (
                    <Moon className="h-5 w-5 text-brand-teal dark:text-gray-300" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{isDarkMode ? "Light mode" : "Dark mode"}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          {/* User Profile Dropdown - Hidden on mobile/tablet, visible on desktop */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className={`items-center gap-2 hover:bg-card/50 dark:hover:bg-card dark:hover:text-white ${
                fontSizeLevel === "large" || fontSizeLevel === "extra-large"
                  ? "hidden xl:flex"
                  : "hidden lg:flex"
              }`}>
                {/* Avatar */}
                <Avatar className="w-8 h-8">
                  <AvatarImage src={profilePicture} alt={user.firstName} />
                  <AvatarFallback className="bg-brand-blue dark:bg-brand-teal text-white text-sm">
                    {user.firstName.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                
                {/* Separator */}
                <div className="h-6 w-px bg-border" />
                
                {/* User Info */}
                <div className="flex flex-col items-start">
                  <span className="text-sm text-brand-blue dark:text-white leading-none">{user.firstName}</span>
                  <span className="text-xs text-muted-foreground leading-none mt-0.5">
                    Billing Admin
                  </span>
                </div>
                
                {/* Chevron */}
                {!(fontSizeLevel === "large" || fontSizeLevel === "extra-large") && (
                  <ChevronDown className="w-4 h-4 text-muted-foreground" />
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col space-y-1">
                  <p className="text-brand-blue">{user.firstName}</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                  <p className="text-xs text-muted-foreground font-normal">Billing Admin</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleProfileSettings} className="cursor-pointer">
                <Settings className="mr-2 h-4 w-4" />
                <span>Profile Settings</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-destructive focus:text-destructive">
                <LogOut className="mr-2 h-4 w-4" />
                <span>Logout</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
