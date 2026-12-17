'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { CircleAlert, CircleCheck } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type { z } from 'zod';
import { FormField } from '@/components/shared/field';
import { PasswordInput } from '@/components/shared/password-input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { routes } from '@/constants/routes';
import { normalizeApiError } from '@/lib/api/errors';
import { handleFormError } from '@/lib/forms/server-errors';
import { useResetPasswordMutation } from '../auth.api';
import { resetPasswordSchema } from '../auth.schemas';
import { AuthHeading } from './auth-heading';

type Values = z.input<typeof resetPasswordSchema>;

/** Link from the reset email (`/reset-password?token=…`). */
export function ResetPasswordForm({ token }: { token: string | undefined }) {
  const [resetPassword] = useResetPasswordMutation();
  const [state, setState] = useState<'form' | 'done' | 'invalid'>(token ? 'form' : 'invalid');
  const form = useForm<Values>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '' },
  });

  const onSubmit = form.handleSubmit(async ({ password }) => {
    if (!token) return;
    try {
      await resetPassword({ token, password }).unwrap();
      setState('done');
    } catch (error) {
      const apiError = normalizeApiError(error);
      // The token is checked first; a bad token is reported against the "token" field.
      if (apiError.code === 'INVALID_TOKEN' || apiError.fieldErrors.token) setState('invalid');
      else handleFormError(form, apiError, 'Couldn’t update your password');
    }
  });

  if (state === 'done') {
    return (
      <div className="space-y-6" role="status">
        <div className="grid size-11 place-items-center rounded-xl bg-success-soft text-success">
          <CircleCheck className="size-5" aria-hidden />
        </div>
        <AuthHeading title="Password updated">
          You’ve been signed out everywhere else. Sign in with your new password.
        </AuthHeading>
        <Button asChild size="lg" className="w-full">
          <Link href={routes.login}>Sign in</Link>
        </Button>
      </div>
    );
  }

  if (state === 'invalid') {
    return (
      <div className="space-y-6">
        <AuthHeading title="This link doesn’t work anymore" />
        <Alert variant="warning">
          <CircleAlert />
          <AlertTitle>Expired, used or incomplete</AlertTitle>
          <AlertDescription>
            Reset links work once and only for a short time. Request a new one to continue.
          </AlertDescription>
        </Alert>
        <Button asChild size="lg" className="w-full">
          <Link href={routes.forgotPassword}>Request a new link</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <AuthHeading title="Choose a new password">
        After this, every other device is signed out.
      </AuthHeading>
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <FormField
          control={form.control}
          name="password"
          label="New password"
          description="At least 8 characters."
          render={({ field, control }) => (
            <PasswordInput autoComplete="new-password" autoFocus {...field} {...control} />
          )}
        />
        <Button type="submit" size="lg" className="w-full" loading={form.formState.isSubmitting}>
          Update password
        </Button>
      </form>
    </div>
  );
}
