import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import {
  FileText,
  Info,
  Plug,
  Settings,
  LogOut,
  Clock,
  ChevronDown,
  Menu,
  Type,
  Contrast,
  Moon,
  Sun,
  FileCheck,
  LayoutDashboard,
  Sparkles,
  DollarSign,
  FileStack,
  Building2,
  HeartPulse,
  Users,
  Workflow,
  Shield,
  User,
  Code,
  Eye,
  ShieldCheck,
  CreditCard,
  FolderOpen,
  Palette,
} from "lucide-react";
import { toast } from "sonner";
import {
  PERMISSION_CODES,
  BILLING_VIEW_PERMISSIONS,
  BILLING_EDIT_PERMISSIONS,
} from "../lib/permissions";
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
import { Avatar, AvatarFallback } from "./ui/avatar";
import { ProjectSelector } from "./ProjectSelector";
import ablefieldLogo from "../assets/ablefieldLogo.png";
import ablefieldLogoDark from "../assets/ablefieldLogoDark.png";
import AblefieldLogo1 from "../imports/AblefieldLogo1";
import { useAppSelector } from "../store/hooks";
import { useUser } from "../lib/user-context";

interface HeaderProps {
  onLogout?: () => void;
  userName?: string;
  userRole?: string;
}

type FontSizeLevel = "default" | "medium" | "large" | "extra-large";

type UserRole =
  | "orgAdmin"
  | "billingAdmin"
  | "teamLead"
  | "teamMember"
  | "compliance"
  | "auditor"
  | "dev";

const userRoles = [
  { key: "orgAdmin", name: "Super Admin", icon: Shield },
  {
    key: "billingAdmin",
    name: "Billing Admin",
    icon: CreditCard,
  },
  { key: "teamLead", name: "Team Lead", icon: Users },
  { key: "teamMember", name: "Team Member", icon: User },
  {
    key: "compliance",
    name: "Compliance Officer",
    icon: ShieldCheck,
  },
  { key: "auditor", name: "Auditor", icon: Eye },
  { key: "dev", name: "Developer", icon: Code },
  { key: "Platform Super Admin", name: "Platform Super Admin", icon: Shield },
];

