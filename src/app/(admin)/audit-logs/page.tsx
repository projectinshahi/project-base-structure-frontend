import type { Metadata } from 'next';
import { RequirePermission } from '@/components/auth/can';
import { AuditLogsPage } from '@/features/audit-logs/components/audit-logs-page';

export const metadata: Metadata = { title: 'Audit log' };

export default function Page() {
  return (
    <RequirePermission permission="audit:read">
      <AuditLogsPage />
    </RequirePermission>
  );
}
