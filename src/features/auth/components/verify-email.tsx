'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { CircleAlert, CircleCheck } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import type { z } from 'zod';
import { FormField } from '@/components/shared/field';
import { LoadingState } from '@/components/shared/loading-state';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { routes } from '@/constants/routes';
import { useAuth } from '@/hooks/use-auth';
import { type ApiError, isUnavailableError, normalizeApiError } from '@/lib/api/errors';
import { handleFormError } from '@/lib/forms/server-errors';
import { useResendVerificationMutation, useVerifyEmailMutation } from '../auth.api';
import { emailOnlySchema } from '../auth.schemas';
import { AuthHeading } from './auth-heading';
import { CheckInbox } from './check-inbox';

/**
 * Link from the verification email (`/verify-email?token=…`): confirms automatically. Without a
 * token, or when the link failed, it offers to send a new link.
 */
export function VerifyEmail({ token }: { token: string | undefined }) {
  const [verifyEmail] = useVerifyEmailMutation();
  const [state, setState] = useState<'verifying' | 'verified' | 'failed' | 'resend'>(
    token ? 'verifying' : 'resend',
  );
  const [error, setError] = useState<ApiError | null>(null);
  const started = useRef(false);
  const { status } = useAuth();

  const verify = useCallback(() => {
    if (!token) return;
    verifyEmail({ token })
      .unwrap()
      .then(
        () => setState('verified'),
        (caught: unknown) => {
          setError(normalizeApiError(caught));
          setState('failed');
        },
      );
  }, [token, verifyEmail]);

  useEffect(() => {
    // Tokens are single-use: never send the same one twice (React may run effects twice in dev).
    if (started.current) return;
    started.current = true;
    verify();
  }, [verify]);

  if (state === 'verifying') return <LoadingState label="Confirming your email…" />;

  if (state === 'verified') {
    const signedIn = status === 'authenticated';
    return (
      <div className="space-y-6" role="status">
        <div className="grid size-11 place-items-center rounded-xl bg-success-soft text-success">
          <CircleCheck className="size-5" aria-hidden />
        </div>
        <AuthHeading title="Email confirmed">
          {signedIn ? 'You’re all set.' : 'You can sign in now.'}
        </AuthHeading>
        <Button asChild size="lg" className="w-full">
          <Link href={signedIn ? routes.dashboard : routes.login}>
            {signedIn ? 'Go to dashboard' : 'Sign in'}
          </Link>
        </Button>
      </div>
    );
  }

  // Not the link's fault: the token is unused, so the same link can be tried again.
  if (state === 'failed' && error && (isUnavailableError(error) || error.status === 429)) {
    return (
      <div className="space-y-6">
        <AuthHeading title="Couldn’t confirm your email yet">
          {error.status === 429 ? error.message : 'Can’t reach the server. Your link still works.'}
        </AuthHeading>
        <Button
          size="lg"
          className="w-full"
          onClick={() => {
            setState('verifying');
            verify();
          }}
        >
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <AuthHeading
        title={state === 'failed' ? 'This link doesn’t work anymore' : 'Confirm your email'}
      >
        {state === 'failed'
          ? undefined
          : 'Enter your email and we’ll send a new confirmation link.'}
      </AuthHeading>
      {state === 'failed' && error && (
        <Alert variant="warning">
          <CircleAlert />
          <AlertTitle>
            {error.code === 'FORBIDDEN'
              ? 'Email confirmation is turned off'
              : 'Expired, used or incomplete'}
          </AlertTitle>
          <AlertDescription>
            {error.code === 'FORBIDDEN'
              ? 'No confirmation is needed. You can sign in.'
              : 'Confirmation links work once and only for a while. Send yourself a new one below.'}
          </AlertDescription>
        </Alert>
      )}
      {error?.code !== 'FORBIDDEN' && <ResendVerificationForm />}
    </div>
  );
}

type Values = z.input<typeof emailOnlySchema>;

export function ResendVerificationForm() {
  const [resend] = useResendVerificationMutation();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const form = useForm<Values>({
    resolver: zodResolver(emailOnlySchema),
    defaultValues: { email: '' },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await resend(values).unwrap();
      setSentTo(values.email);
    } catch (error) {
      handleFormError(form, error, 'Couldn’t send the link');
    }
  });

  if (sentTo) {
    return (
      <CheckInbox title="Link sent">
        <p>
          If <span className="font-medium text-foreground">{sentTo}</span> still needs confirming, a
          new link is in your inbox.
        </p>
      </CheckInbox>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <FormField
        control={form.control}
        name="email"
        label="Email"
        render={({ field, control }) => (
          <Input type="email" autoComplete="email" {...field} {...control} />
        )}
      />
      <Button type="submit" size="lg" className="w-full" loading={form.formState.isSubmitting}>
        Send confirmation link
      </Button>
    </form>
  );
}
