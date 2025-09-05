import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export interface BulkTaskOperationRequest {
  taskIds: string[];
  operation: 'UPDATE_STATUS' | 'ASSIGN_USERS' | 'ADD_TAGS' | 'REMOVE_TAGS' | 
            'MOVE_TO_PROJECT' | 'SET_PRIORITY' | 'SET_DUE_DATE' | 'DELETE';
  statusValue?: string;
  assigneeIds?: string[];
  tags?: string[];
  projectId?: string;
  priority?: string;
  dueDate?: string;
}

export interface TaskOperationResult {
  taskId: string;
  success: boolean;
  errorMessage?: string;
}

export interface BulkTaskOperationResponse {
  totalTasks: number;
  successCount: number;
  failureCount: number;
  results: TaskOperationResult[];
  summary: string;
}

export const bulkOperationsApi = createApi({
  reducerPath: 'bulkOperationsApi',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api/tasks/bulk',
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as any).auth.token;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['BulkOperation'],
  endpoints: (builder) => ({
    performBulkOperation: builder.mutation<BulkTaskOperationResponse, BulkTaskOperationRequest>({
      query: (request) => ({
        url: '/operation',
        method: 'POST',
        body: request,
      }),
      invalidatesTags: ['BulkOperation'],
    }),
  }),
});

export const {
  usePerformBulkOperationMutation,
} = bulkOperationsApi;
