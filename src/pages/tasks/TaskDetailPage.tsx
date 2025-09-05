import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'antd/es/form/Form';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import styled from 'styled-components';
import { useHasPermission } from '../../hooks/usePermissions';
// Configure dayjs
dayjs.extend(relativeTime);

// Import Ant Design components
import {
  Button,
  Card,
  Form,
  Input,
  Select,
  DatePicker,
  Tag,
  Space,
  Avatar,
  Typography,
  Descriptions,
  Progress,
  List,
  Upload,
  Popconfirm,
  Tabs,
  Row,
  Col,
  Divider,
  Tooltip,
  message,
  InputNumber,
  Spin,
  Empty,
  Result,
} from 'antd';

// Import Ant Design Icons
import {
  EditOutlined,
  DeleteOutlined,
  UserOutlined,
  UploadOutlined,
  DownloadOutlined,
  ArrowLeftOutlined,
  CommentOutlined,
  PaperClipOutlined,
  EyeOutlined,
  LinkOutlined,
  TagOutlined,
  SaveOutlined,
  ClockCircleOutlined, 
  TeamOutlined, 
  HistoryOutlined, 
  CalendarOutlined
} from '@ant-design/icons';

// Import API hooks from services
import {
  useGetTaskByIdQuery,
  useUpdateTaskMutation,
  useAddCommentMutation,
  useDeleteCommentMutation,
  useUploadTaskAttachmentMutation,
  useDeleteTaskAttachmentMutation,
  useDeleteTaskMutation,
  useGetTaskCommentsQuery,
  TaskStatus,
  Priority
} from '../../services/taskService';

// Import time tracking hooks
import {
  useGetCurrentSessionQuery
} from '../../services/timeTrackingService';

import { useGetUsersQuery, useGetUserByIdQuery } from '../../services/userService';
import { UploadChangeParam } from 'antd/es/upload';
import type { User } from '../../types/user';
import type { Attachment, Task } from '../../types/task';
import TaskAttachments from '../../components/attachments/TaskAttachments';
import EnterpriseTimeTracker from '../../components/time-tracking/EnterpriseTimeTracker';

interface Label {
  id: string;
  name: string;
  color?: string;
}

const { TextArea } = Input;
const { Text, Title } = Typography;
const { Option } = Select;

// Type definitions - using Attachment from types/task.ts
type TaskAttachment = Attachment;

interface TaskComment {
  id: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  author: {
    id: string;
    username: string;
    firstName?: string;
    lastName?: string;
    avatarUrl?: string;
  };
}

// Helper functions
const getStatusColor = (status: string): string => {
  switch (status) {
    case 'TODO':
      return 'default';
    case 'IN_PROGRESS':
      return 'processing';
    case 'IN_REVIEW':
      return 'warning';
    case 'DONE':
      return 'success';
    default:
      return 'default';
  }
};

const getPriorityColor = (priority: string | undefined): string => {
  switch (priority) {
    case 'LOW':
      return 'success';
    case 'MEDIUM':
      return 'warning';
    case 'HIGH':
      return 'error';
    case 'URGENT':
      return 'error';
    default:
      return 'default';
  }
};

// Styled components
const TaskDetailContainer = styled.div`
  min-height: 100vh;
  background: #f8fafc;
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
  
  @media (max-width: 768px) {
    padding: 16px;
  }
`;

const TaskHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 32px;
  padding: 24px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  
  @media (max-width: 768px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
    padding: 20px;
  }
`;

const TaskTitle = styled.h1`
  margin: 0;
  font-size: 28px;
  font-weight: 700;
  color: #1a1a1a;
  line-height: 1.3;
`;

const TaskContent = styled.div`
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: 32px;
  align-items: start;
  
  @media (max-width: 1200px) {
    grid-template-columns: 1fr 320px;
    gap: 24px;
  }
  
  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
    gap: 24px;
  }
  
  @media (max-width: 768px) {
    gap: 20px;
  }
`;

const TaskMain = styled.div`
  background: white;
  border-radius: 20px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  overflow: hidden;
  transition: all 0.3s ease;
  
  &:hover {
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
  }
`;

const TaskSidebar = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  position: sticky;
  top: 24px;
  height: fit-content;
  
  @media (max-width: 1024px) {
    position: static;
    top: auto;
  }
`;

// Helper Components
const TaskComments: React.FC<{
  comments: TaskComment[];
  onAddComment: (content: string) => void;
  onDeleteComment: (commentId: string) => void;
  isLoading: boolean;
}> = ({ comments = [], onAddComment, onDeleteComment, isLoading = false }) => {
  const [comment, setComment] = useState('');

  const handleSubmit = () => {
    if (comment.trim()) {
      onAddComment(comment.trim());
      setComment('');
    }
  };

  return (
    <Card title="Comments" style={{ marginBottom: 16 }}>
      <div style={{ marginBottom: 16 }}>
        <TextArea
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Add a comment..."
          style={{ marginBottom: 8 }}
        />
        <Button
          type="primary"
          onClick={handleSubmit}
          disabled={!comment.trim()}
        >
          Comment
        </Button>
      </div>
      <Spin spinning={isLoading}>
        {comments.length > 0 ? (
          <List
            itemLayout="horizontal"
            dataSource={comments}
            renderItem={(item) => (
              <List.Item
                actions={[
                  <Popconfirm
                    title="Delete this comment?"
                    onConfirm={() => onDeleteComment(item.id)}
                    okText="Yes"
                    cancelText="No"
                    key="delete"
                  >
                    <Button type="text" icon={<DeleteOutlined />} />
                  </Popconfirm>
                ]}
              >
                <List.Item.Meta
                  avatar={
                    <Avatar
                      src={item.author?.avatarUrl}
                      icon={<UserOutlined />}
                    />
                  }
                  title={
                    <Space>
                      {item.author?.firstName && item.author?.lastName 
                        ? `${item.author.firstName} ${item.author.lastName}`
                        : item.author?.username || 'User'}
                      <Text type="secondary">
                        {dayjs(item.createdAt).fromNow()}
                      </Text>
                    </Space>
                  }
                  description={item.content}
                />
              </List.Item>
            )}
          />
        ) : (
          <Empty description="No comments yet" />
        )}
      </Spin>
    </Card>
  );
};


