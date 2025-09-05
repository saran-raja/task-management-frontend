import React, { useEffect } from 'react';
import { Modal, Form, Input, Button, Select, message, Space, Typography } from 'antd';
import { UserOutlined, MailOutlined, UserAddOutlined } from '@ant-design/icons';
import { useUpdateUserMutation, useGetUserByIdQuery } from '../../services/userService';
import { Role } from '../../services/rolesApi';

const { Text } = Typography;

interface EditUserModalProps {
  visible: boolean;
  onCancel: () => void;
  userId: string | null;
  onSuccess: () => void;
}

const EditUserModal: React.FC<EditUserModalProps> = ({
  visible,
  onCancel,
  userId,
  onSuccess,
}) => {
  const [form] = Form.useForm();
  
  // Fetch user data
  const { data: user, isLoading, isError } = useGetUserByIdQuery(
    { id: userId || '' },
    { skip: !userId }
  );

  const [updateUser, { isLoading: isUpdating }] = useUpdateUserMutation();

  // Set form initial values when user data is loaded
  useEffect(() => {
    if (visible && user) {
      form.setFieldsValue({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        username: user.username,
        status: user.status || 'ACTIVE',
      });
    }
  }, [user, visible, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      await updateUser({
        id: userId!,
        user: {
          firstName: values.firstName,
          lastName: values.lastName,
          email: values.email,
          status: values.status,
        },
      }).unwrap();

      message.success('User updated successfully');
      onSuccess();
      handleCancel();
    } catch (error) {
      console.error('Error updating user:', error);
      message.error('Failed to update user. Please try again.');
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onCancel();
  };

  return (
    <Modal
      title={
        <Space>
          <UserOutlined />
          <span>Edit User</span>
        </Space>
      }
      open={visible}
      onCancel={handleCancel}
      footer={[
        <Button key="cancel" onClick={handleCancel}>
          Cancel
        </Button>,
        <Button
          key="submit"
          type="primary"
          loading={isUpdating}
          onClick={handleSubmit}
        >
          Update User
        </Button>,
      ]}
      destroyOnClose
    >
      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '20px' }}>
          <div className="ant-spin ant-spin-lg" />
          <div style={{ marginTop: 16 }}>Loading user data...</div>
        </div>
      ) : isError ? (
        <div style={{ textAlign: 'center', padding: '20px' }}>
          <Text type="danger">Failed to load user data</Text>
        </div>
      ) : (
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            status: 'ACTIVE',
          }}
        >
          <Form.Item
            label="First Name"
            name="firstName"
            rules={[
              { required: true, message: 'Please enter first name' },
              { min: 2, message: 'First name must be at least 2 characters' },
            ]}
          >
            <Input 
              placeholder="Enter first name" 
              prefix={<UserOutlined />} 
            />
          </Form.Item>

          <Form.Item
            label="Last Name"
            name="lastName"
            rules={[
              { required: true, message: 'Please enter last name' },
              { min: 2, message: 'Last name must be at least 2 characters' },
            ]}
          >
            <Input 
              placeholder="Enter last name" 
              prefix={<UserOutlined />} 
            />
          </Form.Item>

          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: 'Please enter email' },
              { type: 'email', message: 'Please enter a valid email' },
            ]}
          >
            <Input 
              placeholder="Enter email" 
              prefix={<MailOutlined />} 
              type="email"
            />
          </Form.Item>

          <Form.Item
            label="Status"
            name="status"
            rules={[{ required: true, message: 'Please select status' }]}
          >
            <Select placeholder="Select status">
              <Select.Option value="ACTIVE">Active</Select.Option>
              <Select.Option value="INACTIVE">Inactive</Select.Option>
              <Select.Option value="PENDING">Pending</Select.Option>
              <Select.Option value="SUSPENDED">Suspended</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      )}
    </Modal>
  );
};

export default EditUserModal;
