import React, { useState } from 'react';
import { 
  Card, 
  Form, 
  Input, 
  Select, 
  Button, 
  Typography, 
  Space, 
  Row, 
  Col, 
  Avatar, 
  Tag, 
  DatePicker, 
  message,
  Spin
} from 'antd';
import { 
  ArrowLeftOutlined, 
  SaveOutlined, 
  FileTextOutlined, 
  FlagOutlined, 
  FolderOutlined, 
  UserOutlined, 
  CalendarOutlined 
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useCreateTaskMutation } from '../../services/taskService';
import { useGetProjectsQuery } from '../../services/projectService';
import { useGetUsersQuery } from '../../services/userService';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

interface TaskFormData {
  title: string;
  description?: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  projectId?: string;
  assigneeId?: string;
  dueDate?: string;
}

const MobileStyleTaskCreate: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const [createTask] = useCreateTaskMutation();
  const { data: projectsData, isLoading: projectsLoading } = useGetProjectsQuery({ page: 0, size: 50 });
  const { data: usersData, isLoading: usersLoading } = useGetUsersQuery({ page: 0, size: 50 });

  const projects = projectsData?.content || [];
  const users = usersData?.content || [];

  const priorityOptions = [
    { value: 'LOW', label: 'Low', color: '#52c41a', bgColor: '#f6ffed' },
    { value: 'MEDIUM', label: 'Medium', color: '#fa8c16', bgColor: '#fff7e6' },
    { value: 'HIGH', label: 'High', color: '#fa541c', bgColor: '#fff2e8' },
    { value: 'URGENT', label: 'Urgent', color: '#ff4d4f', bgColor: '#fff1f0' }
  ];

  const handleSubmit = async (values: TaskFormData) => {
    setLoading(true);
    try {
      const taskData = {
        title: values.title.trim(),
        description: values.description?.trim() || undefined,
        priority: values.priority,
        projectId: values.projectId || undefined,
        assigneeId: values.assigneeId || undefined,
        dueDate: values.dueDate || undefined,
        status: 'TODO' as const
      };

      await createTask(taskData).unwrap();
      message.success('Task created successfully!');
      navigate('/tasks');
    } catch (error) {
      message.error('Failed to create task. Please try again.');
      console.error('Task creation error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  const isFormValid = () => {
    const title = form.getFieldValue('title');
    return title && title.trim().length > 0;
  };

  return (
    <div style={{ background: '#f8fafc', minHeight: '100vh' }}>
      {/* Header */}
      <Card 
        style={{ 
          borderRadius: '0 0 16px 16px',
          background: '#ffffff',
          border: 'none',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
        }}
        bodyStyle={{ padding: '16px 20px' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Button 
            type="text" 
            icon={<ArrowLeftOutlined />} 
            onClick={handleBack}
            style={{ 
              padding: '8px',
              borderRadius: '20px',
              background: '#f5f5f5'
            }}
          />
          <Title level={4} style={{ margin: 0, flex: 1, textAlign: 'center' }}>
            Create New Task
          </Title>
          <Button 
            type="primary" 
            icon={<SaveOutlined />}
            loading={loading}
            disabled={!isFormValid()}
            onClick={() => form.submit()}
            style={{ 
              borderRadius: '20px',
              paddingLeft: '16px',
              paddingRight: '16px'
            }}
          >
            Create
          </Button>
        </div>
      </Card>

      <div style={{ padding: '8px 16px' }}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ priority: 'MEDIUM' }}
        >
          {/* Task Title */}
          <Card 
            style={{ 
              marginBottom: '16px', 
              borderRadius: '16px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
            }}
            bodyStyle={{ padding: '20px' }}
          >
            <Space style={{ marginBottom: '16px' }}>
              <FileTextOutlined style={{ color: '#8c8c8c', fontSize: '20px' }} />
              <Text strong style={{ fontSize: '16px' }}>Task Title *</Text>
            </Space>
            <Form.Item
              name="title"
              rules={[{ required: true, message: 'Please enter a task title' }]}
              style={{ marginBottom: 0 }}
            >
              <Input
                placeholder="What needs to be done?"
                style={{
                  borderRadius: '12px',
                  padding: '12px 16px',
                  fontSize: '16px',
                  border: '2px solid #e2e8f0',
                  background: '#f8fafc'
                }}
                autoFocus
              />
            </Form.Item>
          </Card>

          {/* Description */}
          <Card 
            style={{ 
              marginBottom: '16px', 
              borderRadius: '16px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
            }}
            bodyStyle={{ padding: '20px' }}
          >
            <Space style={{ marginBottom: '16px' }}>
              <FileTextOutlined style={{ color: '#8c8c8c', fontSize: '20px' }} />
              <Text strong style={{ fontSize: '16px' }}>Description</Text>
            </Space>
            <Form.Item name="description" style={{ marginBottom: 0 }}>
              <TextArea
                placeholder="Add more details about this task..."
                rows={4}
                style={{
                  borderRadius: '12px',
                  padding: '12px 16px',
                  fontSize: '16px',
                  border: '2px solid #e2e8f0',
                  background: '#f8fafc'
                }}
              />
            </Form.Item>
          </Card>

          {/* Priority */}
          <Card 
            style={{ 
              marginBottom: '16px', 
              borderRadius: '16px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
            }}
            bodyStyle={{ padding: '20px' }}
          >
            <Space style={{ marginBottom: '16px' }}>
              <FlagOutlined style={{ color: '#8c8c8c', fontSize: '20px' }} />
              <Text strong style={{ fontSize: '16px' }}>Priority Level</Text>
            </Space>
            <Form.Item name="priority" style={{ marginBottom: 0 }}>
              <Row gutter={[12, 12]}>
                {priorityOptions.map((option) => (
                  <Col xs={12} sm={6} key={option.value}>
                    <div
                      onClick={() => form.setFieldsValue({ priority: option.value })}
                      style={{
                        padding: '12px',
                        borderRadius: '25px',
                        border: '2px solid #e2e8f0',
                        background: form.getFieldValue('priority') === option.value ? option.bgColor : '#f8fafc',
                        borderColor: form.getFieldValue('priority') === option.value ? option.color : '#e2e8f0',
                        cursor: 'pointer',
                        textAlign: 'center',
                        transition: 'all 0.3s ease'
                      }}
                    >
                      <div style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '4px',
                        backgroundColor: form.getFieldValue('priority') === option.value ? '#fff' : option.color,
                        margin: '0 auto 8px',
                        display: !form.getFieldValue('dueDate') || dayjs(form.getFieldValue('dueDate')).isBefore(dayjs(), 'day') ? 'none' : 'block'
                      }} />
                      <Text style={{
                        color: form.getFieldValue('priority') === option.value ? option.color : '#64748b',
                        fontWeight: form.getFieldValue('priority') === option.value ? '600' : '500',
                        fontSize: '14px'
                      }}>
                        {option.label}
                      </Text>
                    </div>
                  </Col>
                ))}
              </Row>
            </Form.Item>
          </Card>

          {/* Project */}
          <Card 
            style={{ 
              marginBottom: '16px', 
              borderRadius: '16px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
            }}
            bodyStyle={{ padding: '20px' }}
          >
            <Space style={{ marginBottom: '16px' }}>
              <FolderOutlined style={{ color: '#8c8c8c', fontSize: '20px' }} />
              <Text strong style={{ fontSize: '16px' }}>Project</Text>
            </Space>
            <Form.Item name="projectId" style={{ marginBottom: 0 }}>
              <Select
                placeholder="Select a project (optional)"
                allowClear
                loading={projectsLoading}
                style={{ width: '100%' }}
                size="large"
              >
                {projects.map((project: any) => (
                  <Option key={project.id} value={project.id}>
                    <Space>
                      <FolderOutlined style={{ color: '#1890ff' }} />
                      <span>{project.name}</span>
                    </Space>
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Card>

          {/* Assignee */}
          <Card 
            style={{ 
              marginBottom: '16px', 
              borderRadius: '16px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
            }}
            bodyStyle={{ padding: '20px' }}
          >
            <Space style={{ marginBottom: '16px' }}>
              <UserOutlined style={{ color: '#8c8c8c', fontSize: '20px' }} />
              <Text strong style={{ fontSize: '16px' }}>Assign To</Text>
            </Space>
            <Form.Item name="assigneeId" style={{ marginBottom: 0 }}>
              <Select
                placeholder="Select assignee (optional)"
                allowClear
                loading={usersLoading}
                style={{ width: '100%' }}
                size="large"
                optionLabelProp="label"
              >
                {users.map((user: any) => {
                  const userName = user.firstName && user.lastName 
                    ? `${user.firstName} ${user.lastName}` 
                    : user.username;
                  const userInitials = user.firstName && user.lastName
                    ? `${user.firstName[0]}${user.lastName[0]}`.toUpperCase()
                    : user.username?.[0]?.toUpperCase() || 'U';

                  return (
                    <Option 
                      key={user.id} 
                      value={user.id}
                      label={
                        <Space>
                          <Avatar size="small" style={{ backgroundColor: '#1890ff' }}>
                            {userInitials}
                          </Avatar>
                          <span>{userName}</span>
                        </Space>
                      }
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <Avatar size="small" style={{ backgroundColor: '#1890ff' }}>
                          {userInitials}
                        </Avatar>
                        <div>
                          <div>{userName}</div>
                          <Text style={{ fontSize: '12px', color: '#8c8c8c' }}>
                            {user.email}
                          </Text>
                        </div>
                      </div>
                    </Option>
                  );
                })}
              </Select>
            </Form.Item>
          </Card>

          {/* Due Date */}
          <Card 
            style={{ 
              marginBottom: '16px', 
              borderRadius: '16px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
            }}
            bodyStyle={{ padding: '20px' }}
          >
            <Space style={{ marginBottom: '16px' }}>
              <CalendarOutlined style={{ color: '#8c8c8c', fontSize: '20px' }} />
              <Text strong style={{ fontSize: '16px' }}>Due Date</Text>
            </Space>
            <Form.Item name="dueDate" style={{ marginBottom: 0 }}>
              <DatePicker
                placeholder="Select due date (optional)"
                style={{ 
                  width: '100%',
                  borderRadius: '12px',
                  padding: '12px 16px',
                  fontSize: '16px',
                  border: '2px solid #e2e8f0',
                  background: '#f8fafc'
                }}
                size="large"
                format="YYYY-MM-DD"
                disabledDate={(current) => current && current < dayjs().startOf('day')}
              />
            </Form.Item>
            <Text style={{ fontSize: '12px', color: '#94a3b8', marginTop: '8px', fontStyle: 'italic' }}>
              Select a future date for the task deadline
            </Text>
          </Card>

          {/* Bottom Spacing */}
          <div style={{ height: '32px' }} />
        </Form>
      </div>
    </div>
  );
};

export default MobileStyleTaskCreate;
