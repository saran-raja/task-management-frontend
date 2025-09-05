import React, { useState, useEffect } from 'react';
import { Modal, Form, Select, Button, message, List, Avatar, Space, Typography, Tag } from 'antd';
import { UserOutlined, CloseOutlined } from '@ant-design/icons';
import { useAddProjectMemberMutation, useRemoveProjectMemberMutation, useGetProjectByIdQuery } from '../../../services/projectService';
import { useGetUsersQuery } from '../../../services/userService';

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
  onSuccess 
}) => {
  const [form] = Form.useForm();
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { data: project, refetch: refetchProject } = useGetProjectByIdQuery(projectId, {
    skip: !projectId,
  });
  
  const { data: usersData } = useGetUsersQuery({ page: 0, size: 100 });
  const [addMember] = useAddProjectMemberMutation();
  const [removeMember] = useRemoveProjectMemberMutation();

  // Filter out users who are already members
  const availableUsers = usersData?.content?.filter((user: any) => 
    !project?.members?.some((member: any) => member.userId === user.id)
  ) || [];

  const handleAddMember = async () => {
    if (!selectedUser) return;
    
    try {
      setIsSubmitting(true);
      await addMember({ 
        projectId, 
        userId: selectedUser,
        role: 'MEMBER' // Default role
      }).unwrap();
      
      message.success('Member added successfully');
      setSelectedUser(null);
      form.resetFields(['user']);
      refetchProject();
      onSuccess();
    } catch (error: any) {
      console.error('Error adding member:', error);
      message.error(error?.data?.message || 'Failed to add member');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemoveMember = async (userId: string) => {
    try {
      await removeMember({ 
        projectId, 
        userId 
      }).unwrap();
      
      message.success('Member removed successfully');
      refetchProject();
    } catch (error) {
      console.error('Error removing member:', error);
      message.error('Failed to remove member');
    }
  };

  return (
    <Modal
      title="Manage Project Members"
      open={visible}
      onCancel={onCancel}
      footer={null}
      width={600}
      destroyOnClose
    >
      <div style={{ marginBottom: 24 }}>
        <Form form={form} layout="inline" onFinish={handleAddMember}>
          <Form.Item
            name="user"
            style={{ flex: 1, marginRight: 8, minWidth: 250 }}
          >
            <Select
              showSearch
              placeholder="Select a user to add"
              optionFilterProp="children"
              onChange={(value) => setSelectedUser(value as string)}
              filterOption={(input, option) =>
                String(option?.children)?.toLowerCase().includes(input.toLowerCase())
              }
            >
              {availableUsers.map((user: any, index: number) => (
                <Select.Option key={`${user.id}-${index}`} value={user.id}>
                  {`${user.firstName} ${user.lastName} (${user.email})`}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item>
            <Button 
              type="primary" 
              htmlType="submit" 
              loading={isSubmitting}
              disabled={!selectedUser}
            >
              Add Member
            </Button>
          </Form.Item>
        </Form>
      </div>

      <div>
        <Text strong>Current Members ({project?.members?.length || 0})</Text>
        <List
          itemLayout="horizontal"
          dataSource={project?.members || []}
          renderItem={(member: any, index: number) => (
            <List.Item
              key={member.userId || member.id || `member-${index}`}
              actions={[
                <Button 
                  key={`remove-${member.userId || member.id || index}`}
                  type="text" 
                  danger 
                  icon={<CloseOutlined />} 
                  onClick={() => handleRemoveMember(member.userId)}
                  disabled={member.role === 'OWNER'}
                />
              ]}
            >
              <List.Item.Meta
                avatar={
                  <Avatar 
                    icon={<UserOutlined />} 
                    src={member.avatarUrl}
                  />
                }
                title={`${member.firstName} ${member.lastName}`}
                description={
                  <Space>
                    <span>{member.email}</span>
                    <Tag color={member.role === 'OWNER' ? 'gold' : 'blue'}>
                      {member.role}
                    </Tag>
                  </Space>
                }
              />
            </List.Item>
          )}
        />
      </div>

      <div style={{ marginTop: 24, textAlign: 'right' }}>
        <Button onClick={onSuccess}>
          Done
        </Button>
      </div>
    </Modal>
  );
};

export default ProjectMemberForm;
