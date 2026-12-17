import { unwrapData } from '@/lib/api/base-query';
import type { Schema } from '@/lib/api/types';
import { type SessionUser, updateSessionUser } from '@/lib/auth/session';
import { api } from '@/store/api';

type CurrentUser = Schema<'CurrentUser'>;

async function syncSessionUser(queryFulfilled: Promise<{ data: SessionUser }>) {
  const { data } = await queryFulfilled.catch(() => ({ data: null }));
  if (data) updateSessionUser(data);
}

/** The signed-in user's own profile (PATCH /users/me, avatar). */
export const accountApi = api.injectEndpoints({
  endpoints: (build) => ({
    updateProfile: build.mutation<CurrentUser, { name: string }>({
      query: (data) => ({ url: '/users/me', method: 'PATCH', data }),
      transformResponse: unwrapData<CurrentUser>,
      onQueryStarted: (_arg, { queryFulfilled }) => syncSessionUser(queryFulfilled),
    }),
    uploadAvatar: build.mutation<CurrentUser, File>({
      query: (file) => {
        const data = new FormData();
        data.append('file', file);
        return { url: '/users/me/avatar', method: 'PUT', data };
      },
      transformResponse: unwrapData<CurrentUser>,
      onQueryStarted: (_arg, { queryFulfilled }) => syncSessionUser(queryFulfilled),
    }),
    removeAvatar: build.mutation<CurrentUser, void>({
      query: () => ({ url: '/users/me/avatar', method: 'DELETE' }),
      transformResponse: unwrapData<CurrentUser>,
      onQueryStarted: (_arg, { queryFulfilled }) => syncSessionUser(queryFulfilled),
    }),
  }),
});

export const { useUpdateProfileMutation, useUploadAvatarMutation, useRemoveAvatarMutation } =
  accountApi;
