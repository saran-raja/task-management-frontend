import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TaskForm from '@/components/tasks/TaskForm';
import TaskTemplateSelector from '../../components/tasks/TaskTemplateSelector';
import { Card, Typography, Button, Space } from 'antd';
import { FileTextOutlined, PlusOutlined } from '@ant-design/icons';
import styled from 'styled-components';

const { Title } = Typography;

const PageContainer = styled.div`
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
`;

const TaskCreatePage: React.FC = () => {
  const navigate = useNavigate();
  const [showTemplateSelector, setShowTemplateSelector] = useState(false);

  const handleTaskCreatedFromTemplate = (taskId: string) => {
    navigate(`/tasks/${taskId}`);
  };

  return (
    <PageContainer>
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <Title level={3} style={{ margin: 0 }}>Create New Task</Title>
          <Space>
            <Button
              icon={<FileTextOutlined />}
              onClick={() => setShowTemplateSelector(true)}
            >
              Use Template
            </Button>
          </Space>
        </div>
        <TaskForm />
      </Card>

      <TaskTemplateSelector
        visible={showTemplateSelector}
        onCancel={() => setShowTemplateSelector(false)}
        onTaskCreated={handleTaskCreatedFromTemplate}
      />
    </PageContainer>
  );
};

export default TaskCreatePage;
