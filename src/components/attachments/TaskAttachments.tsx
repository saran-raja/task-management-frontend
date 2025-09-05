import React, { useState } from 'react';
import { 
  Card, 
  Upload, 
  Button, 
  List, 
  Space, 
  message, 
  Popconfirm,
  Typography,
  Progress
} from 'antd';
import { 
  UploadOutlined, 
  DeleteOutlined, 
  DownloadOutlined,
  PaperClipOutlined 
} from '@ant-design/icons';
import { 
  useUploadTaskAttachmentMutation, 
  useDeleteTaskAttachmentMutation 
} from '../../services/taskService';
import type { UploadFile, UploadProps } from 'antd/es/upload/interface';

const { Text } = Typography;

interface TaskAttachmentsProps {
  taskId: string;
  attachments?: Array<{
    id: string;
    filename: string;
    url: string;
    size?: number;
    uploadedAt: string;
    uploadedBy?: string;
  }>;
  onAttachmentsChange?: () => void;
}

const TaskAttachments: React.FC<TaskAttachmentsProps> = ({
  taskId,
  attachments = [],
  onAttachmentsChange,
}) => {
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});

  const [uploadAttachment] = useUploadTaskAttachmentMutation();
  const [deleteAttachment] = useDeleteTaskAttachmentMutation();

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleUpload = async (file: File) => {
    try {
      setUploadProgress(prev => ({ ...prev, [file.name]: 0 }));

      const result = await uploadAttachment({
        taskId,
        file,
      }).unwrap();

      message.success(`${file.name} uploaded successfully`);
      setUploadProgress(prev => {
        const newProgress = { ...prev };
        delete newProgress[file.name];
        return newProgress;
      });
      
      if (onAttachmentsChange) {
        onAttachmentsChange();
      }
    } catch (error: any) {
      message.error(`Failed to upload ${file.name}: ${error?.data?.message || 'Unknown error'}`);
      setUploadProgress(prev => {
        const newProgress = { ...prev };
        delete newProgress[file.name];
        return newProgress;
      });
    }
  };

  const handleDelete = async (attachmentId: string, filename: string) => {
    try {
      await deleteAttachment({
        taskId,
        attachmentId,
      }).unwrap();

      message.success(`${filename} deleted successfully`);
      
      if (onAttachmentsChange) {
        onAttachmentsChange();
      }
    } catch (error: any) {
      message.error(`Failed to delete ${filename}: ${error?.data?.message || 'Unknown error'}`);
    }
  };

  const handleDownload = (url: string, filename: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const uploadProps: UploadProps = {
    name: 'file',
    multiple: true,
    fileList,
    beforeUpload: (file) => {
      handleUpload(file);
      return false; // Prevent default upload
    },
    onChange: ({ fileList: newFileList }) => {
      setFileList(newFileList);
    },
    onRemove: (file) => {
      setFileList(prev => prev.filter(item => item.uid !== file.uid));
    },
    showUploadList: false,
  };

  return (
    <Card 
      title={
        <Space>
          <PaperClipOutlined />
          Attachments ({attachments.length})
        </Space>
      }
      size="small"
      extra={
        <Upload {...uploadProps}>
          <Button icon={<UploadOutlined />} size="small">
            Upload File
          </Button>
        </Upload>
      }
    >
      {Object.keys(uploadProgress).length > 0 && (
        <div style={{ marginBottom: 16 }}>
          {Object.entries(uploadProgress).map(([filename, progress]) => (
            <div key={filename} style={{ marginBottom: 8 }}>
              <Text type="secondary" style={{ fontSize: '12px' }}>
                Uploading {filename}...
              </Text>
              <Progress percent={progress} size="small" />
            </div>
          ))}
        </div>
      )}

      {attachments.length === 0 && Object.keys(uploadProgress).length === 0 ? (
        <div style={{ textAlign: 'center', padding: '20px 0', color: '#999' }}>
          <PaperClipOutlined style={{ fontSize: '24px', marginBottom: '8px' }} />
          <div>No attachments yet</div>
          <div style={{ fontSize: '12px' }}>Upload files to attach them to this task</div>
        </div>
      ) : (
        <List
          size="small"
          dataSource={attachments}
          renderItem={(attachment) => (
            <List.Item
              actions={[
                <Button
                  key="download"
                  type="text"
                  size="small"
                  icon={<DownloadOutlined />}
                  onClick={() => handleDownload(attachment.url, attachment.filename)}
                  title="Download"
                />,
                <Popconfirm
                  key="delete"
                  title="Delete Attachment"
                  description="Are you sure you want to delete this attachment?"
                  onConfirm={() => handleDelete(attachment.id, attachment.filename)}
                  okText="Yes"
                  cancelText="No"
                >
                  <Button
                    type="text"
                    size="small"
                    icon={<DeleteOutlined />}
                    danger
                    title="Delete"
                  />
                </Popconfirm>,
              ]}
            >
              <List.Item.Meta
                avatar={<PaperClipOutlined style={{ color: '#1890ff' }} />}
                title={
                  <Space>
                    <Text strong style={{ fontSize: '14px' }}>
                      {attachment.filename}
                    </Text>
                    {attachment.size && (
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        ({formatFileSize(attachment.size)})
                      </Text>
                    )}
                  </Space>
                }
                description={
                  <Text type="secondary" style={{ fontSize: '12px' }}>
                    Uploaded {new Date(attachment.uploadedAt).toLocaleDateString()}
                    {attachment.uploadedBy && ` by ${attachment.uploadedBy}`}
                  </Text>
                }
              />
            </List.Item>
          )}
        />
      )}
    </Card>
  );
};

export default TaskAttachments;
