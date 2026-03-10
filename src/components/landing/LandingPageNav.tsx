import { Link, useNavigate, useLocation } from "react-router-dom";
import { Button } from "../ui/button";
import { useState, useEffect } from "react";
import ablefieldLogo from "../../assets/ablefieldLogo.png";
import ablefieldLogoDark from "../../assets/ablefieldLogoDark.png";
import { SignupModal } from "../modals/SignupModal";
import { Menu, X } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "../ui/sheet";

export function LandingPageNav() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isSignupModalOpen, setIsSignupModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Detect dark mode
  useEffect(() => {
    const checkDarkMode = () => {
      setIsDarkMode(
        document.documentElement.classList.contains("dark"),
      );
    };

    checkDarkMode();

    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  const handleNavigation = (sectionId: string) => {
    // Close mobile menu when navigating
    setIsMobileMenuOpen(false);
    
    // Check if we're on the landing page (root path)
    const isOnLandingPage = location.pathname === "/";
    
    // Special handling for pricing
    if (sectionId === "pricing") {
      if (isOnLandingPage) {
        // On landing page: scroll to pricing section
        const element = document.getElementById(sectionId);
        if (element) {
          const navHeight = 64;
          const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
          const offsetPosition = elementPosition - navHeight;

          window.scrollTo({
            top: offsetPosition,
            behavior: "smooth"
          });
        }
      } else {
        // On other pages: navigate to dedicated pricing page
        navigate("/pricing");
      }
      return;
    }
    
    if (isOnLandingPage) {
      // If on landing page, scroll to section
      const element = document.getElementById(sectionId);
      if (element) {
        const navHeight = 64; // Height of fixed navigation (h-16 = 64px)
        const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
        const offsetPosition = elementPosition - navHeight;

        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth"
        });
      }
    } else {
      // If on another page, navigate to landing page with hash
      navigate("/#" + sectionId);
      // After navigation, scroll to section
      setTimeout(() => {
        const element = document.getElementById(sectionId);
        if (element) {
          const navHeight = 64;
          const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
          const offsetPosition = elementPosition - navHeight;
          
          window.scrollTo({
            top: offsetPosition,
            behavior: "smooth"
          });
        }
      }, 100);
    }
  };

  // Use light logo on white background, dark logo on dark background
  const currentLogo = isDarkMode ? ablefieldLogoDark : ablefieldLogo;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 dark:bg-[#1F3A5A]/95 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <img
              src={currentLogo}
              alt="Ablefield"
              className="h-8 sm:h-10 w-auto"
            />
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-6 lg:gap-8">
            <button
              onClick={() => handleNavigation("features")}
              className="text-sm text-gray-700 dark:text-gray-300 hover:text-brand-teal dark:hover:text-brand-teal transition-colors"
            >
              Features
            </button>
            <button
              onClick={() => handleNavigation("integrations")}
              className="text-sm text-gray-700 dark:text-gray-300 hover:text-brand-teal dark:hover:text-brand-teal transition-colors"
            >
              Integrations
            </button>
            <button
              onClick={() => handleNavigation("pricing")}
              className="text-sm text-gray-700 dark:text-gray-300 hover:text-brand-teal dark:hover:text-brand-teal transition-colors"
            >
              Pricing
            </button>
            <button
              onClick={() => handleNavigation("security")}
              className="text-sm text-gray-700 dark:text-gray-300 hover:text-brand-teal dark:hover:text-brand-teal transition-colors"
            >
              Security
            </button>
          </div>

          {/* Desktop CTA Buttons */}
          <div className="hidden md:flex items-center gap-3">
            <Link to="/login">
              <Button
                variant="ghost"
                className="text-brand-teal hover:text-brand-blue dark:text-brand-teal dark:hover:text-white"
              >
                Login
              </Button>
            </Link>
            <Button 
              className="bg-[#FF6B35] hover:bg-[#FF6B35]/90 text-white"
              onClick={() => setIsSignupModalOpen(true)}
            >
              Get Started
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <Link to="/login">
              <Button
                variant="ghost"
                size="sm"
                className="text-brand-teal hover:text-brand-blue dark:text-brand-teal dark:hover:text-white"
              >
                Login
              </Button>
            </Link>
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="text-gray-700 dark:text-gray-300">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[280px] sm:w-[350px]" aria-describedby={undefined}>
                <SheetHeader>
                  <SheetTitle>
                    <img
                      src={currentLogo}
                      alt="Ablefield"
                      className="h-8 w-auto"
                    />
                  </SheetTitle>
                </SheetHeader>
                <nav className="flex flex-col gap-4 mt-8">
                  <button
                    onClick={() => handleNavigation("features")}
                    className="text-left py-3 text-gray-700 dark:text-gray-300 hover:text-brand-teal dark:hover:text-brand-teal transition-colors border-b border-gray-200 dark:border-gray-700"
                  >
                    Features
                  </button>
                  <button
                    onClick={() => handleNavigation("integrations")}
                    className="text-left py-3 text-gray-700 dark:text-gray-300 hover:text-brand-teal dark:hover:text-brand-teal transition-colors border-b border-gray-200 dark:border-gray-700"
                  >
                    Integrations
                  </button>
                  <button
                    onClick={() => handleNavigation("pricing")}
                    className="text-left py-3 text-gray-700 dark:text-gray-300 hover:text-brand-teal dark:hover:text-brand-teal transition-colors border-b border-gray-200 dark:border-gray-700"
                  >
                    Pricing
                  </button>
                  <button
                    onClick={() => handleNavigation("security")}
                    className="text-left py-3 text-gray-700 dark:text-gray-300 hover:text-brand-teal dark:hover:text-brand-teal transition-colors border-b border-gray-200 dark:border-gray-700"
                  >
                    Security
                  </button>
                  
                  {/* Mobile CTA */}
                  <Button 
                    className="bg-[#FF6B35] hover:bg-[#FF6B35]/90 text-white mt-4 w-full min-h-[44px]"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      setIsSignupModalOpen(true);
                    }}
                  >
                    Get Started
                  </Button>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>

      {/* Signup Modal */}
      <SignupModal 
        isOpen={isSignupModalOpen} 
        onClose={() => setIsSignupModalOpen(false)} 
      />
    </nav>
  );
}