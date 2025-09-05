import { useState, useCallback } from 'react';
import { message } from 'antd';
import { 
  useGetTasksQuery, 
  useCreateTaskMutation, 
  useUpdateTaskMutation, 
  useDeleteTaskMutation,
  TaskFilterParams,
  Task,
  TaskStatus,
  Priority
} from '../services/taskService';
import { TaskPriority, Task as TaskType } from '../types/task.types';

export const useTasks = (initialFilters: TaskFilterParams = {}) => {
  const [filters, setFilters] = useState<TaskFilterParams>({
    page: 1,
    size: 10,
    ...initialFilters
  });

  // Fetch tasks with current filters
  const { 
    data: tasksData, 
    isLoading, 
    isError, 
    error, 
    refetch 
  } = useGetTasksQuery(filters);

  const [createTask, { isLoading: isCreating }] = useCreateTaskMutation();
  const [updateTask, { isLoading: isUpdating }] = useUpdateTaskMutation();
  const [deleteTask, { isLoading: isDeleting }] = useDeleteTaskMutation();

  // Handle pagination change
  const handlePageChange = useCallback((page: number, pageSize: number) => {
    setFilters(prev => ({
      ...prev,
      page,
      size: pageSize
    }));
  }, []);

  // Handle filter changes
  const handleFilterChange = useCallback((newFilters: Partial<TaskFilterParams>) => {
    setFilters(prev => ({
      ...prev,
      ...newFilters,
      page: 1 // Reset to first page when filters change
    }));
  }, []);

  // Handle search
  const handleSearch = useCallback((search: string) => {
    handleFilterChange({ search });
  }, [handleFilterChange]);

  // Handle status filter
  const handleStatusFilter = useCallback((status: TaskStatus | undefined) => {
    handleFilterChange({ status, page: 1 });
  }, [handleFilterChange]);

  // Handle priority filter
  const handlePriorityFilter = useCallback((priority: TaskPriority | undefined) => {
    handleFilterChange({ priority, page: 1 });
  }, [handleFilterChange]);

  // Handle assignee filter
  const handleAssigneeFilter = useCallback((assigneeId: string | undefined) => {
    handleFilterChange({ assigneeId, page: 1 });
  }, [handleFilterChange]);

  // Handle date range filter
  const handleDateRangeFilter = useCallback((dates: [string, string] | null) => {
    if (dates) {
      handleFilterChange({
        dueDateFrom: dates[0],
        dueDateTo: dates[1],
        page: 1
      });
    } else {
      const { dueDateFrom, dueDateTo, ...rest } = filters;
      handleFilterChange(rest);
    }
  }, [filters, handleFilterChange]);

  // Handle sorting
  const handleSort = useCallback((sorter: any) => {
    if (sorter.field) {
      handleFilterChange({
        sortBy: sorter.field,
        sortDirection: sorter.order === 'ascend' ? 'asc' : 'desc',
        page: 1
      });
    }
  }, [handleFilterChange]);

  // Create a new task
  const handleCreateTask = async (taskData: Partial<TaskType>) => {
    try {
      // Only send fields that exist on TaskRequest
      const {
        title, description, status, priority, dueDate, assigneeId, projectId, tags, comments, labels
      } = taskData as any;
      await createTask({
        title,
        description,
        status,
        priority,
        dueDate,
        assigneeId,
        projectId,
        tags,
        comments,
        labels
      }).unwrap();
      message.success('Task created successfully');
      return true;
    } catch (error) {
      message.error('Failed to create task');
      console.error('Create task error:', error);
      return false;
    }
  };

  // Update an existing task
  const handleUpdateTask = async (id: string, updates: Partial<TaskType>) => {
    try {
      // Only send fields that exist on TaskRequest
      const {
        title, description, status, priority, dueDate, assigneeId, projectId, tags, comments, labels
      } = updates as any;
      await updateTask({ id, task: {
        title,
        description,
        status,
        priority,
        dueDate,
        assigneeId,
        projectId,
        tags,
        comments,
        labels
      }}).unwrap();
      message.success('Task updated successfully');
      return true;
    } catch (error) {
      message.error('Failed to update task');
      console.error('Update task error:', error);
      return false;
    }
  };

  // Delete a task
  const handleDeleteTask = async (id: string) => {
    try {
      await deleteTask(id).unwrap();
      message.success('Task deleted successfully');
      return true;
    } catch (error) {
      message.error('Failed to delete task');
      console.error('Delete task error:', error);
      return false;
    }
  };

  // Update task status
  const handleStatusUpdate = async (id: string, status: TaskStatus) => {
    try {
      await updateTask({ 
        id, 
        task: { status } 
      }).unwrap();
      message.success('Task status updated');
      return true;
    } catch (error) {
      message.error('Failed to update task status');
      console.error('Update status error:', error);
      return false;
    }
  };

  return {
    // Data
    tasks: tasksData?.content || [],
    total: tasksData?.totalElements || 0,
    currentPage: filters.page || 1,
    pageSize: filters.size || 10,
    filters,
    
    // Loading states
    isLoading,
    isCreating,
    isUpdating,
    isDeleting,
    isError,
    error,
    
    // Actions
    refetch,
    setFilters: handleFilterChange,
    onPageChange: handlePageChange,
    onSearch: handleSearch,
    onStatusFilter: handleStatusFilter,
    onPriorityFilter: handlePriorityFilter,
    onAssigneeFilter: handleAssigneeFilter,
    onDateRangeFilter: handleDateRangeFilter,
    onSort: handleSort,
    onCreate: handleCreateTask,
    onUpdate: handleUpdateTask,
    onDelete: handleDeleteTask,
    onStatusUpdate: handleStatusUpdate,
  };
};

export default useTasks;
