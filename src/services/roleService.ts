import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export interface Role {
  id: string;
  name: string;
  description: string;
  active: boolean;
  permissions: Permission[];
}

export interface Permission {
  id: string;
  name: string;
  description: string;
  category: string;
}

export interface RoleListResponse {
  content: Role[];
  page: {
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
  };
}

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export const roleApi = createApi({
  reducerPath: 'roleApi',
  baseQuery: fetchBaseQuery({
    baseUrl: `${baseUrl}/roles`,
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('token');
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['Role'],
  endpoints: (builder) => ({
    getRoles: builder.query<any, { 
      page?: number; 
      limit?: number;
      search?: string;
      status?: string;
    }>({
      query: (params) => ({
        url: '',
        params: {
          page: params.page || 0,
          limit: params.limit || 100, // Get all roles for dropdown
          ...(params.search && { search: params.search }),
          status: params.status || 'all',
        },
      }),
      transformResponse: (response: any) => {
        return response; // Return the raw response to match backend structure
      },
      providesTags: ['Role'],
    }),
    
    getRoleById: builder.query<Role, string>({
      query: (id) => `/${id}`,
      providesTags: (result, error, id) => [{ type: 'Role', id }],
    }),
    
    createRole: builder.mutation<Role, Partial<Role>>({
      query: (role) => ({
        url: '',
        method: 'POST',
        body: role,
      }),
      invalidatesTags: ['Role'],
    }),
    
    updateRole: builder.mutation<Role, { id: string; role: Partial<Role> }>({
      query: ({ id, role }) => ({
        url: `/${id}`,
        method: 'PUT',
        body: role,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Role', id },
        'Role',
      ],
    }),
    
    deleteRole: builder.mutation<void, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'Role', id },
        'Role',
      ],
    }),
  }),
});

export const {
  useGetRolesQuery,
  useGetRoleByIdQuery,
  useCreateRoleMutation,
  useUpdateRoleMutation,
  useDeleteRoleMutation,
} = roleApi;

export default roleApi;
