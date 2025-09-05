import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { Task, TaskRequest } from '@/types/task';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export interface TaskTemplate {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  dueDate?: string;
  projectId?: string;
  assigneeId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskTemplateRequest {
  title: string;
  description: string;
  status: string;
  priority: string;
  dueDate?: string;
  projectId?: string;
  assigneeId?: string;
}

export interface CreateTaskFromTemplateRequest {
  title?: string;
  description?: string;
  status?: string;
  priority?: string;
  dueDate?: string;
  assigneeId?: string;
}

export interface TaskTemplateListResponse {
  content: TaskTemplate[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const taskTemplateApi = createApi({
  reducerPath: 'taskTemplateApi',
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
  tagTypes: ['TaskTemplate'],
  endpoints: (builder) => ({
    // Create task template
    createTaskTemplate: builder.mutation<TaskTemplate, TaskTemplateRequest>({
      query: (template) => ({
        url: '/tasks/templates',
        method: 'POST',
        body: template,
      }),
      invalidatesTags: ['TaskTemplate'],
    }),

    // List task templates
    getTaskTemplates: builder.query<TaskTemplateListResponse, { page?: number; size?: number }>({
      query: ({ page = 0, size = 20 }) => {
        const params = new URLSearchParams();
        params.append('page', page.toString());
        params.append('size', size.toString());
        
        return `/tasks/templates?${params.toString()}`;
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
      providesTags: ['TaskTemplate'],
    }),

    // Get task template by ID
    getTaskTemplate: builder.query<TaskTemplate, string>({
      query: (id) => `/tasks/templates/${id}`,
      transformResponse: (response: any) => response?.data || response,
      providesTags: (result, error, id) => [{ type: 'TaskTemplate', id }],
    }),

    // Update task template
    updateTaskTemplate: builder.mutation<TaskTemplate, { id: string; template: Partial<TaskTemplateRequest> }>({
      query: ({ id, template }) => ({
        url: `/tasks/templates/${id}`,
        method: 'PUT',
        body: template,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'TaskTemplate', id },
        'TaskTemplate',
      ],
    }),

    // Delete task template
    deleteTaskTemplate: builder.mutation<void, string>({
      query: (id) => ({
        url: `/tasks/templates/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['TaskTemplate'],
    }),

    // Create task from template
    createTaskFromTemplate: builder.mutation<Task, { templateId: string; overrides?: CreateTaskFromTemplateRequest }>({
      query: ({ templateId, overrides = {} }) => ({
        url: `/tasks/from-template/${templateId}`,
        method: 'POST',
        body: overrides,
      }),
      // This will affect the task list, so we invalidate Task tags
      invalidatesTags: [{ type: 'Task' as any, id: 'LIST' }],
    }),
  }),
});

export const {
  useCreateTaskTemplateMutation,
  useGetTaskTemplatesQuery,
  useGetTaskTemplateQuery,
  useUpdateTaskTemplateMutation,
  useDeleteTaskTemplateMutation,
  useCreateTaskFromTemplateMutation,
} = taskTemplateApi;
