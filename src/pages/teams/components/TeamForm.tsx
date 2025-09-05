import React from 'react';
import { Modal, Form, Input, Button, message } from 'antd';
import { useCreateTeamMutation, useUpdateTeamMutation, TeamRequest } from '@/services/teamService';

interface TeamFormProps {
  visible: boolean;
  onClose: () => void;
  team?: any;
}

const TeamForm: React.FC<TeamFormProps> = ({ visible, onClose, team }) => {
  const [form] = Form.useForm();
  const [createTeam, { isLoading: isCreating }] = useCreateTeamMutation();
  const [updateTeam, { isLoading: isUpdating }] = useUpdateTeamMutation();

  React.useEffect(() => {
    if (visible) {
      form.resetFields();
      form.setFieldsValue({
        name: team?.name || '',
        description: team?.description || '',
      });
    }
  }, [visible, team, form]);

  const handleSubmit = async (values: TeamRequest) => {
    try {
      if (team) {
        await updateTeam({ id: team.id, team: values }).unwrap();
        message.success('Team updated successfully');
      } else {
        await createTeam(values).unwrap();
        message.success('Team created successfully');
      }
      onClose();
    } catch (error) {
      message.error(`Failed to ${team ? 'update' : 'create'} team`);
    }
  };

  return (
    <Modal
      title={team ? 'Edit Team' : 'Create New Team'}
      open={visible}
      onCancel={onClose}
      footer={[
        <Button key="cancel" onClick={onClose}>
          Cancel
        </Button>,
        <Button
          key="submit"
          type="primary"
          loading={isCreating || isUpdating}
          onClick={() => form.submit()}
        >
          {team ? 'Update Team' : 'Create Team'}
        </Button>,
      ]}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{
          name: team?.name || '',
          description: team?.description || '',
        }}
      >
        <Form.Item
          name="name"
          label="Team Name"
          rules={[
            { required: true, message: 'Please enter a team name' },
            { min: 3, message: 'Team name must be at least 3 characters' },
          ]}
        >
          <Input placeholder="Enter team name" />
        </Form.Item>
        
        <Form.Item
          name="description"
          label="Description"
          rules={[
            { max: 500, message: 'Description cannot exceed 500 characters' },
          ]}
        >
          <Input.TextArea 
            rows={4} 
            placeholder="Enter a short description about the team" 
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default TeamForm;
