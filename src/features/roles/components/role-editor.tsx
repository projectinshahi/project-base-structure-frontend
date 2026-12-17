'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Lock } from 'lucide-react';
import { useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { FormField } from '@/components/shared/field';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Textarea } from '@/components/ui/textarea';
import { useAuth, usePermissions } from '@/hooks/use-auth';
import { useUnsavedChanges } from '@/hooks/use-unsaved-changes';
import { handleFormError } from '@/lib/forms/server-errors';
import { groupPermissions } from '../permission-groups';
import {
  type Permission,
  type Role,
  useCreateRoleMutation,
  useSetRolePermissionsMutation,
  useUpdateRoleMutation,
} from '../roles.api';

const schema = z.object({
  name: z
    .string()
    .trim()
    .regex(
      /^[a-z][a-z0-9-]{1,49}$/,
      'Use 2–50 lowercase letters, digits or hyphens, starting with a letter',
    ),
  description: z.string().trim().max(200, 'Use at most 200 characters'),
  permissions: z.array(z.string()),
});
type Values = z.input<typeof schema>;

/** Why a role can't be edited by this user (the backend enforces the same rules). */
function readOnlyReason(role: Role | undefined, canEdit: boolean, myRoles: readonly string[]) {
  if (!canEdit) return 'You can view this role but not change it.';
  if (role?.isSystem) return 'System roles are managed by the application and can’t be changed.';
  if (role && myRoles.includes(role.name))
    return 'You hold this role, so you can’t change it yourself.';
  return null;
}

/**
 * Create or edit a role in a side panel: name, description and permissions grouped by area.
 * Permissions the signed-in user doesn't hold can't be granted (escalation guard).
 */
