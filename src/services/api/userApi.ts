import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// Types
export interface User {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  enabled: boolean;
  avatarUrl?: string;
}

export interface UserListParams {
  page?: number;
  size?: number;
  tenantId?: string;
  [key: string]: any; // Allow other query parameters
}

export interface UserListResponse {
  content: User[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

export interface UserRequest {
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  password?: string;
  role: string;
  enabled: boolean;
}

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export const userApi = createApi({
  reducerPath: 'userApi',
  baseQuery: async (args, api, extraOptions) => {
    const result = await fetchBaseQuery({
      baseUrl: `${baseUrl}/users`,
      prepareHeaders: (headers) => {
        const token = localStorage.getItem('token');
        if (token) {
          headers.set('Authorization', `Bearer ${token}`);
        }
        return headers;
      },
    })(args, api, extraOptions);


    return result;
  },
  tagTypes: ['User'],
  endpoints: (builder) => ({
    getUserProfile: builder.query<any, { username: string }>({
      query: ({ username }) => ({
        url: `/profile`,
        params: { username },
      }),
      providesTags: ['User'],
    }),
    getUsers: builder.query<UserListResponse, UserListParams>({
      query: (params = {}) => {
        const { page = 0, size = 10, tenantId, ...restParams } = params;
        const queryParams: Record<string, any> = { page, size, ...restParams };
        
        // Only include tenantId if it's provided
        if (tenantId) {
          queryParams.tenantId = tenantId;
        }
        
        return {
          url: '',
          params: queryParams,
        };
      },
      transformResponse: (response: any) => {
        // Handle backend shape: { data: { content: [...], page: {...} }, ... }
        if (response && response.data && response.data.content && response.data.page) {
          return {
            content: response.data.content,
            totalElements: response.data.page.totalElements,
            totalPages: response.data.page.totalPages,
            size: response.data.page.size,
            number: response.data.page.number,
          };
        }
        // Fallback for other shapes (legacy or flat)
        if (response && response.content) {
          return response;
        }
        return response;
      },
      providesTags: ['User'],
    }),
    getUserById: builder.query<User, string>({
      query: (id) => `/${id}`,
      providesTags: (result, error, id) => [{ type: 'User', id }],
    }),
    createUser: builder.mutation<User, UserRequest>({
      query: (user) => ({
        url: '',
        method: 'POST',
        body: user,
      }),
      invalidatesTags: ['User'],
    }),
    updateUser: builder.mutation<User, { id: string; user: Partial<UserRequest> }>({
      query: ({ id, user }) => ({
        url: `/${id}`,
        method: 'PUT',
        body: user,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'User', id }],
    }),
    deleteUser: builder.mutation<void, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['User'],
    }),
  }),
});

export const {
  useGetUserProfileQuery,
  useGetUsersQuery,
  useGetUserByIdQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
} = userApi;
