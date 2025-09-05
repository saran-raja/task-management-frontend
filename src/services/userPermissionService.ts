import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

interface UserPermissionsResponse {
  success: boolean;
  status: number;
  message: string;
  data: {
    userId: string;
    username: string;
    roles: string[];
    permissions: string[];
  };
  error?: {
    errorCode: string;
  };
}

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export const userPermissionApi = createApi({
  reducerPath: 'userPermissionApi',
  baseQuery: fetchBaseQuery({
    baseUrl: `${baseUrl}/users`,
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('token');
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['UserPermissions'],
  endpoints: (builder) => ({
    getCurrentUserPermissions: builder.query<UserPermissionsResponse, void>({
      query: () => '/me/permissions',
      providesTags: ['UserPermissions'],
    }),
  }),
});

export const {
  useGetCurrentUserPermissionsQuery,
} = userPermissionApi;

export default userPermissionApi;
