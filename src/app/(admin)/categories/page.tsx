import type { Metadata } from 'next';
import { RequirePermission } from '@/components/auth/can';
import { CategoriesPage } from '@/features/categories/components/categories-page';

export const metadata: Metadata = { title: 'Categories' };

export default function Page() {
  return (
    <RequirePermission permission="categories:read">
      <CategoriesPage />
    </RequirePermission>
  );
}
