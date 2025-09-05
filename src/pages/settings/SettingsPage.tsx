import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Typography, 
  Tabs, 
  Switch, 
  Form, 
  Input, 
  Button, 
  Select, 
  message, 
  Divider, 
  Space,
  Avatar,
  Upload,
  UploadFile,
  UploadProps,
  Row,
  Col,
  Badge,
  Alert,
  Tooltip,
  Progress,
  List,
  Tag
} from 'antd';
import { 
  UserOutlined,
  MailOutlined,
  BellOutlined,
  GlobalOutlined,
  LockOutlined,
  SunOutlined,
  MoonOutlined,
  CameraOutlined,
  SettingOutlined,
  InfoCircleOutlined,
  KeyOutlined,
  SafetyOutlined,
  HistoryOutlined,
  QrcodeOutlined,
  ExclamationCircleOutlined,
  SafetyCertificateOutlined,
  PictureOutlined
} from '@ant-design/icons';
import useTheme from '../../hooks/useTheme';
import type { UploadChangeParam } from 'antd/es/upload';
import type { RcFile, UploadProps as RcUploadProps } from 'antd/es/upload/interface';

const { Title, Text } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;

type ThemeType = 'light' | 'dark' | 'system';

const SettingsPage: React.FC = () => {
  const { currentTheme, effectiveTheme, isDarkMode, setCurrentTheme: handleThemeChange } = useTheme();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [activeTab, setActiveTab] = useState('account');

  // Load user settings
  useEffect(() => {
    form.setFieldsValue({
      email: 'user@example.com',
      name: 'John Doe',
      language: 'en',
      emailNotifications: true,
      pushNotifications: true,
      theme: currentTheme,
    });
  }, [form, currentTheme]);

  const handleSaveSettings = async (values: any) => {
    setLoading(true);
    try {
      // TODO: Save settings to API
      await new Promise(resolve => setTimeout(resolve, 1000));
      message.success('Settings saved successfully');
    } catch (error) {
      message.error('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  const handleUploadChange: UploadProps['onChange'] = (info: UploadChangeParam<UploadFile>) => {
    let newFileList = [...info.fileList];
    // Limit to 1 file
    newFileList = newFileList.slice(-1);
    setFileList(newFileList);
    
    // TODO: Upload file to server
    if (info.file.status === 'done') {
      message.success(`${info.file.name} file uploaded successfully`);
    } else if (info.file.status === 'error') {
      message.error(`${info.file.name} file upload failed.`);
    }
  };

  const uploadButton = (
    <div>
      <div style={{ marginTop: 8 }}>Upload</div>
    </div>
  );

  const beforeUpload = (file: RcFile) => {
    const isImage = file.type.startsWith('image/');
    if (!isImage) {
      message.error('You can only upload image files!');
    }
    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) {
      message.error('Image must be smaller than 2MB!');
    }
    return isImage && isLt2M;
  };

  return (
    <div style={{ padding: '24px 32px', background: '#f5f5f5', minHeight: '100vh' }}>
      {/* Header */}
      <Card 
        style={{ 
          marginBottom: 24,
          borderRadius: 12,
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}
        bodyStyle={{ padding: '24px 32px' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <Title level={2} style={{ margin: 0, marginBottom: 8 }}>Settings</Title>
            <Text type="secondary" style={{ fontSize: 16 }}>
              Manage your account preferences and security settings
            </Text>
          </div>
          <Badge count={3} size="small">
            <Avatar size={48} icon={<UserOutlined />} />
          </Badge>
        </div>
      </Card>
      
      <Tabs 
        activeKey={activeTab} 
        onChange={setActiveTab}
        type="card"
        size="large"
        style={{ marginTop: '16px' }}
        tabBarStyle={{ 
          background: 'white',
          borderRadius: '12px 12px 0 0',
          margin: 0,
          padding: '0 24px'
        }}
      >
        <TabPane tab={
          <span><UserOutlined /> Account</span>
        } key="account">
          <Card 
            style={{ 
              borderRadius: '0 12px 12px 12px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
            }}
            bodyStyle={{ padding: '32px' }}
          >
            <Row gutter={32}>
              <Col span={8}>
                <div style={{ textAlign: 'center' }}>
                  <Upload
                    name="avatar"
                    listType="picture-card"
                    className="avatar-uploader"
                    showUploadList={false}
                    beforeUpload={beforeUpload}
                    onChange={handleUploadChange}
                    style={{ 
                      width: 120, 
                      height: 120,
                      borderRadius: '50%',
                      overflow: 'hidden'
                    }}
                  >
                    {fileList.length > 0 ? (
                      <img 
                        src={URL.createObjectURL(fileList[0] as any)} 
                        alt="avatar" 
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                      />
                    ) : (
                      <div style={{ 
                        display: 'flex', 
                        flexDirection: 'column', 
                        alignItems: 'center',
                        justifyContent: 'center',
                        height: '100%'
                      }}>
                        <PictureOutlined style={{ fontSize: 24, marginBottom: 8 }} />
                        <Text style={{ fontSize: 12 }}>Upload Photo</Text>
                      </div>
                    )}
                  </Upload>
                  <div style={{ marginTop: 12 }}>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      JPG, PNG up to 2MB
                    </Text>
                  </div>
                  <Progress 
                    percent={85} 
                    size="small" 
                    showInfo={false}
                    style={{ marginTop: 8 }}
                  />
                  <Text type="secondary" style={{ fontSize: 11 }}>
                    Profile completion: 85%
                  </Text>
                </div>
              </Col>
              
              <Col span={16}>
                <Form
                  form={form}
                  layout="vertical"
                  onFinish={handleSaveSettings}
                  initialValues={{ theme: currentTheme }}
                >
                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item
                        name="name"
                        label="Full Name"
                        rules={[{ required: true, message: 'Please input your name!' }]}
                      >
                        <Input 
                          prefix={<UserOutlined />} 
                          placeholder="Your name"
                          size="large"
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        name="email"
                        label="Email Address"
                        rules={[
                          { required: true, message: 'Please input your email!' },
                          { type: 'email', message: 'Please enter a valid email!' },
                        ]}
                      >
                        <Input 
                          prefix={<MailOutlined />} 
                          placeholder="Email" 
                          disabled 
                          size="large"
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                  
                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item name="theme" label="Theme Preference">
                        <Select
                          value={currentTheme}
                          onChange={handleThemeChange}
                          size="large"
                          optionLabelProp="label"
                        >
                          <Option value="light" label="Light">
                            <Space>
                              <SunOutlined /> Light
                            </Space>
                          </Option>
                          <Option value="dark" label="Dark">
                            <Space>
                              <MoonOutlined /> Dark
                            </Space>
                          </Option>
                          <Option value="system" label="System Default">
                            <Space>
                              <GlobalOutlined /> System Default
                            </Space>
                          </Option>
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="role" label="Role">
                        <Input 
                          value="Project Manager" 
                          disabled 
                          size="large"
                          prefix={<SafetyCertificateOutlined />}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                  
                  <Alert
                    message="Account Status"
                    description="Your account is verified and in good standing. Last login: 2 hours ago"
                    type="success"
                    showIcon
                    style={{ marginBottom: 24 }}
                  />
                  
                  <Form.Item style={{ marginBottom: 0 }}>
                    <Space>
                      <Button type="primary" htmlType="submit" loading={loading} size="large">
                        Save Changes
                      </Button>
                      <Button size="large">Cancel</Button>
                    </Space>
                  </Form.Item>
                </Form>
              </Col>
            </Row>
          </Card>
        </TabPane>
        
        <TabPane tab={
          <span><BellOutlined /> Notifications</span>
        } key="notifications">
          <Card 
            style={{ 
              borderRadius: '0 12px 12px 12px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
            }}
            bodyStyle={{ padding: '32px' }}
          >
            <Form
              form={form}
              layout="vertical"
              onFinish={handleSaveSettings}
            >
              <Row gutter={32}>
                <Col span={12}>
                  <Card 
                    title={
                      <Space>
                        <MailOutlined style={{ color: '#1890ff' }} />
                        <span>Email Notifications</span>
                      </Space>
                    }
                    size="small"
                    style={{ marginBottom: 24 }}
                  >
                    <List size="small">
                      <List.Item>
                        <List.Item.Meta
                          title="General Notifications"
                          description="Receive updates about your account"
                        />
                        <Form.Item 
                          name="emailNotifications" 
                          valuePropName="checked"
                          style={{ margin: 0 }}
                        >
                          <Switch size="small" />
                        </Form.Item>
                      </List.Item>
                      <List.Item>
                        <List.Item.Meta
                          title="Task Updates"
                          description="Get notified when tasks are assigned or updated"
                        />
                        <Form.Item 
                          name="taskUpdates" 
                          valuePropName="checked"
                          style={{ margin: 0 }}
                        >
                          <Switch size="small" defaultChecked />
                        </Form.Item>
                      </List.Item>
                      <List.Item>
                        <List.Item.Meta
                          title="Project Updates"
                          description="Notifications about project milestones"
                        />
                        <Form.Item 
                          name="projectUpdates" 
                          valuePropName="checked"
                          style={{ margin: 0 }}
                        >
                          <Switch size="small" defaultChecked />
                        </Form.Item>
                      </List.Item>
                    </List>
                  </Card>
                </Col>
                
                <Col span={12}>
                  <Card 
                    title={
                      <Space>
                        <BellOutlined style={{ color: '#52c41a' }} />
                        <span>Push Notifications</span>
                      </Space>
                    }
                    size="small"
                    style={{ marginBottom: 24 }}
                  >
                    <List size="small">
                      <List.Item>
                        <List.Item.Meta
                          title="Browser Notifications"
                          description="Show notifications in your browser"
                        />
                        <Form.Item 
                          name="pushNotifications" 
                          valuePropName="checked"
                          style={{ margin: 0 }}
                        >
                          <Switch size="small" />
                        </Form.Item>
                      </List.Item>
                      <List.Item>
                        <List.Item.Meta
                          title="Mobile Push"
                          description="Send notifications to mobile app"
                        />
                        <Form.Item 
                          name="mobilePush" 
                          valuePropName="checked"
                          style={{ margin: 0 }}
                        >
                          <Switch size="small" defaultChecked />
                        </Form.Item>
                      </List.Item>
                      <List.Item>
                        <List.Item.Meta
                          title="Desktop Alerts"
                          description="Show desktop notifications"
                        />
                        <Form.Item 
                          name="desktopAlerts" 
                          valuePropName="checked"
                          style={{ margin: 0 }}
                        >
                          <Switch size="small" />
                        </Form.Item>
                      </List.Item>
                    </List>
                  </Card>
                </Col>
              </Row>
              
              <Alert
                message="Notification Preferences"
                description="You can customize when and how you receive notifications. Changes take effect immediately."
                type="info"
                showIcon
                style={{ marginBottom: 24 }}
              />
              
              <Form.Item style={{ marginBottom: 0 }}>
                <Space>
                  <Button type="primary" htmlType="submit" loading={loading} size="large">
                    Save Preferences
                  </Button>
                  <Button size="large">Reset to Default</Button>
                </Space>
              </Form.Item>
            </Form>
          </Card>
        </TabPane>
        
        <TabPane tab={
          <span><GlobalOutlined /> Preferences</span>
        } key="preferences">
          <Card 
            style={{ 
              borderRadius: '0 12px 12px 12px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
            }}
            bodyStyle={{ padding: '32px' }}
          >
            <Form
              form={form}
              layout="vertical"
              onFinish={handleSaveSettings}
            >
              <Row gutter={32}>
                <Col span={12}>
                  <Card 
                    title={
                      <Space>
                        <SunOutlined style={{ color: '#fa8c16' }} />
                        <span>Appearance</span>
                      </Space>
                    }
                    size="small"
                    style={{ marginBottom: 24 }}
                  >
                    <Form.Item name="theme" label="Theme Preference">
                      <Select onChange={handleThemeChange} size="large">
                        <Option value="light">
                          <Space>
                            <SunOutlined /> Light Mode
                          </Space>
                        </Option>
                        <Option value="dark">
                          <Space>
                            <MoonOutlined /> Dark Mode
                          </Space>
                        </Option>
                        <Option value="system">
                          <Space>
                            <GlobalOutlined /> System Default
                          </Space>
                        </Option>
                      </Select>
                    </Form.Item>
                    
                    <Form.Item name="compactMode" label="Compact Mode" valuePropName="checked">
                      <Switch 
                        checkedChildren="On" 
                        unCheckedChildren="Off"
                      />
                    </Form.Item>
                  </Card>
                  
                  <Card 
                    title={
                      <Space>
                        <GlobalOutlined style={{ color: '#1890ff' }} />
                        <span>Language & Region</span>
                      </Space>
                    }
                    size="small"
                  >
                    <Form.Item name="language" label="Display Language">
                      <Select size="large">
                        <Option value="en">🇺🇸 English</Option>
                        <Option value="es">🇪🇸 Español</Option>
                        <Option value="fr">🇫🇷 Français</Option>
                        <Option value="de">🇩🇪 Deutsch</Option>
                        <Option value="hi">🇮🇳 हिन्दी</Option>
                      </Select>
                    </Form.Item>
                    
                    <Form.Item name="timezone" label="Time Zone">
                      <Select showSearch size="large">
                        <Option value="auto">🌍 Auto-detect (recommended)</Option>
                        <Option value="UTC">🌐 UTC</Option>
                        <Option value="UTC-12">🏝️ (UTC-12:00) International Date Line West</Option>
                        <Option value="UTC-8">🇺🇸 (UTC-08:00) Pacific Time (US & Canada)</Option>
                        <Option value="UTC-5">🇺🇸 (UTC-05:00) Eastern Time (US & Canada)</Option>
                        <Option value="UTC">🇬🇧 (UTC+00:00) Dublin, Edinburgh, Lisbon, London</Option>
                        <Option value="UTC+1">🇩🇪 (UTC+01:00) Amsterdam, Berlin, Bern, Rome</Option>
                        <Option value="UTC+5.5">🇮🇳 (UTC+05:30) Chennai, Kolkata, Mumbai, New Delhi</Option>
                      </Select>
                    </Form.Item>
                  </Card>
                </Col>
                
                <Col span={12}>
                  <Card 
                    title={
                      <Space>
                        <SettingOutlined style={{ color: '#722ed1' }} />
                        <span>Dashboard Settings</span>
                      </Space>
                    }
                    size="small"
                    style={{ marginBottom: 24 }}
                  >
                    <List size="small">
                      <List.Item>
                        <List.Item.Meta
                          title="Show Quick Actions"
                          description="Display quick action buttons on dashboard"
                        />
                        <Switch size="small" defaultChecked />
                      </List.Item>
                      <List.Item>
                        <List.Item.Meta
                          title="Auto-refresh Data"
                          description="Automatically refresh dashboard every 30 seconds"
                        />
                        <Switch size="small" defaultChecked />
                      </List.Item>
                      <List.Item>
                        <List.Item.Meta
                          title="Show Animations"
                          description="Enable smooth animations and transitions"
                        />
                        <Switch size="small" defaultChecked />
                      </List.Item>
                    </List>
                  </Card>
                  
                  <Card 
                    title={
                      <Space>
                        <InfoCircleOutlined style={{ color: '#52c41a' }} />
                        <span>Data & Privacy</span>
                      </Space>
                    }
                    size="small"
                  >
                    <List size="small">
                      <List.Item>
                        <List.Item.Meta
                          title="Analytics Tracking"
                          description="Help improve the app with usage analytics"
                        />
                        <Switch size="small" defaultChecked />
                      </List.Item>
                      <List.Item>
                        <List.Item.Meta
                          title="Error Reporting"
                          description="Automatically report errors to help fix issues"
                        />
                        <Switch size="small" defaultChecked />
                      </List.Item>
                    </List>
                  </Card>
                </Col>
              </Row>
              
              <Alert
                message="Preference Changes"
                description="Most preferences take effect immediately. Some changes may require a page refresh."
                type="info"
                showIcon
                style={{ marginTop: 24, marginBottom: 24 }}
              />
              
              <Form.Item style={{ marginBottom: 0 }}>
                <Space>
                  <Button type="primary" htmlType="submit" loading={loading} size="large">
                    Save Preferences
                  </Button>
                  <Button size="large">Reset to Default</Button>
                </Space>
              </Form.Item>
            </Form>
          </Card>
        </TabPane>
        
        <TabPane tab={
          <span><LockOutlined /> Security</span>
        } key="security">
          <Card 
            style={{ 
              borderRadius: '0 12px 12px 12px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
            }}
            bodyStyle={{ padding: '32px' }}
          >
            <Form
              form={form}
              layout="vertical"
              onFinish={handleSaveSettings}
            >
              <Row gutter={32}>
                <Col span={12}>
                  <Card 
                    title={
                      <Space>
                        <KeyOutlined style={{ color: '#f5222d' }} />
                        <span>Password Security</span>
                      </Space>
                    }
                    size="small"
                    style={{ marginBottom: 24 }}
                  >
                    <Form.Item
                      name="currentPassword"
                      label="Current Password"
                      rules={[{ required: true, message: 'Please input your current password!' }]}
                    >
                      <Input.Password 
                        prefix={<LockOutlined />} 
                        placeholder="Current password" 
                        size="large"
                      />
                    </Form.Item>
                    
                    <Form.Item
                      name="newPassword"
                      label="New Password"
                      rules={[
                        { required: true, message: 'Please input your new password!' },
                        { min: 8, message: 'Password must be at least 8 characters!' },
                      ]}
                      hasFeedback
                    >
                      <Input.Password 
                        prefix={<LockOutlined />} 
                        placeholder="New password" 
                        size="large"
                      />
                    </Form.Item>
                    
                    <Form.Item
                      name="confirmPassword"
                      label="Confirm New Password"
                      dependencies={['newPassword']}
                      hasFeedback
                      rules={[
                        { required: true, message: 'Please confirm your password!' },
                        ({ getFieldValue }) => ({
                          validator(_, value) {
                            if (!value || getFieldValue('newPassword') === value) {
                              return Promise.resolve();
                            }
                            return Promise.reject(new Error('The two passwords do not match!'));
                          },
                        }),
                      ]}
                    >
                      <Input.Password 
                        prefix={<LockOutlined />} 
                        placeholder="Confirm new password" 
                        size="large"
                      />
                    </Form.Item>
                    
                    <Alert
                      message="Password Requirements"
                      description="Use at least 8 characters with a mix of letters, numbers, and symbols."
                      type="info"
                      showIcon
                      style={{ marginTop: 16 }}
                    />
                  </Card>
                </Col>
                
                <Col span={12}>
                  <Card 
                    title={
                      <Space>
                        <SafetyOutlined style={{ color: '#52c41a' }} />
                        <span>Two-Factor Authentication</span>
                      </Space>
                    }
                    size="small"
                    style={{ marginBottom: 24 }}
                  >
                    <List size="small">
                      <List.Item>
                        <List.Item.Meta
                          title="SMS Authentication"
                          description="Receive verification codes via SMS"
                        />
                        <Switch size="small" />
                      </List.Item>
                      <List.Item>
                        <List.Item.Meta
                          title="Authenticator App"
                          description="Use Google Authenticator or similar apps"
                        />
                        <Switch size="small" />
                      </List.Item>
                      <List.Item>
                        <List.Item.Meta
                          title="Email Verification"
                          description="Send verification codes to your email"
                        />
                        <Switch size="small" defaultChecked />
                      </List.Item>
                    </List>
                    
                    <Button 
                      type="dashed" 
                      block 
                      style={{ marginTop: 16 }}
                      icon={<QrcodeOutlined />}
                    >
                      Setup Authenticator App
                    </Button>
                  </Card>
                  
                  <Card 
                    title={
                      <Space>
                        <HistoryOutlined style={{ color: '#1890ff' }} />
                        <span>Login Activity</span>
                      </Space>
                    }
                    size="small"
                  >
                    <List size="small">
                      <List.Item>
                        <List.Item.Meta
                          title="Current Session"
                          description="Windows • Chrome • 2 hours ago"
                        />
                        <Tag color="green">Active</Tag>
                      </List.Item>
                      <List.Item>
                        <List.Item.Meta
                          title="Mobile App"
                          description="iPhone • iOS App • 1 day ago"
                        />
                        <Button size="small" type="link" danger>
                          Revoke
                        </Button>
                      </List.Item>
                    </List>
                    <Button type="link" style={{ padding: 0, marginTop: 8 }}>
                      View all login activity →
                    </Button>
                  </Card>
                </Col>
              </Row>
              
              <Alert
                message="Security Notice"
                description="Changing your password will log you out of all other devices. You'll need to sign in again on those devices."
                type="warning"
                showIcon
                style={{ marginTop: 24, marginBottom: 24 }}
              />
              
              <Card 
                title={
                  <Space>
                    <ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />
                    <span style={{ color: '#ff4d4f' }}>Danger Zone</span>
                  </Space>
                }
                size="small"
                style={{ 
                  marginBottom: 24,
                  borderColor: '#ff4d4f',
                  backgroundColor: '#fff2f0'
                }}
              >
                <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
                  Permanently delete your account and all associated data. This action cannot be undone.
                </Text>
                <Button type="primary" danger size="large">
                  Delete My Account
                </Button>
              </Card>
              
              <Form.Item style={{ marginBottom: 0 }}>
                <Space>
                  <Button type="primary" htmlType="submit" loading={loading} size="large">
                    Update Security Settings
                  </Button>
                  <Button size="large">Download Backup Codes</Button>
                </Space>
              </Form.Item>
            </Form>
          </Card>
        </TabPane>
      </Tabs>
    </div>
  );
};

export default SettingsPage;
