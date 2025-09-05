import { TaskStatus, TaskPriority, User } from '../types/task.types';

interface AssigneeStats {
  user: User;
  count: number;
}

export const getStatusColor = (status: TaskStatus): string => {
  const statusColors: Record<TaskStatus, string> = {
    [TaskStatus.TODO]: 'default',
    [TaskStatus.IN_PROGRESS]: 'processing',
    [TaskStatus.IN_REVIEW]: 'warning',
    [TaskStatus.DONE]: 'success',
    [TaskStatus.CANCELLED]: 'error',
    [TaskStatus.BLOCKED]: 'error',
  };
  return statusColors[status] || 'default';
};

export const getPriorityColor = (priority: TaskPriority): string => {
  const priorityColors: Record<TaskPriority, string> = {
    [TaskPriority.LOW]: 'default',
    [TaskPriority.MEDIUM]: 'blue',
    [TaskPriority.HIGH]: 'orange',
    [TaskPriority.URGENT]: 'red',
  };
  return priorityColors[priority] || 'default';
};

export const getStatusOptions = () => {
  return Object.values(TaskStatus).map(status => ({
    value: status,
    label: status.replace('_', ' '),
  }));
};

export const getPriorityOptions = () => {
  return Object.values(TaskPriority).map(priority => ({
    value: priority,
    label: priority.charAt(0) + priority.slice(1).toLowerCase(),
  }));
};

export const filterTasks = (
  tasks: any[], 
  filters: {
    status?: string;
    priority?: string;
    assigneeId?: string;
    search?: string;
    startDate?: string | null;
    endDate?: string | null;
  }
) => {
  return tasks.filter(task => {
    // Filter by status
    if (filters.status && task.status !== filters.status) {
      return false;
    }
    
    // Filter by priority
    if (filters.priority && task.priority !== filters.priority) {
      return false;
    }
    
    // Filter by assignee
    if (filters.assigneeId && task.assignee?.id !== filters.assigneeId) {
      return false;
    }
    
    // Filter by search text
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const matchesSearch = 
        task.title.toLowerCase().includes(searchLower) ||
        task.description?.toLowerCase().includes(searchLower) ||
        task.tags?.some((tag: string) => tag.toLowerCase().includes(searchLower));
      
      if (!matchesSearch) {
        return false;
      }
    }
    
    // Filter by date range
    if (filters.startDate || filters.endDate) {
      const taskDate = task.dueDate ? new Date(task.dueDate) : null;
      
      if (filters.startDate && taskDate && new Date(filters.startDate) > taskDate) {
        return false;
      }
      
      if (filters.endDate && taskDate && new Date(filters.endDate) < taskDate) {
        return false;
      }
    }
    
    return true;
  });
};

export const sortTasks = (tasks: any[], sortBy: string, sortOrder: 'asc' | 'desc') => {
  return [...tasks].sort((a, b) => {
    let valueA = a[sortBy];
    let valueB = b[sortBy];
    
    // Handle nested properties (e.g., assignee.name)
    if (sortBy.includes('.')) {
      const [parent, child] = sortBy.split('.');
      valueA = a[parent]?.[child];
      valueB = b[parent]?.[child];
    }
    
    // Handle date comparison
    if (sortBy === 'dueDate' || sortBy.includes('Date')) {
      const dateA = valueA ? new Date(valueA).getTime() : 0;
      const dateB = valueB ? new Date(valueB).getTime() : 0;
      return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
    }
    
    // Handle string comparison
    if (typeof valueA === 'string' && typeof valueB === 'string') {
      return sortOrder === 'asc' 
        ? valueA.localeCompare(valueB)
        : valueB.localeCompare(valueA);
    }
    
    // Handle number comparison
    return sortOrder === 'asc' 
      ? (valueA || 0) - (valueB || 0)
      : (valueB || 0) - (valueA || 0);
  });
};

export const groupTasksByStatus = (tasks: any[]) => {
  return tasks.reduce((acc, task) => {
    const status = task.status || TaskStatus.TODO;
    if (!acc[status]) {
      acc[status] = [];
    }
    acc[status].push(task);
    return acc;
  }, {} as Record<TaskStatus, any[]>);
};

export const getTaskStats = (tasks: any[]) => {
  const total = tasks.length;
  const completed = tasks.filter(t => t.status === TaskStatus.DONE).length;
  const inProgress = tasks.filter(t => t.status === TaskStatus.IN_PROGRESS).length;
  const overdue = tasks.filter(t => 
    t.dueDate && new Date(t.dueDate) < new Date() && t.status !== TaskStatus.DONE
  ).length;
  
  const byStatus = tasks.reduce((acc, task) => {
    acc[task.status] = (acc[task.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const byPriority = tasks.reduce((acc, task) => {
    acc[task.priority] = (acc[task.priority] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const byAssignee = tasks.reduce<Record<string, AssigneeStats>>((acc, task) => {
    if (task.assignee) {
      const assigneeId = task.assignee.id;
      if (!acc[assigneeId]) {
        acc[assigneeId] = {
          user: task.assignee,
          count: 0
        };
      }
      acc[assigneeId].count++;
    }
    return acc;
  }, {});
  
  return {
    total,
    completed,
    inProgress,
    overdue,
    byStatus,
    byPriority,
    byAssignee: Object.values(byAssignee).sort((a, b) => b.count - a.count)
  };
};
