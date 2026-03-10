import { useState, useRef } from "react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import {
  User,
  Mail,
  Lock,
  LogOut,
  Trash2,
  AlertTriangle,
  Upload as UploadIcon,
  Palette,
  X,
  Settings as SettingsIcon,
  ShieldCheck,
  Building2,
  Users,
  FolderKanban,
  ExternalLink,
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
import { useNavigate } from "react-router-dom";
import { changePassword, getChangePasswordErrorMessage } from "../lib/api/auth";
import {
  changePasswordFormSchema,
  type ChangePasswordFormValues,
} from "../lib/validation";

interface SettingsPageProps {
  userName: string;
  userEmail: string;
  onLogout: () => void;
  onUpdateProfile: (name: string) => void;
  userRole?: string;
}

export function SettingsPage({
  userName,
  userEmail,
  onLogout,
  onUpdateProfile,
  userRole = "orgAdmin",
}: SettingsPageProps) {
  const navigate = useNavigate();
  const [name, setName] = useState(userName);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");

  // Branding Settings State
  const [brandName, setBrandName] = useState(() => {
    return localStorage.getItem("brand_name") || "";
  });
  const [brandLogo, setBrandLogo] = useState<string | null>(() => {
    return localStorage.getItem("brand_logo") || null;
  });
  const [isUpdatingBranding, setIsUpdatingBranding] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const isAdmin = userRole === "orgAdmin";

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
      onUpdateProfile(name);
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
      onLogout();
    }, 1000);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      showErrorToast("Please upload an image file");
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      showErrorToast("Image size must be less than 2MB");
      return;
    }

    // Read file and convert to base64
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setBrandLogo(base64String);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    setBrandLogo(null);
    if (logoInputRef.current) {
      logoInputRef.current.value = "";
    }
  };

  const handleUpdateBranding = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdatingBranding(true);

    // Simulate API call
    setTimeout(() => {
      // Save to localStorage
      if (brandName) {
        localStorage.setItem("brand_name", brandName);
      } else {
        localStorage.removeItem("brand_name");
      }

      if (brandLogo) {
        localStorage.setItem("brand_logo", brandLogo);
      } else {
        localStorage.removeItem("brand_logo");
      }

      setIsUpdatingBranding(false);
      showSuccessToast("Branding settings saved successfully");
    }, 800);
  };

  return (
    <div className='space-y-8'>
      {/* Section 1: Profile Settings */}
      <div>
        <div className='mb-6'>
          <h2 className='text-2xl text-brand-blue dark:text-white flex items-center gap-2'>
            <User className='w-6 h-6' />
            Profile Settings
          </h2>
          <p className='text-muted-foreground mt-1'>
            Manage your personal account information and security
          </p>
        </div>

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
                      value={userEmail}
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
                    disabled={isUpdatingProfile || name === userName}
                    className='bg-brand-teal hover:bg-brand-teal/90 text-white'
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
                    Must be at least 8 characters with uppercase, lowercase, number, and special character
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
                  />
                </div>

                {/* Change Password Button */}
                <div className='flex justify-end'>
                  <Button
                    type='submit'
                    disabled={isChangingPassword}
                    className='bg-brand-teal hover:bg-brand-teal/90 text-white'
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
                <ShieldCheck className='w-5 h-5' />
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
                      <Button variant='destructive' className='w-full'>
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
                    onClick={onLogout}
                    className='w-full border-brand-teal text-brand-teal hover:bg-brand-teal hover:text-white'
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

      {/* Section 2: Workspace Settings (Only for Admins) */}
      {isAdmin && (
        <div>
          <div className='mb-6'>
            <h2 className='text-2xl text-brand-blue dark:text-white flex items-center gap-2'>
              <Building2 className='w-6 h-6' />
              Workspace Settings
            </h2>
            <p className='text-muted-foreground mt-1'>
              Manage workspace-wide settings, branding, and team configuration
            </p>
          </div>

          <Tabs defaultValue='branding' className='w-full'>
            <TabsList className='grid w-full grid-cols-4 lg:w-auto lg:inline-grid'>
              <TabsTrigger value='branding' className='gap-2'>
                <Palette className='w-4 h-4' />
                Report Customization
              </TabsTrigger>
              <TabsTrigger value='projects' className='gap-2'>
                <FolderKanban className='w-4 h-4' />
                Manage Projects
              </TabsTrigger>
              <TabsTrigger value='users' className='gap-2'>
                <Users className='w-4 h-4' />
                Manage Users
              </TabsTrigger>
              <TabsTrigger value='team' className='gap-2'>
                <Users className='w-4 h-4' />
                Manage Team
              </TabsTrigger>
            </TabsList>

            {/* Report Customization Tab */}
            <TabsContent value='branding' className='space-y-6 mt-6'>
              <Card>
                <CardHeader>
                  <CardTitle className='flex items-center gap-2 text-brand-blue dark:text-white'>
                    <Palette className='w-5 h-5' />
                    Report Customization
                  </CardTitle>
                  <CardDescription>
                    Customize downloaded reports with your brand logo and name
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleUpdateBranding} className='space-y-6'>
                    {/* Brand Name Field */}
                    <div className='space-y-2'>
                      <Label
                        htmlFor='brand-name'
                        className='text-brand-blue dark:text-white'
                      >
                        Brand Name
                      </Label>
                      <Input
                        id='brand-name'
                        type='text'
                        value={brandName}
                        onChange={(e) => setBrandName(e.target.value)}
                        placeholder='Enter your brand or company name'
                        disabled={isUpdatingBranding}
                      />
                      <p className='text-xs text-muted-foreground'>
                        This name will appear on all downloaded reports
                      </p>
                    </div>

                    {/* Logo Upload Field */}
                    <div className='space-y-2'>
                      <Label
                        htmlFor='brand-logo'
                        className='text-brand-blue dark:text-white'
                      >
                        Brand Logo
                      </Label>

                      {/* Logo Preview */}
                      {brandLogo ? (
                        <div className='relative inline-block'>
                          <div className='w-32 h-32 border-2 border-dashed border-border rounded-lg overflow-hidden bg-muted/20'>
                            <img
                              src={brandLogo}
                              alt='Brand logo preview'
                              className='w-full h-full object-contain p-2'
                            />
                          </div>
                          <Button
                            type='button'
                            variant='destructive'
                            size='sm'
                            onClick={handleRemoveLogo}
                            className='absolute -top-2 -right-2 h-6 w-6 rounded-full p-0'
                          >
                            <X className='w-4 h-4' />
                          </Button>
                        </div>
                      ) : (
                        <div
                          onClick={() => logoInputRef.current?.click()}
                          className='w-full border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:border-brand-teal/60 transition-all bg-muted/20'
                        >
                          <div className='mx-auto w-12 h-12 bg-brand-teal/10 rounded-full flex items-center justify-center mb-3'>
                            <UploadIcon className='w-6 h-6 text-brand-teal' />
                          </div>
                          <p className='text-sm text-brand-blue dark:text-white mb-1'>
                            Click to upload logo
                          </p>
                          <p className='text-xs text-muted-foreground'>
                            PNG, JPG, SVG (max 2MB)
                          </p>
                        </div>
                      )}

                      <input
                        ref={logoInputRef}
                        id='brand-logo'
                        type='file'
                        accept='image/*'
                        onChange={handleLogoUpload}
                        className='hidden'
                        disabled={isUpdatingBranding}
                      />

                      <p className='text-xs text-muted-foreground'>
                        Your logo will appear in the header of downloaded
                        reports
                      </p>
                    </div>

                    {/* Save Button */}
                    <div className='flex justify-end'>
                      <Button
                        type='submit'
                        disabled={isUpdatingBranding}
                        className='bg-brand-teal hover:bg-brand-teal/90 text-white'
                      >
                        {isUpdatingBranding ? (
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
                            Saving...
                          </span>
                        ) : (
                          "Save Branding"
                        )}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Manage Projects Tab */}
            <TabsContent value='projects' className='space-y-6 mt-6'>
              <Card>
                <CardHeader>
                  <CardTitle className='flex items-center gap-2 text-brand-blue dark:text-white'>
                    <FolderKanban className='w-5 h-5' />
                    Project Management
                  </CardTitle>
                  <CardDescription>
                    View and manage compliance projects across your organization
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className='space-y-4'>
                    <div className='p-6 bg-gradient-to-br from-brand-blue/5 to-brand-teal/5 dark:from-brand-blue/10 dark:to-brand-teal/10 rounded-lg border'>
                      <div className='flex items-start gap-4'>
                        <div className='p-3 rounded-lg bg-brand-blue/10 dark:bg-brand-teal/20'>
                          <FolderKanban className='w-6 h-6 text-brand-blue dark:text-brand-teal' />
                        </div>
                        <div className='flex-1'>
                          <h3 className='text-brand-blue dark:text-white mb-2'>
                            Project Overview
                          </h3>
                          <p className='text-sm text-muted-foreground mb-4'>
                            Create, assign, and monitor compliance projects.
                            Track progress, assign team members, and manage
                            project-specific settings.
                          </p>
                          <div className='grid grid-cols-3 gap-2 sm:gap-4 mb-4'>
                            <div className='text-center p-3 bg-white dark:bg-gray-800 rounded-lg'>
                              <div className='text-2xl text-brand-blue dark:text-brand-teal mb-1'>
                                12
                              </div>
                              <div className='text-xs text-muted-foreground'>
                                Active Projects
                              </div>
                            </div>
                            <div className='text-center p-3 bg-white dark:bg-gray-800 rounded-lg'>
                              <div className='text-2xl text-brand-teal mb-1'>
                                8
                              </div>
                              <div className='text-xs text-muted-foreground'>
                                Team Members
                              </div>
                            </div>
                            <div className='text-center p-3 bg-white dark:bg-gray-800 rounded-lg'>
                              <div className='text-2xl text-brand-cyan mb-1'>
                                94%
                              </div>
                              <div className='text-xs text-muted-foreground'>
                                Completion
                              </div>
                            </div>
                          </div>
                          <Button
                            onClick={() => navigate("/projects")}
                            className='w-full bg-brand-blue hover:bg-brand-blue/90 text-white'
                          >
                            <ExternalLink className='w-4 h-4 mr-2' />
                            Go to Projects Page
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Manage Users Tab */}
            <TabsContent value='users' className='space-y-6 mt-6'>
              <Card>
                <CardHeader>
                  <CardTitle className='flex items-center gap-2 text-brand-blue dark:text-white'>
                    <Users className='w-5 h-5' />
                    User Management
                  </CardTitle>
                  <CardDescription>
                    Add, remove, and manage user accounts and permissions
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className='space-y-4'>
                    <div className='p-6 bg-gradient-to-br from-brand-teal/5 to-brand-cyan/5 dark:from-brand-teal/10 dark:to-brand-cyan/10 rounded-lg border'>
                      <div className='flex items-start gap-4'>
                        <div className='p-3 rounded-lg bg-brand-teal/10 dark:bg-brand-teal/20'>
                          <Users className='w-6 h-6 text-brand-teal' />
                        </div>
                        <div className='flex-1'>
                          <h3 className='text-brand-blue dark:text-white mb-2'>
                            User Accounts
                          </h3>
                          <p className='text-sm text-muted-foreground mb-4'>
                            Invite new users, assign roles, manage permissions,
                            and control access to workspace resources.
                          </p>
                          <div className='grid grid-cols-3 gap-2 sm:gap-4 mb-4'>
                            <div className='text-center p-3 bg-white dark:bg-gray-800 rounded-lg'>
                              <div className='text-2xl text-brand-blue dark:text-brand-teal mb-1'>
                                24
                              </div>
                              <div className='text-xs text-muted-foreground'>
                                Total Users
                              </div>
                            </div>
                            <div className='text-center p-3 bg-white dark:bg-gray-800 rounded-lg'>
                              <div className='text-2xl text-brand-teal mb-1'>
                                18
                              </div>
                              <div className='text-xs text-muted-foreground'>
                                Active Now
                              </div>
                            </div>
                            <div className='text-center p-3 bg-white dark:bg-gray-800 rounded-lg'>
                              <div className='text-2xl text-brand-cyan mb-1'>
                                7
                              </div>
                              <div className='text-xs text-muted-foreground'>
                                Roles
                              </div>
                            </div>
                          </div>
                          <Button
                            onClick={() => navigate("/user-management")}
                            className='w-full bg-brand-teal hover:bg-brand-teal/90 text-white'
                          >
                            <ExternalLink className='w-4 h-4 mr-2' />
                            Go to User Management
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Manage Team Tab */}
            <TabsContent value='team' className='space-y-6 mt-6'>
              <Card>
                <CardHeader>
                  <CardTitle className='flex items-center gap-2 text-brand-blue dark:text-white'>
                    <Users className='w-5 h-5' />
                    Team Management
                  </CardTitle>
                  <CardDescription>
                    Organize users into teams and manage team permissions
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className='space-y-4'>
                    <div className='p-6 bg-gradient-to-br from-brand-cyan/5 to-brand-blue/5 dark:from-brand-cyan/10 dark:to-brand-blue/10 rounded-lg border'>
                      <div className='flex items-start gap-4'>
                        <div className='p-3 rounded-lg bg-brand-cyan/10 dark:bg-brand-cyan/20'>
                          <Users className='w-6 h-6 text-brand-blue dark:text-brand-cyan' />
                        </div>
                        <div className='flex-1'>
                          <h3 className='text-brand-blue dark:text-white mb-2'>
                            Team Structure
                          </h3>
                          <p className='text-sm text-muted-foreground mb-4'>
                            Create teams, assign team leads, define
                            team-specific permissions, and organize your
                            workspace hierarchy.
                          </p>
                          <div className='grid grid-cols-3 gap-4 mb-4'>
                            <div className='text-center p-3 bg-white dark:bg-gray-800 rounded-lg'>
                              <div className='text-2xl text-brand-blue dark:text-brand-teal mb-1'>
                                5
                              </div>
                              <div className='text-xs text-muted-foreground'>
                                Teams
                              </div>
                            </div>
                            <div className='text-center p-3 bg-white dark:bg-gray-800 rounded-lg'>
                              <div className='text-2xl text-brand-teal mb-1'>
                                3
                              </div>
                              <div className='text-xs text-muted-foreground'>
                                Team Leads
                              </div>
                            </div>
                            <div className='text-center p-3 bg-white dark:bg-gray-800 rounded-lg'>
                              <div className='text-2xl text-brand-cyan mb-1'>
                                16
                              </div>
                              <div className='text-xs text-muted-foreground'>
                                Avg. Team Size
                              </div>
                            </div>
                          </div>
                          <Button
                            onClick={() => navigate("/team-management")}
                            className='w-full bg-brand-cyan hover:bg-brand-cyan/90 text-white'
                          >
                            <ExternalLink className='w-4 h-4 mr-2' />
                            Go to Team Management
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      )}
    </div>
  );
}
