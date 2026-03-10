import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import ablefieldLogoDark from "../assets/ablefieldLogoDark.png";
import { showErrorToast, showSuccessToast } from "../lib/toast-notifications";
import {
  forgotPasswordEmailSchema,
  confirmForgotPasswordSchema,
  signupPasswordSchema,
} from "../lib/validation";
import { forgotPassword, confirmForgotPassword } from "../lib/api/auth";

type Step = "email" | "reset" | "success";

export function ForgotPasswordPage() {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Password validation (same rules as signup): 8+ chars, uppercase, lowercase, number, special char
  const newPasswordValidation = signupPasswordSchema.safeParse(newPassword);
  const newPasswordError =
    !newPasswordValidation.success && newPassword
      ? newPasswordValidation.error.errors[0]?.message
      : "";
  const passwordsMatch =
    newPassword === confirmPassword && confirmPassword !== "";

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = forgotPasswordEmailSchema.safeParse({ email: email.trim() });
    if (!parsed.success) {
      const err = parsed.error.flatten();
      const msg = err.fieldErrors.email?.[0] ?? "Please enter a valid email.";
      showErrorToast(msg);
      return;
    }
    setIsLoading(true);
    try {
      await forgotPassword({ email: parsed.data.email });
      showSuccessToast("Verification code sent to your email.");
      setStep("reset");
    } catch (error: any) {
      const msg =
        error.response?.data?.error?.message ??
        error.response?.data?.message ??
        error.message ??
        "Failed to send code. Please try again.";
      showErrorToast(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = confirmForgotPasswordSchema.safeParse({
      email: email.trim(),
      code: code.trim(),
      new_password: newPassword,
      confirm_password: confirmPassword,
    });
    if (!parsed.success) {
      const err = parsed.error.flatten();
      const msg =
        err.fieldErrors.email?.[0] ??
        err.fieldErrors.code?.[0] ??
        err.fieldErrors.new_password?.[0] ??
        err.fieldErrors.confirm_password?.[0] ??
        "Please fix the form errors.";
      showErrorToast(msg);
      return;
    }
    setIsLoading(true);
    try {
      await confirmForgotPassword({
        email: parsed.data.email,
        code: parsed.data.code,
        new_password: parsed.data.new_password,
        confirm_password: parsed.data.confirm_password,
      });
      showSuccessToast("Password reset successfully. You can sign in now.");
      setStep("success");
    } catch (error: any) {
      const msg =
        error.response?.data?.error?.message ??
        error.response?.data?.message ??
        error.message ??
        "Failed to reset password. Please try again.";
      showErrorToast(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className='min-h-screen flex flex-col items-center justify-center p-4'
      style={{ backgroundColor: "#1F3A5A" }}
    >
      <div className='w-full max-w-md mx-auto'>
        <div className='text-center mb-6'>
          <Link to='/'>
            <img
              src={ablefieldLogoDark}
              alt='Ablefield'
              className='mx-auto w-auto cursor-pointer hover:opacity-80 transition-opacity'
              style={{ height: "56px" }}
              aria-label='Ablefield Logo'
            />
          </Link>
        </div>

        <div className='bg-white rounded-lg shadow-xl p-8'>
          {step === "email" && (
            <>
              <h2 className='text-center text-brand-blue mb-4'>
                Forgot password
              </h2>
              <p className='text-sm text-muted-foreground text-center mb-6'>
                Enter your email and we&apos;ll send you a verification code to
                reset your password.
              </p>
              <form onSubmit={handleRequestOtp}>
                <div className='space-y-4'>
                  <div>
                    <Label htmlFor='forgot-email' className='text-brand-blue'>
                      Email
                    </Label>
                    <div className='relative mt-2'>
                      <div className='absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none z-10'>
                        <Mail className='w-5 h-5 text-muted-foreground' />
                      </div>
                      <Input
                        id='forgot-email'
                        type='email'
                        placeholder='Enter your email'
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        disabled={isLoading}
                        className='pl-10'
                        autoComplete='email'
                        aria-label='Enter your email'
                      />
                    </div>
                  </div>
                  <Button
                    type='submit'
                    disabled={isLoading}
                    className='w-full bg-brand-teal hover:bg-brand-teal/90 text-white'
                    size='lg'
                    aria-label='Send verification code'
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
                          />
                          <path
                            className='opacity-75'
                            fill='currentColor'
                            d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z'
                          />
                        </svg>
                        Sending...
                      </span>
                    ) : (
                      "Send verification code"
                    )}
                  </Button>
                </div>
              </form>
            </>
          )}

          {step === "reset" && (
            <>
              <h2 className='text-center text-brand-blue mb-4'>
                Reset your password
              </h2>
              <p className='text-sm text-muted-foreground text-center mb-6'>
                Enter the code from your email and your new password.
              </p>
              <form onSubmit={handleConfirmReset}>
                <div className='space-y-4'>
                  <div>
                    <Label className='text-brand-blue'>Email</Label>
                    <div className='relative mt-2'>
                      <div className='absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none z-10'>
                        <Mail className='w-5 h-5 text-muted-foreground' />
                      </div>
                      <Input
                        type='email'
                        value={email}
                        readOnly
                        className='pl-10 bg-muted/50 cursor-not-allowed'
                        aria-readonly
                        aria-label='Email'
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor='reset-code' className='text-brand-blue'>
                      Verification code
                    </Label>
                    <Input
                      id='reset-code'
                      type='text'
                      placeholder='Enter code from email'
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      disabled={isLoading}
                      className='mt-2'
                      autoComplete='one-time-code'
                      inputMode='numeric'
                    />
                  </div>
                  <div className='space-y-2'>
                    <Label htmlFor='new-password' className='text-brand-blue'>
                      New password
                    </Label>
                    <div className='relative mt-2'>
                      <div className='absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none z-10'>
                        <Lock className='w-5 h-5 text-muted-foreground' />
                      </div>
                      <Input
                        id='new-password'
                        type={showNewPassword ? "text" : "password"}
                        placeholder='At least 8 characters'
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        disabled={isLoading}
                        className={`pl-10 pr-10 ${
                          newPasswordError
                            ? "border-red-500 focus-visible:ring-red-500"
                            : ""
                        }`}
                        autoComplete='new-password'
                      />
                      <button
                        type='button'
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className='absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground hover:text-brand-blue transition-colors z-10'
                        disabled={isLoading}
                        aria-label={
                          showNewPassword ? "Hide password" : "Show password"
                        }
                      >
                        {showNewPassword ? (
                          <EyeOff className='w-5 h-5' />
                        ) : (
                          <Eye className='w-5 h-5' />
                        )}
                      </button>
                    </div>
                    {newPasswordError ? (
                      <p className='text-xs text-red-600 flex items-center gap-1'>
                        <AlertCircle className='h-3 w-3' />
                        {newPasswordError}
                      </p>
                    ) : (
                      <p className='text-xs text-muted-foreground'>
                        Must contain: 8+ characters, uppercase, lowercase,
                        number, and one special character (!@#$%^&* etc.)
                      </p>
                    )}
                  </div>
                  <div className='space-y-2'>
                    <Label
                      htmlFor='confirm-password'
                      className='text-brand-blue'
                    >
                      Confirm password
                    </Label>
                    <div className='relative mt-2'>
                      <div className='absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none z-10'>
                        <Lock className='w-5 h-5 text-muted-foreground' />
                      </div>
                      <Input
                        id='confirm-password'
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder='Re-enter your password'
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        disabled={isLoading}
                        className={`pl-10 pr-10 ${
                          confirmPassword && !passwordsMatch
                            ? "border-red-500 focus-visible:ring-red-500"
                            : ""
                        }`}
                        autoComplete='new-password'
                      />
                      <button
                        type='button'
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        className='absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground hover:text-brand-blue transition-colors z-10'
                        disabled={isLoading}
                        aria-label={
                          showConfirmPassword
                            ? "Hide password"
                            : "Show password"
                        }
                      >
                        {showConfirmPassword ? (
                          <EyeOff className='w-5 h-5' />
                        ) : (
                          <Eye className='w-5 h-5' />
                        )}
                      </button>
                    </div>
                    {confirmPassword && !passwordsMatch && (
                      <p className='text-xs text-red-600 flex items-center gap-1'>
                        <AlertCircle className='h-3 w-3' />
                        Passwords do not match
                      </p>
                    )}
                    {confirmPassword && passwordsMatch && (
                      <p className='text-xs text-green-600 flex items-center gap-1'>
                        <CheckCircle2 className='h-3 w-3' />
                        Passwords match
                      </p>
                    )}
                  </div>
                  <Button
                    type='submit'
                    disabled={isLoading}
                    className='w-full bg-brand-teal hover:bg-brand-teal/90 text-white'
                    size='lg'
                    aria-label='Reset password'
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
                          />
                          <path
                            className='opacity-75'
                            fill='currentColor'
                            d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z'
                          />
                        </svg>
                        Resetting...
                      </span>
                    ) : (
                      "Reset password"
                    )}
                  </Button>
                </div>
              </form>
              <button
                type='button'
                onClick={() => setStep("email")}
                className='mt-4 w-full text-sm text-brand-blue hover:text-brand-teal'
                aria-label='Use a different email'
              >
                ← Use a different email
              </button>
            </>
          )}

          {step === "success" && (
            <>
              <h2 className='text-center text-brand-blue mb-4'>
                Password reset
              </h2>
              <p className='text-sm text-muted-foreground text-center mb-6'>
                Your password has been reset. You can now sign in with your new
                password.
              </p>
              <Link to='/login'>
                <Button
                  type='button'
                  className='w-full bg-brand-teal hover:bg-brand-teal/90 text-white'
                  size='lg'
                  aria-label='Back to login'
                >
                  Back to login
                </Button>
              </Link>
            </>
          )}

          {step !== "success" && (
            <div className='mt-6 pt-4 border-t border-gray-200'>
              <Link to='/login'>
                <Button
                  type='button'
                  variant='outline'
                  className='w-full gap-2 text-muted-foreground hover:text-brand-blue hover:border-brand-blue'
                  aria-label='Back to login'
                >
                  <ArrowLeft className='w-4 h-4' />
                  Back to login
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
