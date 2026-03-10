import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { User, Lock, Eye, EyeOff, ArrowLeft } from "lucide-react";
import ablefieldLogoDark from "../assets/ablefieldLogoDark.png";
import { showErrorToast, showSuccessToast } from "../lib/toast-notifications";
import { loginFormSchema } from "../lib/validation";
import { SignupModal } from "./modals/SignupModal";

interface LoginPageProps {
  onLoginSuccess: (username: string, password: string) => void;
  onMicrosoftLogin: () => void;
  onQuickRoleLogin?: (role: string) => void;
}

export function LoginPage({
  onLoginSuccess,
  onMicrosoftLogin,
}: LoginPageProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isMicrosoftLoading, setIsMicrosoftLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isSignupModalOpen, setIsSignupModalOpen] = useState(false);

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

  // Select appropriate logo based on dark mode (for outside card)
  const currentLogo = isDarkMode ? ablefieldLogoDark : ablefieldLogoDark; // Always use dark logo on dark background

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

    // Simulate Microsoft OAuth flow
    setTimeout(() => {
      setIsMicrosoftLoading(false);
      onMicrosoftLogin();
      showSuccessToast("Successfully logged in with Microsoft");
    }, 1500);
  };

  return (
    <div
      className='min-h-screen flex flex-col items-center justify-center p-4'
      style={{ backgroundColor: "#1F3A5A" }}
    >
      <div className='w-full max-w-md mx-auto'>
        {/* Logo - Outside Card */}
        <div className='text-center mb-6'>
          <Link to='/'>
            <img
              src={currentLogo}
              alt='Ablefield'
              className='mx-auto w-auto cursor-pointer hover:opacity-80 transition-opacity'
              style={{ height: "56px" }}
            />
          </Link>
        </div>

        {/* Centered Login Card */}
        <div className='bg-white rounded-lg shadow-xl p-8'>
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
                  {/* Microsoft Logo */}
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
                    <rect x='11' y='11' width='10' height='10' fill='#FFB900' />
                  </svg>
                  Continue with Microsoft
                </span>
              )}
            </Button>
          </div>

          {/* Divider */}
          <div className='relative my-6'>
            <div className='absolute inset-0 flex items-center'>
              <div className='w-full border-t border-gray-300'></div>
            </div>
            <div className='relative flex justify-center text-sm'>
              <span className='px-4 bg-white text-muted-foreground'>OR</span>
            </div>
          </div>

          {/* Username/Email & Password Section */}
          <div>
            <h2 className='text-center text-brand-blue mb-4'>
              With existing account
            </h2>
            <form onSubmit={handleUsernameSubmit}>
              <div className='space-y-4'>
                <div>
                  <Label htmlFor='username' className='text-brand-blue'>
                    Username or Email
                  </Label>
                  <div className='relative mt-2'>
                    <div className='absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none z-10'>
                      <User className='w-5 h-5 text-muted-foreground' />
                    </div>
                    <Input
                      id='username'
                      type='text'
                      placeholder='Enter your username or email'
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      disabled={isLoading}
                      className='pl-10'
                      autoComplete='username'
                    />
                  </div>
                </div>

                <div>
                  <div className='flex items-center justify-between'>
                    <Label htmlFor='password' className='text-brand-blue'>
                      Password
                    </Label>
                    <Link
                      to='/forgot-password'
                      className='text-sm text-brand-blue hover:text-brand-teal'
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className='relative mt-2'>
                    <div className='absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none z-10'>
                      <Lock className='w-5 h-5 text-muted-foreground' />
                    </div>
                    <Input
                      id='password'
                      type={showPassword ? "text" : "password"}
                      placeholder='Enter your password'
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={isLoading}
                      className='pl-10 pr-10'
                      autoComplete='current-password'
                    />
                    <button
                      type='button'
                      onClick={() => setShowPassword(!showPassword)}
                      className='absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground hover:text-brand-blue transition-colors z-10'
                      disabled={isLoading}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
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

          {/* Sign Up Link */}
          <div className='mt-6 text-center'>
            <p className='text-sm text-muted-foreground'>
              Don't have an account?{" "}
              <button
                type='button'
                onClick={() => setIsSignupModalOpen(true)}
                className='text-brand-blue hover:text-brand-teal font-medium underline'
              >
                Sign up
              </button>
            </p>
          </div>

          {/* Help Text */}
          <div className='mt-4 text-center space-y-2'>
            <p className='text-sm text-muted-foreground'>
              Need help? Contact your administrator
            </p>
            <Link
              to='/permissions'
              className='text-sm text-brand-blue hover:text-brand-teal underline block'
            >
              View Role Features & Permissions
            </Link>

            {/* Role-specific login links */}
          </div>

          {/* Back to Home */}
          <div className='mt-6 pt-4 border-t border-gray-200'>
            <Link to='/'>
              <Button
                type='button'
                variant='outline'
                className='w-full gap-2 text-muted-foreground hover:text-brand-blue hover:border-brand-blue'
              >
                <ArrowLeft className='w-4 h-4' />
                Back to home
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Signup Modal */}
      <SignupModal
        isOpen={isSignupModalOpen}
        onClose={() => setIsSignupModalOpen(false)}
      />
    </div>
  );
}
