// @ts-nocheck
import React, { useEffect, useState } from 'react';
import { Select, Avatar, Spin } from 'antd';
import { UserOutlined } from '@ant-design/icons';
import { useGetUsersQuery } from '../../services/userService';

interface TaskAssigneesProps {
  value?: string[];
  onChange?: (userIds: string[]) => void;
  projectId: string;
}

export const TaskAssignees = ({ value = [], onChange, projectId }: TaskAssigneesProps) => {
  const { data: usersResponse, isLoading } = useGetUsersQuery({
    page: 0,
    size: 100, // Adjust based on your needs
  });

  const users = usersResponse?.content || [];

  return (
    <Select
      mode="multiple"
      placeholder="Assign to team members"
      value={value}
      onChange={onChange}
      optionLabelProp="label"
      loading={isLoading}
      style={{ width: '100%' }}
    >
      {users.map(user => {
        const displayName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username;
        return (
          <Select.Option key={user.guuid} value={user.guuid} label={displayName}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <Avatar 
                size="small" 
                src={user.avatarUrl} 
                icon={<UserOutlined />} 
                style={{ marginRight: 8 }} 
              />
              {displayName}
            </div>
          </Select.Option>
        );
      })}
    </Select>
  );
};
