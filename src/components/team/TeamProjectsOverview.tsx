import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Statistic,
  Progress,
  List,
  Avatar,
  Typography,
  Tag,
  Space,
  Button,
  Empty,
  Spin,
  Tooltip,
  Badge,
  Select,
  DatePicker
} from 'antd';
import {
  FolderOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  TeamOutlined,
  TrophyOutlined,
  CalendarOutlined,
  BarChartOutlined,
  PlusOutlined,
  EyeOutlined
} from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import { useNavigate } from 'react-router-dom';
import { useGetProjectsQuery, type Project } from '@/services/projectService';
import { useGetTeamProjectsQuery } from '@/services/teamService';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

export interface TeamProject {
  id: string;
  name: string;
  description?: string;
  status: 'ACTIVE' | 'COMPLETED' | 'ON_HOLD' | 'CANCELLED';
  progress: number;
  startDate: string;
  endDate?: string;
  dueDate?: string;
  manager?: {
    id: string;
    name: string;
    avatar?: string;
  };
  teamMembers: Array<{
    id: string;
    name: string;
    avatar?: string;
    role: string;
  }>;
  tasks: {
    total: number;
    completed: number;
    inProgress: number;
    todo: number;
  };
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
}

export interface TeamProjectStats {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  onHoldProjects: number;
  overallProgress: number;
  totalTasks: number;
  completedTasks: number;
  upcomingDeadlines: number;
}

interface TeamProjectsOverviewProps {
  teamId: string;
  showFilters?: boolean;
  maxProjects?: number;
}

