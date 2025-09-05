// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { AppButton as Button, AppAvatar as Avatar, AppForm as Form, AppInput as Input, AppList as List } from '../../ui';
import { UserOutlined } from '@ant-design/icons';
import { commentService } from '../../services/commentService';
import { Comment as CommentType } from '../../types/comment';

interface TaskCommentsProps {
  taskId: string;
}

export const TaskComments = ({ taskId }: TaskCommentsProps) => {
  const [comments, setComments] = useState<CommentType[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [content, setContent] = useState('');

  useEffect(() => {
    const loadComments = async () => {
      try {
        const data = await commentService.getTaskComments(taskId);
        setComments(data);
      } catch (error) {
        console.error('Failed to load comments', error);
      }
    };

    loadComments();
  }, [taskId]);

  const handleSubmit = async () => {
    if (!content) return;

    setSubmitting(true);
    try {
      const newComment = await commentService.addComment(taskId, { content });
      setComments([...comments, newComment]);
      setContent('');
      message.success('Comment added successfully');
    } catch (error) {
      console.error('Failed to add comment', error);
      message.error('Failed to add comment');
    }
    setSubmitting(false);
  };

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <List
        dataSource={comments}
        header={`${comments.length} ${comments.length !== 1 ? 'comments' : 'comment'}`}
        itemLayout="horizontal"
        renderItem={comment => (
          <Comment
            author={comment.user.name}
            avatar={
              <Avatar 
                src={comment.user.avatarUrl} 
                icon={<UserOutlined />} 
              />
            }
            content={comment.content}
            datetime={new Date(comment.createdAt).toLocaleString()}
          />
        )}
      />
      <Comment
        avatar={
          <Avatar icon={<UserOutlined />} />
        }
        content={
          <>
            <Form.Item>
              <Input.TextArea 
                rows={4} 
                value={content} 
                onChange={e => setContent(e.target.value)} 
                placeholder="Add a comment..."
              />
            </Form.Item>
            <Form.Item>
              <Button 
                htmlType="submit" 
                loading={submitting} 
                onClick={handleSubmit} 
                type="primary"
                disabled={!content.trim()}
              >
                Add Comment
              </Button>
            </Form.Item>
          </>
        }
      />
    </div>
  );
};
