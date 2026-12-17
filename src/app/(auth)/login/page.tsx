import type { Metadata } from 'next';
import { GuestGuard } from '@/components/auth/auth-guard';
import { LoginForm } from '@/features/auth/components/login-form';

export const metadata: Metadata = { title: 'Sign in' };

export default function Page() {
  return (
    <GuestGuard>
      <LoginForm />
    </GuestGuard>
  );
}
