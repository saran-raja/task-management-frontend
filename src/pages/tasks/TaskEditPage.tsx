import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Spin, Result, Button } from 'antd';
import { useGetTaskByIdQuery } from '@/services/api/taskApi';
import TaskForm from '@/components/tasks/TaskForm';

const TaskEditPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const { data: task, isLoading, isError } = useGetTaskByIdQuery(id || '', {
    skip: !id,
  });
  
  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '24px' }}>
        <Spin size="large" />
      </div>
    );
  }
  
  if (isError || !task) {
    return (
      <Result
        status="error"
        title="Failed to load task"
        subTitle="The task you are trying to edit could not be loaded."
        extra={[
          <Button type="primary" key="back" onClick={() => navigate('/tasks')}>
            Back to Tasks
          </Button>,
        ]}
      />
    );
  }
  
  return <TaskForm isEdit={true} />;
};

export default TaskEditPage;
