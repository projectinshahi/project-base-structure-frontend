import type { Metadata } from 'next';
import { VerifyEmail } from '@/features/auth/components/verify-email';

export const metadata: Metadata = {
  title: 'Confirm your email',
  referrer: 'no-referrer',
  robots: { index: false },
};

/** Opened from the verification email: works whether or not someone is signed in. */
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  return <VerifyEmail token={typeof token === 'string' ? token : undefined} />;
}
