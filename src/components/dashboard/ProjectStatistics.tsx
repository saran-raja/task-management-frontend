import React from 'react';
import { Card, Row, Col, Statistic, Progress, Typography, List, Tag, Space } from 'antd';
import { 
  ProjectOutlined, 
  CheckCircleOutlined, 
  ClockCircleOutlined, 
  ExclamationCircleOutlined,
  TrophyOutlined,
  CalendarOutlined
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

const StatCard = styled(Card)`
  border-radius: 12px;
  box-shadow: 0 4px 12px 0 rgba(0, 0, 0, 0.05);
  border: none;
  transition: transform 0.2s, box-shadow 0.2s;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 16px 0 rgba(0, 0, 0, 0.08);
  }
`;

const ProjectCard = styled(Card)`
  margin-bottom: 16px;
  border-radius: 8px;
  border: 1px solid #f0f0f0;
  
  .ant-card-body {
    padding: 16px;
  }
`;

interface Project {
  id: string;
  name: string;
  status: string;
  progress: number;
  totalTasks: number;
  completedTasks: number;
  overdueTasks: number;
  dueDate?: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  teamSize: number;
}

interface ProjectStatisticsProps {
  projects: Project[];
  isLoading?: boolean;
}

const ProjectStatistics: React.FC<ProjectStatisticsProps> = ({ projects, isLoading }) => {
  // Calculate overall statistics
  const totalProjects = projects.length;
  const activeProjects = projects.filter(p => p.status === 'ACTIVE').length;
  const completedProjects = projects.filter(p => p.status === 'COMPLETED').length;
  const overdueProjects = projects.filter(p => 
    p.dueDate && dayjs(p.dueDate).isBefore(dayjs()) && p.status !== 'COMPLETED'
  ).length;

  const totalTasks = projects.reduce((sum, p) => sum + p.totalTasks, 0);
  const completedTasks = projects.reduce((sum, p) => sum + p.completedTasks, 0);
  const overallProgress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED': return '#52c41a';
      case 'ACTIVE': return '#1890ff';
      case 'ON_HOLD': return '#faad14';
      case 'CANCELLED': return '#ff4d4f';
      default: return '#8c8c8c';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'HIGH': return '#ff4d4f';
      case 'MEDIUM': return '#faad14';
      case 'LOW': return '#52c41a';
      default: return '#8c8c8c';
    }
  };

  const statistics = [
    {
      title: 'Total Projects',
      value: totalProjects,
      icon: <ProjectOutlined />,
      color: '#1890ff',
      suffix: ''
    },
    {
      title: 'Active Projects',
      value: activeProjects,
      icon: <ClockCircleOutlined />,
      color: '#722ed1',
      suffix: ''
    },
    {
      title: 'Completed',
      value: completedProjects,
      icon: <CheckCircleOutlined />,
      color: '#52c41a',
      suffix: ''
    },
    {
      title: 'Overdue',
      value: overdueProjects,
      icon: <ExclamationCircleOutlined />,
      color: '#ff4d4f',
      suffix: ''
    }
  ];

  return (
    <div>
      <Title level={3} style={{ marginBottom: 24 }}>
        <ProjectOutlined style={{ marginRight: 8 }} />
        Project Statistics
      </Title>

      {/* Overall Statistics */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {statistics.map((stat, index) => (
          <Col xs={12} sm={6} key={index}>
            <StatCard>
              <Statistic
                title={stat.title}
                value={stat.value}
                prefix={React.cloneElement(stat.icon, { style: { color: stat.color } })}
                valueStyle={{ color: stat.color, fontSize: '24px', fontWeight: 600 }}
              />
            </StatCard>
          </Col>
        ))}
      </Row>

      {/* Overall Progress */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} md={12}>
          <StatCard>
            <div style={{ marginBottom: 16 }}>
              <Text strong style={{ fontSize: '16px' }}>Overall Progress</Text>
            </div>
            <Progress
              type="circle"
              percent={overallProgress}
              width={120}
              strokeColor={{
                '0%': '#108ee9',
                '100%': '#87d068',
              }}
              format={(percent) => `${percent}%`}
            />
            <div style={{ marginTop: 16 }}>
              <Text type="secondary">
                {completedTasks} of {totalTasks} tasks completed
              </Text>
            </div>
          </StatCard>
        </Col>
        <Col xs={24} md={12}>
          <StatCard>
            <div style={{ marginBottom: 16 }}>
              <Text strong style={{ fontSize: '16px' }}>Project Health</Text>
            </div>
            <Space direction="vertical" style={{ width: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text>On Track</Text>
                <Text strong style={{ color: '#52c41a' }}>
                  {projects.filter(p => p.progress >= 80 || p.status === 'COMPLETED').length}
                </Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text>At Risk</Text>
                <Text strong style={{ color: '#faad14' }}>
                  {projects.filter(p => p.progress < 50 && p.overdueTasks > 0).length}
                </Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text>Critical</Text>
                <Text strong style={{ color: '#ff4d4f' }}>
                  {overdueProjects}
                </Text>
              </div>
            </Space>
          </StatCard>
        </Col>
      </Row>

      {/* Project Details */}
      <Card 
        title="Project Details" 
        extra={<Link to="/projects">View All</Link>}
        style={{ borderRadius: 12 }}
      >
        <List
          dataSource={projects.slice(0, 5)}
          renderItem={(project) => (
            <List.Item>
              <ProjectCard style={{ width: '100%', margin: 0 }}>
                <Row gutter={[16, 16]} align="middle">
                  <Col xs={24} sm={8}>
                    <div>
                      <Link to={`/projects/${project.id}`}>
                        <Text strong style={{ fontSize: '16px' }}>
                          {project.name}
                        </Text>
                      </Link>
                      <div style={{ marginTop: 4 }}>
                        <Tag color={getStatusColor(project.status)}>
                          {project.status}
                        </Tag>
                        <Tag color={getPriorityColor(project.priority)}>
                          {project.priority}
                        </Tag>
                      </div>
                    </div>
                  </Col>
                  <Col xs={24} sm={8}>
                    <div>
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        Progress
                      </Text>
                      <Progress
                        percent={project.progress}
                        size="small"
                        strokeColor={project.progress >= 80 ? '#52c41a' : '#1890ff'}
                        style={{ marginTop: 4 }}
                      />
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        {project.completedTasks}/{project.totalTasks} tasks
                      </Text>
                    </div>
                  </Col>
                  <Col xs={24} sm={8}>
                    <Space direction="vertical" size="small" style={{ width: '100%' }}>
                      {project.dueDate && (
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <CalendarOutlined style={{ marginRight: 4, fontSize: '12px' }} />
                          <Text type="secondary" style={{ fontSize: '12px' }}>
                            Due {dayjs(project.dueDate).format('MMM D, YYYY')}
                          </Text>
                        </div>
                      )}
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                          Team: {project.teamSize} members
                        </Text>
                      </div>
                      {project.overdueTasks > 0 && (
                        <Text type="danger" style={{ fontSize: '12px' }}>
                          {project.overdueTasks} overdue tasks
                        </Text>
                      )}
                    </Space>
                  </Col>
                </Row>
              </ProjectCard>
            </List.Item>
          )}
        />
      </Card>
    </div>
  );
};

export default ProjectStatistics;
