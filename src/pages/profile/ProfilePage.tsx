import React, { useState, useEffect } from 'react';
import { 
  Form, 
  Input, 
  Button, 
  Upload, 
  Tabs, 
  Switch, 
  List, 
  Typography, 
  Card, 
  Avatar, 
  Space, 
  Divider, 
  Row, 
  Col, 
  Radio,
  Tag,
  Descriptions,
  Progress
} from 'antd';
import { 
  UserOutlined, 
  LockOutlined, 
  UploadOutlined, 
  CheckCircleOutlined,
  BellOutlined,
  MailOutlined,
  NotificationOutlined,
  CheckOutlined,
  CloseOutlined
} from '@ant-design/icons';
import { useAppSelector } from '@/redux/hooks';
import { User as BaseUser, Role } from '@/types/user';

// Create a new type for the profile page that extends the base User type
interface UserProfile {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string;
  permissions?: any[];
  roles?: Role[];
  role?: string;
  status?: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  createdAt?: string;
  createdDate?: string;
  updatedAt?: string;
  lastLogin?: string;
  lastLoginDate?: string;
}



type ProfileFormValues = {
  firstName: string;
  lastName: string;
  email: string;
};

type PasswordFormValues = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

type NotificationPreference = {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  enabled: boolean;
};

type NotificationPreferences = {
  emailNotifications: boolean;
  pushNotifications: boolean;
  taskAssignments: boolean;
  dueDateReminders: boolean;
  weeklyDigest: boolean;
};

const { Title, Text } = Typography;
const { TabPane } = Tabs;

import { useGetUserProfileQuery } from '@/services/api/userApi';

