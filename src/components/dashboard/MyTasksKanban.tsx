import React from 'react';
import { Card, Typography, Space, Button, Avatar } from 'antd';
import { UserOutlined, EyeOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { useAppSelector } from '../../redux/hooks';
import KanbanPreview from './KanbanPreview';

const { Title, Text } = Typography;

import type { Task as TaskType } from '../../types/task';

interface Task extends TaskType {
  projectName?: string;
}

interface MyTasksKanbanProps {
  tasks: Task[];
  maxTasksPerColumn?: number;
}

const MyTasksKanban: React.FC<MyTasksKanbanProps> = ({ 
  tasks, 
  maxTasksPerColumn = 3 
}) => {
  const user = useAppSelector((state) => state.auth.user);
  
  // Filter tasks assigned to current user
  const myTasks = tasks.filter(task => 
    task.assigneeId === user?.id || task.assignee?.id === user?.id
  );

  const completedToday = myTasks.filter(task => 
    task.status === 'DONE' && 
    task.dueDate && 
    new Date(task.dueDate).toDateString() === new Date().toDateString()
  ).length;

  return (
    <Card
      title={
        <Space>
          <Avatar 
            size={24} 
            src={user?.avatarUrl} 
            icon={<UserOutlined />}
          />
          <div>
            <Title level={5} style={{ margin: 0 }}>
              My Tasks
            </Title>
            <Text type="secondary" style={{ fontSize: '12px' }}>
              {myTasks.length} assigned • {completedToday} completed today
            </Text>
          </div>
        </Space>
      }
      extra={
        <Link to="/tasks">
          <Button type="text" size="small" icon={<EyeOutlined />}>
            View All
          </Button>
        </Link>
      }
      style={{ 
        height: '100%',
        borderRadius: '12px',
        border: '1px solid #e8e8e8'
      }}
      bodyStyle={{ 
        padding: '16px',
        height: 'calc(100% - 57px)',
        overflow: 'hidden'
      }}
    >
      <KanbanPreview 
        tasks={myTasks}
        showAddButton={true}
        maxTasksPerColumn={maxTasksPerColumn}
      />
    </Card>
  );
};

export default MyTasksKanban;
