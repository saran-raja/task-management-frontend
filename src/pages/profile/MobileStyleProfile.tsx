import React, { useState } from 'react';
import { Card, Avatar, Button, Typography, Descriptions, Tag, Space, Spin, Alert, Row, Col } from 'antd';
import { 
  UserOutlined, 
  EditOutlined, 
  LogoutOutlined, 
  MailOutlined, 
  CalendarOutlined,
  TeamOutlined,
  SafetyOutlined,
  ClockCircleOutlined
} from '@ant-design/icons';
import { useGetCurrentUserQuery } from '../../services/userService';
import { useAppSelector, useAppDispatch } from '../../redux/hooks';
import { logout } from '../../redux/slices/authSlice';

const { Title, Text } = Typography;

const MobileStyleProfile: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const { data: currentUserData, isLoading, error, refetch } = useGetCurrentUserQuery();
  const { user } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();

  const handleLogout = async () => {
    setLoading(true);
    try {
      dispatch(logout());
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    refetch();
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

  if (error) {
    return (
      <div style={{ padding: '16px', background: '#f8fafc', minHeight: '100vh' }}>
        <Alert
          message="Failed to load profile"
          description="There was an error loading your profile information. Please try again."
          type="error"
          showIcon
          action={
            <Button size="small" onClick={handleRetry}>
              Retry
            </Button>
          }
          style={{ marginBottom: '16px', borderRadius: '8px' }}
        />
      </div>
    );
  }

  const userData = currentUserData?.user || user;
  const roles = currentUserData?.roles || userData?.roles || [];
  const permissions = currentUserData?.permissions || [];

  const userInitials = userData?.firstName && userData?.lastName 
    ? `${userData.firstName[0]}${userData.lastName[0]}`.toUpperCase()
    : userData?.username?.[0]?.toUpperCase() || 'U';

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Not available';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatDateTime = (dateString: string) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div style={{ padding: '16px', background: '#f8fafc', minHeight: '100vh' }}>
      {/* Profile Header Card */}
      <Card 
        style={{ 
          marginBottom: '16px', 
          borderRadius: '16px',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          border: 'none',
          color: 'white'
        }}
        bodyStyle={{ padding: '24px', textAlign: 'center' }}
      >
        <Avatar 
          size={80} 
          src={user?.avatarUrl}
          style={{ 
            backgroundColor: 'rgba(255,255,255,0.2)',
            marginBottom: '16px',
            border: '3px solid rgba(255,255,255,0.3)'
          }}
        >
          {userInitials}
        </Avatar>
        <Title level={3} style={{ color: 'white', margin: '0 0 8px 0' }}>
          {user?.firstName && user?.lastName 
            ? `${user.firstName} ${user.lastName}` 
            : user?.username || 'Unknown User'
          }
        </Title>
        <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: '14px' }}>
          {user?.email || 'No email provided'}
        </Text>
        <div style={{ marginTop: '16px' }}>
          <Space>
            <Button 
              type="text" 
              icon={<EditOutlined />} 
              style={{ 
                color: 'white', 
                border: '1px solid rgba(255,255,255,0.3)',
                borderRadius: '20px'
              }}
            >
              Edit Profile
            </Button>
            <Button 
              type="text" 
              icon={<LogoutOutlined />} 
              loading={loading}
              onClick={handleLogout}
              style={{ 
                color: 'white', 
                border: '1px solid rgba(255,255,255,0.3)',
                borderRadius: '20px'
              }}
            >
              Logout
            </Button>
          </Space>
        </div>
      </Card>

      {/* Basic Information */}
      <Card 
        title={
          <Space>
            <UserOutlined style={{ color: '#1890ff' }} />
            <span>Basic Information</span>
          </Space>
        }
        style={{ marginBottom: '16px', borderRadius: '12px' }}
        bodyStyle={{ padding: '16px' }}
      >
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12}>
            <div style={{ marginBottom: '12px' }}>
              <Text strong style={{ fontSize: '12px', color: '#8c8c8c', display: 'block' }}>
                USERNAME
              </Text>
              <Text style={{ fontSize: '14px' }}>
                {user?.username || 'Not provided'}
              </Text>
            </div>
          </Col>
          <Col xs={24} sm={12}>
            <div style={{ marginBottom: '12px' }}>
              <Text strong style={{ fontSize: '12px', color: '#8c8c8c', display: 'block' }}>
                EMAIL
              </Text>
              <Space>
                <MailOutlined style={{ color: '#8c8c8c', fontSize: '12px' }} />
                <Text style={{ fontSize: '14px' }}>
                  {user?.email || 'Not provided'}
                </Text>
              </Space>
            </div>
          </Col>
          <Col xs={24} sm={12}>
            <div style={{ marginBottom: '12px' }}>
              <Text strong style={{ fontSize: '12px', color: '#8c8c8c', display: 'block' }}>
                FIRST NAME
              </Text>
              <Text style={{ fontSize: '14px' }}>
                {user?.firstName || 'Not provided'}
              </Text>
            </div>
          </Col>
          <Col xs={24} sm={12}>
            <div style={{ marginBottom: '12px' }}>
              <Text strong style={{ fontSize: '12px', color: '#8c8c8c', display: 'block' }}>
                LAST NAME
              </Text>
              <Text style={{ fontSize: '14px' }}>
                {user?.lastName || 'Not provided'}
              </Text>
            </div>
          </Col>
        </Row>
      </Card>

      {/* Roles & Permissions */}
      <Card 
        title={
          <Space>
            <SafetyOutlined style={{ color: '#52c41a' }} />
            <span>Roles & Permissions</span>
          </Space>
        }
        style={{ marginBottom: '16px', borderRadius: '12px' }}
        bodyStyle={{ padding: '16px' }}
      >
        <div style={{ marginBottom: '16px' }}>
          <Text strong style={{ fontSize: '12px', color: '#8c8c8c', display: 'block', marginBottom: '8px' }}>
            ASSIGNED ROLES
          </Text>
          {roles.length > 0 ? (
            <Space wrap>
              {roles.map((role: any) => (
                <Tag 
                  key={role.id} 
                  color="blue"
                  style={{ borderRadius: '12px', padding: '4px 12px' }}
                >
                  <TeamOutlined style={{ marginRight: '4px' }} />
                  {role.name}
                </Tag>
              ))}
            </Space>
          ) : (
            <Text style={{ color: '#8c8c8c', fontSize: '14px' }}>No roles assigned</Text>
          )}
        </div>

        <div>
          <Text strong style={{ fontSize: '12px', color: '#8c8c8c', display: 'block', marginBottom: '8px' }}>
            PERMISSIONS ({permissions.length})
          </Text>
          {permissions.length > 0 ? (
            <div style={{ 
              maxHeight: '120px', 
              overflowY: 'auto',
              background: '#fafafa',
              borderRadius: '8px',
              padding: '8px'
            }}>
              <Space wrap>
                {permissions.map((permission: any) => (
                  <Tag 
                    key={permission.id} 
                    color="green"
                    style={{ 
                      borderRadius: '8px', 
                      fontSize: '11px',
                      margin: '2px'
                    }}
                  >
                    {permission.name}
                  </Tag>
                ))}
              </Space>
            </div>
          ) : (
            <Text style={{ color: '#8c8c8c', fontSize: '14px' }}>No permissions assigned</Text>
          )}
        </div>
      </Card>

      {/* Account Information */}
      <Card 
        title={
          <Space>
            <ClockCircleOutlined style={{ color: '#fa8c16' }} />
            <span>Account Information</span>
          </Space>
        }
        style={{ marginBottom: '16px', borderRadius: '12px' }}
        bodyStyle={{ padding: '16px' }}
      >
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12}>
            <div style={{ marginBottom: '12px' }}>
              <Text strong style={{ fontSize: '12px', color: '#8c8c8c', display: 'block' }}>
                ACCOUNT CREATED
              </Text>
              <Space>
                <CalendarOutlined style={{ color: '#8c8c8c', fontSize: '12px' }} />
                <Text style={{ fontSize: '14px', color: '#8c8c8c' }}>
                  {formatDate(userData?.createdDate)}
                </Text>
              </Space>
            </div>
          </Col>
          <Col xs={24} sm={12}>
            <div style={{ marginBottom: '12px' }}>
              <Text strong style={{ fontSize: '12px', color: '#8c8c8c', display: 'block' }}>
                LAST LOGIN
              </Text>
              <Space>
                <ClockCircleOutlined style={{ color: '#8c8c8c', fontSize: '12px' }} />
                <Text style={{ fontSize: '14px', color: '#8c8c8c' }}>
                  {formatDate(userData?.lastLogin)}
                </Text>
              </Space>
            </div>
          </Col>
          <Col xs={24}>
            <div style={{ marginBottom: '12px' }}>
              <Text 
                style={{ fontSize: '14px', color: '#8c8c8c', fontFamily: 'monospace' }}
                copyable
              >
                {userData?.guuid || 'N/A'}
              </Text>
            </div>
          </Col>
        </Row>
      </Card>

      {/* Account Status */}
      <Card 
        style={{ marginBottom: '16px', borderRadius: '12px' }}
        bodyStyle={{ padding: '16px', textAlign: 'center' }}
      >
        <Space direction="vertical" size="small">
          <div style={{
            padding: '8px 16px',
            background: user?.enabled ? '#f6ffed' : '#fff2f0',
            border: `1px solid ${user?.enabled ? '#b7eb8f' : '#ffb3b3'}`,
            borderRadius: '20px',
            display: 'inline-block'
          }}>
            <Text style={{ 
              color: user?.enabled ? '#52c41a' : '#ff4d4f',
              fontSize: '12px',
              fontWeight: 'bold'
            }}>
              {user?.enabled ? '● ACTIVE ACCOUNT' : '● INACTIVE ACCOUNT'}
            </Text>
          </div>
          <Text style={{ fontSize: '12px', color: '#8c8c8c' }}>
            Account status is {user?.enabled ? 'active and verified' : 'inactive or pending verification'}
          </Text>
        </Space>
      </Card>
    </div>
  );
};

export default MobileStyleProfile;
