import React, { useState } from 'react';
import {
  Button,
  Space,
  Typography,
  Checkbox,
  Dropdown,
  Drawer,
  Badge,
  Tooltip,
  Divider,
} from 'antd';
import {
  EditOutlined,
  DeleteOutlined,
  MoreOutlined,
  CloseOutlined,
  CheckOutlined,
  ClearOutlined,
} from '@ant-design/icons';
import BulkOperationsPanel from './BulkOperationsPanel';

const { Text } = Typography;

interface TaskSelectionToolbarProps {
  selectedTaskIds: string[];
  totalTasks: number;
  onSelectAll: () => void;
  onClearSelection: () => void;
  onSelectionChange: (taskIds: string[]) => void;
  onRefresh: () => void;
}

const TaskSelectionToolbar: React.FC<TaskSelectionToolbarProps> = ({
  selectedTaskIds,
  totalTasks,
  onSelectAll,
  onClearSelection,
  onSelectionChange,
  onRefresh,
}) => {
  const [showBulkOperations, setShowBulkOperations] = useState(false);

  const isAllSelected = selectedTaskIds.length === totalTasks && totalTasks > 0;
  const hasSelection = selectedTaskIds.length > 0;

  const quickActions = [
    {
      key: 'mark-done',
      label: 'Mark as Done',
      icon: <CheckOutlined />,
      operation: 'UPDATE_STATUS',
      value: 'DONE',
    },
    {
      key: 'mark-progress',
      label: 'Mark in Progress',
      icon: <EditOutlined />,
      operation: 'UPDATE_STATUS',
      value: 'IN_PROGRESS',
    },
    {
      key: 'delete',
      label: 'Delete Tasks',
      icon: <DeleteOutlined />,
      operation: 'DELETE',
      danger: true,
    },
  ];

  const handleQuickAction = (action: any) => {
    // This would trigger the bulk operation directly
    setShowBulkOperations(true);
  };

  const dropdownMenu = {
    items: quickActions.map(action => ({
      key: action.key,
      label: action.label,
      icon: action.icon,
      danger: action.danger,
      onClick: () => handleQuickAction(action),
    })),
  };

  if (!hasSelection) {
    return null;
  }

  return (
    <>
      <div
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 10,
          background: '#f0f2f5',
          padding: '12px 16px',
          borderBottom: '1px solid #d9d9d9',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Checkbox
            checked={isAllSelected}
            indeterminate={hasSelection && !isAllSelected}
            onChange={(e) => {
              if (e.target.checked) {
                onSelectAll();
              } else {
                onClearSelection();
              }
            }}
          />
          
          <Badge count={selectedTaskIds.length} showZero={false}>
            <Text strong>
              {selectedTaskIds.length} task{selectedTaskIds.length !== 1 ? 's' : ''} selected
            </Text>
          </Badge>

          {hasSelection && (
            <Text type="secondary">
              of {totalTasks} total
            </Text>
          )}
        </div>

        <Space>
          <Tooltip title="Quick Actions">
            <Dropdown menu={dropdownMenu} placement="bottomRight">
              <Button icon={<MoreOutlined />} />
            </Dropdown>
          </Tooltip>

          <Button
            type="primary"
            icon={<EditOutlined />}
            onClick={() => setShowBulkOperations(true)}
          >
            Bulk Edit
          </Button>

          <Tooltip title="Clear Selection">
            <Button
              icon={<ClearOutlined />}
              onClick={onClearSelection}
            />
          </Tooltip>
        </Space>
      </div>

      <Drawer
        title="Bulk Operations"
        placement="right"
        width={480}
        open={showBulkOperations}
        onClose={() => setShowBulkOperations(false)}
        destroyOnClose
      >
        <BulkOperationsPanel
          selectedTaskIds={selectedTaskIds}
          onClose={() => setShowBulkOperations(false)}
          onSuccess={() => {
            onRefresh();
            onClearSelection();
            setShowBulkOperations(false);
          }}
        />
      </Drawer>
    </>
  );
};

export default TaskSelectionToolbar;
