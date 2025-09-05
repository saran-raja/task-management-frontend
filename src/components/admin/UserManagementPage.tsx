import React, { useState } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Tag,
  Avatar,
  Modal,
  Form,
  Input,
  Select,
  Switch,
  message,
  Popconfirm,
  Typography,
  Upload,
  Progress,
  Statistic,
  Row,
  Col,
} from 'antd';
import {
  UserOutlined,
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  UploadOutlined,
  EyeOutlined,
  UserSwitchOutlined,
  DownloadOutlined,
} from '@ant-design/icons';
import {
  useGetUsersQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useGetUserActivityQuery,
  useGetUserStatisticsQuery,
  useImpersonateUserMutation,
  useBulkImportUsersMutation,
  useGetUserImportStatusQuery,
} from '../../services/userManagementService';
import { useGetRolesQuery } from '../../services/roleService';
import PermissionGuard from '../common/PermissionGuard';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;

const UserManagementPage: React.FC = () => {
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string | undefined>();
  const [statusFilter, setStatusFilter] = useState<boolean | undefined>();
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view'>('create');
  const [importModalVisible, setImportModalVisible] = useState(false);
  const [form] = Form.useForm();

  const { data: usersData, isLoading } = useGetUsersQuery({
    page,
    size,
    q: searchTerm,
    role: roleFilter as "ADMIN" | "USER" | undefined,
    status: statusFilter ? "ACTIVE" : "INACTIVE",
  });

  const { data: rolesData, isLoading: rolesLoading } = useGetRolesQuery({
    page: 0,
    limit: 100,
    status: 'active'
  });

  const { data: selectedUserData } = useGetUsersQuery({
    page: 0,
    size: 1,
    q: selectedUser || '',
  }, {
    skip: !selectedUser,
  });

  const { data: userActivity } = useGetUserActivityQuery(
    { id: selectedUser!, page: 0, size: 10 },
    { skip: !selectedUser || modalMode !== 'view' }
  );

  const { data: userStats } = useGetUserStatisticsQuery({ id: selectedUser! }, {
    skip: !selectedUser || modalMode !== 'view',
  });

  const [createUser] = useCreateUserMutation();
  const [updateUser] = useUpdateUserMutation();
  const [deleteUser] = useDeleteUserMutation();
  const [impersonateUser] = useImpersonateUserMutation();
  const [bulkImportUsers] = useBulkImportUsersMutation();

  const handleCreateUser = () => {
    setModalMode('create');
    setSelectedUser(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEditUser = (userId: string) => {
    setModalMode('edit');
    setSelectedUser(userId);
    setModalVisible(true);
  };

  const handleViewUser = (userId: string) => {
    setModalMode('view');
    setSelectedUser(userId);
    setModalVisible(true);
  };

  const handleDeleteUser = async (userId: string) => {
    try {
      await deleteUser({ id: userId }).unwrap();
      message.success('User deleted successfully');
    } catch (error) {
      message.error('Failed to delete user');
    }
  };

  const handleImpersonateUser = async (userId: string) => {
    try {
      await impersonateUser(userId).unwrap();
      message.success('Impersonation started');
      // Redirect or refresh as needed
    } catch (error) {
      message.error('Failed to impersonate user');
    }
  };

  const handleModalSubmit = async (values: any) => {
    try {
      if (modalMode === 'create') {
        await createUser(values).unwrap();
        message.success('User created successfully');
      } else if (modalMode === 'edit') {
        await updateUser({ id: selectedUser!, updates: values }).unwrap();
        message.success('User updated successfully');
      }
      setModalVisible(false);
      form.resetFields();
    } catch (error) {
      message.error(`Failed to ${modalMode} user`);
    }
  };

  const handleBulkImport = async (file: File) => {
    try {
      await bulkImportUsers({ file }).unwrap();
      message.success('Bulk import started');
      setImportModalVisible(false);
    } catch (error) {
      message.error('Failed to start bulk import');
    }
  };

  const columns = [
    {
      title: 'User',
      key: 'user',
      render: (record: any) => (
        <Space>
          <Avatar src={record.avatarUrl} icon={<UserOutlined />} />
          <div>
            <div>{`${record.firstName} ${record.lastName}`}</div>
            <Text type="secondary" style={{ fontSize: '12px' }}>
              {record.email}
            </Text>
          </div>
        </Space>
      ),
    },
    {
      title: 'Username',
      dataIndex: 'username',
      key: 'username',
    },
    {
      title: 'Roles',
      key: 'roles',
      render: (record: any) => (
        <Space wrap>
          {record.roles?.map((role: any) => (
            <Tag 
              key={role.id} 
              color={role.name === 'ADMIN' ? 'red' : role.name === 'MANAGER' ? 'orange' : 'blue'}
            >
              {role.name}
            </Tag>
          ))}
        </Space>
      ),
    },
    {
      title: 'Status',
      key: 'status',
      render: (record: any) => (
        <Tag color={record.status === 'ACTIVE' ? 'green' : 'red'}>
          {record.status === 'ACTIVE' ? 'Active' : 'Inactive'}
        </Tag>
      ),
    },
    {
      title: 'Last Login',
      key: 'lastLogin',
      render: (record: any) => record.lastLogin ? dayjs(record.lastLogin).format('MMM DD, YYYY HH:mm') : 'Never',
    },
    {
      title: 'Created',
      key: 'createdDate',
      render: (record: any) => dayjs(record.createdDate).format('MMM DD, YYYY'),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: any) => (
        <Space>
          <Button
            type="text"
            icon={<EyeOutlined />}
            onClick={() => handleViewUser(record.guuid)}
          />
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => handleEditUser(record.guuid)}
          />
          <Button
            type="text"
            icon={<UserSwitchOutlined />}
            onClick={() => handleImpersonateUser(record.guuid)}
          />
          <PermissionGuard permission="USER_DELETE">
            <Popconfirm
              title="Are you sure you want to delete this user?"
              onConfirm={() => handleDeleteUser(record.guuid)}
              okText="Yes"
              cancelText="No"
            >
              <Button type="text" danger icon={<DeleteOutlined />} />
            </Popconfirm>
          </PermissionGuard>
        </Space>
      ),
    },
  ];

  return (
    <PermissionGuard role="ADMIN" fallback={
      <div style={{ padding: 24, textAlign: 'center' }}>
        <Title level={3}>Access Denied</Title>
        <Text>You don't have permission to access user management.</Text>
      </div>
    }>
      <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 24 }}>
        <Card>
          <Row gutter={[16, 16]} align="middle">
            <Col span={6}>
              <Title level={3} style={{ margin: 0 }}>
                User Management
              </Title>
            </Col>
            <Col span={6}>
              <Input.Search
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onSearch={() => setPage(0)}
              />
            </Col>
            <Col span={4}>
              <Select
                placeholder="Filter by role"
                value={roleFilter}
                onChange={setRoleFilter}
                allowClear
                style={{ width: '100%' }}
                loading={rolesLoading}
              >
                {rolesData?.data?.content?.map((role: any) => (
                  <Option key={role.id} value={role.name}>
                    {role.name}
                  </Option>
                ))}
              </Select>
            </Col>
            <Col span={4}>
              <Select
                placeholder="Filter by status"
                value={statusFilter}
                onChange={setStatusFilter}
                allowClear
                style={{ width: '100%' }}
              >
                <Option value={true}>Active</Option>
                <Option value={false}>Inactive</Option>
              </Select>
            </Col>
            <Col span={4}>
              <Space>
                {/* <PermissionGuard permission="USER_BULK_OPERATIONS">
                  <Button
                    icon={<UploadOutlined />}
                    onClick={() => setImportModalVisible(true)}
                  >
                    Import Users
                  </Button>
                </PermissionGuard> */}
                <PermissionGuard permission="USER_CREATE">
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={handleCreateUser}
                  >
                    Add User
                  </Button>
                </PermissionGuard>
              </Space>
            </Col>
          </Row>
        </Card>
      </div>

      <Card>
        <Table
          columns={columns}
          dataSource={usersData?.data?.content || []}
          loading={isLoading}
          pagination={{
            current: page + 1,
            pageSize: size,
            total: usersData?.data?.page?.totalElements || 0,
            onChange: (newPage, newSize) => {
              setPage(newPage - 1);
              setSize(newSize || 10);
            },
            showSizeChanger: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} users`,
          }}
          rowKey="guuid"
        />
      </Card>

      {/* User Modal */}
      <Modal
        title={
          modalMode === 'create' ? 'Create User' :
          modalMode === 'edit' ? 'Edit User' : 'User Details'
        }
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={modalMode === 'view' ? [
          <Button key="close" onClick={() => setModalVisible(false)}>
            Close
          </Button>
        ] : [
          <Button key="cancel" onClick={() => setModalVisible(false)}>
            Cancel
          </Button>,
          <Button key="submit" type="primary" onClick={() => form.submit()}>
            {modalMode === 'create' ? 'Create' : 'Update'}
          </Button>
        ]}
        width={modalMode === 'view' ? 800 : 600}
      >
        {modalMode === 'view' ? (
          <div>
            {selectedUserData && (
              <div>
                <Row gutter={16} style={{ marginBottom: '24px' }}>
                  <Col span={8}>
                    <Statistic
                      title="Tasks Assigned"
                      value={userStats?.tasksAssigned || 0}
                    />
                  </Col>
                  <Col span={8}>
                    <Statistic
                      title="Tasks Completed"
                      value={userStats?.tasksCompleted || 0}
                    />
                  </Col>
                  <Col span={8}>
                    <Statistic
                      title="Projects"
                      value={userStats?.projectsInvolved || 0}
                    />
                  </Col>
                </Row>

                <Title level={5}>Recent Activity</Title>
                {userActivity?.content?.map((activity: any) => (
                  <div key={activity.id} style={{ marginBottom: '8px', padding: '8px', backgroundColor: '#f5f5f5', borderRadius: '4px' }}>
                    <Text strong>{activity.action}</Text>
                    <br />
                    <Text type="secondary">{activity.description}</Text>
                    <br />
                    <Text type="secondary" style={{ fontSize: '12px' }}>
                      {dayjs(activity.timestamp).format('MMM DD, YYYY HH:mm')}
                    </Text>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <Form
            form={form}
            layout="vertical"
            onFinish={handleModalSubmit}
            initialValues={modalMode === 'edit' ? selectedUserData : {}}
          >
            <Form.Item
              name="name"
              label="Full Name"
              rules={[{ required: true, message: 'Please enter full name' }]}
            >
              <Input />
            </Form.Item>

            <Form.Item
              name="username"
              label="Username"
              rules={[{ required: true, message: 'Please enter username' }]}
            >
              <Input />
            </Form.Item>

            <Form.Item
              name="email"
              label="Email"
              rules={[
                { required: true, message: 'Please enter email' },
                { type: 'email', message: 'Please enter valid email' }
              ]}
            >
              <Input />
            </Form.Item>

            {modalMode === 'create' && (
              <Form.Item
                name="password"
                label="Password"
                rules={[{ required: true, message: 'Please enter password' }]}
              >
                <Input.Password />
              </Form.Item>
            )}

            <Form.Item
              name="role"
              label="Role"
              rules={[{ required: true, message: 'Please select role' }]}
            >
              <Select loading={rolesLoading}>
                {rolesData?.data?.content?.map((role: any) => (
                  <Option key={role.id} value={role.name}>
                    {role.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item name="active" label="Active" valuePropName="checked">
              <Switch />
            </Form.Item>
          </Form>
        )}
      </Modal>

      {/* Bulk Import Modal */}
      <Modal
        title="Bulk Import Users"
        open={importModalVisible}
        onCancel={() => setImportModalVisible(false)}
        footer={null}
      >
        <Upload
          accept=".csv,.xlsx"
          beforeUpload={(file) => {
            handleBulkImport(file);
            return false;
          }}
          showUploadList={false}
        >
          <Button icon={<UploadOutlined />} size="large" block>
            Upload CSV or Excel File
          </Button>
        </Upload>
        
        <div style={{ marginTop: '16px', padding: '16px', backgroundColor: '#f5f5f5', borderRadius: '4px' }}>
          <Text type="secondary">
            Upload a CSV or Excel file with columns: name, username, email, password, role
          </Text>
        </div>
      </Modal>
      </div>
    </PermissionGuard>
  );
};

export default UserManagementPage;
