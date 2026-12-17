import { unwrapData } from '@/lib/api/base-query';
import type { Schema } from '@/lib/api/types';
import { api } from '@/store/api';

export type Role = Schema<'Role'>;
export type Permission = Schema<'Permission'>;

const LIST = { type: 'Role', id: 'LIST' } as const;

/** Roles and permissions (/roles, /permissions). System roles are read-only on the backend. */
export const rolesApi = api.injectEndpoints({
  endpoints: (build) => ({
    listRoles: build.query<Role[], void>({
      query: () => ({ url: '/roles' }),
      transformResponse: unwrapData<Role[]>,
      providesTags: (result) => [
        LIST,
        ...(result?.map((r) => ({ type: 'Role' as const, id: r.id })) ?? []),
      ],
    }),
    listPermissions: build.query<Permission[], void>({
      query: () => ({ url: '/permissions' }),
      transformResponse: unwrapData<Permission[]>,
      providesTags: ['Permission'],
    }),
    createRole: build.mutation<
      Role,
      { name: string; description?: string | null; permissions: string[] }
    >({
      query: (data) => ({ url: '/roles', method: 'POST', data }),
      transformResponse: unwrapData<Role>,
      invalidatesTags: [LIST],
    }),
    updateRole: build.mutation<Role, { id: string; name?: string; description?: string | null }>({
      query: ({ id, ...data }) => ({ url: `/roles/${id}`, method: 'PATCH', data }),
      transformResponse: unwrapData<Role>,
      invalidatesTags: (_r, _e, { id }) => [
        { type: 'Role', id },
        LIST,
        { type: 'User', id: 'LIST' },
      ],
    }),
    setRolePermissions: build.mutation<Role, { id: string; permissions: string[] }>({
      query: ({ id, permissions }) => ({
        url: `/roles/${id}/permissions`,
        method: 'PUT',
        data: { permissions },
      }),
      transformResponse: unwrapData<Role>,
      invalidatesTags: (_r, _e, { id }) => [{ type: 'Role', id }, LIST],
    }),
    deleteRole: build.mutation<void, { id: string }>({
      query: ({ id }) => ({ url: `/roles/${id}`, method: 'DELETE' }),
      invalidatesTags: [LIST],
    }),
  }),
});

export const {
  useListRolesQuery,
  useListPermissionsQuery,
  useCreateRoleMutation,
  useUpdateRoleMutation,
  useSetRolePermissionsMutation,
  useDeleteRoleMutation,
} = rolesApi;
