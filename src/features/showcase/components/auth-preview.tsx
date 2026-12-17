'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { FormField } from '@/components/shared/field';
import { PasswordInput } from '@/components/shared/password-input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { routes } from '@/constants/routes';
import { emailSchema } from '@/validation/common';

const schema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Enter your password'),
  remember: z.boolean(),
});
type Values = z.input<typeof schema>;

/** Sample sign-in form for reviewing the auth layout. The working form is at /login. */
export function AuthPreview() {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '', remember: true },
  });
  const onSubmit = form.handleSubmit(async () => {
    await new Promise((r) => setTimeout(r, 900));
    toast.info('This is a layout preview. Sign in at /login.');
  });

  return (
    <div className="space-y-7">
      <div className="space-y-1.5">
        <h1 className="font-display text-[1.75rem] leading-9 font-semibold">Sign in</h1>
        <p className="text-muted-foreground">Welcome back. Enter your work email to continue.</p>
      </div>
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <FormField
          control={form.control}
          name="email"
          label="Email"
          render={({ field, control }) => (
            <Input type="email" autoComplete="email" autoFocus {...field} {...control} />
          )}
        />
        <FormField
          control={form.control}
          name="password"
          label="Password"
          render={({ field, control }) => (
            <PasswordInput autoComplete="current-password" {...field} {...control} />
          )}
        />
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Controller
              control={form.control}
              name="remember"
              render={({ field }) => (
                <Checkbox
                  id="remember"
                  checked={field.value}
                  onCheckedChange={(v) => field.onChange(v === true)}
                />
              )}
            />
            <Label htmlFor="remember" className="font-normal">
              Keep me signed in
            </Label>
          </div>
          <Link href={routes.showcaseAuth} className="text-sm text-primary hover:underline">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" size="lg" className="w-full" loading={form.formState.isSubmitting}>
          Sign in
        </Button>
      </form>
      <p className="text-center text-sm text-muted-foreground">
        New here?{' '}
        <Link href={routes.showcaseAuth} className="font-medium text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
