// @ts-nocheck
import React, { useState, useEffect, useCallback } from 'react';
import { 
  AppButton as Button, 
  AppCard as Card, 
  AppAvatar as Avatar, 
  AppTag as Tag, 
  AppStatistic as Statistic, 
  AppSpin as Spin, 
  AppModal as Modal, 
  AppCol as Col, 
  AppRow as Row, 
  AppTypography as Typography, 
  AppForm as Form, 
  AppInput as Input, 
  AppSelect as Select, 
  AppDatePicker as DatePicker, 
  AppMessage as message 
} from '../../ui';
import { 
  MoreOutlined, 
  PlusOutlined, 
  ArrowRightOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  SyncOutlined,
  CloseCircleOutlined
} from '@ant-design/icons';
import { Task, TaskStatus } from '../../types/task.types';
import { TaskPriority } from '../../types/task.types';
import { useUpdateTaskMutation } from '../../services/taskService';
import { message } from 'antd';
import dayjs from 'dayjs';
import VideoCallModal from './VideoCallModal';

const { Text } = Typography;

interface KanbanBoardProps {
  tasks: Task[];
  loading?: boolean;
  onTaskClick?: (task: Task) => void;
  onAddTask?: (status: TaskStatus) => void;
  statusColumns?: StatusColumn[]; // Optional, for custom workflows
  wipLimits?: Record<string, number>; // Optional WIP limits by status key
  groupByDefault?: string; // Optional default swimlane/grouping
}

interface StatusColumn {
  id: TaskStatus;
  title: string;
  icon: React.ReactNode;
  color: string;
  wipLimit?: number;
}

const defaultStatusColumns: StatusColumn[] = [
  {
    id: TaskStatus.TODO,
    title: 'To Do',
    icon: <ClockCircleOutlined />,
    color: '#8c8c8c'
  },
  {
    id: TaskStatus.IN_PROGRESS,
    title: 'In Progress',
    icon: <SyncOutlined spin />,
    color: '#1890ff'
  },
  {
    id: TaskStatus.IN_REVIEW,
    title: 'In Review',
    icon: <ClockCircleOutlined />,
    color: '#faad14'
  },
  {
    id: TaskStatus.DONE,
    title: 'Done',
    icon: <CheckCircleOutlined />,
    color: '#52c41a'
  },
  {
    id: TaskStatus.CANCELLED,
    title: 'Cancelled',
    icon: <CloseCircleOutlined />,
    color: '#ff4d4f'
  }
];

const priorityColors: Record<TaskPriority, string> = {
  [TaskPriority.LOW]: '#8c8c8c',
  [TaskPriority.MEDIUM]: '#1890ff',
  [TaskPriority.HIGH]: '#fa8c16',
  [TaskPriority.URGENT]: '#f5222d'
};

