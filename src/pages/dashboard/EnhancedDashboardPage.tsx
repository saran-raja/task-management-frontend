import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Typography, Spin } from 'antd';
import ProjectStatistics from '../../components/dashboard/ProjectStatistics';
import TaskCompletionMetrics from '../../components/dashboard/TaskCompletionMetrics';
import TeamPerformanceAnalytics from '../../components/dashboard/TeamPerformanceAnalytics';
import PersonalProductivityChart from '../../components/dashboard/PersonalProductivityChart';
import TimeTrackingSummary from '../../components/dashboard/TimeTrackingSummary';
import ProjectKanbanWidget from '../../components/dashboard/ProjectKanbanWidget';
import MyTasksKanban from '../../components/dashboard/MyTasksKanban';
import { useGetProjectsQuery } from '../../services/projectService';
import { useGetTasksQuery } from '../../services/taskService';
import { useGetUsersQuery } from '../../services/userService';
import type { Task as TaskType } from '../../types/task';

const { Title } = Typography;

interface DashboardWidget {
  id: string;
  title: string;
  component: React.ReactNode;
  defaultSize: { w: number; h: number };
  minSize: { w: number; h: number };
  category: string;
  description: string;
}

const EnhancedDashboardPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);

  // Fetch data for dashboard components
  const { data: projectsData, isLoading: projectsLoading } = useGetProjectsQuery({
    page: 0,
    size: 100
  });

  const { data: tasksData, isLoading: tasksLoading } = useGetTasksQuery({
    page: 0,
    size: 1000
  });

  const { data: usersData, isLoading: usersLoading } = useGetUsersQuery({
    page: 0,
    size: 100
  });

  useEffect(() => {
    if (!projectsLoading && !tasksLoading && !usersLoading) {
      setIsLoading(false);
    }
  }, [projectsLoading, tasksLoading, usersLoading]);

  // Transform projects data to match expected interface
  const projects = (projectsData?.content || []).map((project: any) => ({
    ...project,
    progress: Math.floor(Math.random() * 100),
    totalTasks: tasks.filter(task => task.projectId === project.id).length,
    completedTasks: tasks.filter(task => task.projectId === project.id && task.status === 'DONE').length,
    overdueTasks: tasks.filter(task => task.projectId === project.id && task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'DONE').length,
    priority: 'MEDIUM' as const,
    teamSize: Math.floor(Math.random() * 8) + 2
  }));
  const tasks = tasksData?.content || [];
  const users = usersData?.content || [];

  // Calculate metrics for TaskCompletionMetrics
  const taskMetrics = {
    totalTasks: tasks.length,
    completedTasks: tasks.filter(task => task.status === 'DONE').length,
    inProgressTasks: tasks.filter(task => task.status === 'IN_PROGRESS').length,
    todoTasks: tasks.filter(task => task.status === 'TODO').length,
    overdueTasks: tasks.filter(task => task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'DONE').length,
    completedThisWeek: tasks.filter(task => task.status === 'DONE' && task.updatedAt && new Date(task.updatedAt) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length,
    completedLastWeek: Math.floor(Math.random() * 10) + 5,
    averageCompletionTime: 5.2,
    onTimeCompletionRate: Math.floor(Math.random() * 20) + 75,
    weeklyTrend: [
      { week: 'Week 1', completed: 8, created: 12 },
      { week: 'Week 2', completed: 6, created: 10 },
      { week: 'Week 3', completed: 10, created: 8 },
      { week: 'Week 4', completed: 12, created: 15 }
    ]
  };

  // Prepare team performance data
  const teamMembers = users.map((user: any) => ({
    id: user.id,
    name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username || 'Unknown User',
    email: user.email || '',
    avatarUrl: user.avatarUrl,
    role: user.role || 'MEMBER',
    tasksCompleted: tasks.filter(task => task.assigneeId === user.id && task.status === 'DONE').length,
    tasksInProgress: tasks.filter(task => task.assigneeId === user.id && task.status === 'IN_PROGRESS').length,
    tasksOverdue: tasks.filter(task => task.assigneeId === user.id && task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'DONE').length,
    completionRate: Math.floor(Math.random() * 40) + 60,
    averageTaskTime: Math.floor(Math.random() * 10) + 5,
    performanceScore: Math.floor(Math.random() * 40) + 60,
    weeklyProductivity: Math.floor(Math.random() * 30) + 70,
    lastActive: new Date().toISOString()
  }));

  const teamMetrics = {
    totalMembers: users.length,
    activeMembers: users.filter((user: any) => user.status === 'ACTIVE').length,
    averagePerformance: teamMembers.reduce((acc: number, member: any) => acc + member.performanceScore, 0) / teamMembers.length || 0,
    topPerformer: teamMembers.reduce((top: any, member: any) => member.performanceScore > (top?.performanceScore || 0) ? member : top, teamMembers[0] || null),
    teamProductivity: teamMembers.reduce((acc: number, member: any) => acc + member.weeklyProductivity, 0) / teamMembers.length || 0,
    completionRate: teamMembers.reduce((acc: number, member: any) => acc + member.completionRate, 0) / teamMembers.length || 0,
    collaborationScore: Math.floor(Math.random() * 30) + 70
  };

  // Personal productivity data (mock data for current user)
  const personalProductivityData = [
    { week: 'Week 1', completed: 8, created: 12 },
    { week: 'Week 2', completed: 6, created: 10 },
    { week: 'Week 3', completed: 10, created: 8 },
    { week: 'Week 4', completed: 12, created: 15 }
  ];

  // Time tracking summary data
  const timeTrackingData = {
    totalHours: 156.5,
    averageHoursPerUser: 7.8,
    totalUsers: users.length,
    totalProjects: projects.length
  };

  const dashboardWidgets: DashboardWidget[] = [
    {
      id: 'my-tasks-kanban',
      title: 'My Tasks',
      component: <MyTasksKanban tasks={tasks as any} maxTasksPerColumn={2} />,
      defaultSize: { w: 12, h: 4 },
      minSize: { w: 8, h: 3 },
      category: 'Tasks',
      description: 'Your assigned tasks in Kanban view'
    },
    {
      id: 'project-statistics',
      title: 'Project Overview',
      component: <ProjectStatistics projects={projects} />,
      defaultSize: { w: 8, h: 4 },
      minSize: { w: 6, h: 3 },
      category: 'Projects',
      description: 'Overview of all projects and their current status'
    },
    {
      id: 'task-completion',
      title: 'Task Completion Metrics',
      component: <TaskCompletionMetrics metrics={taskMetrics} />,
      defaultSize: { w: 6, h: 4 },
      minSize: { w: 4, h: 3 },
      category: 'Tasks',
      description: 'Task completion rates and productivity metrics'
    },
    {
      id: 'team-performance',
      title: 'Team Performance',
      component: <TeamPerformanceAnalytics teamMembers={teamMembers} teamMetrics={teamMetrics} />,
      defaultSize: { w: 8, h: 5 },
      minSize: { w: 6, h: 4 },
      category: 'Teams',
      description: 'Team collaboration and performance analytics'
    },
    ...projects.slice(0, 2).map((project: any) => ({
      id: `project-kanban-${project.id}`,
      title: `${project.name} Board`,
      component: <ProjectKanbanWidget project={project} tasks={tasks as any} maxTasksPerColumn={2} />,
      defaultSize: { w: 6, h: 4 },
      minSize: { w: 4, h: 3 },
      category: 'Projects',
      description: `Kanban board preview for ${project.name}`
    })),
    {
      id: 'personal-productivity',
      title: 'Personal Productivity',
      component: <PersonalProductivityChart data={personalProductivityData} />,
      defaultSize: { w: 6, h: 4 },
      minSize: { w: 4, h: 3 },
      category: 'Personal',
      description: 'Your personal productivity trends and metrics'
    },
    {
      id: 'time-tracking',
      title: 'Time Tracking Summary',
      component: <TimeTrackingSummary {...timeTrackingData} />,
      defaultSize: { w: 6, h: 3 },
      minSize: { w: 4, h: 2 },
      category: 'Time',
      description: 'Time tracking overview and statistics'
    }
  ];

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div style={{ padding: '24px', background: '#f5f5f5', minHeight: '100vh' }}>
      <Title level={2} style={{ marginBottom: '24px' }}>Enhanced Dashboard</Title>
      
      <Row gutter={[16, 16]}>
        {dashboardWidgets.map((widget) => (
          <Col 
            key={widget.id}
            xs={24} 
            sm={24} 
            md={widget.defaultSize.w >= 8 ? 24 : 12} 
            lg={widget.defaultSize.w >= 8 ? 16 : 8}
            xl={widget.defaultSize.w >= 8 ? 16 : 8}
          >
            <Card
              title={widget.title}
              style={{ height: `${widget.defaultSize.h * 100}px`, minHeight: `${widget.minSize.h * 100}px` }}
              bodyStyle={{ height: 'calc(100% - 57px)', overflow: 'auto' }}
            >
              {widget.component}
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default EnhancedDashboardPage;