const ProfilePage: React.FC = () => {
  const [form] = Form.useForm<ProfileFormValues>();
  const [passwordForm] = Form.useForm<PasswordFormValues>();
  const [notificationForm] = Form.useForm<NotificationPreferences>();
  const [activeTab, setActiveTab] = useState('profile');
  const [isLoading, setIsLoading] = useState(false);
  const [isPasswordLoading, setIsPasswordLoading] = useState(false);
  const [isNotificationLoading, setIsNotificationLoading] = useState(false);
  const user = useAppSelector((state) => state.auth.user) as UserProfile | null;
  const [isUpdating, setIsUpdating] = useState(false);

  // Calculate profile completion percentage
  const calculateProfileCompletion = () => {
    if (!user) return 0;
    
    const fields = [
      user.firstName,
      user.lastName,
      user.email,
      user.username,
      user.avatarUrl
    ];
    
    const completedFields = fields.filter(field => field && field.trim() !== '').length;
    return Math.round((completedFields / fields.length) * 100);
  };

  const profileCompletion = calculateProfileCompletion();

  // Fetch user profile with roles and permissions
  const { data: profileData, isLoading: profileLoading } = useGetUserProfileQuery({ username: user?.username || '' }, { skip: !user?.username });
  const userProfile = profileData?.data || user;
  
  // Safely get created date with fallback
  const memberSince = user?.createdAt || user?.createdDate || '';
  const lastLoginDate = user?.lastLogin || user?.lastLoginDate;
  
  // Mock update function since we don't have the actual API yet
  const updateUser = async (userId: string, updates: Partial<UserProfile>) => {
    try {
      setIsUpdating(true);
      // TODO: Replace with actual API call
      // await userApi.updateUser(userId, updates);
      // message.success('Profile updated successfully');
      return true;
    } catch (error) {
      // message.error('Failed to update profile');
      return false;
    } finally {
      setIsUpdating(false);
    }
  };
  
  // Safely get created date with fallback
  const createdAt = user?.createdAt || user?.createdDate ? new Date(user.createdAt || user.createdDate || '').toLocaleDateString() : 'N/A';
  const lastLogin = user?.lastLogin || user?.lastLoginDate;

  // Initialize notification preferences
  const [notificationPreferences, setNotificationPreferences] = useState<NotificationPreference[]>([
    {
      id: 'email',
      label: 'Email Notifications',
      description: 'Receive email notifications for important updates',
      icon: <MailOutlined />,
      enabled: true,
    },
    {
      id: 'push',
      label: 'Push Notifications',
      description: 'Receive push notifications on your device',
      icon: <NotificationOutlined />,
      enabled: true,
    },
    {
      id: 'tasks',
      label: 'Task Assignments',
      description: 'Get notified when assigned to new tasks',
      icon: <CheckOutlined />,
      enabled: true,
    },
    {
      id: 'reminders',
      label: 'Due Date Reminders',
      description: 'Receive reminders for upcoming due dates',
      icon: <BellOutlined />,
      enabled: true,
    },
    {
      id: 'digest',
      label: 'Weekly Digest',
      description: 'Get a weekly summary of your activity',
      icon: <BellOutlined />,
      enabled: false,
    },
  ]);

  // Load user preferences when component mounts
  useEffect(() => {
    // TODO: Load notification preferences from API
    // const loadPreferences = async () => {
    //   const prefs = await fetchNotificationPreferences();
    //   setNotificationPreferences(prefs);
    //   notificationForm.setFieldsValue(prefs);
    // };
    // loadPreferences();
  }, []);

  // Initialize form fields when user data is available
  useEffect(() => {
    if (user) {
      form.setFieldsValue({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
      });
    }
  }, [user, form]);

  const onFinishProfile = async (values: ProfileFormValues) => {
    if (!user?.id) return;
    
    try {
      setIsLoading(true);
      await updateUser(user.id, {
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const onFinishPassword = async (values: PasswordFormValues) => {
    if (values.newPassword !== values.confirmPassword) {
      // message.error('New passwords do not match');
      return;
    }
    
    try {
      setIsPasswordLoading(true);
      // TODO: Implement password change API call
      // await changePassword({
      //   currentPassword: values.currentPassword,
      //   newPassword: values.newPassword,
      // });
      // message.success('Password changed successfully');
      passwordForm.resetFields();
    } catch (error) {
      // message.error('Failed to change password');
    } finally {
      setIsPasswordLoading(false);
    }
  };

  const onFinishNotificationPreferences = async (values: NotificationPreferences) => {
    try {
      setIsNotificationLoading(true);
      // TODO: Implement notification preferences update API call
      // await updateNotificationPreferences(values);
      
      // Update local state
      setNotificationPreferences(prev => 
        prev.map(pref => ({
          ...pref,
          enabled: values[pref.id as keyof NotificationPreferences] ?? pref.enabled
        }))
      );
      
      // message.success('Notification preferences updated successfully');
    } catch (error) {
      // message.error('Failed to update notification preferences');
    } finally {
      setIsNotificationLoading(false);
    }
  };

  const handleNotificationToggle = (id: string, checked: boolean) => {
    notificationForm.setFieldsValue({ [id]: checked });
    onFinishNotificationPreferences({
      ...notificationForm.getFieldsValue(),
      [id]: checked
    });
  };

  const uploadProps = {
    name: 'avatar',
    action: '/api/upload', // TODO: Replace with your actual upload endpoint
    headers: {
      authorization: 'authorization-text',
    },
    onChange(info: any) {
      if (info.file.status === 'done') {
        // message.success(`${info.file.name} file uploaded successfully`);
        // TODO: Update user's avatar URL in backend and state
      } else if (info.file.status === 'error') {
        // message.error(`${info.file.name} file upload failed.`);
      }
    },
  };

  return (
    <div style={{ 
      padding: '32px', 
      maxWidth: '1200px', 
      margin: '0 auto',
      background: '#f8fafc',
      minHeight: '100vh'
    }}>
      <div style={{ 
        marginBottom: '32px',
        textAlign: 'center'
      }}>
        <Title level={1} style={{ 
          margin: 0, 
          fontSize: '32px',
          fontWeight: 300,
          color: '#1a1a1a'
        }}>Profile Settings</Title>
      </div>
      
      <Card style={{
        borderRadius: '16px',
        border: 'none',
        boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)',
        overflow: 'hidden'
      }}>
        <Tabs 
          activeKey={activeTab} 
          onChange={setActiveTab}
          tabPosition="top"
          style={{ minHeight: '600px' }}
          tabBarStyle={{
            background: '#f8f9fa',
            margin: 0,
            padding: '0 32px',
            borderBottom: '1px solid #e9ecef'
          }}
        >
          <TabPane tab={
            <span>
              <UserOutlined style={{ marginRight: 8 }} />
              Profile
            </span>
          } key="profile">
            <div style={{ padding: '48px 32px' }}>
              <Row gutter={[48, 48]} align="middle">
                <Col xs={24} lg={8}>
                  <div style={{ 
                    textAlign: 'center',
                    background: 'linear-gradient(135deg, #1f2937 0%, #374151 100%)',
                    borderRadius: '24px',
                    padding: '40px 24px',
                    color: 'white'
                  }}>
                    <Avatar
                      size={100}
                      src={user?.avatarUrl}
                      icon={<UserOutlined />}
                      style={{ 
                        marginBottom: 24,
                        border: '4px solid rgba(255,255,255,0.2)',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
                      }}
                    />
                    <Title level={3} style={{ 
                      margin: '0 0 8px 0', 
                      color: 'white',
                      fontWeight: 500
                    }}>
                      {user?.firstName} {user?.lastName}
                    </Title>
                    <Text style={{ 
                      color: 'rgba(255,255,255,0.8)', 
                      fontSize: '16px',
                      display: 'block',
                      marginBottom: 16
                    }}>
                      System Administrator
                    </Text>
                    <div style={{ marginBottom: 24 }}>
                      <Tag style={{ 
                        background: 'rgba(255,255,255,0.2)', 
                        border: 'none',
                        color: 'white',
                        borderRadius: '20px',
                        padding: '4px 16px',
                        marginRight: 8
                      }}>ADMIN</Tag>
                      <Tag style={{ 
                        background: 'rgba(255,255,255,0.2)', 
                        border: 'none',
                        color: 'white',
                        borderRadius: '20px',
                        padding: '4px 16px'
                      }}>TEAM_MEMBER</Tag>
                    </div>
                    {/* Profile Completion Status */}
                    <div style={{ 
                      background: 'rgba(255,255,255,0.1)',
                      borderRadius: '16px',
                      padding: '20px',
                      marginBottom: '20px'
                    }}>
                      <div style={{ marginBottom: 16, textAlign: 'center' }}>
                        <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: '14px', display: 'block', marginBottom: 8 }}>
                          Profile Completion
                        </Text>
                        <Progress
                          type="circle"
                          percent={profileCompletion}
                          size={80}
                          strokeColor={{
                            '0%': '#10b981',
                            '100%': '#059669',
                          }}
                          trailColor="rgba(255,255,255,0.2)"
                          format={(percent) => (
                            <span style={{ color: 'white', fontSize: '16px', fontWeight: 'bold' }}>
                              {percent}%
                            </span>
                          )}
                        />
                      </div>
                      <div style={{ textAlign: 'center' }}>
                        <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: '12px' }}>
                          {profileCompletion === 100 ? 'Profile Complete!' : 
                           profileCompletion >= 80 ? 'Almost there!' :
                           profileCompletion >= 60 ? 'Good progress!' :
                           'Complete your profile'}
                        </Text>
                      </div>
                    </div>

                    <div style={{ 
                      background: 'rgba(255,255,255,0.1)',
                      borderRadius: '16px',
                      padding: '20px',
                      textAlign: 'left'
                    }}>
                      <div style={{ marginBottom: 12 }}>
                        <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: '14px' }}>Username</Text>
                        <div style={{ color: 'white', fontWeight: 500 }}>{user?.username}</div>
                      </div>
                      <div style={{ marginBottom: 12 }}>
                        <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: '14px' }}>Email</Text>
                        <div style={{ color: 'white', fontWeight: 500 }}>{user?.email}</div>
                      </div>
                      <div style={{ marginBottom: 12 }}>
                        <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: '14px' }}>Member Since</Text>
                        <div style={{ color: 'white', fontWeight: 500 }}>
                          {memberSince ? new Date(memberSince).toLocaleDateString() : 'N/A'}
                        </div>
                      </div>
                      <div>
                        <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: '14px' }}>Last Login</Text>
                        <div style={{ color: 'white', fontWeight: 500 }}>
                          {lastLoginDate ? new Date(lastLoginDate).toLocaleString() : 'N/A'}
                        </div>
                      </div>
                    </div>
                  </div>
                </Col>
                <Col xs={24} lg={16}>
                  <div style={{ 
                    background: 'white',
                    borderRadius: '20px',
                    padding: '40px',
                    height: 'fit-content'
                  }}>
                    <Title level={4} style={{ 
                      marginBottom: '32px',
                      color: '#1a1a1a',
                      fontWeight: 500
                    }}>Edit Profile</Title>
                    
                    <Form
                      form={form}
                      layout="vertical"
                      onFinish={onFinishProfile}
                    >
                      <Row gutter={[24, 24]}>
                        <Col xs={24} md={12}>
                          <Form.Item
                            name="firstName"
                            label={<span style={{ fontWeight: 500, color: '#6b7280' }}>First Name</span>}
                            rules={[{ required: true, message: 'Please enter your first name' }]}
                          >
                            <Input 
                              size="large"
                              style={{ 
                                borderRadius: '12px',
                                border: '2px solid #e5e7eb',
                                padding: '12px 16px'
                              }}
                            />
                          </Form.Item>
                        </Col>
                        <Col xs={24} md={12}>
                          <Form.Item
                            name="lastName"
                            label={<span style={{ fontWeight: 500, color: '#6b7280' }}>Last Name</span>}
                            rules={[{ required: true, message: 'Please enter your last name' }]}
                          >
                            <Input 
                              size="large"
                              style={{ 
                                borderRadius: '12px',
                                border: '2px solid #e5e7eb',
                                padding: '12px 16px'
                              }}
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Form.Item
                        name="email"
                        label={<span style={{ fontWeight: 500, color: '#6b7280' }}>Email Address</span>}
                        rules={[
                          { required: true, message: 'Please enter your email' },
                          { type: 'email', message: 'Please enter a valid email' },
                        ]}
                      >
                        <Input 
                          type="email" 
                          size="large"
                          style={{ 
                            borderRadius: '12px',
                            border: '2px solid #e5e7eb',
                            padding: '12px 16px'
                          }}
                        />
                      </Form.Item>
                      
                      <Form.Item style={{ marginTop: '32px' }}>
                        <Button 
                          type="primary" 
                          htmlType="submit" 
                          loading={isLoading}
                          icon={<CheckCircleOutlined />}
                          size="large"
                          style={{
                            background: 'linear-gradient(135deg, #1f2937 0%, #374151 100%)',
                            border: 'none',
                            borderRadius: '12px',
                            height: '48px',
                            fontWeight: 500,
                            boxShadow: '0 4px 16px rgba(31, 41, 55, 0.3)'
                          }}
                        >
                          Save Changes
                        </Button>
                      </Form.Item>
                    </Form>
                  </div>
                </Col>
              </Row>
            </div>
          </TabPane>
          <TabPane tab={
            <span>
              <LockOutlined style={{ marginRight: 8 }} />
              Change Password
            </span>
          } key="password">
            <div style={{ padding: '48px 32px', display: 'flex', justifyContent: 'center' }}>
              <div style={{ 
                background: 'white',
                borderRadius: '20px',
                padding: '40px',
                width: '100%',
                maxWidth: '500px',
                boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06)'
              }}>
                <Title level={4} style={{ 
                  marginBottom: '32px',
                  color: '#1a1a1a',
                  fontWeight: 500,
                  textAlign: 'center'
                }}>Change Password</Title>
                
                <Form
                  form={passwordForm}
                  layout="vertical"
                  onFinish={onFinishPassword}
                >
                  <Form.Item
                    name="currentPassword"
                    label={<span style={{ fontWeight: 500, color: '#6b7280' }}>Current Password</span>}
                    rules={[{ required: true, message: 'Please enter your current password' }]}
                  >
                    <Input.Password 
                      prefix={<LockOutlined style={{ color: '#9ca3af' }} />}
                      size="large"
                      style={{ 
                        borderRadius: '12px',
                        border: '2px solid #e5e7eb',
                        padding: '12px 16px'
                      }}
                    />
                  </Form.Item>
                  
                  <Form.Item
                    name="newPassword"
                    label={<span style={{ fontWeight: 500, color: '#6b7280' }}>New Password</span>}
                    rules={[{ required: true, message: 'Please enter a new password' }]}
                  >
                    <Input.Password 
                      prefix={<LockOutlined style={{ color: '#9ca3af' }} />}
                      size="large"
                      style={{ 
                        borderRadius: '12px',
                        border: '2px solid #e5e7eb',
                        padding: '12px 16px'
                      }}
                    />
                  </Form.Item>
                  
                  <Form.Item
                    name="confirmPassword"
                    label={<span style={{ fontWeight: 500, color: '#6b7280' }}>Confirm New Password</span>}
                    dependencies={['newPassword']}
                    rules={[
                      { required: true, message: 'Please confirm your new password' },
                      ({ getFieldValue }) => ({
                        validator(_, value) {
                          if (!value || getFieldValue('newPassword') === value) {
                            return Promise.resolve();
                          }
                          return Promise.reject(new Error('The two passwords do not match'));
                        },
                      }),
                    ]}
                  >
                    <Input.Password 
                      prefix={<LockOutlined style={{ color: '#9ca3af' }} />}
                      size="large"
                      style={{ 
                        borderRadius: '12px',
                        border: '2px solid #e5e7eb',
                        padding: '12px 16px'
                      }}
                    />
                  </Form.Item>
                  
                  <Form.Item style={{ marginTop: '32px', textAlign: 'center' }}>
                    <Button 
                      type="primary" 
                      htmlType="submit" 
                      loading={isPasswordLoading}
                      icon={<CheckCircleOutlined />}
                      size="large"
                      style={{
                        background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                        border: 'none',
                        borderRadius: '12px',
                        height: '48px',
                        fontWeight: 500,
                        boxShadow: '0 4px 16px rgba(139, 92, 246, 0.3)',
                        minWidth: '160px'
                      }}
                    >
                      Change Password
                    </Button>
                  </Form.Item>
                </Form>
              </div>
            </div>
          </TabPane>
          
          <TabPane tab={
            <span>
              <BellOutlined style={{ marginRight: 8 }} />
              Notifications
            </span>
          } key="notifications">
            <div style={{ maxWidth: '700px' }}>
              <Title level={4} style={{ marginBottom: '24px' }}>Notification Preferences</Title>
              <Form
                form={notificationForm}
                onFinish={onFinishNotificationPreferences}
                initialValues={{
                  email: true,
                  push: true,
                  tasks: true,
                  reminders: true,
                  digest: false
                }}
              >
                <List
                  itemLayout="horizontal"
                  dataSource={notificationPreferences}
                  renderItem={(item) => (
                    <List.Item
                      actions={[
                        <Form.Item name={item.id} valuePropName="checked" noStyle>
                          <Switch 
                            checked={item.enabled}
                            onChange={(checked) => handleNotificationToggle(item.id, checked)}
                            loading={isNotificationLoading}
                          />
                        </Form.Item>
                      ]}
                    >
                      <List.Item.Meta
                        avatar={
                          <Avatar 
                            icon={item.icon} 
                            style={{ backgroundColor: item.enabled ? '#1890ff' : '#f0f0f0' }}
                          />
                        }
                        title={<Text strong>{item.label}</Text>}
                        description={item.description}
                      />
                    </List.Item>
                  )}
                />
                <div style={{ marginTop: '24px', textAlign: 'right' }}>
                  <Button 
                    type="primary" 
                    loading={isNotificationLoading}
                    onClick={() => notificationForm.submit()}
                  >
                    Save Preferences
                  </Button>
                </div>
              </Form>
              
              <Divider />
              
              <div>
                <Title level={5} style={{ marginBottom: '16px' }}>Notification Settings</Title>
                <Row gutter={[16, 16]}>
                  <Col xs={24} md={12}>
                    <Card size="small" title="Email Notifications" bordered={false}>
                      <Form.Item name="emailFrequency" label="Email me:" style={{ marginBottom: 0 }}>
                        <Radio.Group>
                          <Radio value="immediately">As they come in</Radio>
                          <Radio value="daily">Daily digest</Radio>
                          <Radio value="weekly">Weekly summary</Radio>
                        </Radio.Group>
                      </Form.Item>
                    </Card>
                  </Col>
                  <Col xs={24} md={12}>
                    <Card size="small" title="Desktop Notifications" bordered={false}>
                      <Form.Item name="desktopAlerts" label="Show desktop alerts:" style={{ marginBottom: 0 }}>
                        <Switch defaultChecked />
                      </Form.Item>
                      <Form.Item name="soundAlerts" label="Play sound for notifications:" style={{ marginBottom: 0 }}>
                        <Switch defaultChecked />
                      </Form.Item>
                    </Card>
                  </Col>
                </Row>
              </div>
            </div>
          </TabPane>
        </Tabs>
      </Card>
    </div>
  );
};

export default ProfilePage;
