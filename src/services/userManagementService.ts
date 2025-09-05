import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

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
  resource: string;
  action: string;
}

export interface User {
  guuid: string;
  createdDate: string;
  modifiedDate: string;
  email: string;
  username: string;
  password: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string;
  lastLogin?: string;
  roles: Role[];
  status: 'ACTIVE' | 'SUSPENDED' | 'DELETED';
}

export interface CreateUserRequest {
  username: string;
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  role: 'ADMIN' | 'USER';
  status?: 'ACTIVE' | 'INACTIVE' | 'PENDING';
  timezone?: string;
  locale?: string;
  profileImageUrl?: string;
  department?: string;
  title?: string;
  phoneNumber?: string;
  sendWelcomeEmail?: boolean;
}

export interface UpdateUserRequest {
  username?: string;
  email?: string;
  password?: string;
  firstName?: string;
  lastName?: string;
  role?: 'ADMIN' | 'USER';
  status?: 'ACTIVE' | 'INACTIVE' | 'PENDING';
  timezone?: string;
  locale?: string;
  profileImageUrl?: string;
  department?: string;
  title?: string;
  phoneNumber?: string;
  forcePasswordChange?: boolean;
}

export interface PageInfo {
  size: number;
  number: number;
  totalElements: number;
  totalPages: number;
}

export interface UserListResponse {
  success: boolean;
  status: number;
  message: string;
  data: {
    content: User[];
    page: PageInfo;
  };
  error: {
    errorCode: string;
  };
}

export interface UserActivity {
  id: string;
  userId: string;
  type: string;
  description: string;
  entityType?: string;
  entityId?: string;
  timestamp: string;
  metadata?: Record<string, any>;
}

export interface UserStatistics {
  userId: string;
  tasksCompleted: number;
  tasksAssigned: number;
  projectsInvolved: number;
  teamsJoined: number;
  averageTaskCompletionTime: number;
  productivityScore: number;
  lastActivity: string;
}

