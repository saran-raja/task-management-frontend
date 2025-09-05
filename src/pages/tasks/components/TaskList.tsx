import React from 'react';
import { useHasPermission } from '@/hooks/usePermissions';
import { Tooltip } from 'antd';
import { List, Typography, Tag, Space, Button } from 'antd';
import { Task, TaskStatus } from '@/types/task';
import { Link } from 'react-router-dom';
import { CheckCircleOutlined, ClockCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';

interface TaskListProps {
  teamId?: string;
}

const statusColors: Record<TaskStatus, string> = {
  TODO: 'default',
  IN_PROGRESS: 'processing',
  IN_REVIEW: 'processing',
  BLOCKED: 'warning',
  DONE: 'success',
  CANCELLED: 'error',
};

const statusIcons: Record<TaskStatus, React.ReactNode> = {
  TODO: <ClockCircleOutlined />,
  IN_PROGRESS: <ClockCircleOutlined style={{ color: '#1890ff' }} />,
  IN_REVIEW: <ClockCircleOutlined style={{ color: '#faad14' }} />,
  BLOCKED: <CloseCircleOutlined style={{ color: '#faad14' }} />,
  DONE: <CheckCircleOutlined style={{ color: '#52c41a' }} />,
  CANCELLED: <CloseCircleOutlined style={{ color: '#ff4d4f' }} />,
};

const TaskList: React.FC<TaskListProps> = ({ teamId }) => {
  // In a real app, you would fetch tasks for the team here
  const tasks: Task[] = []; // Replace with actual data fetching

  // RBAC: Get permissions
  const hasEdit = useHasPermission('TASK_EDIT');
  const hasDelete = useHasPermission('TASK_DELETE');

  return (
    <List
      itemLayout="vertical"
      size="large"
      dataSource={tasks}
      renderItem={(task) => (
        <List.Item
          key={task.id}
          actions={[
            <Space>
              <Tag color={statusColors[task.status]}>
                {statusIcons[task.status]} {task.status.replace('_', ' ')}
              </Tag>
              {task.dueDate && (
                <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
              )}
              {/* RBAC: Edit button */}
              <Tooltip title={hasEdit ? 'Edit Task' : 'You do not have permission to edit this task'}>
                <Button
                  type="text"
                  icon={<CheckCircleOutlined />}
                  disabled={!hasEdit}
                  // Add onClick handler if edit is implemented
                />
              </Tooltip>
              {/* RBAC: Delete button */}
              <Tooltip title={hasDelete ? 'Delete Task' : 'You do not have permission to delete this task'}>
                <Button
                  type="text"
                  danger
                  icon={<CloseCircleOutlined />}
                  disabled={!hasDelete}
                  // Add onClick handler if delete is implemented
                />
              </Tooltip>
            </Space>,
          ]}
          extra={[
            <Button key="view" type="link">
              <Link to={`/tasks/${task.id}`}>View Details</Link>
            </Button>,
          ]}
        >
          <List.Item.Meta
            title={
              <Link to={`/tasks/${task.id}`}>
                {task.title}
              </Link>
            }
            description={
              <Typography.Paragraph 
                ellipsis={{ rows: 2, expandable: true, symbol: 'more' }}
              >
                {task.description}
              </Typography.Paragraph>
            }
          />
        </List.Item>
      )}
      locale={{
        emptyText: 'No tasks found for this team.'
      }}
    />
  );
};

export default TaskList;
