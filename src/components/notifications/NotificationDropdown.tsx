import React, { useState } from 'react';
import { Dropdown, List, Avatar, Typography, Button, Badge, Empty, Spin, Tooltip } from 'antd';
import { 
  BellOutlined, 
  FileTextOutlined, 
  TeamOutlined, 
  ClockCircleOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { 
  useGetNotificationsQuery, 
  useMarkNotificationAsReadMutation,
  Notification as ApiNotification
} from '../../services/notificationService';

const { Text, Title } = Typography;

// Helper function to format time ago
const formatTimeAgo = (timestamp: string): string => {
  const now = new Date();
  const time = new Date(timestamp);
  const diffInSeconds = Math.floor((now.getTime() - time.getTime()) / 1000);
  
  if (diffInSeconds < 60) return 'Just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  return `${Math.floor(diffInSeconds / 86400)}d ago`;
};

const NotificationContainer = styled.div`
  width: 350px;
  max-height: 400px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  overflow: hidden;
`;

const NotificationHeader = styled.div`
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fafafa;
`;

const NotificationList = styled(List)`
  max-height: 300px;
  overflow-y: auto;
  
  .ant-list-item {
    padding: 12px 20px;
    border-bottom: 1px solid #f0f0f0;
    cursor: pointer;
    transition: background-color 0.2s;
    
    &:hover {
      background-color: #f5f5f5;
    }
    
    &.unread {
      background-color: #f6ffed;
      border-left: 3px solid #52c41a;
    }
    
    &:last-child {
      border-bottom: none;
    }
  }
  
  .ant-list-item-meta-title {
    margin-bottom: 4px;
    font-size: 14px;
  }
  
  .ant-list-item-meta-description {
    font-size: 13px;
    color: #666;
  }
`;

const NotificationFooter = styled.div`
  padding: 12px 20px;
  border-top: 1px solid #f0f0f0;
  text-align: center;
  background: #fafafa;
`;

interface Notification {
  id: string;
  type: 'task' | 'team' | 'system' | 'reminder';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  avatar?: string;
  actionUrl?: string;
}

const NotificationDropdown: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const navigate = useNavigate();
  const { data: notifications = [], isLoading } = useGetNotificationsQuery({ limit: 5 });
  const [markAsReadMutation] = useMarkNotificationAsReadMutation();

  const handleNotificationClick = async (notification: ApiNotification) => {
    // Mark as read if not already read
    if (!notification.isRead) {
      try {
        await markAsReadMutation(notification.id);
      } catch (error) {
        console.error('Failed to mark notification as read:', error);
      }
    }
    
    // Navigate based on related entity
    if (notification.relatedEntityType && notification.relatedEntityId) {
      switch (notification.relatedEntityType) {
        case 'TASK':
          navigate(`/tasks/${notification.relatedEntityId}`);
          break;
        case 'PROJECT':
          navigate(`/projects/${notification.relatedEntityId}`);
          break;
        case 'TEAM':
          navigate(`/teams/${notification.relatedEntityId}`);
          break;
        default:
          break;
      }
    }
    
    setVisible(false);
  };

  const handleSeeAllClick = () => {
    navigate('/notifications');
    setVisible(false);
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const getNotificationIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'task':
        return <FileTextOutlined style={{ color: '#1890ff' }} />;
      case 'team':
        return <TeamOutlined style={{ color: '#52c41a' }} />;
      case 'system':
        return <ExclamationCircleOutlined style={{ color: '#faad14' }} />;
      case 'reminder':
        return <ClockCircleOutlined style={{ color: '#f5222d' }} />;
      default:
        return <BellOutlined style={{ color: '#8c8c8c' }} />;
    }
  };

  const dropdownContent = (
    <NotificationContainer>
      <NotificationHeader>
        <Title level={5} style={{ margin: 0 }}>
          Notifications
        </Title>
        {unreadCount > 0 && (
          <Badge count={unreadCount} size="small" />
        )}
      </NotificationHeader>
      
      {isLoading ? (
        <div style={{ padding: '40px', textAlign: 'center' }}>
          <Spin />
        </div>
      ) : notifications.length > 0 ? (
        <NotificationList
          dataSource={notifications.slice(0, 5)}
          renderItem={(item: any) => {
            const notification = item as ApiNotification;
            return (
            <List.Item
              className={!notification.isRead ? 'unread' : ''}
              onClick={() => handleNotificationClick(notification)}
            >
              <List.Item.Meta
                avatar={
                  <Avatar 
                    icon={getNotificationIcon(notification.type)}
                    style={{ backgroundColor: 'transparent' }}
                  />
                }
                title={
                  <span style={{ 
                    fontWeight: !notification.isRead ? 600 : 400,
                    color: !notification.isRead ? '#1890ff' : undefined 
                  }}>
                    {notification.title}
                  </span>
                }
                description={
                  <div>
                    <div style={{ marginBottom: '4px' }}>{notification.message}</div>
                    <Text type="secondary" style={{ fontSize: '12px' }}>
                      {formatTimeAgo(notification.createdAt)}
                    </Text>
                  </div>
                }
              />
            </List.Item>
            );
          }}
        />
      ) : (
        <div style={{ padding: '40px', textAlign: 'center' }}>
          <Empty 
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="No notifications"
          />
        </div>
      )}
      
      <NotificationFooter>
        <Button type="link" onClick={handleSeeAllClick}>
          See all notifications
        </Button>
      </NotificationFooter>
    </NotificationContainer>
  );

  return (
    <Tooltip title="Notifications">
      <Dropdown
        overlay={dropdownContent}
        trigger={['click']}
        placement="bottomRight"
        visible={visible}
        onVisibleChange={setVisible}
      >
        <div style={{ cursor: 'pointer' }}>
          <Badge count={unreadCount} size="small">
            <Button 
              type="text" 
              icon={<BellOutlined />} 
              style={{ fontSize: '16px', width: 40, height: 40 }}
            />
          </Badge>
        </div>
      </Dropdown>
    </Tooltip>
  );
};

export default NotificationDropdown;
