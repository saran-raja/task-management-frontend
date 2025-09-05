// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  Card,
  Button,
  Tag,
  Spin,
  Result,
  Form,
  Input,
  DatePicker,
  List,
  Avatar,
  Popconfirm,
  Upload,
  message,
  Space,
  Empty,
  Select,
  Tabs,
  Typography,
  Dropdown,
  type TabsProps
} from 'antd';
import { TaskAttachments } from '../../components/tasks/TaskAttachments';
import { useGetUsersQuery } from '@/services/api/userApi';
import { Task, TaskStatus, TaskPriority } from '@/types/task.types';
import { useGetUserByIdQuery } from '@/services/api/userApi';
import { useGetTaskByIdQuery, useUpdateTaskMutation, useDeleteTaskMutation } from '@/services/api/taskApi';
import { 
  ArrowLeftOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  UploadOutlined, 
  UserOutlined,
  CalendarOutlined 
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;


// Types for assignee data
interface Assignee {
  id: string;
  name?: string;
  username?: string;
  avatarUrl?: string;
}

// Inline MultiAssigneeSelect component for sidebar editing
const MultiAssigneeSelect: React.FC<{ 
  task: Task; 
  disabled: boolean; 
  onChange: (assigneeIds: string[]) => void; 
  users: Assignee[];
  isLoading: boolean;
}> = ({ task, disabled, onChange, users, isLoading }) => {
  
  // Safely get assignee IDs, handling both single and multiple assignees
  const getAssigneeIds = (): string[] => {
    if (!task) return [];
    
    if (Array.isArray(task.assignees)) {
      return task.assignees
        .map(a => (a && typeof a === 'object' ? (a as any).id : a))
        .filter((id): id is string => Boolean(id) && typeof id === 'string');
    } 
    
    if ((task as any).assignee) {
      const assignee = (task as any).assignee;
      const assigneeId = typeof assignee === 'object' ? assignee.id : assignee;
      return assigneeId ? [assigneeId] : [];
    }
    
    return [];
  };
  
  const value = React.useMemo(() => getAssigneeIds(), [task, task?.assignees, (task as any)?.assignee]);
  
  // Filter function for search
  const filterOption = (input: string, option: any): boolean => {
    const label = option?.label;
    return typeof label === 'string' 
      ? label.toLowerCase().includes(input.toLowerCase())
      : false;
  };

  // Filter out any null/undefined user IDs and ensure unique values
  const validUsers = React.useMemo(() => 
    users.filter(user => Boolean(user?.id))
         .filter((user, index, self) => 
           index === self.findIndex(u => u.id === user.id)
         ), 
    [users]
  );

  return (
    <div style={{ marginBottom: 16 }}>
      <b>Assignees:</b>
      <Select
        mode="multiple"
        style={{ width: '100%', marginTop: 4 }}
        value={value.length > 0 ? value : []}
        onChange={(selectedValues) => {
          // Ensure we only pass string[] to onChange
          const stringValues = (selectedValues || []).filter((v): v is string => 
            typeof v === 'string' && v.trim() !== ''
          );
          onChange(stringValues);
        }}
        loading={isLoading}
        disabled={disabled}
        showSearch
        placeholder="Select assignees"
        optionLabelProp="label"
        filterOption={filterOption}
        allowClear
        optionFilterProp="label"
      >
        {validUsers.map((user) => {
          const displayName = user.name || user.username || 'Unknown User';
          const uniqueKey = `user-${user.id}`;
          
          return (
            <Select.Option 
              key={uniqueKey}
              value={user.id}
              label={displayName}
            >
              <span style={{ display: 'flex', alignItems: 'center' }}>
                <Avatar 
                  src={user.avatarUrl} 
                  icon={<UserOutlined />} 
                  size="small" 
                  style={{ marginRight: 4 }} 
                />
                {displayName}
              </span>
            </Select.Option>
          );
        })}
      </Select>
    </div>
  );
};


// Helper: Get color for status
const getStatusColor = (status: TaskStatus): string => {
  switch (status) {
    case TaskStatus.TODO:
      return 'default';
    case TaskStatus.IN_PROGRESS:
      return 'processing';
    case TaskStatus.IN_REVIEW:
      return 'warning';
    case TaskStatus.DONE:
      return 'success';
    case TaskStatus.CANCELLED:
      return 'error';
    case TaskStatus.BLOCKED:
      return 'magenta';
    default:
      return 'default';
  }
};

// Helper: Get color for priority
const getPriorityColor = (priority: TaskPriority): string => {
  switch (priority) {
    case TaskPriority.LOW:
      return 'success';
    case TaskPriority.MEDIUM:
      return 'warning';
    case TaskPriority.HIGH:
      return 'error';
    case TaskPriority.URGENT:
      return 'volcano';
    default:
      return 'default';
  }
};

const TaskDetailPageV2: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [form] = Form.useForm();

  // API hooks
  const {
    data: taskResponse,
    isLoading: isLoadingTask,
    error: taskError,
    refetch: refetchTask
  } = useGetTaskByIdQuery(id || '', { skip: !id });
  
  // Extract task data from response
  const task: Task | undefined = (taskResponse && typeof taskResponse === 'object' && 'data' in taskResponse)
    ? (taskResponse as any).data
    : taskResponse;

  // Defensive fallback for null/undefined task
  const safeTask = task || {} as Task;

  // Comments state
  const [commentText, setCommentText] = useState('');
  const [isAddingComment, setIsAddingComment] = useState(false);
  const [comments, setComments] = useState<any[]>([]);
  const [isLoadingComments, setIsLoadingComments] = useState(false);

  // Fetch all users for mapping authorId to username and for assignees Select
  const { data: usersResponse, isLoading: isLoadingUsers } = useGetUsersQuery({ page: 0, size: 1000 });
  // Map backend users to frontend-friendly shape for Select
  const users = (usersResponse?.content || []).map((u: any) => ({
    id: u.guuid || u.id,
    name: u.firstName && u.lastName ? `${u.firstName} ${u.lastName}` : u.username || u.email || u.guuid || u.id,
    username: u.username,
    avatarUrl: u.avatarUrl,
    roles: Array.isArray(u.roles) ? u.roles.map((r: any) => r.name) : [],
  }));
  const userMap = React.useMemo(() => {
    const map: Record<string, string> = {};
    users.forEach((u: any) => {
      map[u.id] = u.username || u.email || u.id;
    });
    return map;
  }, [users]);

  // Fetch comments from API
  useEffect(() => {
    const fetchComments = async () => {
      if (!task?.id) return;
      setIsLoadingComments(true);
      try {
        const response = await import('../../services/commentService').then(mod => mod.commentService.getTaskComments(task.id));
        // Extract comments array from response.data
        const commentsArr = Array.isArray(response?.data) ? response.data : [];
        const normalized = commentsArr.map((c: any) => ({
          id: c.guuid || c.id,
          content: c.content,
          createdAt: c.createdDate || c.createdAt,
          updatedAt: c.modifiedDate || c.updatedAt,
          authorId: c.authorId,
          taskId: c.taskId,
        }));
        setComments(normalized);
      } catch (e) {
        setComments([]);
      } finally {
        setIsLoadingComments(false);
      }
    };
    fetchComments();
  }, [task?.id]);

  // Add comment handler (API + optimistic UI)
  const handleAddComment = async () => {
    if (!commentText.trim() || !task?.id) return;
    setIsAddingComment(true);
    const tempComment = {
      id: `temp-${Date.now()}`,
      content: commentText,
      createdAt: new Date().toISOString(),
      user: { name: 'You', avatarUrl: undefined },
    };
    setComments(prev => [...prev, tempComment]);
    setCommentText('');
    try {
      const { commentService } = await import('../../services/commentService');
      const saved = await commentService.addComment(task.id, { content: tempComment.content });
      setComments(prev => prev.filter(c => c.id !== tempComment.id).concat(saved));
    } catch (e) {
      setComments(prev => prev.filter(c => c.id !== tempComment.id));
    } finally {
      setIsAddingComment(false);
    }
  };

  // Delete comment handler (API + optimistic UI)
  const handleDeleteComment = async (id: string) => {
    const toDelete = comments.find(c => c.id === id);
    setComments(prev => prev.filter(c => c.id !== id));
    try {
      const { commentService } = await import('../../services/commentService');
      await commentService.deleteComment(id);
    } catch (e) {
      // Rollback if failed
      setComments(prev => [...prev, toDelete]);
    }
  };


  const [updateTask] = useUpdateTaskMutation();
  const [deleteTask] = useDeleteTaskMutation();

  // Loading and error states
  // Always render the component, but conditionally show loading/error UI inside the return statement

  // Handlers
  const handleAssigneesChange = async (assigneeIds: string[]) => {
  if (!task || !task.id) return;
  try {
    // Only update assignees field - convert to expected format
    const assigneesData = assigneeIds.map(id => ({ guuid: id }));
    await updateTask({ id: task.id, task: { assignees: assigneesData } }).unwrap();
    message.success('Assignees updated');
    refetchTask();
  } catch (e) {
    message.error('Failed to update assignees');
  }
};

  const handleEdit = () => setIsEditing(true);
  const handleCancelEdit = () => setIsEditing(false);

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      if (!task) throw new Error('No task loaded');
      await updateTask({ id: task.id, ...values, dueDate: values.dueDate ? values.dueDate.toISOString() : null }).unwrap();
      message.success('Task updated');
      setIsEditing(false);
      refetchTask();
    } catch (e) {
      message.error('Failed to update task');
    }
  };

  const handleDelete = async () => {
    try {
      if (!task) throw new Error('No task loaded');
      await deleteTask(task.id).unwrap();
      message.success('Task deleted');
      navigate('/tasks');
    } catch (e) {
      message.error('Failed to delete task');
    }
  };

  // Initialize form with task data
  useEffect(() => {
    if (safeTask) {
      const initialValues = {
        title: safeTask.title || '',
        description: safeTask.description || '',
        priority: safeTask.priority || undefined,
        dueDate: safeTask.dueDate ? dayjs(safeTask.dueDate) : null,
        status: safeTask.status || undefined
      };
      form.resetFields();
      form.setFieldsValue(initialValues);
    }
  }, [safeTask, form]);
  

  // Show loading state
  if (isLoadingTask) return <Spin style={{ display: 'block', margin: '60px auto' }} size="large" />;
  
  // Show error state
  if (taskError) return (
    <Result 
      status="error" 
      title="Failed to load task" 
      subTitle={(taskError as any)?.data?.message || 'An error occurred while loading the task'}
    />
  );
  
  // Show not found state
  if (!task) return (
    <Result 
      status="404" 
      title="Task not found" 
      subTitle="The requested task could not be found or you don't have permission to view it."
    />
  );

  // Permission logic 
  const userObj = (() => {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    try { return JSON.parse(userStr); } catch { return null; }
  })();
  const currentUserId = userObj?.id || localStorage.getItem('userId');
  const userRoles = (userObj?.roles || (userObj?.role ? [userObj.role] : []) || []).map((r: string) => r?.toUpperCase?.() || r);
  const isAdmin = userRoles.some((role: string) => role === 'ADMIN' || role === 'ROLE_ADMIN');
  const canEditTask = () => isAdmin || (task && (
    (typeof task.createdBy === 'object' ? (task.createdBy as any).id : task.createdBy) === currentUserId ||
    (task.assignees && Array.isArray(task.assignees) && task.assignees.some((a: any) => (typeof a === 'object' ? (a as any).id : a) === currentUserId))
  ));
  const canDeleteComment = (comment: any) => isAdmin || comment.user?.id === currentUserId;

  return (
    <div style={{ maxWidth: 1100, margin: '32px auto', borderRadius: 8, display: 'flex', gap: 24 }}>
      {/* Main Content */}
      <div style={{ flex: 1 }}>
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)} type="text">Back</Button>
            <Space>
              {isEditing ? (
                <>
                  <Button onClick={handleCancelEdit}>Cancel</Button>
                  <Button type="primary" onClick={handleSave} disabled={!canEditTask()}>Save</Button>
                </>
              ) : (
                <>
                  <Button icon={<EditOutlined />} onClick={handleEdit} disabled={!canEditTask()}>Edit</Button>
                  <Popconfirm title="Delete this task?" onConfirm={handleDelete} okText="Yes" cancelText="No" disabled={!canEditTask()}>
                    <Button danger icon={<DeleteOutlined />} disabled={!canEditTask()}>Delete</Button>
                  </Popconfirm>
                </>
              )}
            </Space>
          </div>
          <Title level={3} style={{ margin: '24px 0 8px 0' }}>{safeTask.title || 'Untitled Task'}</Title>
          <Space>
            <Tag color={getStatusColor(safeTask.status as TaskStatus)}>{safeTask.status || 'UNKNOWN'}</Tag>
            <Tag color={getPriorityColor(safeTask.priority as TaskPriority)}>{safeTask.priority || 'NONE'}</Tag>
            {safeTask.dueDate && (
              <Tag icon={<CalendarOutlined />}>
                Due {dayjs(safeTask.dueDate).format('MMM D, YYYY')}
              </Tag>
            )}
          </Space>
          <Tabs 
            style={{ marginTop: 24 }} 
            defaultActiveKey="details"
            items={[
              {
                key: 'details',
                label: 'Details',
                children: (
                  <Form 
                    form={form} 
                    layout="vertical" 
                    disabled={!isEditing}
                    initialValues={{
                      title: safeTask.title || '',
                      description: safeTask.description || '',
                      priority: safeTask.priority || undefined,
                      dueDate: safeTask.dueDate ? dayjs(safeTask.dueDate) : null,
                      status: safeTask.status || undefined
                    }}
                  >
                    <Form.Item 
                      label="Title" 
                      name="title" 
                      rules={[{ required: true, message: 'Title is required' }]}
                    >
                      <Input placeholder="Task title" />
                    </Form.Item>
                    <Form.Item label="Description" name="description">
                      <Input.TextArea placeholder="Task description" rows={4} />
                    </Form.Item>
                    <Form.Item 
                      label="Status" 
                      name="status"
                      rules={[{ required: true, message: 'Status is required' }]}
                    >
                      <Select placeholder="Select status">
                        {Object.entries(TaskStatus).map(([key, value]) => (
                          <Select.Option key={key} value={value}>
                            {value}
                          </Select.Option>
                        ))}
                      </Select>
                    </Form.Item>
                    <Form.Item 
                      label="Priority" 
                      name="priority" 
                      rules={[{ required: true, message: 'Priority is required' }]}
                    >
                      <Select placeholder="Select priority">
                        {Object.entries(TaskPriority).map(([key, value]) => (
                          <Select.Option key={key} value={value}>
                            {value}
                          </Select.Option>
                        ))}
                      </Select>
                    </Form.Item>
                    <Form.Item label="Due Date" name="dueDate">
                      <DatePicker 
                        style={{ width: '100%' }} 
                        showTime={task?.dueDate ? dayjs(task.dueDate).format('HH:mm:ss') !== '00:00:00' : false}
                        format="YYYY-MM-DD HH:mm:ss"
                      />
                    </Form.Item>
                  </Form>
                )
              },
              {
                key: 'comments',
                label: 'Comments',
                children: (
                  <Card variant="borderless" bodyStyle={{ padding: 0 }}>
                    <div style={{ marginBottom: 16 }}>
                      <Input.TextArea
                        rows={3}
                        placeholder="Add a comment..."
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        disabled={isAddingComment}
                      />
                      <Button 
                        type="primary" 
                        style={{ marginTop: 8 }}
                        onClick={handleAddComment}
                        loading={isAddingComment}
                        disabled={!commentText.trim()}
                      >
                        Add Comment
                      </Button>
                    </div>
                    <List
                      itemLayout="horizontal"
                      dataSource={Array.isArray(comments) ? comments : []}
                      locale={{ emptyText: 'No comments yet' }}
                      renderItem={comment => (
                        <List.Item
                          key={comment.id}
                          actions={
                            canDeleteComment(comment)
                              ? [
                                  <Popconfirm
                                    key="delete"
                                    title="Delete this comment?"
                                    onConfirm={() => handleDeleteComment(comment.id)}
                                    okText="Yes"
                                    cancelText="No"
                                  >
                                    <Button type="link" danger size="small">Delete</Button>
                                  </Popconfirm>
                                ]
                              : []
                          }
                        >
                          <List.Item.Meta
                            avatar={<Avatar icon={<UserOutlined />} />}
                            title={<span>{comment.authorName || userMap[comment.authorId] || comment.authorId}</span>}
                            description={<span>{comment.content}</span>}
                          />
                          <span style={{ fontSize: 12, color: '#aaa', marginLeft: 16 }}>
                            {comment.createdAt ? dayjs(comment.createdAt).format('MMM D, YYYY h:mm A') : ''}
                          </span>
                        </List.Item>
                      )}
                    />
                  </Card>
                )
              }
            ]}
          />
        </Card>
      </div>
      {/* Sidebar */}
      <div style={{ width: 300 }}>
        <Card title="Task Info" bordered={false}>
          {/* Status Edit */}
          <div style={{ marginBottom: 16 }}>
            <b>Status:</b>
            <Select
              style={{ width: '100%', marginTop: 4 }}
              value={task.status}
              onChange={async (status) => {
                await updateTask({ id: task.id, task: { status } });
                refetchTask();
              }}
              disabled={isLoadingTask}
            >
              {Object.values(TaskStatus).map((status) => (
                <Select.Option key={status} value={status}>{status.replace('_', ' ')}</Select.Option>
              ))}
            </Select>
          </div>
          {/* Priority Edit */}
          <div style={{ marginBottom: 16 }}>
            <b>Priority:</b>
            <Select
              style={{ width: '100%', marginTop: 4 }}
              value={task.priority}
              onChange={async (priority) => {
                await updateTask({ id: task.id, task: { priority } });
                refetchTask();
              }}
              disabled={isLoadingTask}
            >
              {Object.values(TaskPriority).map((priority) => (
                <Select.Option key={priority} value={priority}>{priority.charAt(0) + priority.slice(1).toLowerCase()}</Select.Option>
              ))}
            </Select>
          </div>
          {/* Multi-Assignee Edit */}
          <MultiAssigneeSelect
            task={safeTask}
            disabled={!canEditTask()}
            onChange={handleAssigneesChange}
            users={users}
            isLoading={isLoadingUsers}
          />
          {/* Display selected assignees */}
          {Array.isArray(task.assignees) && task.assignees.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <b>Current Assignees:</b>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
                {task.assignees.map((a: any) => (
                  <span key={typeof a === 'object' ? a.id : a} style={{ display: 'flex', alignItems: 'center', background: '#f5f5f5', borderRadius: 16, padding: '2px 8px' }}>
                    <Avatar src={a.avatarUrl} icon={<UserOutlined />} size="small" style={{ marginRight: 4 }} />
                    {a.name || a.username || a.email || a.id}
                  </span>
                ))}
              </div>
            </div>
          )}
          {/* Reporter */}
          <div style={{ marginBottom: 16 }}>
            <b>Reporter:</b> <span>{typeof task.createdBy === 'object' ? ((task.createdBy as any).name || (task.createdBy as any).username || (task.createdBy as any).email) : (task.createdBy || '-')}</span>
          </div>
          {/* Tags */}
          {Array.isArray(task.tags) && task.tags.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <b>Tags:</b> 
              {task.tags.map((tag: string) => (
                <Tag key={tag} style={{ marginBottom: 4 }}>
                  {tag}
                </Tag>
              ))}
            </div>
          )}
          <div style={{ marginBottom: 16 }}>
            <b>Created:</b> <span>{task?.createdAt ? dayjs(task.createdAt).format('MMM D, YYYY h:mm A') : '-'}</span>
          </div>
          <div style={{ marginBottom: 16 }}>
            <b>Updated:</b> <span>{task?.updatedAt ? dayjs(task.updatedAt).format('MMM D, YYYY h:mm A') : '-'}</span>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default TaskDetailPageV2;
