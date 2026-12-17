import type { Metadata } from 'next';
import { RequirePermission } from '@/components/auth/can';
import { UsersPage } from '@/features/users/components/users-page';

export const metadata: Metadata = { title: 'Users' };

export default function Page() {
  return (
    <RequirePermission permission="users:read">
      <UsersPage />
    </RequirePermission>
  );
}
