import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export interface TimeEntry {
  id: string;
  taskId: string;
  userId: string;
  userName: string;
  startTime: string;
  endTime?: string;
  durationMinutes: number;
  description?: string;
  type: 'WORK' | 'MEETING' | 'RESEARCH' | 'TESTING' | 'DOCUMENTATION' | 'REVIEW' | 'BREAK';
  billable: boolean;
  hourlyRate?: number;
  isRunning: boolean;
  createdAt: string;
  updatedAt: string;
  formattedDuration: string;
  totalCost?: number;
}

export interface TimeEntryRequest {
  taskId: string;
  startTime?: string;
  endTime?: string;
  durationMinutes?: number;
  description?: string;
  type?: TimeEntry['type'];
  billable?: boolean;
  hourlyRate?: number;
}

export interface TimeEntryResponse {
  success: boolean;
  message: string;
  data: TimeEntry;
}

export interface TimeEntriesResponse {
  success: boolean;
  message: string;
  data: {
    content: TimeEntry[];
    totalElements: number;
    totalPages: number;
    size: number;
    number: number;
  };
}

export interface TotalTimeResponse {
  success: boolean;
  message: string;
  data: number;
}

export const timeEntryApi = createApi({
  reducerPath: 'timeEntryApi',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api/time-entries',
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as any).auth.token;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['TimeEntry', 'RunningTimer'],
  endpoints: (builder) => ({
    startTimer: builder.mutation<TimeEntryResponse, string>({
      query: (taskId) => ({
        url: `/start/${taskId}`,
        method: 'POST',
      }),
      invalidatesTags: ['RunningTimer', 'TimeEntry'],
    }),
    stopTimer: builder.mutation<TimeEntryResponse, void>({
      query: () => ({
        url: '/stop',
        method: 'POST',
      }),
      invalidatesTags: ['RunningTimer', 'TimeEntry'],
    }),
    createTimeEntry: builder.mutation<TimeEntryResponse, TimeEntryRequest>({
      query: (timeEntry) => ({
        url: '',
        method: 'POST',
        body: timeEntry,
      }),
      invalidatesTags: ['TimeEntry'],
    }),
    updateTimeEntry: builder.mutation<TimeEntryResponse, { id: string; timeEntry: TimeEntryRequest }>({
      query: ({ id, timeEntry }) => ({
        url: `/${id}`,
        method: 'PUT',
        body: timeEntry,
      }),
      invalidatesTags: ['TimeEntry'],
    }),
    deleteTimeEntry: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['TimeEntry'],
    }),
    getTimeEntry: builder.query<TimeEntryResponse, string>({
      query: (id) => `/${id}`,
      providesTags: ['TimeEntry'],
    }),
    getTimeEntriesByTask: builder.query<TimeEntriesResponse, { taskId: string; page?: number; size?: number }>({
      query: ({ taskId, page = 0, size = 10 }) => `task/${taskId}?page=${page}&size=${size}`,
      providesTags: ['TimeEntry'],
    }),
    getTimeEntriesByUser: builder.query<TimeEntriesResponse, { page?: number; size?: number }>({
      query: ({ page = 0, size = 10 }) => `user?page=${page}&size=${size}`,
      providesTags: ['TimeEntry'],
    }),
    getTotalTimeSpentOnTask: builder.query<TotalTimeResponse, string>({
      query: (taskId) => `task/${taskId}/total`,
      providesTags: ['TimeEntry'],
    }),
    getTotalTimeSpentByUser: builder.query<TotalTimeResponse, { startDate: string; endDate: string }>({
      query: ({ startDate, endDate }) => `user/total?startDate=${startDate}&endDate=${endDate}`,
      providesTags: ['TimeEntry'],
    }),
    getTimeEntriesInPeriod: builder.query<{ success: boolean; message: string; data: TimeEntry[] }, { startDate: string; endDate: string }>({
      query: ({ startDate, endDate }) => `user/period?startDate=${startDate}&endDate=${endDate}`,
      providesTags: ['TimeEntry'],
    }),
    getCurrentRunningTimer: builder.query<TimeEntryResponse, void>({
      query: () => 'running',
      providesTags: ['RunningTimer'],
    }),
    getBillableTimeEntries: builder.query<{ success: boolean; message: string; data: TimeEntry[] }, { startDate: string; endDate: string }>({
      query: ({ startDate, endDate }) => `billable?startDate=${startDate}&endDate=${endDate}`,
      providesTags: ['TimeEntry'],
    }),
  }),
});

export const {
  useStartTimerMutation,
  useStopTimerMutation,
  useCreateTimeEntryMutation,
  useUpdateTimeEntryMutation,
  useDeleteTimeEntryMutation,
  useGetTimeEntryQuery,
  useGetTimeEntriesByTaskQuery,
  useGetTimeEntriesByUserQuery,
  useGetTotalTimeSpentOnTaskQuery,
  useGetTotalTimeSpentByUserQuery,
  useGetTimeEntriesInPeriodQuery,
  useGetCurrentRunningTimerQuery,
  useGetBillableTimeEntriesQuery,
} = timeEntryApi;
