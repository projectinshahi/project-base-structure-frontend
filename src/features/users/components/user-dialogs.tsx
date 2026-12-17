'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { FormField } from '@/components/shared/field';
import { MultiSelect, type SelectOption } from '@/components/shared/multi-select';
import { PasswordInput } from '@/components/shared/password-input';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';
import { handleFormError } from '@/lib/forms/server-errors';
import { emailSchema, nameSchema, passwordSchema } from '@/validation/common';
import {
  type User,
  useCreateUserMutation,
  useSetUserRolesMutation,
  useUpdateUserMutation,
} from '../users.api';

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const createSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    access: z.enum(['invite', 'password']),
    password: z.string(),
    roleIds: z.array(z.string()),
    active: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (v.access !== 'password') return;
    const result = passwordSchema.safeParse(v.password);
    if (!result.success) {
      ctx.addIssue({
        code: 'custom',
        path: ['password'],
        message: result.error.issues[0]?.message ?? 'Invalid password',
      });
    }
  });
type CreateValues = z.input<typeof createSchema>;

/** Create a user: email them an invitation link (default) or set a first password. */
export function CreateUserDialog({
  open,
  onOpenChange,
  roleOptions,
}: DialogProps & { roleOptions?: readonly SelectOption[] }) {
  const [createUser] = useCreateUserMutation();
  const form = useForm<CreateValues>({
    resolver: zodResolver(createSchema),
    defaultValues: {
      name: '',
      email: '',
      access: 'invite',
      password: '',
      roleIds: [],
      active: true,
    },
  });
  const access = useWatch({ control: form.control, name: 'access' });
  const active = useWatch({ control: form.control, name: 'active' });

  const onSubmit = form.handleSubmit(
    async ({ access: how, password, roleIds, active, ...rest }) => {
      try {
        const user = await createUser({
          ...rest,
          ...(how === 'password' ? { password, emailVerified: true } : {}),
          ...(roleIds.length ? { roleIds } : {}),
          status: active ? 'ACTIVE' : 'INACTIVE',
        }).unwrap();
        toast.success(
          how === 'invite' ? `Invitation sent to ${user.email}` : `${user.name} can sign in now`,
        );
        form.reset();
        onOpenChange(false);
      } catch (error) {
        handleFormError(form, error, 'Couldn’t create the user');
      }
    },
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={onSubmit} noValidate className="grid gap-5">
          <DialogHeader>
            <DialogTitle>Invite user</DialogTitle>
            <DialogDescription>
              They get an email with a link to set their password.
            </DialogDescription>
          </DialogHeader>
          <FormField
            control={form.control}
            name="name"
            label="Full name"
            required
            render={({ field, control }) => <Input autoComplete="off" {...field} {...control} />}
          />
          <FormField
            control={form.control}
            name="email"
            label="Email"
            required
            render={({ field, control }) => (
              <Input type="email" autoComplete="off" {...field} {...control} />
            )}
          />
          {roleOptions && (
            <FormField
              control={form.control}
              name="roleIds"
              label="Roles"
              description="Leave empty for the default role."
              render={({ field, control }) => (
                <MultiSelect
                  options={roleOptions}
                  value={field.value}
                  onValueChange={field.onChange}
                  placeholder="Default role"
                  {...control}
                />
              )}
            />
          )}
          <fieldset className="grid gap-3">
            <legend className="mb-2 text-sm font-medium">How will they sign in?</legend>
            <RadioGroup
              value={access}
              onValueChange={(v) =>
                form.setValue('access', v as CreateValues['access'], { shouldDirty: true })
              }
              className="grid gap-2.5"
            >
              <div className="flex items-center gap-2.5">
                <RadioGroupItem value="invite" id="access-invite" />
                <Label htmlFor="access-invite" className="font-normal">
                  Email an invitation link
                </Label>
              </div>
              <div className="flex items-center gap-2.5">
                <RadioGroupItem value="password" id="access-password" />
                <Label htmlFor="access-password" className="font-normal">
                  Set a password now
                </Label>
              </div>
            </RadioGroup>
          </fieldset>
          {access === 'password' && (
            <FormField
              control={form.control}
              name="password"
              label="Password"
              description="Share it securely. They can change it in Settings."
              required
              render={({ field, control }) => (
                <PasswordInput autoComplete="new-password" {...field} {...control} />
              )}
            />
          )}
          <div className="flex items-center justify-between gap-4 rounded-lg border px-4 py-3">
            <Label htmlFor="create-active" className="grid gap-0.5 font-normal">
              <span className="font-medium">Active</span>
              <span className="text-[0.8125rem] text-muted-foreground">
                Inactive users can’t sign in.
              </span>
            </Label>
            <Switch
              id="create-active"
              checked={active}
              onCheckedChange={(v) => form.setValue('active', v, { shouldDirty: true })}
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={form.formState.isSubmitting}>
              {access === 'invite' ? 'Send invitation' : 'Create user'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const editSchema = z.object({ name: nameSchema, email: emailSchema });

export function EditUserDialog({
  user,
  open,
  onOpenChange,
}: DialogProps & { user: User | undefined }) {
  const [updateUser] = useUpdateUserMutation();
  const form = useForm<z.input<typeof editSchema>>({
    resolver: zodResolver(editSchema),
    values: { name: user?.name ?? '', email: user?.email ?? '' },
  });
  const emailChanged = useWatch({ control: form.control, name: 'email' }) !== user?.email;

  const onSubmit = form.handleSubmit(async (values) => {
    if (!user) return;
    try {
      await updateUser({ id: user.id, ...values }).unwrap();
      toast.success('Changes saved');
      onOpenChange(false);
    } catch (error) {
      handleFormError(form, error, 'Couldn’t save the changes');
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={onSubmit} noValidate className="grid gap-5">
          <DialogHeader>
            <DialogTitle>Edit {user?.name ?? 'user'}</DialogTitle>
            <DialogDescription>Name and email address.</DialogDescription>
          </DialogHeader>
          <FormField
            control={form.control}
            name="name"
            label="Full name"
            required
            render={({ field, control }) => <Input {...field} {...control} />}
          />
          <FormField
            control={form.control}
            name="email"
            label="Email"
            required
            description={
              emailChanged
                ? 'The new address must be confirmed again. The old address gets a notice.'
                : undefined
            }
            render={({ field, control }) => <Input type="email" {...field} {...control} />}
          />
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              loading={form.formState.isSubmitting}
              disabled={!form.formState.isDirty}
            >
              Save changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const rolesSchema = z.object({ roleIds: z.array(z.string()).min(1, 'Choose at least one role') });

export function UserRolesDialog({
  user,
  open,
  onOpenChange,
  roleOptions,
}: DialogProps & { user: User | undefined; roleOptions: readonly SelectOption[] }) {
  const [setRoles] = useSetUserRolesMutation();
  const form = useForm<z.input<typeof rolesSchema>>({
    resolver: zodResolver(rolesSchema),
    values: { roleIds: user?.roles.map((r) => r.id) ?? [] },
  });

  const onSubmit = form.handleSubmit(async ({ roleIds }) => {
    if (!user) return;
    try {
      await setRoles({ id: user.id, roleIds }).unwrap();
      toast.success(`Roles updated for ${user.name}`);
      onOpenChange(false);
    } catch (error) {
      handleFormError(form, error, 'Couldn’t change the roles');
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={onSubmit} noValidate className="grid gap-5">
          <DialogHeader>
            <DialogTitle>Roles for {user?.name ?? 'user'}</DialogTitle>
            <DialogDescription>
              Takes effect on their next request. You can only grant permissions you have.
            </DialogDescription>
          </DialogHeader>
          <FormField
            control={form.control}
            name="roleIds"
            label="Roles"
            required
            render={({ field, control }) => (
              <MultiSelect
                options={roleOptions}
                value={field.value}
                onValueChange={field.onChange}
                maxVisible={3}
                {...control}
              />
            )}
          />
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              loading={form.formState.isSubmitting}
              disabled={!form.formState.isDirty}
            >
              Save roles
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
