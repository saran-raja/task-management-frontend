import React, { useEffect, useRef, useState } from 'react';
import {
  AppForm as Form,
  AppInput as Input,
  AppButton as Button,
  AppSelect as Select,
  AppDatePicker as DatePicker,
  AppSpace as Space,
  AppCard as Card,
  AppTypography as Typography,
  AppMessage as message,
  AppSkeleton as Skeleton,
  AppTag as Tag,
  AppRow as Row,
  AppCol as Col
} from '../../ui';
import { AppFormItem } from '../../ui/AppForm';
import { AppSelectOption } from '../../ui/AppSelect';
import { AppTextArea, InputRef } from '../../ui/AppInput';
import {
  SaveOutlined,
  CloseOutlined,
  PlusOutlined
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppSelector } from '../../redux/hooks';
import {
  useGetTaskByIdQuery,
  useCreateTaskMutation,
  useUpdateTaskMutation,
  type Task,
  type TaskRequest,
  type TaskStatus,
  type Priority
} from '../../services/api/taskApi';
import {
  useGetUsersQuery,
  type User
} from '../../services/api/userApi';
import { useGetProjectsQuery } from '../../services/projectService';
import styled from 'styled-components';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

const FormContainer = styled(Card)`
  max-width: 800px;
  margin: 0 auto;
  
  .ant-form-item-label > label {
    font-weight: 500;
  }
`;

const FormActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 24px;
`;

interface TaskFormProps {
  isEdit?: boolean;
  form?: any; // Ant Design form instance
  onFinish?: (values: any) => void;
  submitButton?: boolean;
  taskId?: string; // Override URL param for modal usage
  projectId?: string; // Project to assign task to
}

const TaskForm: React.FC<TaskFormProps> = ({
  isEdit: propIsEdit = false,
  form: propForm,
  onFinish: propOnFinish,
  submitButton = true,
  taskId: propTaskId,
  projectId: propProjectId
}) => {
  const navigate = useNavigate();
  const { id: urlId } = useParams<{ id: string }>();
  const id = propTaskId !== undefined ? propTaskId : urlId; // Use prop taskId if explicitly provided, otherwise URL param
  const [form] = propForm ? [propForm] : Form.useForm();
  const [tags, setTags] = useState<string[]>([]);
  const [inputVisible, setInputVisible] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef<InputRef>(null);

  // Determine if we're in edit mode (not creating new task)
  // If propIsEdit is explicitly false, force create mode regardless of ID
  const isEdit = propIsEdit === false ? false : (propIsEdit || (id && id !== 'new' && id !== undefined));
  
  // Fetch task data if in edit mode
  const { data: task, isLoading, isError } = useGetTaskByIdQuery(id || '', {
    skip: !isEdit || !id || id === 'new' || id === undefined,
  });

  // Fetch users for assignee dropdown
  const { data: usersData } = useGetUsersQuery({});
  const users = usersData?.content || [];

  // Fetch projects for project dropdown
  const { data: projectsData } = useGetProjectsQuery({ page: 0, size: 100 });
  const projects = projectsData?.content || [];

  // Setup mutation hooks
  const [createTask] = useCreateTaskMutation();
  const [updateTask] = useUpdateTaskMutation();

  // Set form values when task data is loaded
  useEffect(() => {
    if (task) {
      form.setFieldsValue({
        ...task,
        dueDate: task.dueDate ? dayjs(task.dueDate) : null,
      });
      setTags(task.tags || []);
    } else if (propProjectId) {
      // Set default project when creating new task
      form.setFieldsValue({
        projectId: propProjectId
      });
    }
  }, [task, form, propProjectId]);

  const handleSubmit = async (values: any) => {
    try {
      const taskData: TaskRequest = {
        title: values.title,
        description: values.description,
        status: values.status || 'TODO',
        priority: values.priority || 'MEDIUM',
        dueDate: values.dueDate ? values.dueDate.toISOString() : null,
        assignees: (values.assignees || []).map((id: string) => ({ guuid: id })),
        projectId: values.projectId,
        tags: tags,
      };

      if (isEdit && id) {
        await updateTask({ id, task: taskData }).unwrap();
        message.success('Task updated successfully');
        if (propOnFinish) {
          propOnFinish({ ...taskData, id });
        } else {
          navigate(`/tasks/${id}`);
        }
      } else {
        const result = await createTask(taskData).unwrap();
        message.success('Task created successfully');
        if (propOnFinish) {
          propOnFinish({ ...taskData, id: result.id });
        } else {
          navigate(`/tasks/${result.id}`);
        }
      }
    } catch (err) {
      message.error(isEdit ? 'Failed to update task' : 'Failed to create task');
      throw err; // Re-throw to allow parent to handle the error
    }
  };

  const handleTagClose = (removedTag: string) => {
    const newTags = tags.filter(tag => tag !== removedTag);
    setTags(newTags);
  };

  const showInput = () => {
    setInputVisible(true);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  };

  const handleInputConfirm = () => {
    if (inputValue && !tags.includes(inputValue)) {
      setTags([...tags, inputValue]);
    }
    setInputVisible(false);
    setInputValue('');
  };

  if (isLoading) {
    return <Skeleton active />;
  }

  if (isError) {
    return <div>Error loading task data</div>;
  }

  return (
    <FormContainer>
      <Title level={3} style={{ marginBottom: 24 }}>
        {isEdit ? 'Edit Task' : 'Create New Task'}
      </Title>

      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{
          status: 'TODO',
          priority: 'MEDIUM',
        }}
      >
        <Row gutter={16}>
          <Col span={24} md={12}>
            <AppFormItem
              name="title"
              label="Title"
              rules={[{ required: true, message: 'Please enter a title' }]}
            >
              <Input placeholder="Enter task title" />
            </AppFormItem>
          </Col>

          <Col span={24} md={12}>
            <AppFormItem
              name="status"
              label="Status"
              rules={[{ required: true }]}
            >
              <Select>
                <AppSelectOption value="TODO">To Do</AppSelectOption>
                <AppSelectOption value="IN_PROGRESS">In Progress</AppSelectOption>
                <AppSelectOption value="IN_REVIEW">In Review</AppSelectOption>
                <AppSelectOption value="DONE">Done</AppSelectOption>
                <AppSelectOption value="BLOCKED">Blocked</AppSelectOption>
                <AppSelectOption value="CANCELLED">Cancelled</AppSelectOption>
              </Select>
            </AppFormItem>
          </Col>
        </Row>

        <AppFormItem
          name="description"
          label="Description"
        >
          <AppTextArea rows={4} placeholder="Enter task description" />
        </AppFormItem>

        <Row gutter={16}>
          <Col span={24} md={8}>
            <AppFormItem
              name="projectId"
              label="Project"
              rules={[{ required: true, message: 'Please select a project' }]}
            >
              <Select placeholder="Select project">
                {projects.map((project: any) => (
                  <AppSelectOption key={project.id || project.guuid} value={project.id || project.guuid}>
                    {project.name}
                  </AppSelectOption>
                ))}
              </Select>
            </AppFormItem>
          </Col>

          <Col span={24} md={8}>
            <AppFormItem
              name="priority"
              label="Priority"
              rules={[{ required: true }]}
            >
              <Select>
                <AppSelectOption value="LOW">Low</AppSelectOption>
                <AppSelectOption value="MEDIUM">Medium</AppSelectOption>
                <AppSelectOption value="HIGH">High</AppSelectOption>
                <AppSelectOption value="URGENT">Urgent</AppSelectOption>
              </Select>
            </AppFormItem>
          </Col>

          <Col span={24} md={8}>
            <AppFormItem
              name="dueDate"
              label="Due Date"
            >
              <DatePicker style={{ width: '100%' }} />
            </AppFormItem>
          </Col>

          <Col span={24} md={8}>
            <AppFormItem
              name="assignees"
              label="Assignees"
              rules={[{ required: false }]}
            >
              <Select
                mode="multiple"
                showSearch
                optionFilterProp="children"
                placeholder="Select assignees"
                maxTagCount={3}
              >
                {users.map((user: User) => (
                  <AppSelectOption key={user.id} value={user.id}>
                    {`${user.firstName} ${user.lastName}`}
                  </AppSelectOption>
                ))}
              </Select>
            </AppFormItem>
          </Col>
        </Row>

        <AppFormItem label="Tags">
          <div>
            {tags.map((tag) => {
  return (
    <React.Fragment key={tag}>
      <Tag
        closable
        onClose={() => handleTagClose(tag)}
        style={{ marginBottom: 8 }}
      >
        {tag.length > 20 ? `${tag.slice(0, 20)}...` : tag}
      </Tag>
    </React.Fragment>
  );
})}
            {inputVisible ? (
              <Input
                ref={inputRef}
                type="text"
                size="small"
                style={{ width: 120 }}
                value={inputValue}
                onChange={handleInputChange}
                onBlur={handleInputConfirm}
                onPressEnter={handleInputConfirm}
              />
            ) : (
              <Tag onClick={showInput} style={{ borderStyle: 'dashed' }}>
                <PlusOutlined /> New Tag
              </Tag>
            )}
          </div>
        </AppFormItem>

        {submitButton && (
          <FormActions>
            <Button onClick={() => navigate(-1)}>
              <CloseOutlined /> Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              icon={<SaveOutlined />}
            >
              {isEdit ? 'Update' : 'Create'} Task
            </Button>
          </FormActions>
        )}
      </Form>
    </FormContainer>
  );
};

export default TaskForm;
