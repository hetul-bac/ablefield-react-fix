import { useState, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DeleteConfirmationModal } from "@/components/ui/DeleteConfirmationModal";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { MoreVertical, Search, Shield, Lock, Trash2, Key } from "lucide-react";
import {
  useUsers,
  useUpdateUserStatus,
  useHardDeleteUser,
  useUserDetails,
} from "@/hooks/useUsers";
import { useCompanyMembers, useResetCompanyMemberPassword } from "@/hooks/useMembers";
import { useUser } from "@/lib/user-context";
import { User } from "@/types/api";
import { showSuccessToast, showErrorToast } from "@/lib/toast-notifications";
import { TableSkeleton } from "@/components/ui/table-skeleton";

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "Never";
  try {
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? "—" : d.toLocaleString();
  } catch {
    return "—";
  }
}

const roleColors: Record<string, string> = {
  Admin:
    "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  "Company Admin":
    "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  Moderator: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  "Team Member":
    "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300",
  User: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300",
};

const statusColors = {
  active:
    "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  disabled: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
};

type ViewMode = "all" | "disabled";

export function UserManagement() {
  const [viewMode, setViewMode] = useState<ViewMode>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [userToHardDelete, setUserToHardDelete] = useState<User | null>(null);
  const [detailUserId, setDetailUserId] = useState<string | null>(null);
   const [userToReset, setUserToReset] = useState<User | null>(null);
   const [newPassword, setNewPassword] = useState("");
   const [confirmPassword, setConfirmPassword] = useState("");
   const [passwordError, setPasswordError] = useState<string | null>(null);

  const { isCompanyAdmin } = useUser();
  const userIsCompanyAdmin = isCompanyAdmin();

  const params = viewMode === "disabled" ? { is_active: false } : undefined;
  const { data: users = [], isLoading, error } = useUsers(true, params);
  const updateStatus = useUpdateUserStatus();
  const hardDeleteUserMutation = useHardDeleteUser();
  const { data: companyMembers = [] } = useCompanyMembers();
  const resetPasswordMutation = useResetCompanyMemberPassword();
  const {
    data: detailUser,
    isLoading: isDetailLoading,
    error: detailError,
  } = useUserDetails(detailUserId, !!detailUserId);

  const filteredUsers = useMemo(() => {
    if (!searchQuery.trim()) return users;
    const q = searchQuery.trim().toLowerCase();
    return users.filter(
      (u) =>
        u.email?.toLowerCase().includes(q) ||
        u.full_name?.toLowerCase().includes(q)
    );
  }, [users, searchQuery]);

  const findCompanyMemberForUser = (user: User) => {
    if (!companyMembers || companyMembers.length === 0) return undefined;
    return (companyMembers as any[]).find((m: any) => {
      const memberUserId =
        typeof m.user === "object" && m.user?.id
          ? m.user.id
          : typeof m.user === "string"
          ? m.user
          : m.user_id ?? m.id;
      return memberUserId === user.id || m.user_email === user.email;
    });
  };

  const handleEnableDisable = (user: User) => {
    const newActive = !user.is_active;
    updateStatus.mutate(
      { userId: user.id, isActive: newActive },
      {
        onSuccess: () => {
          showSuccessToast(
            newActive
              ? "User enabled successfully."
              : "User disabled successfully."
          );
        },
        onError: (err: Error) => {
          showErrorToast(err.message || "Failed to update user status.");
        },
      }
    );
  };

  const openResetPasswordDialog = (user: User) => {
    if (!userIsCompanyAdmin) {
      showErrorToast("Only Company Admins can reset passwords.");
      return;
    }
    const member = findCompanyMemberForUser(user);
    if (!member) {
      showErrorToast("Cannot reset password: company member record not found.");
      return;
    }
    setUserToReset(user);
    setNewPassword("");
    setConfirmPassword("");
    setPasswordError(null);
  };

  const handleConfirmResetPassword = () => {
    if (!userToReset) return;
    const member = findCompanyMemberForUser(userToReset);
    if (!member?.id) {
      setPasswordError("Company member record not found.");
      return;
    }
    if (!newPassword || !confirmPassword) {
      setPasswordError("Both password fields are required.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match.");
      return;
    }
    setPasswordError(null);
    resetPasswordMutation.mutate(
      {
        memberId: member.id,
        newPassword,
        confirmPassword,
      },
      {
        onSuccess: () => {
          showSuccessToast("Password reset successfully.");
          setUserToReset(null);
          setNewPassword("");
          setConfirmPassword("");
        },
        onError: (err: Error) => {
          showErrorToast(
            err?.message || "Failed to reset password. Please try again."
          );
        },
      }
    );
  };

  const handleConfirmHardDelete = () => {
    if (!userToHardDelete?.id) return;
    hardDeleteUserMutation.mutate(userToHardDelete.id, {
      onSuccess: () => {
        showSuccessToast(
          `User "${
            userToHardDelete.full_name || userToHardDelete.email
          }" has been permanently deleted.`
        );
        setUserToHardDelete(null);
      },
      onError: (err: Error) => {
        showErrorToast(err.message || "Failed to delete user.");
      },
    });
  };

  return (
    <div className='space-y-6'>
      <div className='flex flex-wrap items-center justify-between gap-4'>
        <div className='flex gap-2'>
          <Button
            variant={viewMode === "all" ? "default" : "outline"}
            size='sm'
            onClick={() => setViewMode("all")}
            className={
              viewMode === "all"
                ? "bg-gray-900 text-white hover:!bg-gray-800 dark:bg-gray-800 dark:hover:!bg-gray-700"
                : "transition-colors hover:!bg-gray-900 hover:!text-gray-100 dark:hover:!bg-gray-800 dark:hover:!text-gray-200"
            }
          >
            All Users
          </Button>
          <Button
            variant={viewMode === "disabled" ? "default" : "outline"}
            size='sm'
            onClick={() => setViewMode("disabled")}
            className={
              viewMode === "disabled"
                ? "bg-gray-900 text-white hover:!bg-gray-800 dark:bg-gray-800 dark:hover:!bg-gray-700"
                : "transition-colors hover:!bg-gray-900 hover:!text-gray-100 dark:hover:!bg-gray-800 dark:hover:!text-gray-200"
            }
          >
            Disabled Users
          </Button>
        </div>
      </div>

      <Card className='p-6'>
        <div className='mb-4 flex items-center gap-4'>
          <div className='relative flex-1 flex items-center'>
            <Search className='absolute left-3 h-4 w-4 text-muted-foreground pointer-events-none' />
            <Input
              placeholder='Search users by name or email...'
              className='pl-10'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button variant='outline'>Filter</Button>
        </div>

        {error && (
          <div className='mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-800 dark:bg-red-950/30 dark:text-red-300'>
            {error.message}
          </div>
        )}

        <div className='rounded-lg border'>
          {isLoading ? (
            <TableSkeleton columns={6} rows={8} />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last Login</TableHead>
                  <TableHead>Joined Date</TableHead>
                  <TableHead className='text-right'>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className='py-12 text-center text-muted-foreground'
                    >
                      {users.length === 0
                        ? "No users found."
                        : "No users match your search."}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div>
                          <div className='font-medium'>
                            {user.full_name || user.email || "—"}
                          </div>
                          <div className='text-sm text-muted-foreground'>
                            {user.email}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant='secondary'
                          className={
                            roleColors[user.role_name ?? ""] ??
                            "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
                          }
                        >
                          {user.role_name ?? "—"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant='secondary'
                          className={
                            user.is_active
                              ? statusColors.active
                              : statusColors.disabled
                          }
                        >
                          {user.is_active ? "Active" : "Disabled"}
                        </Badge>
                      </TableCell>
                      <TableCell className='text-sm'>
                        {formatDate(user.last_login)}
                      </TableCell>
                      <TableCell className='text-sm'>
                        {formatDate(user.created_at)}
                      </TableCell>
                      <TableCell className='text-right'>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant='ghost'
                              size='sm'
                              disabled={updateStatus.isPending}
                            >
                              <MoreVertical className='h-4 w-4' />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align='end'>
                            <DropdownMenuItem
                              onClick={() => setDetailUserId(user.id)}
                            >
                              <Shield className='mr-2 h-4 w-4' />
                              View Details
                            </DropdownMenuItem>
                            {userIsCompanyAdmin && (
                              <DropdownMenuItem
                                onClick={() => openResetPasswordDialog(user)}
                                disabled={resetPasswordMutation.isPending}
                              >
                                <Key className='mr-2 h-4 w-4' />
                                Reset Password
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem
                              onClick={() => handleEnableDisable(user)}
                              disabled={updateStatus.isPending}
                            >
                              <Lock className='mr-2 h-4 w-4' />
                              {user.is_active ? "Disable User" : "Enable User"}
                            </DropdownMenuItem>
                            {userIsCompanyAdmin && (
                              <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  className='text-red-600 focus:text-red-600'
                                  onClick={() => setUserToHardDelete(user)}
                                  disabled={hardDeleteUserMutation.isPending}
                                >
                                  <Trash2 className='mr-2 h-4 w-4' />
                                  Delete User
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </div>
      </Card>

      <DeleteConfirmationModal
        open={!!userToHardDelete}
        onCancel={() => setUserToHardDelete(null)}
        onConfirm={handleConfirmHardDelete}
        isDeleting={hardDeleteUserMutation.isPending}
        title='Permanently delete user?'
        itemName={userToHardDelete?.full_name || userToHardDelete?.email || ""}
        description='This will permanently delete this user from the system. This action cannot be undone.'
        deleteButtonLabel='Delete permanently'
      />

      <Dialog
        open={!!userToReset}
        onOpenChange={(open) => {
          if (!open) {
            setUserToReset(null);
            setNewPassword("");
            setConfirmPassword("");
            setPasswordError(null);
          }
        }}
      >
        <DialogContent className='max-w-md'>
          <DialogHeader>
            <DialogTitle>Reset password</DialogTitle>
          </DialogHeader>
          <div className='space-y-3'>
            <p className='text-sm text-muted-foreground'>
              Set a new password for{" "}
              <span className='font-medium'>
                {userToReset?.full_name || userToReset?.email}
              </span>
              . Share it securely with the user and ask them to change it after
              first login.
            </p>
            <div className='space-y-2'>
              <Input
                type='password'
                placeholder='New password'
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <Input
                type='password'
                placeholder='Confirm new password'
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              {passwordError && (
                <p className='text-xs text-destructive'>{passwordError}</p>
              )}
            </div>
            <div className='flex justify-end gap-2 pt-2'>
              <Button
                variant='outline'
                onClick={() => {
                  setUserToReset(null);
                  setNewPassword("");
                  setConfirmPassword("");
                  setPasswordError(null);
                }}
                disabled={resetPasswordMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                onClick={handleConfirmResetPassword}
                disabled={resetPasswordMutation.isPending}
                className='bg-brand-blue text-white hover:bg-brand-blue/90'
              >
                {resetPasswordMutation.isPending ? "Saving..." : "Set password"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!detailUserId}
        onOpenChange={(open) => !open && setDetailUserId(null)}
      >
        <DialogContent className='max-w-lg'>
          <DialogHeader>
            <DialogTitle>User details</DialogTitle>
          </DialogHeader>
          {isDetailLoading && (
            <p className='text-sm text-muted-foreground'>
              Loading user details...
            </p>
          )}
          {detailError && (
            <p className='text-sm text-destructive'>
              {detailError.message || "Failed to load user details."}
            </p>
          )}
          {detailUser && !isDetailLoading && !detailError && (
            <div className='space-y-4 text-sm'>
              <div className='space-y-1'>
                <p className='text-xs text-muted-foreground'>
                  ID:{" "}
                  <span className='font-mono break-all text-[11px]'>
                    {detailUser.id}
                  </span>
                </p>
              </div>
              <div className='space-y-2'>
                <div className='flex gap-2'>
                  <span className='w-24 font-medium text-muted-foreground'>
                    Name
                  </span>
                  <span>{detailUser.full_name || "—"}</span>
                </div>
                <div className='flex gap-2'>
                  <span className='w-24 font-medium text-muted-foreground'>
                    Email
                  </span>
                  <span className='font-mono text-[13px]'>
                    {detailUser.email || "—"}
                  </span>
                </div>
                <div className='flex gap-2'>
                  <span className='w-24 font-medium text-muted-foreground'>
                    Role
                  </span>
                  <span>{detailUser.role_name || "—"}</span>
                </div>
                <div className='flex gap-2 items-center'>
                  <span className='w-24 font-medium text-muted-foreground'>
                    Status
                  </span>
                  <Badge
                    variant='secondary'
                    className={
                      detailUser.is_active
                        ? statusColors.active
                        : statusColors.disabled
                    }
                  >
                    {detailUser.is_active ? "Active" : "Disabled"}
                  </Badge>
                </div>
                {detailUser.is_platform_super_admin && (
                  <div className='flex gap-2 items-center'>
                    <span className='w-24 font-medium text-muted-foreground'>
                      Platform role
                    </span>
                    <Badge variant='outline'>Platform Super Admin</Badge>
                  </div>
                )}
                <div className='flex gap-2'>
                  <span className='w-24 font-medium text-muted-foreground'>
                    Last login
                  </span>
                  <span>{formatDate(detailUser.last_login)}</span>
                </div>
                <div className='flex gap-2'>
                  <span className='w-24 font-medium text-muted-foreground'>
                    Joined
                  </span>
                  <span>{formatDate(detailUser.created_at)}</span>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
