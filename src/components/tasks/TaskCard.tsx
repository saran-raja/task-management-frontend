// @ts-nocheck
import React from 'react';
import { AppButton as Button, AppCard as Card, AppTag as Tag, AppTypography as Typography, AppBadge as Badge } from '../../ui';
import { 
  MoreOutlined, 
  UserOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  TagOutlined
} from '@ant-design/icons';
import { Task, TaskPriority, TaskStatus } from '../../types/task.types';
import { getPriorityColor, getStatusColor } from '../../utils/taskUtils';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';

const { Text } = Typography;

interface TaskCardProps {
  task: Task;
  onEdit?: (task: Task) => void;
  onDelete?: (taskId: string) => void;
  onStatusChange?: (taskId: string, status: TaskStatus) => void;
  showProject?: boolean;
  className?: string;
}

const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onEdit,
  onDelete,
  onStatusChange,
  showProject = true,
  className = ''
}) => {
  const navigate = useNavigate();
  const priorityColor = getPriorityColor(task.priority);
  const statusColor = getStatusColor(task.status);

  const menuItems = [
    {
      key: 'edit',
      label: 'Edit',
      onClick: () => onEdit?.(task)
    },
    {
      key: 'delete',
      danger: true,
      label: 'Delete',
      onClick: () => onDelete?.(task.id)
    }
  ].filter(Boolean);

  const statusOptions = Object.values(TaskStatus).map(status => ({
    key: status,
    label: (
      <div onClick={() => onStatusChange?.(task.id, status)}>
        <Tag color={getStatusColor(status)} style={{ width: '100%', textAlign: 'center' }}>
          {status.replace('_', ' ')}
        </Tag>
      </div>
    )
  }));

  const handleCardClick = (e: React.MouseEvent) => {
    // Don't navigate if clicking on a button or link
    if ((e.target as HTMLElement).closest('button, a, .ant-dropdown-trigger')) {
      return;
    }
    navigate(`/tasks/${task.id}`);
  };

  return (
    <Card 
      className={`task-card ${className}`}
      hoverable
      onClick={handleCardClick}
      style={{ marginBottom: 16, cursor: 'pointer' }}
      bodyStyle={{ padding: '16px' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ flex: 1, marginRight: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
            <Text strong ellipsis style={{ marginRight: 8, fontSize: 16 }}>
              {task.title}
            </Text>
            <Tag color={priorityColor} style={{ textTransform: 'capitalize' }}>
              {task.priority.toLowerCase()}
            </Tag>
          </div>
          
          {task.description && (
            <Text type="secondary" ellipsis style={{ display: 'block', marginBottom: 8 }}>
              {task.description}
            </Text>
          )}
          
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
            <Tooltip title="Status">
              <Tag icon={<CheckCircleOutlined />} color={statusColor}>
                {task.status.replace('_', ' ')}
              </Tag>
            </Tooltip>
            
            {task.dueDate && (
              <Tooltip title="Due date">
                <Tag icon={<ClockCircleOutlined />}>
                  {dayjs(task.dueDate).format('MMM D, YYYY')}
                </Tag>
              </Tooltip>
            )}
            
            {task.project && showProject && (
              <Tooltip title="Project">
                <Tag 
                  icon={<TagOutlined />}
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/projects/${task.project?.id}`);
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  {task.project.name}
                </Tag>
              </Tooltip>
            )}
          </div>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
          <Dropdown menu={{ items: menuItems }} trigger={['click']}>
            <Button 
              type="text" 
              icon={<MoreOutlined />} 
              onClick={(e) => e.stopPropagation()}
            />
          </Dropdown>
          
          <div style={{ marginTop: 'auto' }}>
            {task.assignee && typeof task.assignee === 'object' && 'name' in task.assignee ? (
              <Tooltip title={task.assignee.name}>
                <div 
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    backgroundColor: '#1890ff',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 14,
                    fontWeight: 'bold',
                    marginTop: 8
                  }}
                >
                  {task.assignee.name.charAt(0).toUpperCase()}
                </div>
              </Tooltip>
            ) : (
              <Tooltip title="Unassigned">
                <div 
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    backgroundColor: '#f0f0f0',
                    color: '#8c8c8c',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 14,
                    marginTop: 8
                  }}
                >
                  <UserOutlined />
                </div>
              </Tooltip>
            )}
          </div>
        </div>
      </div>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
        <div>
          {task.tags && task.tags.length > 0 && (
            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              {task.tags.slice(0, 3).map((tag, index) => (
                <Tag key={index} color="blue">
                  {tag}
                </Tag>
              ))}
              {task.tags.length > 3 && (
                <Tag>+{task.tags.length - 3} more</Tag>
              )}
            </div>
          )}
        </div>
        
        <div>
          <Dropdown menu={{ items: statusOptions }} trigger={['click']} placement="bottomRight">
            <Button 
              size="small" 
              type="text"
              onClick={(e) => e.stopPropagation()}
            >
              <span style={{ marginRight: 4 }}>Status</span>
              <span style={{ color: statusColor }}>▼</span>
            </Button>
          </Dropdown>
        </div>
      </div>
    </Card>
  );
};

export default TaskCard;
