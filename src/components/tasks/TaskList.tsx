// @ts-nocheck
import React, { useState, useEffect, useMemo } from 'react';
import { Table, Space, Button, Tag, Tooltip, Badge, Dropdown, Avatar } from 'antd';
import { 
  EditOutlined, 
  DeleteOutlined, 
  CheckCircleOutlined, 
  ClockCircleOutlined,
  ArrowRightOutlined
} from '@ant-design/icons';
import { Task, TaskStatus, TaskPriority } from '../../types/task.types';
import { getStatusColor, getPriorityColor } from '../../utils/taskUtils';
import dayjs from 'dayjs';

interface TaskListProps {
  tasks: Task[];
  loading?: boolean;
  onEdit?: (task: Task) => void;
  onDelete?: (taskId: string) => void;
  onStatusChange?: (taskId: string, status: TaskStatus) => void;
  onRowClick?: (task: Task) => void;
  pagination?: any;
  onChange?: (pagination: any, filters: any, sorter: any, extra: any) => void;
}

const TaskList: React.FC<TaskListProps> = ({
  tasks,
  loading = false,
  onEdit,
  onDelete,
  onStatusChange,
  onRowClick,
  pagination = false,
  onChange
}) => {
  const columns = [
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
      sorter: true,
      render: (text: string, record: Task) => (
        <Button 
          type="link" 
          onClick={() => onRowClick?.(record)}
          style={{ padding: 0, height: 'auto' }}
        >
          {text}
        </Button>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      filters: Object.values(TaskStatus).map(status => ({
        text: status.replace('_', ' '),
        value: status,
      })),
      render: (status: TaskStatus, record: Task) => (
        <Dropdown
          menu={{
            items: Object.values(TaskStatus)
              .filter(s => s !== status)
              .map(s => ({
                key: s,
                label: s.replace('_', ' '),
                onClick: () => onStatusChange?.(record.id, s)
              }))
          }}
          trigger={['click']}
        >
          <Tag color={getStatusColor(status)} style={{ cursor: 'pointer' }}>
            {status.replace('_', ' ')}
            <ArrowRightOutlined style={{ marginLeft: 4 }} />
          </Tag>
        </Dropdown>
      ),
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      filters: Object.entries(TaskPriority).map(([key, value]) => ({
        text: key,
        value: value,
      })),
      render: (priority: TaskPriority) => (
        <Tag color={getPriorityColor(priority)}>
          {priority}
        </Tag>
      ),
    },
    {
      title: 'Due Date',
      dataIndex: 'dueDate',
      key: 'dueDate',
      sorter: true,
      render: (date: string) => (
        <span>{date ? dayjs(date).format('MMM D, YYYY') : '-'}</span>
      ),
    },
    {
      title: 'Project',
      dataIndex: ['project', 'name'],
      key: 'project',
      render: (text: string, record: Task) => (
        <span>{record.project?.name || '-'}</span>
      ),
    },
    {
      title: 'Assignee',
      dataIndex: ['assignee', 'name'],
      key: 'assignee',
      render: (text: string, record: Task) => (
        <Tooltip title={typeof record.assignee === 'object' && record.assignee !== null ? record.assignee.name : (typeof record.assignee === 'string' ? record.assignee : 'Unassigned')}>
  {typeof record.assignee === 'object' && record.assignee !== null && record.assignee.avatarUrl ? (
    <Avatar src={record.assignee.avatarUrl} size="small" />
  ) : (
    <Avatar size="small" style={{ backgroundColor: '#1890ff' }}>
      {typeof record.assignee === 'object' && record.assignee !== null
        ? record.assignee.name?.charAt(0)
        : (typeof record.assignee === 'string' && record.assignee.length > 0
          ? record.assignee.charAt(0)
          : 'U')}
    </Avatar>
  )}
</Tooltip>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 120,
      render: (_: any, record: Task) => (
        <Space size="middle">
          <Tooltip title="Edit">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={(e) => {
                e.stopPropagation();
                onEdit?.(record);
              }}
            />
          </Tooltip>
          <Tooltip title="Delete">
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              onClick={(e) => {
                e.stopPropagation();
                onDelete?.(record.id);
              }}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={tasks}
      rowKey="id"
      loading={loading}
      pagination={pagination}
      onChange={onChange}
      onRow={(record) => ({
        onClick: () => onRowClick?.(record),
        style: { cursor: 'pointer' },
      })}
    />
  );
};

export default TaskList;
