import type { Metadata } from 'next';
import { ResetPasswordForm } from '@/features/auth/components/reset-password-form';

export const metadata: Metadata = {
  title: 'Choose a new password',
  // The token is in the URL: keep it out of other sites' Referer headers and search indexes.
  referrer: 'no-referrer',
  robots: { index: false },
};

/** Opened from the reset email: works whether or not someone is signed in. */
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  return <ResetPasswordForm token={typeof token === 'string' ? token : undefined} />;
}
