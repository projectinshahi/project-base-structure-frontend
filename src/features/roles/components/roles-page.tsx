'use client';

import { Lock, Plus, ShieldCheck, Trash2, Users } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Can } from '@/components/auth/can';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { DataState } from '@/components/shared/data-state';
import { EmptyState } from '@/components/shared/empty-state';
import { PageHeader } from '@/components/shared/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { usePermissions } from '@/hooks/use-auth';
import { toastApiError } from '@/lib/forms/server-errors';
import {
  type Role,
  useDeleteRoleMutation,
  useListPermissionsQuery,
  useListRolesQuery,
} from '../roles.api';
import { RoleEditor } from './role-editor';

/** Roles with their permissions. Custom roles can be created, edited and deleted; system roles can't. */
export function RolesPage() {
  const { can } = usePermissions();
  const roles = useListRolesQuery();
  const permissions = useListPermissionsQuery();
  const [deleteRole] = useDeleteRoleMutation();
  const [editing, setEditing] = useState<Role | undefined>();
  const [editorOpen, setEditorOpen] = useState(false);
  const [deleting, setDeleting] = useState<Role>();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const openEditor = (role: Role | undefined) => {
    setEditing(role);
    setEditorOpen(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Roles & permissions"
        description="A role is a named set of permissions. People get access through the roles they hold."
        actions={
          <Can permission="roles:create">
            <Button onClick={() => openEditor(undefined)} disabled={!permissions.data}>
              <Plus />
              Create role
            </Button>
          </Can>
        }
      />
      <DataState
        isLoading={roles.isLoading || permissions.isLoading}
        error={roles.error ?? permissions.error}
        onRetry={() => Promise.all([roles.refetch(), permissions.refetch()])}
        isEmpty={roles.data?.length === 0}
        empty={
          <EmptyState
            icon={ShieldCheck}
            title="No roles yet"
            description="Create the first role to start granting access."
          />
        }
        loading={
          <div
            className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
            role="status"
            aria-label="Loading roles"
          >
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-44 rounded-xl" />
            ))}
          </div>
        }
      >
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {roles.data?.map((role) => {
            const inUse = role.userCount > 0;
            return (
              <li key={role.id}>
                <Card className="h-full">
                  <CardHeader>
                    <CardTitle className="flex flex-wrap items-center gap-2 font-mono text-[0.9375rem]">
                      {role.name}
                      {role.isSystem && (
                        <Badge variant="secondary" className="font-sans">
                          <Lock /> System
                        </Badge>
                      )}
                    </CardTitle>
                    <CardDescription>{role.description ?? 'No description.'}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="size-4" aria-hidden />
                      {role.userCount} {role.userCount === 1 ? 'user' : 'users'}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="size-4" aria-hidden />
                      {role.permissions.length} permissions
                    </span>
                  </CardContent>
                  <CardFooter className="mt-auto gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditor(role)}
                      disabled={!permissions.data}
                    >
                      {can('roles:update') && !role.isSystem ? 'Edit' : 'View'}
                    </Button>
                    {can('roles:delete') && !role.isSystem && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          {/* A span keeps the tooltip working while the button is disabled. */}
                          <span tabIndex={inUse ? 0 : -1}>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:text-destructive"
                              disabled={inUse}
                              onClick={() => {
                                setDeleting(role);
                                setDeleteOpen(true);
                              }}
                            >
                              <Trash2 />
                              Delete
                            </Button>
                          </span>
                        </TooltipTrigger>
                        {inUse && <TooltipContent>Remove it from every user first</TooltipContent>}
                      </Tooltip>
                    )}
                  </CardFooter>
                </Card>
              </li>
            );
          })}
        </ul>
      </DataState>

      {permissions.data && (
        <RoleEditor
          role={editing}
          permissions={permissions.data}
          open={editorOpen}
          onOpenChange={setEditorOpen}
        />
      )}
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Delete the role “${deleting?.name ?? ''}”?`}
        description="This can’t be undone. No user holds it, so nobody loses access."
        confirmLabel="Delete role"
        destructive
        onConfirm={async () => {
          if (!deleting) return;
          try {
            await deleteRole({ id: deleting.id }).unwrap();
            toast.success(`Role “${deleting.name}” deleted`);
          } catch (caught) {
            toastApiError(caught, 'Couldn’t delete the role');
            throw caught;
          }
        }}
      />
    </div>
  );
}