// Main Component
const TaskDetailPage: React.FC = () => {
  const params = useParams<{ id: string }>();
  const taskIdentifier = params.id;
  const navigate = useNavigate();
  const [form] = Form.useForm();
  
  // Debug logging
  console.log('TaskDetailPage - params:', params);
  console.log('TaskDetailPage - taskIdentifier:', taskIdentifier);
  
  // Fetch users for assignee/reporter selection with pagination
  const { data: usersResponse, isLoading: isLoadingUsers } = useGetUsersQuery({ page: 0, size: 1000 });
  
  // Safely extract users data from response
  const usersData = (() => {
    if (!usersResponse) return [];
    if (Array.isArray(usersResponse)) return usersResponse as any[];
    if (usersResponse && typeof usersResponse === 'object' && 'content' in usersResponse) {
      return Array.isArray(usersResponse.content) ? usersResponse.content : [];
    }
    return [];
  })();
  
  // Ensure effectiveTaskId is always a string
  const effectiveTaskId: string = taskIdentifier || '';

  // API hooks
  const { 
    // Fetch task data using the effective task ID
    data: taskData, 
    error: taskError, 
    isLoading: isLoadingTask, 
    refetch: refetchTask 
  } = useGetTaskByIdQuery(effectiveTaskId, {
    skip: !effectiveTaskId
  });

  // Fetch current active session for the task
  const { data: currentSessionData } = useGetCurrentSessionQuery(
    undefined,
    { pollingInterval: 5000 }
  );

  // Debug logging for API call
  console.log('TaskDetailPage - API call:', {
    taskIdentifier,
    isLoadingTask,
    taskError,
    taskData
  });
  
  // Extract task data to get assignee and reporter IDs (after taskData is available)
  const taskAssigneeId = (taskData as any)?.assignedTo || taskData?.assigneeId;
  const taskReporterId = taskData?.createdBy;
  
  // Fetch individual users if they're not in the main users list
  const { data: assigneeUserData } = useGetUserByIdQuery(
    typeof taskAssigneeId === 'string' ? taskAssigneeId : '', 
    { skip: !taskAssigneeId || typeof taskAssigneeId !== 'string' }
  );
  const { data: reporterUserData } = useGetUserByIdQuery(
    typeof taskReporterId === 'string' ? taskReporterId : '', 
    { skip: !taskReporterId || typeof taskReporterId !== 'string' }
  );
  
  const { 
    data: commentsResponse, 
    isLoading: isLoadingComments, 
    refetch: refetchComments 
  } = useGetTaskCommentsQuery(
    taskIdentifier || '',
    { skip: !taskIdentifier || taskIdentifier === 'tasks' }
  );

  // Extract comments data from API response
  const commentsData = (commentsResponse as any)?.data || commentsResponse;
  
  // Mutation hooks
  const [updateTask] = useUpdateTaskMutation();
  const [addComment] = useAddCommentMutation();
  const [deleteComment] = useDeleteCommentMutation();
  const [uploadAttachment] = useUploadTaskAttachmentMutation();
  const [deleteAttachment] = useDeleteTaskAttachmentMutation();
  const [deleteTask] = useDeleteTaskMutation();
  
  // Local state
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [comments, setComments] = useState<TaskComment[]>([]);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const hasTaskEdit = useHasPermission('TASK_EDIT');
  const hasTaskDelete = useHasPermission('TASK_DELETE');
  const [activeTab, setActiveTab] = useState<string>('details');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Initialize form and state when taskData is loaded
  useEffect(() => {
    if (taskData && typeof taskData === 'object') {
      // Get reporter display name from API response
      const createdByUser = (taskData as any).createdByUser;
      const reporterDisplayName = createdByUser?.username || 
                                 createdByUser?.email || 
                                 (createdByUser?.firstName && createdByUser?.lastName 
                                   ? `${createdByUser.firstName} ${createdByUser.lastName}` 
                                   : createdByUser?.firstName || createdByUser?.lastName) ||
                                 'Unknown User';
      
      form.setFieldsValue({
        title: taskData.title,
        description: taskData.description,
        priority: taskData.priority,
        status: taskData.status,
        dueDate: taskData.dueDate ? dayjs(taskData.dueDate) : null,
        assignee: (taskData as any).assignedTo || taskData.assigneeId,
        reporter: reporterDisplayName,
        estimatedHours: taskData.estimatedHours,
        actualHours: taskData.actualHours,
      });
      setAttachments(Array.isArray(taskData.attachments) ? taskData.attachments : []);
    }
  }, [taskData, form]);
  
  // Update comments when commentsData changes
  useEffect(() => {
    if (commentsData && Array.isArray(commentsData)) {
      const processedComments = commentsData.map((comment: any) => ({
        id: comment.guuid || comment.id || `comment-${Date.now()}`,
        content: comment.content || '',
        createdAt: comment.createdDate || comment.createdAt || new Date().toISOString(),
        updatedAt: comment.modifiedDate || comment.updatedAt || new Date().toISOString(),
        author: {
          id: comment.authorId || comment.author?.id || 'unknown',
          username: comment.authorName || comment.author?.username || comment.author?.name || 'User',
          firstName: comment.author?.firstName || comment.authorName?.split(' ')[0] || '',
          lastName: comment.author?.lastName || comment.authorName?.split(' ').slice(1).join(' ') || '',
          avatarUrl: comment.authorAvatarUrl || comment.author?.avatarUrl,
          email: comment.authorEmail || comment.author?.email || ''
        }
      }));
      setComments(processedComments);
    } else {
      setComments([]);
    }
  }, [commentsData]);
  
  // Handle task status change
  const handleStatusChange = async (newStatus: string) => {
    const taskId = effectiveTaskId || '';
    if (!taskId) {
      console.warn('No task ID available for status update');
      return;
    }
    
    try {
      await updateTask({
        id: effectiveTaskId as string,
        task: { status: newStatus as TaskStatus }
      }).unwrap();
      message.success('Task status updated');
      refetchTask();
    } catch (err: any) {
      
      // Handle specific error types
      const errorMessage = err?.data?.message || err?.message || 'Failed to update task status';
      if (errorMessage.includes('cascade="all-delete-orphan"') || errorMessage.includes('subTasks')) {
        message.error('Cannot update task: There are issues with related subtasks. Please contact support.');
      } else if (errorMessage.includes('TASK-ERR-011')) {
        message.error('Task update failed due to data integrity issues. Please refresh and try again.');
      } else if (err?.status === 403) {
        message.error('You do not have permission to update this task.');
      } else if (err?.status === 404) {
        message.error('Task not found or has been deleted.');
      } else {
        message.error(`Failed to update task: ${errorMessage}`);
      }
    }
  };
  
  // Handle adding a new comment
  const handleAddComment = async (content: string) => {
    if (!effectiveTaskId) return;
    
    try {
      const response = await addComment({
        taskId: effectiveTaskId as string,
        content
      }).unwrap();
      
      // Create a properly typed comment object
      const newComment: TaskComment = {
        id: response.id || `temp-${Date.now()}`,
        content: response.content || content,
        createdAt: response.createdAt || new Date().toISOString(),
        updatedAt: response.updatedAt || new Date().toISOString(),
        author: {
          id: response.author?.id || 'current-user',
          username: response.author?.username || 'You',
          firstName: response.author?.firstName,
          lastName: response.author?.lastName,
          avatarUrl: response.author?.avatarUrl
        }
      };
      
      // Update local state optimistically
      setComments(prev => [...prev, newComment]);
      
      // Refresh comments from server to ensure consistency
      await refetchComments();
      
      message.success('Comment added successfully');
    } catch (err) {
      message.error('Failed to add comment');
      // Re-fetch comments to reset to server state
      refetchComments();
    }
  };
  
  // Handle deleting a comment
  const handleDeleteComment = async (commentId: string) => {
    if (!effectiveTaskId) return;
    
    // Store original comments for rollback
    const originalComments = [...comments];
    
    try {
      // Optimistic update
      setComments(prev => prev.filter(c => c.id !== commentId));
      
      await deleteComment({
        taskId: effectiveTaskId as string,
        commentId
      }).unwrap();
      
      // Refresh comments after deletion
      await refetchComments();
      message.success('Comment deleted');
    } catch (err: any) {
      
      // Rollback optimistic update
      setComments(originalComments);
      
      // Show specific error message based on error type
      const errorMessage = err?.data?.message || err?.message || 'Failed to delete comment';
      if (errorMessage.includes('UserPrincipal') || errorMessage.includes('cast')) {
        message.error('Server error: Unable to delete comment. Please try again later.');
      } else if (err?.status === 403) {
        message.error('You do not have permission to delete this comment.');
      } else if (err?.status === 404) {
        message.error('Comment not found or already deleted.');
      } else {
        message.error(`Failed to delete comment: ${errorMessage}`);
      }
      
      // Re-fetch comments to ensure UI is in sync with server
      refetchComments();
    }
  };
  
  // Handle uploading an attachment
  const handleUploadAttachment = async (file: File): Promise<boolean> => {
    if (!effectiveTaskId) return false;
    
    try {
      await uploadAttachment({
        taskId: effectiveTaskId as string,
        file
      }).unwrap();
      
      message.success('File uploaded successfully');
      return true;
    } catch (err) {
      message.error('Failed to upload file');
      return false;
    }
  };
  
  // Handle deleting an attachment
  const handleDeleteAttachment = async (attachmentId: string) => {
    if (!effectiveTaskId) return;
    
    try {
      await deleteAttachment({
        taskId: effectiveTaskId,
        attachmentId
      }).unwrap();
      message.success('Attachment deleted');
    } catch (err) {
      message.error('Failed to delete attachment');
    }
  };

  // Handle attachment upload change
  const handleAttachmentUpload = (info: UploadChangeParam) => {
    const { fileList } = info;
    
    fileList.forEach(async (file) => {
      if (file.originFileObj && !file.url && !file.response) {
        try {
          await handleUploadAttachment(file.originFileObj);
        } catch (error) {
          message.error(`Failed to upload ${file.name}`);
        }
      }
    });
  };

  // Handle downloading an attachment
  const handleDownloadAttachment = (attachment: Attachment) => {
    if (attachment.url) {
      const link = document.createElement('a');
      link.href = attachment.url;
      link.download = attachment.name || 'attachment';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      message.error('Download URL not available');
    }
  };

  // Handle save task
  const handleSave = async () => {
    if (!effectiveTaskId) return;
    
    try {
      setIsSubmitting(true);
      const values = await form.validateFields();
      await updateTask({
        id: taskIdentifier || '',
        task: {
          ...values,
          dueDate: values.dueDate ? values.dueDate.toISOString() : null
        }
      }).unwrap();
      message.success('Task updated successfully');
      setIsEditing(false);
      refetchTask();
    } catch (error: any) {
      
      // Handle specific error types
      const errorMessage = error?.data?.message || error?.message || 'Failed to update task';
      if (errorMessage.includes('cascade="all-delete-orphan"') || errorMessage.includes('subTasks')) {
        message.error('Cannot update task: There are issues with related subtasks. Please contact support.');
      } else if (errorMessage.includes('TASK-ERR-011')) {
        message.error('Task update failed due to data integrity issues. Please refresh and try again.');
      } else if (error?.status === 403) {
        message.error('You do not have permission to update this task.');
      } else if (error?.status === 404) {
        message.error('Task not found or has been deleted.');
      } else {
        message.error(`Failed to update task: ${errorMessage}`);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle delete task
  const handleDeleteTask = async () => {
    if (!effectiveTaskId) return;
    
    try {
      await deleteTask(effectiveTaskId as string).unwrap();
      message.success('Task deleted successfully');
      navigate('/tasks');
    } catch (error) {
      message.error('Failed to delete task');
    }
  };

  // Loading and Error States
  if (isLoadingTask) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '50px' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (taskError) {
    return (
      <Result
        status="error"
        title="Failed to load task"
        subTitle={taskError.toString()}
      />
    );
  }

  if (!taskData) {
    return (
      <Result
        status="404"
        title="404"
        subTitle="Sorry, the task you requested does not exist."
        extra={
          <Button type="primary" onClick={() => navigate('/tasks')}>
            Back to Tasks
          </Button>
        }
      />
    );
  }

  // Use only actual API data without defaults - cast to any to handle API field differences
  const task: any = taskData || {};
  const { 
    title, 
    description, 
    status, 
    priority, 
    dueDate,
    estimatedHours,
    actualHours,
    assignedTo,
    createdBy,
    tags,
    relatedTasks,
    createdAt,
    updatedAt,
    id: taskId
  } = task;

  // Calculate real time tracking data (using actualHours from task data for now)
  const calculateTimeSpent = () => {
    // For now, use the actualHours from task data
    // TODO: Implement actual time tracking API integration when available
    return actualHours || 0;
  };

  // Check if there's an active session for this task
  const getActiveSessionTime = () => {
    if (!currentSessionData || !currentSessionData.taskId) return 0;
    if (currentSessionData.taskId !== effectiveTaskId) return 0;
    
    // Calculate elapsed time for active session
    const startTime = new Date(currentSessionData.startTime).getTime();
    const currentTime = new Date().getTime();
    const elapsedMinutes = (currentTime - startTime) / (1000 * 60);
    
    return elapsedMinutes / 60; // Convert to hours
  };

  // Map API fields to component expectations
  const timeSpent = calculateTimeSpent() + getActiveSessionTime();
  const labels = tags; // API returns tags array instead of labels
  
  // Use enriched user data from API response
  const assigneeUser = task.assignedToUser;
  const reporterUser = task.createdByUser;
  
  // Use enriched user objects or fallback to ID strings
  const assignee = assigneeUser || assignedTo;
  const reporter = reporterUser || (createdBy ? { username: 'Unknown User', id: createdBy } : null);
  
  // Helper function to get user display name
  const getUserDisplayName = (user: any) => {
    if (!user) return 'Unknown User';
    if (typeof user === 'string') {
      // If the string is a GUID, don't show it, just return 'Unknown User'
      const guidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      if (guidRegex.test(user)) return 'Unknown User';
      return user; // If it's not a GUID, show as-is
    }
    return (
      user.username ||
      user.email ||
      (user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : user.firstName || user.lastName) ||
      'Unknown User'
    );
  };

  // Use the effectiveTaskId from above scope
  
  // Calculate progress based on time spent vs estimated
  const progress = estimatedHours && timeSpent 
    ? Math.min(Math.round((timeSpent / estimatedHours) * 100), 100) 
    : 0;

  // Format time remaining
  const getTimeRemaining = () => {
    if (!estimatedHours || !timeSpent) return 'Not estimated';
    const remaining = estimatedHours - timeSpent;
    return remaining > 0 
      ? `${remaining}h remaining` 
      : `${Math.abs(remaining)}h over`;
  };

  return (
    <TaskDetailContainer>
      <TaskHeader>
        <div>
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate(-1)}
            style={{ marginRight: 16 }}
          >
            Back
          </Button>
          <TaskTitle>{title}</TaskTitle>
        </div>
        <Space>
          {isEditing ? (
            <>
              <Button onClick={() => setIsEditing(false)}>Cancel</Button>
              <Tooltip title={hasTaskEdit ? "Save changes" : "You do not have permission to edit this task"}>
                <Button
                  type="primary"
                  onClick={handleSave}
                  loading={isSubmitting}
                  disabled={!hasTaskEdit}
                >
                  Save Changes
                </Button>
              </Tooltip>
            </>
          ) : (
            <>
              <Tooltip title={hasTaskEdit ? "Edit task" : "You do not have permission to edit this task"}>
                <Button
                  icon={<EditOutlined />}
                  onClick={() => setIsEditing(true)}
                  disabled={!hasTaskEdit}
                >
                  Edit
                </Button>
              </Tooltip>
              <Popconfirm
                title="Are you sure you want to delete this task?"
                onConfirm={handleDeleteTask}
                okText="Yes"
                cancelText="No"
                disabled={!hasTaskDelete}
              >
                <Tooltip title={hasTaskDelete ? "Delete task" : "You do not have permission to delete this task"}>
                  <Button danger disabled={!hasTaskDelete}>Delete</Button>
                </Tooltip>
              </Popconfirm>
            </>
          )}
        </Space>
      </TaskHeader>

      <TaskContent>
        <TaskMain>
          <Tabs 
            activeKey={activeTab} 
            onChange={setActiveTab}
            style={{
              background: 'white'
            }}
            tabBarStyle={{
              marginBottom: 0,
              borderBottom: '1px solid #f0f0f0',
              paddingLeft: '32px',
              paddingRight: '32px',
              paddingTop: '24px'
            }}
          >
            <Tabs.TabPane tab="Details" key="details">
              <Card 
                style={{
                  border: 'none',
                  borderRadius: 0,
                  boxShadow: 'none',
                  margin: 0
                }}
                bodyStyle={{ padding: '32px' }}
              >
                {/* Task Header with Key and Status */}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                  <div>
                    <Text type="secondary" style={{ fontSize: '0.9em' }}>
                      {taskIdentifier ? `TASK-${taskIdentifier.substring(0, 6).toUpperCase()}` : 'NEW-TASK'}
                    </Text>
                    {status && (
                      <Tag color={getStatusColor(status)} style={{ marginLeft: 8 }}>
                        {status.replace('_', ' ')}
                      </Tag>
                    )}
                  </div>
                  <div>
                    <Text type="secondary" style={{ marginRight: 8 }}>
                      <EyeOutlined /> 12
                    </Text>
                    <Text type="secondary">
                      <CommentOutlined /> {comments.length}
                    </Text>
                  </div>
                </div>
                <Form
                  form={form}
                  layout="vertical"
                  onFinish={handleStatusChange}
                  style={{ 
                    padding: 0,
                    marginTop: 16
                  }}
                >
                  {/* Title Field */}
                  <Row gutter={[24, 24]}>
                    <Col xs={24}>
                      <Form.Item 
                        name="title" 
                        label={<span style={{ fontWeight: 600, fontSize: '16px', color: '#1a1a1a' }}>Title</span>}
                        rules={[{ required: true, message: 'Please enter a title' }]}
                      >
                        <Input 
                          disabled={!isEditing || !hasTaskEdit}
                          style={{
                            fontSize: '16px',
                            padding: '14px 16px',
                            borderRadius: '12px',
                            border: isEditing ? '2px solid #1890ff' : '1px solid #e8e8e8',
                            background: isEditing ? 'white' : '#fafafa',
                            transition: 'all 0.3s ease',
                            boxShadow: isEditing ? '0 0 0 2px rgba(24, 144, 255, 0.1)' : 'none'
                          }}
                        />
                      </Form.Item>
                    </Col>
                  </Row>

                  {/* Description Field */}
                  <Row gutter={[24, 24]}>
                    <Col xs={24}>
                      <Form.Item 
                        name="description" 
                        label={<span style={{ fontWeight: 600, fontSize: '16px', color: '#1a1a1a' }}>Description</span>}
                      >
                        <TextArea
                          rows={6}
                          disabled={!isEditing || !hasTaskEdit}
                          style={{
                            fontSize: '15px',
                            padding: '14px 16px',
                            borderRadius: '12px',
                            border: isEditing ? '2px solid #1890ff' : '1px solid #e8e8e8',
                            background: isEditing ? 'white' : '#fafafa',
                            lineHeight: '1.6',
                            transition: 'all 0.3s ease',
                            boxShadow: isEditing ? '0 0 0 2px rgba(24, 144, 255, 0.1)' : 'none'
                          }}
                        />
                      </Form.Item>
                    </Col>
                  </Row>

                  {/* Status and Priority Row */}
                  <Row gutter={[24, 24]}>
                    <Col xs={24} sm={12} md={8}>
                      <Form.Item 
                        name="status" 
                        label={<span style={{ fontWeight: 600, fontSize: '16px', color: '#1a1a1a' }}>Status</span>}
                      >
                        <Select 
                          disabled={!isEditing || !hasTaskEdit}
                          style={{
                            fontSize: '15px'
                          }}
                          dropdownStyle={{
                            borderRadius: '8px'
                          }}
                        >
                          <Option value="TODO">To Do</Option>
                          <Option value="IN_PROGRESS">In Progress</Option>
                          <Option value="DONE">Done</Option>
                        </Select>
                      </Form.Item>
                    </Col>
                    
                    <Col xs={24} sm={12} md={8}>
                      <Form.Item 
                        name="priority" 
                        label={<span style={{ fontWeight: 600, fontSize: '16px', color: '#1a1a1a' }}>Priority</span>}
                      >
                        <Select 
                          disabled={!isEditing || !hasTaskEdit}
                          style={{
                            fontSize: '15px'
                          }}
                          dropdownStyle={{
                            borderRadius: '8px'
                          }}
                        >
                          <Option value="LOW">Low</Option>
                          <Option value="MEDIUM">Medium</Option>
                          <Option value="HIGH">High</Option>
                          <Option value="URGENT">Urgent</Option>
                        </Select>
                      </Form.Item>
                    </Col>

                    <Col xs={24} sm={12} md={8}>
                      <Form.Item 
                        name="dueDate" 
                        label={<span style={{ fontWeight: 600, fontSize: '16px', color: '#1a1a1a' }}>Due Date</span>}
                      >
                        <DatePicker
                          showTime
                          disabled={!isEditing || !hasTaskEdit}
                          style={{
                            width: '100%',
                            fontSize: '15px',
                            height: '48px',
                            borderRadius: '12px',
                            border: isEditing ? '2px solid #1890ff' : '1px solid #e8e8e8',
                            transition: 'all 0.3s ease'
                          }}
                        />
                      </Form.Item>
                    </Col>
                  </Row>

                  {/* Assignees and Reporter Row */}
                  <Row gutter={[24, 24]}>
                    <Col xs={24} sm={12}>
                      <Form.Item 
                        name="assignees" 
                        label={<span style={{ fontWeight: 600, fontSize: '16px', color: '#1a1a1a' }}>Assignees</span>}
                      >
                        <Select
                          mode="multiple"
                          showSearch
                          placeholder="Select assignees"
                          optionFilterProp="children"
                          disabled={!isEditing || !hasTaskEdit}
                          style={{
                            fontSize: '15px'
                          }}
                          dropdownStyle={{
                            borderRadius: '8px'
                          }}
                        >
                          {usersData?.map((user: any) => (
                            <Select.Option key={user.guuid || user.id} value={user.guuid || user.id}>
                              {user.firstName || user.username} {user.lastName || ''} ({user.email || user.username})
                            </Select.Option>
                          ))}
                        </Select>
                      </Form.Item>
                    </Col>
                    
                    <Col xs={24} sm={12}>
                      <Form.Item 
                        name="reporter" 
                        label={<span style={{ fontWeight: 600, fontSize: '16px', color: '#1a1a1a' }}>Reporter</span>}
                      >
                        <Input 
                          disabled 
                          prefix={<UserOutlined />} 
                          value={getUserDisplayName(reporter)}
                          style={{
                            fontSize: '15px',
                            padding: '8px 12px',
                            borderRadius: '8px',
                            background: '#fafafa'
                          }}
                        />
                      </Form.Item>
                    </Col>
                  </Row>

                  {/* Time Tracking Row */}
                  <Row gutter={[24, 24]}>
                    <Col xs={24} sm={12}>
                      <Form.Item 
                        name="estimatedHours" 
                        label={<span style={{ fontWeight: 600, fontSize: '16px', color: '#1a1a1a' }}>Estimated Hours</span>}
                      >
                        <InputNumber
                          min={0}
                          step={0.5}
                          disabled={!isEditing || !hasTaskEdit}
                          style={{
                            width: '100%',
                            fontSize: '15px',
                            borderRadius: '8px'
                          }}
                        />
                      </Form.Item>
                    </Col>
                    
                    <Col xs={24} sm={12}>
                      <Form.Item 
                        name="timeSpent" 
                        label={<span style={{ fontWeight: 600, fontSize: '16px', color: '#1a1a1a' }}>Time Spent (Hours)</span>}
                      >
                        <InputNumber
                          min={0}
                          step={0.5}
                          disabled={!isEditing || !hasTaskEdit}
                          style={{
                            width: '100%',
                            fontSize: '15px',
                            borderRadius: '8px'
                          }}
                        />
                      </Form.Item>
                    </Col>
                  </Row>

                  {/* Action Buttons */}
                  {isEditing && (
                    <Row gutter={[16, 16]} style={{ marginTop: 32, paddingTop: 24, borderTop: '1px solid #f0f0f0' }}>
                      <Col>
                        <Button 
                          type="primary" 
                          htmlType="submit"
                          loading={isSubmitting}
                          icon={<SaveOutlined />}
                          style={{
                            borderRadius: '8px',
                            height: '40px',
                            paddingLeft: '24px',
                            paddingRight: '24px'
                          }}
                        >
                          Save Changes
                        </Button>
                      </Col>
                      <Col>
                        <Button 
                          onClick={() => setIsEditing(false)}
                          style={{
                            borderRadius: '8px',
                            height: '40px',
                            paddingLeft: '24px',
                            paddingRight: '24px'
                          }}
                        >
                          Cancel
                        </Button>
                      </Col>
                    </Row>
                  )}
                </Form>

                {/* Time Tracking Progress */}
                {(estimatedHours || timeSpent) && (
                  <div style={{ marginTop: 32, padding: '24px', background: '#fafbfc', borderRadius: '12px', border: '1px solid #e1e5e9' }}>
                    <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <ClockCircleOutlined style={{ color: '#1890ff' }} />
                      <Text strong style={{ fontSize: '16px', color: '#1a1a1a' }}>Time Tracking Progress</Text>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '14px' }}>
                      <span>Estimated: {estimatedHours || 0}h</span>
                      <span>Logged: {timeSpent.toFixed(2)}h</span>
                    </div>
                    {currentSessionData?.taskId === effectiveTaskId && (
                      <div style={{ marginBottom: 8, padding: '8px', background: '#e6f7ff', borderRadius: '6px', fontSize: '12px', color: '#1890ff' }}>
                        <ClockCircleOutlined /> Active session: {getActiveSessionTime().toFixed(2)}h
                      </div>
                    )}
                    <Progress 
                      percent={progress} 
                      status={progress > 100 ? 'exception' : 'normal'}
                      showInfo={false}
                      strokeColor={progress > 100 ? '#ff4d4f' : '#1890ff'}
                      style={{ marginBottom: 8 }}
                    />
                    <div style={{ textAlign: 'right', fontSize: 12, color: '#666' }}>
                      {getTimeRemaining()}
                    </div>
                    <div style={{ marginTop: 12, fontSize: '12px', color: '#666' }}>
                      Based on task data (real-time tracking coming soon)
                    </div>
                  </div>
                )}

                {/* Labels */}
                {labels && labels.length > 0 && (
                  <div style={{ marginTop: 24 }}>
                    <Text strong style={{ fontSize: '16px', color: '#1a1a1a', marginBottom: 12, display: 'block' }}>Labels</Text>
                    <Space wrap>
                      {labels.map((label: any, index: number) => (
                        <Tag 
                          key={index} 
                          color="blue"
                          style={{
                            padding: '4px 12px',
                            borderRadius: '6px',
                            fontSize: '13px'
                          }}
                        >
                          {typeof label === 'string' ? label : label.name || label.id}
                        </Tag>
                      ))}
                    </Space>
                  </div>
                )}

                {/* Related Tasks */}
                {relatedTasks && relatedTasks.length > 0 && (
                  <div style={{ marginTop: 32 }}>
                    <Divider orientation="left" orientationMargin={0}>
                      <LinkOutlined /> Related Tasks
                    </Divider>
                    <List
                      size="small"
                      dataSource={relatedTasks}
                      renderItem={(task: any) => (
                        <List.Item
                          style={{
                            padding: '12px 16px',
                            border: '1px solid #f0f0f0',
                            borderRadius: '8px',
                            marginBottom: '8px'
                          }}
                        >
                          <List.Item.Meta
                            avatar={<TagOutlined />}
                            title={
                              <a href={`/tasks/${task.id}`} style={{ fontWeight: 500 }}>
                                {task.key || 'TASK-' + task.id.substring(0, 6).toUpperCase()}
                              </a>
                            }
                            description={task.title}
                          />
                        </List.Item>
                      )}
                    />
                  </div>
                )}
              </Card>
            </Tabs.TabPane>

            <Tabs.TabPane tab={`Comments (${comments.length})`} key="comments">
              <TaskComments
                comments={comments}
                onAddComment={handleAddComment}
                onDeleteComment={handleDeleteComment}
                isLoading={isLoadingComments}
              />
            </Tabs.TabPane>

            <Tabs.TabPane tab={`Attachments (${attachments.length})`} key="attachments">
              <div style={{ padding: 24 }}>
                <Upload.Dragger
                  multiple
                  beforeUpload={() => false}
                  onChange={handleAttachmentUpload}
                  disabled={!effectiveTaskId}
                  style={{
                    borderRadius: '8px',
                    border: '2px dashed #d9d9d9',
                    background: '#fafafa'
                  }}
                >
                  <p className="ant-upload-drag-icon">
                    <PaperClipOutlined style={{ fontSize: '48px', color: '#1890ff' }} />
                  </p>
                  <p className="ant-upload-text" style={{ fontSize: '16px', fontWeight: 500 }}>
                    Click or drag files to upload
                  </p>
                  <p className="ant-upload-hint" style={{ color: '#666' }}>
                    Support for multiple file uploads
                  </p>
                </Upload.Dragger>
                
                {attachments.length > 0 && (
                  <List
                    style={{ marginTop: 24 }}
                    dataSource={attachments}
                    renderItem={(attachment: Attachment) => (
                      <List.Item
                        style={{
                          padding: '16px',
                          border: '1px solid #f0f0f0',
                          borderRadius: '8px',
                          marginBottom: '12px',
                          background: 'white'
                        }}
                        actions={[
                          <Button
                            key="download"
                            type="link"
                            icon={<DownloadOutlined />}
                            onClick={() => handleDownloadAttachment(attachment)}
                            style={{ color: '#1890ff' }}
                          >
                            Download
                          </Button>,
                          <Popconfirm
                            key="delete"
                            title="Are you sure you want to delete this attachment?"
                            onConfirm={() => handleDeleteAttachment(attachment.id)}
                          >
                            <Button type="link" danger icon={<DeleteOutlined />}>
                              Delete
                            </Button>
                          </Popconfirm>
                        ]}
                      >
                        <List.Item.Meta
                          avatar={<PaperClipOutlined style={{ fontSize: '20px', color: '#1890ff' }} />}
                          title={<span style={{ fontWeight: 500 }}>{attachment.name}</span>}
                          description={`${(attachment.size / 1024).toFixed(1)} KB`}
                        />
                      </List.Item>
                    )}
                  />
                )}
              </div>
            </Tabs.TabPane>
          </Tabs>
        </TaskMain>

        <TaskSidebar>
          {/* Time Tracking Section */}
          {effectiveTaskId && (
            <Card
              title={
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <ClockCircleOutlined />
                  <span>Time Tracking</span>
                </div>
              }
              style={{ 
                marginBottom: 20, 
                border: 'none', 
                borderRadius: 16,
                boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)'
              }}
              headStyle={{
                borderBottom: '1px solid #f0f0f0',
                fontWeight: 600
              }}
            >
              <EnterpriseTimeTracker 
                taskId={effectiveTaskId}
                taskTitle={task?.title}
                showManualEntry={true}
                showAnalytics={true}
                showHistory={true}
              />
            </Card>
          )}

          <Card
            title="Task Details"
            style={{ 
              marginBottom: 20, 
              border: 'none', 
              borderRadius: 16,
              boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)'
            }}
            headStyle={{
              borderBottom: '1px solid #f0f0f0',
              fontWeight: 600
            }}
          >
            <Descriptions column={1} size="middle" labelStyle={{ fontWeight: 600, color: '#666', fontSize: 14 }}>
              {status && (
                <Descriptions.Item label="Status">
                  <Tag 
                    color={getStatusColor(status)} 
                    style={{ 
                      fontWeight: 500, 
                      fontSize: 13, 
                      padding: '4px 12px',
                      borderRadius: '6px'
                    }}
                  >
                    {status.replace('_', ' ')}
                  </Tag>
                </Descriptions.Item>
              )}
              {priority && (
                <Descriptions.Item label="Priority">
                  <Tag 
                    color={getPriorityColor(priority)} 
                    style={{ 
                      fontWeight: 500, 
                      fontSize: 13, 
                      padding: '4px 12px',
                      borderRadius: '6px'
                    }}
                  >
                    {priority}
                  </Tag>
                </Descriptions.Item>
              )}
              {assignee && (
                <Descriptions.Item label="Assignee">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Avatar 
                      size={24} 
                      src={typeof assignee === 'object' ? (assignee as any).avatarUrl : undefined}
                      icon={<UserOutlined />} 
                      style={{ background: '#1890ff' }}
                    />
                    <span style={{ fontWeight: 500 }}>{getUserDisplayName(assignee)}</span>
                  </div>
                </Descriptions.Item>
              )}
              {reporter && (
                <Descriptions.Item label="Reporter">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Avatar 
                      size={24} 
                      src={reporter?.avatarUrl} 
                      icon={<UserOutlined />} 
                      style={{ background: '#1890ff' }}
                    />
                    <span style={{ fontWeight: 500 }}>{getUserDisplayName(reporter)}</span>
                  </div>
                </Descriptions.Item>
              )}
              {createdAt && (
                <Descriptions.Item label="Created">
                  <span style={{ fontWeight: 500 }}>{dayjs(createdAt).format('MMM D, YYYY HH:mm')}</span>
                </Descriptions.Item>
              )}
              {updatedAt && (
                <Descriptions.Item label="Updated">
                  <span style={{ fontWeight: 500 }}>{dayjs(updatedAt).fromNow()}</span>
                </Descriptions.Item>
              )}
              {dueDate && (
                <Descriptions.Item label="Due Date">
                  <div>
                    <div style={{ fontWeight: 500 }}>{dayjs(dueDate).format('MMM D, YYYY HH:mm')}</div>
                    <Text 
                      type={dayjs(dueDate).isBefore(dayjs()) ? 'danger' : 'secondary'} 
                      style={{ fontSize: 12 }}
                    >
                      {dayjs(dueDate).fromNow()}
                    </Text>
                  </div>
                </Descriptions.Item>
              )}
              {(estimatedHours || timeSpent) && (
                <Descriptions.Item label="Time Tracking">
                  <div style={{ marginTop: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
                      <span>Estimated: {estimatedHours || 0}h</span>
                      <span>Logged: {timeSpent.toFixed(2)}h</span>
                    </div>
                    {currentSessionData?.taskId === effectiveTaskId && (
                      <div style={{ marginBottom: 8, padding: '4px 8px', background: '#e6f7ff', borderRadius: '4px', fontSize: '11px', color: '#1890ff' }}>
                        <ClockCircleOutlined /> Active: {getActiveSessionTime().toFixed(2)}h
                      </div>
                    )}
                    <Progress 
                      percent={progress} 
                      size="small"
                      status={progress > 100 ? 'exception' : 'normal'}
                      showInfo={false}
                      strokeColor={progress > 100 ? '#ff4d4f' : '#1890ff'}
                    />
                    <div style={{ textAlign: 'right', fontSize: 11, color: '#666', marginTop: 4 }}>
                      {getTimeRemaining()}
                    </div>
                    <div style={{ fontSize: '10px', color: '#999', marginTop: 4 }}>
                      Real-time tracking coming soon
                    </div>
                  </div>
                </Descriptions.Item>
              )}
              {labels && labels.length > 0 && (
                <Descriptions.Item label="Labels">
                  <Space wrap>
                    {labels.map((label: Label | string) => (
                      <Tag 
                        key={typeof label === 'string' ? label : label.id} 
                        style={{ 
                          background: '#f0f2f5', 
                          color: '#1a1a1a', 
                          fontWeight: 500, 
                          fontSize: 12,
                          padding: '2px 8px',
                          borderRadius: '4px',
                          border: 'none'
                        }}
                      >
                        {String(typeof label === 'string' ? label : label.name || label.id)}
                      </Tag>
                    ))}
                  </Space>
                </Descriptions.Item>
              )}
            </Descriptions>
          </Card>
        </TaskSidebar>
      </TaskContent>
    </TaskDetailContainer>
  );
};

export default TaskDetailPage;
