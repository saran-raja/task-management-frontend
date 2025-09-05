import type { User } from './user';

export type ProjectStatus = 'ACTIVE' | 'INACTIVE' | 'COMPLETED' | 'ON_HOLD' | 'PLANNED';

export interface Project {
  id: string;
  guuid?: string; // API uses guuid field
  name: string;
  description?: string;
  status: ProjectStatus;
  startDate?: string;
  endDate?: string;
  owner?: string; // API uses owner field with user ID
  manager?: User; // Made optional to handle cases where manager might be undefined
  teamMembers: User[];
  team?: string[]; // API team field with user IDs
  teamIds?: string[]; // Processed team IDs
  members?: any[]; // Resolved members from teams
  createdAt: string;
  updatedAt: string;
  createdDate?: string; // API uses createdDate
  modifiedDate?: string; // API uses modifiedDate
}

export interface ProjectRequest {
  name: string;
  description?: string;
  status: ProjectStatus;
  startDate?: string;
  endDate?: string;
  managerId: string;
  teamMemberIds: string[];
}

export interface ProjectListResponse {
  content: Project[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}
