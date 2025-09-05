import React from 'react';
import { Card, Row, Col, Typography, Tag, Button, Space } from 'antd';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { TaskTimer } from '../components/time-tracking';

const { Title, Text, Paragraph } = Typography;

interface Task {
  id: string;
  title: string;
  description: string;
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  assignee: string;
  dueDate: string;
  projectName: string;
}

interface TaskDetailWithTimerProps {
  task: Task;
}

const TaskDetailWithTimer: React.FC<TaskDetailWithTimerProps> = ({ task }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'TODO': return 'default';
      case 'IN_PROGRESS': return 'processing';
      case 'DONE': return 'success';
      default: return 'default';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'LOW': return 'green';
      case 'MEDIUM': return 'orange';
      case 'HIGH': return 'red';
      default: return 'default';
    }
  };

  return (
    <div style={{ padding: '24px' }}>
      <Row gutter={[24, 24]}>
        {/* Task Details */}
        <Col span={16}>
          <Card
            title={
              <Space>
                <Title level={3} style={{ margin: 0 }}>
                  {task.title}
                </Title>
                <Tag color={getStatusColor(task.status)}>{task.status}</Tag>
                <Tag color={getPriorityColor(task.priority)}>{task.priority}</Tag>
              </Space>
            }
            extra={
              <Space>
                <Button icon={<EditOutlined />}>Edit</Button>
                <Button danger icon={<DeleteOutlined />}>Delete</Button>
              </Space>
            }
          >
            <Space direction="vertical" style={{ width: '100%' }}>
              <div>
                <Text strong>Project: </Text>
                <Text>{task.projectName}</Text>
              </div>
              
              <div>
                <Text strong>Assignee: </Text>
                <Text>{task.assignee}</Text>
              </div>
              
              <div>
                <Text strong>Due Date: </Text>
                <Text>{new Date(task.dueDate).toLocaleDateString()}</Text>
              </div>
              
              <div>
                <Text strong>Description:</Text>
                <Paragraph style={{ marginTop: 8 }}>
                  {task.description}
                </Paragraph>
              </div>
            </Space>
          </Card>
        </Col>

        {/* Time Tracking */}
        <Col span={8}>
          <TaskTimer 
            taskId={task.id} 
            taskTitle={task.title}
          />
        </Col>
      </Row>
    </div>
  );
};

export default TaskDetailWithTimer;
