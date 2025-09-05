import { Dayjs } from 'dayjs';
import type { 
  Task as BaseTask, 
  TaskStatus, 
  Priority as TaskPriority,
  Comment as BaseComment,
  Attachment as BaseAttachment
} from '@/types/task';
import type { User as BaseUser } from '@/types/user';
import type { Project as BaseProject } from '@/types/project';

// Re-export shared types
export type { TaskStatus };
// Re-export Priority as TaskPriority for backward compatibility
export type { Priority as TaskPriority } from '@/types/task';

// Extend base types with any additional properties needed for the UI
export interface User extends Omit<BaseUser, 'name'> {
  name?: string; // Make name optional to handle legacy code
}

// Extend the base Project interface
export interface Project extends Omit<BaseProject, 'teamMembers' | 'manager'> {
  // Add any UI-specific project properties here
  teamMembers: User[]; // Make teamMembers required to match BaseProject
  manager?: User; // Make manager optional
}

export interface Comment extends BaseComment {
  // Add any UI-specific comment properties here
  user?: User;
}

export interface Attachment extends BaseAttachment {
  // Add any UI-specific attachment properties here
}

export interface Task extends Omit<BaseTask, 'assignee' | 'reporter' | 'project' | 'createdBy'> {
  // Add any UI-specific task properties here
  assignee?: User;
  assignees?: string[]; // Array of user guuids
  reporter: User;
  project?: Project;
  createdBy: string; // User ID or user object converted to string in mapping
  tags?: string[];
  attachments?: Attachment[];
}

// For backward compatibility, export the values as objects
export const TaskStatusValues = {
  TODO: 'TODO' as const,
  IN_PROGRESS: 'IN_PROGRESS' as const,
  IN_REVIEW: 'IN_REVIEW' as const,
  DONE: 'DONE' as const,
  CANCELLED: 'CANCELLED' as const,
  BLOCKED: 'BLOCKED' as const
} as const;

export const TaskPriorityValues = {
  LOW: 'LOW' as const,
  MEDIUM: 'MEDIUM' as const,
  HIGH: 'HIGH' as const,
  URGENT: 'URGENT' as const
} as const;

export interface TaskFilterParams {
  // Pagination
  page?: number;
  size?: number;
  
  // Filtering
  status?: TaskStatus;
  priority?: TaskPriority;
  search?: string;
  assigneeId?: string;
  projectId?: string;
  
  // Date ranges
  dueDateFrom?: string;
  dueDateTo?: string;
  createdDateFrom?: string;
  createdDateTo?: string;
  updatedDateFrom?: string;
  updatedDateTo?: string;
  
  // Sorting
  sortBy?: 'title' | 'status' | 'priority' | 'dueDate' | 'createdAt' | 'updatedAt';
  sortDirection?: 'asc' | 'desc';
  
  // Additional filters
  reporterId?: string;
  tags?: string[];
}

export interface KanbanColumn {
  key: string;
  title: string;
  status: TaskStatus;
}

export interface TagInfo {
  color: string;
  text: string;
  icon?: React.ReactNode;
}

export type StatusType = 'default' | 'success' | 'processing' | 'error' | 'warning' | undefined;
export type ViewMode = 'list' | 'kanban';

export interface KanbanBoardProps {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  loading: boolean;
}

export interface TaskTableProps {
  tasks: Task[];
  loading: boolean;
  onTaskSelect: (task: Task) => void;
  onTaskDelete: (taskId: string) => void;
  currentPage: number;
  pageSize: number;
  total: number;
  onTableChange: (pagination: any) => void;
}

export interface TaskFiltersProps {
  filters: TaskFilterParams;
  onSearch: (value: string) => void;
  onStatusFilter: (status: TaskStatus | undefined) => void;
  onPriorityFilter: (priority: TaskPriority | undefined) => void;
  onDateRangeChange: (dates: [Dayjs | null, Dayjs | null] | null) => void;
}

export interface UserOption {
  id: string;
  guuid?: string;
  name?: string;
  email?: string;
  username?: string;
  firstName?: string;
  lastName?: string;
}

export interface TaskFormProps {
  task?: Task | null;
  onCancel?: () => void;
  onSubmit: (values: any) => Promise<void> | void;
  loading?: boolean;
  assignableUsers?: UserOption[];
  submitButton?: boolean;
  isEdit?: boolean;
  taskId?: string;
  projectId?: string;
  onFinish?: (values: any) => void | Promise<void>;
  initialValues?: Record<string, any>;
}
