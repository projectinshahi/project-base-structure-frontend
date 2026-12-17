import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { GuestGuard } from '@/components/auth/auth-guard';
import { features } from '@/config/features';
import { RegisterForm } from '@/features/auth/components/register-form';

export const metadata: Metadata = { title: 'Create an account' };

export default function Page() {
  if (!features.registration) notFound();
  return (
    <GuestGuard>
      <RegisterForm />
    </GuestGuard>
  );
}
