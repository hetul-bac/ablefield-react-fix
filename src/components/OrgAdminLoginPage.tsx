import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  User,
  Lock,
  Eye,
  EyeOff,
  Shield,
  LayoutDashboard,
  Workflow,
  FileCheck,
  FileText,
  Building2,
  HeartPulse,
  Users as UsersIcon,
  BarChart3,
  Plug,
  DollarSign,
  CheckCircle2,
} from "lucide-react";
import ablefieldLogoDark from "../assets/ablefieldLogoDark.png";
import { showErrorToast, showSuccessToast } from "../lib/toast-notifications";
import { loginFormSchema } from "../lib/validation";

interface OrgAdminLoginPageProps {
  onLoginSuccess: (username: string, password: string) => void;
  onMicrosoftLogin: () => void;
  onQuickRoleLogin?: (role: string) => void;
}

export function OrgAdminLoginPage({
  onLoginSuccess,
  onMicrosoftLogin,
  onQuickRoleLogin,
}: OrgAdminLoginPageProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isMicrosoftLoading, setIsMicrosoftLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [quickRoleLoading, setQuickRoleLoading] = useState(false);

  // Detect dark mode
  useEffect(() => {
    const checkDarkMode = () => {
      setIsDarkMode(document.documentElement.classList.contains("dark"));
    };

    checkDarkMode();

    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  const currentLogo = isDarkMode ? ablefieldLogoDark : ablefieldLogoDark;

  const handleUsernameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const parsed = loginFormSchema.safeParse({ username, password });
    if (!parsed.success) {
      const err = parsed.error.flatten();
      const msg =
        err.fieldErrors.username?.[0] ??
        err.fieldErrors.password?.[0] ??
        err.formErrors[0] ??
        "Please fix the form errors.";
      showErrorToast(msg);
      return;
    }

    setIsLoading(true);

    // Call Cognito sign in with username and password
    try {
      await onLoginSuccess(username, password);
    } catch (error) {
      // Error handling is done in the parent component
    } finally {
      setIsLoading(false);
    }
  };

  const handleMicrosoftLogin = () => {
    setIsMicrosoftLoading(true);

    setTimeout(() => {
      setIsMicrosoftLoading(false);
      onMicrosoftLogin();
      showSuccessToast("Successfully logged in with Microsoft");
    }, 1500);
  };

  const handleQuickRoleLogin = () => {
    if (!onQuickRoleLogin) return;

    setQuickRoleLoading(true);

    setTimeout(() => {
      setQuickRoleLoading(false);
      onQuickRoleLogin("orgAdmin");
      showSuccessToast("Logged in as Super Admin");
    }, 800);
  };

  const features = [
    {
      icon: LayoutDashboard,
      title: "Full Dashboard Access",
      description: "Executive and operational dashboards",
      color: "blue",
    },
    {
      icon: FileCheck,
      title: "All Accessibility Tools",
      description: "Website checker, manual testing, PDF checker, audits",
      color: "green",
    },
    {
      icon: Building2,
      title: "Complete Compliance Suite",
      description: "Financial, healthcare, and workforce compliance",
      color: "purple",
    },
    {
      icon: BarChart3,
      title: "Reports & Analytics",
      description: "Generate and view all reports and scan results",
      color: "orange",
    },
    {
      icon: Plug,
      title: "Connector Management",
      description: "Configure all integrations and connectors",
      color: "cyan",
    },
    {
      icon: DollarSign,
      title: "Billing & Subscriptions",
      description: "Full control over payments and plans",
      color: "emerald",
    },
    {
      icon: UsersIcon,
      title: "User Management",
      description: "Add, remove, and manage team members",
      color: "pink",
    },
    {
      icon: Shield,
      title: "System Administration",
      description: "Permissions, roles, and system settings",
      color: "indigo",
    },
  ];

  return (
    <div
      className='min-h-screen flex items-center justify-center p-4'
      style={{ backgroundColor: "#1F3A5A" }}
    >
      <div className='w-full max-w-6xl'>
        {/* Logo */}
        <div className='text-center mb-8'>
          <img
            src={currentLogo}
            alt='Ablefield'
            className='mx-auto w-auto'
            style={{ height: "56px" }}
          />
        </div>

        {/* Two Column Layout */}
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
          {/* LEFT COLUMN - Main Login Card */}
          <div className='bg-white rounded-lg shadow-xl p-8'>
            {/* Super Admin Badge */}
            <div className='flex items-center justify-center gap-2 mb-6 p-3 bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-lg border border-purple-200 dark:border-purple-800'>
              <Shield className='w-5 h-5 text-purple-600 dark:text-purple-400' />
              <span className='font-medium text-purple-700 dark:text-purple-300'>
                Super Admin Portal
              </span>
            </div>

            {/* Corporate Account Section */}
            <div className='mb-6'>
              <h2 className='text-center text-brand-blue mb-4'>
                With corporate account
              </h2>
              <Button
                onClick={handleMicrosoftLogin}
                disabled={isMicrosoftLoading}
                className='w-full bg-[#2F2F2F] hover:bg-[#1F1F1F] text-white h-11'
                size='lg'
              >
                {isMicrosoftLoading ? (
                  <span className='flex items-center justify-center'>
                    <svg
                      className='animate-spin -ml-1 mr-3 h-5 w-5 text-white'
                      xmlns='http://www.w3.org/2000/svg'
                      fill='none'
                      viewBox='0 0 24 24'
                    >
                      <circle
                        className='opacity-25'
                        cx='12'
                        cy='12'
                        r='10'
                        stroke='currentColor'
                        strokeWidth='4'
                      ></circle>
                      <path
                        className='opacity-75'
                        fill='currentColor'
                        d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z'
                      ></path>
                    </svg>
                    Connecting...
                  </span>
                ) : (
                  <span className='flex items-center justify-center gap-3'>
                    <svg
                      width='21'
                      height='21'
                      viewBox='0 0 21 21'
                      fill='none'
                      xmlns='http://www.w3.org/2000/svg'
                    >
                      <rect width='10' height='10' fill='#F25022' />
                      <rect x='11' width='10' height='10' fill='#7FBA00' />
                      <rect y='11' width='10' height='10' fill='#00A4EF' />
                      <rect
                        x='11'
                        y='11'
                        width='10'
                        height='10'
                        fill='#FFB900'
                      />
                    </svg>
                    Continue with Microsoft
                  </span>
                )}
              </Button>
            </div>

            {/* Divider */}
            <div className='relative my-6'>
              <div className='absolute inset-0 flex items-center'>
                <div className='w-full border-t border-gray-200'></div>
              </div>
              <div className='relative flex justify-center text-sm'>
                <span className='px-4 bg-white text-muted-foreground'>
                  or continue with
                </span>
              </div>
            </div>

            {/* OTP Login Form */}
            <div>
              <h2 className='text-center text-brand-blue mb-4'>
                Email / Username
              </h2>
              <form onSubmit={handleUsernameSubmit}>
                <div className='space-y-4'>
                  <div>
                    <Label htmlFor='username' className='text-brand-blue'>
                      Email or Username
                    </Label>
                    <div className='relative'>
                      <User className='absolute left-3 top-3 w-5 h-5 text-muted-foreground' />
                      <Input
                        id='username'
                        type='text'
                        placeholder='Enter email or username'
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className='pl-10 h-11'
                        disabled={isLoading}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor='password' className='text-brand-blue'>
                      Password
                    </Label>
                    <div className='relative'>
                      <Lock className='absolute left-3 top-3 w-5 h-5 text-muted-foreground' />
                      <Input
                        id='password'
                        type={showPassword ? "text" : "password"}
                        placeholder='Enter your password'
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className='pl-10 pr-10 h-11'
                        disabled={isLoading}
                      />
                      <button
                        type='button'
                        onClick={() => setShowPassword(!showPassword)}
                        className='absolute right-3 top-3 text-muted-foreground hover:text-brand-blue'
                        disabled={isLoading}
                      >
                        {showPassword ? (
                          <EyeOff className='w-5 h-5' />
                        ) : (
                          <Eye className='w-5 h-5' />
                        )}
                      </button>
                    </div>
                  </div>

                  <Button
                    type='submit'
                    disabled={isLoading}
                    className='w-full bg-brand-teal hover:bg-brand-teal/90 text-white'
                    size='lg'
                  >
                    {isLoading ? (
                      <span className='flex items-center justify-center'>
                        <svg
                          className='animate-spin -ml-1 mr-3 h-5 w-5 text-white'
                          xmlns='http://www.w3.org/2000/svg'
                          fill='none'
                          viewBox='0 0 24 24'
                        >
                          <circle
                            className='opacity-25'
                            cx='12'
                            cy='12'
                            r='10'
                            stroke='currentColor'
                            strokeWidth='4'
                          ></circle>
                          <path
                            className='opacity-75'
                            fill='currentColor'
                            d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z'
                          ></path>
                        </svg>
                        Signing in...
                      </span>
                    ) : (
                      "Next"
                    )}
                  </Button>
                </div>
              </form>
            </div>

            {/* Help Text */}
            <div className='mt-6 text-center space-y-2'>
              <p className='text-sm text-muted-foreground'>
                Need help? Contact your system administrator
              </p>
              <Link
                to='/login'
                className='text-sm text-brand-blue hover:text-brand-teal underline block'
              >
                ← Back to main login
              </Link>
            </div>
          </div>

          {/* RIGHT COLUMN - Quick Demo & Features */}
          <div className='bg-white rounded-lg shadow-xl p-8 space-y-6'>
            {/* Quick Demo Login */}
            {onQuickRoleLogin &&
              (window.location.hostname === "localhost" ||
                window.location.hostname === "127.0.0.1") && (
                <div>
                  <div className='text-center mb-4'>
                    <div className='inline-flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-600 mb-3'>
                      <Shield className='w-7 h-7 text-white' />
                    </div>
                    <h2 className='text-brand-blue mb-2'>Quick Demo Login</h2>
                    <p className='text-sm text-muted-foreground'>
                      Skip login and explore with full admin access
                    </p>
                  </div>

                  <Button
                    onClick={handleQuickRoleLogin}
                    disabled={quickRoleLoading}
                    className='w-full h-auto py-4 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all'
                  >
                    {quickRoleLoading ? (
                      <span className='flex items-center justify-center'>
                        <svg
                          className='animate-spin -ml-1 mr-3 h-5 w-5 text-white'
                          xmlns='http://www.w3.org/2000/svg'
                          fill='none'
                          viewBox='0 0 24 24'
                        >
                          <circle
                            className='opacity-25'
                            cx='12'
                            cy='12'
                            r='10'
                            stroke='currentColor'
                            strokeWidth='4'
                          ></circle>
                          <path
                            className='opacity-75'
                            fill='currentColor'
                            d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z'
                          ></path>
                        </svg>
                        Logging in...
                      </span>
                    ) : (
                      <span className='flex items-center justify-center gap-2'>
                        <Shield className='w-5 h-5' />
                        Login as Super Admin
                      </span>
                    )}
                  </Button>
                </div>
              )}

            {/* Divider */}
            <div className='relative'>
              <div className='absolute inset-0 flex items-center'>
                <div className='w-full border-t border-gray-200'></div>
              </div>
              <div className='relative flex justify-center text-sm'>
                <span className='px-4 bg-white text-muted-foreground font-medium'>
                  Full System Access
                </span>
              </div>
            </div>

            {/* Features Grid */}
            <div className='grid grid-cols-1 gap-3 max-h-[600px] overflow-y-auto pr-2'>
              {features.map((feature, index) => {
                const Icon = feature.icon;
                const colorClasses = {
                  blue: "bg-blue-100 dark:bg-blue-800 text-blue-600 dark:text-blue-400",
                  green:
                    "bg-green-100 dark:bg-green-800 text-green-600 dark:text-green-400",
                  purple:
                    "bg-purple-100 dark:bg-purple-800 text-purple-600 dark:text-purple-400",
                  orange:
                    "bg-orange-100 dark:bg-orange-800 text-orange-600 dark:text-orange-400",
                  cyan: "bg-cyan-100 dark:bg-cyan-800 text-cyan-600 dark:text-cyan-400",
                  emerald:
                    "bg-emerald-100 dark:bg-emerald-800 text-emerald-600 dark:text-emerald-400",
                  pink: "bg-pink-100 dark:bg-pink-800 text-pink-600 dark:text-pink-400",
                  indigo:
                    "bg-indigo-100 dark:bg-indigo-800 text-indigo-600 dark:text-indigo-400",
                };

                return (
                  <div
                    key={index}
                    className='flex items-start gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors'
                  >
                    <div className='flex-shrink-0 mt-0.5'>
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          colorClasses[
                            feature.color as keyof typeof colorClasses
                          ]
                        }`}
                      >
                        <Icon className='w-4 h-4' />
                      </div>
                    </div>
                    <div className='flex-1'>
                      <h3 className='font-medium text-brand-blue text-sm'>
                        {feature.title}
                      </h3>
                      <p className='text-xs text-muted-foreground mt-0.5'>
                        {feature.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
