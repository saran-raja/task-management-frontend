import React, { useState } from 'react';
import { Drawer, Button, Input, Space, List, Tag, Popconfirm, Tooltip, Select } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, DragOutlined } from '@ant-design/icons';
import type { KanbanStatus } from './KanbanBoard';
import type { TaskStatus } from '@/types/task';

interface WorkflowEditorDrawerProps {
  visible: boolean;
  onClose: () => void;
  statuses: KanbanStatus[];
  onStatusesChange: (statuses: KanbanStatus[]) => void;
}

const defaultColors = ['default', 'processing', 'warning', 'success', 'error'];

const WorkflowEditorDrawer: React.FC<WorkflowEditorDrawerProps> = ({ visible, onClose, statuses, onStatusesChange }) => {
  const [editingStatuses, setEditingStatuses] = useState<KanbanStatus[]>(statuses);
  const [newStatusName, setNewStatusName] = useState('');

  // Drag-and-drop reorder handlers
  const moveStatus = (dragIndex: number, hoverIndex: number) => {
    const updated = [...editingStatuses];
    const [removed] = updated.splice(dragIndex, 1);
    updated.splice(hoverIndex, 0, removed);
    setEditingStatuses(updated);
  };

  const handleAddStatus = () => {
    if (!newStatusName.trim()) return;
    setEditingStatuses([
      ...editingStatuses,
      {
        key: `${Date.now()}`,
        title: newStatusName,
        status: newStatusName.toUpperCase().replace(/\s+/g, '_') as TaskStatus,
        color: defaultColors[editingStatuses.length % defaultColors.length],
        icon: null
      }
    ]);
    setNewStatusName('');
  };

  const handleDeleteStatus = (key: string) => {
    setEditingStatuses(editingStatuses.filter(s => s.key !== key));
  };

  const handleColorChange = (key: string, color: string) => {
    setEditingStatuses(editingStatuses.map(s => s.key === key ? { ...s, color } : s));
  };

  const handleSave = () => {
    onStatusesChange(editingStatuses);
    onClose();
  };

  return (
    <Drawer
      title="Edit Workflow Statuses"
      width={400}
      onClose={onClose}
      open={visible}
      footer={
        <div style={{ textAlign: 'right' }}>
          <Button onClick={onClose} style={{ marginRight: 8 }}>Cancel</Button>
          <Button type="primary" onClick={handleSave}>Save</Button>
        </div>
      }
    >
      <List
        dataSource={editingStatuses}
        renderItem={(status, idx) => (
          <List.Item
            actions={[
              <Select
                value={status.color}
                style={{ width: 100 }}
                onChange={color => handleColorChange(status.key, color)}
                options={defaultColors.map(c => ({ value: c, label: <Tag color={c}>{c}</Tag> }))}
              />,
              <Tooltip title="Delete"><Popconfirm title="Delete this status?" onConfirm={() => handleDeleteStatus(status.key)}><Button icon={<DeleteOutlined />} size="small" /></Popconfirm></Tooltip>
            ]}
            style={{ display: 'flex', alignItems: 'center', cursor: 'move' }}
            draggable
            onDragStart={e => e.dataTransfer.setData('dragIndex', idx.toString())}
            onDragOver={e => e.preventDefault()}
            onDrop={e => {
              const dragIndex = Number(e.dataTransfer.getData('dragIndex'));
              moveStatus(dragIndex, idx);
            }}
          >
            <DragOutlined style={{ marginRight: 8, color: '#aaa' }} />
            <Tag color={status.color} style={{ marginRight: 8 }}>{status.title}</Tag>
            <span style={{ color: '#888', fontSize: 12 }}>{status.status}</span>
          </List.Item>
        )}
      />
      <Space style={{ marginTop: 16 }}>
        <Input
          placeholder="New status name"
          value={newStatusName}
          onChange={e => setNewStatusName(e.target.value)}
          onPressEnter={handleAddStatus}
        />
        <Button icon={<PlusOutlined />} type="primary" onClick={handleAddStatus}>Add</Button>
      </Space>
    </Drawer>
  );
};

export default WorkflowEditorDrawer;
