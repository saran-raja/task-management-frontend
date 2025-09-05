import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  relatedEntityType?: 'TASK' | 'PROJECT' | 'TEAM' | 'COMMENT';
  relatedEntityId?: string;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationPreferences {
  emailEnabled: boolean;
  pushEnabled: boolean;
  inAppEnabled: boolean;
  digestFrequency: 'IMMEDIATE' | 'DAILY' | 'WEEKLY';
  mutedUntil?: string;
}

export interface CreateNotificationRequest {
  userId: string;
  title: string;
  message: string;
  type: string;
  relatedEntityType?: 'TASK' | 'PROJECT' | 'TEAM' | 'COMMENT';
  relatedEntityId?: string;
}

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const notificationApi = createApi({
  reducerPath: 'notificationApi',
  baseQuery: fetchBaseQuery({
    baseUrl: baseUrl,
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('token');
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      headers.set('Content-Type', 'application/json');
      return headers;
    },
  }),
  tagTypes: ['Notification', 'NotificationPreferences'],
  endpoints: (builder) => ({
    // List notifications
    getNotifications: builder.query<Notification[], { unreadOnly?: boolean; limit?: number }>({
      query: ({ unreadOnly, limit }) => {
        const params = new URLSearchParams();
        if (unreadOnly) params.append('unreadOnly', 'true');
        if (limit) params.append('limit', limit.toString());
        
        return {
          url: `/notifications?${params.toString()}`,
        };
      },
      transformResponse: (response: any) => response?.data || response || [],
      providesTags: ['Notification'],
    }),

    // Get single notification
    getNotification: builder.query<Notification, string>({
      query: (id) => `/notifications/${id}`,
      transformResponse: (response: any) => response?.data || response,
      providesTags: (result, error, id) => [{ type: 'Notification', id }],
    }),

    // Create notification
    createNotification: builder.mutation<Notification, CreateNotificationRequest>({
      query: (notification) => ({
        url: '/notifications',
        method: 'POST',
        body: notification,
      }),
      invalidatesTags: ['Notification'],
    }),

    // Mark notification as read
    markNotificationAsRead: builder.mutation<void, string>({
      query: (id) => ({
        url: `/notifications/${id}/read`,
        method: 'POST',
      }),
      invalidatesTags: ['Notification'],
    }),

    // Mark all notifications as read
    markAllNotificationsAsRead: builder.mutation<void, void>({
      query: () => ({
        url: '/notifications/mark-all-read',
        method: 'POST',
      }),
      invalidatesTags: ['Notification'],
    }),

    // Get notification preferences
    getNotificationPreferences: builder.query<NotificationPreferences, void>({
      query: () => '/notifications/preferences',
      transformResponse: (response: any) => response?.data || response,
      providesTags: ['NotificationPreferences'],
    }),

    // Update notification preferences
    updateNotificationPreferences: builder.mutation<NotificationPreferences, Partial<NotificationPreferences>>({
      query: (preferences) => ({
        url: '/notifications/preferences',
        method: 'POST',
        body: preferences,
      }),
      invalidatesTags: ['NotificationPreferences'],
    }),

    // Get unread count
    getUnreadNotificationCount: builder.query<{ count: number }, void>({
      query: () => '/notifications/unread/count',
      transformResponse: (response: any) => response?.data || response || { count: 0 },
      providesTags: ['Notification'],
    }),

    // Delete notification
    deleteNotification: builder.mutation<void, string>({
      query: (id) => ({
        url: `/notifications/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Notification'],
    }),

    // Delete all notifications
    deleteAllNotifications: builder.mutation<void, { readOnly?: boolean }>({
      query: ({ readOnly }) => {
        const params = readOnly ? '?readOnly=true' : '';
        return {
          url: `/notifications${params}`,
          method: 'DELETE',
        };
      },
      invalidatesTags: ['Notification'],
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useGetNotificationQuery,
  useCreateNotificationMutation,
  useMarkNotificationAsReadMutation,
  useMarkAllNotificationsAsReadMutation,
  useGetNotificationPreferencesQuery,
  useUpdateNotificationPreferencesMutation,
  useGetUnreadNotificationCountQuery,
  useDeleteNotificationMutation,
  useDeleteAllNotificationsMutation,
} = notificationApi;
