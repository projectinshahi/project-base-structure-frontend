'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type { z } from 'zod';
import { FormField } from '@/components/shared/field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { routes } from '@/constants/routes';
import { handleFormError } from '@/lib/forms/server-errors';
import { useForgotPasswordMutation } from '../auth.api';
import { emailOnlySchema } from '../auth.schemas';
import { AuthHeading } from './auth-heading';
import { CheckInbox } from './check-inbox';

type Values = z.input<typeof emailOnlySchema>;

export function ForgotPasswordForm() {
  const [forgotPassword] = useForgotPasswordMutation();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const form = useForm<Values>({
    resolver: zodResolver(emailOnlySchema),
    defaultValues: { email: '' },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await forgotPassword(values).unwrap();
      setSentTo(values.email);
    } catch (error) {
      handleFormError(form, error, 'Couldn’t send the link');
    }
  });

  if (sentTo) {
    return (
      <CheckInbox>
        <p>
          If an account exists for <span className="font-medium text-foreground">{sentTo}</span>, a
          link to choose a new password is on its way. It works once and expires soon.
        </p>
      </CheckInbox>
    );
  }

  return (
    <div className="space-y-7">
      <AuthHeading title="Reset your password">
        Enter your email and we’ll send you a link to choose a new one.
      </AuthHeading>
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <FormField
          control={form.control}
          name="email"
          label="Email"
          render={({ field, control }) => (
            <Input type="email" autoComplete="email" autoFocus {...field} {...control} />
          )}
        />
        <Button type="submit" size="lg" className="w-full" loading={form.formState.isSubmitting}>
          Send reset link
        </Button>
      </form>
      <p className="text-center text-sm text-muted-foreground">
        Remembered it?{' '}
        <Link href={routes.login} className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
