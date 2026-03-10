import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
import { Avatar, AvatarFallback } from "../../ui/avatar";
import { Loader2, Trash2 } from "lucide-react";
import { TeamData } from "../types";
import {
  getInitials,
  formatShortDate,
  getUserStatusBadge,
} from "../utils/helpers";
import { User } from "@/types/api";

interface UserTableProps {
  users?: User[];
  isLoading: boolean;
  error: any;
  onRetry?: () => void;
  companyMembersData: any;
  mockTeams: TeamData[];
  onEdit: (user: User) => void;
  onToggleStatus: (user: User) => void;
  onDelete: (user: User) => void;
  isUpdatingStatus: boolean;
  isCompanyAdmin?: boolean;
  isPlatformSuperAdmin?: boolean;
  /** Company roles for role dropdown (Company Admin only). From GET /api/company-roles/ */
  companyRoles?: { id: string; name: string }[];
  /** Called when Company Admin changes a member's role. PATCH /api/company-members/{member_id}/ */
  onCompanyMemberRoleChange?: (memberId: string, roleId: string) => void;
  /** True while a role update is in progress */
  isUpdatingRole?: boolean;
}

export function UserTable({
  users,
  isLoading,
  error,
  onRetry,
  companyMembersData,
  mockTeams,
  onEdit,
  onToggleStatus,
  onDelete,
  isUpdatingStatus,
  isCompanyAdmin,
  isPlatformSuperAdmin,
  companyRoles,
  onCompanyMemberRoleChange,
  isUpdatingRole,
}: UserTableProps) {
  // Show actions column if user is company admin or platform super admin
  const showActions = isCompanyAdmin || isPlatformSuperAdmin;

  const getMembersArray = (): any[] => {
    if (!companyMembersData) return [];
    if (Array.isArray(companyMembersData)) return companyMembersData;
    if (
      typeof companyMembersData === "object" &&
      "results" in companyMembersData &&
      Array.isArray((companyMembersData as any).results)
    ) {
      return (companyMembersData as any).results;
    }
    return [];
  };

  const findMemberForUser = (user: User) => {
    const membersArray = getMembersArray();
    return membersArray.find((m: any) => {
      const memberUserId =
        typeof m.user === "object" && m.user?.id
          ? m.user.id
          : typeof m.user === "string"
            ? m.user
            : m.id;
      return memberUserId === user.id || m.user_email === user.email;
    });
  };
  if (isLoading) {
    return (
      <div className='flex items-center justify-center py-12'>
        <div className='text-center'>
          <div className='inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-brand-blue border-r-transparent'></div>
          <p className='mt-4 text-sm text-muted-foreground'>
            Loading members...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className='flex items-center justify-center py-12'>
        <div className='text-center'>
          <p className='text-sm text-destructive'>
            Failed to load members. Please try again.
          </p>
          {onRetry && (
            <Button
              variant='outline'
              size='sm'
              onClick={onRetry}
              className='mt-4'
            >
              Retry
            </Button>
          )}
        </div>
      </div>
    );
  }

  if (users?.length === 0) {
    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>User</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Last Login</TableHead>
            {isCompanyAdmin && (
              <TableHead className='w-[70px]'>Actions</TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell
              colSpan={showActions ? 6 : 5}
              className='text-center text-muted-foreground py-8'
            >
              No users yet. Invite your first user to get started.
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>User</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Role</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Last Login</TableHead>
          {showActions && <TableHead className='w-[70px]'>Actions</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {users?.map((user) => (
          <TableRow key={user.id}>
            <TableCell>
              <div className='flex items-center gap-3'>
                <Avatar className='w-8 h-8'>
                  <AvatarFallback className='bg-brand-blue dark:bg-brand-teal text-white text-xs'>
                    {getInitials(user?.full_name || "")}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className='text-sm'>{user.full_name}</div>
                  <div className='text-xs text-muted-foreground'>
                    @{user.full_name}
                  </div>
                </div>
              </div>
            </TableCell>
            <TableCell className='text-muted-foreground'>
              {user.email}
            </TableCell>
            <TableCell>
              {(() => {
                const member = findMemberForUser(user);

                // Priority 1: If is_company_admin is true, always show Company Admin
                if (member?.is_company_admin) {
                  return (
                    <Badge className='bg-brand-teal text-white'>
                      Company Admin
                    </Badge>
                  );
                }

                // Company Admin: show role dropdown to change member role
                if (
                  isCompanyAdmin &&
                  companyRoles &&
                  companyRoles.length > 0 &&
                  member &&
                  onCompanyMemberRoleChange
                ) {
                  return (
                    <Select
                      value={member.role_id ?? ""}
                      onValueChange={(roleId) =>
                        onCompanyMemberRoleChange(member.id, roleId)
                      }
                      disabled={isUpdatingRole}
                    >
                      <SelectTrigger className='h-8 w-[160px] text-xs'>
                        {isUpdatingRole ? (
                          <Loader2 className='h-3.5 w-3.5 animate-spin' />
                        ) : (
                          <SelectValue
                            placeholder='Select role'
                            className='text-xs'
                          />
                        )}
                      </SelectTrigger>
                      <SelectContent>
                        {companyRoles.map((r) => (
                          <SelectItem
                            key={r.id}
                            value={r.id}
                            className='text-xs'
                          >
                            {r.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  );
                }

                // Priority 2: Show role_name if available
                if (member?.role_name) {
                  return (
                    <Badge variant='outline' className='text-xs'>
                      {member.role_name}
                    </Badge>
                  );
                }
                // Priority 3: Fallback to generic "Member"
                return (
                  <span className='text-xs text-muted-foreground'>Member</span>
                );
              })()}
            </TableCell>
            {/* <TableCell>
              <div className="flex flex-wrap gap-1">
                {user.teams.map((teamId) => {
                  const team = mockTeams.find((t) => t.id === teamId);
                  const isActive = user.activeTeam === teamId;
                  return team ? (
                    <Badge
                      key={teamId}
                      variant={isActive ? "default" : "outline"}
                      className={`text-xs ${
                        isActive
                          ? "bg-brand-teal text-white hover:bg-brand-teal/90"
                          : ""
                      }`}
                    >
                      {isActive && <CheckCircle2 className="w-3 h-3 mr-1" />}
                      {team.name}
                    </Badge>
                  ) : null;
                })}
                {user.teams.length === 0 && (
                  <span className="text-xs text-muted-foreground">
                    No teams
                  </span>
                )}
              </div>
            </TableCell> */}
            <TableCell>
              <Badge
                className={getUserStatusBadge(
                  user.is_active ? "active" : "suspended"
                )}
              >
                {user.is_active ? "Active" : "Suspended"}
              </Badge>
            </TableCell>
            <TableCell className='text-muted-foreground text-xs'>
              {user.last_login ? formatShortDate(user.last_login) : "Never"}
            </TableCell>
            {showActions && (
              <TableCell>
                {(() => {
                  if (isCompanyAdmin) {
                    const member = findMemberForUser(user);
                    if (member?.is_company_admin) return null;
                  }

                  return (
                    <Button
                      variant='ghost'
                      size='icon'
                      className='h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10'
                      onClick={() => onDelete(user)}
                    >
                      <Trash2 className='w-4 h-4' />
                    </Button>
                  );
                })()}
              </TableCell>
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
