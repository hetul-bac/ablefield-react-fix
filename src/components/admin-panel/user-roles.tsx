import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shield, Plus, Edit, Trash2, Users } from "lucide-react";
import { useCompanyRoles } from "@/hooks/useRoles";

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString();
  } catch {
    return "—";
  }
}

export function UserRoles() {
  const { data: roles = [], isLoading, error } = useCompanyRoles(true);

  return (
    <div className='space-y-6'>
      {error && (
        <div className='rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-800 dark:bg-red-950/30 dark:text-red-300'>
          {error.message}
        </div>
      )}

      {isLoading ? (
        <div className='flex items-center justify-center py-12 text-muted-foreground'>
          Loading roles...
        </div>
      ) : (
        <div className='grid gap-6 lg:grid-cols-2'>
          {roles.length === 0 ? (
            <div className='col-span-2 py-12 text-center text-muted-foreground'>
              No roles found.
            </div>
          ) : (
            roles.map((role) => (
              <Card key={role.id} className='p-6'>
                <div className='flex items-start justify-between'>
                  <div className='flex items-start gap-3'>
                    <div className='rounded-lg bg-blue-100 p-2 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'>
                      <Shield className='h-5 w-5' />
                    </div>
                    <div className='flex-1'>
                      <h3 className='text-lg font-semibold'>{role.name}</h3>
                      <p className='mt-1 text-sm text-muted-foreground'>
                        {role.description || "No description"}
                      </p>
                    </div>
                  </div>
                  {/* <div className='flex gap-2'>
                    <Button variant='ghost' size='sm'>
                      <Edit className='h-4 w-4' />
                    </Button>
                    <Button
                      variant='ghost'
                      size='sm'
                      className='text-red-600 hover:text-red-700'
                    >
                      <Trash2 className='h-4 w-4' />
                    </Button>
                  </div> */}
                </div>

                <div className='mt-4 flex items-center gap-4 border-t pt-4'>
                  <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                    <Users className='h-4 w-4' />
                    <span>{role.member_count ?? 0} users</span>
                  </div>
                  {role.created_at && (
                    <div className='text-sm text-muted-foreground'>
                      Created: {formatDate(role.created_at)}
                    </div>
                  )}
                </div>

                <div className='mt-4'>
                  <p className='mb-2 text-sm font-medium'>Permissions:</p>
                  <div className='flex flex-wrap gap-2'>
                    {role.permissions.length === 0 ? (
                      <span className='text-sm text-muted-foreground'>
                        No permissions
                      </span>
                    ) : (
                      role.permissions.map((permission) => (
                        <Badge
                          key={permission.id}
                          variant='secondary'
                          className='bg-gray-100 dark:bg-gray-800'
                          title={permission.description}
                        >
                          {permission.name}
                        </Badge>
                      ))
                    )}
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}
