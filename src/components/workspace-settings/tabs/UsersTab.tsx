import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Search, UserPlus, Shield } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
import { TeamData } from "../types";
import { UserTable } from "../components/UserTable";
import { User } from "@/types/api";

interface UsersTabProps {
  users?: User[];
  userIsCompanyAdmin: boolean;
  filteredUsers?: User[];
  userSearchQuery: string;
  userStatusFilter: string;
  userTypeFilter: string;
  isLoadingMembers: boolean;
  membersError: any;
  isPlatformSuperAdmin: boolean;
  companyMembersData: any;
  mockTeams: TeamData[];
  onSearchChange: (query: string) => void;
  onStatusFilterChange: (status: string) => void;
  onUserTypeFilterChange: (type: string) => void;
  onInviteUser: () => void;
  onInviteCompanyAdmin: () => void;
  onEdit: (user: User) => void;
  onToggleStatus: (user: User) => void;
  onDelete: (user: User) => void;
  onRetry?: () => void;
  isUpdatingStatus: boolean;
  /** Company roles for role dropdown (Company Admin only) */
  companyRoles?: { id: string; name: string }[];
  /** Called when Company Admin changes a member's role */
  onCompanyMemberRoleChange?: (memberId: string, roleId: string) => void;
  isUpdatingRole?: boolean;
}

export function UsersTab({
  users,
  userIsCompanyAdmin,
  filteredUsers,
  userSearchQuery,
  userStatusFilter,
  userTypeFilter,
  isLoadingMembers,
  membersError,
  isPlatformSuperAdmin,
  companyMembersData,
  mockTeams,
  onSearchChange,
  onStatusFilterChange,
  onUserTypeFilterChange,
  onInviteUser,
  onInviteCompanyAdmin,
  onEdit,
  onToggleStatus,
  onDelete,
  onRetry,
  isUpdatingStatus,
  companyRoles,
  onCompanyMemberRoleChange,
  isUpdatingRole,
}: UsersTabProps) {
  console.log("users", users);
  console.log("filteredUsers", filteredUsers);
  return (
    <div className='space-y-6'>
      {/* Filters and Actions */}
      <div className='flex flex-col sm:flex-row gap-4'>
        {/* {userIsCompanyAdmin && (
          <Button
            onClick={onInviteUser}
            className="bg-brand-blue hover:bg-brand-blue/90 text-white"
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Invite Company Member
          </Button>
        )} */}
        <div className='relative flex-1 h-10 flex items-center'>
          <span className='absolute left-0 pl-3 flex items-center h-full pointer-events-none'>
            <Search className='w-4 h-4 text-muted-foreground' />
          </span>
          <Input
            placeholder='Search users...'
            value={userSearchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className='pl-10 h-10'
          />
        </div>

        <Select value={userStatusFilter} onValueChange={onStatusFilterChange}>
          <SelectTrigger className='w-full sm:w-[180px]' aria-label='Filter users by status'>
            <SelectValue placeholder='Filter by status' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='all'>All Status</SelectItem>
            <SelectItem value='active'>Active</SelectItem>
            <SelectItem value='inactive'>Inactive</SelectItem>
          </SelectContent>
        </Select>

        {!userIsCompanyAdmin && (
          <Select value={userTypeFilter} onValueChange={onUserTypeFilterChange}>
            <SelectTrigger className='w-full sm:w-[180px]' aria-label='Filter users by type'>
              <SelectValue placeholder='Filter by type' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>All Users</SelectItem>
              <SelectItem value='company_admins'>Company Admins</SelectItem>
            </SelectContent>
          </Select>
        )}
        <div className='flex gap-2'>
          {userIsCompanyAdmin && (
            <Button
              onClick={onInviteUser}
              className='bg-brand-blue hover:bg-brand-blue/90 text-white'
            >
              <UserPlus className='w-4 h-4 mr-2' />
              Invite Company Member
            </Button>
          )}
          {isPlatformSuperAdmin && (
            <Button
              onClick={onInviteCompanyAdmin}
              className='bg-brand-teal hover:bg-brand-teal/90 text-white'
            >
              <Shield className='w-4 h-4 mr-2' />
              Invite Company Admin
            </Button>
          )}
        </div>
      </div>

      {/* Users Table */}
      <div className='rounded-lg border bg-card'>
        <UserTable
          users={filteredUsers}
          isLoading={isLoadingMembers}
          error={membersError}
          onRetry={onRetry}
          companyMembersData={companyMembersData}
          mockTeams={mockTeams}
          onEdit={onEdit}
          onToggleStatus={onToggleStatus}
          onDelete={onDelete}
          isUpdatingStatus={isUpdatingStatus}
          isCompanyAdmin={userIsCompanyAdmin}
          isPlatformSuperAdmin={isPlatformSuperAdmin}
          companyRoles={companyRoles}
          onCompanyMemberRoleChange={onCompanyMemberRoleChange}
          isUpdatingRole={isUpdatingRole}
        />
      </div>

      {/* Stats */}
      <div className='flex gap-6 text-sm text-muted-foreground'>
        <span>Total Users: {users?.length}</span>
        <span>Active: {users?.filter((u) => u.is_active === true).length}</span>
        {/* <span>
          Invited: {users.filter((u) => u.status === "invited").length}
        </span> */}
      </div>
    </div>
  );
}
