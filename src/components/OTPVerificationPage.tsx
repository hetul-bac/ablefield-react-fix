import { useState, useRef, useEffect } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import ablefieldLogo from "../assets/ablefieldLogo.png";
import ablefieldLogoDark from "../assets/ablefieldLogoDark.png";
import { ArrowLeft, Mail } from "lucide-react";
import {
  showErrorToast,
  showSuccessToast,
  showInfoToast,
} from "../lib/toast-notifications";
import { readFromClipboard } from "./utils/clipboard";

interface OTPVerificationPageProps {
  username: string;
  onVerifySuccess: (code: string) => void;
  onBack: () => void;
  onResendCode?: () => void;
}

export function OTPVerificationPage({
  username,
  onVerifySuccess,
  onBack,
  onResendCode,
}: OTPVerificationPageProps) {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isLoading, setIsLoading] = useState(false);
  const [canResend, setCanResend] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(60);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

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

  // Countdown timer for resend
  useEffect(() => {
    if (resendCountdown > 0) {
      const timer = setTimeout(() => {
        setResendCountdown(resendCountdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [resendCountdown]);

  const handleOtpChange = (index: number, value: string) => {
    // Only allow numbers
    if (value && !/^\d$/.test(value)) {
      return;
    }

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input when a digit is entered
    if (value && index < 5) {
      // Small timeout to ensure state is updated before focusing
      setTimeout(() => {
        inputRefs.current[index + 1]?.focus();
      }, 0);
    }

    // Auto-verify when last digit is entered
    if (value && index === 5) {
      // Check if all digits are filled
      const isComplete = newOtp.every((digit) => digit !== "");
      if (isComplete) {
        // Small delay to let user see the complete OTP before verifying
        // Pass the OTP directly to avoid stale closure issue
        const completedOtp = newOtp.join("");
        setTimeout(() => {
          handleVerify(completedOtp);
        }, 100);
      }
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    // Handle backspace
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    // Handle paste
    if (e.key === "v" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      readFromClipboard().then((text) => {
        if (!text) return;
        const digits = text.replace(/\D/g, "").slice(0, 6).split("");
        const newOtp = [...otp];
        digits.forEach((digit, i) => {
          if (i < 6) newOtp[i] = digit;
        });
        setOtp(newOtp);

        // Focus last filled input or next empty
        const lastIndex = Math.min(digits.length, 5);
        inputRefs.current[lastIndex]?.focus();
      });
    }
  };

  const handleVerify = async (otpOverride?: string) => {
    const otpValue = otpOverride || otp.join("");

    if (otpValue.length !== 6) {
      showErrorToast("Please enter the complete 6-digit OTP");
      return;
    }

    setIsLoading(true);

    try {
      // Call the actual verification function
      await onVerifySuccess(otpValue);
      // Success toast will be shown by the parent component
    } catch (error: any) {
      showErrorToast(error.message || "Invalid OTP. Please try again.");
      setOtp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (!canResend) return;

    setCanResend(false);
    setResendCountdown(60);
    setOtp(["", "", "", "", "", ""]);
    inputRefs.current[0]?.focus();

    if (onResendCode) {
      try {
        await onResendCode();
        // Success toast will be shown by the parent component
      } catch (error: any) {
        showErrorToast(error.message || "Failed to resend code");
        setCanResend(true);
      }
    } else {
      showInfoToast("New OTP has been sent to your email");
    }
  };

  const maskEmail = (email: string) => {
    if (!email.includes("@")) {
      // If it's a username, mask middle characters
      if (email.length <= 4) return email;
      const visibleChars = 2;
      return (
        email.slice(0, visibleChars) +
        "*".repeat(email.length - visibleChars * 2) +
        email.slice(-visibleChars)
      );
    }

    // If it's an email, mask the username part
    const [localPart, domain] = email.split("@");
    if (localPart.length <= 2) return email;
    return (
      localPart[0] +
      "*".repeat(localPart.length - 2) +
      localPart[localPart.length - 1] +
      "@" +
      domain
    );
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ backgroundColor: "#1F3A5A" }}
    >
      <div className="w-full max-w-md">
        {/* Logo - Outside Card */}
        <div className="text-center mb-8">
          <img
            src={currentLogo}
            alt="Ablefield"
            className="mx-auto w-auto"
            style={{ height: "56px" }}
          />
        </div>

        {/* OTP Card */}
        <div className="bg-white rounded-lg shadow-xl p-8">
          {/* Back Button */}
          <Button
            variant="ghost"
            onClick={onBack}
            className="mb-4 -ml-2 text-muted-foreground hover:text-brand-blue"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to login
          </Button>

          {/* Header */}
          <div className="text-center mb-6">
            <div className="mx-auto w-16 h-16 bg-brand-blue/10 rounded-full flex items-center justify-center mb-4">
              <Mail className="w-8 h-8 text-brand-blue" />
            </div>
            <h2 className="text-brand-blue mb-2">Verify your email</h2>
            <p className="text-sm text-muted-foreground">
              We've sent a 6-digit code to
            </p>
            <p className="text-brand-blue">{maskEmail(username)}</p>
          </div>

          {/* OTP Input */}
          <div className="mb-6">
            <div className="flex gap-2 justify-center mb-6">
              {otp.map((digit, index) => (
                <Input
                  key={index}
                  ref={(el) => (inputRefs.current[index] = el)}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  disabled={isLoading}
                  className="w-12 h-12 text-center text-xl font-semibold"
                  autoFocus={index === 0}
                />
              ))}
            </div>

            <Button
              onClick={() => handleVerify()}
              disabled={isLoading || otp.join("").length !== 6}
              className="w-full bg-action hover:bg-action/90 text-white"
              size="lg"
            >
              {isLoading ? (
                <span className="flex items-center justify-center">
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Verifying...
                </span>
              ) : (
                "Verify OTP"
              )}
            </Button>
          </div>

          {/* Resend OTP */}
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-2">
              Didn't receive the code?
            </p>
            {canResend ? (
              <Button
                variant="link"
                onClick={handleResend}
                className="text-brand-teal hover:text-brand-blue p-0"
              >
                Resend OTP
              </Button>
            ) : (
              <p className="text-sm text-muted-foreground">
                Resend available in {resendCountdown}s
              </p>
            )}
          </div>

          {/* Demo Hint */}
          <div className="mt-6 p-3 bg-blue-50 rounded border border-brand-teal/20">
            <p className="text-xs text-brand-blue text-center">
              💡 Demo: Use <strong>123456</strong> as OTP
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
