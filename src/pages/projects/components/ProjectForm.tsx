import React, { useEffect, useState } from 'react';
import { 
  Form, 
  Input, 
  DatePicker, 
  Select, 
  Button, 
  message,
  Space,
  Typography
} from 'antd';
import { Project, ProjectRequest, ProjectStatus } from '../../../services/projectService';
import { useCreateProjectMutation, useUpdateProjectMutation } from '../../../services/projectService';
import { useGetTeamsQuery } from '../../../services/teamService';
import { useAppSelector } from '../../../redux/hooks';
import { RootState } from '../../../redux/store';
import dayjs from 'dayjs';

const { TextArea } = Input;
const { Option } = Select;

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
  onSuccess 
}): JSX.Element => {
  const [form] = Form.useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createProject, { isLoading: isCreating }] = useCreateProjectMutation();
  const [updateProject, { isLoading: isUpdating }] = useUpdateProjectMutation();
  const { data: teamsData } = useGetTeamsQuery({ page: 0, size: 100 });
  
  console.log('ProjectForm - createProject function:', typeof createProject);
  console.log('ProjectForm - isCreating:', isCreating);
  console.log('ProjectForm - isUpdating:', isUpdating);

  useEffect(() => {
    if (visible && project) {
      // DEBUG: Log the project prop received
      console.log('ProjectForm received project prop:', project);
      const projectObj = (project && typeof project === "object" && "data" in project)
        ? (project as any).data
        : project;
      // Map API fields to form fields
      const teamId = projectObj.teamId 
        || (Array.isArray(projectObj.team) && projectObj.team.length > 0 ? projectObj.team[0] : undefined)
        || (Array.isArray(projectObj.teamIds) && projectObj.teamIds.length > 0 ? projectObj.teamIds[0] : undefined);
      // If you want to include id for editing, you can add: id: projectObj.guuid
      form.resetFields();
      form.setFieldsValue({
        name: projectObj.name || '',
        description: projectObj.description || '',
        status: projectObj.status || 'PLANNED',
        startDate: projectObj.startDate ? dayjs(projectObj.startDate) : null,
        endDate: projectObj.endDate ? dayjs(projectObj.endDate) : null,
        teamId: teamId,
      });
    } else if (visible) {
      form.resetFields();
    }
  }, [visible, project, form]);

  const { user } = useAppSelector((state: RootState) => state.auth);
  
  const validateUUID = (uuid: string): boolean => {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(uuid);
  };

  const handleSubmit = async (values: any) => {
    console.log('Form submitted with values:', values);
    
    const ownerId = user?.id || (user as any)?.guuid;
    if (!ownerId) {
      message.error('User not authenticated or session expired. Please log in again.');
      return;
    }
    if (!validateUUID(ownerId)) {
      message.error('Invalid user session. Please log in again.');
      return;
    }

    // Prepare project data according to the backend's Project entity
    const projectData: any = {
      name: values.name,  // Required field
      status: values.status || 'PLANNED',
    };
    
    // Add optional fields if they have values
    if (values.description) projectData.description = values.description;
    if (values.startDate) projectData.startDate = values.startDate.toISOString();
    if (values.endDate) projectData.endDate = values.endDate.toISOString();
    if (values.teamId) projectData.team = [values.teamId];
    
    console.log('Prepared project data:', projectData);
    
    // Create a clean data object with no undefined values
    const cleanData: ProjectRequest = {
      name: projectData.name,
      status: projectData.status as ProjectStatus,
      ...(projectData.description && { description: projectData.description }),
      ...(projectData.startDate && { startDate: projectData.startDate }),
      ...(projectData.endDate && { endDate: projectData.endDate }),
      ...(projectData.team && { team: projectData.team })
    };

    console.log('Submitting project data:', JSON.stringify(cleanData, null, 2));

    try {
      setIsSubmitting(true);
      
      if (project) {
        console.log('Updating project...');
        await updateProject({
          id: project.id,
          project: cleanData
        }).unwrap();
        message.success('Project updated successfully');
      } else {
        console.log('Creating project...');
        await createProject(cleanData).unwrap();
        message.success('Project created successfully');
      }
      
      onSuccess();
    } catch (error: any) {
      console.error('Project operation failed:', {
        error,
        status: error?.status,
        data: error?.data,
        message: error?.message
      });
      
      const errorMessage = error?.data?.message || 
                         error?.error?.message || 
                         error?.message || 
                         `Failed to ${project ? 'update' : 'create'} project`;
      
      message.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleSubmit}
      initialValues={{
        status: 'PLANNED', // Changed from 'PLANNING' to match the Select option value
      }}
    >
        <Form.Item
          name="name"
          label="Project Name"
          rules={[{ required: true, message: 'Please enter project name' }]}
        >
          <Input placeholder="Enter project name" />
        </Form.Item>

        <Form.Item
          name="description"
          label="Description"
        >
          <TextArea rows={4} placeholder="Enter project description" />
        </Form.Item>

        <Form.Item
          name="status"
          label="Status"
          rules={[{ required: true }]}
          initialValue="PLANNED"
        >
          <Select>
            <Select.Option value="PLANNED">Planned</Select.Option>
            <Select.Option value="ACTIVE">Active</Select.Option>
            <Select.Option value="ON_HOLD">On Hold</Select.Option>
            <Select.Option value="COMPLETED">Completed</Select.Option>
            <Select.Option value="CANCELLED">Cancelled</Select.Option>
          </Select>
        </Form.Item>

        <Space direction="horizontal" style={{ width: '100%' }}>
          <Form.Item
            name="startDate"
            label="Start Date"
            style={{ flex: 1 }}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            name="endDate"
            label="End Date"
            style={{ flex: 1 }}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
        </Space>

        <Form.Item
          name="teamId"
          label="Team (Optional)"
        >
          <Select
            showSearch
            placeholder="Select a team"
            optionFilterProp="children"
            filterOption={(input, option) =>
              String(option?.children)?.toLowerCase().includes(input.toLowerCase())
            }
          >
            {teamsData?.content?.map((team: any) => (
              <Option key={team.id} value={team.id}>
                {team.name}
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item style={{ marginTop: 24, textAlign: 'right' }}>
          <Space>
            <Button onClick={onCancel}>
              Cancel
            </Button>
            <Button type="primary" htmlType="submit" loading={isSubmitting}>
              {project ? 'Update' : 'Create'} Project
            </Button>
          </Space>
        </Form.Item>
      </Form>
  );
};

export default ProjectForm;
