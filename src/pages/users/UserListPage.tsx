import React, { useState, useEffect } from 'react';
import { 
  Table, 
  Input, 
  Select, 
  Space, 
  Button, 
  Avatar, 
  Tag, 
  Typography, 
  Card, 
  Row, 
  Col,
  Badge,
  Tooltip
} from 'antd';
import { 
  SearchOutlined, 
  UserOutlined, 
  FilterOutlined,
  ReloadOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  SettingOutlined,
  EditOutlined
} from '@ant-design/icons';
import { useGetUsersQuery, type User, type Role } from '../../services/userService';
import UserRolesModal from '../../components/admin/UserRolesModal';
import EditUserModal from '../../components/admin/EditUserModal';
import CreateUserDrawer from '../../components/admin/CreateUserDrawer';
import PermissionGuard from '../../components/common/PermissionGuard';
import { useHasRole } from '../../hooks/usePermissions';

const { Search } = Input;
const { Option } = Select;
const { Title } = Typography;

const UserListPage: React.FC = () => {
  const isAdmin = useHasRole('ADMIN');
  
  // State for pagination and filters
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
  });
  const [searchText, setSearchText] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('');
  const [rolesModalVisible, setRolesModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [createUserDrawerVisible, setCreateUserDrawerVisible] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  // Define the User type from the service
  type UserResponse = {
    content: Array<{
      guuid: string;
      createdDate: string;
      modifiedDate: string;
      email: string;
      username: string;
      firstName: string;
      lastName: string;
      avatarUrl: string | null;
      lastLogin: string | null;
      roles: Array<{ id: string; name: string }>;
      status: string;
    }>;
    page: {
      totalElements: number;
      totalPages: number;
      size: number;
      number: number;
    };
  };

  useEffect(() => {
    // Effect for pagination, search, and role filter changes
  }, [pagination, searchText, roleFilter]);

  // Fetch users with pagination and filters - only if user is admin
  const { 
    data: usersData, 
    isLoading, 
    isFetching, 
    error,
    refetch 
  } = useGetUsersQuery({
    page: pagination.current - 1, // API is 0-based
    size: pagination.pageSize,
    search: searchText,
  }, {
    skip: !isAdmin // Skip the query if user is not admin
  });


  // Handle table change (pagination, filters, sorter)
  const handleTableChange = (pagination: any) => {
    setPagination({
      ...pagination,
      current: pagination.current,
    });
  };

  // Handle search
  const handleSearch = (value: string) => {
    setSearchText(value);
    setPagination({
      ...pagination,
      current: 1, // Reset to first page on new search
    });
  };

  // Handle role filter change
  const handleRoleFilterChange = (value: string) => {
    setRoleFilter(value);
    setPagination({
      ...pagination,
      current: 1, // Reset to first page on filter change
    });
  };

  // Reset all filters
  const resetFilters = () => {
    setSearchText('');
    setRoleFilter('');
    setPagination({
      current: 1,
      pageSize: 10,
    });
  };

  // Handle modals
  const handleManageRoles = (userId: string) => {
    setSelectedUserId(userId);
    setRolesModalVisible(true);
  };

  const handleEditUser = (userId: string) => {
    setSelectedUserId(userId);
    setEditModalVisible(true);
  };

  const handleModalClose = () => {
    setRolesModalVisible(false);
    setEditModalVisible(false);
    setSelectedUserId(null);
  };

  const handleDrawerClose = () => {
    setCreateUserDrawerVisible(false);
  };

  const handleUserUpdated = () => {
    refetch();
    handleModalClose();
  };

  const handleUserCreated = () => {
    refetch();
    handleDrawerClose();
  };

  // Format date to a readable format
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  // Get role display name
  const getRoleDisplayName = (roleName: string) => {
    switch (roleName) {
      case 'ADMIN':
        return 'Administrator';
      case 'TEAM_MEMBER':
        return 'Team Member';
      default:
        return roleName;
    }
  };

  // Define columns
  const columns = [
    {
      title: 'User',
      key: 'user',
      render: (_: any, record: any) => (
        <Space>
          <Avatar 
            src={record.avatarUrl || undefined}
            icon={<UserOutlined />} 
            style={{ backgroundColor: '#1890ff' }}
          />
          <div>
            <div>
              {record.firstName} {record.lastName}
              {record.roles?.some((r: any) => r.name === 'ADMIN') && (
                <Tag color="gold" style={{ marginLeft: 8 }}>Admin</Tag>
              )}
            </div>
            <div style={{ fontSize: '12px', color: '#8c8c8c' }}>@{record.username}</div>
            <div style={{ fontSize: '12px', color: '#8c8c8c' }}>{record.email}</div>
          </div>
        </Space>
      ),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Role',
      dataIndex: 'roles',
      key: 'roles',
      render: (roles: any[]) => {
        if (!roles || roles.length === 0) {
          return <Tag color="default">No Role</Tag>;
        }
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {roles.map((role: any) => (
              <Tag 
                key={role.id} 
                color={role.name === 'ADMIN' ? 'red' : role.name === 'TEAM_MEMBER' ? 'blue' : 'default'}
                style={{ margin: 0, width: 'fit-content' }}
              >
                {getRoleDisplayName(role.name)}
              </Tag>
            ))}
          </div>
        );
      },
      filters: [
        { text: 'Admin', value: 'ADMIN' },
        { text: 'User', value: 'USER' },
        { text: 'Manager', value: 'MANAGER' },
      ],
      filteredValue: roleFilter ? [roleFilter] : null,
      onFilter: (value: any, record: any) => {
        return record.roles?.some((role: any) => role.name === value) || false;
      },
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Badge 
          status={status === 'ACTIVE' ? 'success' : 'default'} 
          text={status || 'UNKNOWN'}
        />
      ),
    },
    {
      title: 'Last Login',
      dataIndex: 'lastLogin',
      key: 'lastLogin',
      render: (date: string) => 
        date ? new Date(date).toLocaleString() : 'Never',
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: any) => (
        <Space size="middle">
          <PermissionGuard permission="USER_EDIT">
            <Button 
              type="link" 
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEditUser(record.guuid)}
            >
              Edit
            </Button>
            <Button 
              type="link" 
              size="small"
              icon={<SettingOutlined />}
              onClick={() => handleManageRoles(record.guuid)}
            >
              Roles
            </Button>
          </PermissionGuard>
          <PermissionGuard permission="USER_DISABLE">
            <Button 
              type="link" 
              size="small" 
              danger
              onClick={() => {/* Add disable functionality */}}
            >
              {record.status === 'ACTIVE' ? 'Disable' : 'Enable'}
            </Button>
          </PermissionGuard>
        </Space>
      ),
    },
  ];

  // Filter users based on search and role filter
  const filteredUsers = React.useMemo(() => {
    const apiResponse = usersData as any;
    const userList = apiResponse?.data?.content || [];
    return userList.filter((user: any) => {
      const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim().toLowerCase();
      const search = searchText.toLowerCase();
      
      const matchesSearch = 
        !searchText ||
        user.username.toLowerCase().includes(search) ||
        user.email.toLowerCase().includes(search) ||
        fullName.includes(search);
      
      // Check if user has the filtered role
      const matchesRole = !roleFilter || user.roles?.some((role: any) => role.name === roleFilter);
      
      return matchesSearch && matchesRole;
    });
  }, [usersData, searchText, roleFilter]);

  return (
    <div>
      <Card>
        <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
          <Col xs={24} sm={12} md={8}>
            <Search
              placeholder="Search users..."
              allowClear
              enterButton={<SearchOutlined />}
              onSearch={handleSearch}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Space>
              <Select
                placeholder="Filter by role"
                allowClear
                value={roleFilter || undefined}
                onChange={handleRoleFilterChange}
                style={{ width: 200 }}
              >
                <Option value="ADMIN">Administrator</Option>
                <Option value="TEAM_MEMBER">Team Member</Option>
              </Select>
              <Button 
                icon={<ReloadOutlined />} 
                onClick={() => {
                  resetFilters();
                  refetch();
                }}
              >
                Reset
              </Button>
            </Space>
          </Col>
          <Col xs={24} sm={12} md={8} style={{ display: 'flex', justifyContent: 'end' }}>
            <PermissionGuard permission="USER_CREATE">
              <Button 
                type="primary"
                onClick={() => setCreateUserDrawerVisible(true)}
              >
                Add User
              </Button>
            </PermissionGuard>
          </Col>
        </Row>
        
        <Table
          columns={columns}
          dataSource={(usersData as any)?.data?.content || []}
          rowKey="guuid"
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: (usersData as any)?.data?.page?.totalElements || 0,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50', '100'],
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} users`,
          }}
          loading={isLoading || isFetching}
          onChange={handleTableChange}
        />

        <UserRolesModal
          visible={rolesModalVisible}
          onCancel={handleModalClose}
          userId={selectedUserId}
          onSuccess={handleUserUpdated}
        />
        
        <EditUserModal
          visible={editModalVisible}
          onCancel={handleModalClose}
          userId={selectedUserId}
          onSuccess={handleUserUpdated}
        />

        <CreateUserDrawer
          visible={createUserDrawerVisible}
          onClose={handleDrawerClose}
          onSuccess={handleUserCreated}
        />
      </Card>
    </div>
  );
};

export default UserListPage;
