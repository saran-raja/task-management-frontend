import React, { useState } from 'react';
import { Modal, Form, Select, Button, message, Space, Typography } from 'antd';
import { UserAddOutlined } from '@ant-design/icons';
import { useGetUsersQuery } from '../../services/userService';
import { useAddProjectMemberMutation, useRemoveProjectMemberMutation } from '../../services/projectService';

const { Option } = Select;
const { Text } = Typography;

interface ProjectMemberFormProps {
  visible: boolean;
  projectId: string;
  onCancel: () => void;
  onSuccess: () => void;
}

const ProjectMemberForm: React.FC<ProjectMemberFormProps> = ({
  visible,
  projectId,
  onCancel,
  onSuccess,
}) => {
  const [form] = Form.useForm();
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  // Get users data
  const { data: usersResponse, isLoading: isLoadingUsers } = useGetUsersQuery({ 
    page: 0, 
    size: 1000 
  });
  const usersData = usersResponse?.data?.content || usersResponse?.content || [];

  // Mutations
  const [addProjectMember] = useAddProjectMemberMutation();
  const [removeProjectMember] = useRemoveProjectMemberMutation();

  const handleSubmit = async (values: { userIds: string[]; action: 'add' | 'remove' }) => {
    try {
      setLoading(true);
      
      if (values.action === 'add') {
        for (const userId of values.userIds) {
          await addProjectMember({ projectId, userId }).unwrap();
        }
        message.success(`Added ${values.userIds.length} member(s) to project`);
      } else {
        for (const userId of values.userIds) {
          await removeProjectMember({ projectId, userId }).unwrap();
        }
        message.success(`Removed ${values.userIds.length} member(s) from project`);
      }
      
      form.resetFields();
      setSelectedUsers([]);
      onSuccess();
    } catch (error: any) {
      message.error(error?.data?.message || 'Failed to update project members');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setSelectedUsers([]);
    onCancel();
  };

  return (
    <Modal
      title={
        <Space>
          <UserAddOutlined />
          Manage Project Members
        </Space>
      }
      open={visible}
      onCancel={handleCancel}
      footer={null}
      width={600}
      destroyOnClose
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{ action: 'add' }}
      >
        <Form.Item
          name="action"
          label="Action"
          rules={[{ required: true, message: 'Please select an action' }]}
        >
          <Select placeholder="Select action">
            <Option value="add">Add Members</Option>
            <Option value="remove">Remove Members</Option>
          </Select>
        </Form.Item>

        <Form.Item
          name="userIds"
          label="Select Users"
          rules={[{ required: true, message: 'Please select at least one user' }]}
        >
          <Select
            mode="multiple"
            placeholder="Select users to add/remove"
            loading={isLoadingUsers}
            showSearch
            filterOption={(input, option) =>
              (option?.children as string)?.toLowerCase().includes(input.toLowerCase())
            }
            onChange={setSelectedUsers}
          >
            {usersData.map((user: any) => (
              <Option key={user.guuid} value={user.guuid}>
                {`${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username || user.email}
                <Text type="secondary" style={{ marginLeft: 8, fontSize: '12px' }}>
                  ({user.email})
                </Text>
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
          <Space>
            <Button onClick={handleCancel}>
              Cancel
            </Button>
            <Button 
              type="primary" 
              htmlType="submit" 
              loading={loading}
              disabled={selectedUsers.length === 0}
            >
              {form.getFieldValue('action') === 'add' ? 'Add Members' : 'Remove Members'}
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ProjectMemberForm;
