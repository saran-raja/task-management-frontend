import type { User } from '@/types/user';
import type { Project } from '@/types/project';

export type TaskStatus = 
  | 'TODO' 
  | 'IN_PROGRESS' 
  | 'IN_REVIEW' 
  | 'DONE' 
  | 'BLOCKED' 
  | 'CANCELLED';

export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export interface Comment {
  id: string;
  content: string;
  author: User;
  taskId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CommentRequest {
  content: string;
  taskId: string;
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  size: number;
  mimeType: string;
  uploadedBy: User;
  uploadedAt: string;
}

export interface Label {
  id: string;
  name: string;
  color: string;
}

export interface CommentType {
  id: string;
  content: string;
  author: User | string;
  taskId: string;
  createdAt: string;
  updatedAt: string;
  createdDate?: string;
  modifiedDate?: string;
}

export interface Task {
  id: string;
  key?: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: Priority;
  dueDate?: string;
  projectId?: string;
  assigneeId?: string;
  assignee?: User | null;
  reporterId?: string;
  reporter?: User | null;
  labels?: Array<string | Label>;
  relatedTasks?: Partial<Task>[];
  estimatedHours?: number;
  timeSpent?: number;
  actualHours?: number;
  createdAt: string;
  updatedAt: string;
  createdBy?: User | string;
  updatedBy?: User | string;
  comments?: CommentType[];
  attachments?: Attachment[];
  project?: Project;
  tags?: string[];
  parentTask?: any;
  subTasks?: Task[];
  isTemplate?: boolean;
  templateName?: string;
  commentsCount?: number;
  attachmentsCount?: number;
  version?: number;
  completedAt?: string;
  templateDescription?: string;
  isRecurring?: boolean;
  recurrencePattern?: string;
  recurrenceInterval?: number;
  recurrenceEndDate?: string;
  dependencies?: any[];
}

export interface TaskRequest {
  title: string;
  description?: string;
  status: TaskStatus;
  priority: Priority;
  dueDate?: string;
  assigneeId?: string;
  assignedTo?: string; // Added to match API
  projectId?: string;
  tags?: string[];
  comments?: CommentType[];
  labels?: Label[];
}

export interface TaskListResponse {
  content: Task[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}
