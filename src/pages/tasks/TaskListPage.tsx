import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Card, 
  Button, 
  Tabs, 
  message, 
  Space, 
  Modal,
  Typography,
  Divider,
  Table
} from 'antd';
import TaskSelectionToolbar from './components/TaskSelectionToolbar';
import { 
  PlusOutlined, 
  TableOutlined, 
  AppstoreOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';

// Import types and components
import type { 
  TaskStatus, 
  Priority as TaskPriority,
  TaskListResponse
} from '@/types/task';
// Import the local TaskFilterParams type from our types file
import type { TaskFilterParams } from './types';
import { TASK_STATUS, TASK_PRIORITY } from './constants';
import type { 
  ViewMode,
  Task,
  User,
  Project
} from './types';

// Re-export types for consistency
export type { TaskStatus, TaskPriority };

import KanbanBoard from './components/KanbanBoard';
import TaskTable from './components/TaskTable';
import TaskFilters from './components/TaskFilters';
import StatusTag from './components/StatusTag';
import PriorityTag from './components/PriorityTag';
import type { Priority } from '@/types/task';

// Extend the Window interface to include taskListRef
declare global {
  interface Window {
    taskListRef?: {
      refresh: () => void;
    };
  }
}

interface TaskListPageProps {
  onCreateTask?: () => void;
}

const { Title } = Typography;
const { TabPane } = Tabs;
const { confirm } = Modal;

// Import the API hook for fetching tasks
import { 
  useGetTasksQuery, 
  useCreateTaskMutation, 
  useUpdateTaskMutation, 
  useUpdateTaskStatusMutation,
  useDeleteTaskMutation
} from '../../services/taskService';

type ApiTask = any; // Replace with actual type if available
type ApiTaskStatus = any; // Replace with actual type if available
type ApiPriority = any; // Replace with actual type if available
type ApiUser = any; // Replace with actual type if available
type ApiProject = any; // Replace with actual type if available

// Helper function to map API user to component user
const mapApiUser = (user: any): User | undefined => {
  if (!user) return undefined;
  
  // Create a new object with all required User properties
  const mappedUser: User = {
    id: user.id,
    username: user.username || '',
    email: user.email || '',
    firstName: user.firstName || '',
    lastName: user.lastName || '',
    avatarUrl: user.avatarUrl,
    status: user.status || 'ACTIVE',
    roles: user.roles || [],
    lastLogin: user.lastLogin,
    createdAt: user.createdAt || new Date().toISOString(),
    updatedAt: user.updatedAt || new Date().toISOString(),
    // Add name for backward compatibility
    name: user.name || `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username || 'Unknown User'
  };
  
  return mappedUser;
};

// Helper function to map API project to component project
const mapApiProject = (project: any): Project | undefined => {
  if (!project) return undefined;
  
  // Map team members, ensuring we always return an array
  const teamMembers = Array.isArray(project.teamMembers) 
    ? project.teamMembers
        .map((m: any) => mapApiUser(m))
        .filter((u: User | undefined): u is User => u !== undefined)
    : [];
  
  // Map manager if it exists
  const manager = project.manager ? mapApiUser(project.manager) : undefined;
  
  const mappedProject: Project = {
    id: project.id,
    name: project.name || 'Unnamed Project',
    description: project.description,
    status: project.status || 'ACTIVE',
    manager,
    teamMembers,
    createdAt: project.createdAt || new Date().toISOString(),
    updatedAt: project.updatedAt || new Date().toISOString()
  };
  
  return mappedProject;
};

// Map API task to frontend task
const mapApiTask = (task: any): Task => {
  // Use enriched user data from API response
  const reporter: User = task.createdByUser ? {
    id: task.createdByUser.guuid || task.createdByUser.id || 'unknown',
    username: task.createdByUser.username || 'unknown',
    email: task.createdByUser.email || '',
    firstName: task.createdByUser.firstName || '',
    lastName: task.createdByUser.lastName || '',
    status: 'ACTIVE',
    roles: [],
    name: task.createdByUser.username || task.createdByUser.email || 'Unknown User',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    avatarUrl: task.createdByUser.avatarUrl
  } : {
    id: 'unknown',
    username: 'unknown',
    email: '',
    firstName: 'Unknown',
    lastName: 'User',
    status: 'ACTIVE',
    roles: [],
    name: 'Unknown User',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  // Map multiple assignees from the new backend response
  const assignees: User[] = task.assignedUsers ? task.assignedUsers.map((user: any) => ({
    id: user.guuid || user.id || 'unknown',
    username: user.username || 'unknown',
    email: user.email || '',
    firstName: user.firstName || '',
    lastName: user.lastName || '',
    status: 'ACTIVE',
    roles: [],
    name: user.username || user.email || 'Unknown User',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    avatarUrl: user.avatarUrl
  })) : [];

  // Keep backward compatibility with single assignee
  const assignee: User | undefined = task.assignedToUser ? {
    id: task.assignedToUser.guuid || task.assignedToUser.id || 'unknown',
    username: task.assignedToUser.username || 'unknown',
    email: task.assignedToUser.email || '',
    firstName: task.assignedToUser.firstName || '',
    lastName: task.assignedToUser.lastName || '',
    status: 'ACTIVE',
    roles: [],
    name: task.assignedToUser.username || task.assignedToUser.email || 'Unknown User',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    avatarUrl: task.assignedToUser.avatarUrl
  } : (assignees.length > 0 ? assignees[0] : undefined);
  
  // Map the task with all required fields
  const mappedTask: Task = {
    id: task.id || '',
    title: task.title || 'Untitled Task',
    description: task.description,
    status: task.status || 'TODO',
    priority: task.priority as Priority,
    dueDate: task.dueDate,
    assigneeId: task.assigneeId,
    createdAt: task.createdAt || new Date().toISOString(),
    updatedAt: task.updatedAt || new Date().toISOString(),
    // Set reporter using enriched user data
    reporter: reporter,
  } as Task; // Type assertion to handle any remaining type mismatches
  
  // Map assignee using enriched user data
  if (assignee) {
    mappedTask.assignee = assignee;
  }

  // Add multiple assignees support
  if (assignees.length > 0) {
    (mappedTask as any).assignees = assignees;
  }

  // Preserve assignedTo field from API response
  if (task.assignedTo) {
    (mappedTask as any).assignedTo = task.assignedTo;
  }

  // Map project if available
  if (task.project) {
    mappedTask.project = mapApiProject(task.project);
  }

  return mappedTask;
};

// No more mock data - we'll use the API

const TaskListPage: React.FC<TaskListPageProps> = ({ onCreateTask }) => {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [filters, setFilters] = useState<Partial<TaskFilterParams>>({});
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([]);
  
  // Initialize pagination state
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });
  
  // Fetch all tasks from the API (without filters) for client-side filtering
  const { 
    data: tasksData, 
    isLoading, 
    error,
    refetch: refetchTasks 
  } = useGetTasksQuery({
    page: 0,
    size: 1000, // Get all tasks for client-side filtering
    sortBy: 'createdAt' as const,
    sortDirection: 'desc' as const
  } as TaskFilterParams);

  // Extract and map tasks from the API response
  const tasks = useMemo(() => {
    if (!tasksData?.content) return [];
    return tasksData.content.map(mapApiTask);
  }, [tasksData]);

  // Apply client-side filtering since API filtering is not working properly
  const filteredTasks = useMemo(() => {
    return tasks.filter((task: Task) => {
      if (filters.status && task.status !== filters.status) return false;
      if (filters.priority && task.priority !== filters.priority) return false;
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        return (
          task.title.toLowerCase().includes(searchLower) ||
          (task.description?.toLowerCase().includes(searchLower) ?? false)
        );
      }
      return true;
    });
  }, [tasks, filters]);
  
  const handleTaskSelect = useCallback((task: Task) => {
    console.log('TaskListPage - handleTaskSelect called with task:', task);
    console.log('TaskListPage - navigating to:', `/tasks/${task.id}`);
    navigate(`/tasks/${task.id}`);
  }, [navigate]);

  // Define filters state type based on TaskFilterParams but make all fields optional
  type FiltersState = Partial<TaskFilterParams>;

  // Handle filter changes
  const handleFilterChange = (newFilters: Partial<FiltersState>) => {
    setFilters(prev => ({
      ...prev,
      ...newFilters
    }));
    setPagination(prev => ({
      ...prev,
      current: 1 // Reset to first page when filters change
    }));
  };

  // Update pagination when data changes - use filtered tasks count for client-side pagination
  useEffect(() => {
    setPagination(prev => ({
      ...prev,
      total: filteredTasks.length,
    }));
  }, [filteredTasks.length]);
  
  // Expose refresh function on window object for external use
  useEffect(() => {
    window.taskListRef = {
      refresh: refetchTasks
    };
    
    return () => {
      window.taskListRef = undefined;
    };
  }, [refetchTasks]);

  const handleTaskEdit = useCallback((task: Task) => {
    if (task?.id) {
      navigate(`/tasks/${task.id}/edit`);
    } else {
      message.error('Cannot edit task: Invalid task ID');
    }
  }, [navigate]);

  const handleTableChange = useCallback((newPagination: any) => {
    // Update pagination state
    setPagination({
      current: newPagination.current,
      pageSize: newPagination.pageSize,
      total: newPagination.total || 0
    });
    
    // Note: The query will automatically refetch when pagination changes
    // due to the dependency in the useGetTasksQuery hook
  }, []);

  const [deleteTask, { isLoading: isDeleting }] = useDeleteTaskMutation();

  const handleDeleteTask = useCallback((taskId: string) => {
    confirm({
      title: 'Delete Task',
      icon: <ExclamationCircleOutlined />,
      content: 'Are you sure you want to delete this task?',
      okText: 'Yes',
      okType: 'danger',
      cancelText: 'No',
      onOk: async () => {
        try {
          await deleteTask(taskId).unwrap();
          message.success('Task deleted successfully');
          refetchTasks();
        } catch (error) {
          message.error('Failed to delete task');
        }
      },
    });
  }, [deleteTask, refetchTasks]);

  const [updateTaskStatus] = useUpdateTaskStatusMutation();

  const handleStatusChange = useCallback(async (taskId: string, status: TaskStatus) => {
    try {
      await updateTaskStatus({ 
        id: taskId, 
        status: status as ApiTaskStatus 
      }).unwrap();
      message.success('Task status updated successfully');
      refetchTasks();
    } catch (error: any) {
      message.error(error?.data?.message || 'Failed to update task status');
    }
  }, [updateTaskStatus, refetchTasks]);

  // Handle search
  const handleSearch = (search: string) => {
    handleFilterChange({
      search: search || undefined
    });
  };

  // Handle status filter
  const handleStatusFilter = (status: TaskStatus | undefined) => {
    handleFilterChange({
      status
    });
  };

  // Handle priority filter
  const handlePriorityFilter = (priority: TaskPriority | undefined) => {
    handleFilterChange({
      priority
    });
  };

  // Handle date range filter
  const handleDateRangeChange = (dates: [Dayjs | null, Dayjs | null] | null) => {
    if (dates && dates[0] && dates[1]) {
      handleFilterChange({
        dueDateFrom: dates[0].format('YYYY-MM-DD'),
        dueDateTo: dates[1].format('YYYY-MM-DD')
      });
    } else {
      // Remove date filters when range is cleared
      const { dueDateFrom, dueDateTo, ...rest } = filters;
      handleFilterChange(rest);
    }
  };

  const handleViewModeChange = useCallback((key: string) => {
    setViewMode(key as ViewMode);
  }, []);

  const handleSelectAll = useCallback(() => {
    setSelectedTaskIds(filteredTasks.map(task => task.id));
  }, [filteredTasks]);

  const handleClearSelection = useCallback(() => {
    setSelectedTaskIds([]);
  }, []);

  const handleSelectionChange = useCallback((taskIds: string[]) => {
    setSelectedTaskIds(taskIds);
  }, []);

  return (
    <div className="task-list-page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={2} style={{ margin: 0 }}>Tasks</Title>
      </div>
      
      <TaskSelectionToolbar
        selectedTaskIds={selectedTaskIds}
        totalTasks={filteredTasks.length}
        onSelectAll={handleSelectAll}
        onClearSelection={handleClearSelection}
        onSelectionChange={handleSelectionChange}
        onRefresh={refetchTasks}
      />
      
      <Card>
        <TaskFilters 
          filters={filters}
          onSearch={handleSearch}
          onStatusFilter={handleStatusFilter}
          onPriorityFilter={handlePriorityFilter}
          onDateRangeChange={handleDateRangeChange}
        />

        <Tabs 
          activeKey={viewMode} 
          onChange={handleViewModeChange}
          className="view-mode-tabs"
          style={{ marginTop: 16 }}
          items={[
            {
              key: 'list',
              label: (
                <span>
                  <TableOutlined /> List
                </span>
              ),
              children: (
                <TaskTable 
                  tasks={filteredTasks.slice((pagination.current - 1) * pagination.pageSize, pagination.current * pagination.pageSize)}
                  loading={isLoading || isDeleting}
                  onTaskSelect={handleTaskSelect}
                  onTaskDelete={handleDeleteTask}
                  currentPage={pagination.current}
                  pageSize={pagination.pageSize}
                  total={filteredTasks.length}
                  onTableChange={handleTableChange}
                />
              )
            },
            {
              key: 'board',
              label: (
                <span>
                  <AppstoreOutlined /> Board
                </span>
              ),
              children: (
                <KanbanBoard
                  tasks={filteredTasks}
                  onTaskClick={handleTaskSelect}
                  onStatusChange={handleStatusChange}
                  loading={isLoading}
                  statuses={undefined} // TODO: Replace with project-specific statuses when available
                />
              )
            }
          ]}
        />
      </Card>
    </div>
  );
};

export default TaskListPage;