const KanbanBoard: React.FC<KanbanBoardProps> = ({
  tasks,
  loading = false,
  onTaskClick,
  onAddTask,
  statusColumns,
  wipLimits,
  groupByDefault
}) => {
  // Helper: Generate color from string
  const stringToColor = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    let color = '#';
    for (let i = 0; i < 3; i++) {
      const value = (hash >> (i * 8)) & 0xff;
      color += ('00' + value.toString(16)).substr(-2);
    }
    return color;
  };

  const [groupBy, setGroupBy] = React.useState<'none' | 'assignee' | 'priority'>(groupByDefault === 'assignee' || groupByDefault === 'priority' ? groupByDefault : 'none');

  // Group tasks by swimlane
  const getSwimlanes = (tasks: Task[]) => {
    if (groupBy === 'assignee') {
      const lanes: Record<string, Task[]> = {};
      tasks.forEach(task => {
        const key = task.assignee?.name || 'Unassigned';
        if (!lanes[key]) lanes[key] = [];
        lanes[key].push(task);
      });
      return lanes;
    } else if (groupBy === 'priority') {
      const lanes: Record<string, Task[]> = {};
      tasks.forEach(task => {
        const key = task.priority || 'Unassigned';
        if (!lanes[key]) lanes[key] = [];
        lanes[key].push(task);
      });
      return lanes;
    }
    return { All: tasks };
  };

  const [updateTask] = useUpdateTaskMutation();

  const handleDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;

    // Dropped outside the list
    if (!destination) {
      return;
    }

    // Dropped in the same position
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    try {
      // Update task status
      await updateTask({
        id: draggableId,
        task: { status: destination.droppableId as TaskStatus }
      }).unwrap();
      
      message.success('Task status updated');
    } catch (error) {
      console.error('Failed to update task status:', error);
      message.error('Failed to update task status');
    }
  };

  const getTasksByStatus = (status: TaskStatus) => {
    return tasks.filter(task => task.status === status);
  };

  const renderTaskCard = (task: Task, index: number) => {
    // Card color coding
    let cardBorderColor: string | undefined = undefined;

    const menuItems: MenuProps['items'] = [
      {
        key: 'edit',
        label: 'Edit',
        onClick: () => onTaskClick?.(task)
      },
      {
        key: 'delete',
        danger: true,
        label: 'Delete',
        onClick: () => console.log('Delete:', task.id)
      }
    ];

    return (
      <Draggable key={task.id} draggableId={task.id} index={index}>
        {(provided) => (
          <div
            ref={provided.innerRef}
            {...provided.draggableProps}
            {...provided.dragHandleProps}
            className="kanban-task-card"
            onClick={() => onTaskClick?.(task)}
            style={{
              marginBottom: '8px',
              padding: '12px',
              backgroundColor: '#fff',
              borderRadius: '4px',
              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.1)',
              cursor: 'pointer',
              transition: 'all 0.2s',
              borderLeft: cardBorderColor ? `6px solid ${cardBorderColor}` : undefined,
              ...provided.draggableProps.style
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <Text strong ellipsis style={{ maxWidth: '80%' }}>
                {task.title}
              </Text>
              <Dropdown menu={{ items: menuItems }} trigger={['click']}>
                <Button 
                  type="text" 
                  size="small" 
                  icon={<MoreOutlined />} 
                  onClick={(e) => e.stopPropagation()}
                />
              </Dropdown>
            </div>
            {task.dueDate && (
              <div style={{ marginBottom: '8px' }}>
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  Due: {dayjs(task.dueDate).format('MMM D, YYYY')}
                </Text>
              </div>
            )}
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Badge 
                color={priorityColors[task.priority]}
                text={task.priority}
                style={{ textTransform: 'capitalize' }}
              />
              
              {task.assignee && (
                <div className="task-assignee">
                  <span style={{ 
                    width: '24px', 
                    height: '24px', 
                    borderRadius: '50%', 
                    backgroundColor: '#1890ff', 
                    color: '#fff',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '12px',
                    marginLeft: '8px'
                  }}>
                    {task.assignee.name.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </Draggable>
    );
  };

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}><Spin size="large" /></div>;
  }

  const [videoCallVisible, setVideoCallVisible] = React.useState(false);
  const roomName = 'KanbanBoardRoom'; // Replace with project/board id for uniqueness

  return (
    <>
      <div style={{ marginBottom: 16, display: 'flex', gap: 16, alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ fontWeight: 500 }}>Group by:</span>
          <select value={groupBy} onChange={e => setGroupBy(e.target.value as any)} style={{ padding: '4px 8px', borderRadius: 4 }}>
            <option value="none">None</option>
            <option value="assignee">Assignee</option>
            <option value="priority">Priority</option>
          </select>
        </div>
        <div>
          <button
            style={{
              background: '#722ed1', color: '#fff', border: 'none', borderRadius: 4, padding: '6px 16px', fontWeight: 500, cursor: 'pointer', marginRight: 8
            }}
            onClick={() => setVideoCallVisible(true)}
          >
            Start Video Call
          </button>
          {videoCallVisible && (
            <span style={{ color: '#52c41a', fontWeight: 600, marginLeft: 8 }}>
              ● Call in progress
            </span>
          )}
        </div>
      </div>
      <VideoCallModal visible={videoCallVisible} roomName={roomName} onClose={() => setVideoCallVisible(false)} />
      <DragDropContext onDragEnd={handleDragEnd}>
        <div style={{ 
          display: 'flex', 
          gap: '16px', 
          overflowX: 'auto',
          padding: '8px',
          minHeight: 'calc(100vh - 200px)'
        }}>
          {(statusColumns || defaultStatusColumns).map((column) => {
            // Apply WIP limit override if provided via prop
            const wipLimit = (wipLimits && wipLimits[column.id]) || column.wipLimit;
            const columnWithWip = { ...column, wipLimit };
          const columnTasks = getTasksByStatus(column.id);
          
          return (
            <Droppable key={column.id} droppableId={column.id}>
              {(provided) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  style={{
                    flex: 1,
                    minWidth: '280px',
                    backgroundColor: columnWithWip.wipLimit && columnTasks.length > columnWithWip.wipLimit ? '#fff1f0' : '#f5f5f5',
                    borderRadius: '8px',
                    padding: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    maxHeight: 'calc(100vh - 220px)',
                    overflowY: 'auto',
                    border: columnWithWip.wipLimit && columnTasks.length > columnWithWip.wipLimit ? '2px solid #f5222d' : undefined
                  }}
                >
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    marginBottom: '16px',
                    padding: '0 8px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ color: column.color }}>{column.icon}</span>
                      <Text strong>{column.title}</Text>
                      <Badge 
                        count={columnTasks.length} 
                        style={{ backgroundColor: column.color }}
                      />
                      {typeof columnWithWip.wipLimit === 'number' && (
                        <span style={{
                          marginLeft: 8,
                          fontWeight: 500,
                          color: columnTasks.length > columnWithWip.wipLimit ? '#f5222d' : '#8c8c8c',
                          fontSize: 13
                        }}>
                          WIP: {columnTasks.length}/{columnWithWip.wipLimit}
                        </span>
                      )}
                    </div>
                    <Button 
                      type="text" 
                      size="small" 
                      icon={<PlusOutlined />} 
                      onClick={() => onAddTask?.(column.id)}
                    />
                  </div>
                  
                  <div style={{ flex: 1, minHeight: '40px' }}>
  {(() => {
    const swimlanes = getSwimlanes(columnTasks);
    const swimlaneKeys = Object.keys(swimlanes);
    if (swimlaneKeys.length === 0) {
      return (
        <Empty 
          image={Empty.PRESENTED_IMAGE_SIMPLE} 
          description="No tasks"
          style={{ padding: '16px 0' }}
        />
      );
    }
    return swimlaneKeys.map((lane, swimlaneIdx) => (
      <div key={lane} style={{ marginBottom: 16 }}>
        {groupBy !== 'none' && (
          <div style={{ fontWeight: 500, fontSize: 13, marginBottom: 6, color: '#8c8c8c' }}>{lane}</div>
        )}
        {swimlanes[lane].map((task, index) => renderTaskCard(task, index + swimlaneIdx * 1000))}
      </div>
    ));
  })()}
  {columnWithWip.wipLimit && columnTasks.length > columnWithWip.wipLimit && (
    <div style={{ color: '#f5222d', fontWeight: 500, fontSize: 13, marginTop: 4 }}>
      WIP limit exceeded!
    </div>
  )}
  {provided.placeholder}
</div>
                </div>
              )}
            </Droppable>
          );
        })}
      </div>
    </DragDropContext>
    </>
  );
};

export default KanbanBoard;
