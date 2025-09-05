import React, { useState, useEffect, useMemo } from 'react';
import { 
  Card, 
  Button, 
  Table, 
  Tag, 
  Space, 
  Typography, 
  Input, 
  Avatar, 
  Tooltip,
  Modal,
  Form,
  Select,
  message,
  Popconfirm,
  Badge,
  Divider,
  Skeleton,
  Result,
  Row,
  Col,
  InputRef,
  Tabs,
  Empty,
  DatePicker
} from 'antd';
import PermissionGuard from '../../components/common/PermissionGuard';
import { 
  PlusOutlined, 
  SearchOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  UserAddOutlined,
  TeamOutlined,
  UserOutlined,
  ClearOutlined,
  TableOutlined,
  AppstoreOutlined,
  SettingOutlined,
  UnorderedListOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs, { Dayjs } from 'dayjs';
import { useGetTeamsQuery, useDeleteTeamMutation, type Team, type TeamMember } from '../../services/teamService';
import { User } from '@/types/user';
import { useAppSelector } from '@/redux/hooks';
import TeamForm from './components/TeamForm';
import TeamMemberForm from './components/TeamMemberForm';

const { Title, Text } = Typography;
const { Search } = Input;
const { TabPane } = Tabs;

import { useIsAdmin, useHasPermission } from '../../hooks/usePermissions';

const TeamsPage: React.FC = () => {
  // RBAC hooks and permissions
  const isAdmin = useIsAdmin();
  const hasTeamViewDetail = useHasPermission('TEAM_VIEW_DETAIL');
  const { user } = useAppSelector((state) => state.auth);
  const userPermissions = user?.permissions || [];
  
  // Check permissions at component level
  const hasTeamEdit = userPermissions.includes('TEAM_EDIT');
  const hasTeamMemberManage = userPermissions.includes('TEAM_MEMBER_MANAGE');
  const hasTeamDelete = userPermissions.includes('TEAM_DELETE');
  
  const [searchText, setSearchText] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isMemberModalVisible, setIsMemberModalVisible] = useState(false);
  const [editingTeam, setEditingTeam] = useState<any>(null);
  const [selectedTeam, setSelectedTeam] = useState<any>(null);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [filters, setFilters] = useState<{ role?: string, createdAtRange?: [Dayjs | null, Dayjs | null] | null }>({});
  const searchInput = React.useRef<InputRef>(null);
  
  const [pagination, setPagination] = React.useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  // Define the query parameters
  const queryParams = React.useMemo(() => ({
    page: pagination.current - 1, // Backend uses 0-based index
    size: pagination.pageSize,
    search: searchText
  }), [pagination.current, pagination.pageSize, searchText]);

  const { 
    data: teamsData, 
    isLoading, 
    error,
    isError,
    refetch
  } = useGetTeamsQuery(queryParams);
  
  const [deleteTeam, { isLoading: isDeleting }] = useDeleteTeamMutation();
  const navigate = useNavigate();

  // Handle pagination change
  const handleTableChange = (pagination: any) => {
    setPagination({
      ...pagination,
      current: pagination.current,
      pageSize: pagination.pageSize,
    });
  };

  // Handle search
  const handleSearch = (value: string) => {
    setSearchText(value);
    setPagination(prev => ({ ...prev, current: 1 })); // Reset to first page on new search
  };

  // Handle filter change
  // Generic handler for most filters
  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // Specific handler for date range
  const handleCreatedAtRangeChange = (dates: [Dayjs | null, Dayjs | null] | null) => {
    setFilters(prev => ({
      ...prev,
      createdAtRange: dates
    }));
  };


  // Filter teams based on search and filters
  const getFilteredTeams = (teams: Team[] = []) => {
    return teams.filter(team => {
      // Search filter
      const matchesSearch = !searchText || 
        team.name.toLowerCase().includes(searchText.toLowerCase()) ||
        team.description?.toLowerCase().includes(searchText.toLowerCase());
      
      // Role filter
      const matchesRole = !filters.role || 
        team.members.some(member => member.role === filters.role);
      
      return matchesSearch && matchesRole;
    });
  };

  // Get filtered teams
  const filteredTeams = React.useMemo(() => 
    getFilteredTeams(teamsData?.content || []),
    [teamsData?.content, searchText, filters]
  );

  // Handle edit team
  const handleEdit = (team: Team) => {
    setEditingTeam(team);
    setIsModalVisible(true);
  };
  
  // Handle delete team
  const handleDelete = async (teamId: string) => {
    try {
      await deleteTeam(teamId).unwrap();
      message.success('Team deleted successfully');
      refetch();
    } catch (error) {
      message.error('Failed to delete team. Please try again.');
    }
  };

  // Enhanced Team card component with real data
  const TeamCard: React.FC<{ team: Team }> = ({ team }) => {
    const adminCount = team.members.filter(member => member.role === 'ADMIN').length;
    const managerCount = team.members.filter(member => member.role === 'MANAGER').length;
    const memberCount = team.members.filter(member => member.role === 'MEMBER').length;
    
    return (
      <Card 
        hoverable
        style={{ 
          marginBottom: 16,
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          transition: 'all 0.3s ease'
        }}
        bodyStyle={{ padding: '20px' }}
        actions={[
          <Tooltip title={isAdmin || hasTeamViewDetail ? "View team details" : "You do not have permission to view team details"}>
            <Button
              type="link"
              onClick={() => navigate(`/teams/${team.id}`)}
              disabled={!(isAdmin || hasTeamViewDetail)}
              style={{ color: '#1890ff' }}
            >
              View Details
            </Button>
          </Tooltip>,
          <Tooltip title={hasTeamEdit ? "Edit team" : "You don't have permission to edit teams"}>
            <Button 
              type="link" 
              icon={<EditOutlined />} 
              onClick={() => handleEdit(team)}
              disabled={!hasTeamEdit}
              style={{ color: '#52c41a' }}
            >
              Edit
            </Button>
          </Tooltip>,
          <Tooltip title={hasTeamMemberManage ? "Manage members" : "You don't have permission to manage members"}>
            <Button 
              type="link" 
              icon={<UserAddOutlined />} 
              onClick={() => {
                setSelectedTeam(team);
                setIsMemberModalVisible(true);
              }}
              disabled={!hasTeamMemberManage}
              style={{ color: '#fa8c16' }}
            >
              Members
            </Button>
          </Tooltip>
        ]}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', marginBottom: '16px' }}>
          <Avatar 
            size={64} 
            icon={<TeamOutlined />} 
            style={{ 
              backgroundColor: '#1890ff',
              flexShrink: 0
            }} 
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <Title level={4} style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>
                {team.name}
              </Title>
              <Button 
                type="text" 
                icon={<SettingOutlined />} 
                size="small"
                style={{ color: '#8c8c8c' }}
              />
            </div>
            <Text type="secondary" style={{ fontSize: '14px', lineHeight: '1.4' }}>
              {team.description || 'No description available'}
            </Text>
          </div>
        </div>
        
        {/* Team Statistics */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(3, 1fr)', 
          gap: '12px', 
          marginBottom: '16px',
          padding: '12px',
          backgroundColor: '#fafafa',
          borderRadius: '8px'
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#1890ff' }}>
              {team.members.length}
            </div>
            <div style={{ fontSize: '12px', color: '#8c8c8c' }}>Total Members</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#52c41a' }}>
              {adminCount + managerCount}
            </div>
            <div style={{ fontSize: '12px', color: '#8c8c8c' }}>Leaders</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#fa8c16' }}>
              {memberCount}
            </div>
            <div style={{ fontSize: '12px', color: '#8c8c8c' }}>Members</div>
          </div>
        </div>
        
        {/* Team Members Preview */}
        <div style={{ marginBottom: '12px' }}>
          <Text strong style={{ fontSize: '13px', color: '#595959' }}>Team Members:</Text>
          <div style={{ marginTop: '8px' }}>
            <Avatar.Group max={{ count: 4, style: { color: '#f56a00', backgroundColor: '#fde3cf' } }}>
              {team.members.slice(0, 6).map((member: any) => {
                const displayName = 
                  (member.firstName && member.lastName && `${member.firstName} ${member.lastName}`.trim()) ||
                  member.firstName ||
                  member.username ||
                  member.email ||
                  '-';
                return (
                  <Tooltip
                    key={member.userId || member.id}
                    title={`${displayName} (${member.role})`}
                  >
                    <Avatar 
                      src={member.avatarUrl} 
                      icon={<UserOutlined />}
                      style={{ 
                        backgroundColor: member.role === 'ADMIN' ? '#f56a00' : 
                                       member.role === 'MANAGER' ? '#52c41a' : '#1890ff'
                      }}
                    />
                  </Tooltip>
                );
              })}
            </Avatar.Group>
          </div>
        </div>
        
        {/* Team Footer */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          paddingTop: '12px',
          borderTop: '1px solid #f0f0f0'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Text type="secondary" style={{ fontSize: '12px' }}>
              ID: {team.id}
            </Text>
          </div>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            Created {dayjs(team.createdAt).format('MMM D, YYYY')}
          </Text>
        </div>
      </Card>
    );
  };

  // Handle API errors
  React.useEffect(() => {
    if (isError) {
      message.error({
        content: 'Failed to load teams. Please check your connection and try again.',
        key: 'teamsError',
        duration: 5,
      });
    }
  }, [isError, error]);

  // Update pagination total when data is loaded
  React.useEffect(() => {
    if (teamsData) {
      setPagination(prev => ({
        ...prev,
        total: teamsData.totalElements || 0,
      }));
    }
  }, [teamsData]);

  if (isLoading && !teamsData) {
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
          title="Failed to load teams"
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

  const columns = [
    {
      title: 'Team Name',
      dataIndex: 'name',
      key: 'name',
      width: '25%',
      fixed: 'left' as const,
      render: (text: string, record: any) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <TeamOutlined style={{ color: '#1890ff', flexShrink: 0 }} />
          <a 
            onClick={() => navigate(`/teams/${record.id}`)}
            style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
          >
            {text}
          </a>
        </div>
      ),
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
      render: (text: string) => text || <span style={{ color: '#bfbfbf' }}>No description</span>
    },
    {
      title: 'Members',
      key: 'members',
      render: (_: any, record: any) => (
        <Avatar.Group max={{ count: 3 }}>
          {record.members.slice(0, 5).map((member: any) => {
            return (() => {
                const displayName =
                  (member.firstName && member.lastName && `${member.firstName} ${member.lastName}`.trim()) ||
                  member.firstName ||
                  member.username ||
                  member.email ||
                  '-';
                return (
                  <Tooltip
                    key={member.userId || member.id}
                    title={`${displayName}${member.role ? ` (${member.role})` : ''}`}
                  >
                    <Avatar 
                      src={member.avatarUrl} 
                      icon={<UserOutlined />}
                      style={{ backgroundColor: member.role === 'ADMIN' ? '#f56a00' : '#1890ff' }}
                    />
                  </Tooltip>
                );
              })();
          })}
          {record.members.length > 5 && (
            <Tooltip title={`+${record.members.length - 5} more members`}>
              <Avatar>+{record.members.length - 5}</Avatar>
            </Tooltip>
          )}
        </Avatar.Group>
      ),
    },
    {
      title: 'Created At',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 150,
      render: (date: string) => dayjs(date).format('MMM D, YYYY'),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 180,
      fixed: 'right' as const,
      render: (_: any, record: any) => {
        return (
          <Space size="middle">
            <Tooltip title={hasTeamEdit ? "Edit team" : "You don't have permission to edit teams"}>
              <Button 
                type="text" 
                icon={<EditOutlined />}
                disabled={!hasTeamEdit}
                onClick={(e) => {
                  if (!hasTeamEdit) return;
                  e.stopPropagation();
                  setEditingTeam(record);
                  setIsModalVisible(true);
                }}
              />
            </Tooltip>
            
            <Tooltip title={hasTeamMemberManage ? "Manage team members" : "You don't have permission to manage team members"}>
              <Button 
                type="text" 
                icon={<UserAddOutlined />}
                disabled={!hasTeamMemberManage}
                onClick={(e) => {
                  if (!hasTeamMemberManage) return;
                  e.stopPropagation();
                  setSelectedTeam(record);
                  setIsMemberModalVisible(true);
                }}
              />
            </Tooltip>
            
            <Tooltip title={hasTeamDelete ? "Delete team" : "You don't have permission to delete teams"}>
              <Popconfirm
                title={
                  <>
                    <div>Are you sure you want to delete this team?</div>
                    <div style={{ color: 'red', marginTop: '8px' }}>This action cannot be undone.</div>
                  </>
                }
                disabled={!hasTeamDelete}
                onConfirm={(e) => {
                  if (!hasTeamDelete) return;
                  e?.stopPropagation();
                  handleDelete(record.id);
                }}
                okButtonProps={{ loading: isDeleting, danger: true }}
                okText="Delete"
                onCancel={(e) => e?.stopPropagation()}
                cancelText="No"
              >
                <Button 
                  type="text" 
                  danger 
                  icon={<DeleteOutlined />}
                  disabled={!hasTeamDelete}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!hasTeamDelete) {
                      message.warning("You don't have permission to delete teams");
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

  return (
    <div style={{ padding: '24px 24px 60px' }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        marginBottom: '24px', 
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <Title level={3} style={{ margin: 0, whiteSpace: 'nowrap' }}>My Teams</Title>
        <Space wrap style={{ justifyContent: 'flex-end', width: '100%', maxWidth: '800px' }}>
          <PermissionGuard permission="TEAM_CREATE">
            <Button 
              type="primary" 
              icon={<PlusOutlined />}
              onClick={() => {
                setEditingTeam(null);
                setIsModalVisible(true);
              }}
            >
              New Team
            </Button>
          </PermissionGuard>
        </Space>
      </div>

      <Card>
        <div style={{ marginBottom: 16 }}>
          <Row gutter={[16, 16]} align="middle" justify="end">
            <Col>
              <Search
                placeholder="Search teams..."
                allowClear
                enterButton={<SearchOutlined />}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onSearch={handleSearch}
                style={{ width: 250 }}
                ref={searchInput}
              />
            </Col>
            <Col>
              <Select
                placeholder="Filter by Role"
                style={{ width: 180 }}
                allowClear
                value={filters.role}
                onChange={value => handleFilterChange('role', value)}
                options={[
                  { label: 'All Roles', value: undefined },
                  { label: 'Admin', value: 'ADMIN' },
                  { label: 'Manager', value: 'MANAGER' },
                  { label: 'Member', value: 'MEMBER' },
                ]}
              />
            </Col>
            <Col>
              <DatePicker.RangePicker
                style={{ width: 300 }}
                value={filters.createdAtRange || [null, null]}
                onChange={handleCreatedAtRangeChange}
                placeholder={['Created From', 'Created To']}
              />
            </Col>
            <Col>
              <Space.Compact>
                <Button 
                  type={viewMode === 'table' ? 'default' : 'primary'}
                  icon={<UnorderedListOutlined />}
                  onClick={() => setViewMode('table')}
                  aria-label="Table view"
                />
                <Button 
                  type={viewMode === 'cards' ? 'default' : 'primary'}
                  icon={<AppstoreOutlined />}
                  onClick={() => setViewMode('cards')}
                  aria-label="Card view"
                />
              </Space.Compact>
            </Col>
          </Row>
        </div>
        {viewMode === 'table' ? (
          <Table 
            columns={columns} 
            dataSource={filteredTeams} 
            rowKey="id"
            loading={isLoading}
            pagination={{
              current: pagination.current,
              pageSize: pagination.pageSize,
              total: teamsData?.totalElements || 0,
              showSizeChanger: true,
              showQuickJumper: true,
              pageSizeOptions: ['10', '20', '50', '100'],
              showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} teams`,
              onChange: (page, pageSize) => {
                setPagination({
                  ...pagination,
                  current: page,
                  pageSize: pageSize,
                });
              },
            }}
            onChange={handleTableChange}
            onRow={(record) => ({
              onClick: () => navigate(`/teams/${record.id}`),
              style: { cursor: 'pointer' },
            })}
          />
        ) : (
          <div style={{ padding: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '16px' }}>
              {filteredTeams.map(team => team && <TeamCard key={team.id} team={team} />)}
            </div>
            {filteredTeams.length === 0 && (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <Result
                  icon={<TeamOutlined style={{ color: '#d9d9d9' }} />}
                  title="No teams found"
                  subTitle="Try adjusting your search or filter criteria"
                />
              </div>
            )}
          </div>
        )}
      </Card>

      <TeamForm
        visible={isModalVisible}
        onClose={() => {
          setIsModalVisible(false);
          setEditingTeam(null);
        }}
        team={editingTeam}
      />

      {selectedTeam && (
        <TeamMemberForm
          teamId={selectedTeam.id}
          visible={isMemberModalVisible}
          onClose={() => {
            setIsMemberModalVisible(false);
            setSelectedTeam(null);
          }}
        />
      )}
    </div>
  );
};

export default TeamsPage;
