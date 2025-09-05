import React, { useState, useEffect } from 'react';
import { Card, List, Avatar, Typography, Button, Badge, Empty, Spin, Tabs, Space, Tag } from 'antd';
import { 
  BellOutlined, 
  FileTextOutlined, 
  TeamOutlined, 
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  DeleteOutlined,
  CheckOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { 
  useGetNotificationsQuery, 
  useMarkNotificationAsReadMutation,
  useMarkAllNotificationsAsReadMutation,
  useDeleteNotificationMutation,
  Notification as ApiNotification
} from '../../services/notificationService';

const { Text, Title } = Typography;
const { TabPane } = Tabs;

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

const NotificationsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('all');
  const navigate = useNavigate();

  // API hooks
  const { data: notifications = [], isLoading, error, refetch } = useGetNotificationsQuery({});
  const [markAsReadMutation] = useMarkNotificationAsReadMutation();
  const [markAllAsReadMutation] = useMarkAllNotificationsAsReadMutation();
  const [deleteNotificationMutation] = useDeleteNotificationMutation();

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

  const getTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'task': return 'blue';
      case 'team': return 'green';
      case 'system': return 'orange';
      case 'reminder': return 'red';
      default: return 'default';
    }
  };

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
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      await markAsReadMutation(id);
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsReadMutation();
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
    }
  };

  const handleDeleteNotification = async (id: string) => {
    try {
      await deleteNotificationMutation(id);
    } catch (error) {
      console.error('Failed to delete notification:', error);
    }
  };

  const getFilteredNotifications = () => {
    switch (activeTab) {
      case 'unread':
        return notifications.filter(n => !n.isRead);
      case 'task':
        return notifications.filter(n => n.type.toLowerCase() === 'task');
      case 'team':
        return notifications.filter(n => n.type.toLowerCase() === 'team');
      case 'system':
        return notifications.filter(n => n.type.toLowerCase() === 'system');
      default:
        return notifications;
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  if (isLoading) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div style={{ padding: '24px' }}>
      <Card>
        <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title level={2} style={{ margin: 0 }}>
            <BellOutlined style={{ marginRight: '12px' }} />
            Notifications
            {unreadCount > 0 && (
              <Badge count={unreadCount} style={{ marginLeft: '12px' }} />
            )}
          </Title>
          {unreadCount > 0 && (
            <Button type="primary" onClick={handleMarkAllAsRead}>
              Mark all as read
            </Button>
          )}
        </div>

        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab="All" key="all" />
          <TabPane tab={`Unread (${unreadCount})`} key="unread" />
          <TabPane tab="Tasks" key="task" />
          <TabPane tab="Teams" key="team" />
          <TabPane tab="System" key="system" />
        </Tabs>

        {getFilteredNotifications().length > 0 ? (
          <List
            dataSource={getFilteredNotifications()}
            renderItem={(notification: ApiNotification) => (
              <List.Item
                style={{
                  backgroundColor: !notification.isRead ? '#f6ffed' : 'transparent',
                  borderLeft: !notification.isRead ? '3px solid #52c41a' : 'none',
                  padding: '16px',
                  marginBottom: '8px',
                  borderRadius: '6px',
                  cursor: 'pointer'
                }}
                actions={[
                  !notification.isRead && (
                    <Button
                      type="text"
                      icon={<CheckOutlined />}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMarkAsRead(notification.id);
                      }}
                      title="Mark as read"
                    />
                  ),
                  <Button
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteNotification(notification.id);
                    }}
                    title="Delete notification"
                  />
                ].filter(Boolean)}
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
                    <Space>
                      <Text strong={!notification.isRead} style={{ fontSize: '16px' }}>
                        {notification.title}
                      </Text>
                      <Tag color={getTypeColor(notification.type)}>
                        {notification.type.toUpperCase()}
                      </Tag>
                      {!notification.isRead && (
                        <div style={{ 
                          width: '8px', 
                          height: '8px', 
                          backgroundColor: '#52c41a', 
                          borderRadius: '50%' 
                        }} />
                      )}
                    </Space>
                  }
                  description={
                    <div>
                      <Text style={{ fontSize: '14px', display: 'block', marginBottom: '8px' }}>
                        {notification.message}
                      </Text>
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        {formatTimeAgo(notification.createdAt)}
                      </Text>
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        ) : (
          <Empty 
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              activeTab === 'unread' 
                ? "No unread notifications" 
                : "No notifications"
            }
          />
        )}
      </Card>
    </div>
  );
};

export default NotificationsPage;
