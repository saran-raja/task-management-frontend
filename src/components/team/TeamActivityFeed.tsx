import React, { useState, useEffect } from 'react';
import {
  Card,
  List,
  Avatar,
  Typography,
  Tag,
  Space,
  Button,
  Empty,
  Spin,
  Timeline,
  Divider,
  Select,
  DatePicker,
  Row,
  Col
} from 'antd';
import {
  UserOutlined,
  TeamOutlined,
  FolderOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  HistoryOutlined
} from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { useGetTeamByIdQuery } from '@/services/teamService';
import { useGetProjectsQuery } from '@/services/projectService';

dayjs.extend(relativeTime);

const { Text, Title } = Typography;
const { RangePicker } = DatePicker;

export interface ActivityItem {
  id: string;
  type: 'member_added' | 'member_removed' | 'member_role_changed' | 'project_added' | 'project_updated' | 'task_assigned' | 'task_completed';
  actor: {
    id: string;
    name: string;
    avatar?: string;
  };
  target?: {
    id: string;
    name: string;
    type: 'user' | 'project' | 'task';
  };
  details?: {
    oldValue?: string;
    newValue?: string;
    description?: string;
  };
  timestamp: string;
  teamId: string;
}

interface TeamActivityFeedProps {
  teamId: string;
  maxItems?: number;
  showFilters?: boolean;
  compact?: boolean;
}

