import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Card,
  Typography,
  Descriptions,
  Tag,
  Button,
  Space,
  Avatar,
  Tabs,
  Table,
  Empty,
  message,
  Popconfirm,
  Drawer,
  Tooltip,
  Statistic,
  Row,
  Col,
  Progress,
  Timeline,
  Spin,
  Badge,
  List,
} from 'antd';
import {
  EditOutlined,
  DeleteOutlined,
  UserAddOutlined,
  PlusOutlined,
  ExclamationCircleOutlined,
  TeamOutlined,
  CalendarOutlined,
  UserOutlined,
  ClockCircleOutlined,
  BarChartOutlined,
  FileTextOutlined,
  UnorderedListOutlined,
  CheckCircleOutlined,
  CloseOutlined,
  ArrowLeftOutlined,
  ReloadOutlined,
  UserDeleteOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import { useGetProjectByIdQuery, useDeleteProjectMutation, useAddProjectMemberMutation, useRemoveProjectMemberMutation, ProjectMember } from '../../services/projectService';
import { useGetTasksByProjectQuery } from '../../services/taskService';
import { useGetUsersQuery } from '../../services/userService';
import { useGetTeamsQuery } from '../../services/teamService';
import { useGetProjectTimeEntriesQuery, useGetProjectTimeStatsQuery } from '../../services/timeTrackingService';
import { useHasPermission } from '../../hooks/usePermissions';
import { Project, Task, User } from '../../types';
import ProjectMemberForm from '../../components/projects/ProjectMemberForm';
import TaskModal from '../../components/tasks/TaskModal';
import ProjectForm from '../../components/projects/ProjectForm';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';

dayjs.extend(duration);

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;

const ProjectDetailPage: React.FC = () => {
  const [isEditDrawerVisible, setIsEditDrawerVisible] = useState(false);
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = React.useState('overview');
  const [isMemberModalVisible, setIsMemberModalVisible] = React.useState(false);
  const [selectedMember, setSelectedMember] = React.useState<ProjectMember | null>(null);
  const [isTaskModalVisible, setIsTaskModalVisible] = useState(false);

  // Get project ID from URL params
  const projectId = React.useMemo(() => {
    if (!id) {
      message.error('No project ID provided');
      navigate('/projects');
      return null;
    }

    // The ID from the URL is valid as it comes from the projects list
    // No need for additional validation as the backend will handle invalid IDs
    return id;
  }, [id, navigate]);

  // Get project data with refetch function and optimized real-time polling
  const {
    data: project,
    isLoading,
    isError,
    error,
    refetch,
    isFetching
  } = useGetProjectByIdQuery(projectId || '', {
    skip: !projectId,
    // Enable real-time updates with polling every 15 seconds
    pollingInterval: 15000,
    // Transform the response to handle real API data structure
    selectFromResult: ({ data, ...rest }) => ({
      ...rest,
      data: data ? {
        ...data,
        // Map guuid to id for consistent usage
        id: (data as any).data?.guuid || (data as any).guuid || data.id || '',
        // Map API date fields to expected format
        createdAt: (data as any).data?.createdDate || (data as any).createdDate,
        updatedAt: (data as any).data?.modifiedDate || (data as any).modifiedDate,
        // Team field contains user IDs, not team objects - access from nested data
        teamIds: (data as any).data?.team || (data as any).team || [],
        // No members array in project API - will be resolved from teams
        members: []
      } : undefined
    })
  });

  // Get project tasks with optimized real-time polling
  const {
    data: tasksResponse,
    isLoading: isLoadingTasks,
    isError: isTasksError,
    error: tasksError,
    refetch: refetchTasks,
    isFetching: isFetchingTasks
  } = useGetTasksByProjectQuery(
    { projectId: projectId || '', page: 0, size: 100 },
    { 
      skip: !projectId,
      // Enable real-time updates with polling every 15 seconds
      pollingInterval: 15000
    }
  );

  // Get teams data to resolve team names from IDs
  const { data: teamsResponse } = useGetTeamsQuery({ page: 0, size: 1000 });
  const teamsData = teamsResponse?.content || [];
  
  // Get users data to resolve user names from IDs
  const { data: usersResponse } = useGetUsersQuery({ page: 0, size: 1000 });
  const usersData = usersResponse?.data?.content || usersResponse?.content || [];
  
  // Cast the tasks to the correct type expected by the component
  const allTasksData = (tasksResponse?.content as unknown as Task[]) || [];
  
  // Debug logging
  console.log('Debug - tasksResponse:', tasksResponse);
  console.log('Debug - allTasksData:', allTasksData);
  console.log('Debug - allTasksData.length:', allTasksData.length);


  // Create team lookup map
  const teamMap = React.useMemo(() => {
    const map = new Map();
    teamsData.forEach(team => {
      map.set(team.id, team);
    });
    return map;
  }, [teamsData]);

  // Create user lookup map
  const userMap = React.useMemo(() => {
    const map = new Map<string, User>();
    usersData.forEach((user: User) => {
      map.set((user as any).guuid || user.id, user);
    });
    return map;
  }, [usersData]);

  // Get time tracking data for the project
  const { data: projectTimeStats, isLoading: isLoadingTimeStats } = useGetProjectTimeStatsQuery(
    projectId || '',
    { 
      skip: !projectId, 
      pollingInterval: 30000,
      refetchOnMountOrArgChange: true 
    }
  );

  const { data: projectTimeEntries, isLoading: isLoadingTimeEntries } = useGetProjectTimeEntriesQuery(
    { projectId: projectId || '', page: 0, size: 1000 },
    { 
      skip: !projectId, 
      pollingInterval: 30000,
      refetchOnMountOrArgChange: true 
    }
  );

  // Get assignable users for the project - show all users for task assignment
  const assignableUsers = React.useMemo(() => {
    return usersData.map((user: User) => {
      const userGuuid = (user as any).guuid || user.id;
      return {
        id: userGuuid,
        guuid: userGuuid,
        name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username || user.email || `User ${userGuuid.substring(0, 6)}`,
        email: user.email,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName
      };
    });
  }, [usersData]);

  // Get all teams (both existing and missing) to display
  const projectTeams = React.useMemo(() => {
    if (!project?.teamIds) return [];
    
    const teams: any[] = [];
    project.teamIds.forEach((id: string) => {
      const existingTeam = teamMap.get(id);
      if (existingTeam) {
        // Team exists in API
        teams.push({
          ...existingTeam,
          status: 'active'
        });
      } else {
        // Check if this ID is a member in any team (project might be storing user IDs instead of team IDs)
        const teamWithMember = Array.from(teamMap.values()).find(team => 
          team.members && team.members.includes(id)
        );
        
        if (teamWithMember) {
          // Add the team that contains this member (if not already added)
          if (!teams.find(t => t.id === teamWithMember.id)) {
            teams.push({
              ...teamWithMember,
              status: 'active'
            });
          }
        } else {
          // Team doesn't exist in API - create placeholder
          teams.push({
            id: id,
            name: 'Unknown Team',
            description: 'This team is no longer available',
            members: [],
            status: 'missing'
          });
        }
      }
    });
    
    return teams;
  }, [project?.teamIds, teamMap]);

  // Keep actualTeamIds for backward compatibility (only existing teams)
  const actualTeamIds = React.useMemo(() => {
    return projectTeams.filter(team => team.status === 'active').map(team => team.id);
  }, [projectTeams]);

  // Resolve project members from teams
  const projectMembers = React.useMemo(() => {
    if (!actualTeamIds.length) return [];
    
    const members: any[] = [];
    actualTeamIds.forEach((teamId: string) => {
      const team = teamMap.get(teamId);
      if (team?.members) {
        team.members.forEach((memberId: string) => {
          
          // Members are now just user ID strings
          if (typeof memberId === 'string' && memberId.trim()) {
            // Avoid duplicates
            if (!members.find(m => m.userId === memberId)) {
              // Get actual user data from userMap
              const userData = userMap.get(memberId);
              
              const processedMember = {
                userId: memberId,
                id: memberId,
                role: 'MEMBER', // Default role since API doesn't provide it
                joinedAt: team.createdAt,
                firstName: userData?.firstName || 'Unknown',
                lastName: userData?.lastName || 'User',
                email: userData?.email || '',
                avatarUrl: userData?.avatarUrl || null
              };
              members.push(processedMember);
            }
          }
        });
      }
    });
    return members;
  }, [actualTeamIds, teamMap, userMap]);

  // Get team member user IDs for filtering
  const teamMemberUserIds = React.useMemo(() => {
    const userIds = new Set<string>();
    projectMembers.forEach(member => {
      // Check different possible field names for user ID
      const userId = member.userId || member.id || member.user?.id || member.user?.userId;
      if (userId) {
        userIds.add(userId);
      } else {
      }
    });
    return userIds;
  }, [projectMembers]);

  // Filter tasks to show only those assigned to team members or unassigned
  const tasksData = React.useMemo(() => {
    console.log('Debug - Filtering tasks. allTasksData.length:', allTasksData.length);
    console.log('Debug - teamMemberUserIds:', teamMemberUserIds);
    console.log('Debug - teamMemberUserIds.size:', teamMemberUserIds.size);
    
    // If no tasks exist, return empty array
    if (!allTasksData.length) {
      console.log('Debug - No tasks found, returning empty array');
      return [];
    }

    // If no team members found, show all tasks as fallback
    if (teamMemberUserIds.size === 0) {
      console.log('Debug - No team members found, showing all tasks');
      return allTasksData;
    }

    // Filter tasks assigned to team members or unassigned tasks
    const filtered = allTasksData.filter((task: any) => {
      const assigneeId = task.assignedTo || task.assigneeId; // Handle both API field names
      const isUnassigned = !assigneeId;
      const isAssignedToTeamMember = assigneeId && teamMemberUserIds.has(assigneeId);
      
      console.log('Debug - Task:', task.title, 'assigneeId:', assigneeId, 'isUnassigned:', isUnassigned, 'isAssignedToTeamMember:', isAssignedToTeamMember);
      
      return isUnassigned || isAssignedToTeamMember;
    });

    console.log('Debug - Filtered tasks count:', filtered.length);
    return filtered as Task[];
  }, [allTasksData, teamMemberUserIds]);


  // Handle errors and loading states
  React.useEffect(() => {
    if (!projectId) return;

    if (isError && error) {
      const apiError = error as { status?: number; data?: { message?: string } };
      const errorMessage = apiError?.data?.message || 'Failed to load project';
      message.error(errorMessage);

      // Check for 404 or invalid UUID errors
      if (apiError.status === 404 || apiError.data?.message?.includes('Invalid UUID')) {
        message.error('Project not found');
        navigate('/projects');
      }
    }

    if (isTasksError && tasksError) {
      const tasksApiError = tasksError as { status?: number; data?: { message?: string } };
      const errorMessage = tasksApiError?.data?.message || 'Failed to load project tasks';

      // Only show error message if it's not a 404 (project might not have tasks yet)
      if (tasksApiError.status !== 404) {
        message.error(errorMessage);
      }
    }
  }, [isError, isTasksError, error, tasksError, navigate, projectId]);

  const [addMember] = useAddProjectMemberMutation();
  const [removeMember] = useRemoveProjectMemberMutation();

  // Calculate progress based on completed tasks
  const calculateProgress = () => {
    if (!tasksData.length) return 0;
    const completedTasks = tasksData.filter((t: any) => t.status === 'COMPLETED' || t.status === 'DONE').length;
    return Math.round((completedTasks / tasksData.length) * 100);
  };

  const handleAddMember = async (values: { userId: string; role: 'ADMIN' | 'MEMBER' }) => {
    if (!id) return;
    try {
      await addMember({
        projectId: id,
        userId: values.userId,
        role: values.role
      }).unwrap();
      message.success('Member added successfully');
      setIsMemberModalVisible(false);
      // Refetch both project and tasks data for real-time updates
      refetch();
      refetchTasks();
    } catch (err) {
      message.error('Failed to add member');
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!id) return;
    try {
      await removeMember({
        projectId: id,
        userId: memberId
      }).unwrap();
      message.success('Member removed successfully');
      // Refetch both project and tasks data for real-time updates
      refetch();
      refetchTasks();
    } catch (err) {
      message.error('Failed to remove member');
    }
  };

  type StatusType = 'PLANNING' | 'PLANNED' | 'IN_PROGRESS' | 'ON_HOLD' | 'COMPLETED' | 'CANCELLED';

  interface StatusInfo {
    color: string;
    text: string;
    icon: React.ReactNode;
  }

  const getStatusTag = (status: unknown) => {
    // Define valid statuses for type safety
    const validStatuses: StatusType[] = ['PLANNING', 'PLANNED', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED'];
    
    // Ensure status is a string and has a value, default to 'PLANNING' if not
    const statusStr = ((status || 'PLANNING').toString().toUpperCase()) as string;
    
    // Check if the status is valid, if not default to 'PLANNING'
    const normalizedStatus = validStatuses.includes(statusStr as StatusType) 
      ? (statusStr as StatusType) 
      : 'PLANNING';

    const statusMap: Record<StatusType, StatusInfo> = {
      'PLANNING': {
        color: 'blue',
        text: 'Planning',
        icon: <ClockCircleOutlined />
      },
      'PLANNED': {
        color: 'blue',
        text: 'Planned',
        icon: <ClockCircleOutlined />
      },
      'IN_PROGRESS': {
        color: 'green',
        text: 'In Progress',
        icon: <CheckCircleOutlined />
      },
      'ON_HOLD': {
        color: 'orange',
        text: 'On Hold',
        icon: <ExclamationCircleOutlined />
      },
      'COMPLETED': {
        color: 'purple',
        text: 'Completed',
        icon: <CheckCircleOutlined />
      },
      'CANCELLED': {
        color: 'red',
        text: 'Cancelled',
        icon: <CloseOutlined />
      },
    };

    // Get status info from the map using the normalized status
    const statusInfo = statusMap[normalizedStatus];

    return (
      <Tag
        color={statusInfo.color}
        icon={statusInfo.icon}
        style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
      >
        {statusInfo.text}
      </Tag>
    );
  };

  // Show loading state
  if (isLoading || !id) {
    return (
      <div style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '300px' }}>
          <Spin size="large">
            <div style={{ padding: '20px' }}>Loading project...</div>
          </Spin>
        </div>
      </div>
    );
  }

  // Show error state if project fails to load
  if (isError || !project) {
    const errorMessage = (error as any)?.data?.message || 'Project not found or you don\'t have permission to view it';

    return (
      <div style={{ padding: '24px' }}>
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={
            <Space direction="vertical" size="middle">
              <Text type="danger">{errorMessage}</Text>
              <Text type="secondary">Please check the project ID and try again</Text>
            </Space>
          }
        >
          <Space>
            <Button type="primary" onClick={() => navigate('/projects')}>
              Back to Projects
            </Button>
            <Button onClick={() => window.location.reload()}>Retry</Button>
          </Space>
        </Empty>
      </div>
    );
  }

  if (error) {
    message.error('Failed to load project details');
    return (
      <div style={{ padding: '24px' }}>
        <Button
          type="link"
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate(-1)}
          style={{ marginBottom: '16px' }}
        >
          Back to Projects
        </Button>
        <Card>
          <Text>Failed to load project details. Please try again later.</Text>
        </Card>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
        <div>
          <Button
            type="link"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/projects')}
            style={{ paddingLeft: 0 }}
          >
            Back to Projects
          </Button>
          <Title level={2} style={{ margin: '8px 0' }}>
            {project.name}
            <span style={{ marginLeft: 16 }}>
              {getStatusTag(project.status)}
            </span>
          </Title>
        </div>
        <Space>
          <Tooltip title="Refresh data">
            <Button
              icon={<ReloadOutlined />}
              onClick={() => {
                refetch();
                refetchTasks();
                message.success('Data refreshed');
              }}
              loading={isFetching || isFetchingTasks}
            >
              Refresh
            </Button>
          </Tooltip>
          <Button
            type="primary"
            icon={<EditOutlined />}
            onClick={() => setIsEditDrawerVisible(true)}
          >
            Edit Project
          </Button>
        </Space>
      </div>

      <Tabs 
        defaultActiveKey="overview"
        tabBarExtraContent={
          isFetching || isFetchingTasks ? (
            <Badge dot>
              <span style={{ color: '#1890ff', fontSize: '12px' }}>Updating...</span>
            </Badge>
          ) : null
        }
      >
        <TabPane
          tab={
            <span>
              <FileTextOutlined />
              Overview
            </span>
          }
          key="overview"
        >
          <Row gutter={[16, 16]} style={{ marginBottom: '16px' }}>
            <Col xs={24} md={8}>
              <Card>
                <Statistic
                  title="Total Tasks"
                  value={tasksData.length}
                  prefix={<UnorderedListOutlined />}
                />
              </Card>
            </Col>
            <Col xs={24} md={8}>
              <Card>
                <Statistic
                  title="Completed Tasks"
                  value={tasksData.filter((t: any) => t.status === 'COMPLETED' || t.status === 'DONE').length}
                  prefix={<CheckCircleOutlined />}
                  valueStyle={{ color: '#52c41a' }}
                />
              </Card>
            </Col>
            <Col xs={24} md={8}>
              <Card>
                <Statistic
                  title="Team Members"
                  value={projectMembers.length}
                  prefix={<TeamOutlined />}
                />
              </Card>
            </Col>
          </Row>

          <Card style={{ marginBottom: '16px' }}>
            <Title level={4} style={{ marginBottom: '24px' }}>Project Details</Title>

            <Row gutter={[24, 16]}>
              <Col xs={24} md={16}>
                <Title level={5}>Description</Title>
                <Paragraph style={{ marginBottom: '24px' }}>
                  {project.description || 'No description provided.'}
                </Paragraph>

                <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                  <div>
                    <Title level={5} style={{ marginBottom: '8px' }}>Progress</Title>
                    <Progress
                      percent={calculateProgress()}
                      status={calculateProgress() === 100 ? 'success' : 'active'}
                      style={{ maxWidth: '400px' }}
                    />
                    <Text type="secondary">{calculateProgress()}% complete</Text>
                  </div>
                </Space>
              </Col>

              <Col xs={24} md={8}>
                <Card size="small" title="Project Information" style={{ marginBottom: '16px' }}>
                  <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                    <div>
                      <Text strong>Status: </Text>
                      {getStatusTag(project.status)}
                    </div>
                    {project.startDate && (
                      <div>
                        <Text strong>Start Date: </Text>
                        <Text>{new Date(project.startDate).toLocaleDateString()}</Text>
                      </div>
                    )}
                    {project.endDate && (
                      <div>
                        <Text strong>Due Date: </Text>
                        <Text>{new Date(project.endDate).toLocaleDateString()}</Text>
                      </div>
                    )}
                    <div>
                      <Text strong>Created: </Text>
                      <Text>{project.createdAt ? new Date(project.createdAt).toLocaleDateString() : 'N/A'}</Text>
                    </div>
                  </Space>
                </Card>

                <Card 
                  size="small" 
                  title={
                    <Space>
                      <TeamOutlined />
                      Project Team
                      <Button
                        type="primary"
                        size="small"
                        icon={<UserAddOutlined />}
                        onClick={() => setIsMemberModalVisible(true)}
                      >
                        Add Member
                      </Button>
                    </Space>
                  }
                  style={{ marginBottom: '16px' }}
                >
                  <List
                    size="small"
                    itemLayout="horizontal"
                    dataSource={projectMembers.slice(0, 4)}
                    loading={isLoading || isFetching}
                    renderItem={(member: ProjectMember) => (
                      <List.Item
                        actions={
                          member.role !== 'OWNER' ? [
                            <Popconfirm
                              key="remove"
                              title="Remove member from project?"
                              onConfirm={() => handleRemoveMember(member.userId)}
                              okText="Yes"
                              cancelText="No"
                              placement="left"
                            >
                              <Button
                                type="text"
                                danger
                                icon={<UserDeleteOutlined />}
                                size="small"
                              >
                                Remove
                              </Button>
                            </Popconfirm>
                          ] : [
                            <Tag color="gold" key="owner">Owner</Tag>
                          ]
                        }
                      >
                        <List.Item.Meta
                          avatar={
                            <Avatar
                              icon={<UserOutlined />}
                              src={member.avatarUrl}
                              style={{ backgroundColor: member.role === 'OWNER' ? '#ffc53d' : '#1890ff' }}
                            />
                          }
                          title={
                            <Space>
                              {`${member.firstName} ${member.lastName}`}
                              {member.role === 'ADMIN' && (
                                <Tag color="blue">Admin</Tag>
                              )}
                            </Space>
                          }
                          description={
                            <Text type="secondary">{member.email}</Text>
                          }
                        />
                      </List.Item>
                    )}
                    locale={{
                      emptyText: (
                        <Empty
                          image={Empty.PRESENTED_IMAGE_SIMPLE}
                          description={
                            <span>
                              No team members yet. <a onClick={() => setIsMemberModalVisible(true)}>Add members</a>
                            </span>
                          }
                        />
                      ),
                    }}
                  />
                  {projectMembers.length > 4 && (
                    <div style={{ textAlign: 'center', marginTop: '8px' }}>
                      <Text type="secondary">
                        +{projectMembers.length - 4} more members
                      </Text>
                    </div>
                  )}
                </Card>
              </Col>
            </Row>
          </Card>
        </TabPane>

        <TabPane
          tab={
            <span>
              <TeamOutlined />
              Teams
              <Badge
                count={projectTeams.length}
                style={{ marginLeft: 8 }}
              />
            </span>
          }
          key="teams"
        >
          <Row gutter={[16, 16]}>
            {projectTeams.map((team: any) => {
              const isActive = team.status === 'active';
              const isMissing = team.status === 'missing';
              
              return (
                <Col xs={24} sm={12} md={8} lg={6} key={team.id}>
                  <Card
                    hoverable={isActive}
                    onClick={isActive ? () => navigate(`/teams/${team.id}`) : undefined}
                    style={{ 
                      cursor: isActive ? 'pointer' : 'default',
                      opacity: isMissing ? 0.7 : 1,
                      border: isMissing ? '1px solid #ff7875' : undefined
                    }}
                    cover={
                      <div style={{ 
                        height: 120, 
                        background: isMissing 
                          ? 'linear-gradient(135deg, #ff7875 0%, #ff9c6e 100%)'
                          : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        {isMissing ? (
                          <ExclamationCircleOutlined style={{ fontSize: 32, color: 'white' }} />
                        ) : (
                          <TeamOutlined style={{ fontSize: 32, color: 'white' }} />
                        )}
                      </div>
                    }
                    actions={isActive ? [
                      <Button 
                        key="view"
                        type="link" 
                        icon={<EyeOutlined />}
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/teams/${team.id}`);
                        }}
                      >
                        View Details
                      </Button>
                    ] : [
                      <Text key="missing" type="danger" style={{ fontSize: '12px' }}>
                        Team No Longer Available
                      </Text>
                    ]}
                  >
                    <Card.Meta
                      title={
                        <Space>
                          <Text strong style={{ color: isMissing ? '#ff4d4f' : undefined }}>
                            {team.name}
                          </Text>
                          {isMissing && <Tag color="error">Missing</Tag>}
                        </Space>
                      }
                      description={
                        <Space direction="vertical" size="small" style={{ width: '100%' }}>
                          <Text type="secondary" ellipsis>
                            {team.description || 'No description'}
                          </Text>
                          {isMissing ? (
                            <Text type="danger" style={{ fontSize: '12px' }}>
                              Team ID: {team.id}
                            </Text>
                          ) : (
                            <>
                              <Space>
                                <UserOutlined />
                                <Text type="secondary">
                                  {team.members?.length || 0} members
                                </Text>
                              </Space>
                              <div>
                                <Avatar.Group max={{ count: 3 }} size="small">
                                  {team.members?.slice(0, 4).map((member: any) => (
                                    <Avatar
                                      key={member.userId}
                                      src={member.avatarUrl}
                                      style={{ backgroundColor: '#1890ff' }}
                                    >
                                      {member.firstName?.[0]}{member.lastName?.[0]}
                                    </Avatar>
                                  ))}
                                </Avatar.Group>
                              </div>
                            </>
                          )}
                        </Space>
                      }
                    />
                  </Card>
                </Col>
              );
            })}
            {projectTeams.length === 0 && (
              <Col span={24}>
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="No teams assigned to this project"
                />
              </Col>
            )}
          </Row>
        </TabPane>

        <TabPane
          tab={
            <span>
              <UnorderedListOutlined />
              Tasks
              <Badge
                count={tasksData.length}
                style={{ marginLeft: 8 }}
              />
            </span>
          }
          key="tasks"
        >
          <Card
            title="Team Tasks"
            extra={
              <Space>
                <Button 
                  type="primary" 
                  icon={<PlusOutlined />}
                  onClick={() => setIsTaskModalVisible(true)}
                  size="small"
                >
                  Add Task
                </Button>
                <Text>Progress:</Text>
                <Progress
                  percent={calculateProgress()}
                  size="small"
                  style={{ width: 150 }}
                />
              </Space>
            }
          >
            <Text>{calculateProgress()}% complete</Text>
            {isLoadingTasks && !isFetchingTasks ? (
              <div style={{ padding: '24px', textAlign: 'center' }}>
                <Spin size="large">
                  <div style={{ padding: '20px' }}>Loading tasks...</div>
                </Spin>
              </div>
            ) : isTasksError ? (
              <div style={{ padding: '24px', textAlign: 'center' }}>
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="Failed to load tasks"
                />
              </div>
            ) : tasksData.length === 0 ? (
              <div style={{ padding: '24px', textAlign: 'center' }}>
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="No tasks found. Click 'Add Task' to create one."
                />
              </div>
            ) : (
              <Table
                columns={[
                  {
                    title: 'Title',
                    dataIndex: 'title',
                    key: 'title',
                    render: (text: string, record: Task) => (
                      <Link to={`/tasks/${record.id}`} style={{ fontWeight: 500 }}>
                        {text}
                      </Link>
                    ),
                  },
                  {
                    title: 'Status',
                    dataIndex: 'status',
                    key: 'status',
                    render: (status: string) => {
                      const statusMap: Record<string, { color: string; text: string }> = {
                        'TODO': { color: 'default', text: 'To Do' },
                        'IN_PROGRESS': { color: 'processing', text: 'In Progress' },
                        'COMPLETED': { color: 'success', text: 'Completed' },
                        'DONE': { color: 'success', text: 'Done' },
                        'BLOCKED': { color: 'error', text: 'Blocked' },
                      };
                      const statusInfo = statusMap[status] || { color: 'default', text: status };
                      return <Tag color={statusInfo.color}>{statusInfo.text}</Tag>;
                    },
                  },
                  {
                    title: 'Priority',
                    dataIndex: 'priority',
                    key: 'priority',
                    render: (priority: string) => {
                      const priorityMap: Record<string, { color: string; text: string }> = {
                        'URGENT': { color: 'red', text: 'Urgent' },
                        'HIGH': { color: 'orange', text: 'High' },
                        'MEDIUM': { color: 'blue', text: 'Medium' },
                        'LOW': { color: 'gray', text: 'Low' },
                      };
                      const priorityInfo = priorityMap[priority] || { color: 'default', text: priority };
                      return <Tag color={priorityInfo.color}>{priorityInfo.text}</Tag>;
                    },
                  },
                  {
                    title: 'Assignee',
                    dataIndex: 'assignedTo',
                    key: 'assignedTo',
                    render: (assignedTo: string, record: any) => {
                      const assigneeId = assignedTo || record.assigneeId; // Handle both field names
                      if (!assigneeId) return <Tag color="default">Unassigned</Tag>;
                      
                      // First check project members
                      const member = projectMembers.find(m => m.userId === assigneeId);
                      if (member) {
                        return (
                          <Space>
                            <Avatar size="small" src={member.avatarUrl} style={{ backgroundColor: '#1890ff' }}>
                              {member.firstName?.[0]}{member.lastName?.[0]}
                            </Avatar>
                            <Text>{member.firstName} {member.lastName}</Text>
                          </Space>
                        );
                      }
                      
                      // If not found in project members, check all users
                      const user = userMap.get(assigneeId);
                      if (user) {
                        return (
                          <Space>
                            <Avatar size="small" src={user.avatarUrl} style={{ backgroundColor: '#52c41a' }}>
                              {user.firstName?.[0]}{user.lastName?.[0]}
                            </Avatar>
                            <Text>{user.firstName} {user.lastName}</Text>
                          </Space>
                        );
                      }
                      
                      return <Tag color="orange">Unknown User</Tag>;
                    },
                  },
                  {
                    title: 'Due Date',
                    dataIndex: 'dueDate',
                    key: 'dueDate',
                    render: (dueDate: string, record: Task) => {
                      if (!dueDate) return '-';
                      const date = new Date(dueDate);
                      const isOverdue = date < new Date() && record.status !== 'DONE';
                      return (
                        <span style={{ color: isOverdue ? '#ff4d4f' : 'inherit' }}>
                          {date.toLocaleDateString()}
                          {isOverdue && <ExclamationCircleOutlined style={{ color: '#ff4d4f', marginLeft: 8 }} />}
                        </span>
                      );
                    },
                  },
                ]}
                dataSource={tasksData}
                rowKey="id"
                pagination={false}
                size="small"
                loading={isFetchingTasks}
                locale={{
                  emptyText: (
                    <Empty
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                      description={
                        <span>
                          No tasks found for this project. <a onClick={() => setIsTaskModalVisible(true)}>Create one now</a>
                        </span>
                      }
                    />
                  ),
                }}
              />
            )}
          </Card>
        </TabPane>

        <TabPane
          tab={
            <span>
              <ClockCircleOutlined />
              Time Tracking
            </span>
          }
          key="time-tracking"
        >
          <Card>
            {/* Time Tracking Overview */}
            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
              <Col xs={24} sm={12} md={8}>
                <Card size="small" style={{ textAlign: 'center' }}>
                  <Statistic
                    title="Total Time Tracked"
                    value={projectTimeStats?.totalHours || 0}
                    suffix="hours"
                    precision={1}
                    prefix={<ClockCircleOutlined />}
                    loading={isLoadingTimeStats}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} md={8}>
                <Card size="small" style={{ textAlign: 'center' }}>
                  <Statistic
                    title="Billable Hours"
                    value={projectTimeStats?.billableHours || 0}
                    suffix="hours"
                    precision={1}
                    prefix={<BarChartOutlined />}
                    loading={isLoadingTimeStats}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} md={8}>
                <Card size="small" style={{ textAlign: 'center' }}>
                  <Statistic
                    title="Active Sessions"
                    value={projectTimeStats?.activeSessions || 0}
                    prefix={<ClockCircleOutlined />}
                    loading={isLoadingTimeStats}
                  />
                </Card>
              </Col>
            </Row>

            {/* Time Breakdown Tabs */}
            <Tabs defaultActiveKey="by-tasks" size="small">
              <TabPane tab="By Tasks" key="by-tasks">
                <Card size="small" title="Time Breakdown by Tasks">
                  {isLoadingTimeEntries ? (
                    <div style={{ textAlign: 'center', padding: '40px' }}>
                      <Spin />
                    </div>
                  ) : (
                    <Table
                      dataSource={(() => {
                        // Group time entries by task
                        const taskTimeMap = new Map();
                        (projectTimeEntries?.content || []).forEach((entry: any) => {
                          const taskId = entry.taskId;
                          const task = allTasksData.find(t => t.id === taskId);
                          if (task) {
                            const existing = taskTimeMap.get(taskId) || {
                              taskId,
                              taskTitle: task.title,
                              totalMinutes: 0,
                              entries: 0,
                              status: task.status
                            };
                            existing.totalMinutes += entry.durationMinutes || 0;
                            existing.entries += 1;
                            taskTimeMap.set(taskId, existing);
                          }
                        });
                        return Array.from(taskTimeMap.values()).sort((a, b) => b.totalMinutes - a.totalMinutes);
                      })()}
                      columns={[
                        {
                          title: 'Task',
                          dataIndex: 'taskTitle',
                          key: 'taskTitle',
                          render: (text: string, record: any) => (
                            <Space>
                              <Link to={`/tasks/${record.taskId}`}>{text}</Link>
                              <Tag color={record.status === 'DONE' ? 'success' : 'processing'}>
                                {record.status}
                              </Tag>
                            </Space>
                          ),
                        },
                        {
                          title: 'Time Tracked',
                          dataIndex: 'totalMinutes',
                          key: 'totalMinutes',
                          render: (minutes: number) => {
                            const duration = dayjs.duration(minutes, 'minutes');
                            return `${Math.floor(duration.asHours())}h ${duration.minutes()}m`;
                          },
                          sorter: (a: any, b: any) => a.totalMinutes - b.totalMinutes,
                        },
                        {
                          title: 'Sessions',
                          dataIndex: 'entries',
                          key: 'entries',
                        },
                        {
                          title: 'Progress',
                          key: 'progress',
                          render: (_, record: any) => {
                            const maxTime = Math.max(...Array.from(new Set((projectTimeEntries?.content || []).map((e: any) => {
                              const taskId = e.taskId;
                              return (projectTimeEntries?.content || [])
                                .filter((entry: any) => entry.taskId === taskId)
                                .reduce((sum: number, entry: any) => sum + (entry.durationMinutes || 0), 0);
                            }))));
                            const percent = maxTime > 0 ? (record.totalMinutes / maxTime) * 100 : 0;
                            return <Progress percent={Math.round(percent)} size="small" />;
                          },
                        },
                      ]}
                      rowKey="taskId"
                      pagination={false}
                      size="small"
                    />
                  )}
                </Card>
              </TabPane>

              <TabPane tab="By Users" key="by-users">
                <Card size="small" title="Time Breakdown by Users">
                  {isLoadingTimeEntries ? (
                    <div style={{ textAlign: 'center', padding: '40px' }}>
                      <Spin />
                    </div>
                  ) : (
                    <Table
                      dataSource={(() => {
                        // Group time entries by user
                        const userTimeMap = new Map();
                        (projectTimeEntries?.content || []).forEach((entry: any) => {
                          const userId = entry.userId;
                          const user = userMap.get(userId);
                          if (user) {
                            const existing = userTimeMap.get(userId) || {
                              userId,
                              userName: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username || user.email,
                              userEmail: user.email,
                              totalMinutes: 0,
                              entries: 0,
                              billableMinutes: 0
                            };
                            existing.totalMinutes += entry.durationMinutes || 0;
                            existing.billableMinutes += entry.billable ? (entry.durationMinutes || 0) : 0;
                            existing.entries += 1;
                            userTimeMap.set(userId, existing);
                          }
                        });
                        return Array.from(userTimeMap.values()).sort((a, b) => b.totalMinutes - a.totalMinutes);
                      })()}
                      columns={[
                        {
                          title: 'User',
                          dataIndex: 'userName',
                          key: 'userName',
                          render: (text: string, record: any) => {
                            const user = userMap.get(record.userId);
                            return (
                              <Space>
                                <Avatar size="small" src={user?.avatarUrl} style={{ backgroundColor: '#1890ff' }}>
                                  {user?.firstName?.[0]}{user?.lastName?.[0]}
                                </Avatar>
                                <div>
                                  <div>{text}</div>
                                  <Text type="secondary" style={{ fontSize: '12px' }}>{record.userEmail}</Text>
                                </div>
                              </Space>
                            );
                          },
                        },
                        {
                          title: 'Total Time',
                          dataIndex: 'totalMinutes',
                          key: 'totalMinutes',
                          render: (minutes: number) => {
                            const duration = dayjs.duration(minutes, 'minutes');
                            return `${Math.floor(duration.asHours())}h ${duration.minutes()}m`;
                          },
                          sorter: (a: any, b: any) => a.totalMinutes - b.totalMinutes,
                        },
                        {
                          title: 'Billable Time',
                          dataIndex: 'billableMinutes',
                          key: 'billableMinutes',
                          render: (minutes: number) => {
                            const duration = dayjs.duration(minutes, 'minutes');
                            return (
                              <Text type={minutes > 0 ? 'success' : 'secondary'}>
                                {Math.floor(duration.asHours())}h {duration.minutes()}m
                              </Text>
                            );
                          },
                        },
                        {
                          title: 'Sessions',
                          dataIndex: 'entries',
                          key: 'entries',
                        },
                        {
                          title: 'Contribution',
                          key: 'contribution',
                          render: (_, record: any) => {
                            const totalProjectTime = (projectTimeEntries?.content || [])
                              .reduce((sum: number, entry: any) => sum + (entry.durationMinutes || 0), 0);
                            const percent = totalProjectTime > 0 ? (record.totalMinutes / totalProjectTime) * 100 : 0;
                            return <Progress percent={Math.round(percent)} size="small" />;
                          },
                        },
                      ]}
                      rowKey="userId"
                      pagination={false}
                      size="small"
                    />
                  )}
                </Card>
              </TabPane>

              <TabPane tab="Recent Activity" key="recent-activity">
                <Card size="small" title="Recent Time Entries">
                  {isLoadingTimeEntries ? (
                    <div style={{ textAlign: 'center', padding: '40px' }}>
                      <Spin />
                    </div>
                  ) : (
                    <Timeline>
                      {(projectTimeEntries?.content || [])
                        .slice(0, 10)
                        .map((entry: any, index: number) => {
                          const user = userMap.get(entry.userId);
                          const task = allTasksData.find(t => t.id === entry.taskId);
                          const duration = dayjs.duration(entry.durationMinutes || 0, 'minutes');
                          
                          return (
                            <Timeline.Item
                              key={index}
                              dot={<ClockCircleOutlined style={{ color: '#1890ff' }} />}
                            >
                              <div>
                                <Space direction="vertical" size="small">
                                  <div>
                                    <Text strong>
                                      {user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username : 'Unknown User'}
                                    </Text>
                                    <Text type="secondary"> tracked </Text>
                                    <Text strong>
                                      {Math.floor(duration.asHours())}h {duration.minutes()}m
                                    </Text>
                                    {entry.billable && <Tag color="green">Billable</Tag>}
                                  </div>
                                  {task && (
                                    <div>
                                      <Text type="secondary">on </Text>
                                      <Link to={`/tasks/${task.id}`}>{task.title}</Link>
                                    </div>
                                  )}
                                  {entry.description && (
                                    <Text type="secondary" italic>"{entry.description}"</Text>
                                  )}
                                  <Text type="secondary" style={{ fontSize: '12px' }}>
                                    {dayjs(entry.startTime).format('MMM D, YYYY HH:mm')}
                                  </Text>
                                </Space>
                              </div>
                            </Timeline.Item>
                          );
                        })}
                      {(!projectTimeEntries?.content || projectTimeEntries.content.length === 0) && (
                        <Timeline.Item dot={<ClockCircleOutlined style={{ color: '#ccc' }} />}>
                          <Text type="secondary">No time entries found for this project</Text>
                        </Timeline.Item>
                      )}
                    </Timeline>
                  )}
                </Card>
              </TabPane>
            </Tabs>
          </Card>
        </TabPane>
      </Tabs>

      {/* Member Management Modal */}
      {id && (
        <ProjectMemberForm
          visible={isMemberModalVisible}
          projectId={id}
          onCancel={() => setIsMemberModalVisible(false)}
          onSuccess={() => {
            setIsMemberModalVisible(false);
            // Refetch project data to update member list
            // This would be handled by RTK Query's cache invalidation
          }}
        />
      )}

      <TaskModal
        visible={isTaskModalVisible}
        onClose={() => setIsTaskModalVisible(false)}
        onSuccess={() => {
          setIsTaskModalVisible(false);
          // Refetch tasks data
          message.success('Task created successfully');
        }}
        projectId={id}
        assignableUsers={assignableUsers}
      />
    {/* Project Edit Drawer */}
    <Drawer
      title={`Edit Project: ${project.name}`}
      width={480}
      open={isEditDrawerVisible}
      onClose={() => setIsEditDrawerVisible(false)}
      destroyOnClose
      maskClosable
    >
      <ProjectForm
        visible={isEditDrawerVisible}
        project={project}
        onCancel={() => setIsEditDrawerVisible(false)}
        onSuccess={() => {
          setIsEditDrawerVisible(false);
          refetch();
        }}
      />
    </Drawer>
  </div>
  );
};

export default ProjectDetailPage;
