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
import { DeleteConfirmationModal } from "@/components/ui/DeleteConfirmationModal";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Search, UserX, UserCheck, Mail, AlertTriangle, Trash2 } from "lucide-react";
import { useUsers, useUpdateUserStatus, useHardDeleteUser, useUserDetails } from "@/hooks/useUsers";
import { useUser } from "@/lib/user-context";
import type { User } from "@/types/api";
import { showSuccessToast, showErrorToast } from "@/lib/toast-notifications";
import { TableSkeleton } from "@/components/ui/table-skeleton";

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString();
  } catch {
    return "—";
  }
}

export function SuspendedUsers() {
  const [searchQuery, setSearchQuery] = useState("");
  const [userToHardDelete, setUserToHardDelete] = useState<User | null>(null);
  const [detailUserId, setDetailUserId] = useState<string | null>(null);
  const { isCompanyAdmin } = useUser();
  const userIsCompanyAdmin = isCompanyAdmin();

  const { data: disabledUsers = [], isLoading, error } = useUsers(true, { is_active: false });
  const updateStatus = useUpdateUserStatus();
  const hardDeleteUserMutation = useHardDeleteUser();
  const {
    data: detailUser,
    isLoading: isDetailLoading,
    error: detailError,
  } = useUserDetails(detailUserId, !!detailUserId);

  const filteredUsers = useMemo(() => {
    if (!searchQuery.trim()) return disabledUsers;
    const q = searchQuery.trim().toLowerCase();
    return disabledUsers.filter(
      (u) =>
        u.email?.toLowerCase().includes(q) ||
        u.full_name?.toLowerCase().includes(q)
    );
  }, [disabledUsers, searchQuery]);

  const handleReactivate = (userId: string) => {
    updateStatus.mutate(
      { userId, isActive: true },
      {
        onSuccess: () => {
          showSuccessToast("User reactivated successfully.");
        },
        onError: (err: Error) => {
          showErrorToast(err.message || "Failed to reactivate user.");
        },
      }
    );
  };

  const handleConfirmHardDelete = () => {
    if (!userToHardDelete?.id) return;
    hardDeleteUserMutation.mutate(userToHardDelete.id, {
      onSuccess: () => {
        showSuccessToast(
          `User "${userToHardDelete.full_name || userToHardDelete.email}" has been permanently deleted.`
        );
        setUserToHardDelete(null);
      },
      onError: (err: Error) => {
        showErrorToast(err.message || "Failed to delete user.");
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Badge className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300">
          {disabledUsers.length} Disabled
        </Badge>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-red-100 p-3 text-red-600 dark:bg-red-900/30 dark:text-red-400">
              <UserX className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold">{disabledUsers.length}</p>
              <p className="text-sm text-muted-foreground">Total Disabled</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-orange-100 p-3 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold">0</p>
              <p className="text-sm text-muted-foreground">High Priority</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-3 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
              <Mail className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold">0</p>
              <p className="text-sm text-muted-foreground">Appeals Pending</p>
            </div>
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <div className="mb-4 flex items-center gap-4">
          <div className="relative flex-1 flex items-center">
            <Search className="absolute left-3 h-4 w-4 text-gray-400 pointer-events-none" />
            <Input
              placeholder="Search disabled users..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button variant="outline">Filter by Severity</Button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-800 dark:bg-red-950/30 dark:text-red-300">
            {error.message}
          </div>
        )}

        <div className="rounded-lg border">
          {isLoading ? (
            <TableSkeleton columns={5} rows={8} />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Disabled Date</TableHead>
                  <TableHead>Last Login</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="py-12 text-center text-muted-foreground"
                    >
                      {disabledUsers.length === 0
                        ? "No disabled users found."
                        : "No users match your search."}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">
                            {user.full_name || user.email || "—"}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {user.email}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className="bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
                        >
                          {user.role_name ?? "—"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">
                        {formatDate(user.created_at)}
                      </TableCell>
                      <TableCell className="text-sm">
                        {formatDate(user.last_login)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            size="sm"
                            className="bg-green-600 hover:bg-green-700"
                            onClick={() => handleReactivate(user.id)}
                            disabled={updateStatus.isPending}
                          >
                            <UserCheck className="mr-1 h-4 w-4" />
                            Reactivate
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setDetailUserId(user.id)}
                          >
                            Details
                          </Button>
                          {userIsCompanyAdmin && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-red-200 text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-900/20"
                              onClick={() => setUserToHardDelete(user)}
                              disabled={hardDeleteUserMutation.isPending}
                            >
                              <Trash2 className="mr-1 h-4 w-4" />
                              Delete
                            </Button>
                          )}
                        </div>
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
        title="Permanently delete user?"
        itemName={userToHardDelete?.full_name || userToHardDelete?.email || ""}
        description="This will permanently delete this user from the system. This action cannot be undone."
        deleteButtonLabel="Delete permanently"
      />

      <Dialog
        open={!!detailUserId}
        onOpenChange={(open) => !open && setDetailUserId(null)}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>User details</DialogTitle>
          </DialogHeader>
          {isDetailLoading && (
            <p className="text-sm text-muted-foreground">
              Loading user details...
            </p>
          )}
          {detailError && (
            <p className="text-sm text-destructive">
              {detailError.message || "Failed to load user details."}
            </p>
          )}
          {detailUser && !isDetailLoading && !detailError && (
            <div className="space-y-4 text-sm">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">
                  ID:{" "}
                  <span className="font-mono break-all text-[11px]">
                    {detailUser.id}
                  </span>
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex gap-2">
                  <span className="w-24 font-medium text-muted-foreground">
                    Name
                  </span>
                  <span>{detailUser.full_name || "—"}</span>
                </div>
                <div className="flex gap-2">
                  <span className="w-24 font-medium text-muted-foreground">
                    Email
                  </span>
                  <span className="font-mono text-[13px]">
                    {detailUser.email || "—"}
                  </span>
                </div>
                <div className="flex gap-2">
                  <span className="w-24 font-medium text-muted-foreground">
                    Role
                  </span>
                  <span>{detailUser.role_name || "—"}</span>
                </div>
                <div className="flex gap-2 items-center">
                  <span className="w-24 font-medium text-muted-foreground">
                    Status
                  </span>
                  <Badge
                    variant="secondary"
                    className={
                      detailUser.is_active
                        ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                        : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                    }
                  >
                    {detailUser.is_active ? "Active" : "Disabled"}
                  </Badge>
                </div>
                {detailUser.is_platform_super_admin && (
                  <div className="flex gap-2 items-center">
                    <span className="w-24 font-medium text-muted-foreground">
                      Platform role
                    </span>
                    <Badge variant="outline">Platform Super Admin</Badge>
                  </div>
                )}
                <div className="flex gap-2">
                  <span className="w-24 font-medium text-muted-foreground">
                    Last login
                  </span>
                  <span>{formatDate(detailUser.last_login)}</span>
                </div>
                <div className="flex gap-2">
                  <span className="w-24 font-medium text-muted-foreground">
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
