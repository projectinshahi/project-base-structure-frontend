import { unwrapData } from '@/lib/api/base-query';
import type { ApiPaginated, ListQuery, Schema } from '@/lib/api/types';
import { api } from '@/store/api';

export type User = Schema<'User'>;
export type UserStatus = User['status'];
type Message = Schema<'Message'>;

export interface CreateUserInput {
  name: string;
  email: string;
  /** Omit to email an invitation link instead. */
  password?: string;
  roleIds?: string[];
  status?: UserStatus;
  emailVerified?: boolean;
}

const LIST = { type: 'User', id: 'LIST' } as const;

/** User administration (/users). Every endpoint is permission-checked by the backend. */
export const usersApi = api.injectEndpoints({
  endpoints: (build) => ({
    listUsers: build.query<ApiPaginated<User>, ListQuery>({
      query: (params) => ({ url: '/users', params }),
      providesTags: (result) => [
        LIST,
        ...(result?.data.map((u) => ({ type: 'User' as const, id: u.id })) ?? []),
      ],
    }),
    createUser: build.mutation<User, CreateUserInput>({
      query: (data) => ({ url: '/users', method: 'POST', data }),
      transformResponse: unwrapData<User>,
      invalidatesTags: [LIST, { type: 'Role', id: 'LIST' }], // roles show a user count
    }),
    updateUser: build.mutation<User, { id: string; name?: string; email?: string }>({
      query: ({ id, ...data }) => ({ url: `/users/${id}`, method: 'PATCH', data }),
      transformResponse: unwrapData<User>,
      invalidatesTags: (_r, _e, { id }) => [{ type: 'User', id }, LIST],
    }),
    setUserStatus: build.mutation<User, { id: string; status: UserStatus }>({
      query: ({ id, status }) => ({
        url: `/users/${id}/status`,
        method: 'PATCH',
        data: { status },
      }),
      transformResponse: unwrapData<User>,
      invalidatesTags: (_r, _e, { id }) => [{ type: 'User', id }, LIST],
    }),
    setUserRoles: build.mutation<User, { id: string; roleIds: string[] }>({
      query: ({ id, roleIds }) => ({ url: `/users/${id}/roles`, method: 'PUT', data: { roleIds } }),
      transformResponse: unwrapData<User>,
      invalidatesTags: (_r, _e, { id }) => [
        { type: 'User', id },
        LIST,
        { type: 'Role', id: 'LIST' },
      ],
    }),
    sendPasswordReset: build.mutation<Message, { id: string }>({
      query: ({ id }) => ({ url: `/users/${id}/password-reset`, method: 'POST', data: {} }),
      transformResponse: unwrapData<Message>,
    }),
  }),
});

export const {
  useListUsersQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useSetUserStatusMutation,
  useSetUserRolesMutation,
  useSendPasswordResetMutation,
} = usersApi;
