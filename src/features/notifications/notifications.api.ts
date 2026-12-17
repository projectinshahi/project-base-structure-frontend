import { unwrapData } from '@/lib/api/base-query';
import type { ApiPaginated, ListQuery, Schema } from '@/lib/api/types';
import { api } from '@/store/api';

export type Notification = Schema<'Notification'>;

const LIST = { type: 'Notification', id: 'LIST' } as const;
const COUNT = { type: 'Notification', id: 'COUNT' } as const;

/** The signed-in user's notifications (always scoped to them by the backend). */
export const notificationsApi = api.injectEndpoints({
  endpoints: (build) => ({
    listNotifications: build.query<ApiPaginated<Notification>, ListQuery>({
      query: (params) => ({ url: '/notifications', params }),
      providesTags: [LIST],
    }),
    unreadNotificationCount: build.query<number, void>({
      query: () => ({ url: '/notifications/unread-count' }),
      transformResponse: (response: { data: { count: number } }) => response.data.count,
      providesTags: [COUNT],
    }),
    markNotificationRead: build.mutation<Notification, { id: string }>({
      query: ({ id }) => ({ url: `/notifications/${id}/read`, method: 'PATCH', data: {} }),
      transformResponse: unwrapData<Notification>,
      invalidatesTags: [LIST, COUNT],
    }),
    markAllNotificationsRead: build.mutation<number, void>({
      query: () => ({ url: '/notifications/read-all', method: 'POST', data: {} }),
      transformResponse: (response: { data: { updated: number } }) => response.data.updated,
      invalidatesTags: [LIST, COUNT],
    }),
  }),
});

export const {
  useListNotificationsQuery,
  useUnreadNotificationCountQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
} = notificationsApi;
