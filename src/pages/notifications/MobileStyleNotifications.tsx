import React, { useState } from 'react';
import { 
  Card, 
  List, 
  Avatar, 
  Button, 
  Typography, 
  Space, 
  Badge, 
  Empty, 
  Spin, 
  Switch,
  Divider,
  Tag
} from 'antd';
import { 
  BellOutlined, 
  CheckOutlined, 
  DeleteOutlined, 
  SettingOutlined,
  NotificationOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  InfoCircleOutlined,
  CheckCircleOutlined
} from '@ant-design/icons';
import { 
  useGetNotificationsQuery, 
  useGetUnreadNotificationCountQuery,
  useMarkNotificationAsReadMutation,
  useMarkAllNotificationsAsReadMutation,
  useDeleteNotificationMutation
} from '../../services/notificationService';

const { Title, Text } = Typography;

const MobileStyleNotifications: React.FC = () => {
  const [showSettings, setShowSettings] = useState(false);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);

  const { data: notifications = [], isLoading, refetch } = useGetNotificationsQuery({ limit: 50 });
  const { data: unreadCountData } = useGetUnreadNotificationCountQuery();
  const [markAsRead] = useMarkNotificationAsReadMutation();
  const [markAllAsRead] = useMarkAllNotificationsAsReadMutation();
  const [deleteNotification] = useDeleteNotificationMutation();

  const unreadCount = unreadCountData?.count || 0;

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      await markAsRead(notificationId);
      refetch();
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead();
      refetch();
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
    }
  };

  const handleDelete = async (notificationId: string) => {
    try {
      await deleteNotification(notificationId);
      refetch();
    } catch (error) {
      console.error('Failed to delete notification:', error);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'TASK_ASSIGNED':
      case 'TASK_UPDATED':
        return <CheckCircleOutlined style={{ color: '#1890ff' }} />;
      case 'TASK_OVERDUE':
      case 'DEADLINE_REMINDER':
        return <ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />;
      case 'PROJECT_UPDATED':
        return <InfoCircleOutlined style={{ color: '#52c41a' }} />;
      default:
        return <NotificationOutlined style={{ color: '#8c8c8c' }} />;
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'TASK_ASSIGNED':
      case 'TASK_UPDATED':
        return '#1890ff';
      case 'TASK_OVERDUE':
      case 'DEADLINE_REMINDER':
        return '#ff4d4f';
      case 'PROJECT_UPDATED':
        return '#52c41a';
      default:
        return '#8c8c8c';
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const now = new Date();
    const notificationDate = new Date(dateString);
    const diffInMinutes = Math.floor((now.getTime() - notificationDate.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    
    return notificationDate.toLocaleDateString();
  };

  if (isLoading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '400px',
        background: '#f8fafc'
      }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div style={{ background: '#f8fafc', minHeight: '100vh' }}>
      {/* Header */}
      <Card 
        style={{ 
          borderRadius: '0 0 16px 16px',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          border: 'none',
          color: 'white'
        }}
        bodyStyle={{ padding: '20px' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div>
            <Title level={3} style={{ color: 'white', margin: 0 }}>
              Notifications
            </Title>
            <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: '14px' }}>
              {unreadCount > 0 ? `${unreadCount} unread notifications` : 'All caught up!'}
            </Text>
          </div>
          <Badge count={unreadCount} size="small">
            <BellOutlined style={{ fontSize: '24px', color: 'white' }} />
          </Badge>
        </div>
        
        <Space>
          {unreadCount > 0 && (
            <Button 
              type="text" 
              icon={<CheckOutlined />}
              onClick={handleMarkAllAsRead}
              style={{ 
                color: 'white', 
                border: '1px solid rgba(255,255,255,0.3)',
                borderRadius: '20px'
              }}
            >
              Mark All Read
            </Button>
          )}
          <Button 
            type="text" 
            icon={<SettingOutlined />}
            onClick={() => setShowSettings(!showSettings)}
            style={{ 
              color: 'white', 
              border: '1px solid rgba(255,255,255,0.3)',
              borderRadius: '20px'
            }}
          >
            Settings
          </Button>
        </Space>
      </Card>

      <div style={{ padding: '8px 16px' }}>
        {/* Notification Settings */}
        {showSettings && (
          <Card 
            title="Notification Preferences"
            style={{ 
              marginBottom: '16px', 
              borderRadius: '12px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
            }}
            bodyStyle={{ padding: '16px' }}
          >
            <Space direction="vertical" style={{ width: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <Text strong>Email Notifications</Text>
                  <br />
                  <Text style={{ fontSize: '12px', color: '#8c8c8c' }}>
                    Receive notifications via email
                  </Text>
                </div>
                <Switch 
                  checked={emailNotifications} 
                  onChange={setEmailNotifications}
                />
              </div>
              <Divider style={{ margin: '12px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <Text strong>Push Notifications</Text>
                  <br />
                  <Text style={{ fontSize: '12px', color: '#8c8c8c' }}>
                    Receive push notifications in browser
                  </Text>
                </div>
                <Switch 
                  checked={pushNotifications} 
                  onChange={setPushNotifications}
                />
              </div>
            </Space>
          </Card>
        )}

        {/* Notifications List */}
        <Card 
          style={{ 
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
          }}
          bodyStyle={{ padding: '0' }}
        >
          {notifications.length === 0 ? (
            <Empty 
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description="No notifications yet"
              style={{ padding: '40px 20px' }}
            />
          ) : (
            <List
              dataSource={notifications}
              renderItem={(notification: any) => (
                <List.Item
                  style={{
                    padding: '16px 20px',
                    borderBottom: '1px solid #f0f0f0',
                    background: notification.read ? '#ffffff' : '#f6f9ff'
                  }}
                  actions={[
                    <Space key="actions">
                      {!notification.read && (
                        <Button
                          type="text"
                          size="small"
                          icon={<CheckOutlined />}
                          onClick={() => handleMarkAsRead(notification.id)}
                          style={{ color: '#1890ff' }}
                        />
                      )}
                      <Button
                        type="text"
                        size="small"
                        icon={<DeleteOutlined />}
                        onClick={() => handleDelete(notification.id)}
                        style={{ color: '#ff4d4f' }}
                      />
                    </Space>
                  ]}
                >
                  <List.Item.Meta
                    avatar={
                      <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '20px',
                        background: `${getNotificationColor(notification.type)}15`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        {getNotificationIcon(notification.type)}
                      </div>
                    }
                    title={
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Text strong style={{ fontSize: '14px' }}>
                          {notification.title || 'Notification'}
                        </Text>
                        {!notification.read && (
                          <div style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '4px',
                            background: '#1890ff'
                          }} />
                        )}
                      </div>
                    }
                    description={
                      <div>
                        <Text style={{ fontSize: '13px', color: '#595959', display: 'block', marginBottom: '4px' }}>
                          {notification.message || 'No details available'}
                        </Text>
                        <Space size="small">
                          <ClockCircleOutlined style={{ fontSize: '11px', color: '#bfbfbf' }} />
                          <Text style={{ fontSize: '11px', color: '#bfbfbf' }}>
                            {formatTimeAgo(notification.createdAt)}
                          </Text>
                          {notification.type && (
                            <Tag 
                              color={getNotificationColor(notification.type)}
                              style={{ fontSize: '10px', margin: 0 }}
                            >
                              {notification.type.replace('_', ' ')}
                            </Tag>
                          )}
                        </Space>
                      </div>
                    }
                  />
                </List.Item>
              )}
            />
          )}
        </Card>

        {/* Bottom Spacing */}
        <div style={{ height: '32px' }} />
      </div>
    </div>
  );
};

export default MobileStyleNotifications;
