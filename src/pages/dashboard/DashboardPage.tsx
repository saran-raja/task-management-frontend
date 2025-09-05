import React, { useState, useEffect } from 'react';
import { message } from 'antd';
import { Line, Bar } from '@ant-design/charts';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { 
  Row, 
  Col, 
  Typography, 
  Space,
  List,
  Skeleton,
  Progress,
  Badge,
  Tabs,
  Button,
  Dropdown,
  Menu,
  Card,
  Avatar,
  Tag,
  Statistic,
  Spin,
  Modal
} from 'antd';
import { useUserPermissions } from '../../hooks/useUserPermissions';
import ProjectStatistics from '../../components/dashboard/ProjectStatistics';
import TaskCompletionMetrics from '../../components/dashboard/TaskCompletionMetrics';
import TeamPerformanceAnalytics from '../../components/dashboard/TeamPerformanceAnalytics';
import PersonalProductivityChart from '../../components/dashboard/PersonalProductivityChart';
import TimeTrackingSummary from '../../components/dashboard/TimeTrackingSummary';
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  UserOutlined,
  ProjectOutlined,
  BellOutlined,
  CalendarOutlined,
  TeamOutlined,
  BarChartOutlined,
  DownOutlined,
  RightOutlined,
  SettingOutlined,
  EditOutlined,
  CheckOutlined,
  PlusOutlined,
  FileTextOutlined,
  ThunderboltOutlined,
  TrophyOutlined,
  AlertOutlined,
  SyncOutlined,
  EyeOutlined
} from '@ant-design/icons';
import { useAppSelector } from '../../redux/hooks';
import { useGetTasksQuery } from '../../services/taskService';
import { useGetUsersQuery, type User as ServiceUser } from '../../services/userService';
import { useGetProjectsQuery } from '../../services/projectService';
import { useGetNotificationsQuery } from '../../services/notificationService';
import type { Task, TaskStatus } from '../../types/task';
import type { User } from '../../types/user';
import type { Project as ProjectType } from '../../types/project';
import { Link, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

const { Title, Text } = Typography;

const dashboardContainerStyle: React.CSSProperties = {
  padding: '24px 32px',
  maxWidth: '1600px',
  margin: '0 auto',
  backgroundColor: '#f5f7fa',
  minHeight: '100vh'
};

const statisticCardStyle: React.CSSProperties = {
  borderRadius: '12px',
  boxShadow: '0 4px 12px 0 rgba(0, 0, 0, 0.05)',
  height: '100%',
  border: 'none',
  transition: 'transform 0.2s, box-shadow 0.2s'
};

const statisticCardHoverStyle: React.CSSProperties = {
  transform: 'translateY(-2px)',
  boxShadow: '0 6px 16px 0 rgba(0, 0, 0, 0.08)'
};


const contentCardStyle: React.CSSProperties = {
  marginBottom: '24px',
  borderRadius: '12px',
  boxShadow: '0 4px 12px 0 rgba(0, 0, 0, 0.03)',
  minHeight: '340px',
  maxHeight: '420px',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  border: '1px solid #f0f2f5',
  transition: 'box-shadow 0.3s'
};

const contentCardBodyStyle: React.CSSProperties = {
  flex: 1,
  padding: '16px',
  overflowY: 'auto',
  minHeight: 0,
  height: '100%'
};

const activityItemStyle: React.CSSProperties = {
  padding: '8px 0',
  borderBottom: '1px solid #f0f0f0'
};



interface Activity {
  id: string;
  type: 'task' | 'project' | 'comment' | 'update';
  action: string;
  title: string;
  time: string;
  user?: {
    name: string;
    avatar?: string;
  };
  link?: string;
}

const getStatusTag = (status: TaskStatus) => {
  switch (status) {
    case 'TODO':
      return <Tag icon={<ClockCircleOutlined />} color="default">To Do</Tag>;
    case 'IN_PROGRESS':
      return <Tag color="processing">In Progress</Tag>;
    case 'IN_REVIEW':
      return <Tag color="warning">In Review</Tag>;
    case 'DONE':
      return <Tag icon={<CheckCircleOutlined />} color="success">Done</Tag>;
    case 'BLOCKED':
      return <Tag icon={<ExclamationCircleOutlined />} color="error">Blocked</Tag>;
    default:
      return <Tag>{status}</Tag>;
  }
};

const DashboardPage: React.FC = () => {
  const { hasPermissions } = useUserPermissions();
  const navigate = useNavigate();
  const { user } = useAppSelector((state) => state.auth);
  const [activeTab, setActiveTab] = useState('overview');
  // Fetch user permissions after login
  const { isLoading: permissionsLoading } = useUserPermissions();

  // Fetch notifications as real activity
  const {
  data: notificationsData = [],
  isLoading: isLoadingNotifications,
  error: notificationsError
} = useGetNotificationsQuery({ limit: 10 });

useEffect(() => {
  if (notificationsError && 'status' in notificationsError && notificationsError.status === 403) {
    message.warning('You do not have permission to view notifications.');
  } else if (notificationsError) {
    message.warning('Failed to load notifications.');
  }
}, [notificationsError]);
  
  // Helper function to extract user name from notification message
  const extractUserNameFromMessage = (message: string): string => {
    // For comment notifications: "John Doe commented on task: Task Title"
    if (message.includes(' commented on task:')) {
      const match = message.match(/^(.+?) commented on task:/);
      return match ? match[1] : 'Unknown User';
    }
    // For assignment notifications: "Task assigned to you by John Doe"
    if (message.includes(' assigned ') && message.includes(' by ')) {
      const match = message.match(/ by (.+)$/);
      return match ? match[1] : 'Unknown User';
    }
    // For other notifications, try to extract name from beginning
    const words = message.split(' ');
    if (words.length >= 2 && !words[0].toLowerCase().includes('task') && !words[0].toLowerCase().includes('project')) {
      return words.slice(0, 2).join(' ');
    }
    return 'System';
  };

  const notifications: Activity[] = notificationsData.map((n: any) => ({
    id: n.id,
    type: (n.relatedEntityType?.toLowerCase() || 'update') as Activity['type'],
    action: n.message?.includes('commented') ? 'commented on' : (n.type ? n.type.replace(/_/g, ' ').toLowerCase() : 'updated'),
    title: n.message?.includes('commented') ? n.message.split('commented on task: ')[1] || n.message : (n.title || n.message),
    time: n.createdAt,
    user: { 
      name: extractUserNameFromMessage(n.message || ''), 
      avatar: undefined 
    },
    link: n.relatedEntityType && n.relatedEntityId ? `/${n.relatedEntityType.toLowerCase()}s/${n.relatedEntityId}` : undefined
  }));

  // Fetch recent tasks
  const { data: tasksData, isLoading: isLoadingTasks } = useGetTasksQuery({
    page: 0,
    size: 10,
    sortBy: 'dueDate',
    sortDirection: 'asc',
    status: ['IN_PROGRESS', 'TODO'],
  } as any); // Type assertion to bypass type checking temporarily

  // Fetch projects data
  const { data: projectsData, isLoading: isLoadingProjects } = useGetProjectsQuery({
    page: 0,
    size: 5,
    sort: 'updatedAt,desc',
  });

  // Fetch team members (only for managers/admins)
  const { data: usersData, isLoading: isLoadingUsers } = useGetUsersQuery({
    page: 0,
    size: 5,
  });

  // Transform real API data for dashboard components
  const transformProjectsForDashboard = () => {
    if (!projectsData?.content || projectsData.content.length === 0) {
      return [];
    }
    return projectsData.content.map(project => {
      // Calculate progress using real task data
      const projectTasks = tasksData?.content?.filter((task: any) => task.projectId === project.id) || [];
      const totalTasks = projectTasks.length;
      const completedTasks = projectTasks.filter((task: any) => task.status === 'DONE').length;
      const overdueTasks = projectTasks.filter((task: any) => task.dueDate && dayjs(task.dueDate).isBefore(dayjs()) && task.status !== 'DONE').length;
      const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
      return {
        id: project.id,
        name: project.name,
        status: project.status,
        progress,
        totalTasks,
        completedTasks,
        overdueTasks,
        dueDate: project.endDate,
        priority: (project as any).priority || 'MEDIUM',
        teamSize: project.members?.length || 0
      };
    });
  };

  // Team analytics using real user/task data
  const transformUsersForTeamAnalytics = () => {
    if (!usersData?.content) return [];
    return usersData.content.map((user: any) => {
      const userTasks = tasksData?.content?.filter((task: any) => task.assigneeId === user.guuid) || [];
      const tasksCompleted = userTasks.filter((task: any) => task.status === 'DONE').length;
      const tasksInProgress = userTasks.filter((task: any) => task.status === 'IN_PROGRESS').length;
      const tasksOverdue = userTasks.filter((task: any) => task.dueDate && dayjs(task.dueDate).isBefore(dayjs()) && task.status !== 'DONE').length;
      const completionRate = userTasks.length > 0 ? Math.round((tasksCompleted / userTasks.length) * 100) : 0;
      return {
        id: user.guuid,
        name: `${user.firstName} ${user.lastName}`,
        email: user.email,
        avatarUrl: user.avatarUrl || '',
        role: user.roles[0]?.name || 'Team Member',
        tasksCompleted,
        tasksInProgress,
        tasksOverdue,
        completionRate,
        averageTaskTime: null, // Only set if real data is available
        performanceScore: completionRate, // Use completionRate as performanceScore if nothing else
        weeklyProductivity: null, // Only set if real data is available
        lastActive: user.lastLogin || new Date().toISOString()
      };
    });
  };


  const transformTasksForMetrics = () => {
    const allTasks = tasksData?.content || [];
    const totalTasks = allTasks.length;
    const completedTasks = allTasks.filter(task => task.status === 'DONE').length;
    const inProgressTasks = allTasks.filter(task => task.status === 'IN_PROGRESS').length;
    const todoTasks = allTasks.filter(task => task.status === 'TODO').length;
    const overdueTasks = allTasks.filter(task =>
      task.dueDate && dayjs(task.dueDate).isBefore(dayjs()) && task.status !== 'DONE'
    ).length;

    // Generate realistic weekly data based on actual task creation/completion dates
    const generateWeeklyTrend = () => {
      const weeks = [];
      const now = dayjs();
      
      for (let i = 3; i >= 0; i--) {
        const weekStart = now.subtract(i, 'week').startOf('week');
        const weekEnd = weekStart.endOf('week');
        const weekLabel = `Week ${4 - i}`;
        
        const tasksCompletedThisWeek = allTasks.filter(task => 
          task.status === 'DONE' && 
          task.updatedAt && 
          dayjs(task.updatedAt).isAfter(weekStart) && dayjs(task.updatedAt).isBefore(weekEnd)
        ).length;
        
        const tasksCreatedThisWeek = allTasks.filter(task => 
          task.createdAt && 
          dayjs(task.createdAt).isAfter(weekStart) && dayjs(task.createdAt).isBefore(weekEnd)
        ).length;
        
        weeks.push({
          week: weekLabel,
          completed: tasksCompletedThisWeek,
          created: tasksCreatedThisWeek
        });
      }
      
      return weeks;
    };

    const weeklyTrend = generateWeeklyTrend();

    return {
      totalTasks,
      completedTasks,
      inProgressTasks,
      todoTasks,
      overdueTasks,
      completedThisWeek: weeklyTrend[3]?.completed || 0,
      completedLastWeek: weeklyTrend[2]?.completed || 0,
      averageCompletionTime: 24, // Could be calculated from real data if available
      onTimeCompletionRate: Math.floor((completedTasks - overdueTasks) / Math.max(completedTasks, 1) * 100),
      weeklyTrend
    };
  };


  const teamMembers = transformUsersForTeamAnalytics();
  const topPerformer = teamMembers.reduce((top: any, member: any) =>
    member.performanceScore > (top?.performanceScore || 0) ? member : top, teamMembers[0]
  );

  // Calculate real time tracking data from tasks
  const calculateTimeTrackingData = () => {
    const allTasks = tasksData?.content || [];
    const totalUsers = usersData?.totalElements || 0;
    const totalProjects = projectsData?.totalElements || 0;
    
    // Calculate estimated hours based on task complexity and status
    const calculateTaskHours = (task: any) => {
      const baseHours = {
        'LOW': 2,
        'MEDIUM': 8,
        'HIGH': 16,
        'URGENT': 24
      };
      const priorityHours = baseHours[task.priority as keyof typeof baseHours] || 8;
      
      // If task is completed, use full estimated hours
      if (task.status === 'DONE') return priorityHours;
      // If in progress, use partial hours based on time since start
      if (task.status === 'IN_PROGRESS') return priorityHours * 0.6;
      // If todo, no hours logged yet
      return 0;
    };
    
    const totalHours = allTasks.reduce((sum, task) => sum + calculateTaskHours(task), 0);
    const averageHoursPerUser = totalUsers > 0 ? totalHours / totalUsers : 0;
    
    return {
      totalHours: Math.round(totalHours * 10) / 10, // Round to 1 decimal
      averageHoursPerUser: Math.round(averageHoursPerUser * 10) / 10,
      totalUsers,
      totalProjects
    };
  };

  const teamMetrics = {
    totalMembers: usersData?.totalElements || 0,
    activeMembers: teamMembers.filter((m: any) => dayjs(m.lastActive).isAfter(dayjs().subtract(7, 'day'))).length,
    averagePerformance: Math.floor(teamMembers.reduce((sum: any, m: any) => sum + m.performanceScore, 0) / Math.max(teamMembers.length, 1)),
    topPerformer: topPerformer || teamMembers[0],
    teamProductivity: Math.floor(teamMembers.reduce((sum: any, m: any) => sum + m.weeklyProductivity, 0) / Math.max(teamMembers.length, 1)),
    completionRate: Math.floor(teamMembers.reduce((sum: any, m: any) => sum + m.completionRate, 0) / Math.max(teamMembers.length, 1)),
    collaborationScore: Math.floor(Math.random() * 20) + 70 // Mock data
  };

  // Mock activity data - in a real app, this would come from an API

  const stats = [
    {
      title: 'My Tasks',
      value: tasksData?.totalElements || 0,
      icon: <ProjectOutlined style={{
        color: '#fff',
        fontSize: '24px',
        backgroundColor: '#1890ff',
        borderRadius: '50%',
        padding: '12px',
        width: '48px',
        height: '48px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }} />,
      color: '#1890ff',
      backgroundColor: '#e6f7ff'
    },
    {
      title: 'In Progress',
      value: tasksData?.content?.filter(task => task.status === 'IN_PROGRESS').length || 0,
      icon: <ClockCircleOutlined style={{
        color: '#fff',
        fontSize: '24px',
        backgroundColor: '#faad14',
        borderRadius: '50%',
        padding: '12px',
        width: '48px',
        height: '48px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }} />,
      color: '#faad14',
      backgroundColor: '#fffbe6'
    },
    {
      title: 'Active Projects',
      value: projectsData?.totalElements || 0,
      icon: <BarChartOutlined style={{
        color: '#fff',
        fontSize: '24px',
        backgroundColor: '#722ed1',
        borderRadius: '50%',
        padding: '12px',
        width: '48px',
        height: '48px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }} />,
      color: '#722ed1',
      backgroundColor: '#f9f0ff'
    },
    {
      title: 'Team Members',
      value: usersData?.totalElements || 0,
      icon: <TeamOutlined style={{
        color: '#fff',
        fontSize: '24px',
        backgroundColor: '#52c41a',
        borderRadius: '50%',
        padding: '12px',
        width: '48px',
        height: '48px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }} />,
      color: '#52c41a',
      backgroundColor: '#f6ffed'
    },
  ];

  // Calculate project progress for each project
  // In a real app, we would fetch tasks for each project here
  // For now, we'll return a random progress value as a placeholder
  const getProjectProgress = (project: ProjectType): number => {
    // This is a placeholder - in a real app, we would fetch tasks for this project
    // and calculate the actual progress
    return Math.floor(Math.random() * 100);
  };

  // Get upcoming deadlines (tasks due in the next 7 days)
  const upcomingDeadlines = tasksData?.content
    ?.filter(task => task.dueDate && dayjs(task.dueDate).isAfter(dayjs()) && dayjs(task.dueDate).isBefore(dayjs().add(7, 'day')))
    .sort((a, b) => dayjs(a.dueDate).valueOf() - dayjs(b.dueDate).valueOf()) || [];

  // Get recent activities
  const recentActivities = notifications.slice(0, 5);

  // Recent Activity Feed Component
  const RecentActivityFeed = () => {
    // Create real activity feed from tasks and notifications
    const recentTaskActivities = tasksData?.content?.slice(0, 3).map(task => ({
      id: `task-${task.id}`,
      type: 'TASK_UPDATE',
      title: `Task "${task.title}" updated`,
      message: `Status: ${task.status} | Priority: ${task.priority}`,
      createdAt: task.updatedAt || task.createdAt,
      user: task.assignee || { username: 'System' }
    })) || [];

    const combinedActivities = [
      ...recentTaskActivities,
      ...notifications.slice(0, 2).map(notif => ({
        ...notif,
        createdAt: (notif as any).time || (notif as any).createdAt || new Date().toISOString(),
        user: { username: 'System' }
      }))
    ].sort((a, b) => dayjs(b.createdAt).valueOf() - dayjs(a.createdAt).valueOf()).slice(0, 5);

    return (
      <Card
        style={{
          ...contentCardStyle,
          flex: 1,
          display: 'flex',
          flexDirection: 'column'
        }}
        bodyStyle={{
          ...contentCardBodyStyle,
          flex: 1,
          display: 'flex',
          flexDirection: 'column'
        }}
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <BellOutlined style={{ color: '#1890ff' }} />
            <span>Recent Activity</span>
          </div>
        }
        extra={
          <Button type="text" size="small" icon={<EyeOutlined />}>
            View All
          </Button>
        }
      >
        <List
          dataSource={combinedActivities}
          renderItem={(activity: any) => (
            <List.Item style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%' }}>
                <Avatar 
                  size={32} 
                  icon={<UserOutlined />} 
                  style={{ 
                    backgroundColor: activity.type === 'TASK_ASSIGNED' ? '#52c41a' : '#1890ff' 
                  }} 
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '14px', marginBottom: 4 }}>
                    <Text strong>{activity.title || 'System Notification'}</Text>
                  </div>
                  <div style={{ fontSize: '12px', color: '#666', marginBottom: 4 }}>
                    {activity.message || activity.content || 'No details available'}
                  </div>
                  <div style={{ fontSize: '11px', color: '#999' }}>
                    {dayjs(activity.createdAt).fromNow()}
                  </div>
                </div>
                <Badge 
                  color={activity.type === 'TASK_ASSIGNED' ? '#52c41a' : activity.type === 'TASK_UPDATE' ? '#faad14' : '#1890ff'} 
                  style={{ marginLeft: 8 }}
                />
              </div>
            </List.Item>
          )}
          locale={{ emptyText: 'No recent activity' }}
        />
      </Card>
    );
  };

  // Quick Actions Widget Component
  const QuickActionsWidget = () => {
    const quickActions = [
      { 
        title: 'Create Task', 
        icon: <PlusOutlined />, 
        color: '#1890ff', 
        action: () => navigate('/tasks/create')
      },
      { 
        title: 'New Project', 
        icon: <ProjectOutlined />, 
        color: '#52c41a', 
        action: () => navigate('/projects/create')
      },
      { 
        title: 'View Teams', 
        icon: <TeamOutlined />, 
        color: '#722ed1', 
        action: () => navigate('/teams')
      },
      { 
        title: 'Reports', 
        icon: <FileTextOutlined />, 
        color: '#fa8c16', 
        action: () => navigate('/reports')
      }
    ];

    return (
      <Card
        style={{
          ...contentCardStyle,
          flex: 1,
          display: 'flex',
          flexDirection: 'column'
        }}
        bodyStyle={{
          ...contentCardBodyStyle,
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center'
        }}
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ThunderboltOutlined style={{ color: '#1890ff' }} />
            <span>Quick Actions</span>
          </div>
        }
      >
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: '1fr 1fr', 
          gap: 12,
          padding: '8px 0'
        }}>
          {quickActions.map((action, index) => (
            <Button
              key={index}
              type="default"
              size="large"
              icon={action.icon}
              onClick={action.action}
              style={{
                height: '60px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                border: `1px solid ${action.color}`,
                color: action.color,
                background: `${action.color}08`
              }}
            >
              <span style={{ fontSize: '12px', marginTop: 4 }}>{action.title}</span>
            </Button>
          ))}
        </div>
      </Card>
    );
  };

  // Team Workload Overview Component
  const TeamWorkloadOverview = () => {
    // Create user lookup map for proper assignee resolution
    const userMap = React.useMemo(() => {
      const map = new Map();
      if (Array.isArray(usersData)) {
        usersData.forEach((user: any) => {
          map.set(user.id, user);
        });
      }
      return map;
    }, [usersData]);

    const teamWorkload = (Array.isArray(usersData) ? usersData : []).slice(0, 5).map((user: any) => {
      // Handle assigneeId field from task data
      const userTasks = tasksData?.content?.filter(task => 
        task.assigneeId === user.id
      ) || [];
      const completedTasks = userTasks.filter(task => task.status === 'DONE');
      const workloadPercentage = userTasks.length > 0 ? (completedTasks.length / userTasks.length) * 100 : 0;
      
      return {
        ...user,
        totalTasks: userTasks.length,
        completedTasks: completedTasks.length,
        workloadPercentage: Math.round(workloadPercentage)
      };
    });

    return (
      <Card
        style={{
          ...contentCardStyle,
          flex: 1,
          display: 'flex',
          flexDirection: 'column'
        }}
        bodyStyle={{
          ...contentCardBodyStyle,
          flex: 1,
          display: 'flex',
          flexDirection: 'column'
        }}
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <TeamOutlined style={{ color: '#1890ff' }} />
            <span>Team Workload</span>
          </div>
        }
      >
        <List
          dataSource={teamWorkload}
          renderItem={(member: any) => (
            <List.Item style={{ padding: '12px 0' }}>
              <div style={{ width: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Avatar 
                      size={24} 
                      src={member.avatarUrl}
                      icon={<UserOutlined />}
                      style={{ backgroundColor: '#1890ff' }}
                    >
                      {member.firstName?.[0]}{member.lastName?.[0]}
                    </Avatar>
                    <Text strong style={{ fontSize: '14px' }}>
                      {member.firstName && member.lastName 
                        ? `${member.firstName} ${member.lastName}`
                        : member.username || member.email || 'Unknown User'
                      }
                    </Text>
                  </div>
                  <Text style={{ fontSize: '12px', color: '#666' }}>
                    {member.completedTasks}/{member.totalTasks} tasks
                  </Text>
                </div>
                <Progress 
                  percent={member.workloadPercentage} 
                  size="small"
                  strokeColor={member.workloadPercentage > 80 ? '#52c41a' : member.workloadPercentage > 50 ? '#faad14' : '#ff4d4f'}
                  showInfo={false}
                />
              </div>
            </List.Item>
          )}
          locale={{ emptyText: 'No team members found' }}
        />
      </Card>
    );
  };

  // Project Health Metrics Component
  const ProjectHealthMetrics = () => {
    const projectHealth = projectsData?.content?.slice(0, 4).map((project: any) => {
      const projectTasks = tasksData?.content?.filter(task => task.projectId === project.id) || [];
      const completedTasks = projectTasks.filter(task => task.status === 'DONE');
      const overdueTasks = projectTasks.filter(task => 
        task.dueDate && dayjs(task.dueDate).isBefore(dayjs()) && task.status !== 'DONE'
      );
      
      const healthScore = projectTasks.length > 0 
        ? Math.round(((completedTasks.length / projectTasks.length) * 0.7 + 
            ((projectTasks.length - overdueTasks.length) / projectTasks.length) * 0.3) * 100)
        : 100;

      return {
        ...project,
        healthScore,
        totalTasks: projectTasks.length,
        completedTasks: completedTasks.length,
        overdueTasks: overdueTasks.length
      };
    }) || [];

    return (
      <Card
        style={contentCardStyle}
        bodyStyle={contentCardBodyStyle}
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <TrophyOutlined style={{ color: '#1890ff' }} />
            <span>Project Health</span>
          </div>
        }
      >
        <div style={{ padding: '8px 0' }}>
          {projectHealth.map((project: any) => (
            <div key={project.id} style={{ marginBottom: 16, padding: '12px', background: '#fafafa', borderRadius: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <Text strong style={{ fontSize: '14px' }}>{project.name}</Text>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  {project.healthScore >= 80 ? (
                    <Badge color="#52c41a" />
                  ) : project.healthScore >= 60 ? (
                    <Badge color="#faad14" />
                  ) : (
                    <Badge color="#ff4d4f" />
                  )}
                  <Text style={{ fontSize: '12px', fontWeight: 600 }}>
                    {project.healthScore}%
                  </Text>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#666', marginBottom: 6 }}>
                <span>Tasks: {project.totalTasks}</span>
                <span>Completed: {project.completedTasks}</span>
                <span>Overdue: {project.overdueTasks}</span>
              </div>
              <Progress 
                percent={project.healthScore} 
                size="small"
                strokeColor={project.healthScore >= 80 ? '#52c41a' : project.healthScore >= 60 ? '#faad14' : '#ff4d4f'}
                showInfo={false}
              />
            </div>
          ))}
          {projectHealth.length === 0 && (
            <div style={{ textAlign: 'center', color: '#999', padding: '20px 0' }}>
              No projects available
            </div>
          )}
        </div>
      </Card>
    );
  };


  // Calendar Widget Component
  const CalendarWidget = () => {
    // Get all upcoming tasks with due dates (next 14 days)
    const allUpcomingTasks = tasksData?.content?.filter(task => 
      task.dueDate && 
      dayjs(task.dueDate).isAfter(dayjs()) && 
      dayjs(task.dueDate).isBefore(dayjs().add(14, 'day'))
    ).sort((a, b) => dayjs(a.dueDate).valueOf() - dayjs(b.dueDate).valueOf()) || [];

    const upcomingEvents = allUpcomingTasks.slice(0, 5).map(task => {
      const isOverdue = dayjs(task.dueDate).isBefore(dayjs());
      const isUrgent = dayjs(task.dueDate).isBefore(dayjs().add(2, 'days'));
      
      // Get assignee details from usersData
      const assigneeId = task.assigneeId;
      const assignee = Array.isArray(usersData) 
        ? usersData.find((user: any) => user.id === assigneeId)
        : null;
      
      return {
        type: 'task',
        title: task.title,
        date: task.dueDate,
        color: isOverdue ? '#ff4d4f' : isUrgent ? '#faad14' : '#52c41a',
        priority: task.priority,
        status: task.status,
        assignee: assignee,
        assigneeDisplay: assignee 
          ? `${assignee.firstName || ''} ${assignee.lastName || ''}`.trim() || assignee.username || assignee.email
          : 'Unassigned'
      };
    });

    return (
      <Card
        style={contentCardStyle}
        bodyStyle={contentCardBodyStyle}
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <CalendarOutlined style={{ color: '#1890ff' }} />
            <span>Upcoming Events</span>
          </div>
        }
      >
        <List
          dataSource={upcomingEvents}
          renderItem={(event: any) => (
            <List.Item style={{ padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%' }}>
                <Badge color={event.color} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '13px', fontWeight: 500, marginBottom: 2 }}>
                    {event.title}
                  </div>
                  <div style={{ fontSize: '11px', color: '#666' }}>
                    {dayjs(event.date).format('MMM DD, YYYY')} • {dayjs(event.date).fromNow()}
                  </div>
                  <div style={{ fontSize: '10px', color: '#999', marginTop: 2 }}>
                    Priority: {event.priority} | Status: {event.status} | Assignee: {event.assigneeDisplay}
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                  <Tag color={event.priority === 'HIGH' ? 'red' : event.priority === 'MEDIUM' ? 'orange' : 'green'}>
                    {event.priority}
                  </Tag>
                  <Tag color={event.status === 'DONE' ? 'green' : event.status === 'IN_PROGRESS' ? 'blue' : 'default'}>
                    {event.status}
                  </Tag>
                </div>
              </div>
            </List.Item>
          )}
          locale={{ emptyText: 'No upcoming tasks' }}
        />
      </Card>
    );
  };

  // Profile Status Card Component
  const ProfileStatusCard = () => {
    const currentUser = useAppSelector(state => state.auth.user);
    const [status, setStatus] = useState<'available' | 'busy' | 'away' | 'offline'>('available');
    const [customMessage, setCustomMessage] = useState('');
    const [isEditing, setIsEditing] = useState(false);

    const statusConfig = {
      available: { color: '#52c41a', text: 'Available', icon: <CheckOutlined /> },
      busy: { color: '#ff4d4f', text: 'Busy', icon: <ClockCircleOutlined /> },
      away: { color: '#faad14', text: 'Away', icon: <ExclamationCircleOutlined /> },
      offline: { color: '#8c8c8c', text: 'Offline', icon: <UserOutlined /> }
    };

    const handleStatusChange = (newStatus: typeof status) => {
      setStatus(newStatus);
      message.success(`Status updated to ${statusConfig[newStatus].text}`);
    };

    const handleMessageSave = () => {
      setIsEditing(false);
      if (customMessage.trim()) {
        message.success('Status message updated');
      }
    };

    const statusMenu = (
      <Menu onClick={({ key }) => handleStatusChange(key as typeof status)}>
        {Object.entries(statusConfig).map(([key, config]) => (
          <Menu.Item key={key} icon={config.icon}>
            <Badge color={config.color} text={config.text} />
          </Menu.Item>
        ))}
      </Menu>
    );

    return (
      <Card
        style={contentCardStyle}
        bodyStyle={contentCardBodyStyle}
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <UserOutlined style={{ color: '#1890ff' }} />
            <span>Profile Status</span>
          </div>
        }
        extra={
          <Button 
            type="text" 
            icon={<SettingOutlined />} 
            size="small"
            onClick={() => setIsEditing(!isEditing)}
          />
        }
      >
        <div style={{ padding: '16px 0' }}>
          {/* User Info */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
            <Avatar 
              size={64} 
              src={currentUser?.avatarUrl} 
              icon={<UserOutlined />}
              style={{ 
                backgroundColor: '#1890ff',
                border: `3px solid ${statusConfig[status].color}`
              }}
            />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '18px', fontWeight: 600, marginBottom: 4 }}>
                {currentUser?.firstName && currentUser?.lastName 
                  ? `${currentUser.firstName} ${currentUser.lastName}`
                  : currentUser?.username || 'User'
                }
              </div>
              <div style={{ color: '#666', fontSize: '14px', marginBottom: 8 }}>
                {currentUser?.email}
              </div>
              <Dropdown overlay={statusMenu} trigger={['click']}>
                <Button 
                  size="small" 
                  style={{ 
                    border: `1px solid ${statusConfig[status].color}`,
                    color: statusConfig[status].color
                  }}
                >
                  <Badge color={statusConfig[status].color} />
                  {statusConfig[status].text}
                  <DownOutlined />
                </Button>
              </Dropdown>
            </div>
          </div>

          {/* Status Message */}
          <div style={{ marginBottom: 16 }}>
            <Text strong style={{ fontSize: '14px', display: 'block', marginBottom: 8 }}>
              Status Message
            </Text>
            {isEditing ? (
              <Space.Compact style={{ width: '100%' }}>
                <input
                  style={{
                    flex: 1,
                    padding: '8px 12px',
                    border: '1px solid #d9d9d9',
                    borderRadius: '6px 0 0 6px',
                    fontSize: '14px'
                  }}
                  placeholder="What's your status?"
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleMessageSave()}
                />
                <Button 
                  type="primary" 
                  icon={<CheckOutlined />}
                  onClick={handleMessageSave}
                  style={{ borderRadius: '0 6px 6px 0' }}
                />
              </Space.Compact>
            ) : (
              <div 
                style={{ 
                  padding: '8px 12px',
                  background: '#f5f5f5',
                  borderRadius: '6px',
                  fontSize: '14px',
                  color: customMessage ? '#333' : '#999',
                  cursor: 'pointer',
                  minHeight: '36px',
                  display: 'flex',
                  alignItems: 'center'
                }}
                onClick={() => setIsEditing(true)}
              >
                {customMessage || 'Click to add a status message...'}
                <EditOutlined style={{ marginLeft: 'auto', color: '#999' }} />
              </div>
            )}
          </div>

          {/* Quick Stats */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: '1fr 1fr', 
            gap: 12,
            marginTop: 16
          }}>
            <div style={{ 
              textAlign: 'center', 
              padding: '12px',
              background: '#f0f9ff',
              borderRadius: '8px',
              border: '1px solid #e1f5fe'
            }}>
              <div style={{ fontSize: '20px', fontWeight: 600, color: '#1890ff' }}>
                {tasksData?.content?.filter(task => task.assigneeId === currentUser?.id).length || 0}
              </div>
              <div style={{ fontSize: '12px', color: '#666' }}>My Tasks</div>
            </div>
            <div style={{ 
              textAlign: 'center', 
              padding: '12px',
              background: '#f6ffed',
              borderRadius: '8px',
              border: '1px solid #d9f7be'
            }}>
              <div style={{ fontSize: '20px', fontWeight: 600, color: '#52c41a' }}>
                {tasksData?.content?.filter(task => 
                  task.assigneeId === currentUser?.id && 
                  task.status === 'DONE'
                ).length || 0}
              </div>
              <div style={{ fontSize: '12px', color: '#666' }}>Completed</div>
            </div>
          </div>
        </div>
      </Card>
    );
  };

  // Notification dropdown menu
  const notificationMenu = (
    <Menu>
      {notifications.length > 0 ? (
        notifications.map(notification => (
          <Menu.Item key={notification.id}>
            <div style={{ padding: '8px 0' }}>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 4 }}>
                <Avatar
                  size="small"
                  src={notification.user?.avatar}
                  icon={!notification.user?.avatar && <UserOutlined />}
                  style={{ marginRight: 8 }}
                />
                <Text strong>{notification.user?.name}</Text>
              </div>
              <Text type="secondary" ellipsis style={{ display: 'block' }}>
                {notification.action} "{notification.title}"
              </Text>
              <Text type="secondary" className="activity-time">
                {dayjs(notification.time).fromNow()}
              </Text>
            </div>
          </Menu.Item>
        ))
      ) : (
        <Menu.Item key="no-notifications">
          <Text type="secondary">No new notifications</Text>
        </Menu.Item>
      )}
      {notifications.length > 0 && (
        <Menu.Divider />
      )}
      <Menu.Item key="view-all">
        <Link to="/notifications">View all notifications</Link>
      </Menu.Item>
    </Menu>
  );

  return (
    <div style={dashboardContainerStyle}>
      <Title level={2} style={{ marginBottom: 8, color: '#2c3e50', fontWeight: 700 }}>Dashboard Overview</Title>
      <Text type="secondary" style={{ marginBottom: 24, display: 'block', fontSize: 16 }}>
        Get a quick overview of your tasks, projects, and team activity. Track progress, upcoming deadlines, and recent updates—all in one place.
      </Text>
      {/* Statistics Cards */}
      <Row gutter={[24, 24]} style={{ marginBottom: 32 }}>
        {stats.map((stat, index) => (
          <Col xs={24} sm={12} lg={6} key={index}>
            <Card
              style={{
                ...statisticCardStyle,
                background: `linear-gradient(135deg, ${stat.backgroundColor} 0%, #fff 100%)`,
                border: `1px solid ${stat.backgroundColor}`
              }}
            >
              <Row gutter={[16, 16]} align="middle">
                <Col>
                  {stat.icon}
                </Col>
                <Col flex="auto" style={{ overflow: 'hidden' }}>
                  <div style={{
                    fontSize: '14px',
                    color: '#7f8c8d',
                    marginBottom: '4px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}>
                    {stat.title}
                  </div>
                  <div style={{
                    fontSize: '28px',
                    fontWeight: 600,
                    color: stat.color,
                    lineHeight: 1.2
                  }}>
                    {stat.value}
                  </div>
                </Col>
              </Row>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Profile Status Card & Personal Productivity Chart & Time Tracking Summary */}
      <Row gutter={[24, 24]} style={{ marginBottom: 32 }}>
        <Col xs={24} lg={8}>
          <ProfileStatusCard />
        </Col>
        <Col xs={24} lg={10}>
          <PersonalProductivityChart data={transformTasksForMetrics().weeklyTrend} />
        </Col>
        <Col xs={24} lg={6}>
          <TimeTrackingSummary
            {...calculateTimeTrackingData()}
          />
        </Col>
      </Row>

      {/* New Dashboard Components Row 1 */}
      <Row gutter={[24, 24]} style={{ marginBottom: 32, display: 'flex', alignItems: 'stretch' }}>
        <Col xs={24} lg={8} style={{ display: 'flex' }}>
          <RecentActivityFeed />
        </Col>
        <Col xs={24} lg={8} style={{ display: 'flex' }}>
          <QuickActionsWidget />
        </Col>
        <Col xs={24} lg={8} style={{ display: 'flex' }}>
          <TeamWorkloadOverview />
        </Col>
      </Row>


      {/* New Dashboard Components Row 2 */}
      <Row gutter={[24, 24]} style={{ marginBottom: 32 }}>
        <Col xs={24} lg={12}>
          <ProjectHealthMetrics />
        </Col>
        <Col xs={24} lg={12}>
          <CalendarWidget />
        </Col>
      </Row>

      {/* Project Progress, Project Status Distribution, Upcoming Deadlines */}
      <Row gutter={[24, 24]} style={{ marginBottom: 32, display: 'flex', alignItems: 'stretch' }}>
        {/* Project Progress */}
        <Col xs={24} lg={8} style={{ display: 'flex' }}>
          <Card
            style={{ 
              ...contentCardStyle,
              flex: 1, 
              minHeight: 370, 
              display: 'flex', 
              flexDirection: 'column' 
            }}
            bodyStyle={{ 
              ...contentCardBodyStyle,
              flex: 1, 
              display: 'flex', 
              flexDirection: 'column' 
            }}
            title={
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}>
                Project Progress
                <a href="/projects" style={{ fontWeight: 400, fontSize: 14 }}>View All &gt;</a>
              </div>
            }
          >
            {isLoadingProjects || isLoadingTasks ? (
              <Skeleton active paragraph={{ rows: 6 }} />
            ) : !projectsData?.content || projectsData.content.length === 0 ? (
              <div style={{ color: '#aaa', padding: '32px 0', textAlign: 'center' }}>No project data available</div>
            ) : (
              <List
                itemLayout="vertical"
                dataSource={transformProjectsForDashboard()}
                renderItem={project => (
                  <List.Item key={project.id} style={{ padding: '12px 0' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ fontWeight: 500, fontSize: 15, color: '#2c3e50' }}>{project.name}</div>
                        <div>{
                          ["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE", "BLOCKED"].includes(project.status)
                            ? getStatusTag(project.status as TaskStatus)
                            : <Tag>{project.status}</Tag>
                        }</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <Progress percent={project.progress ?? 0} showInfo={false} style={{ flex: 1 }} />
                        <span style={{ minWidth: 40, color: '#1890ff', fontWeight: 500 }}>{project.progress}%</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#7f8c8d' }}>
                        <span>Tasks: {project.completedTasks}/{project.totalTasks}</span>
                        <span>Due: {project.dueDate ? dayjs(project.dueDate).format('MMM D, YYYY') : 'N/A'}</span>
                        <span>Team: {project.teamSize}</span>
                        {project.overdueTasks > 0 && (
                          <Tag color="error" style={{ marginLeft: 8 }}>Overdue: {project.overdueTasks}</Tag>
                        )}
                      </div>
                    </div>
                  </List.Item>
                )}
                locale={{ emptyText: 'No projects found' }}
                style={{ marginTop: 8 }}
              />
            )}
          </Card>
        </Col>
        {/* Project Status Distribution (Recharts PieChart) */}
        <Col xs={24} lg={8} style={{ display: 'flex' }}>
          <Card
            style={{
              flex: 1,
              minHeight: 370,
              boxShadow: '0 4px 24px 0 rgba(24, 144, 255, 0.07)',
              borderRadius: 16,
              padding: 0,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center'
            }}
            bodyStyle={{ padding: 24, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}
            title={<div>
              <Typography.Title level={5} style={{ margin: 0 }}>Project Status Distribution</Typography.Title>
              <Typography.Text type="secondary" style={{ fontSize: 13 }}>
                Overview of current project statuses
              </Typography.Text>
            </div>}
          >
            {(() => {
          const projects = transformProjectsForDashboard();
          const statusCounts = projects.reduce((acc, p) => {
            acc[p.status] = (acc[p.status] || 0) + 1;
            return acc;
          }, {} as Record<string, number>);
          const pieData = Object.entries(statusCounts).map(([status, value]) => ({ name: status, value }));
          if (pieData.length === 0) {
            return <div style={{ color: '#aaa', padding: '32px 0', textAlign: 'center' }}>No project data available</div>;
          }
          const COLORS = ['#1890ff', '#36cfc9', '#ff7875', '#ffc53d', '#9254de', '#73d13d'];
          return (
            <div style={{ width: '100%', maxWidth: 380, margin: '0 auto', height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    label={({ name, percent }) => `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number, name: string) => [`${value}`, name]} />
                  <Legend
                    iconType="circle"
                    wrapperStyle={{ fontSize: 15, marginTop: 8 }}
                    align="center"
                    layout="horizontal"
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          );
        })()}
      </Card>
        </Col>
        {/* Upcoming Deadlines */}
        <Col xs={24} lg={8} style={{ display: 'flex' }}>
          <Card
            style={{ 
              ...contentCardStyle,
              flex: 1, 
              minHeight: 370, 
              display: 'flex', 
              flexDirection: 'column' 
            }}
            bodyStyle={{ 
              ...contentCardBodyStyle,
              flex: 1, 
              display: 'flex', 
              flexDirection: 'column' 
            }}
            title={
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}>
                Upcoming Deadlines
                <a href="/projects" style={{ fontWeight: 400, fontSize: 14 }}>View All &gt;</a>
              </div>
            }
          >
            {isLoadingTasks ? (
              <Skeleton active paragraph={{ rows: 6 }} />
            ) : upcomingDeadlines.length === 0 ? (
              <div style={{ color: '#aaa', padding: '32px 0', textAlign: 'center' }}>No upcoming deadlines</div>
            ) : (
              <List
                itemLayout="horizontal"
                dataSource={upcomingDeadlines}
                renderItem={(task: Task) => (
                  <List.Item key={task.id} style={{ padding: '12px 0' }}>
                    <List.Item.Meta
                      title={
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Link to={`/tasks/${task.id}`} style={{ fontWeight: 500, color: '#2c3e50', fontSize: 15 }}>{task.title}</Link>
                          {getStatusTag(task.status as TaskStatus)}
                        </div>
                      }
                      description={
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 13 }}>
                          <span><CalendarOutlined style={{ marginRight: 4 }} />Due: {dayjs(task.dueDate).format('MMM D, YYYY')}</span>
                          {task.assignee && typeof task.assignee === 'object' && (
  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
    <span key={task.assignee.id ?? 'assignee'} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      <Avatar size={20} src={task.assignee.avatarUrl ?? undefined} icon={!task.assignee.avatarUrl && <UserOutlined />} />
      {(task.assignee.firstName ?? '') + ' ' + (task.assignee.lastName ?? '')}
    </span>
  </span>
)}
                        </div>
                      }
                    />
                  </List.Item>
                )}
                locale={{ emptyText: 'No upcoming deadlines' }}
                style={{ marginTop: 8 }}
              />
            )}
          </Card>
        </Col>
      </Row>

      {/* Recent Activity and Team Performance side by side */}
      <Row gutter={[24, 24]}>
        {/* Recent Activity */}
        <Col xs={24} lg={12}>
          <Card
            style={contentCardStyle}
            bodyStyle={contentCardBodyStyle}
            title={
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingBottom: '8px'
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  fontWeight: 500,
                  fontSize: '16px',
                  color: '#2c3e50'
                }}>
                  <ClockCircleOutlined style={{
                    marginRight: '8px',
                    color: '#722ed1',
                    fontSize: '18px'
                  }} />
                  Recent Activity
                                  </div>
                <Link to="/activity" style={{
                  color: '#1890ff',
                  fontSize: '14px',
                  display: 'flex',
                  alignItems: 'center'
                }}>
                  View All <RightOutlined style={{ marginLeft: '4px', fontSize: '12px' }} />
                </Link>
              </div>
            }
            headStyle={{ borderBottom: '1px solid #f0f0f0' }}
          >
            {permissionsLoading || isLoadingUsers ? (
              <Skeleton active paragraph={{ rows: 5 }} />
            ) : recentActivities.length === 0 ? (
              <div style={{ color: '#aaa', padding: '32px 0', textAlign: 'center' }}>No recent activity</div>
            ) : (
              <List
                itemLayout="horizontal"
                dataSource={recentActivities}
                renderItem={(activity) => (
                  <List.Item style={{ padding: '12px 0' }}>
                    <List.Item.Meta
                      avatar={
                        <Avatar
                          src={activity.user?.avatar}
                          icon={!activity.user?.avatar && <UserOutlined />}
                          style={{
                            backgroundColor: activity.user?.avatar ? 'transparent' : '#f0f2f5',
                            color: activity.user?.avatar ? '#fff' : '#7f8c8d'
                          }}
                        />
                      }
                      title={
                        <div style={{ fontSize: '14px' }}>
                          <Text strong style={{ color: '#2c3e50' }}>{activity.user?.name}</Text>{' '}
                          <Text type="secondary" style={{ fontSize: '13px' }}>{activity.action}</Text>{' '}
                          <Text strong style={{ color: '#1890ff' }}>&quot;{activity.title}&quot;</Text>
                        </div>
                      }
                      description={
                        <Text type="secondary" style={{ fontSize: '12px', display: 'flex', alignItems: 'center' }}>
                          <ClockCircleOutlined style={{ fontSize: '12px', marginRight: '4px' }} />
                          {dayjs(activity.time).fromNow()}
                        </Text>
                      }
                    />
                  </List.Item>
                )}
                locale={{ emptyText: 'No recent activity' }}
              />
            )}
          </Card>
        </Col>
        {/* Team Performance */}
        <Col xs={24} lg={12}>
          <Card
            style={contentCardStyle}
            bodyStyle={contentCardBodyStyle}
            title={
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingBottom: '8px'
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  fontWeight: 500,
                  fontSize: '16px',
                  color: '#2c3e50'
                }}>
                  <TeamOutlined style={{
                    marginRight: '8px',
                    color: '#52c41a',
                    fontSize: '18px'
                  }} />
                  Team Performance
                </div>
                <Link to="/users" style={{
                  color: '#1890ff',
                  fontSize: '14px',
                  display: 'flex',
                  alignItems: 'center'
                }}>
                  View All <RightOutlined style={{ marginLeft: '4px', fontSize: '12px' }} />
                </Link>
              </div>
            }
            headStyle={{ borderBottom: '1px solid #f0f0f0' }}
          >
            {isLoadingUsers || isLoadingTasks ? (
              <Skeleton active paragraph={{ rows: 6 }} />
            ) : teamMembers.length === 0 ? (
              <div style={{ color: '#aaa', padding: '32px 0', textAlign: 'center' }}>No team members found</div>
            ) : (
              <List
                itemLayout="horizontal"
                dataSource={teamMembers}
                renderItem={(member: ReturnType<typeof transformUsersForTeamAnalytics>[number]) => (
                  <List.Item key={member.id} style={{ padding: '12px 0' }}>
                    <List.Item.Meta
                      avatar={<Avatar size={32} src={member.avatarUrl} icon={!member.avatarUrl && <UserOutlined />} />}
                      title={<span style={{ fontWeight: 500, color: '#2c3e50', fontSize: 15 }}>{member.name}</span>}
                      description={
                        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 13 }}>
                          <span><Tag color="blue">{member.role}</Tag></span>
                          <span>Completed: <b>{member.tasksCompleted}</b></span>
                          <span>In Progress: <b>{member.tasksInProgress}</b></span>
                          <span>Overdue: <b>{member.tasksOverdue}</b></span>
                          <span>Completion Rate: <b>{member.completionRate}%</b></span>
                        </div>
                      }
                    />
                  </List.Item>
                )}
                locale={{ emptyText: 'No team members found' }}
                style={{ marginTop: 8 }}
              />
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
}


class DashboardErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean; error: any }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }
  componentDidCatch(error: any, errorInfo: any) {
    // Optionally log error to a service
    // console.error('Dashboard error:', error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return <div style={{ color: 'red', padding: 32, textAlign: 'center' }}>Something went wrong in the dashboard.<br/>{this.state.error?.message || String(this.state.error)}</div>;
    }
    return this.props.children;
  }
}

const DashboardPageWithBoundary = (props: any) => (
  <DashboardErrorBoundary>
    <DashboardPage {...props} />
  </DashboardErrorBoundary>
);

export default DashboardPageWithBoundary;