const TeamProjectsOverview: React.FC<TeamProjectsOverviewProps> = ({
  teamId,
  showFilters = true,
  maxProjects = 10
}) => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<TeamProject[]>([]);
  const [stats, setStats] = useState<TeamProjectStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    status: undefined as string | undefined,
    priority: undefined as string | undefined,
    dateRange: null as [Dayjs | null, Dayjs | null] | null
  });

  // Fetch team-specific projects from API
  const { data: teamProjectsData, isLoading: isLoadingProjects, error: teamProjectsError } = useGetTeamProjectsQuery(teamId, { skip: !teamId });
  
  // Debug team projects API response
  console.log('Team projects API response:', teamProjectsData);
  console.log('Team projects error:', teamProjectsError);
  console.log('Team ID:', teamId);
  
  // Transform API data to match our interface
  const transformProjects = (apiProjects: Project[]): TeamProject[] => {
    return apiProjects.map(project => ({
      id: project.id,
      name: project.name,
      description: project.description,
      status: project.status as TeamProject['status'],
      progress: calculateProjectProgress(project),
      startDate: project.startDate || project.createdAt,
      endDate: project.endDate,
      dueDate: project.endDate,
      manager: project.members?.find(m => m.role === 'OWNER') ? {
        id: project.members.find(m => m.role === 'OWNER')!.userId,
        name: `${project.members.find(m => m.role === 'OWNER')!.firstName} ${project.members.find(m => m.role === 'OWNER')!.lastName}`.trim(),
        avatar: project.members.find(m => m.role === 'OWNER')!.avatarUrl
      } : undefined,
      teamMembers: project.members?.map(member => ({
        id: member.userId,
        name: `${member.firstName} ${member.lastName}`.trim() || member.email,
        avatar: member.avatarUrl,
        role: member.role
      })) || [],
      tasks: calculateTaskStats(project),
      priority: 'MEDIUM' as TeamProject['priority'] // Default priority since not in API
    }));
  };
  
  const calculateProjectProgress = (project: Project): number => {
    if (project.status === 'COMPLETED') return 100;
    if (project.status === 'CANCELLED') return 0;
    
    // Calculate based on tasks if available
    if (project.tasks && project.tasks.length > 0) {
      const completedTasks = project.tasks.filter(task => task.status === 'COMPLETED').length;
      return Math.round((completedTasks / project.tasks.length) * 100);
    }
    
    // Default progress based on status
    switch (project.status) {
      case 'PLANNED': return 10;
      case 'ACTIVE': return 50;
      case 'ON_HOLD': return 25;
      default: return 0;
    }
  };
  
  const calculateTaskStats = (project: Project) => {
    if (!project.tasks) return { total: 0, completed: 0, inProgress: 0, todo: 0 };
    
    const total = project.tasks.length;
    const completed = project.tasks.filter(task => task.status === 'COMPLETED').length;
    const inProgress = project.tasks.filter(task => task.status === 'IN_PROGRESS').length;
    const todo = project.tasks.filter(task => task.status === 'TODO').length;
    
    return { total, completed, inProgress, todo };
  };
  
  const calculateStats = (projects: TeamProject[]): TeamProjectStats => {
    const totalProjects = projects.length;
    const activeProjects = projects.filter(p => p.status === 'ACTIVE').length;
    const completedProjects = projects.filter(p => p.status === 'COMPLETED').length;
    const onHoldProjects = projects.filter(p => p.status === 'ON_HOLD').length;
    
    const totalTasks = projects.reduce((sum, p) => sum + p.tasks.total, 0);
    const completedTasks = projects.reduce((sum, p) => sum + p.tasks.completed, 0);
    const overallProgress = totalProjects > 0 ? Math.round(projects.reduce((sum, p) => sum + p.progress, 0) / totalProjects) : 0;
    
    const upcomingDeadlines = projects.filter(p => 
      p.dueDate && dayjs(p.dueDate).isAfter(dayjs()) && dayjs(p.dueDate).isBefore(dayjs().add(7, 'days'))
    ).length;
    
    return {
      totalProjects,
      activeProjects,
      completedProjects,
      onHoldProjects,
      overallProgress,
      totalTasks,
      completedTasks,
      upcomingDeadlines
    };
  };

  useEffect(() => {
    fetchProjectsData();
  }, [teamId, filters, teamProjectsData]);

  const fetchProjectsData = async () => {
    if (!teamProjectsData) return;
    
    setLoading(true);
    try {
      // Transform API data - teamProjectsData should already be filtered for this team
      let transformedProjects = transformProjects(teamProjectsData);
      
      // Apply additional filters
      if (filters.status) {
        transformedProjects = transformedProjects.filter(project => project.status === filters.status);
      }
      
      if (filters.priority) {
        transformedProjects = transformedProjects.filter(project => project.priority === filters.priority);
      }
      
      if (filters.dateRange && filters.dateRange[0] && filters.dateRange[1]) {
        const [start, end] = filters.dateRange;
        transformedProjects = transformedProjects.filter(project => {
          const projectStart = dayjs(project.startDate);
          return projectStart.isAfter(start) && projectStart.isBefore(end);
        });
      }
      
      const finalProjects = transformedProjects.slice(0, maxProjects);
      setProjects(finalProjects);
      setStats(calculateStats(finalProjects));
    } catch (error) {
      console.error('Failed to process team projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: TeamProject['status']) => {
    switch (status) {
      case 'ACTIVE': return 'processing';
      case 'COMPLETED': return 'success';
      case 'ON_HOLD': return 'warning';
      case 'CANCELLED': return 'error';
      default: return 'default';
    }
  };

  const getPriorityColor = (priority: TeamProject['priority']) => {
    switch (priority) {
      case 'LOW': return 'green';
      case 'MEDIUM': return 'orange';
      case 'HIGH': return 'red';
      case 'URGENT': return 'volcano';
      default: return 'default';
    }
  };

  const statusOptions = [
    { label: 'All Status', value: undefined },
    { label: 'Active', value: 'ACTIVE' },
    { label: 'Completed', value: 'COMPLETED' },
    { label: 'On Hold', value: 'ON_HOLD' },
    { label: 'Cancelled', value: 'CANCELLED' }
  ];

  const priorityOptions = [
    { label: 'All Priorities', value: undefined },
    { label: 'Low', value: 'LOW' },
    { label: 'Medium', value: 'MEDIUM' },
    { label: 'High', value: 'HIGH' },
    { label: 'Urgent', value: 'URGENT' }
  ];

  return (
    <div>
      {/* Project Statistics */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Total Projects"
              value={stats?.totalProjects || 0}
              prefix={<FolderOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Active Projects"
              value={stats?.activeProjects || 0}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Completed Tasks"
              value={stats?.completedTasks || 0}
              suffix={`/ ${stats?.totalTasks || 0}`}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Overall Progress"
              value={stats?.overallProgress || 0}
              suffix="%"
              prefix={<TrophyOutlined />}
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Projects List */}
      <Card
        title={
          <Space>
            <FolderOutlined />
            Team Projects
          </Space>
        }
        extra={
          <Button 
            type="primary" 
            icon={<PlusOutlined />}
            onClick={() => navigate('/projects/new')}
          >
            New Project
          </Button>
        }
      >
        {showFilters && (
          <div style={{ marginBottom: 16 }}>
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={8}>
                <Select
                  placeholder="Filter by status"
                  style={{ width: '100%' }}
                  value={filters.status}
                  onChange={(value) => setFilters(prev => ({ ...prev, status: value }))}
                  options={statusOptions}
                  allowClear
                />
              </Col>
              <Col xs={24} sm={8}>
                <Select
                  placeholder="Filter by priority"
                  style={{ width: '100%' }}
                  value={filters.priority}
                  onChange={(value) => setFilters(prev => ({ ...prev, priority: value }))}
                  options={priorityOptions}
                  allowClear
                />
              </Col>
              <Col xs={24} sm={8}>
                <RangePicker
                  style={{ width: '100%' }}
                  value={filters.dateRange}
                  onChange={(dates) => setFilters(prev => ({ ...prev, dateRange: dates }))}
                  placeholder={['Start Date', 'End Date']}
                />
              </Col>
            </Row>
          </div>
        )}

        <Spin spinning={loading || isLoadingProjects}>
          {projects.length === 0 ? (
            <Empty 
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={teamProjectsError ? "Error loading team projects" : "No projects found for this team"}
              style={{ margin: '40px 0' }}
            />
          ) : (
            <List
              dataSource={projects}
              renderItem={(project) => (
                <List.Item
                  actions={[
                    <Button 
                      type="text" 
                      icon={<EyeOutlined />}
                      onClick={() => navigate(`/projects/${project.id}`)}
                    >
                      View
                    </Button>
                  ]}
                >
                  <List.Item.Meta
                    avatar={
                      <Avatar 
                        icon={<FolderOutlined />}
                        style={{ backgroundColor: '#1890ff' }}
                      />
                    }
                    title={
                      <Space>
                        <a onClick={() => navigate(`/projects/${project.id}`)}>
                          {project.name}
                        </a>
                        <Tag color={getStatusColor(project.status)}>
                          {project.status}
                        </Tag>
                        <Tag color={getPriorityColor(project.priority)}>
                          {project.priority}
                        </Tag>
                      </Space>
                    }
                    description={
                      <div>
                        <Text type="secondary" style={{ display: 'block', marginBottom: 8 }}>
                          {project.description}
                        </Text>
                        <Space size="large">
                          <Space>
                            <TeamOutlined />
                            <Text type="secondary">{project.teamMembers.length} members</Text>
                          </Space>
                          <Space>
                            <CalendarOutlined />
                            <Text type="secondary">
                              Due: {project.dueDate ? dayjs(project.dueDate).format('MMM DD, YYYY') : 'No due date'}
                            </Text>
                          </Space>
                          <Space>
                            <BarChartOutlined />
                            <Text type="secondary">
                              {project.tasks.completed}/{project.tasks.total} tasks
                            </Text>
                          </Space>
                        </Space>
                        <div style={{ marginTop: 8 }}>
                          <Text type="secondary" style={{ marginRight: 8 }}>Progress:</Text>
                          <Progress 
                            percent={project.progress} 
                            size="small" 
                            style={{ width: 200 }}
                            status={project.progress === 100 ? 'success' : 'active'}
                          />
                        </div>
                        <div style={{ marginTop: 8 }}>
                          <Avatar.Group max={{ count: 4 }} size="small">
                            {project.teamMembers.map(member => (
                              <Tooltip key={member.id} title={`${member.name} (${member.role})`}>
                                <Avatar 
                                  src={member.avatar}
                                  icon={<TeamOutlined />}
                                />
                              </Tooltip>
                            ))}
                          </Avatar.Group>
                        </div>
                      </div>
                    }
                  />
                </List.Item>
              )}
            />
          )}
        </Spin>
      </Card>
    </div>
  );
};

export default TeamProjectsOverview;
