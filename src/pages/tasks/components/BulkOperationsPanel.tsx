import React, { useState, useEffect } from 'react';
import {
  Button,
  Select,
  DatePicker,
  Input,
  Space,
  Divider,
  Typography,
  Card,
  Alert,
  Progress,
  List,
  Tag,
  Modal,
  Form,
  message,
  Spin,
} from 'antd';
import {
  EditOutlined,
  UserOutlined,
  TagOutlined,
  FolderOutlined,
  FlagOutlined,
  CalendarOutlined,
  DeleteOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import { usePerformBulkOperationMutation } from '../../../services/bulkOperationsService';
import type { BulkTaskOperationRequest, BulkTaskOperationResponse } from '../../../services/bulkOperationsService';
import { useGetUsersQuery } from '../../../services/userService';
import { useGetProjectsQuery } from '../../../services/projectService';
import dayjs from 'dayjs';

const { Option } = Select;
const { Text, Title } = Typography;
const { TextArea } = Input;

interface BulkOperationsPanelProps {
  selectedTaskIds: string[];
  onClose: () => void;
  onSuccess: () => void;
}

const BulkOperationsPanel: React.FC<BulkOperationsPanelProps> = ({
  selectedTaskIds,
  onClose,
  onSuccess,
}) => {
  const [form] = Form.useForm();
  const [operation, setOperation] = useState<string>('');
  const [showResults, setShowResults] = useState(false);
  const [operationResults, setOperationResults] = useState<BulkTaskOperationResponse | null>(null);

  const [performBulkOperation, { isLoading: isPerforming }] = usePerformBulkOperationMutation();
  const { data: users } = useGetUsersQuery({ page: 0, size: 100 });
  const { data: projects } = useGetProjectsQuery({ page: 0, size: 100 });

  const operationOptions = [
    { value: 'UPDATE_STATUS', label: 'Update Status', icon: <EditOutlined /> },
    { value: 'ASSIGN_USERS', label: 'Assign Users', icon: <UserOutlined /> },
    { value: 'ADD_TAGS', label: 'Add Tags', icon: <TagOutlined /> },
    { value: 'REMOVE_TAGS', label: 'Remove Tags', icon: <TagOutlined /> },
    { value: 'MOVE_TO_PROJECT', label: 'Move to Project', icon: <FolderOutlined /> },
    { value: 'SET_PRIORITY', label: 'Set Priority', icon: <FlagOutlined /> },
    { value: 'SET_DUE_DATE', label: 'Set Due Date', icon: <CalendarOutlined /> },
    { value: 'DELETE', label: 'Delete Tasks', icon: <DeleteOutlined /> },
  ];

  const statusOptions = [
    { value: 'TODO', label: 'To Do' },
    { value: 'IN_PROGRESS', label: 'In Progress' },
    { value: 'REVIEW', label: 'Review' },
    { value: 'DONE', label: 'Done' },
    { value: 'CANCELLED', label: 'Cancelled' },
  ];

  const priorityOptions = [
    { value: 'LOW', label: 'Low' },
    { value: 'MEDIUM', label: 'Medium' },
    { value: 'HIGH', label: 'High' },
    { value: 'URGENT', label: 'Urgent' },
  ];

  const handleOperationChange = (value: string) => {
    setOperation(value);
    form.resetFields(['value', 'assigneeIds', 'tags', 'projectId', 'priority', 'dueDate']);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      const request: BulkTaskOperationRequest = {
        taskIds: selectedTaskIds,
        operation: operation as any,
      };

      // Map form values to request based on operation type
      switch (operation) {
        case 'UPDATE_STATUS':
          request.statusValue = values.statusValue;
          break;
        case 'ASSIGN_USERS':
          request.assigneeIds = values.assigneeIds;
          break;
        case 'ADD_TAGS':
        case 'REMOVE_TAGS':
          request.tags = values.tags?.split(',').map((tag: string) => tag.trim()).filter(Boolean);
          break;
        case 'MOVE_TO_PROJECT':
          request.projectId = values.projectId;
          break;
        case 'SET_PRIORITY':
          request.priority = values.priority;
          break;
        case 'SET_DUE_DATE':
          request.dueDate = values.dueDate?.toISOString();
          break;
      }

      const response = await performBulkOperation(request).unwrap();
      setOperationResults(response);
      setShowResults(true);
      
      if (response.successCount > 0) {
        message.success(`Successfully processed ${response.successCount} out of ${response.totalTasks} tasks`);
        onSuccess();
      }
      
      if (response.failureCount > 0) {
        message.warning(`${response.failureCount} tasks failed to process`);
      }

    } catch (error: any) {
      message.error(error?.data?.message || 'Failed to perform bulk operation');
    }
  };

  const renderOperationForm = () => {
    switch (operation) {
      case 'UPDATE_STATUS':
        return (
          <Form.Item
            name="statusValue"
            label="New Status"
            rules={[{ required: true, message: 'Please select a status' }]}
          >
            <Select placeholder="Select status">
              {statusOptions.map(option => (
                <Option key={option.value} value={option.value}>
                  {option.label}
                </Option>
              ))}
            </Select>
          </Form.Item>
        );

      case 'ASSIGN_USERS':
        return (
          <Form.Item
            name="assigneeIds"
            label="Assign to Users"
            rules={[{ required: true, message: 'Please select at least one user' }]}
          >
            <Select
              mode="multiple"
              placeholder="Select users"
              showSearch
              filterOption={(input, option) => {
                const children = option?.children?.toString().toLowerCase();
                return children ? children.includes(input.toLowerCase()) : false;
              }}
            >
              {users?.content?.map((user: any) => (
                <Option key={user.id} value={user.id}>
                  {user.firstName} {user.lastName} ({user.email})
                </Option>
              ))}
            </Select>
          </Form.Item>
        );

      case 'ADD_TAGS':
      case 'REMOVE_TAGS':
        return (
          <Form.Item
            name="tags"
            label={operation === 'ADD_TAGS' ? 'Tags to Add' : 'Tags to Remove'}
            rules={[{ required: true, message: 'Please enter tags' }]}
          >
            <Input
              placeholder="Enter tags separated by commas"
              suffix={<TagOutlined />}
            />
          </Form.Item>
        );

      case 'MOVE_TO_PROJECT':
        return (
          <Form.Item
            name="projectId"
            label="Move to Project"
            rules={[{ required: true, message: 'Please select a project' }]}
          >
            <Select
              placeholder="Select project"
              showSearch
              filterOption={(input, option) => {
                const children = option?.children?.toString().toLowerCase();
                return children ? children.includes(input.toLowerCase()) : false;
              }}
            >
              {projects?.content?.map(project => (
                <Option key={project.id} value={project.id}>
                  {project.name}
                </Option>
              ))}
            </Select>
          </Form.Item>
        );

      case 'SET_PRIORITY':
        return (
          <Form.Item
            name="priority"
            label="Priority"
            rules={[{ required: true, message: 'Please select a priority' }]}
          >
            <Select placeholder="Select priority">
              {priorityOptions.map(option => (
                <Option key={option.value} value={option.value}>
                  {option.label}
                </Option>
              ))}
            </Select>
          </Form.Item>
        );

      case 'SET_DUE_DATE':
        return (
          <Form.Item
            name="dueDate"
            label="Due Date"
            rules={[{ required: true, message: 'Please select a due date' }]}
          >
            <DatePicker
              style={{ width: '100%' }}
              showTime
              format="YYYY-MM-DD HH:mm"
              disabledDate={(current) => current && current < dayjs().startOf('day')}
            />
          </Form.Item>
        );

      case 'DELETE':
        return (
          <Alert
            message="Warning"
            description={`This will permanently delete ${selectedTaskIds.length} selected tasks. This action cannot be undone.`}
            type="warning"
            showIcon
            style={{ marginBottom: 16 }}
          />
        );

      default:
        return null;
    }
  };

  const renderResults = () => {
    if (!operationResults) return null;

    const successRate = (operationResults.successCount / operationResults.totalTasks) * 100;

    return (
      <div>
        <Title level={4}>Operation Results</Title>
        <Card>
          <Space direction="vertical" style={{ width: '100%' }}>
            <div>
              <Text strong>Summary: </Text>
              <Text>{operationResults.summary}</Text>
            </div>
            
            <Progress
              percent={Math.round(successRate)}
              status={successRate === 100 ? 'success' : successRate > 50 ? 'active' : 'exception'}
              format={() => `${operationResults.successCount}/${operationResults.totalTasks}`}
            />

            <div>
              <Space>
                <Tag color="green" icon={<CheckCircleOutlined />}>
                  Success: {operationResults.successCount}
                </Tag>
                {operationResults.failureCount > 0 && (
                  <Tag color="red" icon={<ExclamationCircleOutlined />}>
                    Failed: {operationResults.failureCount}
                  </Tag>
                )}
              </Space>
            </div>

            {operationResults.failureCount > 0 && (
              <div>
                <Text strong>Failed Tasks:</Text>
                <List
                  size="small"
                  dataSource={operationResults.results.filter(r => !r.success)}
                  renderItem={(result) => (
                    <List.Item>
                      <Text type="danger">Task {result.taskId}: {result.errorMessage}</Text>
                    </List.Item>
                  )}
                  style={{ maxHeight: 200, overflow: 'auto' }}
                />
              </div>
            )}
          </Space>
        </Card>

        <div style={{ marginTop: 16, textAlign: 'right' }}>
          <Button onClick={onClose}>Close</Button>
        </div>
      </div>
    );
  };

  if (showResults) {
    return renderResults();
  }

  return (
    <div>
      <Title level={4}>Bulk Operations</Title>
      <Text type="secondary">
        Performing operation on {selectedTaskIds.length} selected tasks
      </Text>

      <Divider />

      <Form form={form} layout="vertical">
        <Form.Item
          name="operation"
          label="Select Operation"
          rules={[{ required: true, message: 'Please select an operation' }]}
        >
          <Select
            placeholder="Choose an operation"
            onChange={handleOperationChange}
            value={operation}
          >
            {operationOptions.map(option => (
              <Option key={option.value} value={option.value}>
                <Space>
                  {option.icon}
                  {option.label}
                </Space>
              </Option>
            ))}
          </Select>
        </Form.Item>

        {operation && renderOperationForm()}

        <Form.Item>
          <Space>
            <Button
              type="primary"
              onClick={handleSubmit}
              loading={isPerforming}
              disabled={!operation}
              danger={operation === 'DELETE'}
            >
              {isPerforming ? <Spin size="small" /> : null}
              {operation === 'DELETE' ? 'Delete Tasks' : 'Apply Changes'}
            </Button>
            <Button onClick={onClose}>Cancel</Button>
          </Space>
        </Form.Item>
      </Form>
    </div>
  );
};

export default BulkOperationsPanel;
