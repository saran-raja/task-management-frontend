import React from 'react';
import { Card, Empty, Tag, Tooltip, Typography, Button } from 'antd';
import { SyncOutlined, EditOutlined } from '@ant-design/icons';
import type { Task } from '../types';
import type { Priority, TaskStatus } from '@/types/task';

// Import constants from shared file
import { TASK_STATUS, TASK_PRIORITY } from '../constants';

// Priority labels mapping using the shared TASK_PRIORITY
const PRIORITY_LABELS: Record<Priority, string> = {
  [TASK_PRIORITY.LOW]: 'Low',
  [TASK_PRIORITY.MEDIUM]: 'Medium',
  [TASK_PRIORITY.HIGH]: 'High',
  [TASK_PRIORITY.URGENT]: 'Urgent'
};

// Priority colors mapping using the shared TASK_PRIORITY
const PRIORITY_COLORS: Record<Priority, string> = {
  [TASK_PRIORITY.LOW]: '#52c41a',
  [TASK_PRIORITY.MEDIUM]: '#1890ff',
  [TASK_PRIORITY.HIGH]: '#faad14',
  [TASK_PRIORITY.URGENT]: '#f5222d'
};
import StatusTag from './StatusTag';
import PriorityTag from './PriorityTag';
import dayjs from 'dayjs';
import WorkflowEditorDrawer from './WorkflowEditorDrawer';

type StatusTagMap = {
  [key in TaskStatus]: {
    color: 'default' | 'success' | 'processing' | 'error' | 'warning';
    text: string;
    icon: React.ReactNode;
  };
};

export interface KanbanStatus {
  key: string;
  title: string;
  status: TaskStatus;
  color: string;
  icon?: React.ReactNode;
}

interface KanbanBoardProps {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  loading: boolean;
  statuses?: KanbanStatus[];
}

const LEGACY_STATUS_COLUMNS: KanbanStatus[] = [
  { key: 'todo', title: 'To Do', status: TASK_STATUS.TODO, color: 'default', icon: null },
  { key: 'inProgress', title: 'In Progress', status: TASK_STATUS.IN_PROGRESS, color: 'processing', icon: <SyncOutlined spin /> },
  { key: 'inReview', title: 'In Review', status: TASK_STATUS.IN_REVIEW, color: 'warning', icon: null },
  { key: 'done', title: 'Done', status: TASK_STATUS.DONE, color: 'success', icon: null },
  { key: 'cancelled', title: 'Cancelled', status: TASK_STATUS.CANCELLED, color: 'error', icon: null },
  { key: 'blocked', title: 'Blocked', status: TASK_STATUS.BLOCKED, color: 'error', icon: null }
];

