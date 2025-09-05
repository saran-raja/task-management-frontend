import { Upload, Button, List, message } from 'antd';
import { UploadOutlined, FileOutlined } from '@ant-design/icons';
import { useState, useEffect } from 'react';
import { attachmentService } from '../../services/attachmentService';
import type { UploadFile } from 'antd/es/upload/interface';

interface TaskAttachmentsProps {
  taskId: string;
}

export const TaskAttachments = ({ taskId }: TaskAttachmentsProps) => {
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [attachments, setAttachments] = useState<any[]>([]);

  useEffect(() => {
    const loadAttachments = async () => {
      try {
        const data = await attachmentService.getTaskAttachments(taskId);
        setAttachments(data);
      } catch (error) {
        console.error('Failed to load attachments', error);
        message.error('Failed to load attachments');
      }
    };

    loadAttachments();
  }, [taskId]);

  const handleUpload = async () => {
    if (fileList.length === 0) return;

    const formData = new FormData();
    fileList.forEach(file => {
      formData.append('files', file as any);
    });

    setUploading(true);
    try {
      const newAttachments = await attachmentService.uploadAttachments(taskId, formData);
      setAttachments(prev => [...prev, ...newAttachments]);
      setFileList([]);
      message.success('Upload successful');
    } catch (error) {
      console.error('Upload failed', error);
      message.error('Upload failed');
    }
    setUploading(false);
  };

  const handleRemove = async (attachmentId: string) => {
    try {
      await attachmentService.deleteAttachment(attachmentId);
      setAttachments(prev => prev.filter(a => a.id !== attachmentId));
      message.success('Attachment deleted');
    } catch (error) {
      console.error('Failed to delete attachment', error);
      message.error('Failed to delete attachment');
    }
  };

  const uploadProps = {
    onRemove: (file: UploadFile) => {
      setFileList(prev => prev.filter(f => f.uid !== file.uid));
    },
    beforeUpload: (file: UploadFile) => {
      setFileList(prev => [...prev, file]);
      return false;
    },
    fileList,
    multiple: true,
  };

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <div style={{ marginBottom: 16 }}>
        <Upload {...uploadProps}>
          <Button icon={<UploadOutlined />}>Select Files</Button>
        </Upload>
        <Button
          type="primary"
          onClick={handleUpload}
          disabled={fileList.length === 0}
          loading={uploading}
          style={{ marginLeft: 8 }}
        >
          {uploading ? 'Uploading...' : 'Start Upload'}
        </Button>
      </div>
      
      <List
        itemLayout="horizontal"
        dataSource={attachments}
        renderItem={item => (
          <List.Item
            actions={[
              <Button 
                key="download" 
                type="link" 
                href={item.url} 
                target="_blank"
                rel="noopener noreferrer"
              >
                Download
              </Button>,
              <Button 
                key="delete" 
                type="text" 
                danger 
                onClick={() => handleRemove(item.id)}
              >
                Delete
              </Button>,
            ]}
          >
            <List.Item.Meta
              avatar={<FileOutlined style={{ fontSize: 24 }} />}
              title={
                <a href={item.url} target="_blank" rel="noopener noreferrer">
                  {item.name}
                </a>
              }
              description={`${(item.size / 1024).toFixed(2)} KB • Uploaded on ${new Date(item.uploadedAt).toLocaleDateString()}`}
            />
          </List.Item>
        )}
      />
    </div>
  );
};
