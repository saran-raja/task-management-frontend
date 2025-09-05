import React from 'react';
import { Card, Row, Col, Statistic, Progress, Typography, List, Tag, Space, Tooltip } from 'antd';
import { 
  CheckCircleOutlined, 
  ClockCircleOutlined, 
  ExclamationCircleOutlined,
  RiseOutlined,
  CalendarOutlined,
  FireOutlined,
  AimOutlined
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

const MetricCard = styled(Card)`
  border-radius: 12px;
  box-shadow: 0 4px 12px 0 rgba(0, 0, 0, 0.05);
  border: none;
  transition: transform 0.2s, box-shadow 0.2s;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 16px 0 rgba(0, 0, 0, 0.08);
  }
`;

const TrendCard = styled(Card)`
  border-radius: 8px;
  border: 1px solid #f0f0f0;
  margin-bottom: 16px;
  
  .ant-card-body {
    padding: 16px;
  }
`;

interface TaskMetrics {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  todoTasks: number;
  overdueTasks: number;
  completedThisWeek: number;
  completedLastWeek: number;
  averageCompletionTime: number; // in hours
  onTimeCompletionRate: number; // percentage
  weeklyTrend: Array<{
    week: string;
    completed: number;
    created: number;
  }>;
}

interface TaskCompletionMetricsProps {
  metrics: TaskMetrics;
  isLoading?: boolean;
}

const TaskCompletionMetrics: React.FC<TaskCompletionMetricsProps> = ({ metrics, isLoading }) => {
  const completionRate = metrics.totalTasks > 0 
    ? Math.round((metrics.completedTasks / metrics.totalTasks) * 100) 
    : 0;

  const weeklyGrowth = metrics.completedLastWeek > 0 
    ? Math.round(((metrics.completedThisWeek - metrics.completedLastWeek) / metrics.completedLastWeek) * 100)
    : 0;

  const productivity = metrics.totalTasks > 0
    ? Math.round((metrics.completedTasks / (metrics.completedTasks + metrics.inProgressTasks + metrics.todoTasks)) * 100)
    : 0;

  const statistics = [
    {
      title: 'Completion Rate',
      value: completionRate,
      suffix: '%',
      icon: <AimOutlined />,
      color: completionRate >= 80 ? '#52c41a' : completionRate >= 60 ? '#faad14' : '#ff4d4f',
      description: `${metrics.completedTasks} of ${metrics.totalTasks} tasks`
    },
    {
      title: 'Weekly Growth',
      value: Math.abs(weeklyGrowth),
      suffix: '%',
      icon: <RiseOutlined />,
      color: weeklyGrowth >= 0 ? '#52c41a' : '#ff4d4f',
      description: weeklyGrowth >= 0 ? 'Increase from last week' : 'Decrease from last week'
    },
    {
      title: 'On-Time Rate',
      value: metrics.onTimeCompletionRate,
      suffix: '%',
      icon: <CalendarOutlined />,
      color: metrics.onTimeCompletionRate >= 80 ? '#52c41a' : metrics.onTimeCompletionRate >= 60 ? '#faad14' : '#ff4d4f',
      description: 'Tasks completed on time'
    },
    {
      title: 'Avg. Completion',
      value: metrics.averageCompletionTime,
      suffix: 'h',
      icon: <ClockCircleOutlined />,
      color: '#1890ff',
      description: 'Average time to complete'
    }
  ];

  const taskBreakdown = [
    {
      status: 'Completed',
      count: metrics.completedTasks,
      color: '#52c41a',
      icon: <CheckCircleOutlined />
    },
    {
      status: 'In Progress',
      count: metrics.inProgressTasks,
      color: '#1890ff',
      icon: <ClockCircleOutlined />
    },
    {
      status: 'To Do',
      count: metrics.todoTasks,
      color: '#8c8c8c',
      icon: <ClockCircleOutlined />
    },
    {
      status: 'Overdue',
      count: metrics.overdueTasks,
      color: '#ff4d4f',
      icon: <ExclamationCircleOutlined />
    }
  ];

  return (
    <div>
      <Title level={3} style={{ marginBottom: 24 }}>
        <CheckCircleOutlined style={{ marginRight: 8 }} />
        Task Completion Metrics
      </Title>

      {/* Key Metrics */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {statistics.map((stat, index) => (
          <Col xs={12} sm={6} key={index}>
            <Tooltip title={stat.description}>
              <MetricCard>
                <Statistic
                  title={stat.title}
                  value={stat.value}
                  suffix={stat.suffix}
                  prefix={React.cloneElement(stat.icon, { style: { color: stat.color } })}
                  valueStyle={{ color: stat.color, fontSize: '24px', fontWeight: 600 }}
                />
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  {stat.description}
                </Text>
              </MetricCard>
            </Tooltip>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {/* Task Status Breakdown */}
        <Col xs={24} md={12}>
          <MetricCard>
            <div style={{ marginBottom: 16 }}>
              <Text strong style={{ fontSize: '16px' }}>Task Status Breakdown</Text>
            </div>
            <Space direction="vertical" style={{ width: '100%' }}>
              {taskBreakdown.map((item, index) => (
                <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    {React.cloneElement(item.icon, { 
                      style: { color: item.color, marginRight: 8 } 
                    })}
                    <Text>{item.status}</Text>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Progress
                      percent={metrics.totalTasks > 0 ? (item.count / metrics.totalTasks) * 100 : 0}
                      strokeColor={item.color}
                      showInfo={false}
                      size="small"
                      style={{ width: 60 }}
                    />
                    <Text strong style={{ color: item.color, minWidth: 30 }}>
                      {item.count}
                    </Text>
                  </div>
                </div>
              ))}
            </Space>
          </MetricCard>
        </Col>

        {/* Productivity Score */}
        <Col xs={24} md={12}>
          <MetricCard>
            <div style={{ marginBottom: 16 }}>
              <Text strong style={{ fontSize: '16px' }}>Productivity Score</Text>
            </div>
            <div style={{ textAlign: 'center' }}>
              <Progress
                type="circle"
                percent={productivity}
                width={120}
                strokeColor={{
                  '0%': '#ff4d4f',
                  '50%': '#faad14',
                  '100%': '#52c41a',
                }}
                format={(percent) => (
                  <div>
                    <div style={{ fontSize: '24px', fontWeight: 600 }}>
                      {percent}%
                    </div>
                    <div style={{ fontSize: '12px', color: '#8c8c8c' }}>
                      Productivity
                    </div>
                  </div>
                )}
              />
              <div style={{ marginTop: 16 }}>
                <Space direction="vertical" size="small">
                  <Text type="secondary" style={{ fontSize: '12px' }}>
                    Based on task completion ratio
                  </Text>
                  {productivity >= 80 && (
                    <Tag color="success" icon={<FireOutlined />}>
                      High Performance
                    </Tag>
                  )}
                  {productivity >= 60 && productivity < 80 && (
                    <Tag color="warning">
                      Good Performance
                    </Tag>
                  )}
                  {productivity < 60 && (
                    <Tag color="error">
                      Needs Improvement
                    </Tag>
                  )}
                </Space>
              </div>
            </div>
          </MetricCard>
        </Col>
      </Row>

      {/* Weekly Trends */}
      <Card 
        title="Weekly Completion Trends" 
        extra={<Link to="/tasks">View All Tasks</Link>}
        style={{ borderRadius: 12 }}
      >
        <List
          dataSource={metrics.weeklyTrend}
          renderItem={(week, index) => (
            <List.Item>
              <TrendCard style={{ width: '100%', margin: 0 }}>
                <Row gutter={[16, 16]} align="middle">
                  <Col xs={24} sm={6}>
                    <Text strong>{week.week}</Text>
                  </Col>
                  <Col xs={24} sm={9}>
                    <div>
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        Completed
                      </Text>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Progress
                          percent={week.completed > 0 ? Math.min((week.completed / 20) * 100, 100) : 0}
                          strokeColor="#52c41a"
                          showInfo={false}
                          size="small"
                          style={{ flex: 1 }}
                        />
                        <Text strong style={{ color: '#52c41a' }}>
                          {week.completed}
                        </Text>
                      </div>
                    </div>
                  </Col>
                  <Col xs={24} sm={9}>
                    <div>
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        Created
                      </Text>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Progress
                          percent={week.created > 0 ? Math.min((week.created / 20) * 100, 100) : 0}
                          strokeColor="#1890ff"
                          showInfo={false}
                          size="small"
                          style={{ flex: 1 }}
                        />
                        <Text strong style={{ color: '#1890ff' }}>
                          {week.created}
                        </Text>
                      </div>
                    </div>
                  </Col>
                </Row>
              </TrendCard>
            </List.Item>
          )}
        />
      </Card>
    </div>
  );
};

export default TaskCompletionMetrics;
