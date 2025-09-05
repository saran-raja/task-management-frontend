import React from 'react';
import { Card, Row, Col, Statistic, Progress, Typography, List, Tag, Space, Avatar, Tooltip } from 'antd';
import { 
  TeamOutlined, 
  UserOutlined, 
  TrophyOutlined,
  RiseOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  StarOutlined,
  ThunderboltOutlined
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

const PerformanceCard = styled(Card)`
  border-radius: 12px;
  box-shadow: 0 4px 12px 0 rgba(0, 0, 0, 0.05);
  border: none;
  transition: transform 0.2s, box-shadow 0.2s;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 16px 0 rgba(0, 0, 0, 0.08);
  }
`;

const MemberCard = styled(Card)`
  border-radius: 8px;
  border: 1px solid #f0f0f0;
  margin-bottom: 12px;
  
  .ant-card-body {
    padding: 16px;
  }
`;

const PerformanceBadge = styled.div<{ level: 'excellent' | 'good' | 'average' | 'poor' }>`
  display: inline-flex;
  align-items: center;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  
  ${props => {
    switch (props.level) {
      case 'excellent':
        return 'background: #f6ffed; color: #52c41a; border: 1px solid #b7eb8f;';
      case 'good':
        return 'background: #e6f7ff; color: #1890ff; border: 1px solid #91d5ff;';
      case 'average':
        return 'background: #fffbe6; color: #faad14; border: 1px solid #ffe58f;';
      case 'poor':
        return 'background: #fff1f0; color: #ff4d4f; border: 1px solid #ffccc7;';
      default:
        return 'background: #f5f5f5; color: #8c8c8c; border: 1px solid #d9d9d9;';
    }
  }}
`;

interface TeamMember {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role: string;
  tasksCompleted: number;
  tasksInProgress: number;
  tasksOverdue: number;
  completionRate: number;
  averageTaskTime: number; // in hours
  performanceScore: number;
  weeklyProductivity: number;
  lastActive: string;
}

interface TeamMetrics {
  totalMembers: number;
  activeMembers: number;
  averagePerformance: number;
  topPerformer: TeamMember;
  teamProductivity: number;
  completionRate: number;
  collaborationScore: number;
}

interface TeamPerformanceAnalyticsProps {
  teamMembers: TeamMember[];
  teamMetrics: TeamMetrics;
  isLoading?: boolean;
}

const TeamPerformanceAnalytics: React.FC<TeamPerformanceAnalyticsProps> = ({ 
  teamMembers, 
  teamMetrics, 
  isLoading 
}) => {
  const getPerformanceLevel = (score: number): 'excellent' | 'good' | 'average' | 'poor' => {
    if (score >= 90) return 'excellent';
    if (score >= 75) return 'good';
    if (score >= 60) return 'average';
    return 'poor';
  };

  const getPerformanceColor = (score: number) => {
    if (score >= 90) return '#52c41a';
    if (score >= 75) return '#1890ff';
    if (score >= 60) return '#faad14';
    return '#ff4d4f';
  };

  const statistics = [
    {
      title: 'Team Performance',
      value: teamMetrics.averagePerformance,
      suffix: '%',
      icon: <TrophyOutlined />,
      color: getPerformanceColor(teamMetrics.averagePerformance),
      description: 'Average team performance score'
    },
    {
      title: 'Active Members',
      value: teamMetrics.activeMembers,
      suffix: `/${teamMetrics.totalMembers}`,
      icon: <TeamOutlined />,
      color: '#1890ff',
      description: 'Currently active team members'
    },
    {
      title: 'Team Productivity',
      value: teamMetrics.teamProductivity,
      suffix: '%',
      icon: <RiseOutlined />,
      color: getPerformanceColor(teamMetrics.teamProductivity),
      description: 'Overall team productivity'
    },
    {
      title: 'Collaboration',
      value: teamMetrics.collaborationScore,
      suffix: '%',
      icon: <StarOutlined />,
      color: getPerformanceColor(teamMetrics.collaborationScore),
      description: 'Team collaboration effectiveness'
    }
  ];

  // Sort team members by performance score
  const sortedMembers = [...teamMembers].sort((a, b) => b.performanceScore - a.performanceScore);

  return (
    <div>
      <Title level={3} style={{ marginBottom: 24 }}>
        <TeamOutlined style={{ marginRight: 8 }} />
        Team Performance Analytics
      </Title>

      {/* Team Overview Metrics */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {statistics.map((stat, index) => (
          <Col xs={12} sm={6} key={index}>
            <Tooltip title={stat.description}>
              <PerformanceCard>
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
              </PerformanceCard>
            </Tooltip>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {/* Top Performer Spotlight */}
        <Col xs={24} md={12}>
          <PerformanceCard>
            <div style={{ marginBottom: 16 }}>
              <Text strong style={{ fontSize: '16px' }}>
                <TrophyOutlined style={{ marginRight: 8, color: '#faad14' }} />
                Top Performer
              </Text>
            </div>
            <div style={{ textAlign: 'center' }}>
              <Avatar 
                size={64} 
                src={teamMetrics.topPerformer && teamMetrics.topPerformer.avatarUrl ? teamMetrics.topPerformer.avatarUrl : undefined}
                icon={!teamMetrics.topPerformer || !teamMetrics.topPerformer.avatarUrl ? <UserOutlined /> : undefined}
                style={{ marginBottom: 12 }}
              />
              <div>
                <Text strong style={{ fontSize: '18px', display: 'block' }}>
                  {teamMetrics.topPerformer && teamMetrics.topPerformer.name ? teamMetrics.topPerformer.name : 'N/A'}
                </Text>
                <Text type="secondary" style={{ fontSize: '14px' }}>
                  {teamMetrics.topPerformer && teamMetrics.topPerformer.role ? teamMetrics.topPerformer.role : 'N/A'}
                </Text>
              </div>
              <div style={{ marginTop: 16 }}>
                <Progress
                  type="circle"
                  percent={teamMetrics.topPerformer && typeof teamMetrics.topPerformer.performanceScore === 'number' ? teamMetrics.topPerformer.performanceScore : 0}
                  width={80}
                  strokeColor="#52c41a"
                  format={(percent) => `${percent}%`}
                />
                <div style={{ marginTop: 8 }}>
                  <Text type="secondary" style={{ fontSize: '12px' }}>
                    {(teamMetrics.topPerformer && typeof teamMetrics.topPerformer.tasksCompleted === 'number') ? teamMetrics.topPerformer.tasksCompleted : 0} tasks completed
                  </Text>
                </div>
              </div>
            </div>
          </PerformanceCard>
        </Col>

        {/* Team Health Overview */}
        <Col xs={24} md={12}>
          <PerformanceCard>
            <div style={{ marginBottom: 16 }}>
              <Text strong style={{ fontSize: '16px' }}>Team Health Overview</Text>
            </div>
            <Space direction="vertical" style={{ width: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <div style={{ 
                    width: 8, 
                    height: 8, 
                    borderRadius: '50%', 
                    backgroundColor: '#52c41a',
                    marginRight: 8 
                  }} />
                  <Text>High Performers</Text>
                </div>
                <Text strong style={{ color: '#52c41a' }}>
                  {teamMembers.filter(m => m.performanceScore >= 80).length}
                </Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <div style={{ 
                    width: 8, 
                    height: 8, 
                    borderRadius: '50%', 
                    backgroundColor: '#1890ff',
                    marginRight: 8 
                  }} />
                  <Text>Good Performers</Text>
                </div>
                <Text strong style={{ color: '#1890ff' }}>
                  {teamMembers.filter(m => m.performanceScore >= 60 && m.performanceScore < 80).length}
                </Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <div style={{ 
                    width: 8, 
                    height: 8, 
                    borderRadius: '50%', 
                    backgroundColor: '#faad14',
                    marginRight: 8 
                  }} />
                  <Text>Needs Support</Text>
                </div>
                <Text strong style={{ color: '#faad14' }}>
                  {teamMembers.filter(m => m.performanceScore < 60).length}
                </Text>
              </div>
              <div style={{ marginTop: 16, padding: '12px', backgroundColor: '#f9f9f9', borderRadius: 6 }}>
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  Overall completion rate: <Text strong>{teamMetrics.completionRate}%</Text>
                </Text>
              </div>
            </Space>
          </PerformanceCard>
        </Col>
      </Row>

      {/* Individual Performance Details */}
      <Card 
        title="Individual Performance" 
        extra={<Link to="/users">View All Members</Link>}
        style={{ borderRadius: 12 }}
      >
        <List
          dataSource={sortedMembers.slice(0, 8)}
          renderItem={(member, index) => (
            <List.Item>
              <MemberCard style={{ width: '100%', margin: 0 }}>
                <Row gutter={[16, 16]} align="middle">
                  <Col xs={24} sm={8}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <Avatar 
                        src={member.avatarUrl}
                        icon={<UserOutlined />}
                        style={{ marginRight: 12 }}
                      />
                      <div>
                        <Link to={`/users/${member.id}`}>
                          <Text strong style={{ fontSize: '14px' }}>
                            {member.name}
                          </Text>
                        </Link>
                        <div style={{ marginTop: 2 }}>
                          <Text type="secondary" style={{ fontSize: '12px' }}>
                            {member.role}
                          </Text>
                          {index < 3 && (
                            <Tag 
                              color="gold" 
                              style={{ marginLeft: 8, fontSize: '11px' }}
                              icon={<TrophyOutlined />}
                            >
                              Top {index + 1}
                            </Tag>
                          )}
                        </div>
                      </div>
                    </div>
                  </Col>
                  <Col xs={24} sm={8}>
                    <Space direction="vertical" size="small" style={{ width: '100%' }}>
                      <div>
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                          Performance Score
                        </Text>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Progress
                            percent={member.performanceScore}
                            size="small"
                            strokeColor={getPerformanceColor(member.performanceScore)}
                            style={{ flex: 1 }}
                          />
                          <PerformanceBadge level={getPerformanceLevel(member.performanceScore)}>
                            {member.performanceScore}%
                          </PerformanceBadge>
                        </div>
                      </div>
                    </Space>
                  </Col>
                  <Col xs={24} sm={8}>
                    <Space direction="vertical" size="small" style={{ width: '100%' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                          <CheckCircleOutlined style={{ marginRight: 4 }} />
                          Completed
                        </Text>
                        <Text strong style={{ color: '#52c41a' }}>
                          {member.tasksCompleted}
                        </Text>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                          <ClockCircleOutlined style={{ marginRight: 4 }} />
                          In Progress
                        </Text>
                        <Text strong style={{ color: '#1890ff' }}>
                          {member.tasksInProgress}
                        </Text>
                      </div>
                      {member.tasksOverdue > 0 && (
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Text type="danger" style={{ fontSize: '12px' }}>
                            <ThunderboltOutlined style={{ marginRight: 4 }} />
                            Overdue
                          </Text>
                          <Text strong style={{ color: '#ff4d4f' }}>
                            {member.tasksOverdue}
                          </Text>
                        </div>
                      )}
                      <div style={{ marginTop: 4 }}>
                        <Text type="secondary" style={{ fontSize: '11px' }}>
                          Last active: {dayjs(member.lastActive).fromNow()}
                        </Text>
                      </div>
                    </Space>
                  </Col>
                </Row>
              </MemberCard>
            </List.Item>
          )}
        />
      </Card>
    </div>
  );
};

export default TeamPerformanceAnalytics;
