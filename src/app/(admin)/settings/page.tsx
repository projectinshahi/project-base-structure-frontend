import type { Metadata } from 'next';
import { SettingsPage } from '@/features/account/components/account-pages';

export const metadata: Metadata = { title: 'Settings' };

export default function Page() {
  return <SettingsPage />;
}
