export interface Role {
  id: string;
  name: string;
  description?: string;
}

export interface User {
  permissions?: string[]; // Added for permission-based access control
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  roles: Role[];
  role?: string; // For backward compatibility
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
  createdDate?: string; // Alias for createdAt
  lastLoginDate?: string; // Alias for lastLogin
}

export interface UserRequest {
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  roleIds: string[];
}

export interface UserListResponse {
  content: User[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}
