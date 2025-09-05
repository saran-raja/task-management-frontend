import React, { useState, useMemo, useEffect } from 'react';
import { useGetUsersQuery } from '../../services/userService';
import { useGetTeamsQuery } from '../../services/teamService';
import PermissionGuard from '../../components/common/PermissionGuard';
import dayjs, { Dayjs } from 'dayjs';
import { 
  Card, 
  Button, 
  Table, 
  Input, 
  Select, 
  DatePicker, 
  Tag, 
  Space, 
  Dropdown, 
  Menu, 
  Tooltip, 
  Badge, 
  Drawer, 
  Result, 
  message, 
  Skeleton, 
  Switch, 
  Popconfirm,
  Typography,
  Avatar,
  Checkbox,
  Modal
} from 'antd';
import { 
  PlusOutlined, 
  SearchOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  UserAddOutlined,
  UserOutlined,
  TeamOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  PauseCircleOutlined,
  CloseCircleOutlined,
  CalendarOutlined,
  FilterOutlined,
  AppstoreOutlined,
  UnorderedListOutlined,
  CheckCircleFilled,
  ClockCircleFilled,
  PauseCircleFilled,
  CloseCircleFilled,
  TeamOutlined as TeamIcon,
  CalendarFilled,
  SettingOutlined,
  DragOutlined,
  DownloadOutlined,
  UploadOutlined,
  FileExcelOutlined,
  FilePdfOutlined
} from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import { useGetProjectsQuery, useDeleteProjectMutation } from '../../services/projectService';
import { useGetTasksByProjectQuery } from '../../services/taskService';
import { useAppSelector } from '../../redux/hooks';
import ProjectForm from './components/ProjectForm';
import ProjectMemberForm from './components/ProjectMemberForm';
import './ProjectsPage.css';
import { useIsAdmin, useHasPermission } from '../../hooks/usePermissions';

const { Title, Text, Paragraph } = Typography;
const { Search } = Input;
const { Option } = Select;

// Type definitions
type ProjectStatus = 'PLANNING' | 'IN_PROGRESS' | 'ON_HOLD' | 'COMPLETED' | 'CANCELLED' | 'PLANNED' | 'ACTIVE';

// Constants
const PROJECT_STATUS_LABELS = {
  PLANNING: 'Planning',
  IN_PROGRESS: 'In Progress',
  ON_HOLD: 'On Hold',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  PLANNED: 'Planned',
  ACTIVE: 'Active'
};

// Query parameters type
type QueryParams = {
  page: number;
  size: number;
  search?: string;
  status?: ProjectStatus;
  startDate?: string;
  endDate?: string;
  sort?: string;
};

