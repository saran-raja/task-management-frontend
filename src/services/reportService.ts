import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export interface ProductivityMetrics {
  tasksCompleted: number;
  tasksCreated: number;
  averageCompletionTime: number;
  productivityScore: number;
  timeSpent: number;
  efficiency: number;
  burnoutRisk: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface ProjectSummary {
  projectId: string;
  projectName: string;
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  overdueTasks: number;
  teamMembers: number;
  completionPercentage: number;
  estimatedCompletionDate?: string;
  timeline: {
    startDate: string;
    endDate?: string;
    milestones: Array<{
      name: string;
      date: string;
      completed: boolean;
    }>;
  };
}

export interface OverdueTask {
  id: string;
  title: string;
  dueDate: string;
  priority: string;
  assignee: {
    id: string;
    name: string;
  };
  project: {
    id: string;
    name: string;
  };
  daysPastDue: number;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface TeamWorkload {
  teamId: string;
  teamName: string;
  members: Array<{
    userId: string;
    name: string;
    activeTasks: number;
    completedTasks: number;
    overdueTasks: number;
    workloadScore: number;
    burnoutRisk: 'LOW' | 'MEDIUM' | 'HIGH';
    efficiency: number;
  }>;
  averageWorkload: number;
  totalActiveTasks: number;
}

export interface TaskCompletionTrends {
  period: string;
  completedTasks: number;
  createdTasks: number;
  averageCompletionTime: number;
  trends: Array<{
    date: string;
    completed: number;
    created: number;
  }>;
}

export interface ReportTemplate {
  id: string;
  name: string;
  type: string;
  description: string;
  parameters: Record<string, any>;
}

export interface ScheduledReport {
  id: string;
  name: string;
  reportType: string;
  frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY';
  recipients: string[];
  format: string;
  filters: Record<string, any>;
  enabled: boolean;
  nextRun: string;
}

export interface ExportReportRequest {
  reportType: string;
  format: 'CSV' | 'EXCEL' | 'PDF';
  filters: {
    startDate?: string;
    endDate?: string;
    teamId?: string;
    projectId?: string;
    userId?: string;
  };
  includeCharts?: boolean;
}

export interface ScheduleReportRequest {
  name: string;
  reportType: string;
  frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY';
  recipients: string[];
  format: string;
  filters: Record<string, any>;
  enabled?: boolean;
}

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const reportApi = createApi({
  reducerPath: 'reportApi',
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
  tagTypes: ['Report', 'ReportTemplate', 'ScheduledReport'],
  endpoints: (builder) => ({
    // Get productivity metrics
    getProductivityMetrics: builder.query<ProductivityMetrics, {
      startDate: string;
      endDate: string;
      teamId?: string;
      userId?: string;
      granularity?: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY';
    }>({
      query: ({ startDate, endDate, teamId, userId, granularity }) => {
        const params = new URLSearchParams();
        params.append('startDate', startDate);
        params.append('endDate', endDate);
        if (teamId) params.append('teamId', teamId);
        if (userId) params.append('userId', userId);
        if (granularity) params.append('granularity', granularity);
        
        return `/reports/productivity?${params.toString()}`;
      },
      transformResponse: (response: any) => response?.data || response,
      providesTags: ['Report'],
    }),

    // Get project summary
    getProjectSummary: builder.query<ProjectSummary, {
      projectId: string;
      includeTasks?: boolean;
      includeTeam?: boolean;
      includeTimeline?: boolean;
    }>({
      query: ({ projectId, includeTasks = true, includeTeam = true, includeTimeline = true }) => {
        const params = new URLSearchParams();
        params.append('includeTasks', includeTasks.toString());
        params.append('includeTeam', includeTeam.toString());
        params.append('includeTimeline', includeTimeline.toString());
        
        return `/reports/projects/${projectId}/summary?${params.toString()}`;
      },
      transformResponse: (response: any) => response?.data || response,
      providesTags: (result, error, { projectId }) => [{ type: 'Report', id: projectId }],
    }),

    // Get overdue tasks
    getOverdueTasks: builder.query<{
      content: OverdueTask[];
      totalElements: number;
      totalPages: number;
      size: number;
      number: number;
    }, {
      projectId?: string;
      assigneeId?: string;
      severity?: 'LOW' | 'MEDIUM' | 'HIGH';
      page?: number;
      size?: number;
      sort?: string;
    }>({
      query: ({ projectId, assigneeId, severity, page = 0, size = 20, sort }) => {
        const params = new URLSearchParams();
        params.append('page', page.toString());
        params.append('size', size.toString());
        if (projectId) params.append('projectId', projectId);
        if (assigneeId) params.append('assigneeId', assigneeId);
        if (severity) params.append('severity', severity);
        if (sort) params.append('sort', sort);
        
        return `/reports/overdue-tasks?${params.toString()}`;
      },
      transformResponse: (response: any) => response?.data || response,
      providesTags: ['Report'],
    }),

    // Get team workload
    getTeamWorkload: builder.query<TeamWorkload, {
      teamId: string;
      startDate: string;
      endDate: string;
      includeTasks?: boolean;
      includeBurnout?: boolean;
    }>({
      query: ({ teamId, startDate, endDate, includeTasks = false, includeBurnout = true }) => {
        const params = new URLSearchParams();
        params.append('teamId', teamId);
        params.append('startDate', startDate);
        params.append('endDate', endDate);
        params.append('includeTasks', includeTasks.toString());
        params.append('includeBurnout', includeBurnout.toString());
        
        return `/reports/team-workload?${params.toString()}`;
      },
      transformResponse: (response: any) => response?.data || response,
      providesTags: (result, error, { teamId }) => [{ type: 'Report', id: teamId }],
    }),

    // Get task completion trends
    getTaskCompletionTrends: builder.query<TaskCompletionTrends, {
      teamId?: string;
      projectId?: string;
      startDate: string;
      endDate: string;
      granularity?: 'DAILY' | 'WEEKLY' | 'MONTHLY';
    }>({
      query: ({ teamId, projectId, startDate, endDate, granularity }) => {
        const params = new URLSearchParams();
        params.append('startDate', startDate);
        params.append('endDate', endDate);
        if (teamId) params.append('teamId', teamId);
        if (projectId) params.append('projectId', projectId);
        if (granularity) params.append('granularity', granularity);
        
        return `/reports/task-completion-trends?${params.toString()}`;
      },
      transformResponse: (response: any) => response?.data || response,
      providesTags: ['Report'],
    }),

    // Export report
    exportReport: builder.mutation<Blob, ExportReportRequest>({
      query: (request) => ({
        url: '/reports/export',
        method: 'POST',
        body: request,
        responseHandler: (response) => response.blob(),
      }),
    }),

    // Get report templates
    getReportTemplates: builder.query<ReportTemplate[], { type?: string }>({
      query: ({ type }) => {
        const params = type ? `?type=${type}` : '';
        return `/reports/templates${params}`;
      },
      transformResponse: (response: any) => response?.data || response || [],
      providesTags: ['ReportTemplate'],
    }),

    // Schedule report
    scheduleReport: builder.mutation<ScheduledReport, ScheduleReportRequest>({
      query: (request) => ({
        url: '/reports/schedule',
        method: 'POST',
        body: request,
      }),
      invalidatesTags: ['ScheduledReport'],
    }),

    // Get scheduled reports
    getScheduledReports: builder.query<ScheduledReport[], void>({
      query: () => '/reports/scheduled',
      transformResponse: (response: any) => response?.data || response || [],
      providesTags: ['ScheduledReport'],
    }),

    // Update scheduled report
    updateScheduledReport: builder.mutation<ScheduledReport, { id: string; updates: Partial<ScheduleReportRequest> }>({
      query: ({ id, updates }) => ({
        url: `/reports/scheduled/${id}`,
        method: 'PUT',
        body: updates,
      }),
      invalidatesTags: ['ScheduledReport'],
    }),

    // Delete scheduled report
    deleteScheduledReport: builder.mutation<void, string>({
      query: (id) => ({
        url: `/reports/scheduled/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['ScheduledReport'],
    }),
  }),
});

export const {
  useGetProductivityMetricsQuery,
  useGetProjectSummaryQuery,
  useGetOverdueTasksQuery,
  useGetTeamWorkloadQuery,
  useGetTaskCompletionTrendsQuery,
  useExportReportMutation,
  useGetReportTemplatesQuery,
  useScheduleReportMutation,
  useGetScheduledReportsQuery,
  useUpdateScheduledReportMutation,
  useDeleteScheduledReportMutation,
} = reportApi;
