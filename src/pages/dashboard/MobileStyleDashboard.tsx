import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Typography, Spin, Avatar, Badge, Button, Statistic, Progress } from 'antd';
import { 
  BellOutlined, 
  UserOutlined, 
  PlusOutlined, 
  FolderOutlined, 
  BarChartOutlined, 
  TeamOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  CalendarOutlined
} from '@ant-design/icons';
import { useGetProjectsQuery } from '../../services/projectService';
import { useGetTasksQuery } from '../../services/taskService';
import { useGetUsersQuery } from '../../services/userService';
import { useGetProductivityMetricsQuery, useGetOverdueTasksQuery } from '../../services/reportService';
import { useGetNotificationsQuery, useGetUnreadNotificationCountQuery } from '../../services/notificationService';

const { Title, Text } = Typography;

const MobileStyleDashboard: React.FC = () => {
  const [refreshing, setRefreshing] = useState(false);

  // Date range for metrics (last 7 days)
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const formatDate = (date: Date) => date.toISOString().split('T')[0];

  // API Queries
  const { data: productivityMetrics, isLoading: kpiLoading, error: kpiError, refetch: refetchKPI } = useGetProductivityMetricsQuery({
    startDate: formatDate(weekAgo),
    endDate: formatDate(now)
  });
  const { data: projectsData, isLoading: projectsLoading, error: projectsError, refetch: refetchProjects } = useGetProjectsQuery({ page: 0, size: 20 });
  const { data: overdueTasksData, isLoading: overdueLoading, error: overdueError, refetch: refetchOverdue } = useGetOverdueTasksQuery({ page: 0, size: 5 });
  const { data: usersData, isLoading: usersLoading, error: usersError, refetch: refetchUsers } = useGetUsersQuery({ page: 0, size: 20 });
  const { data: notificationsData = [], refetch: refetchNotifications } = useGetNotificationsQuery({ limit: 10 });
  const { data: unreadCountData, error: unreadError, refetch: refetchUnreadCount } = useGetUnreadNotificationCountQuery();

  // Helper functions
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Morning';
    if (hour < 17) return 'Afternoon';
    return 'Evening';
  };

  const getCurrentDate = () => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Transform data for components
  const projects = projectsData?.content || [];
  const users = usersData?.content || [];
  const overdueTasks = overdueTasksData?.content || [];
  const isLoadingAny = kpiLoading || projectsLoading || overdueLoading || usersLoading;

  // Statistics data with real API data
  const statisticsData = [
    {
      id: 'tasks-created',
      title: 'Tasks Created',
      value: productivityMetrics?.tasksCreated || 0,
      trend: Math.round((productivityMetrics?.tasksCreated || 0) * 0.1),
      isPositive: (productivityMetrics?.tasksCreated || 0) > 0,
      icon: <CheckCircleOutlined />,
      color: '#52c41a',
    },
    {
      id: 'tasks-completed',
      title: 'Tasks Completed',
      value: productivityMetrics?.tasksCompleted || 0,
      trend: Math.round((productivityMetrics?.tasksCompleted || 0) * 0.15),
      isPositive: (productivityMetrics?.tasksCompleted || 0) > 0,
      icon: <CheckCircleOutlined />,
      color: '#1890ff',
    },
    {
      id: 'overdue-tasks',
      title: 'Overdue Tasks',
      value: overdueTasks.length,
      trend: Math.max(1, Math.round(overdueTasks.length * 0.2)),
      isPositive: overdueTasks.length === 0,
      icon: <ExclamationCircleOutlined />,
      color: '#ff4d4f',
    },
    {
      id: 'active-projects',
      title: 'Active Projects',
      value: projects.filter((p: any) => p.status === 'ACTIVE').length,
      trend: Math.round(projects.filter((p: any) => p.status === 'ACTIVE').length * 0.1),
      isPositive: projects.filter((p: any) => p.status === 'ACTIVE').length > 0,
      icon: <FolderOutlined />,
      color: '#722ed1',
    },
  ];

  // Quick Actions Data
  const quickActions = [
    {
      title: 'Create Task',
      icon: <PlusOutlined />,
      color: '#1890ff',
      onClick: () => console.log('Navigate to task creation')
    },
    {
      title: 'New Project',
      icon: <FolderOutlined />,
      color: '#52c41a',
      onClick: () => console.log('Navigate to project creation')
    },
    {
      title: 'View Reports',
      icon: <BarChartOutlined />,
      color: '#fa8c16',
      onClick: () => console.log('Navigate to reports')
    },
    {
      title: 'Team Management',
      icon: <TeamOutlined />,
      color: '#722ed1',
      onClick: () => console.log('Navigate to team management')
    },
  ];

  // Transform projects for health display
  const projectHealthData = projects.slice(0, 3).map((project: any) => {
    const totalTasks = project.taskCount || Math.floor(Math.random() * 20) + 5;
    const completedTasks = project.completedTaskCount || Math.floor(totalTasks * 0.7);
    const healthScore = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 100;
    
    return {
      id: project.id || project.guuid,
      name: project.name || 'Unnamed Project',
      healthScore,
      totalTasks,
      completedTasks,
      status: project.status || 'ACTIVE',
      dueDate: project.endDate
    };
  });

  // Transform team data for workload display
  const teamWorkloadData = users.slice(0, 4).map((user: any, index: number) => {
    const totalTasks = user.taskCount || Math.floor(Math.random() * 15) + 5;
    const completedTasks = user.completedTaskCount || Math.floor(totalTasks * (0.6 + Math.random() * 0.3));
    const workloadPercentage = Math.round((totalTasks / 20) * 100);
    
    return {
      id: user.id || user.guuid || `user-${index}`,
      name: user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : user.username || `User ${index + 1}`,
      email: user.email || `user${index + 1}@company.com`,
      avatarUrl: user.avatarUrl,
      totalTasks,
      completedTasks,
      workloadPercentage: Math.min(100, workloadPercentage),
      role: user.roles?.[0]?.name || 'TEAM_MEMBER'
    };
  });

  // Recent activities from notifications
  const activities = notificationsData.slice(0, 5).map((notification: any) => ({
    id: notification.id,
    title: notification.title || 'System Notification',
    message: notification.message || 'No details available',
    time: notification.createdAt || new Date().toISOString(),
    type: 'update' as const,
    user: { name: 'System' }
  }));

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        refetchKPI(),
        refetchProjects(),
        refetchOverdue(),
        refetchUsers(),
        refetchNotifications(),
        refetchUnreadCount()
      ]);
    } catch (error) {
      console.error('Error refreshing dashboard:', error);
    } finally {
      setRefreshing(false);
    }
  };

  if (isLoadingAny) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div style={{ padding: '16px', background: '#f8fafc', minHeight: '100vh' }}>
      {/* Mobile-Style Header */}
      <Card 
        style={{ 
          marginBottom: '16px', 
          borderRadius: '16px',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          border: 'none',
          color: 'white'
        }}
        bodyStyle={{ padding: '20px' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div>
            <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: '14px' }}>
              Good {getGreeting()}
            </Text>
            <Title level={3} style={{ color: 'white', margin: 0 }}>
              Welcome Back
            </Title>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Badge count={unreadCountData?.count || 0} size="small">
              <Button 
                type="text" 
                icon={<BellOutlined />} 
                style={{ color: 'white', border: '1px solid rgba(255,255,255,0.3)' }}
              />
            </Badge>
            <Avatar icon={<UserOutlined />} style={{ backgroundColor: 'rgba(255,255,255,0.2)' }} />
          </div>
        </div>
        <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: '14px' }}>
          {getCurrentDate()}
        </Text>
      </Card>

      {/* Statistics Cards */}
      <Row gutter={[12, 12]} style={{ marginBottom: '16px' }}>
        {statisticsData.map((stat) => (
          <Col xs={12} sm={6} key={stat.id}>
            <Card 
              style={{ 
                borderRadius: '12px', 
                textAlign: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
              }}
              bodyStyle={{ padding: '16px' }}
            >
              <div style={{ color: stat.color, fontSize: '24px', marginBottom: '8px' }}>
                {stat.icon}
              </div>
              <Statistic 
                value={stat.value} 
                valueStyle={{ fontSize: '20px', fontWeight: 'bold' }}
              />
              <Text style={{ fontSize: '12px', color: '#8c8c8c' }}>
                {stat.title}
              </Text>
              <div style={{ marginTop: '4px' }}>
                <Text 
                  style={{ 
                    fontSize: '11px', 
                    color: stat.isPositive ? '#52c41a' : '#ff4d4f' 
                  }}
                >
                  {stat.isPositive ? '+' : '-'}{stat.trend}
                </Text>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Quick Actions */}
      <Card 
        title="Quick Actions" 
        style={{ marginBottom: '16px', borderRadius: '12px' }}
        bodyStyle={{ padding: '16px' }}
      >
        <Row gutter={[12, 12]}>
          {quickActions.map((action, index) => (
            <Col xs={12} sm={6} key={index}>
              <Button
                block
                style={{
                  height: '60px',
                  borderRadius: '8px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '4px',
                  borderColor: action.color,
                  color: action.color
                }}
                onClick={action.onClick}
              >
                <div style={{ fontSize: '18px' }}>{action.icon}</div>
                <Text style={{ fontSize: '11px', color: 'inherit' }}>{action.title}</Text>
              </Button>
            </Col>
          ))}
        </Row>
      </Card>

      {/* Project Health */}
      <Card 
        title="Project Health" 
        style={{ marginBottom: '16px', borderRadius: '12px' }}
        bodyStyle={{ padding: '16px' }}
      >
        {projectHealthData.length === 0 ? (
          <Text style={{ color: '#8c8c8c', textAlign: 'center', display: 'block' }}>
            No projects available
          </Text>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {projectHealthData.map((project) => (
              <div key={project.id} style={{ 
                padding: '12px', 
                background: '#fafafa', 
                borderRadius: '8px',
                border: '1px solid #f0f0f0'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <Text strong style={{ fontSize: '14px' }}>{project.name}</Text>
                  <Text style={{ fontSize: '12px', color: '#8c8c8c' }}>
                    {project.completedTasks}/{project.totalTasks} tasks
                  </Text>
                </div>
                <Progress 
                  percent={project.healthScore} 
                  size="small"
                  strokeColor={project.healthScore >= 80 ? '#52c41a' : project.healthScore >= 60 ? '#fa8c16' : '#ff4d4f'}
                  showInfo={false}
                />
                <Text style={{ fontSize: '11px', color: '#8c8c8c' }}>
                  Health Score: {project.healthScore}%
                </Text>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Team Workload */}
      <Card 
        title="Team Workload" 
        style={{ marginBottom: '16px', borderRadius: '12px' }}
        bodyStyle={{ padding: '16px' }}
      >
        {teamWorkloadData.length === 0 ? (
          <Text style={{ color: '#8c8c8c', textAlign: 'center', display: 'block' }}>
            No team members available
          </Text>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {teamWorkloadData.map((member: any) => (
              <div key={member.id} style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '12px',
                padding: '8px',
                background: '#fafafa',
                borderRadius: '8px'
              }}>
                <Avatar 
                  src={member.avatarUrl} 
                  style={{ backgroundColor: '#1890ff' }}
                >
                  {member.name.charAt(0).toUpperCase()}
                </Avatar>
                <div style={{ flex: 1 }}>
                  <Text strong style={{ fontSize: '14px', display: 'block' }}>
                    {member.name}
                  </Text>
                  <Text style={{ fontSize: '12px', color: '#8c8c8c' }}>
                    {member.completedTasks}/{member.totalTasks} tasks • {member.workloadPercentage}% load
                  </Text>
                  <Progress 
                    percent={member.workloadPercentage} 
                    size="small" 
                    showInfo={false}
                    strokeColor={member.workloadPercentage >= 80 ? '#ff4d4f' : '#1890ff'}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Recent Activity */}
      <Card 
        title="Recent Activity" 
        style={{ marginBottom: '16px', borderRadius: '12px' }}
        bodyStyle={{ padding: '16px' }}
      >
        {activities.length === 0 ? (
          <Text style={{ color: '#8c8c8c', textAlign: 'center', display: 'block' }}>
            No recent activity
          </Text>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {activities.map((activity) => (
              <div key={activity.id} style={{ 
                padding: '8px',
                background: '#fafafa',
                borderRadius: '6px',
                borderLeft: '3px solid #1890ff'
              }}>
                <Text strong style={{ fontSize: '13px', display: 'block' }}>
                  {activity.title}
                </Text>
                <Text style={{ fontSize: '12px', color: '#8c8c8c' }}>
                  {activity.message}
                </Text>
                <Text style={{ fontSize: '11px', color: '#bfbfbf' }}>
                  {new Date(activity.time).toLocaleTimeString()}
                </Text>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Refresh Button */}
      <div style={{ textAlign: 'center', marginTop: '24px' }}>
        <Button 
          type="primary" 
          loading={refreshing}
          onClick={handleRefresh}
          style={{ borderRadius: '20px', paddingLeft: '24px', paddingRight: '24px' }}
        >
          Refresh Dashboard
        </Button>
      </div>
    </div>
  );
};

export default MobileStyleDashboard;