export function RoleEditor({
  role,
  permissions,
  open,
  onOpenChange,
}: {
  /** undefined = create a new role. */
  role: Role | undefined;
  permissions: readonly Permission[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { user } = useAuth();
  const { can, permissions: mine } = usePermissions();
  const [createRole] = useCreateRoleMutation();
  const [updateRole] = useUpdateRoleMutation();
  const [setPermissions] = useSetRolePermissionsMutation();
  const groups = useMemo(() => groupPermissions(permissions), [permissions]);
  const reason = readOnlyReason(
    role,
    can(role ? 'roles:update' : 'roles:create'),
    user?.roles ?? [],
  );
  const readOnly = reason !== null;

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    values: {
      name: role?.name ?? '',
      description: role?.description ?? '',
      permissions: role?.permissions ?? [],
    },
  });
  useUnsavedChanges(open && form.formState.isDirty);

  const onSubmit = form.handleSubmit(async ({ name, description, permissions: selected }) => {
    try {
      if (!role) {
        await createRole({
          name,
          description: description || null,
          permissions: selected,
        }).unwrap();
        toast.success(`Role “${name}” created`);
      } else {
        const { dirtyFields } = form.formState;
        if (dirtyFields.name || dirtyFields.description) {
          await updateRole({ id: role.id, name, description: description || null }).unwrap();
        }
        if (dirtyFields.permissions) {
          await setPermissions({ id: role.id, permissions: selected }).unwrap();
        }
        toast.success(`Role “${name}” saved`);
      }
      onOpenChange(false);
    } catch (error) {
      handleFormError(form, error, 'Couldn’t save the role');
    }
  });

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 p-0 sm:max-w-xl">
        <form onSubmit={onSubmit} noValidate className="flex h-full min-h-0 flex-col">
          <SheetHeader className="border-b p-5">
            <SheetTitle>{role ? `Role: ${role.name}` : 'Create role'}</SheetTitle>
            <SheetDescription>
              {role
                ? `${role.userCount.toString()} user${role.userCount === 1 ? '' : 's'} have this role.`
                : 'Choose what people with this role can do.'}
            </SheetDescription>
          </SheetHeader>
          <ScrollArea className="min-h-0 flex-1">
            <div className="grid gap-5 p-5">
              {reason && (
                <Alert>
                  <Lock />
                  <AlertTitle>Read-only</AlertTitle>
                  <AlertDescription>{reason}</AlertDescription>
                </Alert>
              )}
              <fieldset disabled={readOnly} className="grid gap-5">
                <FormField
                  control={form.control}
                  name="name"
                  label="Name"
                  required
                  description="Lowercase, e.g. “support-agent”."
                  render={({ field, control }) => (
                    <Input autoComplete="off" {...field} {...control} />
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  label="Description"
                  render={({ field, control }) => <Textarea rows={2} {...field} {...control} />}
                />
              </fieldset>
              <Controller
                control={form.control}
                name="permissions"
                render={({ field }) => {
                  const selected = new Set(field.value);
                  const set = (keys: string[], on: boolean) => {
                    const next = new Set(selected);
                    for (const key of keys) {
                      if (on) next.add(key);
                      else next.delete(key);
                    }
                    field.onChange([...next].sort());
                  };
                  return (
                    <div className="grid gap-4">
                      <p className="text-sm font-medium">Permissions</p>
                      {groups.map((group) => {
                        const grantable = group.permissions
                          .map((p) => p.key)
                          .filter((key) => mine.has(key));
                        const all = grantable.length > 0 && grantable.every((k) => selected.has(k));
                        const some = grantable.some((k) => selected.has(k));
                        const groupId = `group-${group.resource}`;
                        return (
                          <fieldset key={group.resource} className="rounded-lg border">
                            <legend className="sr-only">{group.label}</legend>
                            <div className="flex items-center gap-3 border-b bg-muted/40 px-4 py-2.5">
                              <Checkbox
                                id={groupId}
                                checked={all ? true : some ? 'indeterminate' : false}
                                disabled={readOnly || grantable.length === 0}
                                onCheckedChange={(v) => set(grantable, v === true)}
                                aria-label={`All ${group.label} permissions`}
                              />
                              <Label htmlFor={groupId} className="font-semibold">
                                {group.label}
                              </Label>
                            </div>
                            <ul className="divide-y">
                              {group.permissions.map((p) => {
                                const id = `perm-${p.key}`;
                                const lacking = !mine.has(p.key);
                                return (
                                  <li key={p.key} className="flex items-start gap-3 px-4 py-2.5">
                                    <Checkbox
                                      id={id}
                                      className="mt-0.5"
                                      checked={selected.has(p.key)}
                                      disabled={readOnly || lacking}
                                      onCheckedChange={(v) => set([p.key], v === true)}
                                      aria-describedby={`${id}-help`}
                                    />
                                    <Label htmlFor={id} className="grid gap-0.5 font-normal">
                                      <span className="font-medium">{p.action}</span>
                                      <span
                                        id={`${id}-help`}
                                        className="text-[0.8125rem] text-muted-foreground"
                                      >
                                        {p.description ?? p.key}
                                        {lacking &&
                                          !readOnly &&
                                          ' · You don’t have this permission, so you can’t grant it.'}
                                      </span>
                                    </Label>
                                    <code className="ml-auto hidden shrink-0 font-mono text-[0.6875rem] text-muted-foreground sm:block">
                                      {p.key}
                                    </code>
                                  </li>
                                );
                              })}
                            </ul>
                          </fieldset>
                        );
                      })}
                    </div>
                  );
                }}
              />
            </div>
          </ScrollArea>
          <SheetFooter className="flex-row justify-end gap-2 border-t p-4">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              {readOnly ? 'Close' : 'Cancel'}
            </Button>
            {!readOnly && (
              <Button
                type="submit"
                loading={form.formState.isSubmitting}
                disabled={Boolean(role) && !form.formState.isDirty}
              >
                {role ? 'Save role' : 'Create role'}
              </Button>
            )}
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
