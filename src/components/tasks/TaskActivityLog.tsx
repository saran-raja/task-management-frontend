import React, { useState, useEffect } from 'react';
import { Timeline, Avatar, Typography, Space, Tag, Button, Card, Divider } from 'antd';
import { 
  UserOutlined, 
  EditOutlined, 
  CheckCircleOutlined, 
  ClockCircleOutlined,
  FileTextOutlined,
  UserAddOutlined,
  UserDeleteOutlined,
  PaperClipOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import styled from 'styled-components';

dayjs.extend(relativeTime);

const { Text, Paragraph } = Typography;

const ActivityContainer = styled.div`
  .ant-timeline {
    padding: 16px 0;
  }
  
  .activity-item {
    .ant-timeline-item-content {
      margin-left: 16px;
    }
  }
  
  .activity-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
  }
  
  .activity-user {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  
  .activity-content {
    background: #fafafa;
    padding: 12px;
    border-radius: 6px;
    margin-top: 8px;
  }
  
  .activity-changes {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin-top: 8px;
  }
  
  .change-item {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 12px;
  }
`;

interface ActivityItem {
  id: string;
  type: 'comment' | 'status_change' | 'assignee_change' | 'edit' | 'attachment' | 'created';
  user: {
    guuid: string;
    firstName: string;
    lastName: string;
    username: string;
    avatarUrl?: string | null;
  };
  timestamp: string;
  content?: string;
  changes?: Array<{
    field: string;
    oldValue: any;
    newValue: any;
  }>;
  metadata?: Record<string, any>;
}

interface TaskActivityLogProps {
  activities: ActivityItem[];
  isLoading?: boolean;
  showLoadMore?: boolean;
  onLoadMore?: () => void;
}

const TaskActivityLog: React.FC<TaskActivityLogProps> = ({
  activities = [],
  isLoading = false,
  showLoadMore = false,
  onLoadMore
}) => {
  const getUserDisplayName = (user: any) => {
    const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim();
    return fullName || user.username || user.email || 'Unknown User';
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'comment':
        return <FileTextOutlined style={{ color: '#1890ff' }} />;
      case 'status_change':
        return <CheckCircleOutlined style={{ color: '#52c41a' }} />;
      case 'assignee_change':
        return <UserAddOutlined style={{ color: '#722ed1' }} />;
      case 'edit':
        return <EditOutlined style={{ color: '#fa8c16' }} />;
      case 'attachment':
        return <PaperClipOutlined style={{ color: '#13c2c2' }} />;
      case 'created':
        return <ClockCircleOutlined style={{ color: '#52c41a' }} />;
      default:
        return <ClockCircleOutlined style={{ color: '#8c8c8c' }} />;
    }
  };

  const getActivityDescription = (activity: ActivityItem) => {
    const userName = getUserDisplayName(activity.user);
    
    switch (activity.type) {
      case 'comment':
        return `${userName} added a comment`;
      case 'status_change':
        return `${userName} changed the status`;
      case 'assignee_change':
        return `${userName} updated assignees`;
      case 'edit':
        return `${userName} updated the task`;
      case 'attachment':
        return `${userName} added an attachment`;
      case 'created':
        return `${userName} created the task`;
      default:
        return `${userName} performed an action`;
    }
  };

  const renderActivityChanges = (changes: ActivityItem['changes']) => {
    if (!changes || changes.length === 0) return null;

    return (
      <div className="activity-changes">
        {changes.map((change, index) => (
          <div key={index} className="change-item">
            <Text strong>{change.field}:</Text>
            <Text delete type="secondary">{change.oldValue || 'None'}</Text>
            <Text>→</Text>
            <Text type="success">{change.newValue || 'None'}</Text>
          </div>
        ))}
      </div>
    );
  };

  const getStatusColor = (status: string) => {
    switch (status?.toUpperCase()) {
      case 'TODO':
        return 'default';
      case 'IN_PROGRESS':
        return 'processing';
      case 'IN_REVIEW':
        return 'warning';
      case 'DONE':
        return 'success';
      default:
        return 'default';
    }
  };

  const renderActivityContent = (activity: ActivityItem) => {
    return (
      <div>
        <div className="activity-header">
          <div className="activity-user">
            <Avatar
              size="small"
              src={activity.user.avatarUrl}
              icon={<UserOutlined />}
            />
            <Text strong>{getUserDisplayName(activity.user)}</Text>
            <Text type="secondary" style={{ fontSize: '12px' }}>
              {dayjs(activity.timestamp).fromNow()}
            </Text>
          </div>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {dayjs(activity.timestamp).format('MMM D, YYYY h:mm A')}
          </Text>
        </div>

        <Text>{getActivityDescription(activity)}</Text>

        {activity.content && (
          <div className="activity-content">
            <Paragraph style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
              {activity.content}
            </Paragraph>
          </div>
        )}

        {activity.changes && renderActivityChanges(activity.changes)}

        {activity.type === 'status_change' && activity.changes?.[0] && (
          <Space style={{ marginTop: 8 }}>
            <Tag color={getStatusColor(activity.changes[0].oldValue)}>
              {activity.changes[0].oldValue}
            </Tag>
            <Text>→</Text>
            <Tag color={getStatusColor(activity.changes[0].newValue)}>
              {activity.changes[0].newValue}
            </Tag>
          </Space>
        )}
      </div>
    );
  };

  if (activities.length === 0 && !isLoading) {
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: '40px 20px' }}>
          <ClockCircleOutlined style={{ fontSize: 48, color: '#d9d9d9', marginBottom: 16 }} />
          <Text type="secondary">No activity yet</Text>
        </div>
      </Card>
    );
  }

  return (
    <ActivityContainer>
      <Timeline>
        {activities.map((activity, index) => (
          <Timeline.Item
            key={activity.id || index}
            dot={getActivityIcon(activity.type)}
            className="activity-item"
          >
            {renderActivityContent(activity)}
          </Timeline.Item>
        ))}
        
        {isLoading && (
          <Timeline.Item
            dot={<ClockCircleOutlined spin />}
            className="activity-item"
          >
            <Text type="secondary">Loading more activities...</Text>
          </Timeline.Item>
        )}
      </Timeline>

      {showLoadMore && !isLoading && (
        <>
          <Divider />
          <div style={{ textAlign: 'center' }}>
            <Button type="link" onClick={onLoadMore}>
              Load more activities
            </Button>
          </div>
        </>
      )}
    </ActivityContainer>
  );
};

export default TaskActivityLog;
