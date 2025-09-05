// Re-export all types from individual files
export * from './task';
export * from './user';
export * from './project';

// Import types for re-export
import type { User } from './user';
import type { TaskStatus, Priority, Comment, Task, TaskRequest, TaskListResponse } from './task';
import type { Project } from './project';

// Re-export types with explicit exports for better IDE support
export type { 
  User, 
  Task, 
  TaskStatus, 
  Priority, 
  Comment, 
  TaskRequest, 
  TaskListResponse, 
  Project 
};

// Common response type
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  status: number;
}

// Pagination types
export interface Pageable {
  page: number;
  size: number;
  sort?: string;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

// Auth related types
export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface LoginResponse {
  user: User;
  token: string;
  refreshToken: string;
  expiresIn: number;
}

// Generic types for API responses
export interface ListResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

export interface ErrorResponse {
  status: number;
  data: {
    message: string;
    error?: string;
    code?: string;
    timestamp?: string;
    path?: string;
  };
}

// Form types
export interface FormField<T> {
  value: T;
  error?: string;
  touched: boolean;
  required?: boolean;
  validate?: (value: T) => string | undefined;
}

export interface FormState {
  [key: string]: FormField<any>;
}
