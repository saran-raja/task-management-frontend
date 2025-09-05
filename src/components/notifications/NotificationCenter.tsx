import React, { useState } from 'react';
import {
  Badge,
  Button,
  Card,
  Dropdown,
  Empty,
  List,
  Popover,
  Space,
  Switch,
  Typography,
  Tag,
  Avatar,
  Divider,
  Spin,
} from 'antd';
import {
  BellOutlined,
  SettingOutlined,
  DeleteOutlined,
  CheckOutlined,
  ProjectOutlined,
  TeamOutlined,
  UserOutlined,
  CommentOutlined,
} from '@ant-design/icons';
import {
  useGetNotificationsQuery,
  useGetUnreadNotificationCountQuery,
  useMarkNotificationAsReadMutation,
  useMarkAllNotificationsAsReadMutation,
  useDeleteNotificationMutation,
  useGetNotificationPreferencesQuery,
  useUpdateNotificationPreferencesMutation,
} from '../../services/notificationService';
// Using dayjs for date formatting instead of date-fns
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

const { Text, Title } = Typography;

// Initialize dayjs plugin
dayjs.extend(relativeTime);

const NotificationCenter: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const { data: notifications = [], isLoading } = useGetNotificationsQuery({ limit: 20 });
  const { data: unreadCount } = useGetUnreadNotificationCountQuery();
  const { data: preferences } = useGetNotificationPreferencesQuery();

  const [markAsRead] = useMarkNotificationAsReadMutation();
  const [markAllAsRead] = useMarkAllNotificationsAsReadMutation();
  const [deleteNotification] = useDeleteNotificationMutation();
  const [updatePreferences] = useUpdateNotificationPreferencesMutation();

  const getNotificationIcon = (type: string, entityType?: string, message?: string) => {
    // Check if it's a comment notification by message content
    if (type === 'TASK' && entityType === 'TASK' && message?.includes('commented')) {
      return <CommentOutlined />;
    }
    if (entityType === 'TASK') return <CheckOutlined />;
    if (entityType === 'PROJECT') return <ProjectOutlined />;
    if (entityType === 'TEAM') return <TeamOutlined />;
    return <UserOutlined />;
  };

  const getNotificationColor = (type: string, message?: string) => {
    // Check if it's a comment notification by message content
    if (type === 'TASK' && message?.includes('commented')) {
      return 'orange';
    }
    switch (type) {
      case 'TASK_ASSIGNED': return 'blue';
      case 'TASK_COMPLETED': return 'green';
      case 'COMMENT_ADDED': return 'orange';
      case 'PROJECT_UPDATED': return 'purple';
      case 'TEAM_INVITATION': return 'cyan';
      case 'TASK': return 'blue';
      default: return 'default';
    }
  };

  const handleNotificationClick = async (notification: any) => {
    if (!notification.isRead) {
      await markAsRead(notification.id);
    }
    // Navigate to related entity if needed
    if (notification.relatedEntityType === 'TASK' && notification.relatedEntityId) {
      // Navigate to task detail page
      window.location.href = `/tasks/${notification.relatedEntityId}`;
    } else if (notification.relatedEntityType === 'PROJECT' && notification.relatedEntityId) {
      // Navigate to project detail page
      window.location.href = `/projects/${notification.relatedEntityId}`;
    }
  };

  const handleMarkAllAsRead = async () => {
    await markAllAsRead();
  };

  const handleDeleteNotification = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await deleteNotification(id);
  };

  const notificationContent = (
    <div style={{ width: 400, maxHeight: 500, overflow: 'auto' }}>
      <div style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title level={5} style={{ margin: 0 }}>Notifications</Title>
          <Space>
            <Button
              type="text"
              size="small"
              icon={<SettingOutlined />}
              onClick={() => setShowSettings(!showSettings)}
            />
            {notifications.some(n => !n.isRead) && (
              <Button
                type="text"
                size="small"
                onClick={handleMarkAllAsRead}
              >
                Mark all read
              </Button>
            )}
          </Space>
        </div>
      </div>

      {showSettings && (
        <div style={{ padding: 16, borderBottom: '1px solid #f0f0f0', backgroundColor: '#fafafa' }}>
          <Title level={5}>Notification Preferences</Title>
          <Space direction="vertical" style={{ width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Text>Email notifications</Text>
              <Switch
                checked={preferences?.emailEnabled}
                onChange={(checked) => updatePreferences({ emailEnabled: checked })}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Text>Push notifications</Text>
              <Switch
                checked={preferences?.pushEnabled}
                onChange={(checked) => updatePreferences({ pushEnabled: checked })}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Text>In-app notifications</Text>
              <Switch
                checked={preferences?.inAppEnabled}
                onChange={(checked) => updatePreferences({ inAppEnabled: checked })}
              />
            </div>
          </Space>
        </div>
      )}

      <div style={{ maxHeight: 400, overflow: 'auto' }}>
        {isLoading ? (
          <div style={{ padding: 20, textAlign: 'center' }}>
            <Spin />
          </div>
        ) : notifications.length === 0 ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="No notifications"
            style={{ padding: 40 }}
          />
        ) : (
          <List
            dataSource={notifications}
            renderItem={(notification) => (
              <List.Item
                style={{
                  padding: '12px 16px',
                  cursor: 'pointer',
                  backgroundColor: notification.isRead ? 'transparent' : '#f6ffed',
                  borderLeft: notification.isRead ? 'none' : '3px solid #52c41a',
                }}
                onClick={() => handleNotificationClick(notification)}
                actions={[
                  <Button
                    type="text"
                    size="small"
                    icon={<DeleteOutlined />}
                    onClick={(e) => handleDeleteNotification(notification.id, e)}
                  />
                ]}
              >
                <List.Item.Meta
                  avatar={
                    <Avatar
                      icon={getNotificationIcon(notification.type, notification.relatedEntityType, notification.message)}
                      style={{ backgroundColor: getNotificationColor(notification.type, notification.message) }}
                    />
                  }
                  title={
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text strong={!notification.isRead}>{notification.title}</Text>
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        {dayjs(notification.createdAt).fromNow()}
                      </Text>
                    </div>
                  }
                  description={
                    <div>
                      <Text type="secondary">{notification.message}</Text>
                      {notification.type && (
                        <Tag
                          color={getNotificationColor(notification.type, notification.message)}
                          style={{ marginTop: 4, fontSize: '10px' }}
                        >
                          {notification.message?.includes('commented') ? 'COMMENT' : notification.type.replace('_', ' ')}
                        </Tag>
                      )}
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        )}
      </div>
    </div>
  );

  return (
    <Popover
      content={notificationContent}
      trigger="click"
      placement="bottomRight"
      open={isOpen}
      onOpenChange={setIsOpen}
      overlayClassName="notification-popover"
    >
      <Badge count={unreadCount?.count || 0} size="small">
        <Button
          type="text"
          icon={<BellOutlined />}
          style={{ border: 'none' }}
        />
      </Badge>
    </Popover>
  );
};

export default NotificationCenter;
