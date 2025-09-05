import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Card, 
  Typography, 
  Avatar, 
  Tag, 
  Button, 
  Space, 
  Tabs, 
  List, 
  Badge,
  Tooltip,
  Popconfirm,
  message,
  Spin,
  Empty,
  Divider,
  Select,
  App,
  Statistic,
  Row,
  Col,
  Progress,
  Timeline,
  Table,
  DatePicker
} from 'antd';
const { Option } = Select;
import { 
  ArrowLeftOutlined, 
  EditOutlined, 
  UserAddOutlined, 
  DeleteOutlined,
  UserOutlined,
  TeamOutlined,
  ClockCircleOutlined,
  FolderOutlined,
  CheckCircleOutlined,
  CalendarOutlined,
  HistoryOutlined,
  SettingOutlined,
  LockOutlined,
  InfoCircleOutlined,
  BarChartOutlined,
  PieChartOutlined
} from '@ant-design/icons';
import { 
  useGetTeamByIdQuery, 
  useDeleteTeamMutation, 
  useRemoveTeamMemberMutation, 
  useUpdateTeamMemberMutation,
  useGetTeamMembersQuery,
  useGetTeamProjectsQuery,
  useGetTeamActivityQuery,
  TeamMember as TeamMemberType
} from '@/services/teamService';
import { useGetProjectsQuery } from '@/services/projectService';
import { useAppSelector } from '@/redux/hooks';
import TeamForm from './components/TeamForm';
import TeamMemberForm from './components/TeamMemberForm';
import { useGetUsersQuery } from '@/services/api/userApi';
import { TaskList } from '../tasks/components';
import TeamActivityFeed from '../../components/team/TeamActivityFeed';
import TeamProjectsOverview from '../../components/team/TeamProjectsOverview';
import { 
  useGetTeamTimeEntriesQuery,
  useGetTeamTimeStatsQuery,
  useGetTeamMemberTimesheetsQuery
} from '@/services/timeTrackingService';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';

const { Title, Text, Paragraph } = Typography;
const { useApp } = App;
const { RangePicker } = DatePicker;

// Initialize dayjs duration plugin
dayjs.extend(duration);

interface ActivityItem {
  id: string;
  action: string;
  user: {
    id: string;
    name: string;
    avatar?: string;
  };
  timestamp: string;
  details?: string;
}

const TeamDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAppSelector((state) => state.auth);
  const { message: antdMessage } = useApp();
  const [isEditModalVisible, setIsEditModalVisible] = React.useState(false);
  const [isMemberModalVisible, setIsMemberModalVisible] = React.useState(false);
  const [isUpdatingMemberRole, setIsUpdatingMemberRole] = React.useState<Record<string, boolean>>({});
  const [timesheetPeriod, setTimesheetPeriod] = React.useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [timesheetDateRange, setTimesheetDateRange] = React.useState([
    dayjs().startOf('week'),
    dayjs().endOf('week')
  ]);
  
  // Extract the real team object from the API response's .data property:
  const { data: teamResponse, isLoading, error, refetch: refetchTeam } = useGetTeamByIdQuery(id || '');
  const team = (teamResponse as any)?.data;

  // Fetch team members using dedicated API
  const { data: teamMembers, isLoading: isLoadingMembers, refetch: refetchMembers } = useGetTeamMembersQuery(id || '', {
    skip: !id
  });

  // Fetch team projects using dedicated API
  const { data: teamProjects, isLoading: isLoadingTeamProjects, refetch: refetchProjects } = useGetTeamProjectsQuery(id || '', {
    skip: !id
  });

  // Fetch team activity using dedicated API
  const { data: teamActivity, isLoading: isLoadingActivity } = useGetTeamActivityQuery(id || '', {
    skip: !id
  });

  // Fetch team time tracking data
  const { data: teamTimeStats, isLoading: isLoadingTimeStats, refetch: refetchTimeStats } = useGetTeamTimeStatsQuery(id || '', {
    skip: !id,
    pollingInterval: 30000, // Poll every 30 seconds for real-time updates
  });

  const { data: teamTimeEntries, isLoading: isLoadingTimeEntries } = useGetTeamTimeEntriesQuery({
    teamId: id || '',
    page: 0,
    size: 50
  }, {
    skip: !id,
    pollingInterval: 30000,
  });

  const { data: teamTimesheets, isLoading: isLoadingTimesheets } = useGetTeamMemberTimesheetsQuery({
    teamId: id || '',
    startDate: timesheetDateRange[0].format('YYYY-MM-DD'),
    endDate: timesheetDateRange[1].format('YYYY-MM-DD'),
    period: timesheetPeriod
  }, {
    skip: !id,
  });

  // Fetch users as soon as team is loaded (not just when modal is open)
  const {
    data: usersData,
    isFetching: isUsersFetching,
    error: usersError,
    refetch: refetchUsers
  } = useGetUsersQuery(
    {
      page: 0,
      size: 1000,
    },
    {
      skip: false,
      refetchOnMountOrArgChange: true
    }
  );
  React.useEffect(() => {
    if (team?.tenantId) {
      refetchUsers();
    }
  }, [team, refetchUsers]);
  const [deleteTeam] = useDeleteTeamMutation();
  const [removeTeamMember] = useRemoveTeamMemberMutation();
  const [updateTeamMember] = useUpdateTeamMemberMutation();
  
  // Check if current user is an admin of the team
  // Type for team member with additional properties
  interface TeamMemberWithDetails extends TeamMemberType {
    firstName: string;
    lastName: string;
    email: string;
    avatarUrl?: string;
    // Role is already defined in TeamMemberType
  }
  
  // Process team members - if we only get GUIDs, we need to enrich with user data
  const members = React.useMemo(() => {
    if (teamMembers && Array.isArray(teamMembers)) {
      // If teamMembers contains only GUIDs, enrich with user data
      if (teamMembers.length > 0 && typeof teamMembers[0] === 'string') {
        const usersList = usersData?.content || [];
        return teamMembers.map((userId: string) => {
          const userDetails = usersList.find((user: any) => user.id === userId);
          return userDetails ? {
            ...userDetails,
            userId: userId,
            role: 'MEMBER' // Default role since it's not provided
          } : {
            id: userId,
            userId: userId,
            firstName: 'Unknown',
            lastName: 'User',
            email: '',
            username: userId.substring(0, 8),
            role: 'MEMBER'
          };
        });
      }
      // If teamMembers already contains full objects, use them
      return teamMembers;
    }
    // Fallback to team.members from main team query
    return team?.members || [];
  }, [teamMembers, usersData, team]);

  const projects = teamProjects || [];
  const activities = teamActivity || [];

  // Debug logging
  console.log('Debug - Team members processing:', {
    teamMembers,
    usersData: usersData?.content,
    processedMembers: members,
    membersLength: members.length
  });

  // Check if user has admin role in the system
  // Handle both array and string role formats
  const userRoles = user?.roles || [];
  const userRole = user?.role || ''; // Fallback to empty string if role is undefined
  
  // Create a normalized array of roles
  const normalizedRoles = Array.isArray(userRoles) 
    ? userRoles 
    : userRole 
      ? [userRole] 
      : [];
      
  // Check for admin role (case-insensitive)
  const isSystemAdmin = normalizedRoles.some((role: string) => 
    typeof role === 'string' && 
    (role.toUpperCase() === 'ROLE_ADMIN' || role.toUpperCase() === 'ADMIN')
  );
  
  // Check if user is an admin of this team (user must be a member with role 'ADMIN')
  const isTeamAdmin = !!team && Array.isArray(team.members) && team.members.some(
    (member: any) => (member.userId === user?.id || member.id === user?.id) && member.role === 'ADMIN'
  );
  // User is considered an admin if they are a system admin or team admin
  const isAdmin = isSystemAdmin || isTeamAdmin;
  
  const handleDeleteTeam = async () => {
    if (!id) return;
    
    try {
      await deleteTeam(id).unwrap();
      antdMessage.success('Team deleted successfully');
      navigate('/teams');
    } catch (error) {
      antdMessage.error('Failed to delete team');
    }
  };
  
  const handleRemoveMember = async (memberId: string | undefined) => {
    if (!id) return;
    if (!memberId) {
      message.warning('Cannot remove member: User ID is missing.');
      return;
    }
    try {
      await removeTeamMember({ teamId: id, userId: memberId }).unwrap();
      antdMessage.success('Member removed successfully');
      refetchTeam();
      refetchMembers();
    } catch (error) {
      antdMessage.error('Failed to remove member');
    }
  };

  const handleUpdateMemberRole = async (memberId: string, newRole: 'ADMIN' | 'MEMBER' | 'ROLE_ADMIN') => {
    // Ensure we're only sending valid role values to the API
    const roleToSend = newRole === 'ROLE_ADMIN' ? 'ADMIN' : newRole;
    if (!id) return;
    
    try {
      setIsUpdatingMemberRole(prev => ({ ...prev, [memberId]: true }));
      await updateTeamMember({ 
        teamId: id, 
        userId: memberId, 
        role: roleToSend 
      }).unwrap();
      
      antdMessage.success(`Member role updated to ${roleToSend.toLowerCase()}`);
      refetchTeam();
      refetchMembers();
    } catch (error) {
      antdMessage.error('Failed to update member role');
    } finally {
      setIsUpdatingMemberRole(prev => ({ ...prev, [memberId]: false }));
    }
  };
  
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Format duration in hours and minutes
  const formatDuration = (seconds: number) => {
    const duration = dayjs.duration(seconds, 'seconds');
    const hours = Math.floor(duration.asHours());
    const minutes = duration.minutes();
    
    if (hours === 0) {
      return `${minutes}m`;
    } else if (minutes === 0) {
      return `${hours}h`;
    } else {
      return `${hours}h ${minutes}m`;
    }
  };

  // Handle timesheet date range change
  const handleDateRangeChange = (dates: any) => {
    if (dates && dates.length === 2) {
      setTimesheetDateRange(dates);
    }
  };

  // Handle timesheet period change
  const handlePeriodChange = (period: 'daily' | 'weekly' | 'monthly') => {
    setTimesheetPeriod(period);
    
    // Adjust date range based on period
    const now = dayjs();
    switch (period) {
      case 'daily':
        setTimesheetDateRange([now.startOf('day'), now.endOf('day')]);
        break;
      case 'weekly':
        setTimesheetDateRange([now.startOf('week'), now.endOf('week')]);
        break;
      case 'monthly':
        setTimesheetDateRange([now.startOf('month'), now.endOf('month')]);
        break;
    }
  };

  if (error) {
    return (
      <Card>
        <Title level={4}>Team not found</Title>
        <Button type="primary" onClick={() => navigate('/teams')}>
          Back to Teams
        </Button>
      </Card>
    );
  }

  return (
    <App>
      <div style={{ padding: '24px' }}>
        <Button 
          type="text" 
          icon={<ArrowLeftOutlined />} 
          onClick={() => navigate('/teams')}
          style={{ marginBottom: 16 }}
        >
          Back to Teams
        </Button>

        {team && (
          <>
            {/* Add Members button above tabs, now always visible for all users */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', margin: '16px 0' }}>
              <Button
                type="primary"
                icon={<UserAddOutlined />}
                onClick={() => setIsMemberModalVisible(true)}
              >
                Add Members
              </Button>
            </div>
            <Card
              loading={isLoading}
              title={
                <Space>
                  <TeamOutlined />
                  <span>{team.name}</span>
                  {isAdmin && (
                    <Tag color="orange" icon={<UserOutlined />}>
                      Admin
                    </Tag>
                  )}
                </Space>
              }
              extra={
                <Space>
                  {isAdmin && (
                    <>
                      <Button
                        icon={<EditOutlined />}
                        onClick={() => setIsEditModalVisible(true)}
                      >
                        Edit Team
                      </Button>
                      <Button
                        type="primary"
                        icon={<UserAddOutlined />}
                        onClick={() => setIsMemberModalVisible(true)}
                      >
                        Add Members
                      </Button>
                      <Popconfirm
                        title="Are you sure you want to delete this team?"
                        onConfirm={handleDeleteTeam}
                        okText="Yes"
                        cancelText="No"
                      >
                        <Button danger icon={<DeleteOutlined />}>
                          Delete Team
                        </Button>
                      </Popconfirm>
                    </>
                  )}
                </Space>
              }
            >
              <Paragraph>{team.description || 'No description provided.'}</Paragraph>
              
              <Space size="large" style={{ marginTop: 16 }}>
                <div>
                  <Text type="secondary">Created</Text>
                  <div>
                    <ClockCircleOutlined style={{ marginRight: 8 }} />
                    {new Date(team.createdAt).toLocaleDateString()}
                  </div>
                </div>
                
                <div>
                  <Text type="secondary">Members</Text>
                  <div>
                    <TeamOutlined style={{ marginRight: 8 }} />
                    {members.length || 0} member{members.length !== 1 ? 's' : ''}
                  </div>
                </div>
              </Space>
            </Card>

            <Tabs 
              defaultActiveKey="members" 
              style={{ marginTop: 24 }}
              items={[
                {
                  key: 'members',
                  label: (
                    <span>
                      <UserOutlined /> Members
                      {members.length > 0 && (
                        <span style={{ marginLeft: 8, backgroundColor: '#f0f0f0', padding: '0 8px', borderRadius: 10, fontSize: 12 }}>
                          {members.length}
                        </span>
                      )}
                    </span>
                  ),
                  children: (
                    <List
                      dataSource={members}
                      loading={isLoadingMembers}
                      renderItem={(member: any) => (
                        <List.Item
                          actions={[
                            isAdmin && member.id !== user?.id && (
                              <Popconfirm
                                title="Remove this member from the team?"
                                onConfirm={() => handleRemoveMember(member.id)}
                                okText="Yes"
                                cancelText="No"
                              >
                                <Button type="text" danger>
                                  Remove
                                </Button>
                              </Popconfirm>
                            ),
                          ].filter(Boolean)}
                        >
                          <List.Item.Meta
                            avatar={
                              <Avatar 
                                src={member.avatarUrl} 
                                icon={<UserOutlined />}
                                style={{ 
                                  backgroundColor: '#1890ff',
                                  cursor: 'pointer'
                                }}
                                onClick={() => navigate(`/users/${member.id}`)}
                              />
                            }
                            title={
                              <Space>
                                <a onClick={() => navigate(`/users/${member.id}`)}>
                                  {`${member.firstName || ''} ${member.lastName || ''}`.trim() || member.username}
                                </a>
                                {member.id === team.createdBy && <Tag>Creator</Tag>}
                              </Space>
                            }
                            description={
                              <Space direction="vertical" size={0}>
                                <span>{member.email}</span>
                                <Text type="secondary" style={{ fontSize: 12 }}>
                                  @{member.username}
                                </Text>
                              </Space>
                            }
                          />
                        </List.Item>
                      )}
                    />
                  )
                },
                {
                  key: 'projects',
                  label: (
                    <span>
                      <FolderOutlined /> Projects
                      {projects.length > 0 && (
                        <span style={{ marginLeft: 8, backgroundColor: '#f0f0f0', padding: '0 8px', borderRadius: 10, fontSize: 12 }}>
                          {projects.length}
                        </span>
                      )}
                    </span>
                  ),
                  children: (
                    isLoadingTeamProjects ? (
                      <div style={{ textAlign: 'center', padding: '40px 0' }}>
                        <Spin />
                      </div>
                    ) : projects.length > 0 ? (
                      <List
                        dataSource={projects}
                        renderItem={(project: any) => (
                          <List.Item
                            onClick={() => navigate(`/projects/${project.id}`)}
                            style={{ cursor: 'pointer', padding: '12px 24px' }}
                            className="project-list-item"
                          >
                            <List.Item.Meta
                              avatar={<FolderOutlined style={{ fontSize: 24, color: '#1890ff' }} />}
                              title={project.name}
                              description={
                                <Space direction="vertical" size={0}>
                                  <Text type="secondary" ellipsis>
                                    {project.description || 'No description'}
                                  </Text>
                                  <div style={{ marginTop: 8 }}>
                                    <Space size="middle">
                                      <span>
                                        <UserOutlined style={{ marginRight: 4 }} />
                                        {project.members?.length || 0} members
                                      </span>
                                      {project.status && (
                                        <Tag color={
                                          project.status === 'COMPLETED' ? 'success' : 
                                          project.status === 'IN_PROGRESS' ? 'processing' :
                                          project.status === 'ON_HOLD' ? 'warning' :
                                          'default'
                                        }>
                                          {project.status.replace('_', ' ')}
                                        </Tag>
                                      )}
                                    </Space>
                                  </div>
                                </Space>
                              }
                            />
                          </List.Item>
                        )}
                      />
                    ) : (
                      <Empty
                        image={Empty.PRESENTED_IMAGE_SIMPLE}
                        description={
                          <span>No projects found for this team</span>
                        }
                      >
                        <Button 
                          type="primary" 
                          onClick={() => navigate('/projects')}
                        >
                          Create Project
                        </Button>
                      </Empty>
                    )
                  )
                },
                {
                  key: 'activity',
                  label: (
                    <span>
                      <HistoryOutlined /> Activity
                    </span>
                  ),
                  children: (
                    isLoadingActivity ? (
                      <div style={{ textAlign: 'center', padding: '40px 0' }}>
                        <Spin />
                      </div>
                    ) : activities.length > 0 ? (
                      <List
                        dataSource={activities}
                        renderItem={(activity: any) => (
                          <List.Item>
                            <List.Item.Meta
                              avatar={<Avatar icon={<HistoryOutlined />} />}
                              title={
                                <Space>
                                  <Text strong>{activity.user?.name || 'Unknown User'}</Text>
                                  <Text>{activity.action}</Text>
                                </Space>
                              }
                              description={
                                <Space direction="vertical" size={0}>
                                  <Text type="secondary">{activity.details}</Text>
                                  <Text type="secondary" style={{ fontSize: 12 }}>
                                    {formatDate(activity.timestamp)}
                                  </Text>
                                </Space>
                              }
                            />
                          </List.Item>
                        )}
                      />
                    ) : (
                      <Empty
                        image={Empty.PRESENTED_IMAGE_SIMPLE}
                        description="No activity found for this team"
                      />
                    )
                  )
                },
                {
                  key: 'time-tracking',
                  label: (
                    <span>
                      <ClockCircleOutlined /> Time Tracking
                    </span>
                  ),
                  children: (
                    <div>
                      {/* Time Statistics Overview */}
                      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                        <Col xs={24} sm={12} md={6}>
                          <Card>
                            <Statistic
                              title="Total Hours"
                              value={teamTimeStats?.totalHours || 0}
                              precision={1}
                              suffix="h"
                              loading={isLoadingTimeStats}
                              valueStyle={{ color: '#1890ff' }}
                            />
                          </Card>
                        </Col>
                        <Col xs={24} sm={12} md={6}>
                          <Card>
                            <Statistic
                              title="Billable Hours"
                              value={teamTimeStats?.billableHours || 0}
                              precision={1}
                              suffix="h"
                              loading={isLoadingTimeStats}
                              valueStyle={{ color: '#52c41a' }}
                            />
                          </Card>
                        </Col>
                        <Col xs={24} sm={12} md={6}>
                          <Card>
                            <Statistic
                              title="Active Sessions"
                              value={teamTimeStats?.activeSessions || 0}
                              loading={isLoadingTimeStats}
                              valueStyle={{ color: '#faad14' }}
                            />
                          </Card>
                        </Col>
                        <Col xs={24} sm={12} md={6}>
                          <Card>
                            <Statistic
                              title="Total Sessions"
                              value={teamTimeStats?.totalSessions || 0}
                              loading={isLoadingTimeStats}
                              valueStyle={{ color: '#722ed1' }}
                            />
                          </Card>
                        </Col>
                      </Row>

                      {/* Team Member Workload Distribution */}
                      <Card 
                        title={
                          <Space>
                            <BarChartOutlined />
                            <span>Workload Distribution</span>
                          </Space>
                        }
                        style={{ marginBottom: 24 }}
                      >
                        {isLoadingTimeStats ? (
                          <div style={{ textAlign: 'center', padding: '40px 0' }}>
                            <Spin />
                          </div>
                        ) : teamTimeStats?.memberStats?.length > 0 ? (
                          <Table
                            dataSource={teamTimeStats.memberStats}
                            pagination={false}
                            rowKey="userId"
                            columns={[
                              {
                                title: 'Team Member',
                                dataIndex: 'userName',
                                key: 'userName',
                                render: (name: string, record: any) => (
                                  <Space>
                                    <Avatar icon={<UserOutlined />} />
                                    <span>{name}</span>
                                  </Space>
                                ),
                              },
                              {
                                title: 'Total Hours',
                                dataIndex: 'totalHours',
                                key: 'totalHours',
                                render: (hours: number) => `${hours.toFixed(1)}h`,
                                sorter: (a: any, b: any) => a.totalHours - b.totalHours,
                              },
                              {
                                title: 'Billable Hours',
                                dataIndex: 'billableHours',
                                key: 'billableHours',
                                render: (hours: number) => `${hours.toFixed(1)}h`,
                                sorter: (a: any, b: any) => a.billableHours - b.billableHours,
                              },
                              {
                                title: 'Sessions',
                                dataIndex: 'sessionsCount',
                                key: 'sessionsCount',
                                sorter: (a: any, b: any) => a.sessionsCount - b.sessionsCount,
                              },
                              {
                                title: 'Contribution',
                                dataIndex: 'percentage',
                                key: 'percentage',
                                render: (percentage: number) => (
                                  <div style={{ width: 120 }}>
                                    <Progress 
                                      percent={percentage} 
                                      size="small" 
                                      format={(percent) => `${percent?.toFixed(1)}%`}
                                    />
                                  </div>
                                ),
                                sorter: (a: any, b: any) => a.percentage - b.percentage,
                              },
                            ]}
                          />
                        ) : (
                          <Empty description="No time tracking data available" />
                        )}
                      </Card>

                      {/* Team Timesheets */}
                      <Card 
                        title={
                          <Space>
                            <CalendarOutlined />
                            <span>Team Timesheets</span>
                          </Space>
                        }
                        extra={
                          <Space>
                            <Select
                              value={timesheetPeriod}
                              onChange={handlePeriodChange}
                              style={{ width: 120 }}
                            >
                              <Option value="daily">Daily</Option>
                              <Option value="weekly">Weekly</Option>
                              <Option value="monthly">Monthly</Option>
                            </Select>
                            <RangePicker
                              value={timesheetDateRange}
                              onChange={handleDateRangeChange}
                              format="YYYY-MM-DD"
                            />
                          </Space>
                        }
                        style={{ marginBottom: 24 }}
                      >
                        {isLoadingTimesheets ? (
                          <div style={{ textAlign: 'center', padding: '40px 0' }}>
                            <Spin />
                          </div>
                        ) : teamTimesheets?.timesheets?.length > 0 ? (
                          <div>
                            {teamTimesheets.timesheets.map((timesheet: any) => (
                              <Card
                                key={timesheet.userId}
                                type="inner"
                                title={
                                  <Space>
                                    <Avatar icon={<UserOutlined />} />
                                    <span>{timesheet.userName}</span>
                                    <Tag color="blue">{timesheet.totalHours.toFixed(1)}h total</Tag>
                                    <Tag color="green">{timesheet.billableHours.toFixed(1)}h billable</Tag>
                                  </Space>
                                }
                                style={{ marginBottom: 16 }}
                              >
                                <Row gutter={[8, 8]}>
                                  {timesheet.dailyBreakdown?.map((day: any) => (
                                    <Col key={day.date} xs={24} sm={12} md={8} lg={6}>
                                      <Card size="small">
                                        <div style={{ textAlign: 'center' }}>
                                          <Text strong>{dayjs(day.date).format('MMM DD')}</Text>
                                          <div style={{ marginTop: 4 }}>
                                            <Text type="secondary">{day.hours.toFixed(1)}h</Text>
                                            {day.billableHours > 0 && (
                                              <div>
                                                <Text type="success" style={{ fontSize: 12 }}>
                                                  {day.billableHours.toFixed(1)}h billable
                                                </Text>
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                      </Card>
                                    </Col>
                                  ))}
                                </Row>
                              </Card>
                            ))}
                          </div>
                        ) : (
                          <Empty description="No timesheet data available for the selected period" />
                        )}
                      </Card>

                      {/* Recent Time Entries */}
                      <Card 
                        title={
                          <Space>
                            <HistoryOutlined />
                            <span>Recent Activity</span>
                          </Space>
                        }
                      >
                        {isLoadingTimeEntries ? (
                          <div style={{ textAlign: 'center', padding: '40px 0' }}>
                            <Spin />
                          </div>
                        ) : teamTimeEntries?.content?.length > 0 ? (
                          <Timeline>
                            {teamTimeEntries.content.slice(0, 10).map((entry: any) => (
                              <Timeline.Item
                                key={entry.id}
                                dot={<ClockCircleOutlined style={{ fontSize: '16px' }} />}
                                color={entry.isActive ? 'green' : 'blue'}
                              >
                                <div>
                                  <Space direction="vertical" size={0}>
                                    <Text strong>
                                      {entry.userName} • {formatDuration(entry.durationSeconds || 0)}
                                    </Text>
                                    <Text type="secondary">
                                      {entry.taskTitle}
                                      {entry.projectName && ` • ${entry.projectName}`}
                                    </Text>
                                    <Text type="secondary" style={{ fontSize: 12 }}>
                                      {formatDate(entry.startTime)}
                                      {entry.isBillable && <Tag color="green" size="small" style={{ marginLeft: 8 }}>Billable</Tag>}
                                      {entry.isActive && <Tag color="orange" size="small" style={{ marginLeft: 8 }}>Active</Tag>}
                                    </Text>
                                  </Space>
                                </div>
                              </Timeline.Item>
                            ))}
                          </Timeline>
                        ) : (
                          <Empty description="No recent time entries found" />
                        )}
                      </Card>
                    </div>
                  )
                },
                {
                  key: 'projects-overview',
                  label: (
                    <span>
                      <FolderOutlined /> Projects Overview
                    </span>
                  ),
                  children: <TeamProjectsOverview teamId={team.id} />
                },
                ...(isAdmin ? [{
                  key: 'settings',
                  label: (
                    <span>
                      <SettingOutlined /> Settings
                    </span>
                  ),
                  children: (
                    <Card 
                      title="Team Settings" 
                      style={{ marginBottom: 16 }}
                      extra={
                        <Button 
                          type="primary" 
                          icon={<EditOutlined />}
                          onClick={() => setIsEditModalVisible(true)}
                        >
                          Edit Team
                        </Button>
                      }
                    >
                      <div style={{ marginBottom: 24 }}>
                        <Title level={5} style={{ marginBottom: 16 }}>
                          <TeamOutlined style={{ marginRight: 8 }} />
                          Team Information
                        </Title>
                        <div style={{ marginLeft: 32 }}>
                          <div style={{ marginBottom: 12 }}>
                            <Text strong>Team Name:</Text>
                            <div style={{ marginTop: 4 }}>{team.name}</div>
                          </div>
                          <div style={{ marginBottom: 12 }}>
                            <Text strong>Description:</Text>
                            <div style={{ marginTop: 4 }}>
                              {team.description || 'No description provided.'}
                            </div>
                          </div>
                          <div style={{ marginBottom: 12 }}>
                            <Text strong>Created:</Text>
                            <div style={{ marginTop: 4 }}>
                              {new Date(team.createdAt).toLocaleString()}
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <Divider />
                      
                      <div style={{ marginBottom: 24 }}>
                        <Title level={5} style={{ marginBottom: 16 }}>
                          <UserOutlined style={{ marginRight: 8 }} />
                          Member Management
                        </Title>
                        <List<TeamMemberWithDetails>
                          dataSource={members}
                          renderItem={(member) => (
                            <List.Item
                              actions={[
                                member.id !== team.createdBy && (
                                  <Popconfirm
                                    key="remove"
                                    title="Remove this member from the team?"
                                    onConfirm={() => handleRemoveMember(member.id)}
                                    okText="Remove"
                                    cancelText="Cancel"
                                    okButtonProps={{ danger: true }}
                                  >
                                    <Button type="text" danger>
                                      Remove
                                    </Button>
                                  </Popconfirm>
                                )
                              ].filter(Boolean)}
                            >
                              <List.Item.Meta
                                avatar={
                                  <Avatar 
                                    src={member.avatarUrl} 
                                    icon={<UserOutlined />}
                                  />
                                }
                                title={
                                  <Space>
                                    {`${member.firstName || ''} ${member.lastName || ''}`.trim() || member.username}
                                    {member.id === team.createdBy && (
                                      <Tag color="blue" icon={<InfoCircleOutlined />}>
                                        Team Owner
                                      </Tag>
                                    )}
                                  </Space>
                                }
                                description={
                                  <Space direction="vertical" size={0}>
                                    <span>{member.email}</span>
                                    <Text type="secondary" style={{ fontSize: 12 }}>
                                      @{member.username}
                                    </Text>
                                  </Space>
                                }
                              />
                            </List.Item>
                          )}
                        />
                      </div>
                      
                      <Divider />
                      
                      <div>
                        <Title level={5} style={{ marginBottom: 16 }}>
                          <LockOutlined style={{ marginRight: 8 }} />
                          Danger Zone
                        </Title>
                        <div style={{ marginLeft: 32 }}>
                          <div style={{ marginBottom: 16 }}>
                            <Text strong>Delete Team</Text>
                            <div style={{ marginTop: 8 }}>
                              <Text type="secondary" style={{ display: 'block', marginBottom: 8 }}>
                                Once you delete a team, there is no going back. Please be certain.
                              </Text>
                              <Popconfirm
                                title={
                                  <>
                                    <div>Are you sure you want to delete this team?</div>
                                    <div style={{ color: 'red', marginTop: '8px' }}>
                                      This will permanently delete the team and all its data.
                                    </div>
                                  </>
                                }
                                onConfirm={handleDeleteTeam}
                                okText="Delete Team"
                                cancelText="Cancel"
                                okButtonProps={{ danger: true }}
                              >
                                <Button type="primary" danger>
                                  Delete Team
                                </Button>
                              </Popconfirm>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Card>
                  )
                }] : [])
              ]}
            />

            <TeamForm
              visible={isEditModalVisible}
              onClose={() => setIsEditModalVisible(false)}
              team={team}
            />
            
            {team && team.id && (
              <TeamMemberForm
                key={team.id} // Force re-render when team changes
                teamId={team.id}
                visible={isMemberModalVisible}
                onClose={() => setIsMemberModalVisible(false)}
              />
            )}
          </>
        )}
      </div>
    </App>
  );
};

export default TeamDetailPage;
