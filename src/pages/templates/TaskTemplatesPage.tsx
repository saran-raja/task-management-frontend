import React from 'react';
import { Card, Typography } from 'antd';
import TaskTemplateManager from '../../components/templates/TaskTemplateManager';

const { Title } = Typography;

const TaskTemplatesPage: React.FC = () => {
  return (
    <div style={{ padding: '24px' }}>
      <div style={{ marginBottom: '24px' }}>
        <Title level={2}>Task Templates</Title>
        <Typography.Text type="secondary">
          Manage task templates to standardize and streamline task creation across your projects.
        </Typography.Text>
      </div>
      
      <TaskTemplateManager />
    </div>
  );
};

export default TaskTemplatesPage;
