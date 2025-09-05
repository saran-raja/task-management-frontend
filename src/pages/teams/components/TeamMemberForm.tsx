import React, { useState, useMemo, useEffect } from 'react';
import { Modal, Form, Select, Button, List, Avatar, Tag, Space, Spin, App } from 'antd';
import { UserAddOutlined, UserOutlined, CloseOutlined } from '@ant-design/icons';
import { 
  useAddTeamMemberMutation, 
  useRemoveTeamMemberMutation, 
  useGetTeamByIdQuery,
  TeamMember as TeamMemberType
} from '@/services/teamService';
import { useGetUsersQuery, type User } from '@/services/api/userApi';

// Define role types to match backend
const TeamRole = {
  ADMIN: 'ADMIN',
  MEMBER: 'MEMBER',
  ROLE_ADMIN: 'ROLE_ADMIN'
} as const;

type TeamRoleType = keyof typeof TeamRole;

interface TeamMember extends User {
  role: TeamRoleType;
  userId?: string; // For backward compatibility with TeamMemberType
}

interface TeamMemberFormProps {
  teamId?: string;
  visible: boolean;
  onClose: () => void;
}

const TeamMemberForm: React.FC<TeamMemberFormProps> = ({ teamId, visible, onClose }) => {
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const [isAdding, setIsAdding] = useState(false);
  
  // Fetch team data
  const { 
    data: teamResponse, 
    isFetching: isTeamFetching, 
    refetch 
  } = useGetTeamByIdQuery(teamId || '', { 
    skip: !visible || !teamId,
    refetchOnMountOrArgChange: true
  });
  
  // Extract team data from response
  const team = (teamResponse as any)?.data;
  

  // Fetch all users
  const { 
    data: usersResponse, 
    isFetching: isUsersFetching,
    error: usersError,
    isUninitialized,
    isError,
    isSuccess,
    status,
    refetch: refetchUsers
  } = useGetUsersQuery(
    { 
      page: 0, 
      size: 1000
    },
    {
      refetchOnMountOrArgChange: true,
      pollingInterval: 30000,
      skip: false // Don't skip, fetch all users
    }
  );
  
  // usersResponse is already the unwrapped data with content array
  const usersData = usersResponse;
  


  // Refetch users when the form becomes visible
  useEffect(() => {
    if (visible && teamId && typeof refetchUsers === 'function') {
      // Only call refetch if the query has been started
      if (!isUninitialized) {
        console.log('Refreshing users list');
        refetchUsers();
      }
    }
  }, [visible, teamId, refetchUsers, isUninitialized]);

  // Debug effect to log user data changes
  useEffect(() => {
    console.log('Users query state:', {
      isUninitialized,
      isFetching: isUsersFetching,
      isError,
      isSuccess,
      status,
      usersData,
      usersError
    });
  }, [isUninitialized, isUsersFetching, isError, isSuccess, status, usersData, usersError]);

  // Debug log users data and query state
  useEffect(() => {
    console.group('Users Query State');
    console.log('Status:', status);
    console.log('Is Uninitialized:', isUninitialized);
    console.log('Is Fetching:', isUsersFetching);
    console.log('Is Success:', isSuccess);
    console.log('Is Error:', isError);
    
    if (isSuccess && usersData) {
      console.log('Users data:', usersData);
      console.log('Users content:', usersData.content);
      console.log('Total users:', usersData.content?.length);
    }
    
    if (isError && usersError) {
      console.error('Error fetching users:', usersError);
      if ('status' in usersError) {
        console.error('Error status:', usersError.status);
        console.error('Error data:', usersError.data);
      }
    }
    console.groupEnd();
  }, [usersData, usersError, isUsersFetching, isUninitialized, isError, isSuccess, status]);

  const [addTeamMember] = useAddTeamMemberMutation();
  const [removeTeamMember] = useRemoveTeamMemberMutation();

  // Get list of current team member IDs for filtering
  const currentMemberIds = useMemo<Set<string>>(() => {
    const teamMembers = team?.members || [];
    return new Set(
      teamMembers.map((member: TeamMemberType) => member.userId || member.id).filter(Boolean)
    );
  }, [team?.members]);

  // Filter out users who are already team members
  const availableUsers: User[] = useMemo(() => {
    console.log('=== availableUsers calculation ===');
    console.log('usersData:', usersData);
    console.log('usersData?.content:', usersData?.content);
    console.log('team:', team);
    console.log('team?.members:', team?.members);
    
    // If users data is not loaded, do not show any users as available
    if (!usersData?.content) {
      console.log('No users data available - usersData?.content is falsy');
      return [];
    }
    
    // If team is not loaded yet, show all users (they'll be filtered when team loads)
    const teamMembers = team?.members || [];
    console.log('Team members array:', teamMembers);
    
    
    try {
      const memberIdsArray = Array.from(currentMemberIds);
      console.log('Filtering users - Total users:', usersData.content.length, 'Current members:', memberIdsArray.length);
      
      const filtered = usersData.content
        .map((user: any) => ({
          ...user,
          id: user.guuid || user.id, // Handle both guuid and id formats
          email: user.email || '' // Ensure email is always a string
        }))
        .filter((user: User) => {
          const isMember = memberIdsArray.includes(user.id);
          if (isMember) {
            console.log('Filtering out user (already a member):', user.id, user.email);
          }
          return !isMember;
        });
      
      console.log('Available users after filtering:', filtered.length);
      console.log('Final filtered users:', filtered);
      return filtered;
    } catch (error) {
      console.error('Error filtering users:', error);
      return [];
    }
  }, [usersData, currentMemberIds, team?.members]);

  const handleAddMember = async (values: { userId: string; role: TeamRoleType }) => {
    if (!teamId) {
      console.error('handleAddMember called with undefined teamId', { teamId, values });
      message.error('Team ID is missing');
      return;
    }

    try {
      setIsAdding(true);
      const selectedUser = availableUsers.find((user: User) => user.id === values.userId);
      if (!selectedUser) {
        throw new Error('Selected user not found');
      }

      const payload = {
        teamId,
        userId: selectedUser.id // Backend expects userId in URL path
      };
      
      console.log('Adding team member with payload:', payload);
      console.log('Selected user:', selectedUser);
      
      const response = await addTeamMember(payload).unwrap();
      
      if (response) {
        message.success('Member added successfully');
        form.resetFields();
        // Trigger a refetch of team data to update the UI
        await refetch();
      }
    } catch (error: any) {
      console.error('Error adding team member:', error);
      console.error('Full error object:', JSON.stringify(error, null, 2));
      const errorMessage = error?.data?.message || error?.message || 'Failed to add member';
      message.error(errorMessage);
    } finally {
      setIsAdding(false);
    }
  };

  const handleRemoveMember = async (userId: string | undefined) => {
    if (!teamId) return;
    if (!userId) {
      message.warning('Cannot remove member: User ID is missing.');
      console.warn('Attempted to remove member with undefined userId', { teamId, userId });
      return;
    }

    try {
      await removeTeamMember({ teamId, userId }).unwrap();
      message.success('Member removed successfully');
      await refetch();
    } catch (error) {
      console.error('Error removing team member:', error);
      message.error('Failed to remove member');
    }
  };


  const isLoading = isTeamFetching || (isUsersFetching && !usersData);

  if (isLoading) {
    return (
      <Modal
        title="Add Team Members"
        open={visible}
        onCancel={onClose}
        footer={null}
      >
        <div className="flex flex-col items-center p-8 gap-4">
          <Spin size="large" />
          <span>{!teamId ? 'Loading team information...' : 'Loading users...'}</span>
          {!teamId && (
            <Button type="link" onClick={onClose}>
              Cancel
            </Button>
          )}
        </div>
      </Modal>
    );
  }

  // Show error state if user fetch fails
  if (isError && usersError) {
    return (
      <Modal
        title="Error Loading Users"
        open={visible}
        onCancel={onClose}
        footer={[
          <Button key="close" onClick={onClose}>
            Close
          </Button>,
          <Button 
            key="retry" 
            type="primary" 
            onClick={() => refetchUsers()}
            loading={isUsersFetching}
          >
            Retry
          </Button>
        ]}
      >
        <div className="p-4">
          <div className="text-red-600 mb-4">
            Failed to load users. Please try again.
          </div>
          <div className="text-sm text-gray-500">
            Error details: {JSON.stringify(usersError, null, 2)}
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      title={`Team Members${team ? `: ${team.name}` : ''}`}
      open={visible}
      onCancel={onClose}
      footer={null}
      width={600}
      destroyOnClose
    >
      <div className="space-y-6">
        <Form form={form} onFinish={handleAddMember} layout="vertical">
          <div className="flex gap-2">
            <Form.Item
              name="userId"
              rules={[{ required: true, message: 'Please select a user' }]}
            >
              <Select
                placeholder={
                  isUsersFetching
                    ? 'Loading users...'
                    : availableUsers.length === 0
                    ? 'No users available to add'
                    : 'Select a user'
                }
                showSearch
                optionFilterProp="children"
                filterOption={(input, option) => {
                  if (option?.children) {
                    return String(option.children).toLowerCase().includes(input.toLowerCase());
                  }
                  return false;
                }}
                disabled={isUsersFetching || availableUsers.length === 0}
                // Make sure only one user can be selected at a time
                mode={undefined}
              >
                {availableUsers.map((user) => (
                  <Select.Option key={user.id} value={user.id}>
                    {user.firstName || user.lastName
                      ? `${user.firstName || ''} ${user.lastName || ''}`.trim()
                      : user.email || user.username || user.id}
                  </Select.Option>
                ))}
              </Select>
              {usersError && (
                <div style={{ color: 'red', marginTop: 8 }}>
                  Error loading users. Please try again.
                </div>
              )}
            </Form.Item>
          <Form.Item
            name="role"
            initialValue="MEMBER"
            rules={[{ required: true, message: 'Please select a role' }]}
          >
            <Select style={{ width: 160 }}>
              <Select.Option value={TeamRole.MEMBER}>Member</Select.Option>
              <Select.Option value={TeamRole.ADMIN}>Team Admin</Select.Option>
              <Select.Option value={TeamRole.ROLE_ADMIN}>System Admin</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={isAdding}
              icon={<UserAddOutlined />}
              disabled={availableUsers.length === 0}
            >
              Add
            </Button>
          </Form.Item>
        </div>
      </Form>
      <div>
        <h4 className="text-lg font-medium mb-4">Current Members</h4>
        {team?.members?.length ? (
          <List
            dataSource={team.members}
            renderItem={(member: TeamMemberType) => (
              <List.Item
                actions={[
                  <Button
                    key="remove"
                    type="text"
                    danger
                    icon={<CloseOutlined />}
                    onClick={() => handleRemoveMember(member.userId)}
                    disabled={isAdding}
                  />,
                ]}
              >
                <List.Item.Meta
                  avatar={
                    <Avatar 
                      src={member.avatarUrl} 
                      icon={<UserOutlined />} 
                      style={{ 
                        backgroundColor: 
                          member.role === TeamRole.ADMIN ? '#f56a00' : 
                          member.role === TeamRole.ROLE_ADMIN ? '#722ed1' : '#1890ff' 
                      }}
                    />
                  }
                  title={
                    <Space>
                      {`${member.firstName} ${member.lastName}`}
                      {member.role === TeamRole.ADMIN && <Tag color="orange">Team Admin</Tag>}
                      {member.role === TeamRole.ROLE_ADMIN && <Tag color="purple">System Admin</Tag>}
                    </Space>
                  }
                  description={member.email}
                />
                <Tag 
                  color={
                    member.role === TeamRole.ADMIN ? 'gold' : 
                    member.role === TeamRole.ROLE_ADMIN ? 'purple' : 'blue'
                  }
                >
                  {member.role === TeamRole.ADMIN ? 'Team Admin' : 
                   member.role === TeamRole.ROLE_ADMIN ? 'System Admin' : 'Member'}
                </Tag>
              </List.Item>
            )}
          />
      ) : (
        <div className="text-center text-gray-500 py-4">
          No members in this team yet
        </div>
      )}
    </div>
  </div>
</Modal>
);
}

export default TeamMemberForm;
