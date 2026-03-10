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
  CreditCard,
  DollarSign,
  LayoutDashboard,
  Building2,
  HeartPulse,
} from "lucide-react";
import ablefieldLogoDark from "../assets/ablefieldLogoDark.png";
import { showErrorToast, showSuccessToast } from "../lib/toast-notifications";
import { loginFormSchema } from "../lib/validation";

interface BillingAdminLoginPageProps {
  onLoginSuccess: (username: string, password: string) => void;
  onMicrosoftLogin: () => void;
  onQuickRoleLogin?: (role: string) => void;
}

export function BillingAdminLoginPage({
  onLoginSuccess,
  onMicrosoftLogin,
  onQuickRoleLogin,
}: BillingAdminLoginPageProps) {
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
      onQuickRoleLogin("billingAdmin");
      showSuccessToast("Logged in as Billing Admin");
    }, 800);
  };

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
            {/* Billing Admin Badge */}
            <div className='flex items-center justify-center gap-2 mb-6 p-3 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg border border-green-200 dark:border-green-800'>
              <CreditCard className='w-5 h-5 text-green-600 dark:text-green-400' />
              <span className='font-medium text-green-700 dark:text-green-300'>
                Billing Admin Portal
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
                Need help? Contact your administrator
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
            {onQuickRoleLogin && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') && (
              <div>
                <div className='text-center mb-4'>
                  <div className='inline-flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 mb-3'>
                    <CreditCard className='w-7 h-7 text-white' />
                  </div>
                  <h2 className='text-brand-blue mb-2'>Quick Demo Login</h2>
                  <p className='text-sm text-muted-foreground'>
                    Skip login and explore as Billing Admin
                  </p>
                </div>

                <Button
                  onClick={handleQuickRoleLogin}
                  disabled={quickRoleLoading}
                  className='w-full h-auto py-4 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-lg hover:shadow-xl transition-all'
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
                      <CreditCard className='w-5 h-5' />
                      Login as Billing Admin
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
                  What you can access
                </span>
              </div>
            </div>

            {/* Features List */}
            <div className='space-y-3'>
              <div className='flex items-start gap-3 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20'>
                <div className='flex-shrink-0 mt-0.5'>
                  <div className='w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-800 flex items-center justify-center'>
                    <LayoutDashboard className='w-4 h-4 text-blue-600 dark:text-blue-400' />
                  </div>
                </div>
                <div className='flex-1'>
                  <div className='flex items-center gap-2'>
                    <h3 className='font-medium text-brand-blue'>
                      Executive Dashboard
                    </h3>
                    <span className='text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'>
                      View Only
                    </span>
                  </div>
                  <p className='text-sm text-muted-foreground mt-1'>
                    Monitor key metrics and business insights
                  </p>
                </div>
              </div>

              <div className='flex items-start gap-3 p-3 rounded-lg bg-green-50 dark:bg-green-900/20'>
                <div className='flex-shrink-0 mt-0.5'>
                  <div className='w-8 h-8 rounded-full bg-green-100 dark:bg-green-800 flex items-center justify-center'>
                    <DollarSign className='w-4 h-4 text-green-600 dark:text-green-400' />
                  </div>
                </div>
                <div className='flex-1'>
                  <div className='flex items-center gap-2'>
                    <h3 className='font-medium text-brand-blue'>
                      Billing & Payments
                    </h3>
                    <span className='text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'>
                      Full Access
                    </span>
                  </div>
                  <p className='text-sm text-muted-foreground mt-1'>
                    Manage subscriptions, invoices, and payment methods
                  </p>
                </div>
              </div>

              <div className='flex items-start gap-3 p-3 rounded-lg bg-purple-50 dark:bg-purple-900/20'>
                <div className='flex-shrink-0 mt-0.5'>
                  <div className='w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-800 flex items-center justify-center'>
                    <Building2 className='w-4 h-4 text-purple-600 dark:text-purple-400' />
                  </div>
                </div>
                <div className='flex-1'>
                  <div className='flex items-center gap-2'>
                    <h3 className='font-medium text-brand-blue'>
                      Financial Compliance
                    </h3>
                    <span className='text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'>
                      View Only
                    </span>
                  </div>
                  <p className='text-sm text-muted-foreground mt-1'>
                    Review financial compliance reports and documentation
                  </p>
                </div>
              </div>

              <div className='flex items-start gap-3 p-3 rounded-lg bg-pink-50 dark:bg-pink-900/20'>
                <div className='flex-shrink-0 mt-0.5'>
                  <div className='w-8 h-8 rounded-full bg-pink-100 dark:bg-pink-800 flex items-center justify-center'>
                    <HeartPulse className='w-4 h-4 text-pink-600 dark:text-pink-400' />
                  </div>
                </div>
                <div className='flex-1'>
                  <div className='flex items-center gap-2'>
                    <h3 className='font-medium text-brand-blue'>
                      Healthcare Compliance
                    </h3>
                    <span className='text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'>
                      View Only
                    </span>
                  </div>
                  <p className='text-sm text-muted-foreground mt-1'>
                    Access healthcare accessibility compliance data
                  </p>
                </div>
              </div>

              <div className='flex items-start gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800/20'>
                <div className='flex-shrink-0 mt-0.5'>
                  <div className='w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center'>
                    <User className='w-4 h-4 text-gray-600 dark:text-gray-400' />
                  </div>
                </div>
                <div className='flex-1'>
                  <div className='flex items-center gap-2'>
                    <h3 className='font-medium text-brand-blue'>
                      Profile Settings
                    </h3>
                    <span className='text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'>
                      Full Access
                    </span>
                  </div>
                  <p className='text-sm text-muted-foreground mt-1'>
                    Manage your account and preferences
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