export interface ImportJob {
  id: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  totalRecords: number;
  processedRecords: number;
  successfulRecords: number;
  failedRecords: number;
  errors: string[];
  startedAt: string;
  completedAt?: string;
}

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const userManagementApi = createApi({
  reducerPath: 'userManagementApi',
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
  tagTypes: ['User', 'UserActivity', 'UserStatistics', 'ImportJob'],
  endpoints: (builder) => ({
    // List users (admin only)
    getUsers: builder.query<UserListResponse, {
      page?: number;
      size?: number;
      q?: string;
      role?: 'ADMIN' | 'USER';
      status?: 'ACTIVE' | 'INACTIVE' | 'PENDING';
      sort?: string;
      includeDeleted?: boolean;
    }>({
      query: ({ page = 0, size = 20, q, role, status, sort, includeDeleted = false }) => {
        const params = new URLSearchParams();
        params.append('page', page.toString());
        params.append('size', size.toString());
        if (q) params.append('q', q);
        if (role) params.append('role', role);
        if (status) params.append('status', status);
        if (sort) params.append('sort', sort);
        if (includeDeleted) params.append('includeDeleted', 'true');
        
        return `/users?${params.toString()}`;
      },
      transformResponse: (response: any): UserListResponse => {
        return response;
      },
      providesTags: ['User'],
    }),

    // Get user by ID (admin only)
    getUserById: builder.query<User, {
      id: string;
      includeTeams?: boolean;
      includeProjects?: boolean;
      includeStats?: boolean;
    }>({
      query: ({ id, includeTeams = true, includeProjects = true, includeStats = true }) => {
        const params = new URLSearchParams();
        params.append('includeTeams', includeTeams.toString());
        params.append('includeProjects', includeProjects.toString());
        params.append('includeStats', includeStats.toString());
        
        return `/users/${id}?${params.toString()}`;
      },
      transformResponse: (response: any) => response?.data || response,
      providesTags: (result, error, { id }) => [{ type: 'User', id }],
    }),

    // Create user (admin only)
    createUser: builder.mutation<User, CreateUserRequest>({
      query: (user) => ({
        url: '/users',
        method: 'POST',
        body: user,
      }),
      invalidatesTags: ['User'],
    }),

    // Update user (admin only)
    updateUser: builder.mutation<User, { id: string; updates: UpdateUserRequest }>({
      query: ({ id, updates }) => ({
        url: `/users/${id}`,
        method: 'PUT',
        body: updates,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'User', id },
        'User',
      ],
    }),

    // Delete user (admin only)
    deleteUser: builder.mutation<void, {
      id: string;
      transferOwnedResourcesTo?: string;
      notifyUser?: boolean;
      deletePermanently?: boolean;
    }>({
      query: ({ id, transferOwnedResourcesTo, notifyUser = true, deletePermanently = false }) => {
        const params = new URLSearchParams();
        if (transferOwnedResourcesTo) params.append('transferOwnedResourcesTo', transferOwnedResourcesTo);
        params.append('notifyUser', notifyUser.toString());
        params.append('deletePermanently', deletePermanently.toString());
        
        return {
          url: `/users/${id}?${params.toString()}`,
          method: 'DELETE',
        };
      },
      invalidatesTags: ['User'],
    }),

    // Get user activity (admin only)
    getUserActivity: builder.query<{
      content: UserActivity[];
      totalElements: number;
      totalPages: number;
      size: number;
      number: number;
    }, {
      id: string;
      page?: number;
      size?: number;
      types?: string;
      startDate?: string;
      endDate?: string;
    }>({
      query: ({ id, page = 0, size = 20, types, startDate, endDate }) => {
        const params = new URLSearchParams();
        params.append('page', page.toString());
        params.append('size', size.toString());
        if (types) params.append('types', types);
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        
        return `/users/${id}/activity?${params.toString()}`;
      },
      transformResponse: (response: any) => response?.data || response,
      providesTags: (result, error, { id }) => [{ type: 'UserActivity', id }],
    }),

    // Get user statistics (admin only)
    getUserStatistics: builder.query<UserStatistics, { id: string; timeRange?: string }>({
      query: ({ id, timeRange }) => {
        const params = timeRange ? `?timeRange=${timeRange}` : '';
        return `/users/${id}/statistics${params}`;
      },
      transformResponse: (response: any) => response?.data || response,
      providesTags: (result, error, { id }) => [{ type: 'UserStatistics', id }],
    }),

    // Impersonate user (super admin only)
    impersonateUser: builder.mutation<{ token: string }, string>({
      query: (id) => ({
        url: `/users/${id}/impersonate`,
        method: 'POST',
      }),
      transformResponse: (response: any) => response?.data || response,
    }),

    // Bulk import users (admin only)
    bulkImportUsers: builder.mutation<{ jobId: string }, {
      file: File;
      sendWelcomeEmails?: boolean;
      notifyOnCompletion?: boolean;
    }>({
      query: ({ file, sendWelcomeEmails = true, notifyOnCompletion = true }) => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('sendWelcomeEmails', sendWelcomeEmails.toString());
        formData.append('notifyOnCompletion', notifyOnCompletion.toString());
        
        return {
          url: '/users/import',
          method: 'POST',
          body: formData,
          formData: true,
        };
      },
      invalidatesTags: ['User', 'ImportJob'],
    }),

    // Get user import status (admin only)
    getUserImportStatus: builder.query<ImportJob, string>({
      query: (jobId) => `/users/import/${jobId}`,
      transformResponse: (response: any) => response?.data || response,
      providesTags: (result, error, jobId) => [{ type: 'ImportJob', id: jobId }],
    }),

    // Update user roles (admin only)
    updateUserRoles: builder.mutation<User, { id: string; roleNames: string[] }>({
      query: ({ id, roleNames }) => ({
        url: `/users/${id}/roles`,
        method: 'PUT',
        body: roleNames,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'User', id },
        'User',
      ],
    }),
  }),
});

export const {
  useGetUsersQuery,
  useGetUserByIdQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useGetUserActivityQuery,
  useGetUserStatisticsQuery,
  useImpersonateUserMutation,
  useBulkImportUsersMutation,
  useGetUserImportStatusQuery,
  useUpdateUserRolesMutation,
} = userManagementApi;
