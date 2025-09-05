// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { AppButton as Button, AppCard as Card, AppAvatar as Avatar, AppTag as Tag, AppStatistic as Statistic, AppSpin as Spin, AppModal as Modal, AppSelect as Select, AppSpace as Space, AppText as Text } from '../../ui';
import { UserOutlined, PlusOutlined, CloseOutlined } from '@ant-design/icons';
import { useGetUsersQuery } from '../../services/userService';
import { useUpdateTaskAssigneeMutation } from '../../services/taskService';
import styled from 'styled-components';

const { Text } = Typography;
const { Option } = Select;

const AssigneeContainer = styled.div`
  .ant-select {
    width: 100%;
  }
  
  .assignee-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 0;
    border-bottom: 1px solid #f0f0f0;
    
    &:last-child {
      border-bottom: none;
    }
  }
  
  .assignee-info {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  
  .assignee-actions {
    display: flex;
    gap: 4px;
  }
`;

const AssigneeTag = styled(Tag)`
  display: flex;
  align-items: center;
  gap: 4px;
  margin: 2px;
  padding: 4px 8px;
  border-radius: 16px;
  
  .ant-avatar {
    width: 20px;
    height: 20px;
    font-size: 12px;
  }
`;

interface User {
  guuid: string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  avatarUrl?: string | null;
  roles: Array<{ name: string }>;
}

interface TaskAssignmentManagerProps {
  taskId: string;
  currentAssignees: string[];
  onAssigneeChange: (assigneeIds: string[]) => void;
  projectId?: string;
  disabled?: boolean;
}

const TaskAssignmentManager: React.FC<TaskAssignmentManagerProps> = ({
  taskId,
  currentAssignees = [],
  onAssigneeChange,
  projectId,
  disabled = false
}) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<string[]>(currentAssignees);
  const [searchValue, setSearchValue] = useState('');

  const { data: usersResponse, isLoading: isLoadingUsers } = useGetUsersQuery({
    page: 0,
    size: 50,
    search: searchValue
  });

  const [updateTaskAssignee] = useUpdateTaskAssigneeMutation();

  const users = usersResponse?.content || [];

  useEffect(() => {
    setSelectedUsers(currentAssignees);
  }, [currentAssignees]);

  const getUserDisplayName = (user: User) => {
    const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim();
    return fullName || user.username || user.email;
  };

  const handleAssignUser = async (userId: string) => {
    if (currentAssignees.includes(userId)) {
      message.warning('User is already assigned to this task');
      return;
    }

    try {
      await updateTaskAssignee({ id: taskId, assigneeId: userId }).unwrap();
      const newAssignees = [...currentAssignees, userId];
      onAssigneeChange(newAssignees);
      message.success('User assigned successfully');
    } catch (error) {
      message.error('Failed to assign user');
      console.error('Error assigning user:', error);
    }
  };

  const handleUnassignUser = async (userId: string) => {
    try {
      // For unassigning, we might need a different API endpoint
      // For now, we'll update with empty assignee if it's the only one
      if (currentAssignees.length === 1 && currentAssignees[0] === userId) {
        await updateTaskAssignee({ id: taskId, assigneeId: '' }).unwrap();
      }
      
      const newAssignees = currentAssignees.filter(id => id !== userId);
      onAssigneeChange(newAssignees);
      message.success('User unassigned successfully');
    } catch (error) {
      message.error('Failed to unassign user');
      console.error('Error unassigning user:', error);
    }
  };

  const getAssignedUsers = () => {
    return users.filter(user => currentAssignees.includes(user.guuid));
  };

  const getAvailableUsers = () => {
    return users.filter(user => !currentAssignees.includes(user.guuid));
  };

  return (
    <AssigneeContainer>
      {/* Current Assignees Display */}
      <div style={{ marginBottom: 12 }}>
        {currentAssignees.length > 0 ? (
          <Space wrap>
            {getAssignedUsers().map(user => (
              <AssigneeTag
                key={user.guuid}
                closable={!disabled}
                onClose={() => handleUnassignUser(user.guuid)}
              >
                <Avatar
                  size="small"
                  src={user.avatarUrl}
                  icon={<UserOutlined />}
                />
                {getUserDisplayName(user)}
              </AssigneeTag>
            ))}
          </Space>
        ) : (
          <Text type="secondary">No assignees</Text>
        )}
      </div>

      {/* Assign New User */}
      {!disabled && (
        <>
          <Button
            type="dashed"
            icon={<PlusOutlined />}
            onClick={() => setIsModalVisible(true)}
            style={{ width: '100%' }}
          >
            Assign User
          </Button>

          <Modal
            title="Assign Task to User"
            open={isModalVisible}
            onCancel={() => setIsModalVisible(false)}
            footer={null}
            width={500}
          >
            <div style={{ marginBottom: 16 }}>
              <Select
                showSearch
                placeholder="Search for users..."
                style={{ width: '100%' }}
                onSearch={setSearchValue}
                loading={isLoadingUsers}
                filterOption={false}
                notFoundContent={isLoadingUsers ? <Spin size="small" /> : 'No users found'}
              >
                {getAvailableUsers().map(user => (
                  <Option key={user.guuid} value={user.guuid}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Avatar
                        size="small"
                        src={user.avatarUrl}
                        icon={<UserOutlined />}
                      />
                      <div>
                        <div>{getUserDisplayName(user)}</div>
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                          {user.email}
                        </Text>
                      </div>
                    </div>
                  </Option>
                ))}
              </Select>
            </div>

            <List
              size="small"
              header={<div>Available Users</div>}
              dataSource={getAvailableUsers().slice(0, 10)}
              renderItem={user => (
                <List.Item
                  actions={[
                    <Button
                      key="assign"
                      type="link"
                      size="small"
                      onClick={() => {
                        handleAssignUser(user.guuid);
                        setIsModalVisible(false);
                      }}
                    >
                      Assign
                    </Button>
                  ]}
                >
                  <List.Item.Meta
                    avatar={
                      <Avatar
                        src={user.avatarUrl}
                        icon={<UserOutlined />}
                        size="small"
                      />
                    }
                    title={getUserDisplayName(user)}
                    description={
                      <Space>
                        <Text type="secondary">{user.email}</Text>
                        {user.roles?.[0] && (
                          <Tag>{user.roles[0].name}</Tag>
                        )}
                      </Space>
                    }
                  />
                </List.Item>
              )}
            />
          </Modal>
        </>
      )}
    </AssigneeContainer>
  );
};

export default TaskAssignmentManager;
