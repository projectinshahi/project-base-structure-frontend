'use client';

import { PageHeader } from '@/components/shared/page-header';
import { useAuth } from '@/hooks/use-auth';
import { AvatarCard, ProfileForm } from './profile-details';
import { AppearanceCard, ChangePasswordCard, SessionsCard } from './settings-sections';

export function ProfilePage() {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Profile" description="Your name and photo, as others see them." />
      <AvatarCard user={user} />
      <ProfileForm user={user} />
    </div>
  );
}

export function SettingsPage() {
  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Settings" description="Appearance, password and sign-in sessions." />
      <AppearanceCard />
      <ChangePasswordCard />
      <SessionsCard />
    </div>
  );
}
