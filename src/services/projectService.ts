import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// Types
export interface ProjectMember {
  id: string;
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'OWNER' | 'ADMIN' | 'MEMBER';
  joinedAt: string;
  avatarUrl?: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: 'TODO' | 'IN_PROGRESS' | 'COMPLETED' | 'BLOCKED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  dueDate?: string;
  projectId: string;
  assigneeId?: string;
  createdAt: string;
  updatedAt: string;
}

export type ProjectStatus = 'PLANNED' | 'ACTIVE' | 'COMPLETED' | 'ON_HOLD' | 'CANCELLED';

export interface Project {
  id: string;
  name: string;
  description?: string;
  status: ProjectStatus;
  startDate?: string;
  endDate?: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  members: ProjectMember[];
  teamId?: string;
  tasks?: Task[];
}

export interface ProjectRequest {
  name: string;
  description?: string;
  status?: ProjectStatus;
  startDate?: string | null;
  endDate?: string | null;
  team?: string[];  // Changed from Set<string> to string[]
  teamMembers?: string[];
}

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

// Create the API instance
export const projectApi = createApi({
  reducerPath: 'projectApi',
  baseQuery: fetchBaseQuery({
    baseUrl: `${baseUrl}/projects`,
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('token');
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      headers.set('Content-Type', 'application/json');
      return headers;
    },
    credentials: 'include', // Important for sending cookies
  }),
  tagTypes: ['Project', 'Task'],
  endpoints: (builder) => ({
    // Get all projects with pagination, filtering, and sorting
    getProjects: builder.query<{ content: Project[]; totalElements: number }, { 
      page: number; 
      size: number; 
      search?: string;
      status?: string;
      startDate?: string;
      endDate?: string;
      sort?: string;
    }>({
      query: ({ 
        page = 0, 
        size = 10, 
        search,
        status,
        startDate,
        endDate,
        sort
      }) => {
        const params = new URLSearchParams();
        params.append('page', String(page));
        params.append('size', String(size));
        
        if (search) params.append('search', search);
        if (status) params.append('status', status);
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        if (sort) params.append('sort', sort);
        
        return `?${params.toString()}`;
      },
      transformResponse: (response: any) => {
        if (response?.data?.content) {
          // Map guuid to id for compatibility with the rest of the application
          const content = response.data.content.map((project: any) => ({
            ...project,
            id: project.guuid, // Map guuid to id
            members: project.team?.map((userId: string) => ({
              userId,
              role: 'MEMBER', // Default role
              joinedAt: new Date().toISOString()
            })) || []
          }));

          return {
            content,
            totalElements: response.data.page?.totalElements || 0
          };
        }
        return { content: [], totalElements: 0 };
      },
      providesTags: (result) =>
        result?.content
          ? [
              ...result.content.map(({ id }) => ({ type: 'Project' as const, id })),
              { type: 'Project', id: 'LIST' }
            ]
          : [{ type: 'Project', id: 'LIST' }],
    }),

    // Get project by ID
    getProjectById: builder.query<Project, string>({
      query: (id) => {
        if (!id) {
          throw new Error('Project ID is required');
        }
        return `/${id}`;
      },
      providesTags: (result, error, id) => [{ type: 'Project', id }],
    }),

    // Create a new project
    createProject: builder.mutation<Project, ProjectRequest>({
      query: (project) => {
        // Create a minimal request body with only the fields we know the backend expects
        const requestBody = {
          name: project.name,
          status: project.status || 'PLANNED',
          ...(project.description && { description: project.description }),
          ...(project.startDate && { startDate: project.startDate }),
          ...(project.endDate && { endDate: project.endDate }),
          ...(project.team && project.team.length > 0 && { team: project.team })
        };
        
        
        return {
          url: '',
          method: 'POST',
          body: requestBody,
          // Headers will be added by the baseQuery
        };
      },
      invalidatesTags: [{ type: 'Project', id: 'LIST' }],
      // Transform the response to ensure it matches our Project type
      transformResponse: (response: any) => {
        if (!response) {
          throw new Error('No response received from server');
        }
        
        // Handle error response
        if (response.error) {
          throw new Error(response.error.message || 'Failed to create project');
        }
        
        // Handle successful response
        if (response.data) {
          return {
            ...response.data,
            id: response.data.id || response.data.guuid, // Handle both id and guuid
            members: response.data.members || [],
            tasks: response.data.tasks || []
          };
        }
        
        return response;
      },
      // Handle errors from the API
      transformErrorResponse: (response: any) => {
        return {
          status: response.status,
          data: response.data,
          message: response.data?.message || 'Failed to create project'
        };
      }
    }),

    // Update a project
    updateProject: builder.mutation<Project, { id: string; project: Partial<ProjectRequest> }>({
      query: ({ id, project }) => ({
        url: `/${id}`,
        method: 'PUT',
        body: project,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Project', id },
        { type: 'Project', id: 'LIST' },
      ],
    }),

    // Delete a project
    deleteProject: builder.mutation<void, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'Project', id },
        { type: 'Project', id: 'LIST' },
      ],
    }),

    // Add member to project
    addProjectMember: builder.mutation<Project, { projectId: string; userId: string; role?: 'ADMIN' | 'MEMBER' }>({
      query: ({ projectId, userId }) => ({
        url: `/${projectId}/members/${userId}`,
        method: 'POST',
      }),
      invalidatesTags: (result, error, { projectId }) => [
        { type: 'Project', id: projectId },
      ],
    }),

    // Remove member from project
    removeProjectMember: builder.mutation<Project, { projectId: string; userId: string }>({
      query: ({ projectId, userId }) => ({
        url: `/${projectId}/members/${userId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, { projectId }) => [
        { type: 'Project', id: projectId },
      ],
    }),

    // Get project tasks
    getProjectTasks: builder.query<Task[], string>({
      query: (projectId) => {
        if (!projectId) {
          throw new Error('Project ID is required to fetch tasks');
        }
        return {
          url: '/tasks/filter/project',
          params: { projectId }
        };
      },
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Task' as const, id })),
              { type: 'Task', id: 'LIST' },
            ]
          : [{ type: 'Task', id: 'LIST' }],
    }),

    // Get project statistics
    getProjectStatistics: builder.query<any, { id: string; timeRange?: string }>({  
      query: ({ id, timeRange }) => {
        const params = timeRange ? `?timeRange=${timeRange}` : '';
        return `/projects/${id}/statistics${params}`;
      },
      transformResponse: (response: any) => response?.data || response,
      providesTags: (result, error, { id }) => [{ type: 'Project', id }],
    }),

    // Get project activity
    getProjectActivity: builder.query<any, { id: string; page?: number; size?: number; types?: string }>({  
      query: ({ id, page = 0, size = 20, types }) => {
        const params = new URLSearchParams();
        params.append('page', page.toString());
        params.append('size', size.toString());
        if (types) params.append('types', types);
        
        return `/projects/${id}/activity?${params.toString()}`;
      },
      transformResponse: (response: any) => response?.data || response,
      providesTags: (result, error, { id }) => [{ type: 'Project', id }],
    }),
  }),
});

// Export hooks
export const {
  useGetProjectsQuery,
  useGetProjectByIdQuery,
  useCreateProjectMutation,
  useUpdateProjectMutation,
  useDeleteProjectMutation,
  useGetProjectStatisticsQuery,
  useGetProjectActivityQuery,
  useAddProjectMemberMutation,
  useRemoveProjectMemberMutation,
  useGetProjectTasksQuery,
} = projectApi;
