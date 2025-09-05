import React, { useState } from 'react';
import { 
  Card, 
  Button, 
  Table, 
  Space, 
  Modal, 
  Form, 
  Input, 
  Select, 
  DatePicker, 
  message,
  Popconfirm,
  Tag
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, CopyOutlined } from '@ant-design/icons';
import {
  useGetTaskTemplatesQuery,
  useCreateTaskTemplateMutation,
  useUpdateTaskTemplateMutation,
  useDeleteTaskTemplateMutation,
  useCreateTaskFromTemplateMutation,
  TaskTemplate,
  TaskTemplateRequest
} from '@/services/taskTemplateService';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';

const { Option } = Select;
const { TextArea } = Input;

const TaskTemplateManager: React.FC = () => {
  const [form] = Form.useForm();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<TaskTemplate | null>(null);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const { data: templatesData, isLoading, refetch } = useGetTaskTemplatesQuery({ page, size: pageSize });
  const [createTemplate] = useCreateTaskTemplateMutation();
  const [updateTemplate] = useUpdateTaskTemplateMutation();
  const [deleteTemplate] = useDeleteTaskTemplateMutation();
  const [createTaskFromTemplate] = useCreateTaskFromTemplateMutation();

  const handleCreate = () => {
    setEditingTemplate(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (template: TaskTemplate) => {
    setEditingTemplate(template);
    form.setFieldsValue({
      title: template.title,
      description: template.description,
      status: template.status,
      priority: template.priority,
      dueDate: template.dueDate ? dayjs(template.dueDate) : null,
    });
    setModalVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const templateData: TaskTemplateRequest = {
        title: values.title,
        description: values.description,
        status: values.status,
        priority: values.priority,
        dueDate: values.dueDate ? values.dueDate.toISOString() : undefined,
      };

      if (editingTemplate) {
        await updateTemplate({
          id: editingTemplate.id,
          template: templateData,
        }).unwrap();
        message.success('Template updated successfully');
      } else {
        await createTemplate(templateData).unwrap();
        message.success('Template created successfully');
      }

      setModalVisible(false);
      form.resetFields();
      refetch();
    } catch (error: any) {
      message.error(error?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (templateId: string) => {
    try {
      await deleteTemplate(templateId).unwrap();
      message.success('Template deleted successfully');
      refetch();
    } catch (error: any) {
      message.error(error?.data?.message || 'Failed to delete template');
    }
  };

  const handleCreateTask = async (templateId: string) => {
    try {
      await createTaskFromTemplate({ templateId }).unwrap();
      message.success('Task created from template successfully');
    } catch (error: any) {
      message.error(error?.data?.message || 'Failed to create task from template');
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      TODO: 'default',
      IN_PROGRESS: 'processing',
      IN_REVIEW: 'warning',
      DONE: 'success',
      CANCELLED: 'error',
      BLOCKED: 'volcano',
    };
    return colors[status] || 'default';
  };

  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      LOW: 'green',
      MEDIUM: 'blue',
      HIGH: 'orange',
      URGENT: 'red',
    };
    return colors[priority] || 'default';
  };

  const columns: ColumnsType<TaskTemplate> = [
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
      width: '25%',
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      width: '30%',
      ellipsis: true,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: '12%',
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>{status.replace('_', ' ')}</Tag>
      ),
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      width: '10%',
      render: (priority: string) => (
        <Tag color={getPriorityColor(priority)}>{priority}</Tag>
      ),
    },
    {
      title: 'Created',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: '12%',
      render: (date: string) => dayjs(date).format('MMM DD, YYYY'),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: '11%',
      render: (_, record) => (
        <Space size="small">
          <Button
            type="text"
            icon={<CopyOutlined />}
            onClick={() => handleCreateTask(record.id)}
            title="Create Task"
          />
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
            title="Edit"
          />
          <Popconfirm
            title="Delete Template"
            description="Are you sure you want to delete this template?"
            onConfirm={() => handleDelete(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button
              type="text"
              icon={<DeleteOutlined />}
              danger
              title="Delete"
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card
      title="Task Templates"
      extra={
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
          Create Template
        </Button>
      }
    >
      <Table
        columns={columns}
        dataSource={templatesData?.content || []}
        rowKey="id"
        loading={isLoading}
        pagination={{
          current: page + 1,
          pageSize,
          total: templatesData?.totalElements || 0,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} templates`,
          onChange: (newPage, newPageSize) => {
            setPage(newPage - 1);
            setPageSize(newPageSize || 10);
          },
        }}
      />

      <Modal
        title={editingTemplate ? 'Edit Template' : 'Create Template'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
        }}
        width={600}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="title"
            label="Title"
            rules={[{ required: true, message: 'Please enter template title' }]}
          >
            <Input placeholder="Enter template title" />
          </Form.Item>

          <Form.Item
            name="description"
            label="Description"
            rules={[{ required: true, message: 'Please enter template description' }]}
          >
            <TextArea rows={4} placeholder="Enter template description" />
          </Form.Item>

          <Form.Item
            name="status"
            label="Default Status"
            rules={[{ required: true, message: 'Please select default status' }]}
          >
            <Select placeholder="Select default status">
              <Option value="TODO">To Do</Option>
              <Option value="IN_PROGRESS">In Progress</Option>
              <Option value="IN_REVIEW">In Review</Option>
              <Option value="DONE">Done</Option>
              <Option value="BLOCKED">Blocked</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="priority"
            label="Default Priority"
            rules={[{ required: true, message: 'Please select default priority' }]}
          >
            <Select placeholder="Select default priority">
              <Option value="LOW">Low</Option>
              <Option value="MEDIUM">Medium</Option>
              <Option value="HIGH">High</Option>
              <Option value="URGENT">Urgent</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="dueDate"
            label="Default Due Date (Optional)"
          >
            <DatePicker
              style={{ width: '100%' }}
              placeholder="Select default due date"
            />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default TaskTemplateManager;
