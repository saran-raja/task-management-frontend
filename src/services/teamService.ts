import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// Types
export interface TeamMember {
  id: string;
  userId?: string; // Some API responses use userId instead of id
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  avatarUrl?: string;
  role?: 'ADMIN' | 'MEMBER' | 'MANAGER' | 'ROLE_ADMIN';
}

export interface Team {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  tenantId?: string; // Added for multi-tenancy support
  members: TeamMember[];
}

export interface TeamRequest {
  name: string;
  description?: string;
  memberEmails?: string[];
}

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

// Create the API instance
export const teamApi = createApi({
  reducerPath: 'teamApi',
  baseQuery: fetchBaseQuery({
    baseUrl: `${baseUrl}/teams`,
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('token');
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['Team'],
  endpoints: (builder) => ({
    // Get all teams with pagination and filtering
    getTeams: builder.query<{ content: Team[]; totalElements: number }, { page: number; size: number; search?: string }>({
      query: ({ page = 0, size = 10, search }) => {
        const params = new URLSearchParams();
        params.append('page', String(page));
        params.append('size', String(size));
        if (search) {
          params.append('search', search);
        }
        return `?${params.toString()}`;
      },
      transformResponse: (response: any) => {
        // Handle the nested response structure
        if (response?.data) {
          return {
            content: response.data.content || [],
            totalElements: response.data.page?.totalElements || 0
          };
        }
        return { content: [], totalElements: 0 };
      },
      providesTags: (result) =>
        result?.content
          ? [
              ...result.content.map(({ id }: { id: string }) => ({ type: 'Team' as const, id })),
              { type: 'Team', id: 'LIST' }
            ]
          : [{ type: 'Team', id: 'LIST' }],
      async onQueryStarted(args, { queryFulfilled }) {
        try {
          const result = await queryFulfilled;
        } catch (err) {
          // Error handling removed
        }
      },
    }),
    
    // Get team by ID
    getTeamById: builder.query<Team, string>({
      query: (id) => `/${id}`,
      providesTags: (result, error, id) => [{ type: 'Team', id }],
    }),
    
    // Create a new team
    createTeam: builder.mutation<Team, TeamRequest>({
      query: (team) => ({
        url: '',
        method: 'POST',
        body: team,
      }),
      invalidatesTags: [{ type: 'Team', id: 'LIST' }],
    }),
    
    // Update a team
    updateTeam: builder.mutation<Team, { id: string; team: Partial<TeamRequest> }>({
      query: ({ id, team }) => ({
        url: `/${id}`,
        method: 'PUT',
        body: team,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Team', id },
        { type: 'Team', id: 'LIST' },
      ],
    }),
    
    // Delete a team
    deleteTeam: builder.mutation<void, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'Team', id },
        { type: 'Team', id: 'LIST' },
      ],
    }),
    
    // Add member to team
    addTeamMember: builder.mutation<Team, { teamId: string; userId: string }>({
      query: ({ teamId, userId }) => ({
        url: `/${teamId}/members/${userId}`,
        method: 'POST',
      }),
      invalidatesTags: (result, error, { teamId }) => [
        { type: 'Team', id: teamId },
        { type: 'Team', id: 'LIST' },
      ],
    }),
    
    // Update team member role
    updateTeamMember: builder.mutation<Team, { teamId: string; userId: string; role: 'ADMIN' | 'MEMBER' | 'ROLE_ADMIN' }>({
      query: ({ teamId, userId, ...body }) => ({
        url: `/${teamId}/members/${userId}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (result, error, { teamId }) => [
        { type: 'Team', id: teamId },
        { type: 'Team', id: 'LIST' },
      ],
    }),
    
    // Remove member from team
    removeTeamMember: builder.mutation<Team, { teamId: string; userId: string }>({
      query: ({ teamId, userId }) => ({
        url: `/${teamId}/members/${userId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, { teamId }) => [
        { type: 'Team', id: teamId },
        { type: 'Team', id: 'LIST' },
      ],
    }),

    // Get team statistics
    getTeamStatistics: builder.query<any, { id: string; timeRange?: string }>({  
      query: ({ id, timeRange }) => {
        const params = timeRange ? `?timeRange=${timeRange}` : '';
        return `/teams/${id}/statistics${params}`;
      },
      transformResponse: (response: any) => response?.data || response,
      providesTags: (result, error, { id }) => [{ type: 'Team', id }],
    }),

    // Request to join team
    requestToJoinTeam: builder.mutation<void, { id: string; message?: string }>({  
      query: ({ id, message }) => ({
        url: `/teams/${id}/join-requests`,
        method: 'POST',
        body: { message },
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Team', id }],
    }),

    // Get team members by team ID
    getTeamMembers: builder.query<TeamMember[], string>({
      query: (teamId) => `/${teamId}/members`,
      transformResponse: (response: any) => {
        if (response?.data) {
          return response.data;
        }
        return response || [];
      },
      providesTags: (result, error, teamId) => [
        { type: 'Team', id: teamId },
        ...(result || []).map(({ id }) => ({ type: 'Team' as const, id: `${teamId}-member-${id}` })),
      ],
    }),

    // Get team projects
    getTeamProjects: builder.query<any[], string>({
      query: (teamId) => `/${teamId}/projects`,
      transformResponse: (response: any) => {
        if (response?.data?.content) {
          return response.data.content;
        }
        if (response?.data) {
          return response.data;
        }
        return response || [];
      },
      providesTags: (result, error, teamId) => [
        { type: 'Team', id: `${teamId}-projects` },
      ],
    }),

    // Get team activity
    getTeamActivity: builder.query<any[], string>({
      query: (teamId) => `/${teamId}/activity`,
      transformResponse: (response: any) => {
        if (response?.data?.content) {
          return response.data.content;
        }
        if (response?.data) {
          return response.data;
        }
        return response || [];
      },
      providesTags: (result, error, teamId) => [
        { type: 'Team', id: `${teamId}-activity` },
      ],
    }),
  })
});

// Export the API hooks
export const {
  useGetTeamsQuery,
  useGetTeamByIdQuery,
  useCreateTeamMutation,
  useUpdateTeamMutation,
  useDeleteTeamMutation,
  useAddTeamMemberMutation,
  useRemoveTeamMemberMutation,
  useUpdateTeamMemberMutation,
  useGetTeamStatisticsQuery,
  useRequestToJoinTeamMutation,
  useGetTeamMembersQuery,
  useGetTeamProjectsQuery,
  useGetTeamActivityQuery,
} = teamApi;

export default teamApi;
