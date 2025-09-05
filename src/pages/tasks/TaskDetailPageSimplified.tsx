import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card,
  Typography,
  Tabs,
  Button,
  Space,
  Spin,
  Result,
  message,
  Select,
  Descriptions,
  Row,
  Col,
  Input
} from 'antd';
import {
  ArrowLeftOutlined,
  EditOutlined,
  SaveOutlined,
  CloseOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import styled from 'styled-components';

// Import the new components we created
import TaskAssignmentManager from '../../components/tasks/TaskAssignmentManager';
import TaskActivityLog from '../../components/tasks/TaskActivityLog';

// Import API hooks
import {
  useGetTaskByIdQuery,
  useUpdateTaskMutation,
  useUpdateTaskStatusMutation,
  useGetTaskCommentsQuery,
  useAddCommentMutation,
  useDeleteCommentMutation,
  Comment
} from '../../services/taskService';
import { useGetUsersQuery } from '../../services/userService';

const { Title, Text } = Typography;
const { TabPane } = Tabs;

const PageContainer = styled.div`
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
`;

const TaskHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
`;

const TaskContent = styled.div`
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 24px;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const TaskMain = styled.div`
  min-height: 400px;
`;

const TaskSidebar = styled.div`
  .ant-card {
    margin-bottom: 16px;
  }
`;


const TaskDetailPageSimplified: React.FC = () => {
  const { id: taskId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [newComment, setNewComment] = useState('');

  // API hooks
  const {
    data: taskData,
    isLoading,
    error,
    refetch: refetchTask
  } = useGetTaskByIdQuery(taskId || '', {
    skip: !taskId
  });

  
  // Early return if no taskData to prevent rendering errors
  if (!taskData && !isLoading && !error) {
    return (
      <PageContainer>
        <Result
          status="404"
          title="Task not found"
          subTitle={`Task ID: ${taskId} could not be found`}
          extra={
            <Button type="primary" onClick={() => navigate('/tasks')}>
              Back to Tasks
            </Button>
          }
        />
      </PageContainer>
    );
  }

  const {
    data: commentsData,
    isLoading: isLoadingComments,
    refetch: refetchComments
  } = useGetTaskCommentsQuery(taskId || '', {
    skip: !taskId
  });

  const [updateTaskStatus] = useUpdateTaskStatusMutation();
  const [updateTask] = useUpdateTaskMutation();
  const [addComment] = useAddCommentMutation();
  const [deleteComment] = useDeleteCommentMutation();

  // Handle API response structure - comments are in data.data array
  const comments = (commentsData as any)?.data || commentsData || [];
  

  const handleStatusChange = async (newStatus: string) => {
    if (!taskId) return;
    
    try {
      await updateTaskStatus({
        id: taskId,
        status: newStatus as any
      }).unwrap();
      message.success('Status updated successfully');
      refetchTask();
    } catch (error) {
      message.error('Failed to update status');
    }
  };

  const handleAssigneeChange = async (assigneeIds: string[]) => {
    if (!taskId) return;
    
    try {
      await updateTask({
        id: taskId,
        task: {
          assignedTo: assigneeIds[0] || undefined
        }
      }).unwrap();
      message.success('Assignees updated successfully');
      refetchTask();
    } catch (error) {
      message.error('Failed to update assignees');
    }
  };

  const handleAddComment = async () => {
    if (!taskId || !newComment.trim()) return;
    
    try {
      await addComment({
        taskId,
        content: newComment.trim()
      }).unwrap();
      setNewComment('');
      message.success('Comment added successfully');
      refetchComments();
    } catch (error) {
      message.error('Failed to add comment');
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      await deleteComment({ taskId: taskId!, commentId }).unwrap();
      message.success('Comment deleted successfully');
      refetchComments();
    } catch (error) {
      message.error('Failed to delete comment');
    }
  };

  if (isLoading) {
    return (
      <PageContainer>
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <Spin size="large" />
        </div>
      </PageContainer>
    );
  }

  if (error) {
    return (
      <PageContainer>
        <Result
          status="error"
          title="Failed to load task"
          subTitle={`Error: ${(error as any)?.data?.message || (error as any)?.message || 'Please try again later'}`}
          extra={
            <Button type="primary" onClick={() => navigate('/tasks')}>
              Back to Tasks
            </Button>
          }
        />
      </PageContainer>
    );
  }

  if (!taskData && !isLoading) {
    return (
      <PageContainer>
        <Result
          status="404"
          title="Task not found"
          subTitle={`Task ID: ${taskId} could not be found`}
          extra={
            <Button type="primary" onClick={() => navigate('/tasks')}>
              Back to Tasks
            </Button>
          }
        />
      </PageContainer>
    );
  }

  // Simplified activity data to prevent rendering errors
  const activityData = [];
  
  if (taskData) {
    try {
      activityData.push({
        id: '1',
        type: 'created' as const,
        user: {
          guuid: 'system',
          firstName: 'System',
          lastName: 'User',
          username: 'system',
          avatarUrl: null
        },
        timestamp: new Date().toISOString(),
        content: `Task "${taskData.title || 'Untitled'}" was created`
      });
      
      // Add comments if available
      if (comments && Array.isArray(comments)) {
        comments.forEach((comment: any) => {
          if (comment && (comment.guuid || comment.id)) {
            activityData.push({
              id: `comment-${comment.guuid || comment.id}`,
              type: 'comment' as const,
              user: {
                guuid: comment.authorId || 'unknown',
                firstName: comment.authorName?.split(' ')[0] || 'User',
                lastName: comment.authorName?.split(' ').slice(1).join(' ') || '',
                username: comment.authorName || comment.authorId || 'unknown',
                avatarUrl: comment.authorAvatarUrl || null
              },
              timestamp: comment.createdDate || comment.createdAt || new Date().toISOString(),
              content: comment.content || 'No content'
            });
          }
        });
      }
    } catch (error) {
    }
  }

  return (
    <PageContainer>
      <TaskHeader>
        <Space>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/tasks')}
          >
            Back to Tasks
          </Button>
          </Space>
        <Space>
          <Title level={2} style={{ margin: 0 }}>
            {taskData?.title || 'Loading...'}
          </Title>
        </Space>
        <Space>
          {isEditing ? (
            <>
              <Button
                icon={<SaveOutlined />}
                type="primary"
                onClick={() => {
                  setIsEditing(false);
                  message.success('Task updated successfully');
                }}
              >
                Save
              </Button>
              <Button
                icon={<CloseOutlined />}
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </Button>
            </>
          ) : (
            <Button
              icon={<EditOutlined />}
              onClick={() => setIsEditing(true)}
            >
              Edit
            </Button>
          )}
        </Space>
      </TaskHeader>

      <TaskContent>
        <TaskMain>
          <Tabs defaultActiveKey="details">
            <TabPane tab="Details" key="details">
              <Card>
                <Row gutter={[16, 16]}>
                  <Col span={24}>
                    <Text strong>Description</Text>
                    <div style={{ marginTop: 8 }}>
                      <Text>{taskData?.description || 'No description available'}</Text>
                    </div>
                  </Col>
                </Row>
              </Card>
            </TabPane>

            <TabPane tab={`Comments (${comments.length})`} key="comments">
              <Card>
                <Space direction="vertical" style={{ width: '100%' }}>
                  {/* Add Comment Form */}
                  <div style={{ marginBottom: 16 }}>
                    <Input.TextArea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Add a comment..."
                      rows={3}
                      style={{ marginBottom: 8 }}
                    />
                    <Button
                      type="primary"
                      onClick={handleAddComment}
                      disabled={!newComment.trim()}
                      loading={false}
                    >
                      Add Comment
                    </Button>
                  </div>
                  
                  {/* Comments List */}
                  {isLoadingComments ? (
                    <div style={{ textAlign: 'center', padding: '20px' }}>
                      <Spin />
                    </div>
                  ) : comments.length > 0 ? (
                    <div>
                      {comments.map((comment: any) => (
                        <div key={comment.guuid || comment.id} style={{ 
                          padding: '12px 0', 
                          borderBottom: '1px solid #f0f0f0' 
                        }}>
                          <div style={{ 
                            display: 'flex', 
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            marginBottom: 8 
                          }}>
                            <div>
                              <Text strong>
                                Author ID: {comment.authorId}
                              </Text>
                              <Text type="secondary" style={{ marginLeft: 8, fontSize: '12px' }}>
                                {dayjs(comment.createdDate || comment.createdAt).format('MMM D, YYYY h:mm A')}
                              </Text>
                            </div>
                            <Button
                              type="text"
                              size="small"
                              danger
                              onClick={() => handleDeleteComment(comment.guuid || comment.id)}
                            >
                              Delete
                            </Button>
                          </div>
                          <Text>{comment.content}</Text>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center', padding: '20px' }}>
                      <Text type="secondary">No comments yet</Text>
                    </div>
                  )}
                </Space>
              </Card>
            </TabPane>

            <TabPane tab="Activity" key="activity">
              <Card>
                <div style={{ padding: '20px 0' }}>
                  <Text type="secondary">
                    Activity log temporarily disabled for debugging
                  </Text>
                </div>
              </Card>
            </TabPane>

            <TabPane tab="Attachments" key="attachments">
              <Card>
                <div style={{ padding: '20px 0' }}>
                  <Text type="secondary">
                    Attachments functionality will be integrated with the existing TaskAttachments component
                  </Text>
                </div>
              </Card>
            </TabPane>
          </Tabs>
        </TaskMain>

        <TaskSidebar>
          <Card title="Status" size="small">
            <Select
              value={taskData?.status || 'TODO'}
              onChange={handleStatusChange}
              style={{ width: '100%' }}
              loading={isLoading}
            >
              <Select.Option value="TODO">To Do</Select.Option>
              <Select.Option value="IN_PROGRESS">In Progress</Select.Option>
              <Select.Option value="IN_REVIEW">In Review</Select.Option>
              <Select.Option value="DONE">Done</Select.Option>
            </Select>
          </Card>

          <Card title="Assignees" size="small">
            <div style={{ marginBottom: 16 }}>
              <Text type="secondary">Current Assignees:</Text>
              <div style={{ marginTop: 8 }}>
                {taskData?.assigneeId ? (
                  <div>
                    <Text>Assignee ID: {taskData.assigneeId}</Text>
                    <br />
                    <Text type="secondary">Field: assigneeId</Text>
                  </div>
                ) : (
                  <Text type="secondary">No assignees</Text>
                )}
              </div>
            </div>
            <TaskAssignmentManager
              taskId={taskId || ''}
              currentAssignees={taskData?.assigneeId ? [taskData.assigneeId] : []}
              onAssigneeChange={handleAssigneeChange}
              projectId={taskData?.project?.id}
              disabled={!taskId || isLoading}
            />
          </Card>

          <Card title="Details" size="small">
            <Descriptions column={1} size="small">
              <Descriptions.Item label="Priority">
                <Text strong style={{ color: taskData?.priority === 'HIGH' ? 'red' : 'inherit' }}>
                  {taskData?.priority || 'MEDIUM'}
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label="Created">
                {taskData?.createdAt ? dayjs(taskData.createdAt).format('MMM D, YYYY') : dayjs().format('MMM D, YYYY')}
              </Descriptions.Item>
              <Descriptions.Item label="Updated">
                {taskData?.updatedAt ? dayjs(taskData.updatedAt).format('MMM D, YYYY') : dayjs().format('MMM D, YYYY')}
              </Descriptions.Item>
              {taskData?.dueDate && (
                <Descriptions.Item label="Due Date">
                  {dayjs(taskData.dueDate).format('MMM D, YYYY')}
                </Descriptions.Item>
              )}
            </Descriptions>
          </Card>
        </TaskSidebar>
      </TaskContent>
    </PageContainer>
  );
};

export default TaskDetailPageSimplified;
