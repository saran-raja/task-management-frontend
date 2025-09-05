import React, { useState } from 'react';
import { Button, message, Drawer } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { Outlet, useLocation } from 'react-router-dom';
import TaskListPage from './TaskListPage';
import TaskForm from './components/TaskForm';
import PermissionGuard from '../../components/common/PermissionGuard';

const TasksPage: React.FC = () => {
  const [isDrawerVisible, setIsDrawerVisible] = useState(false);
  const location = useLocation();
  
  // Check if we're on a nested route (detail, edit, etc.)
  const isNestedRoute = location.pathname !== '/tasks' && location.pathname.startsWith('/tasks/');

  const handleCreateTask = () => {
    setIsDrawerVisible(true);
  };

  const handleCloseDrawer = () => {
    setIsDrawerVisible(false);
    
    // Refresh task list when drawer is closed (after task creation)
    if (window.taskListRef?.refresh) {
      window.taskListRef.refresh();
    }
  };

  return (
    <div className="tasks-page">
      {/* Show task list only when not on a nested route */}
      {!isNestedRoute && (
        <div style={{ padding: '0 16px' }}>
          <TaskListPage onCreateTask={handleCreateTask} />
        </div>
      )}

      {/* Show nested routes (TaskDetailPage, etc.) when on nested route */}
      {isNestedRoute && <Outlet />}

      <PermissionGuard permission="TASK_CREATE">
        <Drawer
          title="Create New Task"
          width={600}
          open={isDrawerVisible}
          onClose={handleCloseDrawer}
          bodyStyle={{ paddingBottom: 80 }}
          destroyOnClose
        >
          <TaskForm 
            onCancel={handleCloseDrawer}
            onSubmit={async (values) => {
              try {
                // Handle form submission here
                handleCloseDrawer();
              } catch (error) {
              }
            }}
            loading={false}
          />
        </Drawer>
      </PermissionGuard>
    </div>
  );
};

export default TasksPage;
