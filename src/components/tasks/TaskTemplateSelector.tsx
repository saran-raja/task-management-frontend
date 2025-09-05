import React, { useState } from 'react';
import {
  Modal,
  List,
  Card,
  Button,
  Typography,
  Space,
  Tag,
  Empty,
  Input,
  Spin,
  message,
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  FileTextOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import {
  useGetTaskTemplatesQuery,
  useCreateTaskFromTemplateMutation,
} from '../../services/taskTemplateService';

const { Text, Title } = Typography;
const { Search } = Input;

interface TaskTemplateSelectorProps {
  visible: boolean;
  onCancel: () => void;
  onTaskCreated: (taskId: string) => void;
  projectId?: string;
}

const TaskTemplateSelector: React.FC<TaskTemplateSelectorProps> = ({
  visible,
  onCancel,
  onTaskCreated,
  projectId,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  const { data: templates, isLoading } = useGetTaskTemplatesQuery({
    page: 0,
    size: 20,
  });

  const [createTaskFromTemplate, { isLoading: creating }] = useCreateTaskFromTemplateMutation();

  const handleCreateFromTemplate = async (templateId: string) => {
    try {
      const result = await createTaskFromTemplate({
        templateId,
        overrides: {
          // Add any custom fields if needed
        },
      }).unwrap();

      message.success('Task created from template successfully!');
      onTaskCreated(result.id);
      onCancel();
    } catch (error) {
      message.error('Failed to create task from template');
      console.error('Template task creation error:', error);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'HIGH': return 'red';
      case 'MEDIUM': return 'orange';
      case 'LOW': return 'blue';
      default: return 'default';
    }
  };

  return (
    <Modal
      title="Create Task from Template"
      open={visible}
      onCancel={onCancel}
      footer={null}
      width={800}
      bodyStyle={{ padding: '24px' }}
    >
      <div style={{ marginBottom: '16px' }}>
        <Search
          placeholder="Search templates..."
          allowClear
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ width: '100%' }}
          prefix={<SearchOutlined />}
        />
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <Spin size="large" />
        </div>
      ) : templates?.content?.length === 0 ? (
        <Empty
          description="No task templates found"
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        />
      ) : (
        <List
          grid={{ gutter: 16, xs: 1, sm: 1, md: 2, lg: 2, xl: 2 }}
          dataSource={templates?.content || []}
          renderItem={(template) => (
            <List.Item>
              <Card
                hoverable
                style={{
                  height: '100%',
                  border: selectedTemplate === template.id ? '2px solid #1890ff' : undefined,
                }}
                bodyStyle={{ height: '100%', display: 'flex', flexDirection: 'column' }}
                actions={[
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    loading={creating && selectedTemplate === template.id}
                    onClick={() => {
                      setSelectedTemplate(template.id);
                      handleCreateFromTemplate(template.id);
                    }}
                  >
                    Use Template
                  </Button>,
                ]}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ marginBottom: '12px' }}>
                    <Title level={5} style={{ margin: 0, marginBottom: '8px' }}>
                      <FileTextOutlined style={{ marginRight: '8px' }} />
                      {(template as any).name || template.title || 'Template'}
                    </Title>
                    <Text type="secondary" style={{ fontSize: '12px' }}>
                      Created by {(template as any).createdBy?.name || 'Unknown'}
                    </Text>
                  </div>

                  <div style={{ marginBottom: '12px' }}>
                    <Text type="secondary">{template.description}</Text>
                  </div>

                  <Space wrap style={{ marginBottom: '12px' }}>
                    <Tag color={getPriorityColor((template as any).defaultPriority || 'MEDIUM')}>
                      {(template as any).defaultPriority || 'MEDIUM'}
                    </Tag>
                    {(template as any).estimatedHours && (
                      <Tag icon={<ClockCircleOutlined />}>
                        {(template as any).estimatedHours}h
                      </Tag>
                    )}
                    {(template as any).category && (
                      <Tag>{(template as any).category}</Tag>
                    )}
                  </Space>

                  {(template as any).tags && (template as any).tags.length > 0 && (
                    <div style={{ marginBottom: '8px' }}>
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        Tags:
                      </Text>
                      <div style={{ marginTop: '4px' }}>
                        {(template as any).tags.map((tag: string) => (
                          <Tag key={tag} style={{ marginBottom: '4px' }}>
                            {tag}
                          </Tag>
                        ))}
                      </div>
                    </div>
                  )}

                  {(template as any).checklistItems && (template as any).checklistItems.length > 0 && (
                    <div>
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        Includes {(template as any).checklistItems.length} checklist items
                      </Text>
                    </div>
                  )}
                </div>
              </Card>
            </List.Item>
          )}
        />
      )}
    </Modal>
  );
};

export default TaskTemplateSelector;
