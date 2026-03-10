import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "./ui/button";
import { ChevronDown, LogOut, Settings, ExternalLink } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import AblefieldLogo1 from "../imports/AblefieldLogo1";
import profilePicture from "../assets/profilePicture.png";

export function FeaturesHeader() {
  const location = useLocation();
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Check for dark mode
  useEffect(() => {
    const checkDarkMode = () => {
      setIsDarkMode(document.documentElement.classList.contains('dark'));
    };
    
    checkDarkMode();
    
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });
    
    return () => observer.disconnect();
  }, []);

  // Get user info from localStorage
  const getUserInfo = () => {
    const session = localStorage.getItem("ablefield_session");
    if (session) {
      try {
        const parsed = JSON.parse(session);
        return {
          name: parsed.name || parsed.username || "Ravikant",
          email: parsed.email || "ravi@gmail.com",
          isLoggedIn: true
        };
      } catch {
        return { name: "Guest", email: "", isLoggedIn: false };
      }
    }
    return { name: "Guest", email: "", isLoggedIn: false };
  };

  const user = getUserInfo();

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const handleOpenMainApp = () => {
    window.location.href = "https://ablefieldp.figma.site";
  };

  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-[#171717] border-b border-border">
      {/* Logo and Title Row */}
      <div className="px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12">
            <AblefieldLogo1 />
          </div>
          <div>
            <h1 className="text-lg text-brand-blue dark:text-white">Role Features</h1>
            <p className="text-xs text-muted-foreground">User flows and permissions guide</p>
          </div>
        </div>

        {/* Profile Dropdown or Login Button */}
        {user.isLoggedIn ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center gap-2 hover:bg-card/50">
                <Avatar className="w-8 h-8">
                  <AvatarImage src={profilePicture} alt={user.name} />
                  <AvatarFallback className="bg-brand-blue text-white text-sm">
                    {user.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden sm:inline text-brand-blue dark:text-white">{user.name}</span>
                <ChevronDown className="w-4 h-4 text-brand-teal" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col space-y-1">
                  <p className="text-brand-blue dark:text-white">{user.name}</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleOpenMainApp} className="cursor-pointer">
                <ExternalLink className="w-4 h-4 mr-2" />
                Open Ablefield App
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Link to="/login">
            <Button className="bg-brand-blue hover:bg-brand-blue/90 text-white">
              Back to Login
            </Button>
          </Link>
        )}
      </div>

      {/* Navigation Menu */}
      <div className="border-t border-border bg-gradient-to-r from-gray-50 to-white dark:from-gray-900/50 dark:to-gray-950/50">
        <div className="px-6">
          <nav className="flex gap-1">
            <Link
              to="/permissions"
              className={`px-6 py-4 text-sm transition-all border-b-2 whitespace-nowrap ${
                isActive("/permissions")
                  ? "border-brand-blue text-brand-blue dark:text-brand-teal font-medium"
                  : "border-transparent text-[#717182] hover:text-brand-blue dark:hover:text-brand-teal"
              }`}
            >
              Permissions
            </Link>
            <Link
              to="/sitemap"
              className={`px-6 py-4 text-sm transition-all border-b-2 whitespace-nowrap ${
                isActive("/sitemap")
                  ? "border-brand-blue text-brand-blue dark:text-brand-teal font-medium"
                  : "border-transparent text-[#717182] hover:text-brand-blue dark:hover:text-brand-teal"
              }`}
            >
              Sitemap
            </Link>
            <Link
              to="/role-access"
              className={`px-6 py-4 text-sm transition-all border-b-2 whitespace-nowrap ${
                isActive("/role-access")
                  ? "border-brand-blue text-brand-blue dark:text-brand-teal font-medium"
                  : "border-transparent text-[#717182] hover:text-brand-blue dark:hover:text-brand-teal"
              }`}
            >
              Features
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
