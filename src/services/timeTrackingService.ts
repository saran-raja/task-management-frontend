import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

// Types
export interface TimeSession {
  id: string;
  taskId: string;
  userId: string;
  userName: string;
  taskTitle: string;
  projectName?: string;
  startTime: string;
  endTime?: string;
  isActive: boolean;
  description?: string;
  durationSeconds?: number;
  hours?: number;
  isBillable: boolean;
  hourlyRate?: number;
  billableAmount?: number;
  clientId?: string;
  clientName?: string;
  sessionType: 'MANUAL' | 'AUTOMATIC' | 'IMPORTED';
  status: 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'CANCELLED';
  createdAt: string;
  updatedAt: string;
}

export interface TimeSessionRequest {
  taskId: string;
  description?: string;
  startTime?: string;
  endTime?: string;
  isBillable?: boolean;
  hourlyRate?: number;
  clientId?: string;
  sessionType?: 'MANUAL' | 'AUTOMATIC' | 'IMPORTED';
}

export interface ProductivityAnalytics {
  totalHours: number;
  averageHoursPerDay: number;
  totalSessions: number;
  billableHours: number;
  billableAmount: number;
  dailyProductivity: DailyProductivity[];
  projectBreakdown: ProjectTimeBreakdown[];
  taskBreakdown: TaskTimeBreakdown[];
  trends: ProductivityTrends;
}

export interface DailyProductivity {
  date: string;
  hours: number;
  sessions: number;
  billableHours: number;
  efficiency: number;
}

export interface ProjectTimeBreakdown {
  projectId: string;
  projectName: string;
  hours: number;
  percentage: number;
  billableHours: number;
  taskCount: number;
}

export interface TaskTimeBreakdown {
  taskId: string;
  taskTitle: string;
  hours: number;
  status: string;
  isCompleted: boolean;
  estimatedHours?: number;
  variance?: number;
}

export interface ProductivityTrends {
  weekOverWeekChange: number;
  monthOverMonthChange: number;
  mostProductiveDay: string;
  mostProductiveTimeSlot: string;
  averageSessionLength: number;
  totalBreaks: number;
}

export interface TimesheetResponse {
  userId: string;
  userName: string;
  startDate: string;
  endDate: string;
  totalHours: number;
  billableHours: number;
  entries: TimesheetEntry[];
  projectBreakdown: Record<string, number>;
  taskBreakdown: Record<string, number>;
}

export interface TimesheetEntry {
  taskId: string;
  taskTitle: string;
  projectId: string;
  projectName: string;
  date: string;
  hours: number;
  description: string;
  billable: boolean;
  hourlyRate?: number;
  entryType: 'TIMER' | 'MANUAL';
}

