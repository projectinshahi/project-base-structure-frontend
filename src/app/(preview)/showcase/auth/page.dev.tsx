import type { Metadata } from 'next';
import { AuthLayout } from '@/components/layouts/auth/auth-layout';
import { AuthPreview } from '@/features/showcase/components/auth-preview';

// *.dev.tsx: compiled only by `next dev` (see pageExtensions in next.config.ts).
export const metadata: Metadata = { title: 'Auth layout preview', robots: { index: false } };

export default function Page() {
  return (
    <AuthLayout>
      <AuthPreview />
    </AuthLayout>
  );
}
