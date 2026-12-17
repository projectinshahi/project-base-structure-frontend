'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { FormField } from '@/components/shared/field';
import { ImageUpload } from '@/components/shared/image-upload';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useUnsavedChanges } from '@/hooks/use-unsaved-changes';
import { apiAssetUrl } from '@/lib/api/asset-url';
import type { SessionUser } from '@/lib/auth/session';
import { initials } from '@/lib/format';
import { handleFormError, toastApiError } from '@/lib/forms/server-errors';
import { nameSchema } from '@/validation/common';
import {
  useRemoveAvatarMutation,
  useUpdateProfileMutation,
  useUploadAvatarMutation,
} from '../account.api';

/** Same limit as the backend default (AVATAR_MAX_SIZE_MB); the backend checks again. */
const AVATAR_MAX_BYTES = 2 * 1024 * 1024;

export function AvatarCard({ user }: { user: SessionUser }) {
  const [upload] = useUploadAvatarMutation();
  const [remove, removeState] = useRemoveAvatarMutation();
  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile photo</CardTitle>
        <CardDescription>Shown next to your name across the workspace.</CardDescription>
      </CardHeader>
      <CardContent>
        <ImageUpload
          label="Profile photo"
          shape="circle"
          value={apiAssetUrl(user.avatarUrl)}
          accept="image/png,image/jpeg,image/webp"
          maxSize={AVATAR_MAX_BYTES}
          hint="PNG, JPG or WebP, up to 2 MB."
          busy={removeState.isLoading}
          fallback={
            <span className="font-display text-2xl font-semibold text-primary">
              {initials(user.name)}
            </span>
          }
          onFileSelect={(file) =>
            upload(file)
              .unwrap()
              .then(
                () => toast.success('Profile photo updated'),
                (error: unknown) => toastApiError(error, 'Couldn’t upload the photo'),
              )
          }
          onRemove={() =>
            remove()
              .unwrap()
              .then(
                () => toast.success('Profile photo removed'),
                (error: unknown) => toastApiError(error, 'Couldn’t remove the photo'),
              )
          }
        />
      </CardContent>
    </Card>
  );
}

const schema = z.object({ name: nameSchema });

export function ProfileForm({ user }: { user: SessionUser }) {
  const [updateProfile] = useUpdateProfileMutation();
  const form = useForm<z.input<typeof schema>>({
    resolver: zodResolver(schema),
    values: { name: user.name },
  });
  useUnsavedChanges(form.formState.isDirty);

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await updateProfile(values).unwrap();
      toast.success('Profile saved');
    } catch (error) {
      handleFormError(form, error, 'Couldn’t save your profile');
    }
  });

  return (
    <Card>
      <form onSubmit={onSubmit} noValidate className="contents">
        <CardHeader>
          <CardTitle>Details</CardTitle>
          <CardDescription>How you appear to others.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 sm:max-w-md">
          <FormField
            control={form.control}
            name="name"
            label="Full name"
            required
            render={({ field, control }) => <Input autoComplete="name" {...field} {...control} />}
          />
          <div className="grid gap-2">
            <Label htmlFor="profile-email">Email</Label>
            <div className="flex items-center gap-2">
              <Input id="profile-email" value={user.email} readOnly disabled className="flex-1" />
              <Badge variant={user.emailVerified ? 'success' : 'warning'}>
                {user.emailVerified ? 'Verified' : 'Not verified'}
              </Badge>
            </div>
            <p className="text-[0.8125rem] text-muted-foreground">
              An administrator can change your email address.
            </p>
          </div>
          <div className="grid gap-2">
            <p className="text-sm font-medium">Roles</p>
            <div className="flex flex-wrap gap-1.5">
              {user.roles.length ? (
                user.roles.map((role) => (
                  <Badge key={role} variant="secondary">
                    {role}
                  </Badge>
                ))
              ) : (
                <span className="text-sm text-muted-foreground">No roles</span>
              )}
            </div>
          </div>
        </CardContent>
        <CardFooter className="justify-end gap-2 border-t">
          <Button
            type="button"
            variant="ghost"
            disabled={!form.formState.isDirty || form.formState.isSubmitting}
            onClick={() => form.reset()}
          >
            Discard
          </Button>
          <Button
            type="submit"
            loading={form.formState.isSubmitting}
            disabled={!form.formState.isDirty}
          >
            Save changes
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
