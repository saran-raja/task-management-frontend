import React, { useState } from 'react';
import {
  Drawer,
  Form,
  Input,
  Button,
  Select,
  Space,
  message,
  Avatar,
  Upload,
  Row,
  Col,
  Divider
} from 'antd';
import {
  UserOutlined,
  MailOutlined,
  LockOutlined,
  CameraOutlined,
  SaveOutlined,
  CloseOutlined
} from '@ant-design/icons';
import { useCreateUserMutation } from '../../services/userService';

const { Option } = Select;

interface CreateUserDrawerProps {
  visible: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

interface CreateUserFormData {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  role: string;
  avatarUrl?: string;
}

const CreateUserDrawer: React.FC<CreateUserDrawerProps> = ({
  visible,
  onClose,
  onSuccess
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string>('');
  
  const [createUser] = useCreateUserMutation();

  const handleSubmit = async (values: CreateUserFormData) => {
    if (values.password !== values.confirmPassword) {
      message.error('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const userData = {
        username: values.username,
        email: values.email,
        password: values.password,
        firstName: values.firstName,
        lastName: values.lastName,
        role: values.role,
        enabled: true,
        avatarUrl: avatarUrl || undefined
      };

      await createUser(userData).unwrap();
      message.success('User created successfully');
      form.resetFields();
      setAvatarUrl('');
      onSuccess?.();
      onClose();
    } catch (error: any) {
      message.error(error?.data?.message || 'Failed to create user');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setAvatarUrl('');
    onClose();
  };

  const handleAvatarChange = (info: any) => {
    if (info.file.status === 'done') {
      setAvatarUrl(info.file.response?.url || '');
    }
  };

  const uploadButton = (
    <div style={{ textAlign: 'center' }}>
      <CameraOutlined style={{ fontSize: 16, color: '#666' }} />
      <div style={{ marginTop: 8, fontSize: '12px', color: '#666' }}>Upload Avatar</div>
    </div>
  );

  return (
    <Drawer
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <UserOutlined style={{ color: '#1890ff' }} />
          <span>Create New User</span>
        </div>
      }
      width={480}
      open={visible}
      onClose={handleCancel}
      destroyOnClose
      extra={
        <Space>
          <Button 
            icon={<CloseOutlined />} 
            onClick={handleCancel}
          >
            Cancel
          </Button>
          <Button
            type="primary"
            icon={<SaveOutlined />}
            loading={loading}
            onClick={() => form.submit()}
          >
            Create User
          </Button>
        </Space>
      }
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        requiredMark={false}
        style={{ paddingTop: 16 }}
      >
        {/* Avatar Upload Section */}
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <Upload
            name="avatar"
            listType="picture-circle"
            className="avatar-uploader"
            showUploadList={false}
            action="/api/upload/avatar"
            onChange={handleAvatarChange}
          >
            {avatarUrl ? (
              <Avatar size={80} src={avatarUrl} />
            ) : (
              <div style={{ width: 80, height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px dashed #d9d9d9', borderRadius: '50%' }}>
                {uploadButton}
              </div>
            )}
          </Upload>
        </div>

        <Divider orientation="left">Basic Information</Divider>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="firstName"
              label="First Name"
              rules={[{ required: true, message: 'Please enter first name' }]}
            >
              <Input 
                prefix={<UserOutlined />}
                placeholder="Enter first name"
                size="large"
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="lastName"
              label="Last Name"
              rules={[{ required: true, message: 'Please enter last name' }]}
            >
              <Input 
                prefix={<UserOutlined />}
                placeholder="Enter last name"
                size="large"
              />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="username"
          label="Username"
          rules={[
            { required: true, message: 'Please enter username' },
            { min: 3, message: 'Username must be at least 3 characters' }
          ]}
        >
          <Input 
            prefix={<UserOutlined />}
            placeholder="Enter username"
            size="large"
          />
        </Form.Item>

        <Form.Item
          name="email"
          label="Email Address"
          rules={[
            { required: true, message: 'Please enter email' },
            { type: 'email', message: 'Please enter a valid email' }
          ]}
        >
          <Input 
            prefix={<MailOutlined />}
            placeholder="Enter email address"
            size="large"
          />
        </Form.Item>

        <Form.Item
          name="role"
          label="Role"
          rules={[{ required: true, message: 'Please select a role' }]}
        >
          <Select 
            placeholder="Select user role"
            size="large"
          >
            <Option value="USER">User</Option>
            <Option value="ADMIN">Administrator</Option>
            <Option value="MANAGER">Manager</Option>
          </Select>
        </Form.Item>

        <Divider orientation="left">Security</Divider>

        <Form.Item
          name="password"
          label="Password"
          rules={[
            { required: true, message: 'Please enter password' },
            { min: 6, message: 'Password must be at least 6 characters' }
          ]}
        >
          <Input.Password 
            prefix={<LockOutlined />}
            placeholder="Enter password"
            size="large"
          />
        </Form.Item>

        <Form.Item
          name="confirmPassword"
          label="Confirm Password"
          rules={[
            { required: true, message: 'Please confirm password' },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('password') === value) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error('Passwords do not match'));
              },
            }),
          ]}
        >
          <Input.Password 
            prefix={<LockOutlined />}
            placeholder="Confirm password"
            size="large"
          />
        </Form.Item>
      </Form>
    </Drawer>
  );
};

export default CreateUserDrawer;