export const timeTrackingApi = createApi({
  reducerPath: 'timeTrackingApi',
  baseQuery: fetchBaseQuery({
    baseUrl: `${baseUrl}/time-tracking`,
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('token');
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      headers.set('Content-Type', 'application/json');
      return headers;
    },
  }),
  tagTypes: ['TimeSession', 'Analytics', 'CurrentSession', 'Timesheet'],
  endpoints: (builder) => ({
    // Timer operations
    startTimer: builder.mutation<TimeSession, { taskId: string; request?: TimeSessionRequest }>({
      query: ({ taskId, request }) => ({
        url: `/start/${taskId}`,
        method: 'POST',
        body: request || {},
      }),
      transformResponse: (response: any) => response?.data || response,
      invalidatesTags: ['TimeSession'],
    }),
    
    stopTimer: builder.mutation<TimeSession, void>({
      query: () => ({
        url: '/stop',
        method: 'POST',
      }),
      transformResponse: (response: any) => response?.data || response,
      invalidatesTags: ['TimeSession'],
    }),
    
    pauseTimer: builder.mutation<TimeSession, void>({
      query: () => ({
        url: '/pause',
        method: 'POST',
      }),
      invalidatesTags: ['TimeSession'],
    }),
    
    resumeTimer: builder.mutation<TimeSession, void>({
      query: () => ({
        url: '/resume',
        method: 'POST',
      }),
      invalidatesTags: ['TimeSession'],
    }),
    
    getCurrentSession: builder.query<TimeSession | null, void>({
      query: () => '/current',
      transformResponse: (response: any) => response?.data || null,
      providesTags: ['TimeSession'],
    }),
    
    // Session management
    createTimeSession: builder.mutation<TimeSession, TimeSessionRequest>({
      query: (request) => ({
        url: '/sessions',
        method: 'POST',
        body: request,
      }),
      transformResponse: (response: any) => response?.data || response,
      invalidatesTags: ['TimeSession'],
    }),
    
    updateTimeSession: builder.mutation<TimeSession, { sessionId: string; request: TimeSessionRequest }>({
      query: ({ sessionId, request }) => ({
        url: `/sessions/${sessionId}`,
        method: 'PUT',
        body: request,
      }),
      invalidatesTags: ['TimeSession'],
    }),
    
    deleteTimeSession: builder.mutation<void, string>({
      query: (sessionId) => ({
        url: `/sessions/${sessionId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['TimeSession'],
    }),
    
    getTimeSession: builder.query<TimeSession, string>({
      query: (sessionId) => `/sessions/${sessionId}`,
      providesTags: ['TimeSession'],
    }),
    
    // Session queries
    getUserTimeSessions: builder.query<{ content: TimeSession[]; totalElements: number }, { page?: number; size?: number }>({
      query: ({ page = 0, size = 10 }) => `/sessions?page=${page}&size=${size}`,
      providesTags: ['TimeSession'],
    }),
    
    getTaskTimeSessions: builder.query<TimeSession[], string>({
      query: (taskId) => `/tasks/${taskId}/sessions`,
      providesTags: ['TimeSession'],
    }),
    
    getProjectTimeSessions: builder.query<TimeSession[], string>({
      query: (projectId) => `/projects/${projectId}/sessions`,
      providesTags: ['TimeSession'],
    }),
    
    // Analytics
    getProductivityAnalytics: builder.query<ProductivityAnalytics, { startDate: string; endDate: string }>({
      query: ({ startDate, endDate }) => `/analytics/productivity?startDate=${startDate}&endDate=${endDate}`,
      providesTags: ['Analytics'],
    }),
    
    getTeamProductivityAnalytics: builder.query<ProductivityAnalytics, { projectId: string; startDate: string; endDate: string }>({
      query: ({ projectId, startDate, endDate }) => `/analytics/team/${projectId}?startDate=${startDate}&endDate=${endDate}`,
      providesTags: ['Analytics'],
    }),
    
    getBillableHours: builder.query<TimeSession[], {
      clientId: string;
      startDate: string;
      endDate: string;
    }>({
      query: ({ clientId, startDate, endDate }) => ({
        url: `/billable/${clientId}`,
        params: { startDate, endDate },
      }),
      transformResponse: (response: any) => response?.data || response,
      providesTags: ['TimeSession'],
    }),

    // Task-level time tracking
    startTaskTimer: builder.mutation<TimeSession, string>({
      query: (taskId) => ({
        url: `/start/${taskId}`,
        method: 'POST',
      }),
      transformResponse: (response: any) => response?.data || response,
      invalidatesTags: ['TimeSession', 'CurrentSession'],
    }),

    stopTaskTimer: builder.mutation<TimeSession, string>({
      query: (taskId) => ({
        url: `/stop`,
        method: 'POST',
      }),
      transformResponse: (response: any) => response?.data || response,
      invalidatesTags: ['TimeSession', 'CurrentSession'],
    }),

    pauseTaskTimer: builder.mutation<TimeSession, string>({
      query: (taskId) => ({
        url: `/pause`,
        method: 'POST',
      }),
      transformResponse: (response: any) => response?.data || response,
      invalidatesTags: ['TimeSession', 'CurrentSession'],
    }),

    resumeTaskTimer: builder.mutation<TimeSession, string>({
      query: (taskId) => ({
        url: `/resume`,
        method: 'POST',
      }),
      transformResponse: (response: any) => response?.data || response,
      invalidatesTags: ['TimeSession', 'CurrentSession'],
    }),

    getCurrentTaskTimer: builder.query<TimeSession | null, string>({
      query: (taskId) => `/current`,
      transformResponse: (response: any) => response?.data || response,
      providesTags: ['CurrentSession'],
    }),

    getTaskTotalTime: builder.query<{ totalHours: number; totalSessions: number }, string>({
      query: (taskId) => `/tasks/${taskId}/total-time`,
      transformResponse: (response: any) => response?.data || response,
      providesTags: ['TimeSession'],
    }),

    // Manual time entry
    addManualTimeEntry: builder.mutation<TimeSession, {
      taskId: string;
      hours: number;
      description?: string;
      date?: string;
      billable?: boolean;
      hourlyRate?: number;
    }>({
      query: ({ taskId, ...body }) => ({
        url: `/tasks/${taskId}/manual-entry`,
        method: 'POST',
        body,
      }),
      transformResponse: (response: any) => response?.data || response,
      invalidatesTags: ['TimeSession'],
    }),

    // Timesheets
    getDailyTimesheet: builder.query<TimesheetResponse, string>({
      query: (date) => ({
        url: '/timesheets/daily',
        params: { date },
      }),
      transformResponse: (response: any) => response?.data || response,
      providesTags: ['Timesheet'],
    }),

    getWeeklyTimesheet: builder.query<TimesheetResponse, string>({
      query: (startDate) => ({
        url: '/timesheets/weekly',
        params: { startDate },
      }),
      transformResponse: (response: any) => response?.data || response,
      providesTags: ['Timesheet'],
    }),

    getUserDailyTimesheet: builder.query<TimesheetResponse, { userId: string; date: string }>({
      query: ({ userId, date }) => ({
        url: `/timesheets/user/${userId}/daily`,
        params: { date },
      }),
      transformResponse: (response: any) => response?.data || response,
      providesTags: ['Timesheet'],
    }),

    getUserWeeklyTimesheet: builder.query<TimesheetResponse, { userId: string; startDate: string }>({
      query: ({ userId, startDate }) => ({
        url: `/timesheets/user/${userId}/weekly`,
        params: { startDate },
      }),
      transformResponse: (response: any) => response?.data || response,
      providesTags: ['Timesheet'],
    }),
    
    // Utility queries
    getTotalTimeByTask: builder.query<number, string>({
      query: (taskId) => `/tasks/${taskId}/total-time`,
      providesTags: ['TimeSession'],
    }),
    
    getTotalTimeByProject: builder.query<number, string>({
      query: (projectId) => `/projects/${projectId}/total-time`,
      providesTags: ['TimeSession'],
    }),

    // Get project time entries
    getProjectTimeEntries: builder.query<{ content: any[] }, { projectId: string; page: number; size: number }>({
      query: ({ projectId, page = 0, size = 100 }) => {
        const params = new URLSearchParams();
        params.append('page', String(page));
        params.append('size', String(size));
        return `/projects/${projectId}/time-entries?${params.toString()}`;
      },
      providesTags: ['TimeSession'],
    }),

    // Get project time statistics
    getProjectTimeStats: builder.query<{
      totalHours: number;
      billableHours: number;
      activeSessions: number;
      totalSessions: number;
    }, string>({
      query: (projectId) => `/projects/${projectId}/time-stats`,
      providesTags: ['TimeSession'],
    }),

    // Get team time entries
    getTeamTimeEntries: builder.query<{ content: any[] }, { teamId: string; page: number; size: number }>({
      query: ({ teamId, page = 0, size = 100 }) => {
        const params = new URLSearchParams();
        params.append('page', String(page));
        params.append('size', String(size));
        return `/teams/${teamId}/time-entries?${params.toString()}`;
      },
      providesTags: ['TimeSession'],
    }),

    // Get team time statistics
    getTeamTimeStats: builder.query<{
      totalHours: number;
      billableHours: number;
      activeSessions: number;
      totalSessions: number;
      memberStats: Array<{
        userId: string;
        userName: string;
        totalHours: number;
        billableHours: number;
        sessionsCount: number;
        percentage: number;
      }>;
    }, string>({
      query: (teamId) => `/teams/${teamId}/time-stats`,
      providesTags: ['TimeSession'],
    }),

    // Get team member timesheets
    getTeamMemberTimesheets: builder.query<{
      timesheets: Array<{
        userId: string;
        userName: string;
        totalHours: number;
        billableHours: number;
        dailyBreakdown: Array<{
          date: string;
          hours: number;
          billableHours: number;
        }>;
      }>;
    }, { teamId: string; startDate: string; endDate: string; period: 'daily' | 'weekly' | 'monthly' }>({
      query: ({ teamId, startDate, endDate, period }) => {
        const params = new URLSearchParams();
        params.append('startDate', startDate);
        params.append('endDate', endDate);
        params.append('period', period);
        return `/teams/${teamId}/timesheets?${params.toString()}`;
      },
      providesTags: ['TimeSession'],
    }),
  }),
});

export const {
  useStartTimerMutation,
  useStopTimerMutation,
  usePauseTimerMutation,
  useResumeTimerMutation,
  useGetCurrentSessionQuery,
  useCreateTimeSessionMutation,
  useUpdateTimeSessionMutation,
  useDeleteTimeSessionMutation,
  useGetTimeSessionQuery,
  useGetUserTimeSessionsQuery,
  useGetTaskTimeSessionsQuery,
  useGetProjectTimeSessionsQuery,
  useGetProductivityAnalyticsQuery,
  useGetTeamProductivityAnalyticsQuery,
  useGetBillableHoursQuery,
  useStartTaskTimerMutation,
  useStopTaskTimerMutation,
  usePauseTaskTimerMutation,
  useResumeTaskTimerMutation,
  useGetCurrentTaskTimerQuery,
  useGetTaskTotalTimeQuery,
  useAddManualTimeEntryMutation,
  useGetDailyTimesheetQuery,
  useGetWeeklyTimesheetQuery,
  useGetUserDailyTimesheetQuery,
  useGetTotalTimeByProjectQuery,
  useGetTotalTimeByTaskQuery,
  useGetProjectTimeEntriesQuery,
  useGetProjectTimeStatsQuery,
  useGetTeamTimeEntriesQuery,
  useGetTeamTimeStatsQuery,
  useGetTeamMemberTimesheetsQuery,
} = timeTrackingApi;
