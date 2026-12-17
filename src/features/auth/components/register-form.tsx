'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { CircleAlert } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type { z } from 'zod';
import { FormField } from '@/components/shared/field';
import { PasswordInput } from '@/components/shared/password-input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { routes } from '@/constants/routes';
import { type ApiError, isUnavailableError, normalizeApiError } from '@/lib/api/errors';
import { applyServerErrors } from '@/lib/forms/server-errors';
import { useRegisterMutation } from '../auth.api';
import { registerSchema } from '../auth.schemas';
import { AuthHeading } from './auth-heading';
import { CheckInbox } from './check-inbox';

type Values = z.input<typeof registerSchema>;

/** Self-service sign-up (when the backend has AUTH_REGISTRATION_ENABLED). */
export function RegisterForm() {
  const [register] = useRegisterMutation();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const form = useForm<Values>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '' },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setError(null);
    try {
      await register(values).unwrap();
      setSentTo(values.email);
    } catch (caught) {
      const apiError = normalizeApiError(caught);
      if (!applyServerErrors(form, apiError)) setError(apiError);
    }
  });

  if (sentTo) {
    return (
      <CheckInbox>
        <p>
          If <span className="font-medium text-foreground">{sentTo}</span> can be registered, the
          next step is in your inbox. Open the link to confirm your email, then sign in.
        </p>
      </CheckInbox>
    );
  }

  return (
    <div className="space-y-7">
      <AuthHeading title="Create your account">
        It takes a minute. You’ll confirm your email next.
      </AuthHeading>
      {error && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>
            {isUnavailableError(error)
              ? 'Can’t reach the server'
              : error.code === 'FORBIDDEN'
                ? 'Sign-up is closed'
                : 'Sign-up didn’t work'}
          </AlertTitle>
          <AlertDescription>
            {error.code === 'FORBIDDEN'
              ? 'New accounts are created by an administrator. Ask them for an invitation.'
              : error.message}
          </AlertDescription>
        </Alert>
      )}
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <FormField
          control={form.control}
          name="name"
          label="Full name"
          render={({ field, control }) => (
            <Input autoComplete="name" autoFocus {...field} {...control} />
          )}
        />
        <FormField
          control={form.control}
          name="email"
          label="Work email"
          render={({ field, control }) => (
            <Input type="email" autoComplete="email" {...field} {...control} />
          )}
        />
        <FormField
          control={form.control}
          name="password"
          label="Password"
          description="At least 8 characters."
          render={({ field, control }) => (
            <PasswordInput autoComplete="new-password" {...field} {...control} />
          )}
        />
        <Button type="submit" size="lg" className="w-full" loading={form.formState.isSubmitting}>
          Create account
        </Button>
      </form>
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link href={routes.login} className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
