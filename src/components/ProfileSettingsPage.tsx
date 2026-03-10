import { useState, useEffect } from "react";
import { PageHeader } from "./PageHeader";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Separator } from "./ui/separator";
import {
  User,
  Mail,
  Lock,
  LogOut,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Users,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./ui/alert-dialog";
import { showSuccessToast, showErrorToast } from "../lib/toast-notifications";
import { emailOnlySchema } from "../lib/validation";
import { changePassword, getChangePasswordErrorMessage } from "../lib/api/auth";
import {
  changePasswordFormSchema,
  type ChangePasswordFormValues,
} from "../lib/validation";
import { useAppSelector, useAppDispatch } from "../store/hooks";
import { fetchUserInfo } from "../store/slices/userSlice";
import { updateUserMicrosoftEmail } from "../lib/api/users";
import {
  useConnectorData,
  extractConnectionIds,
} from "../hooks/useConnectorData";

interface ProfileSettingsPageProps {
  userData: {
    name: string;
    email: string;
  };
  onUpdateProfile: (data: { name: string; email: string }) => void;
}

export function ProfileSettingsPage({
  userData,
  onUpdateProfile,
}: ProfileSettingsPageProps) {
  const [name, setName] = useState(userData.name);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");

  // Get user info from Redux
  const { userInfo } = useAppSelector((state) => state.user);
  const dispatch = useAppDispatch();

  // Check if Microsoft Outlook connector is connected
  const { data: connectorData } = useConnectorData();
  const connectionIds = connectorData
    ? extractConnectionIds(connectorData)
    : {};
  const isTeamsConnected = !!connectionIds["teams"];

  // Microsoft email state
  const [microsoftEmail, setMicrosoftEmail] = useState(
    userInfo?.microsoft_email || ""
  );
  const [isUpdatingMicrosoftEmail, setIsUpdatingMicrosoftEmail] =
    useState(false);

  // Update microsoftEmail when userInfo changes
  useEffect(() => {
    if (userInfo?.microsoft_email !== undefined) {
      setMicrosoftEmail(userInfo.microsoft_email || "");
    }
  }, [userInfo?.microsoft_email]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      showErrorToast("Name cannot be empty");
      return;
    }

    setIsUpdatingProfile(true);

    // Simulate API call
    setTimeout(() => {
      setIsUpdatingProfile(false);
      onUpdateProfile({ name, email: userData.email });
      showSuccessToast("Profile updated successfully");
    }, 800);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    const parsed = changePasswordFormSchema.safeParse({
      current_password: currentPassword,
      new_password: newPassword,
      confirm_password: confirmPassword,
    });

    if (!parsed.success) {
      const first = parsed.error.flatten().fieldErrors;
      const msg =
        (first.new_password?.[0] as string) ||
        (first.confirm_password?.[0] as string) ||
        (first.current_password?.[0] as string) ||
        "Please fix the errors and try again.";
      showErrorToast(msg);
      return;
    }

    const payload = parsed.data as ChangePasswordFormValues;
    setIsChangingPassword(true);

    try {
      const response = await changePassword({
        current_password: payload.current_password,
        new_password: payload.new_password,
        confirm_password: payload.confirm_password,
      });

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      showSuccessToast(response.message, {
        description: response.details,
      });
    } catch (error) {
      showErrorToast(getChangePasswordErrorMessage(error));
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleDeleteAccount = () => {
    if (deleteConfirmText !== "DELETE") {
      showErrorToast("Please type DELETE to confirm");
      return;
    }

    // Simulate API call
    setTimeout(() => {
      showSuccessToast("Account deletion initiated");
      // In a real app, this would delete the account and logout
      // onLogout();
    }, 1000);
  };

  const handleUpdateMicrosoftEmail = async (e: React.FormEvent) => {
    e.preventDefault();

    const parsed = emailOnlySchema.safeParse({ email: microsoftEmail });
    if (!parsed.success) {
      const msg =
        parsed.error.flatten().fieldErrors.email?.[0] ??
        "Please enter a valid email address";
      showErrorToast(msg);
      return;
    }

    if (parsed.data.email === (userInfo?.microsoft_email || "")) {
      showErrorToast("Email address has not changed");
      return;
    }

    setIsUpdatingMicrosoftEmail(true);

    try {
      const userId = userInfo?.id;
      if (!userId) {
        showErrorToast("User ID not found");
        return;
      }

      await updateUserMicrosoftEmail(userId, parsed.data.email);

      // Call /me API to refresh user info
      await dispatch(fetchUserInfo()).unwrap();

      showSuccessToast("Notify user email updated successfully!");
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to update notify user email";
      showErrorToast(errorMessage);
    } finally {
      setIsUpdatingMicrosoftEmail(false);
    }
  };

  return (
    <>
      {/* Page Header */}
      <PageHeader
        title='Profile Settings'
        description='Manage your personal account information and security'
      />

      {/* Main Content */}
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8'>
        <div className='space-y-6'>
          {/* Profile Information Card */}
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2 text-brand-blue dark:text-white'>
                <User className='w-5 h-5' />
                Profile Information
              </CardTitle>
              <CardDescription>
                Update your personal information
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUpdateProfile} className='space-y-6'>
                {/* Name Field */}
                <div className='space-y-2'>
                  <Label
                    htmlFor='name'
                    className='text-brand-blue dark:text-white'
                  >
                    Full Name
                  </Label>
                  <Input
                    id='name'
                    type='text'
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder='Enter your full name'
                    disabled={isUpdatingProfile}
                  />
                </div>

                {/* Email Field - Read Only */}
                <div className='space-y-2'>
                  <Label
                    htmlFor='email'
                    className='text-brand-blue dark:text-white'
                  >
                    Email Address
                  </Label>
                  <div className='relative'>
                    <Input
                      id='email'
                      type='email'
                      value={userData.email}
                      disabled
                      className='bg-muted cursor-not-allowed'
                    />
                    <div className='absolute right-3 top-1/2 -translate-y-1/2'>
                      <Mail className='w-4 h-4 text-muted-foreground' />
                    </div>
                  </div>
                  <p className='text-xs text-muted-foreground'>
                    Email address cannot be changed
                  </p>
                </div>

                {/* Save Button */}
                <div className='flex justify-end'>
                  <Button
                    type='submit'
                    disabled={isUpdatingProfile || name === userData.name}
                    className='bg-brand-teal hover:bg-brand-teal/90 text-white'
                    aria-label='Save Profile Changes'
                  >
                    {isUpdatingProfile ? (
                      <span className='flex items-center'>
                        <svg
                          className='animate-spin -ml-1 mr-2 h-4 w-4'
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
                        Updating...
                      </span>
                    ) : (
                      "Save Changes"
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Microsoft Outlook Notify Email Card - Only show if Outlook is connected */}
          {isTeamsConnected && (
            <Card>
              <CardHeader>
                <CardTitle className='flex items-center gap-2 text-brand-blue dark:text-white'>
                  <Users className='w-5 h-5' />
                  Microsoft Outlook Notification
                </CardTitle>
                <CardDescription>
                  Manage your email address for Microsoft Outlook notifications
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={handleUpdateMicrosoftEmail}
                  className='space-y-6'
                >
                  {/* Notify User Email Field */}
                  <div className='space-y-2'>
                    <Label
                      htmlFor='microsoft-email'
                      className='text-brand-blue dark:text-white'
                    >
                      Notify User Email
                    </Label>
                    <Input
                      id='microsoft-email'
                      type='email'
                      value={microsoftEmail}
                      onChange={(e) => setMicrosoftEmail(e.target.value)}
                      placeholder='user@microsoft.com'
                      disabled={isUpdatingMicrosoftEmail}
                    />
                    <p className='text-xs text-muted-foreground'>
                      Email address to receive notifications when connector is
                      connected
                    </p>
                  </div>

                  {/* Save Button */}
                  <div className='flex justify-end'>
                    <Button
                      type='submit'
                      disabled={
                        isUpdatingMicrosoftEmail ||
                        microsoftEmail === (userInfo?.microsoft_email || "")
                      }
                      className='bg-brand-teal hover:bg-brand-teal/90 text-white'
                      aria-label='Save Microsoft Outlook Notification'
                    >
                      {isUpdatingMicrosoftEmail ? (
                        <span className='flex items-center'>
                          <svg
                            className='animate-spin -ml-1 mr-2 h-4 w-4'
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
                          Updating...
                        </span>
                      ) : (
                        "Save Changes"
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Change Password Card */}
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2 text-brand-blue dark:text-white'>
                <Lock className='w-5 h-5' />
                Change Password
              </CardTitle>
              <CardDescription>
                Update your password to keep your account secure
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleChangePassword} className='space-y-6'>
                {/* Current Password */}
                <div className='space-y-2'>
                  <Label
                    htmlFor='current-password'
                    className='text-brand-blue dark:text-white'
                  >
                    Current Password
                  </Label>
                  <Input
                    id='current-password'
                    type='password'
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder='Enter your current password'
                    disabled={isChangingPassword}
                    autoComplete='current-password'
                  />
                </div>

                <Separator />

                {/* New Password */}
                <div className='space-y-2'>
                  <Label
                    htmlFor='new-password'
                    className='text-brand-blue dark:text-white'
                  >
                    New Password
                  </Label>
                  <Input
                    id='new-password'
                    type='password'
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder='Enter your new password'
                    disabled={isChangingPassword}
                    autoComplete='new-password'
                  />
                  <p className='text-xs text-muted-foreground'>
                    Must be at least 8 characters with uppercase, lowercase,
                    number, and special character
                  </p>
                </div>

                {/* Confirm New Password */}
                <div className='space-y-2'>
                  <Label
                    htmlFor='confirm-password'
                    className='text-brand-blue dark:text-white'
                  >
                    Confirm New Password
                  </Label>
                  <Input
                    id='confirm-password'
                    type='password'
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder='Confirm your new password'
                    disabled={isChangingPassword}
                    autoComplete='new-password'
                    className={
                      confirmPassword &&
                      newPassword &&
                      newPassword !== confirmPassword
                        ? "border-red-500 focus-visible:ring-red-500"
                        : confirmPassword &&
                          newPassword &&
                          newPassword === confirmPassword
                        ? "border-green-500 focus-visible:ring-green-500"
                        : ""
                    }
                  />
                  {/* Password Match Indicator */}
                  {confirmPassword && newPassword && (
                    <div
                      className={`flex items-center gap-2 text-xs ${
                        newPassword === confirmPassword
                          ? "text-green-600 dark:text-green-400"
                          : "text-red-600 dark:text-red-400"
                      }`}
                    >
                      {newPassword === confirmPassword ? (
                        <>
                          <CheckCircle2 className='w-4 h-4' />
                          <span>Passwords match</span>
                        </>
                      ) : (
                        <>
                          <XCircle className='w-4 h-4' />
                          <span>Passwords do not match</span>
                        </>
                      )}
                    </div>
                  )}
                </div>

                {/* Change Password Button */}
                <div className='flex justify-end'>
                  <Button
                    type='submit'
                    disabled={
                      isChangingPassword ||
                      !currentPassword ||
                      !newPassword ||
                      !confirmPassword ||
                      newPassword !== confirmPassword ||
                      newPassword.length < 8
                    }
                    className='bg-brand-teal hover:bg-brand-teal/90 text-white disabled:opacity-50 disabled:cursor-not-allowed'
                    aria-label='Change Password'
                  >
                    {isChangingPassword ? (
                      <span className='flex items-center'>
                        <svg
                          className='animate-spin -ml-1 mr-2 h-4 w-4'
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
                        Changing...
                      </span>
                    ) : (
                      "Change Password"
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Account Settings Card */}
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2 text-brand-blue dark:text-white'>
                <User className='w-5 h-5' />
                Account Settings
              </CardTitle>
              <CardDescription>Manage your account preferences</CardDescription>
            </CardHeader>
            <CardContent>
              <div className='grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6'>
                {/* Delete Account Section - hidden */}
                <div className='space-y-4 hidden'>
                  <div>
                    <h4 className='text-sm text-brand-blue dark:text-white mb-1'>
                      Delete Account
                    </h4>
                    <p className='text-xs text-muted-foreground'>
                      Permanently delete your account and all data
                    </p>
                  </div>
                  <div className='flex items-start gap-3 p-3 bg-destructive/5 rounded-lg border'>
                    <AlertTriangle className='w-5 h-5 text-destructive flex-shrink-0 mt-0.5' />
                    <div>
                      <p className='text-sm text-destructive mb-1'>
                        Warning: This action cannot be undone
                      </p>
                      <p className='text-xs text-muted-foreground'>
                        All your data will be permanently deleted
                      </p>
                    </div>
                  </div>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant='destructive'
                        className='w-full'
                        aria-label='Delete My Account'
                      >
                        <Trash2 className='w-4 h-4 mr-2' />
                        Delete My Account
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle className='flex items-center gap-2 text-destructive'>
                          <AlertTriangle className='w-5 h-5' />
                          Are you absolutely sure?
                        </AlertDialogTitle>
                        <AlertDialogDescription asChild>
                          <div className='space-y-4'>
                            <p className='text-sm text-muted-foreground'>
                              This action cannot be undone. This will
                              permanently delete your account and remove all
                              your data from our servers.
                            </p>
                            <div className='space-y-2'>
                              <Label
                                htmlFor='delete-confirm'
                                className='text-sm'
                              >
                                Type <strong>DELETE</strong> to confirm:
                              </Label>
                              <Input
                                id='delete-confirm'
                                type='text'
                                value={deleteConfirmText}
                                onChange={(e) =>
                                  setDeleteConfirmText(e.target.value)
                                }
                                placeholder='Type DELETE'
                                className='font-mono'
                              />
                            </div>
                          </div>
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel
                          onClick={() => setDeleteConfirmText("")}
                        >
                          Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                          onClick={handleDeleteAccount}
                          disabled={deleteConfirmText !== "DELETE"}
                          className='bg-destructive hover:bg-destructive/90'
                        >
                          Delete Account
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>

                {/* Logout Section */}
                <div className='space-y-4'>
                  <div>
                    <h4 className='text-sm text-brand-blue dark:text-white mb-1'>
                      Logout
                    </h4>
                    <p className='text-xs text-muted-foreground'>
                      Sign out of your Ablefield account
                    </p>
                  </div>
                  <p className='text-sm text-muted-foreground p-3 bg-muted/30 rounded-lg border'>
                    You will be redirected to the login page. Make sure you've
                    saved any unsaved work.
                  </p>
                  <Button
                    variant='outline'
                    // onClick={onLogout}
                    className='w-full border-brand-teal text-brand-teal hover:bg-brand-teal hover:text-white'
                    aria-label='Logout'
                  >
                    <LogOut className='w-4 h-4 mr-2' />
                    Logout
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
