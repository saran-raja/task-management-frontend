import React from 'react';
import { Card, Typography, Space, Button } from 'antd';
import { ProjectOutlined, FullscreenOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import KanbanPreview from './KanbanPreview';

const { Title, Text } = Typography;

import type { Task as TaskType } from '../../types/task';

interface Task extends TaskType {
  projectName?: string;
}

interface Project {
  id: string;
  name: string;
  description?: string;
  status: string;
}

interface ProjectKanbanWidgetProps {
  project: Project;
  tasks: Task[];
  maxTasksPerColumn?: number;
}

const ProjectKanbanWidget: React.FC<ProjectKanbanWidgetProps> = ({ 
  project, 
  tasks, 
  maxTasksPerColumn = 2 
}) => {
  const projectTasks = tasks.filter(task => task.projectId === project.id);

  return (
    <Card
      title={
        <Space>
          <ProjectOutlined />
          <div>
            <Title level={5} style={{ margin: 0 }}>
              {project.name}
            </Title>
            <Text type="secondary" style={{ fontSize: '12px' }}>
              {projectTasks.length} tasks
            </Text>
          </div>
        </Space>
      }
      extra={
        <Link to={`/projects/${project.id}`}>
          <Button type="text" size="small" icon={<FullscreenOutlined />}>
            View Project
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
        tasks={projectTasks}
        projectId={project.id}
        showAddButton={false}
        maxTasksPerColumn={maxTasksPerColumn}
      />
    </Card>
  );
};

export default ProjectKanbanWidget;
