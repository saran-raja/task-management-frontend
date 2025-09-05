import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Tag,
  Modal,
  Form,
  Input,
  Switch,
  message,
  Popconfirm,
  Typography,
  Row,
  Col,
  Transfer,
  Divider,
  Statistic,
  Progress,
  Avatar,
  Badge,
  Tooltip,
  Select,
  DatePicker,
  Tabs,
  Empty,
  Alert,
  Drawer
} from 'antd';
import PermissionGuard from '../../components/common/PermissionGuard';
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  EyeOutlined,
  SettingOutlined,
  SecurityScanOutlined,
  UserOutlined,
  TeamOutlined,
  FilterOutlined,
  SearchOutlined,
  ExportOutlined,
  ImportOutlined,
  CopyOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  WarningOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { 
  useGetRolesQuery, 
  useCreateRoleMutation, 
  useUpdateRoleMutation, 
  useDeleteRoleMutation,
  useGetAllPermissionsQuery,
  Role,
  RoleRequest 
} from '../../services/api/rolesApi';

const { Title } = Typography;
const { TextArea } = Input;

const RolesPage: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [isDrawerVisible, setIsDrawerVisible] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [bulkActions, setBulkActions] = useState<string[]>([]);

  // API hooks
  const { data: rolesResponse, isLoading } = useGetRolesQuery({
    page,
    limit: pageSize,
  });
  const { data: permissionsResponse } = useGetAllPermissionsQuery();
  const [createRole, { isLoading: creating }] = useCreateRoleMutation();
  const [updateRole, { isLoading: updating }] = useUpdateRoleMutation();
  const [deleteRole, { isLoading: deleting }] = useDeleteRoleMutation();
  
  // Process permissions data
  const permissions = React.useMemo(() => {
    if (!permissionsResponse?.data) return [];
    return Object.entries(permissionsResponse.data.categorizedPermissions).flatMap(
      ([category, perms]) => perms.map(perm => ({
        ...perm,
        key: perm.id,
        title: perm.name,
        description: perm.description,
      }))
    );
  }, [permissionsResponse]);
  
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);

  // Safely extract roles data with validation
  const roles = React.useMemo(() => {
    const content = rolesResponse?.data?.content;
    if (!Array.isArray(content)) return [];
    
    // Filter out any invalid role objects
    return content.filter(role => 
      role && 
      typeof role === 'object' && 
      role.id && 
      typeof role.id === 'string'
    );
  }, [rolesResponse]);
  
  const totalElements = rolesResponse?.data?.page?.totalElements || 0;

  const handleCreateRole = async (values: Omit<RoleRequest, 'permissions'>) => {
    if (selectedPermissions.length === 0) {
      message.error('Please select at least one permission');
      return;
    }

    try {
      await createRole({ ...values, permissions: selectedPermissions }).unwrap();
      message.success('Role created successfully');
      setIsDrawerVisible(false);
      form.resetFields();
      setSelectedPermissions([]);
    } catch (error: any) {
      console.error('Error creating role:', error);
      const errorMessage = error?.data?.message || 'Failed to create role';
      message.error(`Error: ${errorMessage}`);
    }
  };

  const handleUpdateRole = async (values: Omit<RoleRequest, 'permissions'>) => {
    if (!editingRole) return;
    
    try {
      await updateRole({ id: editingRole.id, role: { ...values, permissions: selectedPermissions } }).unwrap();
      message.success('Role updated successfully');
      setIsDrawerVisible(false);
      setEditingRole(null);
      form.resetFields();
      setSelectedPermissions([]);
    } catch (error: any) {
      console.error('Error updating role:', error);
      const errorMessage = error?.data?.message || 'Failed to update role';
      message.error(`Error: ${errorMessage}`);
    }
  };

  const handleDeleteRole = async (roleId: string) => {
    try {
      await deleteRole(roleId).unwrap();
      message.success('Role deleted successfully');
    } catch (error) {
      message.error('Failed to delete role');
    }
  };

  const openCreateDrawer = () => {
    setEditingRole(null);
    form.resetFields();
    setSelectedPermissions([]);
    setIsDrawerVisible(true);
  };

  const openEditDrawer = (role: Role) => {
    setEditingRole(role);
    form.setFieldsValue({
      name: role.name,
      description: role.description,
    });
    setSelectedPermissions(role.permissions?.map(p => p.id) || []);
    setIsDrawerVisible(true);
  };

  const handleDrawerClose = () => {
    setIsDrawerVisible(false);
    setEditingRole(null);
    form.resetFields();
  };

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: Role) => {
        if (!record) return '-';
        return (
          <div>
            <strong>{text || 'Unnamed Role'}</strong>
            {(record.name === 'ADMIN' || record.name === 'SYSTEM_ADMIN') && (
              <Tag color="blue" style={{ marginLeft: 8 }}>System</Tag>
            )}
          </div>
        );
      },
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
      render: (text: string) => text || '-',
    },
    {
      title: 'Permissions',
      dataIndex: 'permissions',
      key: 'permissions',
      render: (permissions: any[]) => (
        <span>{Array.isArray(permissions) ? permissions.length : 0} permissions</span>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'active',
      key: 'active',
      render: (active: boolean) => (
        <Tag color={active ? 'green' : 'red'}>
          {active ? 'ACTIVE' : 'INACTIVE'}
        </Tag>
      ),
    },
    {
      title: 'Created',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => {
        try {
          return date ? new Date(date).toLocaleDateString() : '-';
        } catch {
          return '-';
        }
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 300,
      render: (_: any, record: Role) => {
        if (!record || !record.id) return null;
        
        return (
          <Space>
            <PermissionGuard permission="ROLE_VIEW">
              <Button
                type="link"
                icon={<EyeOutlined />}
                onClick={() => navigate(`/admin/roles/${record.id}`)}
              >
                View
              </Button>
            </PermissionGuard>
            <PermissionGuard permission="ROLE_EDIT">
              <Button
                type="link"
                icon={<SettingOutlined />}
                onClick={() => navigate(`/admin/roles/${record.id}/permissions`)}
              >
                Permissions
              </Button>
            </PermissionGuard>
            <PermissionGuard permission="ROLE_EDIT">
              <Button
                type="link"
                icon={<EditOutlined />}
                onClick={() => openEditDrawer(record)}
              >
                Edit
              </Button>
            </PermissionGuard>
            <PermissionGuard permission="ROLE_DELETE">
              <Popconfirm
                title="Are you sure you want to delete this role?"
                onConfirm={() => handleDeleteRole(record.id)}
                okText="Yes"
                cancelText="No"
              >
                <Button
                  type="link"
                  danger
                  icon={<DeleteOutlined />}
                  loading={deleting}
                >
                  Delete
                </Button>
              </Popconfirm>
            </PermissionGuard>
          </Space>
        );
      },
    },
  ];

  // Enhanced statistics
  const roleStats = React.useMemo(() => {
    const totalRoles = roles.length;
    const activeRoles = roles.filter(r => r.active).length;
    const systemRoles = roles.filter(r => r.name === 'ADMIN' || r.name === 'SYSTEM_ADMIN').length;
    const customRoles = totalRoles - systemRoles;
    const avgPermissions = roles.length > 0 
      ? Math.round(roles.reduce((sum, r) => sum + (r.permissions?.length || 0), 0) / roles.length)
      : 0;
    
    return { totalRoles, activeRoles, systemRoles, customRoles, avgPermissions };
  }, [roles]);

  // Filter roles based on search and status
  const filteredRoles = React.useMemo(() => {
    return roles.filter(role => {
      const matchesSearch = !searchText || 
        role.name?.toLowerCase().includes(searchText.toLowerCase()) ||
        role.description?.toLowerCase().includes(searchText.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' ||
        (statusFilter === 'active' && role.active) ||
        (statusFilter === 'inactive' && !role.active) ||
        (statusFilter === 'system' && (role.name === 'ADMIN' || role.name === 'SYSTEM_ADMIN')) ||
        (statusFilter === 'custom' && role.name !== 'ADMIN' && role.name !== 'SYSTEM_ADMIN');
      
      return matchesSearch && matchesStatus;
    });
  }, [roles, searchText, statusFilter]);

  const handleBulkAction = (action: string) => {
    if (bulkActions.length === 0) {
      message.warning('Please select roles first');
      return;
    }
    // Implement bulk actions
    message.info(`${action} action for ${bulkActions.length} roles`);
  };

  const RoleCard = ({ role }: { role: Role }) => (
    <Card
      style={{ 
        height: '100%',
        borderRadius: 12,
        border: role.active ? '1px solid #d9f7be' : '1px solid #ffccc7',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        transition: 'all 0.3s ease'
      }}
      bodyStyle={{ padding: '20px', height: '100%' }}
      hoverable
    >
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        height: '100%',
        gap: 16
      }}>
        {/* Header Section */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <Avatar 
            size={48} 
            style={{ 
              backgroundColor: role.active ? '#52c41a' : '#ff4d4f',
              flexShrink: 0
            }}
            icon={<SecurityScanOutlined />}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 8, 
              marginBottom: 4,
              flexWrap: 'wrap'
            }}>
              <Title 
                level={5} 
                style={{ 
                  margin: 0, 
                  fontSize: 16,
                  fontWeight: 600,
                  color: '#262626'
                }}
              >
                {role.name}
              </Title>
              {(role.name === 'ADMIN' || role.name === 'SYSTEM_ADMIN') && (
                <Tag color="blue" style={{ fontSize: 11 }}>System</Tag>
              )}
            </div>
            <Badge 
              status={role.active ? 'success' : 'error'}
              text={
                <span style={{ 
                  fontSize: 12, 
                  color: role.active ? '#52c41a' : '#ff4d4f',
                  fontWeight: 500
                }}>
                  {role.active ? 'ACTIVE' : 'INACTIVE'}
                </span>
              }
            />
          </div>
        </div>

        {/* Description */}
        <div style={{ flex: 1 }}>
          <Typography.Text 
            type="secondary" 
            style={{ 
              fontSize: 13,
              lineHeight: '1.4',
              display: 'block'
            }}
          >
            {role.description || 'No description available'}
          </Typography.Text>
        </div>
        
        {/* Stats Section */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '12px 0',
          borderTop: '1px solid #f0f0f0'
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ 
              fontSize: 18, 
              fontWeight: 600, 
              color: '#1890ff',
              lineHeight: 1
            }}>
              {role.permissions?.length || 0}
            </div>
            <Typography.Text 
              type="secondary" 
              style={{ fontSize: 11 }}
            >
              permissions
            </Typography.Text>
          </div>
          
          <div style={{ textAlign: 'center' }}>
            <div style={{ 
              fontSize: 12, 
              color: '#8c8c8c',
              lineHeight: 1
            }}>
              {role.createdAt ? new Date(role.createdAt).toLocaleDateString() : '-'}
            </div>
            <Typography.Text 
              type="secondary" 
              style={{ fontSize: 11 }}
            >
              created
            </Typography.Text>
          </div>
        </div>

        {/* Actions Section */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center',
          gap: 4,
          paddingTop: 8
        }}>
          <Tooltip title="View Details">
            <Button
              type="text"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => navigate(`/admin/roles/${role.id}`)}
              style={{ color: '#1890ff' }}
            />
          </Tooltip>
          <Tooltip title="Manage Permissions">
            <Button
              type="text"
              size="small"
              icon={<SettingOutlined />}
              onClick={() => navigate(`/admin/roles/${role.id}/permissions`)}
              style={{ color: '#722ed1' }}
            />
          </Tooltip>
          <Tooltip title="Edit Role">
            <Button
              type="text"
              size="small"
              icon={<EditOutlined />}
              onClick={() => openEditDrawer(role)}
              style={{ color: '#fa8c16' }}
            />
          </Tooltip>
          <Popconfirm
            title="Delete this role?"
            onConfirm={() => handleDeleteRole(role.id)}
          >
            <Tooltip title="Delete Role">
              <Button
                type="text"
                size="small"
                danger
                icon={<DeleteOutlined />}
              />
            </Tooltip>
          </Popconfirm>
        </div>
      </div>
    </Card>
  );

  return (
    <PermissionGuard role="ADMIN" fallback={
      <div style={{ padding: 24, textAlign: 'center' }}>
        <Title level={3}>Access Denied</Title>
        <Typography.Text>You don't have permission to access role management.</Typography.Text>
      </div>
    }>
      <div style={{ padding: '24px 32px', background: '#f5f5f5', minHeight: '100vh' }}>
        {/* Enhanced Header with Statistics */}
        <Card 
          style={{ 
            marginBottom: 24,
            borderRadius: 12,
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
          }}
          bodyStyle={{ padding: '24px 32px' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
            <div>
              <Title level={2} style={{ margin: 0, marginBottom: 8 }}>Roles Management</Title>
              <Typography.Text type="secondary" style={{ fontSize: 16 }}>
                Manage user roles and permissions across your organization
              </Typography.Text>
            </div>
            <Space size={12}>
              <Button icon={<ExportOutlined />}>Export</Button>
              <Button icon={<ImportOutlined />}>Import</Button>
              <PermissionGuard permission="ROLE_CREATE">
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={openCreateDrawer}
                  size="large"
                  style={{ borderRadius: 8 }}
                >
                  Create Role
                </Button>
              </PermissionGuard>
            </Space>
          </div>
          
          {/* Statistics Row */}
          <Row gutter={24}>
            <Col span={6}>
              <Statistic
                title="Total Roles"
                value={roleStats.totalRoles}
                prefix={<SecurityScanOutlined style={{ color: '#1890ff' }} />}
              />
            </Col>
            <Col span={6}>
              <Statistic
                title="Active Roles"
                value={roleStats.activeRoles}
                prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
              />
            </Col>
            <Col span={6}>
              <Statistic
                title="Custom Roles"
                value={roleStats.customRoles}
                prefix={<UserOutlined style={{ color: '#722ed1' }} />}
              />
            </Col>
            <Col span={6}>
              <Statistic
                title="Avg Permissions"
                value={roleStats.avgPermissions}
                prefix={<SettingOutlined style={{ color: '#fa8c16' }} />}
              />
            </Col>
          </Row>
        </Card>

        {/* Filters and Search */}
        <Card 
          style={{ marginBottom: 24, borderRadius: 12 }}
          bodyStyle={{ padding: '16px 24px' }}
        >
          <Row gutter={16} align="middle">
            <Col flex="auto">
              <Input.Search
                placeholder="Search roles by name or description..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                style={{ maxWidth: 400 }}
                allowClear
              />
            </Col>
            <Col>
              <Select
                value={statusFilter}
                onChange={setStatusFilter}
                style={{ width: 120 }}
                options={[
                  { label: 'All', value: 'all' },
                  { label: 'Active', value: 'active' },
                  { label: 'Inactive', value: 'inactive' },
                  { label: 'System', value: 'system' },
                  { label: 'Custom', value: 'custom' }
                ]}
              />
            </Col>
            <Col>
              <Button.Group>
                <Button 
                  type={viewMode === 'table' ? 'primary' : 'default'}
                  onClick={() => setViewMode('table')}
                >
                  Table
                </Button>
                <Button 
                  type={viewMode === 'cards' ? 'primary' : 'default'}
                  onClick={() => setViewMode('cards')}
                >
                  Cards
                </Button>
              </Button.Group>
            </Col>
            {bulkActions.length > 0 && (
              <Col>
                <Space>
                  <Typography.Text>Selected: {bulkActions.length}</Typography.Text>
                  <Button size="small" onClick={() => handleBulkAction('activate')}>Activate</Button>
                  <Button size="small" onClick={() => handleBulkAction('deactivate')}>Deactivate</Button>
                  <Button size="small" danger onClick={() => handleBulkAction('delete')}>Delete</Button>
                </Space>
              </Col>
            )}
          </Row>
        </Card>

        {/* Content Area */}
        {viewMode === 'table' ? (
          <Card style={{ borderRadius: 12 }}>
            <Table
              columns={[
                {
                  title: '',
                  width: 50,
                  render: (_, record) => (
                    <input
                      type="checkbox"
                      checked={bulkActions.includes(record.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setBulkActions([...bulkActions, record.id]);
                        } else {
                          setBulkActions(bulkActions.filter(id => id !== record.id));
                        }
                      }}
                    />
                  )
                },
                {
                  title: 'Role',
                  dataIndex: 'name',
                  key: 'name',
                  render: (text: string, record: Role) => (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <Avatar 
                        size={32} 
                        style={{ backgroundColor: record.active ? '#52c41a' : '#ff4d4f' }}
                        icon={<SecurityScanOutlined />}
                      />
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Typography.Text strong>{text}</Typography.Text>
                          {(record.name === 'ADMIN' || record.name === 'SYSTEM_ADMIN') && (
                            <Tag color="blue">System</Tag>
                          )}
                        </div>
                        <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                          {record.description || 'No description'}
                        </Typography.Text>
                      </div>
                    </div>
                  ),
                },
                {
                  title: 'Status',
                  dataIndex: 'active',
                  key: 'active',
                  width: 100,
                  render: (_, record: Role) => (
                    <Badge 
                      status={record.active ? 'success' : 'error'}
                      text={record.active ? 'Active' : 'Inactive'}
                    />
                  ),
                },
                {
                  title: 'Permissions',
                  dataIndex: 'permissions',
                  key: 'permissions',
                  width: 120,
                  render: (permissions: any[]) => (
                    <div style={{ textAlign: 'center' }}>
                      <Typography.Text strong style={{ color: '#1890ff' }}>
                        {Array.isArray(permissions) ? permissions.length : 0}
                      </Typography.Text>
                      <br />
                      <Typography.Text type="secondary" style={{ fontSize: 11 }}>permissions</Typography.Text>
                    </div>
                  ),
                },
                {
                  title: 'Created',
                  dataIndex: 'createdAt',
                  key: 'createdAt',
                  width: 120,
                  render: (date: string) => {
                    try {
                      return date ? new Date(date).toLocaleDateString() : '-';
                    } catch {
                      return '-';
                    }
                  },
                },
                {
                  title: 'Actions',
                  key: 'actions',
                  width: 200,
                  render: (_: any, record: Role) => (
                    <Space size="small">
                      <Tooltip title="View Details">
                        <Button
                          type="text"
                          size="small"
                          icon={<EyeOutlined />}
                          onClick={() => navigate(`/admin/roles/${record.id}`)}
                        />
                      </Tooltip>
                      <Tooltip title="Permissions">
                        <Button
                          type="text"
                          size="small"
                          icon={<SettingOutlined />}
                          onClick={() => navigate(`/admin/roles/${record.id}/permissions`)}
                        />
                      </Tooltip>
                      <Tooltip title="Edit">
                        <Button
                          type="text"
                          size="small"
                          icon={<EditOutlined />}
                          onClick={() => openEditDrawer(record)}
                        />
                      </Tooltip>
                      <Popconfirm
                        title="Delete this role?"
                        onConfirm={() => handleDeleteRole(record.id)}
                      >
                        <Tooltip title="Delete">
                          <Button
                            type="text"
                            size="small"
                            danger
                            icon={<DeleteOutlined />}
                          />
                        </Tooltip>
                      </Popconfirm>
                    </Space>
                  ),
                }
              ]}
              dataSource={filteredRoles}
              rowKey={(record) => record?.id || Math.random().toString()}
              loading={isLoading}
              pagination={{
                current: page + 1,
                pageSize,
                total: filteredRoles.length,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) =>
                  `${range[0]}-${range[1]} of ${total} roles`,
                onChange: (newPage, newPageSize) => {
                  setPage(newPage - 1);
                  setPageSize(newPageSize || 10);
                },
              }}
              locale={{
                emptyText: (
                  <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description="No roles found"
                  />
                )
              }}
            />
          </Card>
        ) : (
          <div>
            {filteredRoles.length > 0 ? (
              <Row gutter={[16, 16]}>
                {filteredRoles.map(role => (
                  <Col xs={24} sm={12} lg={8} xl={6} key={role.id}>
                    <RoleCard role={role} />
                  </Col>
                ))}
              </Row>
            ) : (
              <Card style={{ textAlign: 'center', padding: '60px 20px' }}>
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="No roles found matching your criteria"
                />
              </Card>
            )}
          </div>
        )}

        <Drawer
          title={
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Avatar 
                size={32} 
                style={{ backgroundColor: '#1890ff' }}
                icon={<SecurityScanOutlined />}
              />
              <span>{editingRole ? 'Edit Role' : 'Create New Role'}</span>
            </div>
          }
          open={isDrawerVisible}
          onClose={handleDrawerClose}
          width={720}
          placement="right"
          destroyOnClose
          bodyStyle={{ padding: '24px' }}
          headerStyle={{ borderBottom: '1px solid #f0f0f0' }}
        >
        <Form<Omit<RoleRequest, 'permissions'>>
          form={form}
          layout="vertical"
          onFinish={editingRole ? handleUpdateRole : handleCreateRole}
        >
          <Form.Item
            label="Role Name"
            name="name"
            rules={[
              { required: true, message: 'Please enter role name' },
              { min: 2, message: 'Role name must be at least 2 characters' },
              { max: 50, message: 'Role name must not exceed 50 characters' },
            ]}
          >
            <Input placeholder="Enter role name" />
          </Form.Item>

          <Form.Item
            label="Description"
            name="description"
            rules={[
              { required: true, message: 'Please enter role description' },
              { min: 10, message: 'Description must be at least 10 characters' },
              { max: 500, message: 'Description must not exceed 500 characters' },
            ]}
          >
            <TextArea
              rows={4}
              placeholder="Enter role description"
            />
          </Form.Item>
          
          <Form.Item
            label={
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                <span>Permissions</span>
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                  {selectedPermissions.length} of {permissions.length} selected
                </Typography.Text>
              </div>
            }
            name="permissions"
            rules={[{ required: true, message: 'Please select at least one permission' }]}
          >
            <div style={{ border: '1px solid #d9d9d9', borderRadius: 8, padding: 16 }}>
              <Transfer
                dataSource={permissions}
                titles={['Available Permissions', 'Selected Permissions']}
                targetKeys={selectedPermissions}
                onChange={(targetKeys) => setSelectedPermissions(targetKeys as string[])}
                render={item => (
                  <div>
                    <div style={{ fontWeight: 500 }}>{item.title}</div>
                    <div style={{ fontSize: 11, color: '#666', marginTop: 2 }}>
                      {item.description}
                    </div>
                  </div>
                )}
                rowKey={item => item.key}
                listStyle={{
                  width: '100%',
                  height: 350,
                }}
                locale={{
                  itemUnit: 'permission',
                  itemsUnit: 'permissions',
                  searchPlaceholder: 'Search permissions...',
                  notFoundContent: 'No permissions found',
                }}
                filterOption={(inputValue, item) =>
                  item.title.toLowerCase().indexOf(inputValue.toLowerCase()) > -1 ||
                  item.description.toLowerCase().indexOf(inputValue.toLowerCase()) > -1
                }
                showSearch
                showSelectAll
              />
            </div>
          </Form.Item>

          <Divider />
          <div style={{ 
            position: 'sticky', 
            bottom: 0, 
            background: '#fff', 
            padding: '16px 0', 
            borderTop: '1px solid #f0f0f0',
            marginTop: 24
          }}>
            <Space size={12} style={{ width: '100%', justifyContent: 'flex-end' }}>
              <Button onClick={handleDrawerClose} size="large">
                Cancel
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={creating || updating}
                size="large"
                style={{ minWidth: 120 }}
              >
                {editingRole ? 'Update Role' : 'Create Role'}
              </Button>
            </Space>
          </div>
        </Form>
        </Drawer>
      </div>
    </PermissionGuard>
  );
};

export default RolesPage;
