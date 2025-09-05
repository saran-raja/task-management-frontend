import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { EndpointBuilder } from '@reduxjs/toolkit/dist/query/endpointDefinitions';

// Types
export interface Role {
  id: string;
  name: string;
}

export interface User {
  guuid: string;
  createdDate: string;
  modifiedDate: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  lastLogin: string;
  roles: Role[];
  status: string;
}

export interface UserListResponse {
  content: User[];
  page: {
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
  };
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

// Create the API instance
// Custom fetch function
const baseQueryWithLogging = async (args: any, api: any, extraOptions: any) => {
  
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
};

export const userApi = createApi({
  reducerPath: 'userApi',
  baseQuery: baseQueryWithLogging,
  tagTypes: ['User'],
  endpoints: (builder) => ({
    getUsers: builder.query<any, { 
      page?: number; 
      size?: number;
      search?: string;
    }>({
      query: (params) => ({
        url: '',
        params: {
          page: params.page || 0,
          size: params.size || 10,
          ...(params.search && { search: params.search }),
        },
      }),
      transformResponse: (response: any) => {
        console.log('Raw API Response:', response);
        return response;
      },
      providesTags: (result) => {
        const tags: Array<{ type: 'User'; id: string }> = [{ type: 'User', id: 'LIST' }];
        
        if (result?.data?.content?.length) {
          result.data.content.forEach((user: any) => {
            if (user.guuid) {
              tags.push({ type: 'User', id: user.guuid });
            }
          }); 
        }
        
        return tags;
      },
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
      invalidatesTags: [{ type: 'User', id: 'LIST' }],
    }),
    
    updateUser: builder.mutation<User, { id: string; user: Partial<UserRequest> }>({
      query: ({ id, user }) => ({
        url: `/${id}`,
        method: 'PUT',
        body: user,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'User', id },
        { type: 'User', id: 'LIST' },
      ],
    }),
    
    deleteUser: builder.mutation<void, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'User', id },
        { type: 'User', id: 'LIST' },
      ],
    }),
    
    getCurrentUser: builder.query<User, void>({
      query: () => '/me',
      providesTags: ['User'],
    }),
  }),
});

// Export hooks for usage in components
export const {
  useGetUsersQuery,
  useGetUserByIdQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useGetCurrentUserQuery,
} = userApi;

// Export the API instance
export default userApi;
