import React from 'react';
import { Table, Button, Space, Empty, Tag } from 'antd';
import type { TaskStatus, Priority } from '@/types/task';
import { TASK_STATUS, TASK_PRIORITY } from '../constants';
import {
  EyeOutlined,
  CloseCircleOutlined,
  SyncOutlined,
  DeleteOutlined,
  EditOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { Task } from '../types';

export interface TaskTableProps {
  tasks: Task[];
  loading: boolean;
  onTaskSelect: (task: Task) => void;
  onTaskDelete: (id: string) => void;
  currentPage: number;
  pageSize: number;
  total: number;
  onTableChange: (pagination: any) => void;
  onTaskEdit?: (task: Task) => void;
}
import StatusTag from './StatusTag';
import PriorityTag from './PriorityTag';

type ColumnType<T> = import('antd/es/table').ColumnType<T>;

import { useGetUsersQuery } from '@/services/api/userApi';
import PermissionGuard from '@/components/common/PermissionGuard';

import { useHasPermission, useIsAdmin } from '@/hooks/usePermissions';
import { Tooltip } from 'antd';

const TaskTable: React.FC<TaskTableProps> = ({
  tasks,
  loading,
  onTaskSelect,
  onTaskDelete,
  currentPage,
  pageSize,
  total,
  onTableChange,
  onTaskEdit,
}) => {
  const hasTaskViewDetail = useHasPermission('TASK_VIEW_DETAIL');
  const hasTaskEdit = useHasPermission('TASK_EDIT');
  const hasTaskDelete = useHasPermission('TASK_DELETE');
  const isAdmin = useIsAdmin();
  // Fetch all users for mapping IDs to names/avatars
  const { data: userListData, isLoading: isUserLoading } = useGetUsersQuery({ page: 0, size: 1000 });
  const users: any[] = userListData?.content || [];

  // Helper to get user info by id
  // Backend uses guuid field for user IDs
  const getUserById = (id: string) => {
    return users.find(u => u.guuid === id);
  };

  const columns: ColumnType<Task>[] = [
    // ...
    // Actions column updated below

    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
      render: (text: string, record: Task) => (
        <Button
          type="link"
          onClick={() => {
            console.log('TaskTable - task title clicked:', record);
            onTaskSelect(record);
          }}
          style={{ padding: 0, height: 'auto' }}
        >
          {text}
        </Button>
      ),
      sorter: (a: Task, b: Task) => a.title.localeCompare(b.title),
      width: '25%',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: TaskStatus) => <StatusTag status={status} />,
      width: '15%',
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      render: (priority: Priority) => <PriorityTag priority={priority} />,
      sorter: (a: Task, b: Task) => (a.priority || '').localeCompare(b.priority || ''),
      width: '15%',
    },
    {
      title: 'Assignees',
      key: 'assignees',
      render: (_: unknown, record: Task) => {
        let assigneeObjs: Array<import('@/types/user').User | { id: string }> = [];
        const anyRecord = record as any;
        
        // Check for multiple assignees from new backend response
        if (Array.isArray(anyRecord.assignees) && anyRecord.assignees.length > 0) {
          // Handle both User objects and UUID strings
          assigneeObjs = anyRecord.assignees.map((a: string | import('@/types/user').User) => {
            if (typeof a === 'string') {
              return getUserById(a) || { id: a };
            }
            return a;
          });
        } else if (anyRecord.assignedTo) {
          // Fallback to single assignee
          let user = getUserById(anyRecord.assignedTo);
          assigneeObjs = [user || { id: anyRecord.assignedTo }];
        } else if (record.assignee) {
          // Legacy single assignee support
          assigneeObjs = [typeof record.assignee === 'string' ? getUserById(record.assignee) || { id: record.assignee } : record.assignee];
        }
        
        assigneeObjs = assigneeObjs.filter(Boolean);
        if (!assigneeObjs.length) return <span style={{ color: '#999' }}>Unassigned</span>;
        
        return (
          <Space size={4} wrap>
            {assigneeObjs.slice(0, 3).map((a) => {
              const user = a as any;
              const displayName = user.firstName && user.lastName
                ? `${user.firstName} ${user.lastName}`.trim()
                : user.username || user.email || user.name || user.id;

              return (
                <Tooltip key={user.guuid || user.id} title={displayName}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', background: '#f0f0f0', borderRadius: 12, padding: '2px 6px', fontSize: '12px' }}>
                    <span style={{ marginRight: 4 }}>
                      {user.avatarUrl ? (
                        <img src={user.avatarUrl} alt="avatar" style={{ width: 16, height: 16, borderRadius: '50%' }} />
                      ) : (
                        <span style={{
                          width: 16,
                          height: 16,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: '#1890ff',
                          borderRadius: '50%',
                          color: 'white',
                          fontSize: '10px',
                          fontWeight: 'bold'
                        }}>
                          {displayName.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </span>
                    <span style={{ fontSize: '12px' }}>{displayName.length > 10 ? displayName.substring(0, 10) + '...' : displayName}</span>
                  </span>
                </Tooltip>
              );
            })}
            {assigneeObjs.length > 3 && (
              <span style={{ fontSize: '12px', color: '#666', fontStyle: 'italic' }}>
                +{assigneeObjs.length - 3} more
              </span>
            )}
          </Space>
        );
      },
      width: '15%',
    },
    {
      title: 'Due Date',
      dataIndex: 'dueDate',
      key: 'dueDate',
      render: (date: string) => date ? (
        <span style={{
          color: dayjs(date).isBefore(dayjs(), 'day') ? '#f5222d' : 'inherit',
          fontWeight: dayjs(date).isBefore(dayjs(), 'day') ? 500 : 'normal'
        }}>
          {dayjs(date).format('MMM D, YYYY')}
        </span>
      ) : '-',
      sorter: (a: Task, b: Task) => (a.dueDate || '').localeCompare(b.dueDate || ''),
      width: '15%',
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: Task) => (
        <Space size="middle">
          <Tooltip title={isAdmin || hasTaskViewDetail ? "View details" : "You do not have permission to view task details"}>
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => onTaskSelect(record)}
              title="View details"
              disabled={!(isAdmin || hasTaskViewDetail)}
            />
          </Tooltip>
          <Tooltip title={isAdmin || hasTaskEdit ? "Edit task" : "You do not have permission to edit this task"}>
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => (typeof onTaskEdit === 'function' ? onTaskEdit(record) : onTaskSelect(record))}
              title="Edit task"
              disabled={!(isAdmin || hasTaskEdit)}
            />
          </Tooltip>
          <Tooltip title={isAdmin || hasTaskDelete ? "Delete task" : "You do not have permission to delete this task"}>
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              onClick={() => onTaskDelete(record.id)}
              title="Delete task"
              disabled={!(isAdmin || hasTaskDelete)}
            />
          </Tooltip>
        </Space>
      ),
      width: '15%',
    },
  ];

  return (
    <div className="task-table-container">
      <Table
        columns={columns}
        dataSource={tasks}
        rowKey="id"
        loading={{
          spinning: loading,
          indicator: <SyncOutlined spin />,
          tip: loading ? 'Loading tasks...' : undefined
        }}
        pagination={{
          current: currentPage,
          pageSize: pageSize,
          total: total,
          showSizeChanger: true,
          showQuickJumper: true,
          pageSizeOptions: ['10', '20', '50', '100'],
          showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} tasks`,
        }}
        onChange={onTableChange}
        scroll={{ x: 'max-content' }}
        style={{ marginTop: '16px' }}
        locale={{
          emptyText: (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <span>No tasks found. Create a new task to get started!</span>
              }
            />
          ),
        }}
      />
    </div>
  );
};

export default TaskTable;