const KanbanBoard: React.FC<KanbanBoardProps> = ({
  tasks,
  onTaskClick,
  onStatusChange,
  loading,
  statuses
}) => {
  // Use dynamic statuses if provided, otherwise fallback to legacy
  const columns = statuses && statuses.length > 0 ? statuses : LEGACY_STATUS_COLUMNS;

  const getPriorityColor = (priority?: Priority): string => {
    return priority ? (PRIORITY_COLORS[priority] || '#d9d9d9') : '#d9d9d9';
  };

  const getPriorityLabel = (priority?: Priority): string => {
    return priority ? (PRIORITY_LABELS[priority] || 'Unknown') : 'Unassigned';
  };

  const getStatusInfo = (status: TaskStatus) => {
    const found = columns.find(col => col.status === status);
    return found ? { color: found.color, text: found.title, icon: found.icon || null } : { color: 'default' as const, text: status, icon: null };
  };

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('taskId', taskId);
  };

  const handleDrop = (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    if (taskId) {
      onStatusChange(taskId, status);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const [drawerVisible, setDrawerVisible] = React.useState(false);
  const [localStatuses, setLocalStatuses] = React.useState<KanbanStatus[]>(columns);

  React.useEffect(() => {
    setLocalStatuses(columns);
  }, [statuses]);

  const handleStatusesChange = (newStatuses: KanbanStatus[]) => {
    setLocalStatuses(newStatuses);
  };

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', marginBottom: 8 }}>
        <Button icon={<EditOutlined />} onClick={() => setDrawerVisible(true)} size="small">Edit Workflow</Button>
      </div>
      <div className="kanban-board" style={{ 
        display: 'flex', 
        gap: '16px', 
        overflowX: 'auto',
        padding: '8px 0',
        minHeight: 'calc(100vh - 200px)'
      }}>
        {localStatuses.map(column => {
        const columnTasks = tasks.filter(task => task.status === column.status);
        const statusInfo = getStatusInfo(column.status);
        
        return (
          <div 
            key={column.key} 
            style={{ 
              minWidth: '300px', 
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: '8px'
            }}
            onDrop={(e) => handleDrop(e, column.status)}
            onDragOver={handleDragOver}
          >
            <div style={{ 
              marginBottom: '8px', 
              padding: '8px 12px',
              background: '#f0f2f5',
              borderRadius: '4px',
              fontWeight: 500,
              fontSize: '14px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {statusInfo.icon}
                <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 500 }}>
                  {column.title}
                </h4>
              </div>
              <Tag color={statusInfo.color} style={{ margin: 0 }}>
                {columnTasks.length}
              </Tag>
            </div>
            
            <div style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              gap: '8px',
              flex: 1,
              minHeight: '100px'
            }}>
              {columnTasks.map(task => (
                <Card
                  key={task.id}
                  hoverable
                  draggable
                  onDragStart={(e) => handleDragStart(e, task.id)}
                  onClick={() => onTaskClick(task)}
                  style={{ 
                    marginBottom: 0,
                    borderLeft: `3px solid ${getPriorityColor(task.priority)}`,
                    borderRadius: '6px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.08)'
                  }}
                  bodyStyle={{ 
                    padding: '14px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px'
                  }}
                >
                  {/* Task Title */}
                  <div style={{ 
                    fontWeight: 600, 
                    fontSize: '14px',
                    lineHeight: '1.4',
                    color: '#262626'
                  }}>
                    {task.title}
                  </div>

                  {/* Task Description Preview */}
                  {task.description && (
                    <div style={{
                      fontSize: '12px',
                      color: '#8c8c8c',
                      lineHeight: '1.3',
                      maxHeight: '32px',
                      overflow: 'hidden',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical'
                    }}>
                      {task.description}
                    </div>
                  )}
                  
                  {/* Priority and Status Row */}
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    <PriorityTag priority={task.priority} />
                    <StatusTag status={task.status} />
                  </div>

                  {/* Due Date and Progress */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '11px'
                  }}>
                    {task.dueDate && (
                      <div style={{ 
                        color: dayjs(task.dueDate).isBefore(dayjs(), 'day') ? '#f5222d' : '#8c8c8c',
                        fontWeight: dayjs(task.dueDate).isBefore(dayjs(), 'day') ? 600 : 'normal',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '2px 6px',
                        borderRadius: '3px',
                        backgroundColor: dayjs(task.dueDate).isBefore(dayjs(), 'day') ? '#fff1f0' : '#f5f5f5'
                      }}>
                        📅 {dayjs(task.dueDate).format('MMM D, YYYY')}
                      </div>
                    )}
                    
                    {/* Task Progress Indicator */}
                    {task.estimatedHours && (
                      <div style={{
                        fontSize: '11px',
                        color: '#595959',
                        padding: '2px 6px',
                        borderRadius: '3px',
                        backgroundColor: '#f0f2f5'
                      }}>
                        ⏱️ {task.estimatedHours}h
                      </div>
                    )}
                  </div>

                  {/* Tags/Labels */}
                  {task.tags && task.tags.length > 0 && (
                    <div style={{
                      display: 'flex',
                      gap: '4px',
                      flexWrap: 'wrap'
                    }}>
                      {task.tags.slice(0, 3).map((tag, index) => (
                        <Tag
                          key={index}
                          style={{
                            fontSize: '10px',
                            margin: 0,
                            borderRadius: '8px',
                            backgroundColor: '#f0f2f5',
                            border: 'none',
                            color: '#595959',
                            padding: '2px 6px',
                            height: 'auto',
                            lineHeight: '1.2'
                          }}
                        >
                          {tag}
                        </Tag>
                      ))}
                      {task.tags.length > 3 && (
                        <Tag
                          style={{
                            fontSize: '10px',
                            margin: 0,
                            borderRadius: '8px',
                            backgroundColor: '#e6f7ff',
                            border: 'none',
                            color: '#1890ff',
                            padding: '2px 6px',
                            height: 'auto',
                            lineHeight: '1.2'
                          }}
                        >
                          +{task.tags.length - 3}
                        </Tag>
                      )}
                    </div>
                  )}
                  
                  {/* Assignee and Reporter */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingTop: '4px',
                    borderTop: '1px solid #f0f0f0'
                  }}>
                    {task.assignee && (
                      <Tooltip title={`Assigned to: ${task.assignee.name}`}>
                        <div style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '6px'
                        }}>
                          <div style={{
                            width: '24px',
                            height: '24px',
                            borderRadius: '50%',
                            background: '#1890ff',
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '11px',
                            fontWeight: 'bold'
                          }}>
                            {task.assignee.name?.charAt(0).toUpperCase() || '?'}
                          </div>
                          <span style={{ fontSize: '11px', color: '#595959', fontWeight: 500 }}>
                            {task.assignee.name}
                          </span>
                        </div>
                      </Tooltip>
                    )}

                    {/* Task ID */}
                    <div style={{
                      fontSize: '10px',
                      color: '#bfbfbf',
                      fontFamily: 'monospace'
                    }}>
                      #{task.id.slice(-6)}
                    </div>
                  </div>
                </Card>
              ))}
              
              {columnTasks.length === 0 && !loading && (
                <div style={{ 
                  padding: '16px', 
                  textAlign: 'center', 
                  color: '#bfbfbf',
                  border: '1px dashed #d9d9d9',
                  borderRadius: '4px',
                  fontSize: '13px',
                  marginTop: '8px'
                }}>
                  No tasks in this column
                </div>
              )}
              
              {loading && columnTasks.length === 0 && (
                <div style={{ 
                  textAlign: 'center', 
                  padding: '16px',
                  color: '#8c8c8c',
                  fontSize: '13px'
                }}>
                  <SyncOutlined spin style={{ marginRight: '8px' }} />
                  Loading tasks...
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
      <WorkflowEditorDrawer
        visible={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        statuses={localStatuses}
        onStatusesChange={handleStatusesChange}
      />
    </>
  );
};

export default KanbanBoard;
