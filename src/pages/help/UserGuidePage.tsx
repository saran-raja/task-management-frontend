import React, { useState } from 'react';
import {
  Card,
  Typography,
  Steps,
  Button,
  Space,
  Collapse,
  List,
  Avatar,
  Tag,
  Divider,
  Tour,
  TourProps,
  Row,
  Col,
  Alert,
  Image
} from 'antd';
import {
  BookOutlined,
  PlayCircleOutlined,
  QuestionCircleOutlined,
  RocketOutlined,
  UserOutlined,
  TeamOutlined,
  FolderOutlined,
  CheckCircleOutlined,
  SettingOutlined,
  BulbOutlined,
  FileTextOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Title, Text, Paragraph } = Typography;
const { Panel } = Collapse;
const { Step } = Steps;

const UserGuidePage: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [tourOpen, setTourOpen] = useState(false);

  // Interactive tour steps
  const tourSteps: TourProps['steps'] = [
    {
      title: 'Welcome to Task Management',
      description: 'Let\'s take a quick tour of the main features.',
      target: null,
    },
    {
      title: 'Navigation Menu',
      description: 'Use the sidebar to navigate between different sections.',
      target: () => document.querySelector('.ant-layout-sider') as HTMLElement,
    },
    {
      title: 'Create Tasks',
      description: 'Click here to create new tasks and manage your work.',
      target: () => document.querySelector('[href="/tasks"]') as HTMLElement,
    },
    {
      title: 'Manage Teams',
      description: 'Collaborate with your team members and manage projects together.',
      target: () => document.querySelector('[href="/teams"]') as HTMLElement,
    },
  ];

  const quickStartSteps = [
    {
      title: 'Create Your Profile',
      description: 'Set up your user profile with photo and preferences',
      icon: <UserOutlined />,
      action: () => navigate('/settings')
    },
    {
      title: 'Join or Create a Team',
      description: 'Collaborate with others by joining existing teams or creating new ones',
      icon: <TeamOutlined />,
      action: () => navigate('/teams')
    },
    {
      title: 'Create Your First Project',
      description: 'Organize your work by creating projects and adding team members',
      icon: <FolderOutlined />,
      action: () => navigate('/projects')
    },
    {
      title: 'Add Tasks',
      description: 'Break down your work into manageable tasks with deadlines and priorities',
      icon: <CheckCircleOutlined />,
      action: () => navigate('/tasks')
    }
  ];

  const faqData = [
    {
      question: 'How do I create a new task?',
      answer: 'Navigate to the Tasks page and click the "New Task" button. Fill in the task details including title, description, priority, and due date. You can also assign the task to team members.'
    },
    {
      question: 'How do I invite team members?',
      answer: 'Go to the Teams page, select your team, and click "Add Members". You can invite users by their email address. They will receive an invitation to join your team.'
    },
    {
      question: 'Can I change task priorities?',
      answer: 'Yes, you can edit any task by clicking on it and updating the priority level (Low, Medium, High, Urgent). Changes are saved automatically.'
    },
    {
      question: 'How do I track project progress?',
      answer: 'Each project shows a progress bar based on completed tasks. You can view detailed progress in the Projects page or team dashboard.'
    },
    {
      question: 'What notification settings are available?',
      answer: 'Go to Settings > Notifications to configure email and push notifications for task updates, project changes, and team activities.'
    },
    {
      question: 'How do I change my password?',
      answer: 'Navigate to Settings > Security and use the "Change Password" section. You\'ll need to enter your current password and create a new one.'
    }
  ];

  const featureGuides = [
    {
      title: 'Task Management',
      description: 'Learn how to create, organize, and track your tasks effectively',
      icon: <CheckCircleOutlined style={{ color: '#52c41a' }} />,
      items: [
        'Creating and editing tasks',
        'Setting priorities and due dates',
        'Assigning tasks to team members',
        'Using filters and search',
        'Task status management'
      ]
    },
    {
      title: 'Team Collaboration',
      description: 'Master team features for better collaboration',
      icon: <TeamOutlined style={{ color: '#1890ff' }} />,
      items: [
        'Creating and managing teams',
        'Inviting team members',
        'Role-based permissions',
        'Team activity tracking',
        'Communication tools'
      ]
    },
    {
      title: 'Project Organization',
      description: 'Organize your work with projects and milestones',
      icon: <FolderOutlined style={{ color: '#722ed1' }} />,
      items: [
        'Creating projects',
        'Project timeline management',
        'Resource allocation',
        'Progress tracking',
        'Project reporting'
      ]
    },
    {
      title: 'Settings & Customization',
      description: 'Personalize your experience with custom settings',
      icon: <SettingOutlined style={{ color: '#fa8c16' }} />,
      items: [
        'Profile customization',
        'Theme preferences',
        'Notification settings',
        'Security options',
        'Language & timezone'
      ]
    }
  ];

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <Title level={1}>
          <BookOutlined style={{ marginRight: '12px', color: '#1890ff' }} />
          User Guide
        </Title>
        <Paragraph style={{ fontSize: '16px', color: '#666' }}>
          Everything you need to know to get started and master the task management system
        </Paragraph>
      </div>

      {/* Quick Actions */}
      <Row gutter={[16, 16]} style={{ marginBottom: '32px' }}>
        <Col xs={24} sm={12} md={8}>
          <Card hoverable onClick={() => setTourOpen(true)} style={{ textAlign: 'center' }}>
            <RocketOutlined style={{ fontSize: '32px', color: '#52c41a', marginBottom: '12px' }} />
            <Title level={4}>Take Interactive Tour</Title>
            <Text>Get a guided walkthrough of key features</Text>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Card hoverable onClick={() => navigate('/tasks')} style={{ textAlign: 'center' }}>
            <PlayCircleOutlined style={{ fontSize: '32px', color: '#1890ff', marginBottom: '12px' }} />
            <Title level={4}>Start Creating Tasks</Title>
            <Text>Jump right in and create your first task</Text>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Card hoverable style={{ textAlign: 'center' }}>
            <PlayCircleOutlined style={{ fontSize: '32px', color: '#722ed1', marginBottom: '12px' }} />
            <Title level={4}>Watch Video Tutorials</Title>
            <Text>Learn with step-by-step video guides</Text>
          </Card>
        </Col>
      </Row>

      {/* Quick Start Guide */}
      <Card style={{ marginBottom: '24px' }}>
        <Title level={2}>
          <RocketOutlined style={{ marginRight: '8px' }} />
          Quick Start Guide
        </Title>
        <Paragraph>
          Follow these steps to get up and running quickly:
        </Paragraph>
        
        <Steps
          current={currentStep}
          direction="vertical"
          size="small"
          style={{ marginTop: '24px' }}
        >
          {quickStartSteps.map((step, index) => (
            <Step
              key={index}
              title={step.title}
              description={step.description}
              icon={step.icon}
              onClick={() => setCurrentStep(index)}
              style={{ cursor: 'pointer' }}
            />
          ))}
        </Steps>

        <div style={{ marginTop: '24px' }}>
          <Space>
            <Button 
              type="primary" 
              onClick={quickStartSteps[currentStep]?.action}
            >
              {currentStep === quickStartSteps.length - 1 ? 'Get Started' : 'Continue'}
            </Button>
            <Button onClick={() => setTourOpen(true)}>
              Take Interactive Tour
            </Button>
          </Space>
        </div>
      </Card>

      {/* Feature Guides */}
      <Card style={{ marginBottom: '24px' }}>
        <Title level={2}>
          <BulbOutlined style={{ marginRight: '8px' }} />
          Feature Guides
        </Title>
        <Row gutter={[16, 16]}>
          {featureGuides.map((guide, index) => (
            <Col xs={24} sm={12} md={12} lg={6} key={index}>
              <Card 
                hoverable
                size="small"
                style={{ height: '100%' }}
              >
                <div style={{ textAlign: 'center', marginBottom: '12px' }}>
                  {guide.icon}
                </div>
                <Title level={5}>{guide.title}</Title>
                <Paragraph style={{ fontSize: '12px', marginBottom: '12px' }}>
                  {guide.description}
                </Paragraph>
                <List
                  size="small"
                  dataSource={guide.items}
                  renderItem={(item) => (
                    <List.Item style={{ padding: '4px 0', fontSize: '12px' }}>
                      <Text>• {item}</Text>
                    </List.Item>
                  )}
                />
              </Card>
            </Col>
          ))}
        </Row>
      </Card>

      {/* FAQ Section */}
      <Card>
        <Title level={2}>
          <QuestionCircleOutlined style={{ marginRight: '8px' }} />
          Frequently Asked Questions
        </Title>
        <Collapse ghost>
          {faqData.map((faq, index) => (
            <Panel 
              header={faq.question} 
              key={index}
              extra={<QuestionCircleOutlined />}
            >
              <Text>{faq.answer}</Text>
            </Panel>
          ))}
        </Collapse>
      </Card>

      {/* Interactive Tour */}
      <Tour
        open={tourOpen}
        onClose={() => setTourOpen(false)}
        steps={tourSteps}
        type="primary"
      />

      {/* Help Footer */}
      <div style={{ textAlign: 'center', marginTop: '32px', padding: '24px' }}>
        <Alert
          message="Need More Help?"
          description={
            <div>
              <Paragraph>
                Can't find what you're looking for? Check out our additional resources:
              </Paragraph>
              <Space wrap>
                <Button icon={<FileTextOutlined />} onClick={() => navigate('/help/api-docs')}>
                  API Documentation
                </Button>
                <Button icon={<BookOutlined />}>
                  Knowledge Base
                </Button>
                <Button icon={<TeamOutlined />}>
                  Community Forum
                </Button>
              </Space>
            </div>
          }
          type="info"
          showIcon
        />
      </div>
    </div>
  );
};

export default UserGuidePage;