export function Header({
  onLogout,
  userName,
  userRole: initialRole,
}: HeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const userInfo = useAppSelector((state: any) => state.user.userInfo);
  const {
    primaryRole,
    isPlatformSuperAdmin: userIsPlatformAdmin,
    isCompanyAdmin: userIsCompanyAdminCheck,
    hasPermission,
    hasAnyPermission,
  } = useUser();

  // Permission-based nav visibility (from /me API permission_codes) - each role sees only what they have access to
  const showDashboard = hasPermission(PERMISSION_CODES.DASHBOARD_VIEW);
  const showCompliance = hasPermission(PERMISSION_CODES.COMPLIANCE_VIEW);
  const showComplianceOverview = showCompliance;
  const showComplianceFinancials = showCompliance;
  const showComplianceHealthcare = showCompliance;
  const showComplianceWorkforce = showCompliance;
  const showComplianceValidation = showCompliance;
  const showWebsiteCheck = hasPermission(PERMISSION_CODES.WEBSITE_CHECK_VIEW);
  const showManualCheck = hasPermission(PERMISSION_CODES.MANUAL_CHECK_VIEW);
  const showPdfCheck = hasPermission(PERMISSION_CODES.PDF_CHECK_VIEW);
  const showAccessibility =
    showWebsiteCheck ||
    showManualCheck ||
    showPdfCheck ||
    hasPermission(PERMISSION_CODES.COMPLIANCE_VIEW); // CI/CD can be shown with compliance_view
  const showWcag508 =
    hasPermission(PERMISSION_CODES.COMPLIANCE_VIEW) || showWebsiteCheck;
  const showConnectors = hasPermission(PERMISSION_CODES.CONNECTORS_VIEW);
  const showReports = hasPermission(PERMISSION_CODES.REPORTS_VIEW);
  const showBilling = hasAnyPermission([
    ...BILLING_VIEW_PERMISSIONS,
    ...BILLING_EDIT_PERMISSIONS,
  ]);
  const showUserManagement = userIsCompanyAdminCheck() || userIsPlatformAdmin();
  const showDocs = hasPermission(PERMISSION_CODES.DOCS_VIEW);

  // Access level for "View Only" badges (view = has view permission, full = has edit permission)
  const getAccessLevel = (
    viewCode: string,
    editCode: string
  ): "full" | "view" | "no" => {
    if (hasPermission(editCode)) return "full";
    if (hasPermission(viewCode)) return "view";
    return "no";
  };
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [fontSizeLevel, setFontSizeLevel] = useState<FontSizeLevel>("default");
  const [isHighContrast, setIsHighContrast] = useState(false);
  const [currentRole, setCurrentRole] = useState<UserRole>(() => {
    // Initialize from props, localStorage, or default
    if (initialRole) return initialRole as UserRole;

    // Try to get from localStorage as fallback
    try {
      const session = localStorage.getItem("ablefield_session");
      if (session) {
        const parsed = JSON.parse(session);
        if (parsed.role) return parsed.role as UserRole;
      }
    } catch (e) {
      console.error("Failed to parse session", e);
    }

    return "orgAdmin"; // Final fallback
  });

  // Check for dark mode on mount and listen for changes
  useEffect(() => {
    const checkDarkMode = () => {
      setIsDarkMode(document.documentElement.classList.contains("dark"));
    };

    checkDarkMode();

    // Create observer to watch for dark mode changes
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  // Load saved accessibility preferences
  useEffect(() => {
    const settings = JSON.parse(
      localStorage.getItem("accessibility_settings") || "{}"
    );

    // Load font size
    if (settings.fontSize) {
      setFontSizeLevel(settings.fontSize);
      applyFontSize(settings.fontSize);
    }

    // Load high contrast
    if (settings.highContrast) {
      setIsHighContrast(settings.highContrast);
      document.documentElement.classList.toggle(
        "high-contrast",
        settings.highContrast
      );
    }
  }, []);

  // Sync with initialRole prop AND localStorage
  useEffect(() => {
    if (initialRole) {
      setCurrentRole(initialRole as UserRole);
    } else {
      // If no prop, try localStorage
      try {
        const session = localStorage.getItem("ablefield_session");
        if (session) {
          const parsed = JSON.parse(session);
          if (parsed.role) {
            setCurrentRole(parsed.role as UserRole);
          }
        }
      } catch (e) {
        // Silently fail - will use default role
      }
    }
  }, [initialRole]);

  // Get user data from Redux store (preferred) or fallback to session/props
  const getUserData = () => {
    // First try Redux store
    if (userInfo) {
      return {
        firstName: userInfo.full_name || userInfo.email || "Admin User",
        email: userInfo.email || "ravikant@email.com",
        fullName: userInfo.full_name || userInfo.email || "Admin User",
      };
    }

    // Fallback to session
    const session = localStorage.getItem("ablefield_session");
    if (session) {
      try {
        const parsed = JSON.parse(session);
        return {
          firstName: parsed.name || parsed.username || userName || "Admin User",
          email:
            parsed.email ||
            (userName && userName.includes("@")
              ? userName
              : "ravikant@email.com"),
          fullName: parsed.name || parsed.username || userName || "Admin User",
        };
      } catch {
        // Fallback if parsing fails
      }
    }

    // Final fallback to userName prop or default
    const capitalizedName = userName
      ? userName.charAt(0).toUpperCase() + userName.slice(1)
      : "Admin User";
    return {
      firstName: capitalizedName,
      email:
        userName && userName.includes("@") ? userName : "ravikant@email.com",
      fullName: capitalizedName,
    };
  };

  const userData = getUserData();

  const user = {
    firstName: userData.firstName,
    email: userData.email,
    fullName: userData.fullName,
  };

  // Check if user is company admin
  const isCompanyAdmin = (): boolean => {
    // First try Redux store
    if (userInfo?.company_memberships?.[0]?.is_company_admin) {
      return true;
    }

    // Fallback to session
    try {
      const session = localStorage.getItem("ablefield_session");
      if (session) {
        const parsed = JSON.parse(session);
        return parsed.isCompanyAdmin || false;
      }
    } catch {
      // Silently fail
    }

    return false;
  };

  const userIsCompanyAdmin = isCompanyAdmin();

  // Select appropriate logo based on dark mode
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

  const handleWorkspaceSettings = () => {
    navigate("/settings/workspace");
  };

  const handleMobileNavigate = (path: string) => {
    navigate(path);
    setIsMobileMenuOpen(false);
  };

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const applyFontSize = (level: FontSizeLevel) => {
    const root = document.documentElement;
    const sizes = {
      default: "16",
      medium: "18",
      large: "20",
      "extra-large": "22",
    };
    root.style.setProperty("--font-size", `${sizes[level]}px`);
  };

  const toggleFontSize = () => {
    const levels: FontSizeLevel[] = [
      "default",
      "medium",
      "large",
      "extra-large",
    ];
    const currentIndex = levels.indexOf(fontSizeLevel);
    const nextIndex = (currentIndex + 1) % levels.length;
    const nextLevel = levels[nextIndex];

    setFontSizeLevel(nextLevel);
    applyFontSize(nextLevel);

    const settings = JSON.parse(
      localStorage.getItem("accessibility_settings") || "{}"
    );
    settings.fontSize = nextLevel;
    localStorage.setItem("accessibility_settings", JSON.stringify(settings));

    const labels = {
      default: "Default",
      medium: "Medium",
      large: "Large",
      "extra-large": "Extra Large",
    };
    toast.success(`Font size: ${labels[nextLevel]}`);
  };

  const toggleHighContrast = () => {
    const root = document.documentElement;
    const newValue = !isHighContrast;
    setIsHighContrast(newValue);
    root.classList.toggle("high-contrast", newValue);

    const settings = JSON.parse(
      localStorage.getItem("accessibility_settings") || "{}"
    );
    settings.highContrast = newValue;
    localStorage.setItem("accessibility_settings", JSON.stringify(settings));

    toast.success(
      newValue ? "High contrast enabled" : "High contrast disabled"
    );
  };

  const toggleDarkMode = () => {
    const root = document.documentElement;
    root.classList.toggle("dark");
    const isDark = root.classList.contains("dark");
    setIsDarkMode(isDark);

    const settings = JSON.parse(
      localStorage.getItem("accessibility_settings") || "{}"
    );
    settings.theme = isDark ? "dark" : "light";
    localStorage.setItem("accessibility_settings", JSON.stringify(settings));

    toast.success(isDark ? "Dark mode enabled" : "Light mode enabled");
  };

  return (
    <header className='sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60'>
      <div className='max-w-7xl mx-auto px-3 sm:px-4 lg:px-5'>
        <div className='flex h-16 items-center gap-3'>
          {/* Mobile Menu + Logo */}
          <div className='flex items-center gap-3'>
            {/* Mobile Menu Button */}
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  variant='ghost'
                  size='icon'
                  className={`text-muted-foreground hover:text-foreground lg:hidden`}
                  aria-label='Open menu'
                >
                  <Menu className='h-5 w-5' />
                </Button>
              </SheetTrigger>
              <SheetContent side='left' className='w-[300px] sm:w-[350px]'>
                <SheetHeader>
                  <SheetTitle className='text-left'>
                    <img
                      src={currentLogo}
                      alt='Ablefield'
                      className='h-8 w-auto max-w-[140px] object-contain'
                    />
                  </SheetTitle>
                  <SheetDescription className='sr-only'>
                    Main navigation menu
                  </SheetDescription>
                </SheetHeader>
                <nav className='flex flex-col gap-1 mt-6'>
                  {/* Dashboard Section */}
                  {showDashboard && (
                    <div className='mb-2'>
                      <Button
                        variant='ghost'
                        onClick={() => handleMobileNavigate("/")}
                        className={`justify-start w-full ${
                          isActive("/")
                            ? "text-brand-blue bg-card dark:bg-card dark:text-white"
                            : "text-[#717182] hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white"
                        }`}
                      >
                        <LayoutDashboard className='w-5 h-5 mr-3' />
                        Dashboard
                      </Button>
                    </div>
                  )}

                  {/* Compliance Section */}
                  {showCompliance && (
                    <div className='mb-2'>
                      <p className='text-xs uppercase text-muted-foreground px-3 mb-2'>
                        Compliance
                      </p>
                      {showComplianceOverview && (
                        <Button
                          variant='ghost'
                          onClick={() => handleMobileNavigate("/compliance")}
                          className={`justify-start w-full ${
                            isActive("/compliance")
                              ? "text-brand-blue bg-card dark:bg-card dark:text-white"
                              : "text-[#717182] hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white"
                          }`}
                        >
                          <Shield className='w-5 h-5 mr-3' />
                          Compliance Dashboard
                        </Button>
                      )}
                      {showComplianceFinancials && (
                        <Button
                          variant='ghost'
                          onClick={() =>
                            handleMobileNavigate("/compliance/financials")
                          }
                          className={`justify-start w-full ${
                            isActive("/compliance/financials")
                              ? "text-brand-blue bg-card dark:bg-card dark:text-white"
                              : "text-[#717182] hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white"
                          }`}
                        >
                          <Building2 className='w-5 h-5 mr-3' />
                          Financials
                        </Button>
                      )}
                      {showComplianceHealthcare && (
                        <Button
                          variant='ghost'
                          onClick={() =>
                            handleMobileNavigate("/compliance/healthcare")
                          }
                          className={`justify-start w-full ${
                            isActive("/compliance/healthcare")
                              ? "text-brand-blue bg-card dark:bg-card dark:text-white"
                              : "text-[#717182] hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white"
                          }`}
                        >
                          <HeartPulse className='w-5 h-5 mr-3' />
                          Healthcare
                        </Button>
                      )}
                      {showComplianceWorkforce && (
                        <Button
                          variant='ghost'
                          onClick={() =>
                            handleMobileNavigate("/compliance/workforce")
                          }
                          className={`justify-start w-full ${
                            isActive("/compliance/workforce")
                              ? "text-brand-blue bg-card dark:bg-card dark:text-white"
                              : "text-[#717182] hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white"
                          }`}
                        >
                          <Users className='w-5 h-5 mr-3' />
                          Workforce
                        </Button>
                      )}
                      {showComplianceValidation && (
                        <Button
                          variant='ghost'
                          onClick={() =>
                            handleMobileNavigate("/compliance/validation")
                          }
                          className={`justify-start w-full ${
                            isActive("/compliance/validation")
                              ? "text-brand-blue bg-card dark:bg-card dark:text-white"
                              : "text-[#717182] hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white"
                          }`}
                        >
                          <ShieldCheck className='w-5 h-5 mr-3' />
                          Validation
                        </Button>
                      )}
                    </div>
                  )}

                  {/* Accessibility Section */}
                  {showAccessibility && (
                    <div className='mb-2'>
                      <p className='text-xs uppercase text-muted-foreground px-3 mb-2'>
                        Accessibility
                      </p>
                      <Button
                        variant='ghost'
                        onClick={() => handleMobileNavigate("/accessibility")}
                        className={`justify-start w-full ${
                          location.pathname === "/accessibility"
                            ? "text-brand-blue bg-card dark:bg-card dark:text-white"
                            : "text-[#717182] hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white"
                        }`}
                      >
                        <LayoutDashboard className='w-5 h-5 mr-3' />
                        Overview
                      </Button>
                      {showWebsiteCheck && (
                        <Button
                          variant='ghost'
                          onClick={() =>
                            handleMobileNavigate("/tools/website-checker")
                          }
                          className={`justify-start w-full ${
                            isActive("/tools/website-checker")
                              ? "text-brand-blue bg-card dark:bg-card dark:text-white"
                              : "text-[#717182] hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white"
                          }`}
                        >
                          <Sparkles className='w-5 h-5 mr-3' />
                          Website Scanner
                        </Button>
                      )}
                      {showManualCheck && (
                        <Button
                          variant='ghost'
                          onClick={() =>
                            handleMobileNavigate("/tools/manual-testing")
                          }
                          className={`justify-start w-full ${
                            isActive("/tools/manual-testing")
                              ? "text-brand-blue bg-card dark:bg-card dark:text-white"
                              : "text-[#717182] hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white"
                          }`}
                        >
                          <FileText className='w-5 h-5 mr-3' />
                          Manual Check
                        </Button>
                      )}
                      {showPdfCheck && (
                        <Button
                          variant='ghost'
                          onClick={() =>
                            handleMobileNavigate("/tools/pdf-checker")
                          }
                          className={`justify-start w-full ${
                            isActive("/tools/pdf-checker")
                              ? "text-brand-blue bg-card dark:bg-card dark:text-white"
                              : "text-[#717182] hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white"
                          }`}
                        >
                          <FileCheck className='w-5 h-5 mr-3' />
                          PDF Check
                        </Button>
                      )}
                      {showWcag508 && (
                        <Button
                          variant='ghost'
                          onClick={() =>
                            handleMobileNavigate("/accessibility/ci-cd")
                          }
                          className={`justify-start w-full ${
                            isActive("/accessibility/ci-cd")
                              ? "text-brand-blue bg-card dark:bg-card dark:text-white"
                              : "text-[#717182] hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white"
                          }`}
                        >
                          <ShieldCheck className='w-5 h-5 mr-3' />
                          CI/CD
                        </Button>
                      )}
                    </div>
                  )}

                  {showConnectors && (
                    <Button
                      variant='ghost'
                      onClick={() => handleMobileNavigate("/connectors")}
                      className={`justify-start ${
                        isActive("/connectors")
                          ? "text-brand-blue bg-card dark:bg-card dark:text-white"
                          : "text-[#717182] hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white"
                      }`}
                    >
                      <Plug className='w-5 h-5 mr-3' />
                      Connectors
                    </Button>
                  )}
                  {showReports && (
                    <Button
                      variant='ghost'
                      onClick={() => handleMobileNavigate("/reports")}
                      className={`justify-start ${
                        isActive("/reports")
                          ? "text-brand-blue bg-card dark:bg-card dark:text-white"
                          : "text-[#717182] hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white"
                      }`}
                    >
                      <Clock className='w-5 h-5 mr-3' />
                      Reports
                    </Button>
                  )}
                  {showUserManagement && (
                    <Button
                      variant='ghost'
                      onClick={() => handleMobileNavigate("/user-management")}
                      className={`justify-start ${
                        isActive("/user-management")
                          ? "text-brand-blue bg-card dark:bg-card dark:text-white"
                          : "text-[#717182] hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white"
                      }`}
                    >
                      <Users className='w-5 h-5 mr-3' />
                      Users
                    </Button>
                  )}

                  {/* Admin Panel & Billing - show when user has billing_view or billing_edit from /me */}
                  {showBilling && (
                    <div className='mb-2'>
                      <p className='text-xs uppercase text-muted-foreground px-3 mb-2'>
                        Admin & Billing
                      </p>
                      <Button
                        variant='ghost'
                        onClick={() => handleMobileNavigate("/admin-panel")}
                        className={`justify-start w-full ${
                          location.pathname.startsWith("/admin-panel")
                            ? "text-brand-blue bg-card dark:bg-card dark:text-white"
                            : "text-[#717182] hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white"
                        }`}
                      >
                        <LayoutDashboard className='w-5 h-5 mr-3' />
                        Admin Panel
                      </Button>
                      <Button
                        variant='ghost'
                        onClick={() => handleMobileNavigate("/billing")}
                        className={`justify-start w-full ${
                          location.pathname === "/billing" ||
                          location.pathname === "/settings/billing"
                            ? "text-brand-blue bg-card dark:bg-card dark:text-white"
                            : "text-[#717182] hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white"
                        }`}
                      >
                        <DollarSign className='w-5 h-5 mr-3' />
                        Billing
                      </Button>
                    </div>
                  )}

                  {/* User Actions in Mobile Menu */}
                  <div className='border-t mt-4 pt-4'>
                    <div className='px-3 mb-4'>
                      <p className='text-sm font-medium text-brand-blue'>
                        {user.firstName}
                      </p>
                      <p className='text-xs text-muted-foreground'>
                        {user.email}
                      </p>
                      <div className='flex flex-wrap gap-1 mt-2'>
                        <div className='inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs bg-brand-blue/10 text-brand-blue dark:bg-brand-teal/20 dark:text-brand-teal w-fit'>
                          {initialRole === "Platform Super Admin"
                            ? "Platform Super Admin"
                            : userRoles.find(
                                (r) =>
                                  r.key ===
                                  ((initialRole as UserRole) || currentRole)
                              )?.name ||
                              userRoles.find((r) => r.key === currentRole)
                                ?.name}
                        </div>
                        {userIsCompanyAdmin && (
                          <div className='inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 w-fit'>
                            Company Admin
                          </div>
                        )}
                      </div>
                    </div>
                    {showDocs && (
                      <Button
                        variant='ghost'
                        onClick={() => handleMobileNavigate("/academy")}
                        className='justify-start text-muted-foreground hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white w-full'
                      >
                        <FileStack className='w-5 h-5 mr-3' />
                        Academy
                      </Button>
                    )}
                    <Button
                      variant='ghost'
                      onClick={handleProfileSettings}
                      className='justify-start text-muted-foreground hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white w-full'
                    >
                      <Settings className='w-5 h-5 mr-3' />
                      Profile Settings
                    </Button>
                    {userIsCompanyAdmin && (
                      <Button
                        variant='ghost'
                        onClick={() => {
                          handleWorkspaceSettings();
                          setIsMobileMenuOpen(false);
                        }}
                        className='justify-start text-muted-foreground hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white w-full'
                      >
                        <Users className='w-5 h-5 mr-3' />
                        Manage Company Members & Roles
                      </Button>
                    )}
                    {/* <Button
                      variant='ghost'
                      onClick={() => handleMobileNavigate("/button")}
                      className='justify-start text-muted-foreground hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white w-full'
                    >
                      <Palette className='w-5 h-5 mr-3' />
                      UI Components
                    </Button> */}
                    <Button
                      variant='ghost'
                      onClick={handleLogout}
                      className='justify-start text-destructive hover:text-destructive hover:bg-red-50 w-full'
                    >
                      <LogOut className='w-5 h-5 mr-3' />
                      Logout
                    </Button>
                  </div>
                </nav>
              </SheetContent>
            </Sheet>

            {/* Logo - Switches to icon on large font sizes */}
            <div
              onClick={() => navigate("/")}
              className='cursor-pointer flex-shrink-0 flex items-center'
              role='button'
              aria-label='Go to dashboard'
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  navigate("/");
                }
              }}
            >
              {fontSizeLevel === "large" || fontSizeLevel === "extra-large" ? (
                <div className='w-10 h-10'>
                  <AblefieldLogo1 />
                </div>
              ) : (
                <img
                  src={currentLogo}
                  alt='Ablefield'
                  className='h-[38px] w-auto object-contain'
                  style={{ maxHeight: "38px" }}
                />
              )}
            </div>

            {/* Project Selector - Show when user has compliance access */}
            {showCompliance && (
              <div
                className={
                  fontSizeLevel === "large" || fontSizeLevel === "extra-large"
                    ? "hidden xl:block"
                    : "hidden lg:block"
                }
              >
                <ProjectSelector variant='header' />
              </div>
            )}
          </div>

          {/* Desktop Navigation - Hidden on mobile/tablet, also hidden earlier when large fonts active */}
          <nav
            className={`hidden items-center gap-1 flex-1 min-w-0 ${
              fontSizeLevel === "large" || fontSizeLevel === "extra-large"
                ? "xl:flex"
                : "lg:flex"
            }`}
          >
            {/* Dashboard Link */}
            {showDashboard && (
              <Button
                variant='ghost'
                size='sm'
                onClick={() => navigate("/")}
                className={
                  isActive("/")
                    ? "text-brand-blue bg-card dark:bg-card dark:text-white hover:bg-card dark:hover:bg-card"
                    : "text-[#717182] hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white"
                }
              >
                Dashboard
              </Button>
            )}

            {/* Compliance Dropdown - permission-based */}
            {showCompliance && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant='ghost'
                    size='sm'
                    className={
                      location.pathname.startsWith("/compliance")
                        ? "text-brand-blue bg-card dark:bg-card dark:text-white hover:bg-card dark:hover:bg-card"
                        : "text-[#717182] hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white"
                    }
                  >
                    Compliance
                    <ChevronDown className='w-4 h-4 ml-1' />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {showComplianceOverview && (
                    <DropdownMenuItem
                      onClick={() => navigate("/compliance")}
                      className='cursor-pointer flex items-center justify-between'
                    >
                      <span>Overview</span>
                    </DropdownMenuItem>
                  )}
                  {showComplianceFinancials && (
                    <DropdownMenuItem
                      onClick={() => navigate("/compliance/financials")}
                      className='cursor-pointer flex items-center justify-between'
                    >
                      <span>Financials</span>
                      {getAccessLevel(
                        PERMISSION_CODES.COMPLIANCE_VIEW,
                        PERMISSION_CODES.COMPLIANCE_EDIT
                      ) === "view" && (
                        <Badge
                          variant='secondary'
                          className='ml-2 text-xs bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300'
                        >
                          View Only
                        </Badge>
                      )}
                    </DropdownMenuItem>
                  )}
                  {showComplianceHealthcare && (
                    <DropdownMenuItem
                      onClick={() => navigate("/compliance/healthcare")}
                      className='cursor-pointer flex items-center justify-between'
                    >
                      <span>Healthcare</span>
                      {getAccessLevel(
                        PERMISSION_CODES.COMPLIANCE_VIEW,
                        PERMISSION_CODES.COMPLIANCE_EDIT
                      ) === "view" && (
                        <Badge
                          variant='secondary'
                          className='ml-2 text-xs bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300'
                        >
                          View Only
                        </Badge>
                      )}
                    </DropdownMenuItem>
                  )}
                  {showComplianceWorkforce && (
                    <DropdownMenuItem
                      onClick={() => navigate("/compliance/workforce")}
                      className='cursor-pointer flex items-center justify-between'
                    >
                      <span>Workforce</span>
                      {getAccessLevel(
                        PERMISSION_CODES.COMPLIANCE_VIEW,
                        PERMISSION_CODES.COMPLIANCE_EDIT
                      ) === "view" && (
                        <Badge
                          variant='secondary'
                          className='ml-2 text-xs bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300'
                        >
                          View Only
                        </Badge>
                      )}
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {/* Accessibility Dropdown - permission-based */}
            {showAccessibility && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant='ghost'
                    size='sm'
                    className={
                      location.pathname.startsWith("/tools") ||
                      location.pathname.startsWith("/accessibility")
                        ? "text-brand-blue bg-card dark:bg-card dark:text-white hover:bg-card dark:hover:bg-card"
                        : "text-[#717182] hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white"
                    }
                  >
                    Accessibility
                    <ChevronDown className='w-4 h-4 ml-1' />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem
                    onClick={() => navigate("/accessibility")}
                    className='cursor-pointer flex items-center justify-between'
                  >
                    <span>Overview</span>
                  </DropdownMenuItem>
                  {showWebsiteCheck && (
                    <DropdownMenuItem
                      onClick={() => navigate("/tools/website-checker")}
                      className='cursor-pointer flex items-center justify-between'
                    >
                      <span>Website Scanner</span>
                      {getAccessLevel(
                        PERMISSION_CODES.WEBSITE_CHECK_VIEW,
                        PERMISSION_CODES.WEBSITE_CHECK_EDIT
                      ) === "view" && (
                        <Badge
                          variant='secondary'
                          className='ml-2 text-xs bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300'
                        >
                          View Only
                        </Badge>
                      )}
                    </DropdownMenuItem>
                  )}
                  {showManualCheck && (
                    <DropdownMenuItem
                      onClick={() => navigate("/tools/manual-testing")}
                      className='cursor-pointer flex items-center justify-between'
                    >
                      <span>Manual Check</span>
                      {getAccessLevel(
                        PERMISSION_CODES.MANUAL_CHECK_VIEW,
                        PERMISSION_CODES.MANUAL_CHECK_EDIT
                      ) === "view" && (
                        <Badge
                          variant='secondary'
                          className='ml-2 text-xs bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300'
                        >
                          View Only
                        </Badge>
                      )}
                    </DropdownMenuItem>
                  )}
                  {showPdfCheck && (
                    <DropdownMenuItem
                      onClick={() => navigate("/tools/pdf-checker")}
                      className='cursor-pointer flex items-center justify-between'
                    >
                      <span>PDF Check</span>
                      {getAccessLevel(
                        PERMISSION_CODES.PDF_CHECK_VIEW,
                        PERMISSION_CODES.PDF_CHECK_EDIT
                      ) === "view" && (
                        <Badge
                          variant='secondary'
                          className='ml-2 text-xs bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300'
                        >
                          View Only
                        </Badge>
                      )}
                    </DropdownMenuItem>
                  )}
                  {showWcag508 && (
                    <DropdownMenuItem
                      onClick={() => navigate("/accessibility/ci-cd")}
                      className='cursor-pointer flex items-center justify-between'
                    >
                      <span>CI/CD</span>
                      {getAccessLevel(
                        PERMISSION_CODES.COMPLIANCE_VIEW,
                        PERMISSION_CODES.COMPLIANCE_EDIT
                      ) === "view" && (
                        <Badge
                          variant='secondary'
                          className='ml-2 text-xs bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300'
                        >
                          View Only
                        </Badge>
                      )}
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {showConnectors && (
              <Button
                variant='ghost'
                size='sm'
                onClick={() => navigate("/connectors")}
                className={
                  isActive("/connectors")
                    ? "text-brand-blue bg-card dark:bg-card dark:text-white hover:bg-card dark:hover:bg-card"
                    : "text-[#717182] hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white"
                }
              >
                Connectors
              </Button>
            )}

            {/* Reports */}
            {showReports && (
              <Button
                variant='ghost'
                size='sm'
                onClick={() => navigate("/reports")}
                className={
                  isActive("/reports")
                    ? "text-brand-blue bg-card dark:bg-card dark:text-white hover:bg-card dark:hover:bg-card"
                    : "text-[#717182] hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white"
                }
              >
                Reports
              </Button>
            )}

            {/* Admin Panel & Billing - show when user has billing_view or billing_edit from /me */}
            {showBilling && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant='ghost'
                    size='sm'
                    className={
                      location.pathname.startsWith("/billing") ||
                      location.pathname === "/settings/billing" ||
                      location.pathname.startsWith("/admin-panel")
                        ? "text-brand-blue bg-card dark:bg-card dark:text-white hover:bg-card dark:hover:bg-card"
                        : "text-[#717182] hover:text-brand-blue hover:bg-card/50 dark:hover:bg-card dark:hover:text-white"
                    }
                  >
                    Admin & Billing
                    <ChevronDown className='ml-1 h-4 w-4' />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align='start'>
                  <DropdownMenuItem
                    onClick={() => navigate("/admin-panel")}
                    className='cursor-pointer'
                  >
                    Admin Panel
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => navigate("/billing")}
                    className='cursor-pointer'
                  >
                    Billing
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </nav>

          {/* Right Side: Quick Toggles (always visible) + User Profile Dropdown (hidden on mobile) */}
          <div className='flex items-center gap-2 ml-auto'>
            <TooltipProvider>
              {/* Font Size Toggle */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant='ghost'
                    size='icon'
                    onClick={toggleFontSize}
                    className='h-9 w-9 hover:bg-card/50 dark:hover:bg-card'
                    aria-label='Toggle font size'
                  >
                    <Type className='h-5 w-5 text-brand-teal dark:text-gray-300' />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>
                    Font size:{" "}
                    {fontSizeLevel === "default"
                      ? "Default"
                      : fontSizeLevel === "medium"
                      ? "Medium"
                      : fontSizeLevel === "large"
                      ? "Large"
                      : "Extra Large"}
                  </p>
                </TooltipContent>
              </Tooltip>

              {/* High Contrast Toggle */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant='ghost'
                    size='icon'
                    onClick={toggleHighContrast}
                    className='h-9 w-9 hover:bg-card/50 dark:hover:bg-card'
                    aria-label='Toggle high contrast'
                  >
                    <Contrast
                      className={`h-5 w-5 ${
                        isHighContrast
                          ? "text-action-orange"
                          : "text-brand-teal dark:text-gray-300"
                      }`}
                    />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>
                    {isHighContrast
                      ? "Disable high contrast"
                      : "Enable high contrast"}
                  </p>
                </TooltipContent>
              </Tooltip>

              {/* Dark Mode Toggle */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant='ghost'
                    size='icon'
                    onClick={toggleDarkMode}
                    className='h-9 w-9 hover:bg-card/50 dark:hover:bg-card'
                    aria-label='Toggle dark mode'
                  >
                    {isDarkMode ? (
                      <Sun className='h-5 w-5 text-brand-teal dark:text-gray-300' />
                    ) : (
                      <Moon className='h-5 w-5 text-brand-teal dark:text-gray-300' />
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
                <Button
                  variant='ghost'
                  className={`items-center gap-2 hover:bg-card/50 dark:hover:bg-card dark:hover:text-white ${
                    fontSizeLevel === "large" || fontSizeLevel === "extra-large"
                      ? "hidden xl:flex"
                      : "hidden lg:flex"
                  }`}
                >
                  {/* Avatar */}
                  <Avatar className='w-8 h-8'>
                    <AvatarFallback className='bg-brand-blue dark:bg-brand-teal text-white text-sm'>
                      <User className='h-4 w-4' />
                    </AvatarFallback>
                  </Avatar>

                  {/* Separator */}
                  <div className='h-6 w-px bg-border' />

                  {/* User Info */}
                  <div className='flex flex-col items-start'>
                    <span className='text-sm text-brand-blue dark:text-white leading-none'>
                      {user.fullName || user.firstName}
                    </span>
                    <span className='text-xs text-muted-foreground leading-none mt-0.5'>
                      {primaryRole ||
                        (initialRole === "Platform Super Admin"
                          ? "Platform Super Admin"
                          : userRoles.find(
                              (r) =>
                                r.key ===
                                ((initialRole as UserRole) || currentRole)
                            )?.name ||
                            userRoles.find((r) => r.key === currentRole)?.name)}
                      {(typeof userIsCompanyAdminCheck === "function"
                        ? userIsCompanyAdminCheck()
                        : userIsCompanyAdminCheck) &&
                        !userIsPlatformAdmin &&
                        " • Company Admin"}
                    </span>
                  </div>

                  {/* Chevron */}
                  {!(
                    fontSizeLevel === "large" || fontSizeLevel === "extra-large"
                  ) && (
                    <ChevronDown className='w-4 h-4 text-muted-foreground' />
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end' className='w-56'>
                <DropdownMenuLabel>
                  <div className='flex flex-col space-y-1'>
                    <p className='text-brand-blue'>
                      {user.fullName || user.firstName}
                    </p>
                    <p className='text-xs text-muted-foreground'>
                      {user.email}
                    </p>
                    <div className='flex flex-wrap gap-1 mt-1'>
                      <div className='inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs bg-brand-blue/10 text-brand-blue dark:bg-brand-teal/20 dark:text-brand-teal w-fit'>
                        {initialRole === "Platform Super Admin"
                          ? "Platform Super Admin"
                          : userRoles.find(
                              (r) =>
                                r.key ===
                                ((initialRole as UserRole) || currentRole)
                            )?.name ||
                            userRoles.find((r) => r.key === currentRole)?.name}
                      </div>
                      {userIsCompanyAdmin && (
                        <div className='inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 w-fit'>
                          Company Admin
                        </div>
                      )}
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {showDocs && (
                  <DropdownMenuItem
                    onClick={() => navigate("/academy")}
                    className='cursor-pointer'
                  >
                    {!(
                      fontSizeLevel === "large" ||
                      fontSizeLevel === "extra-large"
                    ) && <FileStack className='w-4 h-4 mr-2' />}
                    Academy
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleProfileSettings}
                  className='cursor-pointer'
                >
                  {!(
                    fontSizeLevel === "large" || fontSizeLevel === "extra-large"
                  ) && <User className='w-4 h-4 mr-2' />}
                  Profile Settings
                </DropdownMenuItem>
                {userIsCompanyAdmin && (
                  <DropdownMenuItem
                    onClick={handleWorkspaceSettings}
                    className='cursor-pointer'
                  >
                    {!(
                      fontSizeLevel === "large" ||
                      fontSizeLevel === "extra-large"
                    ) && <Users className='w-4 h-4 mr-2' />}
                    Manage Company Members & Roles
                  </DropdownMenuItem>
                )}
                {(currentRole === "orgAdmin" ||
                  initialRole === "Platform Super Admin") && (
                  <DropdownMenuItem
                    onClick={handleWorkspaceSettings}
                    className='cursor-pointer'
                  >
                    {!(
                      fontSizeLevel === "large" ||
                      fontSizeLevel === "extra-large"
                    ) && <Building2 className='w-4 h-4 mr-2' />}
                    Workspace Settings
                  </DropdownMenuItem>
                )}
                {/* <DropdownMenuItem
                  onClick={() => navigate("/button")}
                  className='cursor-pointer'
                >
                  {!(
                    fontSizeLevel === "large" || fontSizeLevel === "extra-large"
                  ) && <Palette className='w-4 h-4 mr-2' />}
                  UI Components
                </DropdownMenuItem> */}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className='cursor-pointer text-destructive focus:text-destructive'
                >
                  {!(
                    fontSizeLevel === "large" || fontSizeLevel === "extra-large"
                  ) && <LogOut className='w-4 h-4 mr-2' />}
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
}
