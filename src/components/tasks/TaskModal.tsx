import React, { useCallback } from 'react';
import { Modal } from 'antd';
import TaskForm from '../../pages/tasks/components/TaskForm';
import type { TaskFormProps } from '../../pages/tasks/types';
import type { Task } from '../../types';
import type { UserOption } from '../../pages/tasks/types';

interface TaskModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess?: (task: Task) => void;
  projectId?: string;
  assignableUsers?: UserOption[];
}

const TaskModal: React.FC<TaskModalProps> = ({
  visible,
  onClose,
  onSuccess,
  projectId,
  assignableUsers
}) => {
  const handleSubmit = useCallback(async (values: any) => {
    if (onSuccess) {
      await onSuccess({
        ...values,
        projectId,
        assignees: values.assignees || []
      });
    }
  }, [onSuccess, projectId]);

  const handleFormFinish = useCallback((values: any) => {
    onClose();
    if (onSuccess) {
      onSuccess(values);
    }
  }, [onClose, onSuccess]);

  const taskFormProps: TaskFormProps = {
    onCancel: onClose,
    onSubmit: handleSubmit,
    onFinish: handleFormFinish,
    loading: false,
    assignableUsers: assignableUsers || [],
    submitButton: true,
    isEdit: false,
    projectId,
  };

  return (
    <Modal
      title="Create New Task"
      open={visible}
      onCancel={onClose}
      footer={null}
      width={800}
      destroyOnClose
    >
      <div style={{ marginTop: -24 }}>
        <TaskForm {...taskFormProps} />
      </div>
    </Modal>
  );
};

export default TaskModal;
