import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// Types
export interface Permission {
  id: string;
  name: string;
  description: string;
  category: string;
  resource: string;
  action: string;
}

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: Permission[];
  createdAt: string;
  updatedAt: string;
  isSystemRole: boolean;
  active: boolean;
}

export interface RoleRequest {
  name: string;
  description: string;
  permissions: string[];
}

export interface RoleListResponse {
  success: boolean;
  status: number;
  message: string;
  data: {
    content: Role[];
    page: {
      size: number;
      number: number;
      totalElements: number;
      totalPages: number;
    };
  };
}

export interface PermissionsResponse {
  success: boolean;
  status: number;
  message: string;
  data: {
    categories: Record<string, string>;
    categorizedPermissions: Record<string, Permission[]>;
  };
}

export const rolesApi = createApi({
  reducerPath: 'rolesApi',
  baseQuery: fetchBaseQuery({
    baseUrl: `${import.meta.env.VITE_API_URL || 'http://localhost:8080/api'}/roles`,
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('token');
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    }
  }),
  tagTypes: ['Role', 'Permission'],
  endpoints: (builder) => ({
    // Get all roles with pagination
    getRoles: builder.query<RoleListResponse, {
      page?: number;
      limit?: number;
      search?: string;
      status?: string;
    }>({
      query: ({ page = 0, limit = 10, search, status = 'all' }) => ({
        url: '',
        params: { page, limit, search, status },
      }),
      providesTags: ['Role'],
    }),

    // Get role by ID
    getRoleById: builder.query<{ success: boolean; status: number; message: string; data: Role }, string>({
      query: (id) => `/${id}`,
      providesTags: (result, error, id) => [{ type: 'Role', id }],
    }),

    // Get all permissions
    getAllPermissions: builder.query<PermissionsResponse, void>({
      query: () => '/permissions',
      providesTags: ['Permission'],
    }),

    // Create new role
    createRole: builder.mutation<{ success: boolean; status: number; message: string; data: Role }, RoleRequest>({
      query: (role) => ({
        url: '',
        method: 'POST',
        body: role,
      }),
      invalidatesTags: ['Role'],
    }),

    // Update role
    updateRole: builder.mutation<{ success: boolean; status: number; message: string; data: Role }, { id: string; role: RoleRequest }>({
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

    // Delete role
    deleteRole: builder.mutation<void, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Role'],
    }),

    // Update role permissions
    updateRolePermissions: builder.mutation<{ success: boolean; status: number; message: string; data: Role }, { id: string; permissions: string[] }>({
      query: ({ id, permissions }) => ({
        url: `/${id}/permissions`,
        method: 'PUT',
        body: permissions,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Role', id },
        'Role',
        'Permission',
      ],
    }),
  }),
});

// Export hooks
export const {
  useGetRolesQuery,
  useGetRoleByIdQuery,
  useGetAllPermissionsQuery,
  useCreateRoleMutation,
  useUpdateRoleMutation,
  useDeleteRoleMutation,
  useUpdateRolePermissionsMutation,
} = rolesApi;
