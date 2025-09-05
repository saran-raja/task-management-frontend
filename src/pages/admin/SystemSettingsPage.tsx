import React, { useState } from 'react';
import { 
  Card, 
  Tabs, 
  Form, 
  Input, 
  Button, 
  Switch, 
  Select, 
  message, 
  Row, 
  Col, 
  Typography, 
  Statistic, 
  Space 
} from 'antd';
import { 
  SettingOutlined, 
  SecurityScanOutlined, 
  DatabaseOutlined,
  BellOutlined,
  SaveOutlined
} from '@ant-design/icons';
import PermissionGuard from '../../components/common/PermissionGuard';

const { Title, Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const SystemSettingsPage: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSaveSettings = async (values: any) => {
    try {
      setLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      message.success('Settings saved successfully!');
    } catch (error) {
      message.error('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  const tabItems = [
    {
      key: 'general',
      label: (
        <span>
          <SettingOutlined />
          General
        </span>
      ),
      children: (
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSaveSettings}
          initialValues={{
            systemName: 'Task Management System',
            systemDescription: 'Enterprise task and project management platform',
            enableRegistration: false,
            defaultRole: 'TEAM_MEMBER',
            sessionTimeout: 30,
            maxFileSize: 10
          }}
        >
          <Title level={4}>General Configuration</Title>
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                label="System Name"
                name="systemName"
                rules={[{ required: true, message: 'Please enter system name' }]}
              >
                <Input placeholder="Enter system name" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Default User Role"
                name="defaultRole"
              >
                <Select>
                  <Option value="TEAM_MEMBER">Team Member</Option>
                  <Option value="PROJECT_MANAGER">Project Manager</Option>
                  <Option value="ADMIN">Admin</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="System Description"
            name="systemDescription"
          >
            <TextArea 
              rows={3} 
              placeholder="Enter system description" 
            />
          </Form.Item>

          <Title level={4}>User Registration</Title>
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                label="Enable Public Registration"
                name="enableRegistration"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Session Timeout (minutes)"
                name="sessionTimeout"
              >
                <Input type="number" min={5} max={480} />
              </Form.Item>
            </Col>
          </Row>

          <Title level={4}>File Upload</Title>
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                label="Maximum File Size (MB)"
                name="maxFileSize"
              >
                <Input type="number" min={1} max={100} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item>
            <Button 
              type="primary" 
              htmlType="submit" 
              loading={loading}
              icon={<SaveOutlined />}
            >
              Save General Settings
            </Button>
          </Form.Item>
        </Form>
      )
    },
    {
      key: 'security',
      label: (
        <span>
          <SecurityScanOutlined />
          Security
        </span>
      ),
      children: (
        <Form layout="vertical" initialValues={{
          passwordMinLength: 8,
          requireSpecialChars: true,
          enableTwoFactor: false,
          lockoutThreshold: 5,
          lockoutDuration: 15
        }}>
          <Title level={4}>Password Policy</Title>
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                label="Minimum Password Length"
                name="passwordMinLength"
              >
                <Input type="number" min={6} max={50} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Require Special Characters"
                name="requireSpecialChars"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
          </Row>

          <Title level={4}>Two-Factor Authentication</Title>
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                label="Enable 2FA"
                name="enableTwoFactor"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
          </Row>

          <Title level={4}>Account Lockout</Title>
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                label="Failed Login Threshold"
                name="lockoutThreshold"
              >
                <Input type="number" min={3} max={10} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Lockout Duration (minutes)"
                name="lockoutDuration"
              >
                <Input type="number" min={5} max={60} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item>
            <Button type="primary" icon={<SaveOutlined />}>
              Save Security Settings
            </Button>
          </Form.Item>
        </Form>
      )
    },
    {
      key: 'notifications',
      label: (
        <span>
          <BellOutlined />
          Notifications
        </span>
      ),
      children: (
        <Form layout="vertical" initialValues={{
          enableEmailNotifications: true,
          enablePushNotifications: false,
          notifyOnTaskAssignment: true,
          notifyOnProjectUpdate: true,
          notifyOnDeadline: true,
          digestFrequency: 'daily'
        }}>
          <Title level={4}>Notification Preferences</Title>
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                label="Enable Email Notifications"
                name="enableEmailNotifications"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Enable Push Notifications"
                name="enablePushNotifications"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
          </Row>

          <Title level={4}>Notification Types</Title>
          <Row gutter={24}>
            <Col span={8}>
              <Form.Item
                label="Task Assignment"
                name="notifyOnTaskAssignment"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                label="Project Updates"
                name="notifyOnProjectUpdate"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                label="Deadline Reminders"
                name="notifyOnDeadline"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="Email Digest Frequency"
            name="digestFrequency"
          >
            <Select>
              <Option value="immediate">Immediate</Option>
              <Option value="hourly">Hourly</Option>
              <Option value="daily">Daily</Option>
              <Option value="weekly">Weekly</Option>
            </Select>
          </Form.Item>

          <Form.Item>
            <Button type="primary" icon={<SaveOutlined />}>
              Save Notification Settings
            </Button>
          </Form.Item>
        </Form>
      )
    },
    {
      key: 'system',
      label: (
        <span>
          <DatabaseOutlined />
          System Info
        </span>
      ),
      children: (
        <>
          <Row gutter={24}>
            <Col span={8}>
              <Card>
                <Statistic
                  title="System Version"
                  value="2.1.0"
                  prefix={<DatabaseOutlined />}
                />
              </Card>
            </Col>
            <Col span={8}>
              <Card>
                <Statistic
                  title="Database Status"
                  value="Connected"
                  valueStyle={{ color: '#3f8600' }}
                />
              </Card>
            </Col>
            <Col span={8}>
              <Card>
                <Statistic
                  title="Active Users"
                  value={142}
                />
              </Card>
            </Col>
          </Row>

          <Card style={{ marginTop: 24 }}>
            <Title level={4}>System Actions</Title>
            <Space>
              <PermissionGuard permission="SYSTEM_BACKUP">
                <Button>
                  Create Backup
                </Button>
              </PermissionGuard>
              <PermissionGuard permission="SYSTEM_MAINTENANCE">
                <Button>
                  Run Maintenance
                </Button>
              </PermissionGuard>
              <PermissionGuard permission="SYSTEM_VIEW_LOGS">
                <Button>
                  View System Logs
                </Button>
              </PermissionGuard>
            </Space>
          </Card>
        </>
      )
    }
  ];

  return (
    <PermissionGuard role="ADMIN">
      <div style={{ padding: 24 }}>
        <Title level={2}>
          <SettingOutlined /> System Settings
        </Title>
        <Text type="secondary">
          Configure system-wide settings and preferences
        </Text>

        <Card style={{ marginTop: 24 }}>
          <Tabs 
            defaultActiveKey="general" 
            type="card"
            items={tabItems}
          />
        </Card>
      </div>
    </PermissionGuard>
  );
};

export default SystemSettingsPage;
