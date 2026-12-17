import type { Metadata } from 'next';
import { RequirePermission } from '@/components/auth/can';
import { RolesPage } from '@/features/roles/components/roles-page';

export const metadata: Metadata = { title: 'Roles & permissions' };

export default function Page() {
  return (
    <RequirePermission permission="roles:read">
      <RolesPage />
    </RequirePermission>
  );
}
