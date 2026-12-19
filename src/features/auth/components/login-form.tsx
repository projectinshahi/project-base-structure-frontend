'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { CircleAlert, Info, MailWarning } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import type { z } from 'zod';
import { FormField } from '@/components/shared/field';
import { PasswordInput } from '@/components/shared/password-input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { features } from '@/config/features';
import { routes } from '@/constants/routes';
import { useAuth } from '@/hooks/use-auth';
import { type ApiError, isUnavailableError, normalizeApiError } from '@/lib/api/errors';
import { applyServerErrors, toastApiError } from '@/lib/forms/server-errors';
import { useLoginMutation, useResendVerificationMutation } from '../auth.api';
import { loginSchema } from '../auth.schemas';
import { AuthHeading } from './auth-heading';

type Values = z.input<typeof loginSchema>;

const END_REASONS = {
  expired: { title: 'Your session expired', text: 'Sign in again to continue where you left off.' },
  disabled: {
    title: 'Your account is deactivated',
    text: 'Contact your administrator if you think this is a mistake.',
  },
  unverified: {
    title: 'Confirm your new email address',
    text: 'Open the link we sent to it, then sign in. If it didn’t arrive, sign in to get a new one.',
  },
  'signed-out': { title: 'You’re signed out', text: 'Sign in again whenever you’re ready.' },
} as const;

function errorAlert(error: ApiError) {
  if (isUnavailableError(error)) {
    return { title: 'Can’t reach the server', text: 'Check your connection and try again.' };
  }
  switch (error.code) {
    case 'UNAUTHENTICATED':
      return { title: 'Email or password is incorrect', text: 'Check both and try again.' };
    case 'ACCOUNT_DISABLED':
      return END_REASONS.disabled;
    case 'RATE_LIMITED':
      return { title: 'Too many attempts', text: error.message };
    default:
      return { title: 'Sign-in didn’t work', text: error.message };
  }
}

/** Sign in with email and password. A successful sign-in leaves the page via GuestGuard. */
export function LoginForm() {
  const { endReason } = useAuth();
  const [login] = useLoginMutation();
  const [resend, resendState] = useResendVerificationMutation();
  const [error, setError] = useState<ApiError | null>(null);
  const form = useForm<Values>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setError(null);
    try {
      await login(values).unwrap();
    } catch (caught) {
      const apiError = normalizeApiError(caught);
      if (!applyServerErrors(form, apiError)) setError(apiError);
      if (apiError.code === 'UNAUTHENTICATED') form.resetField('password');
    }
  });

  const resendVerification = async () => {
    try {
      await resend({ email: form.getValues('email') }).unwrap();
      toast.success('Verification email sent', {
        description: 'Open the link in it, then sign in again.',
      });
    } catch (caught) {
      toastApiError(caught, 'Couldn’t send the email');
    }
  };

  const notice = !error && endReason ? END_REASONS[endReason] : null;
  const failure = error && error.code !== 'EMAIL_NOT_VERIFIED' ? errorAlert(error) : null;

  return (
    <div className="space-y-7">
      <AuthHeading title="Sign in">Welcome back. Enter your work email to continue.</AuthHeading>

      {notice && (
        <Alert variant={endReason === 'signed-out' ? 'info' : 'warning'}>
          <Info />
          <AlertTitle>{notice.title}</AlertTitle>
          <AlertDescription>{notice.text}</AlertDescription>
        </Alert>
      )}
      {failure && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>{failure.title}</AlertTitle>
          <AlertDescription>{failure.text}</AlertDescription>
        </Alert>
      )}
      {error?.code === 'EMAIL_NOT_VERIFIED' && (
        <Alert variant="warning">
          <MailWarning />
          <AlertTitle>Confirm your email first</AlertTitle>
          <AlertDescription>
            <p>Open the link we sent to {form.getValues('email')}, then sign in.</p>
            <Button
              variant="link"
              size="xs"
              className="h-auto px-0"
              loading={resendState.isLoading}
              onClick={() => void resendVerification()}
            >
              Send a new link
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <FormField
          control={form.control}
          name="email"
          label="Email"
          render={({ field, control }) => (
            <Input type="email" autoComplete="email" autoFocus {...field} {...control} />
          )}
        />
        <div className="space-y-2">
          <FormField
            control={form.control}
            name="password"
            label="Password"
            render={({ field, control }) => (
              <PasswordInput autoComplete="current-password" {...field} {...control} />
            )}
          />
          <div className="flex justify-end">
            <Link href={routes.forgotPassword} className="text-sm text-primary hover:underline">
              Forgot password?
            </Link>
          </div>
        </div>
        <Button type="submit" size="lg" className="w-full" loading={form.formState.isSubmitting}>
          Sign in
        </Button>
      </form>

      {features.registration && (
        <p className="text-center text-sm text-muted-foreground">
          New here?{' '}
          <Link href={routes.register} className="font-medium text-primary hover:underline">
            Create an account
          </Link>
        </p>
      )}
    </div>
  );
}