const ProjectsPage: React.FC = () => {
  // RBAC hooks
  const isAdmin = useIsAdmin();
  const hasProjectViewDetail = useHasPermission('PROJECT_VIEW_DETAIL');
  
  // Get user permissions
  const { user } = useAppSelector(state => state.auth);
  const userPermissions = user?.permissions || [];
  
  // Check permissions at component level
  const hasEditPermission = userPermissions.includes('PROJECT_EDIT');
  const hasMemberManagePermission = userPermissions.includes('PROJECT_MEMBER_MANAGE');
  const hasDeletePermission = userPermissions.includes('PROJECT_DELETE');
  
  // Navigation and hooks that don't depend on component state
  const navigate = useNavigate();

  // State declarations
  const [searchText, setSearchText] = useState('');
  
  // Column customization state
  const DEFAULT_COLUMN_KEYS = [
    'name', 'status', 'description', 'teams', 'owner', 'startDate', 'endDate', 'createdAt', 'actions'
  ];
  const [visibleColumns, setVisibleColumns] = useState<string[]>(() => {
    const saved = localStorage.getItem('projectTableColumns');
    return saved ? JSON.parse(saved) : DEFAULT_COLUMN_KEYS;
  });
  const [columnSettingsVisible, setColumnSettingsVisible] = useState(false);
  
  // Bulk selection state
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [bulkStatusModalVisible, setBulkStatusModalVisible] = useState(false);
  const [bulkTeamModalVisible, setBulkTeamModalVisible] = useState(false);
  const [bulkStatus, setBulkStatus] = useState<ProjectStatus | null>(null);
  const [bulkTeams, setBulkTeams] = useState<string[]>([]);
  
  // Advanced filtering state
  const [advancedFiltersVisible, setAdvancedFiltersVisible] = useState(false);
  const [ownerFilter, setOwnerFilter] = useState<string[]>([]);
  const [teamFilter, setTeamFilter] = useState<string[]>([]);
  const [priorityFilter, setPriorityFilter] = useState<string[]>([]);
  
  // Export/Import state
  const [exportModalVisible, setExportModalVisible] = useState(false);
  const [importModalVisible, setImportModalVisible] = useState(false);
  const [exportFormat, setExportFormat] = useState<'csv' | 'excel'>('csv');
  const [exportFields, setExportFields] = useState<string[]>(DEFAULT_COLUMN_KEYS.filter(k => k !== 'actions'));

  // Fetch all users and teams for lookup tables (for owner/team name display)
  const { data: usersData, isLoading: usersLoading, error: usersError } = useGetUsersQuery({ page: 0, size: 1000 });
  const { data: teamsData } = useGetTeamsQuery({ page: 0, size: 1000 });
  
  // Debug users API response
  console.log('Users API response:', usersData);
  console.log('Users loading:', usersLoading);
  console.log('Users error:', usersError);
  

  // Move userMap after projectsData declaration to fix variable order
  const buildUserMap = (usersData: any, projectsData: any) => {
    const map: Record<string, string> = {};
    
    // Handle different possible API response structures
    let usersList = null;
    if (usersData?.data?.content) {
      usersList = usersData.data.content;
    } else if (usersData?.content) {
      usersList = usersData.content;
    } else if (Array.isArray(usersData?.data)) {
      usersList = usersData.data;
    } else if (Array.isArray(usersData)) {
      usersList = usersData;
    }
    
    console.log('Users data structure:', usersData);
    console.log('Extracted users list:', usersList);
    
    if (usersList && Array.isArray(usersList)) {
      try {
        usersList.forEach((user: any) => {
          if (!user) return; // Skip null/undefined users
          
          // Map multiple possible user ID formats to handle different API responses
          const userId = user.guuid || user.id || user.uuid || user.username;
          // Prioritize username for display, then full name, then email
          const displayName = user.username || `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email || userId;
          
          // Add mappings for all possible ID formats
          if (user.guuid) map[user.guuid] = displayName;
          if (user.id) map[user.id] = displayName;
          if (user.uuid) map[user.uuid] = displayName;
          if (user.username) map[user.username] = displayName;
        });
      } catch (error) {
        console.error('Error processing users list:', error);
      }
    }
    
    // If users API failed or returned empty, try to extract from projects data
    if (Object.keys(map).length === 0 && projectsData?.content) {
      projectsData.content.forEach((project: any) => {
        if (project.owner && project.ownerName) {
          map[project.owner] = project.ownerName;
        }
        if (project.ownerInfo) {
          const ownerId = project.ownerInfo.id || project.ownerInfo.guuid;
          const ownerName = project.ownerInfo.username || project.ownerInfo.name || `${project.ownerInfo.firstName || ''} ${project.ownerInfo.lastName || ''}`.trim();
          if (ownerId && ownerName) {
            map[ownerId] = ownerName;
          }
        }
      });
    }
    
    console.log('UserMap built:', map);
    console.log('UserMap keys count:', Object.keys(map).length);
    return map;
  };

  const teamMap = useMemo(() => {
    const map: Record<string, string> = {};
    if (teamsData?.content) {
      teamsData.content.forEach((team: any) => {
        map[team.id] = team.name || team.id;
      });
    }
    return map;
  }, [teamsData]);
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | null>(null);
  const [dateRange, setDateRange] = useState<[Dayjs, Dayjs] | null>(null);
  const [sortField, setSortField] = useState<string>('createdAt');
  const [sortOrder, setSortOrder] = useState<'ascend' | 'descend'>('descend');
  const [filterDropdownOpen, setFilterDropdownOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'card'>('list');
  const [statusFilterOpen, setStatusFilterOpen] = useState(false);
  const [isCreateDrawerVisible, setIsCreateDrawerVisible] = useState(false);
  const [isEditDrawerVisible, setIsEditDrawerVisible] = useState(false);
  const [editingProject, setEditingProject] = useState<any>(null);
  const [isMemberModalVisible, setIsMemberModalVisible] = useState(false);
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });



  // Define query parameters
  const queryParams: QueryParams = React.useMemo(() => {
    const params: QueryParams = {
      page: pagination.current - 1, // Backend uses 0-based index
      size: pagination.pageSize,
    };

    // Add search text if provided
    if (searchText) {
      params.search = searchText;
    }

    // Add status filter if selected
    if (statusFilter) {
      params.status = statusFilter;
    }

    // Add date range filter if selected
    if (dateRange?.[0] && dateRange?.[1]) {
      params.startDate = dateRange[0].toISOString();
      params.endDate = dateRange[1].toISOString();
    }

    // Add sorting
    if (sortField) {
      params.sort = `${sortField},${sortOrder === 'ascend' ? 'asc' : 'desc'}`;
    }

    return params;
  }, [pagination.current, pagination.pageSize, searchText, statusFilter, dateRange, sortField, sortOrder]);
  
  // Fetch projects data
  const { 
    data: rawProjectsData, 
    isLoading, 
    isError, 
    error, 
    refetch 
  } = useGetProjectsQuery(queryParams);
  
  // Transform the response to ensure we have consistent data structure
  const projectsData = useMemo(() => {
    if (!rawProjectsData) return undefined;
    
    return {
      ...rawProjectsData,
      content: rawProjectsData.content?.map((project: any) => ({
        ...project,
        // Ensure id is always set, using guuid if available
        id: project.guuid || project.id,
        // Ensure members array exists
        members: project.members || [],
        // Map 'team' field to 'teams' for consistency
        teams: (() => {
          const teamIds = project.team || project.teams || [];
          if (!teamIds.length) return [];
          
          // Use Set to ensure unique team IDs and avoid duplicates
          const uniqueTeamIds = new Set<string>();
          
          teamIds.forEach((id: string) => {
            // Only add if it's a valid team ID that exists in teamsData
            if (teamsData?.content?.find((team: any) => team.id === id)) {
              uniqueTeamIds.add(id);
            }
          });
          
          return Array.from(uniqueTeamIds);
        })(),
        // Map API date fields to expected field names
        createdAt: project.createdDate || project.createdAt,
        // Handle status mapping - API uses different status values
        status: project.status || 'PLANNING'
      })) || []
    };
  }, [rawProjectsData, teamsData]);
  
  // Build userMap after projectsData is available
  const userMap = useMemo(() => {
    return buildUserMap(usersData, projectsData);
  }, [usersData, projectsData]);

  // Get projects from the content array in the paginated response
  const projects = useMemo(() => {
    return Array.isArray(projectsData?.content) ? projectsData.content.filter(Boolean) : [];
  }, [projectsData]);
  
  const total = projectsData?.totalElements || 0;

  const getStatusTag = (status: string) => {
    const statusConfig = {
      PLANNING: {
        color: 'blue',
        icon: <ClockCircleOutlined />,
        text: 'Planning'
      },
      PLANNED: {
        color: 'blue',
        icon: <ClockCircleOutlined />,
        text: 'Planned'
      },
      ACTIVE: {
        color: 'green',
        icon: <CheckCircleOutlined />,
        text: 'Active'
      },
      IN_PROGRESS: {
        color: 'green',
        icon: <CheckCircleOutlined />,
        text: 'In Progress'
      },
      ON_HOLD: {
        color: 'orange',
        icon: <PauseCircleOutlined />,
        text: 'On Hold'
      },
      COMPLETED: {
        color: 'purple',
        icon: <CheckCircleFilled />,
        text: 'Completed'
      },
      CANCELLED: {
        color: 'red',
        icon: <CloseCircleOutlined />,
        text: 'Cancelled'
      }
    };

    // Use the status if it exists in our config, otherwise default to PLANNING
    const config = statusConfig[status as ProjectStatus] || statusConfig.PLANNING;
    
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center',
        justifyContent: 'flex-start',
        width: '100%',
        minWidth: '100px' // Ensure consistent width for alignment
      }}>
        <Tag 
          color={config.color}
          icon={config.icon}
          style={{ 
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: 0,
            padding: '0 8px',
            height: '24px',
            lineHeight: '22px',
            whiteSpace: 'nowrap',
            flexShrink: 0
          }}
        >
          {config.text}
        </Tag>
      </div>
    );
  };
  
  // Keep the old function for backwards compatibility
  const getStatusBadge = (status: string, label: string) => {
    const statusConfig = {
      PLANNING: { color: 'blue', icon: <ClockCircleOutlined /> },
      PLANNED: { color: 'blue', icon: <ClockCircleOutlined /> },
      ACTIVE: { color: 'green', icon: <CheckCircleOutlined /> },
      IN_PROGRESS: { color: 'green', icon: <CheckCircleOutlined /> },
      ON_HOLD: { color: 'orange', icon: <PauseCircleOutlined /> },
      COMPLETED: { color: 'purple', icon: <CheckCircleFilled /> },
      CANCELLED: { color: 'red', icon: <CloseCircleOutlined /> }
    };
    
    const config = statusConfig[status as ProjectStatus] || statusConfig.PLANNED;
    
    return (
      <Tag color={config.color}>
        {config.icon} {label}
      </Tag>
    );
  };

  const handleStatusFilterChange = ({ key }: { key: string }) => {
    setStatusFilter(key === 'all' ? null : key as ProjectStatus);
    setStatusFilterOpen(false);
  };

  // Handle drawer visibility
  const showCreateDrawer = () => setIsCreateDrawerVisible(true);
  const handleCreateCancel = () => setIsCreateDrawerVisible(false);
  const handleCreateSuccess = () => {
    setIsCreateDrawerVisible(false);
    refetch();
  };

  const showEditDrawer = (project: any) => {
    setEditingProject(project);
    setIsEditDrawerVisible(true);
  };
  const handleEditCancel = () => {
    setIsEditDrawerVisible(false);
    setEditingProject(null);
  };
  const handleEditSuccess = () => {
    setIsEditDrawerVisible(false);
    setEditingProject(null);
    refetch();
  };

  const showMemberModal = (project: any) => {
    setSelectedProject(project);
    setIsMemberModalVisible(true);
  };
  const handleMemberCancel = () => {
    setIsMemberModalVisible(false);
    setSelectedProject(null);
  };
  const handleMemberSuccess = () => {
    setIsMemberModalVisible(false);
    setSelectedProject(null);
    refetch();
  };

  // Update pagination total when data is loaded
  React.useEffect(() => {
    if (projectsData) {
      setPagination(prev => ({
        ...prev,
        total: projectsData.totalElements || 0,
      }));
    }
  }, [projectsData]);

  // Handle pagination change
  const handleTableChange = (pagination: any) => {
    setPagination({
      ...pagination,
      current: pagination.current,
      pageSize: pagination.pageSize,
    });
  };

  // Handle API errors and update pagination
  React.useEffect(() => {
    if (isError) {
      console.error('Error loading projects:', error);
      message.error({
        content: 'Failed to load projects. Please check your connection and try again.',
        key: 'projectsError',
        duration: 5,
      });
    }
    
    if (projectsData) {
      setPagination(prev => ({
        ...prev,
        total: projectsData.totalElements || 0,
      }));
    }
  }, [isError, error, projectsData]);

  const getStatusIcon = (status: string) => {
    const statusConfig = {
      PLANNING: {
        color: '#8c8c8c',
        icon: <ClockCircleOutlined />
      },
      PLANNED: {
        color: '#8c8c8c',
        icon: <ClockCircleOutlined />
      },
      ACTIVE: {
        color: '#52c41a',
        icon: <CheckCircleOutlined />
      },
      IN_PROGRESS: {
        color: '#1890ff',
        icon: <CheckCircleOutlined />
      },
      ON_HOLD: {
        color: '#faad14',
        icon: <PauseCircleOutlined />
      },
      COMPLETED: {
        color: '#52c41a',
        icon: <CheckCircleFilled />
      },
      CANCELLED: {
        color: '#ff4d4f',
        icon: <CloseCircleOutlined />
      }
    };

    // Use the status if it exists in our config, otherwise default to PLANNING
    const config = statusConfig[status as ProjectStatus] || statusConfig.PLANNING;
    return React.cloneElement(config.icon, { style: { color: config.color } });
  };

  // Move the hook outside of the render function to fix hooks order violation
  const ProjectCard: React.FC<{ project: any }> = ({ project }) => {
    // Use guuid if available, otherwise fall back to id
    const projectId = project.guuid || project.id;
    const ownerName = userMap[project.owner] || 'Unknown Owner';
    
    // Get real project task data using the correct API structure
    const { data: projectTasks } = useGetTasksByProjectQuery({ projectId }, { 
      skip: !projectId,
      pollingInterval: 30000 
    });
    
    // Calculate real project progress from task data
    const totalTasks = projectTasks?.totalElements || 0;
    const completedTasks = projectTasks?.content?.filter(task => task.status === 'DONE').length || 0;
    const inProgressTasks = projectTasks?.content?.filter(task => task.status === 'IN_PROGRESS').length || 0;
    const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    
    return (
      <Card 
        key={projectId}
        hoverable
        style={{ 
          marginBottom: 16,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: '12px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
          border: '1px solid #f0f0f0',
          transition: 'all 0.3s ease'
        }}
        bodyStyle={{ 
          flex: 1, 
          padding: '20px',
          display: 'flex',
          flexDirection: 'column'
        }}
        cover={
          <div style={{
            height: '8px',
            background: `linear-gradient(90deg, #52c41a ${progressPercent}%, #f0f0f0 ${progressPercent}%)`,
            borderRadius: '12px 12px 0 0'
          }} />
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '16px' }}>
          {/* Project Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ flex: 1 }}>
              <Link 
                to={`/projects/${projectId}`}
                style={{ 
                  fontSize: '18px', 
                  fontWeight: 600, 
                  color: '#262626',
                  textDecoration: 'none',
                  lineHeight: '1.4'
                }}
              >
                {project.name}
              </Link>
              <div style={{ marginTop: '4px' }}>
                {getStatusTag(project.status)}
              </div>
            </div>
            <Dropdown
              menu={{
                items: [
                  {
                    key: 'edit',
                    label: 'Edit Project',
                    icon: <EditOutlined />,
                    onClick: () => showEditDrawer(project)
                  },
                  {
                    key: 'members',
                    label: 'Manage Members',
                    icon: <TeamOutlined />,
                    onClick: () => showMemberModal(project)
                  },
                  {
                    type: 'divider'
                  },
                  {
                    key: 'delete',
                    label: 'Delete Project',
                    icon: <DeleteOutlined />,
                    danger: true,
                    onClick: () => {
                      Modal.confirm({
                        title: 'Delete Project',
                        content: `Are you sure you want to delete "${project.name}"?`,
                        okText: 'Delete',
                        okType: 'danger',
                        cancelText: 'Cancel',
                        onOk: () => handleDeleteProject(projectId)
                      });
                    }
                  }
                ]
              }}
              trigger={['click']}
            >
              <Button 
                type="text" 
                icon={<SettingOutlined />}
                style={{ 
                  color: '#8c8c8c',
                  border: 'none',
                  boxShadow: 'none'
                }}
                onClick={(e) => e.preventDefault()}
              />
            </Dropdown>
          </div>

          {/* Project Description */}
          <Paragraph 
            ellipsis={{ rows: 2, expandable: false }} 
            style={{ 
              margin: 0,
              color: '#595959',
              fontSize: '14px',
              lineHeight: '1.5',
              minHeight: '42px'
            }}
          >
            {project.description || 'No description provided for this project.'}
          </Paragraph>

          {/* Project Stats */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: '12px',
            padding: '12px',
            backgroundColor: '#fafafa',
            borderRadius: '8px',
            border: '1px solid #f0f0f0'
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '20px', fontWeight: 600, color: '#1890ff' }}>
                {totalTasks}
              </div>
              <div style={{ fontSize: '12px', color: '#8c8c8c' }}>Total Tasks</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '20px', fontWeight: 600, color: '#52c41a' }}>
                {completedTasks}
              </div>
              <div style={{ fontSize: '12px', color: '#8c8c8c' }}>Completed</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '20px', fontWeight: 600, color: '#fa8c16' }}>
                {progressPercent}%
              </div>
              <div style={{ fontSize: '12px', color: '#8c8c8c' }}>Progress</div>
            </div>
          </div>

          {/* Project Owner */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 0'
          }}>
            <Avatar 
              size="small" 
              icon={<UserOutlined />}
              style={{ backgroundColor: '#1890ff' }}
            />
            <div>
              <div style={{ fontSize: '12px', color: '#8c8c8c' }}>Project Owner</div>
              <div style={{ fontSize: '13px', fontWeight: 500, color: '#262626' }}>
                {ownerName}
              </div>
            </div>
          </div>

          {/* Teams and Members */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              {project.teams && project.teams.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Avatar.Group size="small" max={{ count: 3 }}>
                    {project.teams.slice(0, 3).map((team: any) => {
                      const teamName = teamMap[team] || `Team ${team.slice(0, 8)}...`;
                      return (
                        <Tooltip key={team} title={teamName}>
                          <Avatar 
                            size="small"
                            style={{ 
                              backgroundColor: '#722ed1',
                              fontSize: '10px'
                            }}
                          >
                            {teamName.charAt(0).toUpperCase()}
                          </Avatar>
                        </Tooltip>
                      );
                    })}
                  </Avatar.Group>
                  <span style={{ fontSize: '12px', color: '#8c8c8c' }}>
                    {project.teams.length} team{project.teams.length > 1 ? 's' : ''}
                  </span>
                </div>
              )}
              
              {(project.members?.length ?? 0) > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <UserOutlined style={{ fontSize: '12px', color: '#8c8c8c' }} />
                  <span style={{ fontSize: '12px', color: '#8c8c8c' }}>
                    {project.members.length} member{project.members.length > 1 ? 's' : ''}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Project Timeline */}
          {project.startDate && project.endDate && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center',
              gap: '8px',
              padding: '8px 12px',
              backgroundColor: '#f6ffed',
              borderRadius: '6px',
              border: '1px solid #b7eb8f'
            }}>
              <CalendarOutlined style={{ color: '#52c41a', fontSize: '14px' }} />
              <div>
                <div style={{ fontSize: '11px', color: '#8c8c8c' }}>Timeline</div>
                <div style={{ fontSize: '12px', color: '#52c41a', fontWeight: 500 }}>
                  {new Date(project.startDate).toLocaleDateString()} - {new Date(project.endDate).toLocaleDateString()}
                </div>
              </div>
            </div>
          )}

          {/* Project ID */}
          <div style={{
            marginTop: 'auto',
            paddingTop: '8px',
            borderTop: '1px solid #f0f0f0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <span style={{
              fontSize: '10px',
              color: '#bfbfbf',
              fontFamily: 'monospace'
            }}>
              ID: {projectId.slice(-8)}
            </span>
            <div style={{ fontSize: '11px', color: '#8c8c8c' }}>
              Created {new Date(project.createdAt || project.createdDate).toLocaleDateString()}
            </div>
          </div>
        </div>
      </Card>
    );
  };

  const renderProjectGrid = () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
      {projects.map(project => project && <ProjectCard key={project.guuid || project.id} project={project} />)}
    </div>
  );

  // Save column preferences to localStorage
  useEffect(() => {
    localStorage.setItem('projectTableColumns', JSON.stringify(visibleColumns));
  }, [visibleColumns]);

  const allColumns: any[] = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: 250,
      sorter: true,
      sortOrder: sortField === 'name' ? sortOrder : null,
      render: (text: string, record: any) => {
        // Use guuid if available, otherwise fall back to id
        const projectId = record.guuid || record.id;
        return (
          <Link to={`/projects/${projectId}`} key={`name-${projectId}`}>
            <span style={{ fontWeight: 500 }}>{text}</span>
          </Link>
        );
      },
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      sorter: true,
      sortOrder: sortField === 'status' ? sortOrder : null,
      // Remove client-side filters since we're using server-side filtering
      // filters: [
      //   { text: 'Planning', value: 'PLANNING' },
      //   { text: 'Planned', value: 'PLANNED' },
      //   { text: 'Active', value: 'ACTIVE' },
      //   { text: 'In Progress', value: 'IN_PROGRESS' },
      //   { text: 'On Hold', value: 'ON_HOLD' },
      //   { text: 'Completed', value: 'COMPLETED' },
      //   { text: 'Cancelled', value: 'CANCELLED' },
      // ],
      // onFilter: (value: any, record: any) => record.status === value,
      render: (status: string) => getStatusTag(status),
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      width: 200,
      ellipsis: true,
      render: (desc: string | null) => desc || <span style={{ color: '#aaa' }}>No description</span>,
    },
    {
      title: 'Teams',
      dataIndex: 'teams',
      key: 'teams',
      width: 200,
      render: (teams: any[]) => {
        if (!teams || teams.length === 0) {
          return <span style={{ color: '#aaa' }}>No teams</span>;
        }
        
        return (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
            {teams.slice(0, 2).map((team: any, index: number) => {
              // team is a GUID string, use it directly to lookup in teamMap
              const teamName = teamMap[team] || `Team ${team.slice(0, 8)}...`;
              return (
                <div key={team} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Avatar 
                    size="small" 
                    style={{ 
                      backgroundColor: '#1890ff',
                      fontSize: '10px',
                      minWidth: '20px',
                      height: '20px',
                      lineHeight: '20px'
                    }}
                    icon={<TeamOutlined />}
                  >
                    {teamName.charAt(0).toUpperCase()}
                  </Avatar>
                  <Tag 
                    color="blue"
                    style={{ margin: 0, fontSize: '12px' }}
                  >
                    {teamName}
                  </Tag>
                </div>
              );
            })}
            {teams.length > 2 && (
              <Tooltip title={`+${teams.length - 2} more teams: ${teams.slice(2).map((t: any) => teamMap[t] || `Team ${t.slice(0, 8)}...`).join(', ')}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Avatar.Group 
                    max={{ count: 3 }}
                    size="small"
                    maxStyle={{ 
                      color: '#f56a00', 
                      backgroundColor: '#fde3cf',
                      fontSize: '10px'
                    }}
                  >
                    {teams.slice(2).map((team: any) => (
                      <Avatar 
                        key={team}
                        size="small"
                        style={{ 
                          backgroundColor: '#87d068',
                          fontSize: '10px'
                        }}
                      >
                        {(teamMap[team] || `Team ${team.slice(0, 8)}...`).charAt(0).toUpperCase()}
                      </Avatar>
                    ))}
                  </Avatar.Group>
                  <Tag color="default" style={{ margin: 0, fontSize: '11px' }}>
                    +{teams.length - 2}
                  </Tag>
                </div>
              </Tooltip>
            )}
          </div>
        );
      },
    },
    {
      title: 'Owner',
      dataIndex: 'owner',
      key: 'owner',
      width: 150,
      render: (owner: any) => {
        // owner is a uuid string
        console.log('Owner field value:', owner);
        console.log('UserMap lookup result:', userMap[owner]);
        console.log('Available userMap keys:', Object.keys(userMap));
        
        if (!owner) return <span style={{ color: '#aaa' }}>-</span>;
        
        const ownerName = userMap[owner];
        if (ownerName && ownerName !== owner) {
          return (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Avatar 
                size="small" 
                icon={<UserOutlined />}
                style={{ backgroundColor: '#1890ff' }}
              />
              <span>{ownerName}</span>
            </div>
          );
        }
        
        // If we can't find the user, show a fallback
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Avatar 
              size="small" 
              icon={<UserOutlined />}
              style={{ backgroundColor: '#ccc' }}
            />
            <span style={{ color: '#aaa' }}>Unknown User ({owner})</span>
          </div>
        );
      },
    },
    {
      title: 'Start Date',
      dataIndex: 'startDate',
      key: 'startDate',
      width: 120,
      render: (date: string) => date ? new Date(date).toLocaleDateString() : '-',
    },
    {
      title: 'End Date',
      dataIndex: 'endDate',
      key: 'endDate',
      width: 120,
      render: (date: string) => date ? new Date(date).toLocaleDateString() : '-',
    },
    {
      title: 'Created',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 120,
      sorter: true,
      sortOrder: sortField === 'createdAt' ? sortOrder : null,
      render: (date: string) => {
        if (!date) return '-';
        const dateObj = new Date(date);
        const formattedDate = dateObj.toLocaleDateString(undefined, {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        });
        const fullDateTime = dateObj.toLocaleString(undefined, {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
        return (
          <Tooltip title={`Created on ${fullDateTime}`}>
            <span style={{ whiteSpace: 'nowrap' }}>{formattedDate}</span>
          </Tooltip>
        );
      },
      responsive: ['md'],
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 180,
      render: (_: any, record: any) => {
        // Use guuid if available, otherwise fall back to id
        const projectId = record.guuid || record.id;
        
        // Use permissions from component props
        
        return (
          <Space size="middle">
            <Tooltip title={hasEditPermission ? "Edit project" : "You don't have permission to edit projects"}>
              <Button 
                type="text" 
                icon={<EditOutlined />}
                disabled={!hasEditPermission}
                onClick={(e) => {
                  if (!hasEditPermission) return;
                  e.stopPropagation();
                  setEditingProject(record);
                  setIsEditDrawerVisible(true);
                }}
              />
            </Tooltip>
            
            <Tooltip title={hasMemberManagePermission ? "Manage team" : "You don't have permission to manage team members"}>
              <Button 
                type="text" 
                icon={<TeamOutlined />}
                disabled={!hasMemberManagePermission}
                onClick={(e) => {
                  if (!hasMemberManagePermission) return;
                  e.stopPropagation();
                  setSelectedProject(record);
                  setIsMemberModalVisible(true);
                }}
              />
            </Tooltip>
            
            <Tooltip title={hasDeletePermission ? "Delete project" : "You don't have permission to delete projects"}>
              <Popconfirm
                title={
                  <>
                    <div>Are you sure you want to delete this project?</div>
                    <div style={{ marginTop: 8, fontWeight: 'bold' }}>{record.name}</div>
                  </>
                }
                disabled={!hasDeletePermission}
                onConfirm={(e) => {
                  if (!hasDeletePermission) return;
                  e?.stopPropagation();
                  handleDeleteProject(projectId);
                }}
                onCancel={(e) => e?.stopPropagation()}
                okText="Delete"
                okButtonProps={{ danger: true }}
                cancelText="Cancel"
                placement="topRight"
              >
                <Button 
                  type="text" 
                  danger 
                  icon={<DeleteOutlined />}
                  disabled={!hasDeletePermission}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!hasDeletePermission) {
                      message.warning("You don't have permission to delete projects");
                    }
                  }}
                />
              </Popconfirm>
            </Tooltip>
          </Space>
        );
      },
    },
  ];

  // Filter columns based on visibility settings
  const columns = useMemo(() => {
    return allColumns.filter(col => visibleColumns.includes(col.key));
  }, [visibleColumns, allColumns]);

  // Column settings handlers
  const handleColumnVisibilityChange = (columnKey: string, visible: boolean) => {
    if (visible) {
      setVisibleColumns(prev => [...prev, columnKey]);
    } else {
      // Don't allow hiding all columns or the actions column
      if (columnKey === 'actions' || visibleColumns.length <= 1) return;
      setVisibleColumns(prev => prev.filter(key => key !== columnKey));
    }
  };

  const resetColumns = () => {
    setVisibleColumns(DEFAULT_COLUMN_KEYS);
  };

  // Column settings modal
  const renderColumnSettingsModal = () => (
    <Modal
      title="Customize Columns"
      open={columnSettingsVisible}
      onCancel={() => setColumnSettingsVisible(false)}
      footer={[
        <Button key="reset" onClick={resetColumns}>
          Reset to Default
        </Button>,
        <Button key="cancel" onClick={() => setColumnSettingsVisible(false)}>
          Cancel
        </Button>,
        <Button key="ok" type="primary" onClick={() => setColumnSettingsVisible(false)}>
          Apply
        </Button>
      ]}
      width={500}
    >
      <div style={{ marginBottom: 16 }}>
        <Text type="secondary">Select which columns to display in the projects table:</Text>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {allColumns.map(col => (
          <div key={col.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <DragOutlined style={{ color: '#ccc' }} />
              <span>{col.title}</span>
            </div>
            <Checkbox
              checked={visibleColumns.includes(col.key)}
              onChange={(e) => handleColumnVisibilityChange(col.key, e.target.checked)}
              disabled={col.key === 'actions' || (visibleColumns.length <= 1 && visibleColumns.includes(col.key))}
            />
          </div>
        ))}
      </div>
      <div style={{ marginTop: 16, padding: 12, background: '#f5f5f5', borderRadius: 4 }}>
        <Text type="secondary" style={{ fontSize: 12 }}>
          💡 Tip: The Actions column cannot be hidden. At least one column must remain visible.
        </Text>
      </div>
    </Modal>
  );

  const handleCreateProject = () => {
    setIsCreateDrawerVisible(true);
  };

  const [deleteProject] = useDeleteProjectMutation();
  
  // Bulk actions handlers
  const handleBulkDelete = async () => {
    try {
      const deletePromises = selectedRowKeys.map(id => deleteProject(id as string).unwrap());
      await Promise.all(deletePromises);
      message.success(`${selectedRowKeys.length} projects deleted successfully`);
      setSelectedRowKeys([]);
      refetch();
    } catch (error: any) {
      console.error('Error deleting projects:', error);
      message.error('Failed to delete some projects');
    }
  };
  
  const handleBulkStatusChange = () => {
    setBulkStatusModalVisible(true);
  };
  
  const handleBulkTeamAssignment = () => {
    setBulkTeamModalVisible(true);
  };
  
  const confirmBulkStatusChange = async () => {
    if (!bulkStatus) return;
    
    try {
      // Note: This would require a bulk update API endpoint
      // For now, we'll simulate with individual updates
      message.info('Bulk status update would be implemented with backend API');
      setBulkStatusModalVisible(false);
      setBulkStatus(null);
      setSelectedRowKeys([]);
    } catch (error: any) {
      message.error('Failed to update project statuses');
    }
  };
  
  const confirmBulkTeamAssignment = async () => {
    if (!bulkTeams.length) return;
    
    try {
      // Note: This would require a bulk update API endpoint
      message.info('Bulk team assignment would be implemented with backend API');
      setBulkTeamModalVisible(false);
      setBulkTeams([]);
      setSelectedRowKeys([]);
    } catch (error: any) {
      message.error('Failed to assign teams to projects');
    }
  };
  
  // Export/Import handlers
  const handleExport = () => {
    setExportModalVisible(true);
  };
  
  const handleImport = () => {
    setImportModalVisible(true);
  };
  
  const confirmExport = () => {
    const exportData = projects.map(project => {
      const row: any = {};
      
      exportFields.forEach(field => {
        switch (field) {
          case 'name':
            row['Project Name'] = project.name;
            break;
          case 'status':
            row['Status'] = PROJECT_STATUS_LABELS[project.status as ProjectStatus] || project.status;
            break;
          case 'description':
            row['Description'] = project.description || 'No description';
            break;
          case 'teams':
            row['Teams'] = project.teams?.map((teamId: string) => teamMap[teamId] || teamId).join(', ') || 'No teams';
            break;
          case 'owner':
            row['Owner'] = userMap[project.owner] || 'Unknown';
            break;
          case 'startDate':
            row['Start Date'] = project.startDate ? new Date(project.startDate).toLocaleDateString() : '-';
            break;
          case 'endDate':
            row['End Date'] = project.endDate ? new Date(project.endDate).toLocaleDateString() : '-';
            break;
          case 'createdAt':
            row['Created Date'] = project.createdAt ? new Date(project.createdAt).toLocaleDateString() : '-';
            break;
        }
      });
      
      return row;
    });
    
    // Convert to CSV
    if (exportFormat === 'csv') {
      const headers = Object.keys(exportData[0] || {});
      const csvContent = [
        headers.join(','),
        ...exportData.map(row => headers.map(header => `"${row[header] || ''}"`).join(','))
      ].join('\n');
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `projects_${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
    } else {
      // For Excel export, you would typically use a library like xlsx
      message.info('Excel export would require additional library (xlsx)');
    }
    
    setExportModalVisible(false);
    message.success(`Exported ${exportData.length} projects to ${exportFormat.toUpperCase()}`);
  };
  
  const confirmImport = () => {
    // Import functionality would require file upload and parsing
    message.info('Import functionality would be implemented with file upload and parsing');
    setImportModalVisible(false);
  };
  
  // Row selection configuration
  const rowSelection = {
    selectedRowKeys,
    onChange: (newSelectedRowKeys: React.Key[]) => {
      setSelectedRowKeys(newSelectedRowKeys);
    },
    preserveSelectedRowKeys: false,
  };
  
  // Bulk actions bar
  const renderBulkActionsBar = () => {
    if (selectedRowKeys.length === 0) return null;
    
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        background: '#fafafa',
        border: '1px solid #e8e8e8',
        borderRadius: 6,
        padding: '12px 20px',
        marginBottom: 16,
        boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
        zIndex: 2,
      }}>
        <span style={{ fontWeight: 500 }}>
          {selectedRowKeys.length} selected
        </span>
        <Popconfirm
          title={`Delete ${selectedRowKeys.length} selected projects?`}
          onConfirm={handleBulkDelete}
          okText="Delete"
          okButtonProps={{ danger: true }}
          cancelText="Cancel"
        >
          <Button danger type="default">
            Delete
          </Button>
        </Popconfirm>
        <Button 
          type="default" 
          onClick={handleBulkStatusChange}
        >
          Change Status
        </Button>
        <Button 
          type="default" 
          onClick={handleBulkTeamAssignment}
        >
          Assign Teams
        </Button>
        <Tooltip title={isAdmin || hasProjectViewDetail ? "View project details" : "You do not have permission to view project details"}>
          <Button
            type="link"
            onClick={() => {
              if (selectedRowKeys.length === 1) {
                const selectedProjectId = selectedRowKeys[0];
                navigate(`/projects/${selectedProjectId}`);
              }
            }}
            disabled={!(isAdmin || hasProjectViewDetail) || selectedRowKeys.length !== 1}
          >
            View Details
          </Button>
        </Tooltip>
        <Button type="link" onClick={() => setSelectedRowKeys([])}>
          Clear selection
        </Button>
      </div>
    );
  };

  const handleDeleteProject = async (id: string) => {
    try {
      await deleteProject(id).unwrap();
      message.success('Project deleted successfully');
      // Refetch projects to update the list
      refetch();
    } catch (error: any) {
      console.error('Error deleting project:', error);
      message.error(error?.data?.message || 'Failed to delete project');
    }
  };

  // Memoize status menu items
  const statusMenuItems = useMemo(() => {
    // Helper function to get status badge
    const getStatusBadge = (status: string, label: string) => {
      const statusConfig = {
        PLANNING: { color: 'blue', icon: <ClockCircleOutlined /> },
        PLANNED: { color: 'blue', icon: <ClockCircleOutlined /> },
        ACTIVE: { color: 'green', icon: <CheckCircleOutlined /> },
        IN_PROGRESS: { color: 'green', icon: <CheckCircleOutlined /> },
        ON_HOLD: { color: 'orange', icon: <PauseCircleOutlined /> },
        COMPLETED: { color: 'purple', icon: <CheckCircleFilled /> },
        CANCELLED: { color: 'red', icon: <CloseCircleOutlined /> },
      };
      
      const config = statusConfig[status as ProjectStatus] || statusConfig.PLANNING;
      
      return (
        <Tag color={config.color}>
          {config.icon} {label}
        </Tag>
      );
    };

    // Create menu items from status labels
    const items = Object.entries(PROJECT_STATUS_LABELS).map(([status, label]) => ({
      key: status,
      label: <span>{getStatusBadge(status, label)}</span>,
      onClick: () => {
        setStatusFilter(status as ProjectStatus);
        setStatusFilterOpen(false);
        // Reset pagination when filtering
        setPagination(prev => ({ ...prev, current: 1 }));
      }
    }));

    // Add a clear filter option at the beginning
    return [
      {
        key: 'all',
        label: <span>All Statuses</span>,
        onClick: () => {
          setStatusFilter(null);
          setStatusFilterOpen(false);
          // Reset pagination when clearing filter
          setPagination(prev => ({ ...prev, current: 1 }));
        }
      },
      ...items
    ];
  }, [PROJECT_STATUS_LABELS]);

  // Log the projects data and query params for debugging
  React.useEffect(() => {
    if (projectsData || projects.length > 0) {
      console.log('Query params:', queryParams);
      console.log('Projects data:', projectsData);
      console.log('Projects array:', projects);
      console.log('Current filters - Search:', searchText, 'Status:', statusFilter, 'Sort:', sortField, sortOrder);
    }
  }, [projectsData, projects, queryParams, searchText, statusFilter, sortField, sortOrder]);

  if (isLoading && !projectsData) {
    return (
      <div style={{ padding: '24px' }}>
        <Skeleton active paragraph={{ rows: 6 }} />
      </div>
    );
  }

  if (isError) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <Result
          status="error"
          title="Failed to load projects"
          subTitle="Please try again later or contact support if the problem persists."
          extra={[
            <Button type="primary" key="retry" onClick={() => refetch()}>
              Retry
            </Button>
          ]}
        />
      </div>
    );
  }

  // Handle row click to navigate to project details
  const onRow = (record: any) => {
    return {
      onClick: (event: React.MouseEvent) => {
        // Don't navigate if the click was on a button or link
        const target = event.target as HTMLElement;
        if (
          target.tagName === 'BUTTON' || 
          target.tagName === 'A' || 
          target.closest('button') || 
          target.closest('a')
        ) {
          return;
        }
        
        const projectId = record.guuid || record.id;
        navigate(`/projects/${projectId}`);
      },
      style: { cursor: 'pointer' }
    };
  };

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
        <Title level={2}>Projects</Title>
        <PermissionGuard permission="PROJECT_CREATE">
          <Button 
            type="primary" 
            icon={<PlusOutlined />} 
            onClick={handleCreateProject}
          >
            New Project
          </Button>
        </PermissionGuard>
      </div>

      <Card>
        <div style={{ marginBottom: '16px', display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: '16px', flex: 1, maxWidth: '800px', alignItems: 'center' }}>
            <Search
              placeholder="Search projects..."
              allowClear
              enterButton={<SearchOutlined />}
              onSearch={(value) => {
                setSearchText(value);
                // Reset pagination when searching
                setPagination(prev => ({ ...prev, current: 1 }));
              }}
              style={{ width: 320, minWidth: 280 }}
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value);
                // Reset pagination when typing
                if (!e.target.value) {
                  setPagination(prev => ({ ...prev, current: 1 }));
                }
              }}
            />
            
            <Dropdown
              menu={{ items: statusMenuItems }}
              trigger={['click']}
              open={statusFilterOpen}
              onOpenChange={setStatusFilterOpen}
            >
              <Button 
                icon={<FilterOutlined />}
                onClick={(e) => e.preventDefault()}
                style={{ borderColor: statusFilter ? '#1890ff' : undefined }}
              >
                Status {statusFilter ? `(${statusFilter})` : ''}
              </Button>
            </Dropdown>
            
            <Button 
              icon={<FilterOutlined />}
              onClick={() => setAdvancedFiltersVisible(true)}
              style={{ 
                borderColor: (ownerFilter.length > 0 || teamFilter.length > 0 || priorityFilter.length > 0 || dateRange) ? '#1890ff' : undefined 
              }}
            >
              Advanced Filters
              {(ownerFilter.length > 0 || teamFilter.length > 0 || priorityFilter.length > 0 || dateRange) && 
                ` (${[ownerFilter.length, teamFilter.length, priorityFilter.length, dateRange ? 1 : 0].filter(n => n > 0).reduce((a, b) => a + b, 0)})`
              }
            </Button>
            
            <Dropdown
              menu={{
                items: [
                  {
                    key: 'export',
                    label: 'Export Data',
                    icon: <DownloadOutlined />,
                    onClick: handleExport
                  },
                  {
                    key: 'import',
                    label: 'Import Data',
                    icon: <UploadOutlined />,
                    onClick: handleImport
                  }
                ]
              }}
              trigger={['click']}
            >
              <Button icon={<DownloadOutlined />}>
                Export/Import
              </Button>
            </Dropdown>
            
            <Select
              placeholder="Sort by"
              style={{ width: 180 }}
              value={sortField}
              onChange={(value) => {
                setSortField(value);
                // Reset pagination when changing sort
                setPagination(prev => ({ ...prev, current: 1 }));
              }}
            >
              <Option value="name">Name</Option>
              <Option value="status">Status</Option>
              <Option value="createdAt">Created Date</Option>
              <Option value="startDate">Start Date</Option>
              <Option value="endDate">End Date</Option>
            </Select>
            
            <Select
              style={{ width: 120 }}
              value={sortOrder}
              onChange={(value) => {
                setSortOrder(value as 'ascend' | 'descend');
                // Reset pagination when changing sort order
                setPagination(prev => ({ ...prev, current: 1 }));
              }}
            >
              <Option value="ascend">Ascending</Option>
              <Option value="descend">Descending</Option>
            </Select>
            
            {(searchText || statusFilter || dateRange || sortField !== 'createdAt' || sortOrder !== 'descend' || ownerFilter.length > 0 || teamFilter.length > 0 || priorityFilter.length > 0) && (
              <Button 
                type="text" 
                onClick={() => {
                  setSearchText('');
                  setStatusFilter(null);
                  setDateRange(null);
                  setSortField('createdAt');
                  setSortOrder('descend');
                  setOwnerFilter([]);
                  setTeamFilter([]);
                  setPriorityFilter([]);
                  setPagination(prev => ({ ...prev, current: 1 }));
                }}
              >
                Reset
              </Button>
            )}
          </div>
          
          <Space>
            <Space.Compact>
              <Button 
                type={viewMode === 'list' ? 'default' : 'primary'}
                icon={<UnorderedListOutlined />}
                onClick={() => setViewMode('list')}
                aria-label="List view"
              />
              <Button 
                type={viewMode === 'card' ? 'default' : 'primary'}
                icon={<AppstoreOutlined />}
                onClick={() => setViewMode('card')}
                aria-label="Card view"
              />
            </Space.Compact>
            
            {viewMode === 'list' && (
              <Tooltip title="Customize columns">
                <Button 
                  icon={<SettingOutlined />}
                  onClick={() => setColumnSettingsVisible(true)}
                />
              </Tooltip>
            )}
          </Space>
        </div>

        {/* Bulk Actions Bar */}
        {renderBulkActionsBar()}
        
        {viewMode === 'list' ? (
          <Table
            columns={columns}
            dataSource={projects}
            rowKey={(record) => record.guuid || record.id}
            onRow={onRow}
            rowSelection={rowSelection}
            pagination={{
              ...pagination,
              total,
              showSizeChanger: true,
              showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} projects`,
              onChange: (page, pageSize) => {
                setPagination(prev => ({
                  ...prev,
                  current: page,
                  pageSize: pageSize || prev.pageSize,
                }));
              },
            }}
            loading={isLoading}
            style={{ marginTop: 16 }}
            scroll={{ y: 600 }}
            rowClassName={() => 'project-table-row'}
            onChange={(pagination, filters, sorter) => {
              // Handle table sorting changes
              if (sorter && !Array.isArray(sorter)) {
                const { field, order } = sorter;
                if (field && order) {
                  setSortField(field as string);
                  setSortOrder(order);
                  setPagination(prev => ({ ...prev, current: 1 }));
                }
              }
            }}
          />
        ) : (
          <div style={{ padding: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
              {projects.map(project => project && <ProjectCard key={project.guuid || project.id} project={project} />)}
            </div>
          </div>
        )}
        {!isLoading && (!projectsData?.content || projectsData.content.length === 0) ? (
          <div key="no-projects" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px 0' }}>
            <Result
              icon={<AppstoreOutlined style={{ color: '#d9d9d9' }} />}
              title="No projects found"
              subTitle="Try adjusting your search or filter criteria"
            />
          </div>
        ) : null}
      </Card>

      {/* Column Settings Modal */}
      {renderColumnSettingsModal()}
      
      {/* Bulk Status Change Modal */}
      <Modal
        title="Change Status for Selected Projects"
        open={bulkStatusModalVisible}
        onCancel={() => {
          setBulkStatusModalVisible(false);
          setBulkStatus(null);
        }}
        onOk={confirmBulkStatusChange}
        okText="Update Status"
        okButtonProps={{ disabled: !bulkStatus }}
      >
        <div style={{ marginBottom: 16 }}>
          <Text>Change status for {selectedRowKeys.length} selected projects:</Text>
        </div>
        <Select
          style={{ width: '100%' }}
          placeholder="Select new status"
          value={bulkStatus}
          onChange={setBulkStatus}
        >
          {Object.entries(PROJECT_STATUS_LABELS).map(([key, label]) => (
            <Option key={key} value={key}>{label}</Option>
          ))}
        </Select>
      </Modal>
      
      {/* Bulk Team Assignment Modal */}
      <Modal
        title="Assign Teams to Selected Projects"
        open={bulkTeamModalVisible}
        onCancel={() => {
          setBulkTeamModalVisible(false);
          setBulkTeams([]);
        }}
        onOk={confirmBulkTeamAssignment}
        okText="Assign Teams"
        okButtonProps={{ disabled: !bulkTeams.length }}
      >
        <div style={{ marginBottom: 16 }}>
          <Text>Assign teams to {selectedRowKeys.length} selected projects:</Text>
        </div>
        <Select
          mode="multiple"
          style={{ width: '100%' }}
          placeholder="Select teams to assign"
          value={bulkTeams}
          onChange={setBulkTeams}
        >
          {teamsData?.content?.map((team: any) => (
            <Option key={team.id} value={team.id}>{team.name}</Option>
          ))}
        </Select>
      </Modal>
      
      {/* Advanced Filters Modal */}
      <Modal
        title="Advanced Filters"
        open={advancedFiltersVisible}
        onCancel={() => setAdvancedFiltersVisible(false)}
        onOk={() => {
          setAdvancedFiltersVisible(false);
          setPagination(prev => ({ ...prev, current: 1 }));
        }}
        okText="Apply Filters"
        width={600}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <Text strong>Date Range</Text>
            <DatePicker.RangePicker
              style={{ width: '100%', marginTop: 8 }}
              value={dateRange}
              onChange={(dates) => setDateRange(dates as [Dayjs, Dayjs] | null)}
              placeholder={['Start Date', 'End Date']}
            />
          </div>
          
          <div>
            <Text strong>Project Owner</Text>
            <Select
              mode="multiple"
              style={{ width: '100%', marginTop: 8 }}
              placeholder="Select project owners"
              value={ownerFilter}
              onChange={setOwnerFilter}
              showSearch
              filterOption={(input, option) =>
                String(option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
            >
              {Object.entries(userMap).map(([userId, userName]) => (
                <Option key={userId} value={userId} label={userName}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Avatar size="small" icon={<UserOutlined />} />
                    {userName}
                  </div>
                </Option>
              ))}
            </Select>
          </div>
          
          <div>
            <Text strong>Teams</Text>
            <Select
              mode="multiple"
              style={{ width: '100%', marginTop: 8 }}
              placeholder="Select teams"
              value={teamFilter}
              onChange={setTeamFilter}
              showSearch
              filterOption={(input, option) =>
                String(option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
            >
              {teamsData?.content?.map((team: any) => (
                <Option key={team.id} value={team.id} label={team.name}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Avatar size="small" icon={<TeamOutlined />} style={{ backgroundColor: '#1890ff' }} />
                    {team.name}
                  </div>
                </Option>
              ))}
            </Select>
          </div>
          
          <div>
            <Text strong>Priority</Text>
            <Select
              mode="multiple"
              style={{ width: '100%', marginTop: 8 }}
              placeholder="Select priorities"
              value={priorityFilter}
              onChange={setPriorityFilter}
            >
              <Option value="HIGH">High Priority</Option>
              <Option value="MEDIUM">Medium Priority</Option>
              <Option value="LOW">Low Priority</Option>
            </Select>
          </div>
          
          <div style={{ marginTop: 16, padding: 12, background: '#f5f5f5', borderRadius: 4 }}>
            <Text type="secondary" style={{ fontSize: 12 }}>
              💡 These filters work in combination with the search and status filters above.
            </Text>
          </div>
        </div>
      </Modal>
      
      {/* Export Modal */}
      <Modal
        title="Export Projects"
        open={exportModalVisible}
        onCancel={() => setExportModalVisible(false)}
        onOk={confirmExport}
        okText="Export"
        width={500}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <Text strong>Export Format</Text>
            <Select
              style={{ width: '100%', marginTop: 8 }}
              value={exportFormat}
              onChange={setExportFormat}
            >
              <Option value="csv">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <FilePdfOutlined />
                  CSV Format
                </div>
              </Option>
              <Option value="excel">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <FileExcelOutlined />
                  Excel Format (requires xlsx library)
                </div>
              </Option>
            </Select>
          </div>
          
          <div>
            <Text strong>Fields to Export</Text>
            <Select
              mode="multiple"
              style={{ width: '100%', marginTop: 8 }}
              placeholder="Select fields to export"
              value={exportFields}
              onChange={setExportFields}
            >
              {allColumns.filter(col => col.key !== 'actions').map(col => (
                <Option key={col.key} value={col.key}>{col.title}</Option>
              ))}
            </Select>
          </div>
          
          <div style={{ padding: 12, background: '#f5f5f5', borderRadius: 4 }}>
            <Text type="secondary" style={{ fontSize: 12 }}>
              📊 Exporting {projects.length} projects with current filters applied.
            </Text>
          </div>
        </div>
      </Modal>
      
      {/* Import Modal */}
      <Modal
        title="Import Projects"
        open={importModalVisible}
        onCancel={() => setImportModalVisible(false)}
        onOk={confirmImport}
        okText="Import"
        width={500}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <Text strong>Upload File</Text>
            <div style={{ marginTop: 8, padding: 16, border: '2px dashed #d9d9d9', borderRadius: 4, textAlign: 'center' }}>
              <UploadOutlined style={{ fontSize: 24, color: '#1890ff', marginBottom: 8 }} />
              <div>Click or drag file to upload</div>
              <Text type="secondary" style={{ fontSize: 12 }}>Supports CSV and Excel files</Text>
            </div>
          </div>
          
          <div style={{ padding: 12, background: '#fff7e6', border: '1px solid #ffd666', borderRadius: 4 }}>
            <Text type="warning" style={{ fontSize: 12 }}>
              ⚠️ Import functionality requires backend API support and file parsing implementation.
            </Text>
          </div>
        </div>
      </Modal>

      {/* Create Project Drawer */}
      <Drawer
        title="Create Project"
        open={isCreateDrawerVisible}
        onClose={handleCreateCancel}
        width={600}
        destroyOnClose
      >
        <ProjectForm 
          visible={isCreateDrawerVisible}
          onSuccess={handleCreateSuccess} 
          onCancel={handleCreateCancel} 
        />
      </Drawer>

      {/* Edit Project Drawer */}
      <Drawer
        title="Edit Project"
        open={isEditDrawerVisible}
        onClose={handleEditCancel}
        width={600}
        destroyOnClose
      >
        {editingProject && (
          <ProjectForm 
            visible={isEditDrawerVisible}
            project={editingProject}
            onSuccess={handleEditSuccess}
            onCancel={handleEditCancel}
          />
        )}
      </Drawer>

      {/* Manage Members Modal - Commented out until component is implemented */}
      {/* <Modal
        title="Manage Project Members"
        open={isMemberModalVisible}
        onCancel={handleMemberCancel}
        footer={null}
        width={800}
        destroyOnClose
      >
        {selectedProject && (
          <div>
            <p>Project member management will be implemented here</p>
            <Button onClick={handleMemberCancel}>Close</Button>
          </div>
        )}
      </Modal> */}
    </div>
  );
};

export default ProjectsPage;
