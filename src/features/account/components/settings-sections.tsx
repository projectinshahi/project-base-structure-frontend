'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { LogOut, Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { RadioGroup } from 'radix-ui';
import { useSyncExternalStore } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import type { z } from 'zod';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { FormField } from '@/components/shared/field';
import { PasswordInput } from '@/components/shared/password-input';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useChangePasswordMutation, useLogoutAllMutation } from '@/features/auth/auth.api';
import { changePasswordSchema } from '@/features/auth/auth.schemas';
import { handleFormError, toastApiError } from '@/lib/forms/server-errors';
import { cn } from '@/lib/utils';

const THEMES = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
] as const;

const subscribeNoop = () => () => undefined;

/** Light / dark / system, remembered in this browser (next-themes). */
export function AppearanceCard() {
  const { theme, setTheme } = useTheme();
  // The saved theme is only known in the browser: render the selection after hydration.
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
  return (
    <Card>
      <CardHeader>
        <CardTitle>Appearance</CardTitle>
        <CardDescription>
          Saved in this browser. “System” follows your device setting.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <RadioGroup.Root
          aria-label="Theme"
          value={mounted ? (theme ?? null) : null}
          onValueChange={setTheme}
          className="grid gap-3 sm:grid-cols-3"
        >
          {THEMES.map(({ value, label, icon: Icon }) => {
            const checked = mounted && theme === value;
            return (
              <RadioGroup.Item
                key={value}
                value={value}
                className={cn(
                  'flex items-center gap-3 rounded-lg border bg-card px-4 py-3 text-left text-sm font-medium transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/70',
                  checked && 'border-primary bg-primary-soft text-primary hover:bg-primary-soft',
                )}
              >
                <Icon className="size-4" aria-hidden />
                {label}
              </RadioGroup.Item>
            );
          })}
        </RadioGroup.Root>
      </CardContent>
    </Card>
  );
}

type PasswordValues = z.input<typeof changePasswordSchema>;

export function ChangePasswordCard() {
  const [changePassword] = useChangePasswordMutation();
  const form = useForm<PasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '' },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await changePassword(values).unwrap();
      form.reset();
      toast.success('Password changed', {
        description: 'Your other devices have been signed out.',
      });
    } catch (error) {
      handleFormError(form, error, 'Couldn’t change your password');
    }
  });

  return (
    <Card>
      <form onSubmit={onSubmit} noValidate className="contents">
        <CardHeader>
          <CardTitle>Password</CardTitle>
          <CardDescription>Changing it signs you out on every other device.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 sm:max-w-md">
          <FormField
            control={form.control}
            name="currentPassword"
            label="Current password"
            required
            render={({ field, control }) => (
              <PasswordInput autoComplete="current-password" {...field} {...control} />
            )}
          />
          <FormField
            control={form.control}
            name="newPassword"
            label="New password"
            description="At least 8 characters."
            required
            render={({ field, control }) => (
              <PasswordInput autoComplete="new-password" {...field} {...control} />
            )}
          />
        </CardContent>
        <CardFooter className="justify-end border-t">
          <Button type="submit" loading={form.formState.isSubmitting}>
            Change password
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

export function SessionsCard() {
  const [logoutAll] = useLogoutAllMutation();
  return (
    <Card>
      <CardHeader>
        <CardTitle>Sessions</CardTitle>
        <CardDescription>
          Lost a device or signed in somewhere public? Sign out everywhere, including here.
        </CardDescription>
      </CardHeader>
      <CardFooter>
        <ConfirmDialog
          trigger={
            <Button variant="outline" className="text-destructive hover:text-destructive">
              <LogOut />
              Sign out of all devices
            </Button>
          }
          title="Sign out of all devices?"
          description="Every session ends, this one included. You’ll need to sign in again."
          confirmLabel="Sign out everywhere"
          destructive
          onConfirm={() =>
            logoutAll()
              .unwrap()
              .catch((error: unknown) => {
                toastApiError(error, 'Couldn’t sign out everywhere');
                throw error;
              })
          }
        />
      </CardFooter>
    </Card>
  );
}
