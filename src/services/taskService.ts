import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { UploadFile } from 'antd/es/upload/interface';
import type {
  Task,
  TaskRequest,
  TaskListResponse,
  TaskStatus,
  Priority,
  Comment,
  CommentRequest
} from '@/types/task';

// Re-export types from the centralized types file
export type {
  Task,
  TaskRequest,
  TaskListResponse,
  TaskStatus,
  Priority,
  Comment,
  CommentRequest
} from '@/types/task';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export interface TaskFilterParams {
  // Pagination
  page?: number;
  size?: number;
  
  // Filtering
  status?: TaskStatus;
  priority?: Priority;
  assigneeId?: string;
  projectId?: string;
  search?: string;
  
  // Sorting
  sortBy?: 'title' | 'status' | 'priority' | 'dueDate' | 'createdAt' | 'updatedAt';
  sortDirection?: 'asc' | 'desc';
  
  // Additional filters
  reporterId?: string;
  dueDateFrom?: string;
  dueDateTo?: string;
  createdDateFrom?: string;
  createdDateTo?: string;
  updatedDateFrom?: string;
  updatedDateTo?: string;
  tags?: string[];
}

// Helper function to add auth token to headers
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Create and export the API instance
export const taskApi = createApi({
  reducerPath: 'taskApi',
  baseQuery: async (args, api, extraOptions) => {
    const token = localStorage.getItem('token');
    
    const result = await fetchBaseQuery({
      baseUrl: baseUrl,
      prepareHeaders: (headers) => {
        const token = localStorage.getItem('token');
        if (token) {
          headers.set('Authorization', `Bearer ${token}`);
        }
        headers.set('Content-Type', 'application/json');
        return headers;
      },
    })(args, api, extraOptions);
    
    return result;
  },
  tagTypes: ['Task', 'Comment', 'Attachment'],
  endpoints: (builder) => ({
    // Get tasks by project ID
    getTasksByProject: builder.query<TaskListResponse, { projectId: string; page?: number; size?: number }>({
      query: ({ projectId, page = 0, size = 10 }) => ({
        url: '/tasks/filter/project',
        params: { projectId, page, size }
      }),
      transformResponse: (response: any) => {
        // Transform the API response to match the expected TaskListResponse
        if (response?.data) {
          return {
            content: response.data.content || [],
            totalElements: response.data.page?.totalElements || 0,
            totalPages: response.data.page?.totalPages || 1,
            size: response.data.page?.size || 10,
            number: response.data.page?.number || 0,
            first: response.data.page?.number === 0,
            last: response.data.page?.number === (response.data.page?.totalPages - 1),
            empty: response.data.page?.totalElements === 0,
          };
        }
        return {
          content: [],
          totalElements: 0,
          totalPages: 0,
          size: 10,
          number: 0,
          first: true,
          last: true,
          empty: true,
        };
      },
      providesTags: (result) =>
        result?.content
          ? [
              ...result.content.map(({ id }) => ({ type: 'Task' as const, id })),
              { type: 'Task', id: 'LIST' },
            ]
          : [{ type: 'Task', id: 'LIST' }],
    }),
    // Get all tasks with pagination and filtering
    getTasks: builder.query<TaskListResponse, TaskFilterParams>({
      query: (params) => {
        const { 
          page = 0, 
          size = 10, 
          projectId, 
          status, 
          priority, 
          assigneeId, 
          search, 
          sortBy = 'createdAt',
          sortDirection = 'desc',
          ...filters 
        } = params;
        
        const queryParams = new URLSearchParams();
        queryParams.append('page', page.toString());
        queryParams.append('size', size.toString());
        queryParams.append('sort', `${sortBy},${sortDirection}`);
        
        if (status) queryParams.append('status', status);
        if (priority) queryParams.append('priority', priority);
        if (assigneeId) queryParams.append('assigneeId', assigneeId);
        if (search) queryParams.append('search', search);
        
        const baseUrl = projectId ? `/projects/${projectId}/tasks` : '/tasks';
        
        return {
          url: `${baseUrl}?${queryParams.toString()}`,
          headers: getAuthHeaders(),
        };
      },
      transformResponse: (response: any) => {
        // Transform the API response to match the expected TaskListResponse
        if (response?.data) {
          return {
            content: response.data.content || [],
            totalElements: response.data.page?.totalElements || 0,
            totalPages: response.data.page?.totalPages || 1,
            size: response.data.page?.size || 10,
            number: response.data.page?.number || 0,
            first: response.data.page?.number === 0,
            last: response.data.page?.number === (response.data.page?.totalPages - 1),
            empty: response.data.page?.totalElements === 0,
          };
        }
        return {
          content: [],
          totalElements: 0,
          totalPages: 0,
          size: 10,
          number: 0,
          first: true,
          last: true,
          empty: true,
        };
      },
      providesTags: (result) =>
        result
          ? [
            ...result.content.map(({ id }) => ({ type: 'Task' as const, id })),
            { type: 'Task', id: 'LIST' },
          ]
          : [{ type: 'Task', id: 'LIST' }],
    }),

    // Get a single task by ID
    getTaskById: builder.query<Task, string>({
      query: (id) => ({
        url: `/tasks/${id}`,
        headers: getAuthHeaders(),
      }),
      transformResponse: (response: any) => {
        // Unwrap the response if it's wrapped in a data property
        return response?.data || response;
      },
      providesTags: (result, error, id) => [{ type: 'Task', id }],
    }),

    // Create a new task
    createTask: builder.mutation<Task, TaskRequest>({
      query: (task) => ({
        url: '/tasks',
        method: 'POST',
        body: task,
        headers: getAuthHeaders(),
      }),
      invalidatesTags: [{ type: 'Task', id: 'LIST' }],
    }),

    // Update an existing task
    updateTask: builder.mutation<Task, { id: string; task: Partial<TaskRequest> }>({
      query: ({ id, task }) => ({
        url: `/tasks/${id}`,
        method: 'PUT',
        body: task,
        headers: getAuthHeaders(),
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Task', id },
        { type: 'Task', id: 'LIST' },
      ],
    }),

    // Delete a task
    deleteTask: builder.mutation<void, string>({
      query: (id) => ({
        url: `/tasks/${id}`,
        method: 'DELETE',
        headers: getAuthHeaders(),
      }),
      invalidatesTags: [{ type: 'Task', id: 'LIST' }],
    }),

    // Update task status
    updateTaskStatus: builder.mutation<Task, { id: string; status: TaskStatus }>({
      query: ({ id, status }) => ({
        url: `/tasks/${id}/status`,
        method: 'PATCH',
        params: { status },
        headers: getAuthHeaders(),
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Task', id },
        { type: 'Task', id: 'LIST' },
      ],
    }),

    // Task comments
    getTaskComments: builder.query<Comment[], string>({
      query: (taskId) => ({
        url: `/tasks/${taskId}/comments`,
        headers: getAuthHeaders(),
      }),
      providesTags: (result, error, taskId) => [
        { type: 'Comment', id: taskId },
      ],
    }),

    // Upload attachment for a task
    uploadTaskAttachment: builder.mutation<{ url: string; filename: string }, { taskId: string; file: File }>({
      query: ({ taskId, file }) => {
        const formData = new FormData();
        formData.append('file', file);
        
        return {
          url: `/tasks/${taskId}/attachments`,
          method: 'POST',
          body: formData,
          headers: {
            ...getAuthHeaders(),
            'Content-Type': 'multipart/form-data',
          },
        };
      },
      invalidatesTags: (result, error, { taskId }) => [
        { type: 'Task', id: taskId },
        { type: 'Attachment', id: taskId },
      ],
    }),

    // Delete attachment
    deleteTaskAttachment: builder.mutation<void, { taskId: string; attachmentId: string }>({
      query: ({ taskId, attachmentId }) => ({
        url: `/tasks/${taskId}/attachments/${attachmentId}`,
        method: 'DELETE',
        headers: getAuthHeaders(),
      }),
      invalidatesTags: (result, error, { taskId }) => [
        { type: 'Task', id: taskId },
        { type: 'Attachment', id: taskId },
      ],
    }),

    addComment: builder.mutation<Comment, { taskId: string; content: string }>({
      query: ({ taskId, content }) => {
        if (!taskId || typeof taskId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(taskId)) {
          throw new Error('Invalid task ID format');
        }
        
        // Get the JWT token from localStorage
        const token = localStorage.getItem('token');
        if (!token) {
          throw new Error('Authentication required');
        }

        // The backend expects a TaskComment object with just the content field
        // The taskId is passed in the URL and the author is determined from the JWT token
        return {
          url: `/tasks/${taskId}/comments`,
          method: 'POST',
          body: { 
            content
          },
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
        };
      },
      invalidatesTags: (result, error, { taskId }) => [
        { type: 'Comment', id: taskId },
      ],
    }),

    updateComment: builder.mutation<Comment, { taskId: string; commentId: string; content: string }>({
      query: ({ taskId, commentId, content }) => ({
        url: `/tasks/${taskId}/comments/${commentId}`,
        method: 'PUT',
        body: { content },
        headers: getAuthHeaders(),
      }),
      invalidatesTags: (result, error, { taskId }) => [
        { type: 'Comment', id: taskId },
      ],
    }),

    deleteComment: builder.mutation<void, { taskId: string; commentId: string }>({
      query: ({ taskId, commentId }) => ({
        url: `/tasks/${taskId}/comments/${commentId}`,
        method: 'DELETE',
        headers: getAuthHeaders(),
      }),
      invalidatesTags: (result, error, { taskId }) => [
        { type: 'Comment', id: taskId },
      ],
    }),

    // Search tasks
    searchTasks: builder.query<TaskListResponse, { q: string; page?: number; size?: number }>({
      query: ({ q, page = 0, size = 20 }) => {
        const params = new URLSearchParams();
        params.append('q', q);
        params.append('page', page.toString());
        params.append('size', size.toString());
        
        return `/tasks/search?${params.toString()}`;
      },
      transformResponse: (response: any) => {
        if (response?.data) {
          return {
            content: response.data.content || [],
            totalElements: response.data.page?.totalElements || 0,
            totalPages: response.data.page?.totalPages || 1,
            size: response.data.page?.size || 20,
            number: response.data.page?.number || 0,
            first: response.data.page?.number === 0,
            last: response.data.page?.number === (response.data.page?.totalPages - 1),
            empty: response.data.page?.totalElements === 0,
          };
        }
        return {
          content: [],
          totalElements: 0,
          totalPages: 0,
          size: 20,
          number: 0,
          first: true,
          last: true,
          empty: true,
        };
      },
      providesTags: ['Task'],
    }),

    // Filter tasks by status
    getTasksByStatus: builder.query<TaskListResponse, { status: TaskStatus; page?: number; size?: number }>({
      query: ({ status, page = 0, size = 20 }) => {
        const params = new URLSearchParams();
        params.append('status', status);
        params.append('page', page.toString());
        params.append('size', size.toString());
        
        return `/tasks/filter/status?${params.toString()}`;
      },
      transformResponse: (response: any) => {
        if (response?.data) {
          return {
            content: response.data.content || [],
            totalElements: response.data.page?.totalElements || 0,
            totalPages: response.data.page?.totalPages || 1,
            size: response.data.page?.size || 20,
            number: response.data.page?.number || 0,
            first: response.data.page?.number === 0,
            last: response.data.page?.number === (response.data.page?.totalPages - 1),
            empty: response.data.page?.totalElements === 0,
          };
        }
        return {
          content: [],
          totalElements: 0,
          totalPages: 0,
          size: 20,
          number: 0,
          first: true,
          last: true,
          empty: true,
        };
      },
      providesTags: ['Task'],
    }),

    // Filter tasks by priority
    getTasksByPriority: builder.query<TaskListResponse, { priority: Priority; page?: number; size?: number }>({
      query: ({ priority, page = 0, size = 20 }) => {
        const params = new URLSearchParams();
        params.append('priority', priority);
        params.append('page', page.toString());
        params.append('size', size.toString());
        
        return `/tasks/filter/priority?${params.toString()}`;
      },
      transformResponse: (response: any) => {
        if (response?.data) {
          return {
            content: response.data.content || [],
            totalElements: response.data.page?.totalElements || 0,
            totalPages: response.data.page?.totalPages || 1,
            size: response.data.page?.size || 20,
            number: response.data.page?.number || 0,
            first: response.data.page?.number === 0,
            last: response.data.page?.number === (response.data.page?.totalPages - 1),
            empty: response.data.page?.totalElements === 0,
          };
        }
        return {
          content: [],
          totalElements: 0,
          totalPages: 0,
          size: 20,
          number: 0,
          first: true,
          last: true,
          empty: true,
        };
      },
      providesTags: ['Task'],
    }),

    // Filter tasks by assignee
    getTasksByAssignee: builder.query<TaskListResponse, { assigneeId: string; page?: number; size?: number }>({
      query: ({ assigneeId, page = 0, size = 20 }) => {
        const params = new URLSearchParams();
        params.append('assigneeId', assigneeId);
        params.append('page', page.toString());
        params.append('size', size.toString());
        
        return `/tasks/filter/assignee?${params.toString()}`;
      },
      transformResponse: (response: any) => {
        if (response?.data) {
          return {
            content: response.data.content || [],
            totalElements: response.data.page?.totalElements || 0,
            totalPages: response.data.page?.totalPages || 1,
            size: response.data.page?.size || 20,
            number: response.data.page?.number || 0,
            first: response.data.page?.number === 0,
            last: response.data.page?.number === (response.data.page?.totalPages - 1),
            empty: response.data.page?.totalElements === 0,
          };
        }
        return {
          content: [],
          totalElements: 0,
          totalPages: 0,
          size: 20,
          number: 0,
          first: true,
          last: true,
          empty: true,
        };
      },
      providesTags: ['Task'],
    }),

    // Filter tasks by tag
    getTasksByTag: builder.query<TaskListResponse, { tag: string; page?: number; size?: number }>({
      query: ({ tag, page = 0, size = 20 }) => {
        const params = new URLSearchParams();
        params.append('tag', tag);
        params.append('page', page.toString());
        params.append('size', size.toString());
        
        return `/tasks/filter/tag?${params.toString()}`;
      },
      transformResponse: (response: any) => {
        if (response?.data) {
          return {
            content: response.data.content || [],
            totalElements: response.data.page?.totalElements || 0,
            totalPages: response.data.page?.totalPages || 1,
            size: response.data.page?.size || 20,
            number: response.data.page?.number || 0,
            first: response.data.page?.number === 0,
            last: response.data.page?.number === (response.data.page?.totalPages - 1),
            empty: response.data.page?.totalElements === 0,
          };
        }
        return {
          content: [],
          totalElements: 0,
          totalPages: 0,
          size: 20,
          number: 0,
          first: true,
          last: true,
          empty: true,
        };
      },
      providesTags: ['Task'],
    }),

    // Subtask operations
    createSubtask: builder.mutation<Task, { parentId: string; subtask: Omit<TaskRequest, 'projectId'> }>({  
      query: ({ parentId, subtask }) => ({
        url: `/tasks/${parentId}/subtasks`,
        method: 'POST',
        body: subtask,
      }),
      invalidatesTags: (result, error, { parentId }) => [
        { type: 'Task', id: parentId },
        { type: 'Task', id: 'LIST' },
      ],
    }),

    getSubtasks: builder.query<Task[], string>({
      query: (parentId) => `/tasks/${parentId}/subtasks`,
      transformResponse: (response: any) => response?.data || response || [],
      providesTags: (result, error, parentId) => [
        { type: 'Task', id: parentId },
        ...(result || []).map(({ id }) => ({ type: 'Task' as const, id })),
      ],
    }),

    // Task dependencies
    addTaskDependency: builder.mutation<void, { taskId: string; dependsOnId: string }>({  
      query: ({ taskId, dependsOnId }) => ({
        url: `/tasks/${taskId}/dependencies/${dependsOnId}`,
        method: 'POST',
      }),
      invalidatesTags: (result, error, { taskId }) => [
        { type: 'Task', id: taskId },
      ],
    }),

    removeTaskDependency: builder.mutation<void, { taskId: string; dependsOnId: string }>({  
      query: ({ taskId, dependsOnId }) => ({
        url: `/tasks/${taskId}/dependencies/${dependsOnId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, { taskId }) => [
        { type: 'Task', id: taskId },
      ],
    }),

    getTaskDependencies: builder.query<Task[], string>({
      query: (taskId) => `/tasks/${taskId}/dependencies`,
      transformResponse: (response: any) => response?.data || response || [],
      providesTags: (result, error, taskId) => [
        { type: 'Task', id: taskId },
      ],
    }),
    
    updateTaskAssignee: builder.mutation<Task, { id: string; assigneeId: string }>({
      query: ({ id, assigneeId }) => ({
        url: `/tasks/${id}/assignee`,
        method: 'PATCH',
        params: { assigneeId },
        headers: getAuthHeaders(),
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Task', id },
        { type: 'Task', id: 'LIST' },
      ],
    }),
  })
});

// Export the API hooks
export const {
  useGetTasksByProjectQuery,
  useGetTasksQuery,
  useGetTaskByIdQuery,
  useCreateTaskMutation,
  useUpdateTaskMutation,
  useUpdateTaskStatusMutation,
  useDeleteTaskMutation,
  useAddCommentMutation,
  useUpdateCommentMutation,
  useDeleteCommentMutation,
  useGetTaskCommentsQuery,
  useUploadTaskAttachmentMutation,
  useDeleteTaskAttachmentMutation,
  useUpdateTaskAssigneeMutation,
  useSearchTasksQuery,
  useGetTasksByStatusQuery,
  useGetTasksByPriorityQuery,
  useGetTasksByAssigneeQuery,
  useGetTasksByTagQuery,
  useCreateSubtaskMutation,
  useGetSubtasksQuery,
  useAddTaskDependencyMutation,
  useRemoveTaskDependencyMutation,
  useGetTaskDependenciesQuery,
} = taskApi;
