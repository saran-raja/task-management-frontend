import React, { useState } from 'react';
import { Card, Typography, Tag, Avatar, Space, Tooltip, Modal, Form, Input, Select, DatePicker, Button, message } from 'antd';
import { 
  CheckCircleOutlined, 
  ClockCircleOutlined, 
  ExclamationCircleOutlined,
  PlusOutlined,
  UserOutlined,
  CalendarOutlined
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import dayjs from 'dayjs';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import type { Task as TaskType } from '../../types/task';

const { Title, Text } = Typography;

const KanbanContainer = styled.div`
  display: flex;
  gap: 16px;
  overflow-x: auto;
  padding: 16px 0;
  min-height: 300px;
  background: rgba(255,255,255,0.12);
  backdrop-filter: blur(16px);
  border-radius: 24px;
  box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.10);
  &::-webkit-scrollbar {
    height: 6px;
  }
  &::-webkit-scrollbar-track {
    background: #f0f0f0;
    border-radius: 3px;
  }
  &::-webkit-scrollbar-thumb {
    background: #d9d9d9;
    border-radius: 3px;
  }
`;

const KanbanColumn = styled.div`
  min-width: 280px;
  background: rgba(255,255,255,0.32);
  border-radius: 16px;
  padding: 12px;
  border: 1px solid #e8e8e8;
  box-shadow: 0 4px 16px 0 rgba(31, 38, 135, 0.08);
  transition: box-shadow 0.2s;
`;

const ColumnHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #e8e8e8;
`;

const TaskCard = styled(Card)`
  margin-bottom: 12px;
  border-radius: 12px;
  border: 1px solid #e8e8e8;
  cursor: pointer;
  box-shadow: 0 2px 12px 0 rgba(24, 144, 255, 0.07);
  background: rgba(255,255,255,0.55);
  backdrop-filter: blur(8px);
  transition: box-shadow 0.2s, border-color 0.2s, transform 0.15s;
  &:hover {
    border-color: #1890ff;
    box-shadow: 0 6px 24px rgba(24, 144, 255, 0.18);
    transform: translateY(-2px) scale(1.02);
  }
  .ant-card-body {
    padding: 14px;
  }
`;

const PriorityDot = styled.div<{ priority: string }>`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: ${props => {
    switch (props.priority) {
      case 'URGENT': return '#ff4d4f';
      case 'HIGH': return '#fa8c16';
      case 'MEDIUM': return '#fadb14';
      case 'LOW': return '#52c41a';
      default: return '#d9d9d9';
    }
  }};
`;

const AddTaskButton = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px;
  border: 2px dashed #d9d9d9;
  border-radius: 6px;
  color: #8c8c8c;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    border-color: #1890ff;
    color: #1890ff;
    background: #f6ffed;
  }
`;

interface Task extends TaskType {
  projectName?: string;
}

interface KanbanPreviewProps {
  tasks: Task[];
  projectId?: string;
  showAddButton?: boolean;
  maxTasksPerColumn?: number;
}

const KanbanPreview: React.FC<KanbanPreviewProps> = ({ 
  tasks, 
  projectId, 
  showAddButton = true,
  maxTasksPerColumn = 3 
}) => {
  // Local state for tasks (demo only)
  const [localTasks, setLocalTasks] = useState<Task[]>(tasks);
  // Add Task modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();

  // Drag-and-drop reorder handler (future: update state/API)
  const onDragEnd = (result: DropResult) => {
    // No-op for now: implement reordering logic here
  };

  // Open Add Task modal
  const handleOpenModal = () => setIsModalOpen(true);
  const handleCancelModal = () => setIsModalOpen(false);

  // Add new task to TODO
  const handleAddTask = async () => {
    try {
      const values = await form.validateFields();
      const newTask: Task = {
        id: Date.now().toString(),
        title: values.title,
        description: values.description,
        status: 'TODO',
        priority: values.priority,
        dueDate: values.dueDate ? values.dueDate.toISOString() : undefined,
        assignee: undefined,
        projectName: projectId ? undefined : values.projectName,
      };
      setLocalTasks(prev => [newTask, ...prev]);
      setIsModalOpen(false);
      form.resetFields();
      message.success('Task added!');
    } catch (e) {
      // Validation error
    }
  };


  const columns = [
    { 
      key: 'TODO', 
      title: 'To Do', 
      icon: <ClockCircleOutlined />, 
      color: '#8c8c8c',
      bgColor: '#f5f5f5'
    },
    { 
      key: 'IN_PROGRESS', 
      title: 'In Progress', 
      icon: <ClockCircleOutlined />, 
      color: '#1890ff',
      bgColor: '#e6f7ff'
    },
    { 
      key: 'IN_REVIEW', 
      title: 'In Review', 
      icon: <ExclamationCircleOutlined />, 
      color: '#fa8c16',
      bgColor: '#fff7e6'
    },
    { 
      key: 'DONE', 
      title: 'Done', 
      icon: <CheckCircleOutlined />, 
      color: '#52c41a',
      bgColor: '#f6ffed'
    }
  ];

  const getTasksByStatus = (status: string) => {
    const filteredTasks = localTasks.filter(task => {
      // Map CANCELLED status to BLOCKED for display purposes
      const displayStatus = task.status === 'CANCELLED' ? 'BLOCKED' : task.status;
      return displayStatus === status;
    });
    return maxTasksPerColumn ? filteredTasks.slice(0, maxTasksPerColumn) : filteredTasks;
  };

  const getTotalTasksByStatus = (status: string) => {
    return localTasks.filter(task => {
      // Map CANCELLED status to BLOCKED for display purposes
      const displayStatus = task.status === 'CANCELLED' ? 'BLOCKED' : task.status;
      return displayStatus === status;
    }).length;
  };

  const renderTaskCard = (task: Task) => (
    <TaskCard key={task.id} size="small">
      <Space direction="vertical" size={8} style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Text strong style={{ fontSize: '13px', lineHeight: '16px' }}>
            {task.title}
          </Text>
          <PriorityDot priority={task.priority} />
        </div>
        
        {task.description && (
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {task.description.length > 60 ? `${task.description.substring(0, 60)}...` : task.description}
          </Text>
        )}
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            {task.assignee ? (
              <Tooltip title={task.assignee.name}>
                <Avatar 
                  size={20} 
                  src={task.assignee.avatarUrl}
                  icon={<UserOutlined />}
                />
              </Tooltip>
            ) : (
              <Avatar size={20} icon={<UserOutlined />} />
            )}
            
            {task.dueDate && (
              <Tooltip title={`Due: ${dayjs(task.dueDate).format('MMM DD')}`}>
                <Text type="secondary" style={{ fontSize: '11px' }}>
                  <CalendarOutlined /> {dayjs(task.dueDate).format('MM/DD')}
                </Text>
              </Tooltip>
            )}
          </div>
          
          {task.projectName && (
            <Tag color="blue" style={{ fontSize: '10px', margin: 0 }}>
              {task.projectName}
            </Tag>
          )}
        </div>
      </Space>
    </TaskCard>
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={5} style={{ margin: 0 }}>
          Kanban Board {projectId ? 'Preview' : 'Overview'}
        </Title>
        <Link to={projectId ? `/projects/${projectId}` : '/tasks'}>
          <Text style={{ fontSize: '12px', color: '#1890ff' }}>
            View Full Board →
          </Text>
        </Link>
      </div>
      
      <DragDropContext onDragEnd={onDragEnd}>
        <KanbanContainer>
          {columns.map((column, colIdx) => {
            const columnTasks = getTasksByStatus(column.key);
            const totalTasks = getTotalTasksByStatus(column.key);
            const hasMoreTasks = totalTasks > maxTasksPerColumn;
            return (
              <Droppable droppableId={column.key} key={column.key}>
                {(provided, snapshot) => (
                  <KanbanColumn
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    style={{
                      boxShadow: snapshot.isDraggingOver
                        ? '0 8px 32px 0 rgba(24, 144, 255, 0.18)'
                        : undefined
                    }}
                  >
                    <ColumnHeader>
                      <Space>
                        <span style={{ color: column.color }}>{column.icon}</span>
                        <Text strong style={{ fontSize: '14px' }}>
                          {column.title}
                        </Text>
                        <Tag 
                          color={column.color} 
                          style={{ 
                            fontSize: '11px', 
                            minWidth: '20px', 
                            textAlign: 'center',
                            margin: 0 
                          }}
                        >
                          {totalTasks}
                        </Tag>
                      </Space>
                    </ColumnHeader>
                    <div>
                      {columnTasks.map((task, idx) => (
                        <Draggable draggableId={String(task.id)} index={idx} key={task.id}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              style={{
                                ...provided.draggableProps.style,
                                zIndex: snapshot.isDragging ? 10 : 'auto'
                              }}
                            >
                              {renderTaskCard(task)}
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                      {hasMoreTasks && (
                        <Card 
                          size="small" 
                          style={{ 
                            marginBottom: 8, 
                            textAlign: 'center',
                            border: '1px dashed #d9d9d9',
                            background: '#fafafa'
                          }}
                        >
                          <Text type="secondary" style={{ fontSize: '12px' }}>
                            +{totalTasks - maxTasksPerColumn} more tasks
                          </Text>
                        </Card>
                      )}
                      {showAddButton && column.key === 'TODO' && (
                        <AddTaskButton onClick={handleOpenModal}>
                          <Space>
                            <PlusOutlined />
                            <Text>Add Task</Text>
                          </Space>
                        </AddTaskButton>
                      )}
                    </div>
                  </KanbanColumn>
                )}
              </Droppable>
            );
          })}
        </KanbanContainer>
      </DragDropContext>
    {/* Add Task Modal */}
    <Modal
      title="Add New Task"
      open={isModalOpen}
      onCancel={handleCancelModal}
      onOk={handleAddTask}
      okText="Add Task"
      destroyOnClose
    >
      <Form form={form} layout="vertical">
        <Form.Item name="title" label="Title" rules={[{ required: true, message: 'Please enter a title' }]}> 
          <Input placeholder="Task title" />
        </Form.Item>
        <Form.Item name="description" label="Description">
          <Input.TextArea rows={2} placeholder="Task description" />
        </Form.Item>
        <Form.Item name="priority" label="Priority" initialValue="MEDIUM">
          <Select>
            <Select.Option value="URGENT">Urgent</Select.Option>
            <Select.Option value="HIGH">High</Select.Option>
            <Select.Option value="MEDIUM">Medium</Select.Option>
            <Select.Option value="LOW">Low</Select.Option>
          </Select>
        </Form.Item>
        <Form.Item name="dueDate" label="Due Date">
          <DatePicker style={{ width: '100%' }} />
        </Form.Item>
        {!projectId && (
          <Form.Item name="projectName" label="Project Name">
            <Input placeholder="Optional project name" />
          </Form.Item>
        )}
      </Form>
    </Modal>
  </div>
  );
};

export default KanbanPreview;
