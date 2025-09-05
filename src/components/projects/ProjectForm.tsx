import React, { useEffect } from 'react';
import { Form, Input, Select, DatePicker, Button, Space, message } from 'antd';
import { ProjectOutlined } from '@ant-design/icons';
import { useCreateProjectMutation, useUpdateProjectMutation } from '../../services/projectService';
import { useGetTeamsQuery } from '../../services/teamService';
import { Project } from '../../types';
import dayjs from 'dayjs';

const { Option } = Select;
const { TextArea } = Input;

interface ProjectFormProps {
  visible: boolean;
  project?: Project;
  onCancel: () => void;
  onSuccess: () => void;
}

const ProjectForm: React.FC<ProjectFormProps> = ({
  visible,
  project,
  onCancel,
  onSuccess,
}) => {
  const [form] = Form.useForm();
  const isEditing = !!project;

  // Get teams data
  const { data: teamsResponse, isLoading: isLoadingTeams } = useGetTeamsQuery({ 
    page: 0, 
    size: 1000 
  });
  const teamsData = teamsResponse?.content || [];

  // Mutations
  const [createProject, { isLoading: isCreating }] = useCreateProjectMutation();
  const [updateProject, { isLoading: isUpdating }] = useUpdateProjectMutation();

  const loading = isCreating || isUpdating;

  useEffect(() => {
    if (visible && project) {
      form.setFieldsValue({
        name: project.name,
        description: project.description,
        status: project.status,
        startDate: project.startDate ? dayjs(project.startDate) : null,
        endDate: project.endDate ? dayjs(project.endDate) : null,
        teamIds: project.teamIds || [],
      });
    } else if (visible) {
      form.resetFields();
    }
  }, [visible, project, form]);

  const handleSubmit = async (values: any) => {
    try {
      const projectData = {
        ...values,
        startDate: values.startDate?.toISOString(),
        endDate: values.endDate?.toISOString(),
        team: values.teamIds || [], // Backend expects 'team' field
      };

      if (isEditing && project) {
        await updateProject({ 
          id: project.id || project.guuid, 
          project: projectData 
        }).unwrap();
        message.success('Project updated successfully');
      } else {
        await createProject(projectData).unwrap();
        message.success('Project created successfully');
      }

      form.resetFields();
      onSuccess();
    } catch (error: any) {
      message.error(error?.data?.message || `Failed to ${isEditing ? 'update' : 'create'} project`);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onCancel();
  };

  if (!visible) return null;

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleSubmit}
      initialValues={{
        status: 'PLANNING',
      }}
    >
      <Form.Item
        name="name"
        label="Project Name"
        rules={[
          { required: true, message: 'Please enter project name' },
          { min: 3, message: 'Project name must be at least 3 characters' },
        ]}
      >
        <Input 
          prefix={<ProjectOutlined />}
          placeholder="Enter project name" 
        />
      </Form.Item>

      <Form.Item
        name="description"
        label="Description"
        rules={[{ required: true, message: 'Please enter project description' }]}
      >
        <TextArea 
          rows={4} 
          placeholder="Enter project description" 
        />
      </Form.Item>

      <Form.Item
        name="status"
        label="Status"
        rules={[{ required: true, message: 'Please select project status' }]}
      >
        <Select placeholder="Select project status">
          <Option value="PLANNING">Planning</Option>
          <Option value="PLANNED">Planned</Option>
          <Option value="IN_PROGRESS">In Progress</Option>
          <Option value="ON_HOLD">On Hold</Option>
          <Option value="COMPLETED">Completed</Option>
          <Option value="CANCELLED">Cancelled</Option>
        </Select>
      </Form.Item>

      <Space style={{ width: '100%' }} size="large">
        <Form.Item
          name="startDate"
          label="Start Date"
          style={{ flex: 1 }}
        >
          <DatePicker 
            style={{ width: '100%' }}
            placeholder="Select start date"
          />
        </Form.Item>

        <Form.Item
          name="endDate"
          label="End Date"
          style={{ flex: 1 }}
        >
          <DatePicker 
            style={{ width: '100%' }}
            placeholder="Select end date"
          />
        </Form.Item>
      </Space>

      <Form.Item
        name="teamIds"
        label="Assign Teams"
      >
        <Select
          mode="multiple"
          placeholder="Select teams to assign to this project"
          loading={isLoadingTeams}
          showSearch
          filterOption={(input, option) =>
            (option?.children as string)?.toLowerCase().includes(input.toLowerCase())
          }
        >
          {teamsData.map((team: any) => (
            <Option key={team.id} value={team.id}>
              {team.name}
            </Option>
          ))}
        </Select>
      </Form.Item>

      <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
        <Space>
          <Button onClick={handleCancel}>
            Cancel
          </Button>
          <Button 
            type="primary" 
            htmlType="submit" 
            loading={loading}
          >
            {isEditing ? 'Update Project' : 'Create Project'}
          </Button>
        </Space>
      </Form.Item>
    </Form>
  );
};

export default ProjectForm;
