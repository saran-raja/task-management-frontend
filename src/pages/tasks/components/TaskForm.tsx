import React, { useEffect } from 'react';
import { 
  Form, 
  Input, 
  Select, 
  DatePicker, 
  Button, 
  message,
  InputNumber,
  Switch,
  Row,
  Col
} from 'antd';
import { useForm } from 'antd/lib/form/Form';
import { 
  useCreateTaskMutation, 
  useUpdateTaskMutation 
} from '../../../services/taskService';
import { useGetUsersQuery } from '../../../services/userService';
import { useGetProjectsQuery } from '../../../services/projectService';
import { Task, TaskStatusValues, TaskPriorityValues } from '../types';
import type { Priority, TaskStatus as TaskStatusType } from '@/types/task';
import dayjs from 'dayjs';
import { TaskFormProps, UserOption } from '../types';

const { TextArea } = Input;
const { Option } = Select;

const TaskForm: React.FC<TaskFormProps> = ({ 
  task, 
  onCancel, 
  onSubmit, 
  onFinish,
  loading = false, 
  assignableUsers = [],
  submitButton = true,
  isEdit = false,
  taskId,
  projectId
}) => {
  const [form] = useForm();
  const [createTask, { isLoading: isCreating }] = useCreateTaskMutation();
  const [updateTask, { isLoading: isUpdating }] = useUpdateTaskMutation();
  
  // Fetch users and projects for dropdowns
  const { data: usersResponse } = useGetUsersQuery({ page: 0, size: 1000 });
  const { data: projectsResponse } = useGetProjectsQuery({ page: 0, size: 1000 });
  
  // Use provided assignableUsers or fallback to all users
  const usersData = React.useMemo(() => {
    const sourceData = assignableUsers || usersResponse?.content || [];
    return sourceData.map(user => ({
      id: user.id,
      guuid: user.guuid || user.id,
      name: user.name || `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username || user.email || `User ${user.id?.substring(0, 6) || ''}`,
      email: user.email,
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName
    } as UserOption));
  }, [assignableUsers, usersResponse?.content]);
  const projectsData = projectsResponse?.content || [];

  // Initialize form with task data
  useEffect(() => {
    if (task) {
      form.setFieldsValue({
        ...task,
        dueDate: task.dueDate ? dayjs(task.dueDate) : null,
        assignees: task.assignees || []
      });
    } else {
      form.resetFields();
      form.setFieldsValue({
        status: 'TODO',
        priority: 'MEDIUM',
        assignees: [],
      });
    }
  }, [task, form]);

  // Define status and priority options
  const statusOptions = Object.entries(TaskStatusValues).map(([key, value]) => ({
    value,
    label: key.split('_').map(word => word.charAt(0) + word.slice(1).toLowerCase()).join(' '),
  }));

  const priorityOptions = Object.entries(TaskPriorityValues).map(([key, value]) => ({
    value,
    label: key.charAt(0) + key.slice(1).toLowerCase(),
  }));

  // Handle form submission
  const handleSubmit = async (values: any) => {
    console.log('TaskForm submit values:', values);
    try {
      const taskData = {
        ...values,
        dueDate: values.dueDate ? values.dueDate.toISOString() : null,
        projectId: projectId || values.projectId,
      };

      // Handle assignees - send both formats to support backend expectations
      if (Array.isArray(values.assignees) && values.assignees.length > 0) {
        // For multiple assignees, send as array (current format)
        taskData.assignees = values.assignees.map((id: string) => ({
          guuid: id
        }));
        
        // Also send the first assignee as assignedTo for backward compatibility
        taskData.assignedTo = values.assignees[0];
        taskData.assigneeId = values.assignees[0];
      }
      
      // Remove any legacy fields that might conflict
      delete taskData.assignee;

      if (task) {
        await updateTask({ id: task.id, ...taskData }).unwrap();
        message.success('Task updated successfully');
      } else {
        await createTask(taskData).unwrap();
        message.success('Task created successfully');
      }
      
      form.resetFields();
      
      // Call onSubmit if provided
      if (onSubmit) {
        await onSubmit(taskData);
      }
      
      // Call onFinish if provided (will be called after successful submission)
      if (onFinish) {
        await onFinish(taskData);
      }
      
      // Don't return anything to match the expected void return type
    } catch (error) {
      console.error('Error submitting form:', error);
      message.error(`Failed to ${task ? 'update' : 'create'} task`);
      throw error; // Let the form handle the error
    }
  };

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleSubmit}
      initialValues={{
        status: 'TODO',
        priority: 'MEDIUM',
        projectId,
        ...task,
      }}
    >
        <Form.Item
          name="title"
          label="Title"
          rules={[{ required: true, message: 'Please enter a title' }]}
        >
          <Input placeholder="Enter task title" />
        </Form.Item>

        <Form.Item
          name="description"
          label="Description"
        >
          <TextArea rows={4} placeholder="Enter task description" />
        </Form.Item>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="status"
              label="Status"
              rules={[{ required: true }]}
            >
              <Select>
                {statusOptions.map(({ value, label }) => (
                  <Option key={value} value={value}>
                    {label}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="priority"
              label="Priority"
              rules={[{ required: true }]}
            >
              <Select>
                {priorityOptions.map(({ value, label }) => (
                  <Option key={value} value={value}>
                    {label}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="dueDate"
              label="Due Date"
            >
              <DatePicker 
                style={{ width: '100%' }} 
                showTime={false}
                format="YYYY-MM-DD"
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="estimatedHours"
              label="Estimated Hours"
            >
              <InputNumber 
                min={0} 
                step={0.5} 
                style={{ width: '100%' }} 
                placeholder="Estimated hours"
              />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="isPrivate"
          valuePropName="checked"
          label="Private Task"
        >
          <Switch />
        </Form.Item>

        <div style={{ margin: '16px 0', fontWeight: 500 }}>Advanced</div>
        
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="projectId"
              label="Project"
            >
              <Select placeholder="Select project" showSearch>
                {projectsData?.map((project: any) => (
                  <Option key={project.id} value={project.id}>
                    {project.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="assignees"
              label="Assignees"
              fieldKey="assignees"
              initialValue={[]}
            >
              <Select<string[]>
                mode="multiple"
                placeholder="Select assignees"
                showSearch
                optionFilterProp="label"
                options={usersData.map(user => ({
                  value: user.guuid || user.id,
                  label: user.name || user.email || `User ${user.id?.substring(0, 6) || ''}`,
                  key: user.id
                })).sort((a, b) => a.label.localeCompare(b.label))}
                filterSort={(optionA, optionB) => {
                  const labelA = String(optionA?.label ?? '').toLowerCase();
                  const labelB = String(optionB?.label ?? '').toLowerCase();
                  return labelA.localeCompare(labelB);
                }}
                onSearch={(value) => {
                  console.log('Searching for users with input:', value);
                }}
              />
            </Form.Item>
          </Col>
        </Row>
      <div style={{ marginTop: 24, display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
        <Button onClick={onCancel}>
          Cancel
        </Button>
        <Button 
          type="primary" 
          htmlType="submit"
          loading={loading}
        >
          {task ? 'Update' : 'Create'} Task
        </Button>
      </div>
    </Form>
  );
};

export default TaskForm;