const TeamActivityFeed: React.FC<TeamActivityFeedProps> = ({
  teamId,
  maxItems = 50,
  showFilters = true,
  compact = false
}) => {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    type: undefined as string | undefined,
    dateRange: null as [Dayjs | null, Dayjs | null] | null,
    actor: undefined as string | undefined
  });

  // Generate activities from real API data
  const generateActivitiesFromRealData = (): ActivityItem[] => {
    const activities: ActivityItem[] = [];
    const now = dayjs();
    
    // Generate activities from team data
    if (teamData?.data) {
      const team = teamData.data;
      
      // Member activities from team members
      team.members?.forEach((member, index) => {
        activities.push({
          id: `member-${member.userId}-${index}`,
          type: 'member_added',
          actor: { id: member.userId, name: `${member.firstName} ${member.lastName}`.trim() || member.email, avatar: member.avatarUrl },
          target: { id: member.userId, name: `${member.firstName} ${member.lastName}`.trim() || member.email, type: 'user' },
          timestamp: member.joinedAt || now.subtract(index + 1, 'days').toISOString(),
          teamId
        });
      });
    }
    
    // Generate activities from projects data
    if (projectsData?.content) {
      projectsData.content.forEach((project, index) => {
        activities.push({
          id: `project-${project.id}`,
          type: 'project_added',
          actor: { id: project.createdBy, name: 'Project Creator', avatar: undefined },
          target: { id: project.id, name: project.name, type: 'project' },
          timestamp: project.createdAt,
          teamId
        });
      });
    }
    
    // Note: Task activities would be added here if we had access to task data
    // For now, we focus on team and project activities
    
    // Sort by timestamp (most recent first)
    return activities.sort((a, b) => dayjs(b.timestamp).unix() - dayjs(a.timestamp).unix());
  };

  useEffect(() => {
    fetchActivities();
  }, [teamId, filters]);

  // Fetch real data from APIs
  const { data: teamData } = useGetTeamByIdQuery(teamId, { skip: !teamId });
  const { data: projectsData } = useGetProjectsQuery({ teamId }, { skip: !teamId });

  const fetchActivities = async () => {
    setLoading(true);
    try {
      // Generate activities from real API data
      const realActivities = generateActivitiesFromRealData();
      
      // Apply filters
      let filteredActivities = realActivities;
      
      if (filters.type) {
        filteredActivities = filteredActivities.filter(activity => activity.type === filters.type);
      }
      
      if (filters.dateRange && filters.dateRange[0] && filters.dateRange[1]) {
        const [start, end] = filters.dateRange;
        filteredActivities = filteredActivities.filter(activity => {
          const activityDate = dayjs(activity.timestamp);
          return activityDate.isAfter(start) && activityDate.isBefore(end);
        });
      }
      
      if (filters.actor) {
        filteredActivities = filteredActivities.filter(activity => activity.actor.id === filters.actor);
      }
      
      setActivities(filteredActivities.slice(0, maxItems));
    } catch (error) {
      console.error('Failed to fetch team activities:', error);
    } finally {
      setLoading(false);
    }
  };

  const getActivityIcon = (type: ActivityItem['type']) => {
    switch (type) {
      case 'member_added':
        return <PlusOutlined style={{ color: '#52c41a' }} />;
      case 'member_removed':
        return <DeleteOutlined style={{ color: '#ff4d4f' }} />;
      case 'member_role_changed':
        return <EditOutlined style={{ color: '#1890ff' }} />;
      case 'project_added':
        return <FolderOutlined style={{ color: '#722ed1' }} />;
      case 'project_updated':
        return <EditOutlined style={{ color: '#722ed1' }} />;
      case 'task_assigned':
        return <UserOutlined style={{ color: '#fa8c16' }} />;
      case 'task_completed':
        return <CheckCircleOutlined style={{ color: '#52c41a' }} />;
      default:
        return <HistoryOutlined />;
    }
  };

  const getActivityDescription = (activity: ActivityItem) => {
    const { type, actor, target, details } = activity;
    
    switch (type) {
      case 'member_added':
        return (
          <span>
            <strong>{actor.name}</strong> added <strong>{target?.name}</strong> to the team
          </span>
        );
      case 'member_removed':
        return (
          <span>
            <strong>{actor.name}</strong> removed <strong>{target?.name}</strong> from the team
          </span>
        );
      case 'member_role_changed':
        return (
          <span>
            <strong>{actor.name}</strong> changed <strong>{target?.name}</strong>'s role from{' '}
            <Tag color="orange">{details?.oldValue}</Tag> to <Tag color="blue">{details?.newValue}</Tag>
          </span>
        );
      case 'project_added':
        return (
          <span>
            <strong>{actor.name}</strong> added project <strong>{target?.name}</strong>
          </span>
        );
      case 'project_updated':
        return (
          <span>
            <strong>{actor.name}</strong> updated project <strong>{target?.name}</strong>
          </span>
        );
      case 'task_assigned':
        return (
          <span>
            <strong>{actor.name}</strong> was assigned task <strong>{target?.name}</strong>
          </span>
        );
      case 'task_completed':
        return (
          <span>
            <strong>{actor.name}</strong> completed task <strong>{target?.name}</strong>
          </span>
        );
      default:
        return <span><strong>{actor.name}</strong> performed an action</span>;
    }
  };

  const activityTypeOptions = [
    { label: 'All Activities', value: undefined },
    { label: 'Member Added', value: 'member_added' },
    { label: 'Member Removed', value: 'member_removed' },
    { label: 'Role Changed', value: 'member_role_changed' },
    { label: 'Project Added', value: 'project_added' },
    { label: 'Project Updated', value: 'project_updated' },
    { label: 'Task Assigned', value: 'task_assigned' },
    { label: 'Task Completed', value: 'task_completed' }
  ];

  if (compact) {
    return (
      <Card 
        title={
          <Space>
            <HistoryOutlined />
            Recent Activity
          </Space>
        }
        size="small"
      >
        <Spin spinning={loading}>
          {activities.length === 0 ? (
            <Empty 
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description="No recent activity"
            />
          ) : (
            <List
              size="small"
              dataSource={activities.slice(0, 5)}
              renderItem={(activity) => (
                <List.Item>
                  <List.Item.Meta
                    avatar={
                      <Avatar 
                        src={activity.actor.avatar}
                        icon={<UserOutlined />}
                        size="small"
                      />
                    }
                    title={getActivityDescription(activity)}
                    description={
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        {dayjs(activity.timestamp).fromNow()}
                      </Text>
                    }
                  />
                </List.Item>
              )}
            />
          )}
        </Spin>
      </Card>
    );
  }

  return (
    <Card>
      <div style={{ marginBottom: 16 }}>
        <Title level={4}>
          <Space>
            <HistoryOutlined />
            Team Activity Feed
          </Space>
        </Title>
        
        {showFilters && (
          <>
            <Divider />
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={8}>
                <Select
                  placeholder="Filter by activity type"
                  style={{ width: '100%' }}
                  value={filters.type}
                  onChange={(value) => setFilters(prev => ({ ...prev, type: value }))}
                  options={activityTypeOptions}
                  allowClear
                />
              </Col>
              <Col xs={24} sm={10}>
                <RangePicker
                  style={{ width: '100%' }}
                  value={filters.dateRange}
                  onChange={(dates) => setFilters(prev => ({ ...prev, dateRange: dates }))}
                  placeholder={['Start Date', 'End Date']}
                />
              </Col>
              <Col xs={24} sm={6}>
                <Button 
                  onClick={() => setFilters({ type: undefined, dateRange: null, actor: undefined })}
                  disabled={!filters.type && !filters.dateRange && !filters.actor}
                >
                  Clear Filters
                </Button>
              </Col>
            </Row>
          </>
        )}
      </div>

      <Spin spinning={loading}>
        {activities.length === 0 ? (
          <Empty 
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="No team activity found"
          />
        ) : (
          <Timeline
            items={activities.map((activity) => ({
              dot: getActivityIcon(activity.type),
              children: (
                <div>
                  <div style={{ marginBottom: 4 }}>
                    {getActivityDescription(activity)}
                  </div>
                  <Text type="secondary" style={{ fontSize: '12px' }}>
                    {dayjs(activity.timestamp).format('MMM DD, YYYY HH:mm')} • {dayjs(activity.timestamp).fromNow()}
                  </Text>
                </div>
              )
            }))}
          />
        )}
      </Spin>
    </Card>
  );
};

export default TeamActivityFeed;
