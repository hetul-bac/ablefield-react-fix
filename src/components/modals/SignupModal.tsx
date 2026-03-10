import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { CheckCircle2, AlertCircle, Loader2, Eye, EyeOff } from "lucide-react";
import { registerUser } from "../../lib/api/auth";
import {
  showErrorToast,
  showSuccessToast,
  getUserFriendlyErrorMessage,
} from "../../lib/toast-notifications";
import {
  signupFormSchema,
  signupPasswordSchema,
  usernameSchema,
} from "../../lib/validation";

interface SignupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SignupModal({ isOpen, onClose }: SignupModalProps) {
  const navigate = useNavigate();
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [apiErrors, setApiErrors] = useState<{
    username?: string;
    fullName?: string;
    email?: string;
    password?: string;
  }>({});
  const [formData, setFormData] = useState({
    username: "",
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  // Debug: Log when apiErrors changes
  useEffect(() => {
    console.log("apiErrors state updated:", apiErrors);
  }, [apiErrors]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setApiErrors({});

    const parsed = signupFormSchema.safeParse({
      username: formData.username,
      fullName: formData.fullName,
      email: formData.email,
      password: formData.password,
      confirmPassword: formData.confirmPassword,
    });
    if (!parsed.success) {
      const err = parsed.error.flatten();
      const msg =
        err.fieldErrors.username?.[0] ??
        err.fieldErrors.fullName?.[0] ??
        err.fieldErrors.email?.[0] ??
        err.fieldErrors.password?.[0] ??
        err.fieldErrors.confirmPassword?.[0] ??
        err.formErrors[0] ??
        "Please fix the form errors.";
      setError(msg);
      return;
    }

    setIsSubmitting(true);
    try {
      // Register user via backend API (creates user in Cognito + Django with no company)
      await registerUser({
        username: parsed.data.username,
        email: parsed.data.email,
        password: parsed.data.password,
        full_name: parsed.data.fullName,
      });

      setSubmitted(true);
      showSuccessToast(
        "Account created successfully! Please sign in to continue."
      );

      // Redirect to login after 3 seconds
      setTimeout(() => {
        setSubmitted(false);
        onClose();
        setFormData({
          username: "",
          fullName: "",
          email: "",
          password: "",
          confirmPassword: "",
        });
        setError("");
        setApiErrors({});
        navigate("/login");
      }, 3000);
    } catch (err: any) {
      console.error("Signup error:", err);
      console.log("Full error object:", err);
      console.log("Error response:", err.response);
      console.log("Error response data:", err.response?.data);
      console.log("Error message:", err.message);

      const data = err.response?.data;
      const newApiErrors: typeof apiErrors = {};
      let hasFieldErrors = false;

      // API validation errors: { email: ["msg"], password: ["msg"], username: ["msg"], full_name: ["msg"] }
      if (data && typeof data === "object" && !Array.isArray(data)) {
        // Map API field names to form field names
        if (data.email && Array.isArray(data.email) && data.email.length > 0) {
          newApiErrors.email = data.email[0];
          hasFieldErrors = true;
          console.log("Email error:", data.email[0]);
        }
        if (
          data.username &&
          Array.isArray(data.username) &&
          data.username.length > 0
        ) {
          newApiErrors.username = data.username[0];
          hasFieldErrors = true;
          console.log("Username error:", data.username[0]);
        }
        if (
          data.password &&
          Array.isArray(data.password) &&
          data.password.length > 0
        ) {
          newApiErrors.password = data.password[0];
          hasFieldErrors = true;
          console.log("Password error:", data.password[0]);
        }
        if (
          data.full_name &&
          Array.isArray(data.full_name) &&
          data.full_name.length > 0
        ) {
          newApiErrors.fullName = data.full_name[0];
          hasFieldErrors = true;
          console.log("Full name error:", data.full_name[0]);
        }
        if (
          data.fullName &&
          Array.isArray(data.fullName) &&
          data.fullName.length > 0
        ) {
          newApiErrors.fullName = data.fullName[0];
          hasFieldErrors = true;
          console.log("FullName error:", data.fullName[0]);
        }
      }

      console.log("Has field errors:", hasFieldErrors);
      console.log("New API errors:", newApiErrors);

      if (hasFieldErrors) {
        setApiErrors(newApiErrors);
        // Don't set general error - errors will show under specific fields
        setError("");
      } else {
        // Use getUserFriendlyErrorMessage to convert technical errors to user-friendly ones
        const friendlyMessage = getUserFriendlyErrorMessage(err);
        showErrorToast(friendlyMessage);
        setError(friendlyMessage);
      }
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fieldName = e.target.name;
    setFormData({
      ...formData,
      [fieldName]: e.target.value,
    });
    setError(""); // Clear general error on input change
    // Clear API error for this specific field when user starts typing
    if (apiErrors[fieldName as keyof typeof apiErrors]) {
      setApiErrors({
        ...apiErrors,
        [fieldName]: undefined,
      });
    }
  };

  // Check if passwords match and form is valid (username, password rules)
  const usernameValidation = usernameSchema.safeParse(formData.username);
  const usernameValid = usernameValidation.success;
  const usernameClientError =
    !usernameValidation.success && formData.username
      ? usernameValidation.error.errors[0]?.message
      : "";
  const usernameError = apiErrors.username || usernameClientError;

  const passwordValidation = signupPasswordSchema.safeParse(formData.password);
  const passwordValid = passwordValidation.success;
  const passwordClientError =
    !passwordValidation.success && formData.password
      ? passwordValidation.error.errors[0]?.message
      : "";
  const passwordError = apiErrors.password || passwordClientError;

  const emailError = apiErrors.email;
  const fullNameError = apiErrors.fullName;

  // Debug logging - log every render
  console.log("Current apiErrors:", apiErrors);
  console.log("emailError value:", emailError);
  console.log("fullNameError value:", fullNameError);

  const passwordsMatch =
    formData.password === formData.confirmPassword &&
    formData.confirmPassword !== "";
  const isFormValid =
    usernameValid &&
    formData.fullName.trim() !== "" &&
    formData.email.trim() !== "" &&
    passwordValid &&
    passwordsMatch;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='sm:max-w-[450px] bg-white'>
        {!submitted ? (
          <>
            <DialogHeader>
              <DialogTitle className='text-brand-blue'>
                Create your account
              </DialogTitle>
            </DialogHeader>

            <form onSubmit={handleSubmit} className='space-y-4 mt-4'>
              <div className='space-y-2'>
                <Label htmlFor='username'>Username *</Label>
                <Input
                  id='username'
                  name='username'
                  value={formData.username}
                  onChange={handleChange}
                  required
                  placeholder='johnsmith'
                  disabled={isSubmitting}
                  className={
                    usernameError
                      ? "border-red-500 focus-visible:ring-red-500"
                      : ""
                  }
                />
                {usernameError ? (
                  <p className='text-xs text-red-600 flex items-center gap-1'>
                    <AlertCircle className='h-3 w-3' />
                    {usernameError}
                  </p>
                ) : (
                  <p className='text-xs text-muted-foreground'>
                    3–150 characters; letters, numbers, underscore (_), and
                    hyphen (-) only
                  </p>
                )}
              </div>

              <div className='space-y-2'>
                <Label htmlFor='fullName'>Full Name *</Label>
                <Input
                  id='fullName'
                  name='fullName'
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  placeholder='John Smith'
                  disabled={isSubmitting}
                  className={
                    fullNameError
                      ? "border-red-500 focus-visible:ring-red-500"
                      : ""
                  }
                />
                {fullNameError && (
                  <p className='text-xs text-red-600 flex items-center gap-1'>
                    <AlertCircle className='h-3 w-3' />
                    {fullNameError}
                  </p>
                )}
              </div>

              <div className='space-y-2'>
                <Label htmlFor='email'>Email *</Label>
                <Input
                  id='email'
                  name='email'
                  type='email'
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder='john@company.com'
                  disabled={isSubmitting}
                  className={
                    emailError
                      ? "border-red-500 focus-visible:ring-red-500"
                      : ""
                  }
                />
                {emailError ? (
                  <p className='text-xs text-red-600 flex items-center gap-1'>
                    <AlertCircle className='h-3 w-3' />
                    {emailError}
                  </p>
                ) : (
                  <p className='text-xs text-muted-foreground'>
                    You'll use this email to sign in
                  </p>
                )}
              </div>

              <div className='space-y-2'>
                <Label htmlFor='password'>Password *</Label>
                <div className='relative flex items-center'>
                  <Input
                    id='password'
                    name='password'
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={handleChange}
                    required
                    placeholder='At least 8 characters'
                    disabled={isSubmitting}
                    className={`pr-10 ${
                      passwordError
                        ? "border-red-500 focus-visible:ring-red-500"
                        : ""
                    }`}
                    aria-label='Password'
                  />
                  <button
                    type='button'
                    onClick={() => setShowPassword(!showPassword)}
                    className='absolute right-3 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 focus:outline-none'
                    tabIndex={-1}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff className='h-4 w-4' />
                    ) : (
                      <Eye className='h-4 w-4' />
                    )}
                  </button>
                </div>
                {passwordError ? (
                  <p className='text-xs text-red-600 flex items-center gap-1'>
                    <AlertCircle className='h-3 w-3' />
                    {passwordError}
                  </p>
                ) : (
                  <p className='text-xs text-muted-foreground'>
                    Must contain: 8+ characters, uppercase, lowercase, number,
                    and one special character (!@#$%^&* etc.)
                  </p>
                )}
              </div>

              <div className='space-y-2'>
                <Label htmlFor='confirmPassword'>Confirm Password *</Label>
                <div className='relative flex items-center'>
                  <Input
                    id='confirmPassword'
                    name='confirmPassword'
                    type={showConfirmPassword ? "text" : "password"}
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                    placeholder='Re-enter your password'
                    disabled={isSubmitting}
                    className={`pr-10 ${
                      formData.confirmPassword && !passwordsMatch
                        ? "border-red-500 focus-visible:ring-red-500"
                        : ""
                    }`}
                  />
                  <button
                    type='button'
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className='absolute right-3 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 focus:outline-none'
                    tabIndex={-1}
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff className='h-4 w-4' />
                    ) : (
                      <Eye className='h-4 w-4' />
                    )}
                  </button>
                </div>
                {formData.confirmPassword && !passwordsMatch && (
                  <p className='text-xs text-red-600 flex items-center gap-1'>
                    <AlertCircle className='h-3 w-3' />
                    Passwords do not match
                  </p>
                )}
                {formData.confirmPassword && passwordsMatch && (
                  <p className='text-xs text-green-600 flex items-center gap-1'>
                    <CheckCircle2 className='h-3 w-3' />
                    Passwords match
                  </p>
                )}
              </div>

              {error && (
                <div className='flex items-center gap-2 text-sm text-red-600 p-3 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-800'>
                  <AlertCircle className='h-4 w-4 flex-shrink-0' />
                  <span>{error}</span>
                </div>
              )}

              <div className='bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4'>
                <p className='text-sm text-blue-900 dark:text-blue-100'>
                  <strong>Self-Serve Sign Up:</strong> After creating your
                  account, you'll choose a plan and set up your company. No
                  credit card required to start.
                </p>
              </div>

              <div className='flex gap-3 pt-2'>
                <Button
                  type='button'
                  variant='outline'
                  onClick={onClose}
                  className='flex-1'
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button
                  type='submit'
                  className='flex-1 bg-[#FF6B35] hover:bg-[#FF6B35]/90 text-white disabled:opacity-50 disabled:cursor-not-allowed'
                  disabled={isSubmitting || !isFormValid}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                      Creating account...
                    </>
                  ) : (
                    "Create Account"
                  )}
                </Button>
              </div>
            </form>
          </>
        ) : (
          <div className='py-8 text-center'>
            <CheckCircle2 className='h-16 w-16 text-green-500 mx-auto mb-4' />
            <h3 className='text-2xl text-brand-blue mb-2'>Account Created!</h3>
            <p className='text-muted-foreground mb-4'>
              Your account has been created successfully. Redirecting to
              login...
            </p>
            <p className='text-sm text-muted-foreground'>
              You'll be able to choose your plan and set up your company after
              signing in.
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
