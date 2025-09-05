// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Modal, Form, Select, Button, message, Spin, Typography, Space } from 'antd';
import { useUpdateUserRolesMutation, useGetUserByIdQuery } from '../../services/userManagementService';
import { useGetRolesQuery } from '../../services/api/rolesApi';

interface UserRolesModalProps {
  visible: boolean;
  onCancel: () => void;
  userId: string | null;
  onSuccess: () => void;
}

const { Option } = Select;
const { Text } = Typography;

const UserRolesModal: React.FC<UserRolesModalProps> = ({
  visible,
  onCancel,
  userId,
  onSuccess,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const { data: user, isLoading: userLoading } = useGetUserByIdQuery(
    { id: userId! },
    { skip: !userId }
  );

  const { data: rolesResponse, isLoading: rolesLoading } = useGetRolesQuery({
    page: 0,
    limit: 100
  });

  const [updateUserRoles] = useUpdateUserRolesMutation();

  const availableRoles = rolesResponse?.data?.content || [];

  useEffect(() => {
    if (visible) {
      if (user) {
        // Extract current roles from user data - handle both object and string formats
        const currentRoles = user.roles?.length > 0 
          ? user.roles.map((role: any) => role.id || role)
          : user.role 
            ? [user.role]
            : [];
            
        console.log('Setting initial roles:', currentRoles);
        form.setFieldsValue({
          roles: currentRoles,
        });
      } else if (userId) {
        // If user data is not loaded yet, reset the form
        form.resetFields();
      }
    }
  }, [user, userId, visible, form]);

  const handleSubmit = async () => {
    if (!userId) return;

    try {
      setLoading(true);
      const values = await form.validateFields();
      
      await updateUserRoles({
        id: userId,
        roleIds: values.roles,
      }).unwrap();

      message.success('User roles updated successfully');
      onSuccess();
      onCancel();
    } catch (error: any) {
      console.error('Failed to update user roles:', error);
      message.error(error?.data?.message || 'Failed to update user roles');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onCancel();
  };

  return (
    <Modal
      title="Update User Roles"
      open={visible}
      onCancel={handleCancel}
      footer={[
        <Button key="cancel" onClick={handleCancel}>
          Cancel
        </Button>,
        <Button
          key="submit"
          type="primary"
          loading={loading}
          onClick={handleSubmit}
        >
          Update Roles
        </Button>,
      ]}
      destroyOnClose
    >
      {(userLoading || rolesLoading) ? (
        <div style={{ textAlign: 'center', padding: '20px' }}>
          <Spin size="large" />
          <div style={{ marginTop: 16 }}>Loading user data...</div>
        </div>
      ) : user ? (
        <Form
          form={form}
          layout="vertical"
          initialValues={{ roles: [] }}
        >
          <Form.Item
            label="User"
          >
            <Text strong>{user.firstName} {user.lastName}</Text>
            <div style={{ color: 'rgba(0, 0, 0, 0.45)' }}>@{user.username} • {user.email}</div>
          </Form.Item>
          
          <Form.Item
            name="roles"
            label="Select Roles"
            rules={[{ required: true, message: 'Please select at least one role' }]}
          >
            <Select
              mode="multiple"
              placeholder="Select roles"
              style={{ width: '100%' }}
              loading={rolesLoading}
              optionLabelProp="label"
            >
              {availableRoles.map((role: any) => (
                <Option 
                  key={role.id} 
                  value={role.id}
                  label={role.name}
                >
                  <Space>
                    <span>{role.name}</span>
                    <Text type="secondary" style={{ fontSize: '12px' }}>
                      {role.description}
                    </Text>
                  </Space>
                </Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      ) : (
        <div style={{ textAlign: 'center', padding: '20px' }}>
          <Text type="secondary">No user data available</Text>
        </div>
      )}
    </Modal>
  );
};

export default UserRolesModal;
