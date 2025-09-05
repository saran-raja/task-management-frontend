import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// Types
export interface User {
  permissions?: string[]; // Added for permission-based access control
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  roles: string[];
  enabled: boolean;
  avatarUrl?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  status: number;
  message: string;
  data: {
    accessToken: string;
    refreshToken: string;
    username: string;
    roles: string[];
    tokenType: string | null;
  };
  error: {
    errorCode: string;
  };
}

export interface RegisterRequest {
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  password: string;
}

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({
    baseUrl: `${baseUrl}/auth`,
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('token');
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: (credentials) => ({
        url: '/login',
        method: 'POST',
        body: credentials,
      }),
    }),
    register: builder.mutation<User, RegisterRequest>({
      query: (userData) => ({
        url: '/register',
        method: 'POST',
        body: userData,
      }),
    }),
    getCurrentUser: builder.query<any, void>({
      query: () => ({
        url: `${baseUrl.replace(/\/auth$/, '')}/users/me`,
        method: 'GET',
      }),
      transformResponse: (response: any) => {
        // The backend returns { user, roles, permissions }
        // Flatten roles/permissions into the user object for frontend usage
        if (response && response.data) {
          const { user, roles, permissions } = response.data;
          return {
            ...user,
            roles: Array.isArray(roles) ? roles : [],
            permissions: Array.isArray(permissions)
              ? permissions.map((p: any) => p.name)
              : [],
          };
        }
        return response;
      },
    }),
    refreshToken: builder.mutation<{ token: string }, void>({
      query: () => ({
        url: '/refresh-token',
        method: 'POST',
      }),
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useGetCurrentUserQuery,
  useRefreshTokenMutation,
} = authApi;
