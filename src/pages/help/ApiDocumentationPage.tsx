import React, { useState } from 'react';
import {
  Card,
  Typography,
  Tabs,
  Table,
  Tag,
  Space,
  Button,
  Collapse,
  Alert,
  Divider,
  Row,
  Col,
  Input,
  Select,
  Badge,
  Tooltip
} from 'antd';
import {
  ApiOutlined,
  CodeOutlined,
  BookOutlined,
  PlayCircleOutlined,
  CopyOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  LockOutlined,
  GlobalOutlined,
  TeamOutlined,
  FolderOutlined
} from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;
const { Panel } = Collapse;
const { TextArea } = Input;

interface ApiEndpoint {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  path: string;
  description: string;
  auth: boolean;
  parameters?: Array<{
    name: string;
    type: string;
    required: boolean;
    description: string;
  }>;
  requestBody?: {
    type: string;
    example: string;
  };
  responses: Array<{
    status: number;
    description: string;
    example?: string;
  }>;
}

const ApiDocumentationPage: React.FC = () => {
  const [selectedEndpoint, setSelectedEndpoint] = useState<string>('');
  const [activeTab, setActiveTab] = useState('overview');

  const baseUrl = 'http://localhost:8080/api';

  // API Endpoints Documentation
  const taskEndpoints: ApiEndpoint[] = [
    {
      method: 'GET',
      path: '/tasks',
      description: 'Get all tasks with pagination and filtering',
      auth: true,
      parameters: [
        { name: 'page', type: 'number', required: false, description: 'Page number (0-based)' },
        { name: 'size', type: 'number', required: false, description: 'Page size (default: 10)' },
        { name: 'status', type: 'string', required: false, description: 'Filter by status (TODO, IN_PROGRESS, DONE)' },
        { name: 'priority', type: 'string', required: false, description: 'Filter by priority (LOW, MEDIUM, HIGH, URGENT)' },
        { name: 'search', type: 'string', required: false, description: 'Search in title and description' }
      ],
      responses: [
        {
          status: 200,
          description: 'Success',
          example: `{
  "content": [
    {
      "id": "task-123",
      "title": "Complete API documentation",
      "description": "Write comprehensive API docs",
      "status": "IN_PROGRESS",
      "priority": "HIGH",
      "dueDate": "2024-01-15T10:00:00Z",
      "createdAt": "2024-01-01T09:00:00Z",
      "assignedTo": "user-456"
    }
  ],
  "totalElements": 25,
  "totalPages": 3,
  "size": 10,
  "number": 0
}`
        }
      ]
    },
    {
      method: 'POST',
      path: '/tasks',
      description: 'Create a new task',
      auth: true,
      requestBody: {
        type: 'application/json',
        example: `{
  "title": "New Task",
  "description": "Task description",
  "status": "TODO",
  "priority": "MEDIUM",
  "dueDate": "2024-01-20T15:00:00Z",
  "assignedTo": "user-789",
  "projectId": "project-123"
}`
      },
      responses: [
        {
          status: 201,
          description: 'Task created successfully',
          example: `{
  "id": "task-456",
  "title": "New Task",
  "status": "TODO",
  "createdAt": "2024-01-10T12:00:00Z"
}`
        },
        { status: 400, description: 'Invalid request data' },
        { status: 401, description: 'Unauthorized' }
      ]
    },
    {
      method: 'PUT',
      path: '/tasks/{id}',
      description: 'Update an existing task',
      auth: true,
      parameters: [
        { name: 'id', type: 'string', required: true, description: 'Task ID' }
      ],
      requestBody: {
        type: 'application/json',
        example: `{
  "title": "Updated Task Title",
  "status": "DONE",
  "priority": "HIGH"
}`
      },
      responses: [
        { status: 200, description: 'Task updated successfully' },
        { status: 404, description: 'Task not found' }
      ]
    },
    {
      method: 'DELETE',
      path: '/tasks/{id}',
      description: 'Delete a task',
      auth: true,
      parameters: [
        { name: 'id', type: 'string', required: true, description: 'Task ID' }
      ],
      responses: [
        { status: 204, description: 'Task deleted successfully' },
        { status: 404, description: 'Task not found' }
      ]
    }
  ];

  const teamEndpoints: ApiEndpoint[] = [
    {
      method: 'GET',
      path: '/teams',
      description: 'Get all teams for the current user',
      auth: true,
      parameters: [
        { name: 'page', type: 'number', required: false, description: 'Page number' },
        { name: 'size', type: 'number', required: false, description: 'Page size' }
      ],
      responses: [
        {
          status: 200,
          description: 'Success',
          example: `{
  "content": [
    {
      "id": "team-123",
      "name": "Development Team",
      "description": "Main development team",
      "createdAt": "2024-01-01T00:00:00Z",
      "members": [
        {
          "userId": "user-123",
          "role": "ADMIN",
          "joinedAt": "2024-01-01T00:00:00Z"
        }
      ]
    }
  ]
}`
        }
      ]
    },
    {
      method: 'POST',
      path: '/teams',
      description: 'Create a new team',
      auth: true,
      requestBody: {
        type: 'application/json',
        example: `{
  "name": "New Team",
  "description": "Team description",
  "memberEmails": ["user@example.com"]
}`
      },
      responses: [
        { status: 201, description: 'Team created successfully' }
      ]
    }
  ];

  const projectEndpoints: ApiEndpoint[] = [
    {
      method: 'GET',
      path: '/projects',
      description: 'Get all projects',
      auth: true,
      responses: [
        {
          status: 200,
          description: 'Success',
          example: `{
  "content": [
    {
      "id": "project-123",
      "name": "Website Redesign",
      "description": "Complete website overhaul",
      "status": "ACTIVE",
      "startDate": "2024-01-01T00:00:00Z",
      "endDate": "2024-03-01T00:00:00Z",
      "teamId": "team-123"
    }
  ]
}`
        }
      ]
    }
  ];

  const getMethodColor = (method: string) => {
    switch (method) {
      case 'GET': return 'blue';
      case 'POST': return 'green';
      case 'PUT': return 'orange';
      case 'DELETE': return 'red';
      case 'PATCH': return 'purple';
      default: return 'default';
    }
  };

  const getStatusColor = (status: number) => {
    if (status >= 200 && status < 300) return 'success';
    if (status >= 400 && status < 500) return 'warning';
    if (status >= 500) return 'error';
    return 'default';
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const EndpointCard: React.FC<{ endpoint: ApiEndpoint; category: string }> = ({ endpoint, category }) => (
    <Card 
      size="small" 
      style={{ marginBottom: '16px' }}
      title={
        <Space>
          <Tag color={getMethodColor(endpoint.method)}>{endpoint.method}</Tag>
          <code>{endpoint.path}</code>
          {endpoint.auth && <LockOutlined style={{ color: '#faad14' }} />}
        </Space>
      }
      extra={
        <Button 
          size="small" 
          onClick={() => setSelectedEndpoint(`${category}-${endpoint.method}-${endpoint.path}`)}
        >
          Try It
        </Button>
      }
    >
      <Text>{endpoint.description}</Text>
      
      <Collapse ghost style={{ marginTop: '12px' }}>
        <Panel header="Details" key="details">
          {endpoint.parameters && (
            <>
              <Title level={5}>Parameters</Title>
              <Table
                size="small"
                dataSource={endpoint.parameters}
                columns={[
                  { title: 'Name', dataIndex: 'name', key: 'name' },
                  { title: 'Type', dataIndex: 'type', key: 'type' },
                  { 
                    title: 'Required', 
                    dataIndex: 'required', 
                    key: 'required',
                    render: (required: boolean) => required ? <CheckCircleOutlined style={{ color: '#52c41a' }} /> : <ExclamationCircleOutlined style={{ color: '#faad14' }} />
                  },
                  { title: 'Description', dataIndex: 'description', key: 'description' }
                ]}
                pagination={false}
              />
            </>
          )}
          
          {endpoint.requestBody && (
            <>
              <Title level={5}>Request Body</Title>
              <div style={{ position: 'relative' }}>
                <pre style={{ background: '#f5f5f5', padding: '12px', borderRadius: '4px', fontSize: '12px' }}>
                  {endpoint.requestBody.example}
                </pre>
                <Button
                  size="small"
                  icon={<CopyOutlined />}
                  style={{ position: 'absolute', top: '8px', right: '8px' }}
                  onClick={() => copyToClipboard(endpoint.requestBody!.example)}
                />
              </div>
            </>
          )}
          
          <Title level={5}>Responses</Title>
          {endpoint.responses.map((response, index) => (
            <div key={index} style={{ marginBottom: '12px' }}>
              <Space>
                <Badge status={getStatusColor(response.status)} />
                <Text strong>{response.status}</Text>
                <Text>{response.description}</Text>
              </Space>
              {response.example && (
                <div style={{ marginTop: '8px', position: 'relative' }}>
                  <pre style={{ background: '#f5f5f5', padding: '12px', borderRadius: '4px', fontSize: '12px' }}>
                    {response.example}
                  </pre>
                  <Button
                    size="small"
                    icon={<CopyOutlined />}
                    style={{ position: 'absolute', top: '8px', right: '8px' }}
                    onClick={() => copyToClipboard(response.example!)}
                  />
                </div>
              )}
            </div>
          ))}
        </Panel>
      </Collapse>
    </Card>
  );

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <Title level={1}>
          <ApiOutlined style={{ marginRight: '12px', color: '#1890ff' }} />
          API Documentation
        </Title>
        <Paragraph style={{ fontSize: '16px', color: '#666' }}>
          Complete reference for the Task Management API
        </Paragraph>
      </div>

      <Tabs activeKey={activeTab} onChange={setActiveTab}>
        <Tabs.TabPane tab={<span><BookOutlined />Overview</span>} key="overview">
          <Row gutter={[24, 24]}>
            <Col xs={24} lg={16}>
              <Card>
                <Title level={3}>Getting Started</Title>
                <Paragraph>
                  The Task Management API is a RESTful API that allows you to manage tasks, teams, and projects programmatically.
                  All API endpoints require authentication via JWT tokens.
                </Paragraph>
                
                <Title level={4}>Base URL</Title>
                <div style={{ background: '#f5f5f5', padding: '12px', borderRadius: '4px', marginBottom: '16px' }}>
                  <code>{baseUrl}</code>
                  <Button 
                    size="small" 
                    icon={<CopyOutlined />} 
                    style={{ marginLeft: '8px' }}
                    onClick={() => copyToClipboard(baseUrl)}
                  />
                </div>

                <Title level={4}>Authentication</Title>
                <Paragraph>
                  Include your JWT token in the Authorization header:
                </Paragraph>
                <div style={{ background: '#f5f5f5', padding: '12px', borderRadius: '4px', marginBottom: '16px' }}>
                  <code>Authorization: Bearer YOUR_JWT_TOKEN</code>
                </div>

                <Title level={4}>Response Format</Title>
                <Paragraph>
                  All responses are in JSON format. Paginated endpoints return data in the following structure:
                </Paragraph>
                <pre style={{ background: '#f5f5f5', padding: '12px', borderRadius: '4px' }}>
{`{
  "content": [...],
  "totalElements": 100,
  "totalPages": 10,
  "size": 10,
  "number": 0
}`}
                </pre>
              </Card>
            </Col>
            
            <Col xs={24} lg={8}>
              <Card>
                <Title level={4}>Quick Links</Title>
                <Space direction="vertical" style={{ width: '100%' }}>
                  <Button block onClick={() => setActiveTab('tasks')}>
                    <CheckCircleOutlined /> Task Endpoints
                  </Button>
                  <Button block onClick={() => setActiveTab('teams')}>
                    <TeamOutlined /> Team Endpoints
                  </Button>
                  <Button block onClick={() => setActiveTab('projects')}>
                    <FolderOutlined /> Project Endpoints
                  </Button>
                </Space>
                
                <Divider />
                
                <Alert
                  message="Need Help?"
                  description="Check out our interactive examples and code samples in each endpoint section."
                  type="info"
                  showIcon
                />
              </Card>
            </Col>
          </Row>
        </Tabs.TabPane>

        <Tabs.TabPane tab={<span><CheckCircleOutlined />Tasks</span>} key="tasks">
          <Title level={3}>Task Management Endpoints</Title>
          <Paragraph>
            Manage tasks with full CRUD operations, filtering, and search capabilities.
          </Paragraph>
          {taskEndpoints.map((endpoint, index) => (
            <EndpointCard key={index} endpoint={endpoint} category="tasks" />
          ))}
        </Tabs.TabPane>

        <Tabs.TabPane tab={<span><TeamOutlined />Teams</span>} key="teams">
          <Title level={3}>Team Management Endpoints</Title>
          <Paragraph>
            Create and manage teams, add members, and control permissions.
          </Paragraph>
          {teamEndpoints.map((endpoint, index) => (
            <EndpointCard key={index} endpoint={endpoint} category="teams" />
          ))}
        </Tabs.TabPane>

        <Tabs.TabPane tab={<span><FolderOutlined />Projects</span>} key="projects">
          <Title level={3}>Project Management Endpoints</Title>
          <Paragraph>
            Organize work into projects and track progress across teams.
          </Paragraph>
          {projectEndpoints.map((endpoint, index) => (
            <EndpointCard key={index} endpoint={endpoint} category="projects" />
          ))}
        </Tabs.TabPane>

        <Tabs.TabPane tab={<span><CodeOutlined />Examples</span>} key="examples">
          <Card>
            <Title level={3}>Code Examples</Title>
            
            <Collapse>
              <Panel header="JavaScript/Node.js" key="javascript">
                <pre style={{ background: '#f5f5f5', padding: '16px', borderRadius: '4px' }}>
{`// Get all tasks
const response = await fetch('${baseUrl}/tasks', {
  headers: {
    'Authorization': 'Bearer YOUR_JWT_TOKEN',
    'Content-Type': 'application/json'
  }
});
const tasks = await response.json();

// Create a new task
const newTask = await fetch('${baseUrl}/tasks', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer YOUR_JWT_TOKEN',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    title: 'New Task',
    description: 'Task description',
    priority: 'HIGH'
  })
});`}
                </pre>
              </Panel>
              
              <Panel header="Python" key="python">
                <pre style={{ background: '#f5f5f5', padding: '16px', borderRadius: '4px' }}>
{`import requests

headers = {
    'Authorization': 'Bearer YOUR_JWT_TOKEN',
    'Content-Type': 'application/json'
}

# Get all tasks
response = requests.get('${baseUrl}/tasks', headers=headers)
tasks = response.json()

# Create a new task
new_task = {
    'title': 'New Task',
    'description': 'Task description',
    'priority': 'HIGH'
}
response = requests.post('${baseUrl}/tasks', json=new_task, headers=headers)`}
                </pre>
              </Panel>
              
              <Panel header="cURL" key="curl">
                <pre style={{ background: '#f5f5f5', padding: '16px', borderRadius: '4px' }}>
{`# Get all tasks
curl -X GET "${baseUrl}/tasks" \\
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \\
  -H "Content-Type: application/json"

# Create a new task
curl -X POST "${baseUrl}/tasks" \\
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "title": "New Task",
    "description": "Task description",
    "priority": "HIGH"
  }'`}
                </pre>
              </Panel>
            </Collapse>
          </Card>
        </Tabs.TabPane>
      </Tabs>
    </div>
  );
};

export default ApiDocumentationPage;
