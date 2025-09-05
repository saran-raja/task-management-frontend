// Export types and hooks from each API slice
export {
  // Auth API
  authApi,
  useLoginMutation,
  useRegisterMutation,
  useGetCurrentUserQuery,
  useRefreshTokenMutation,
  type User as AuthUser,
  type LoginRequest,
  type LoginResponse,
  type RegisterRequest
} from './authApi';

// Task API
export {
  taskApi,
  useGetTasksQuery,
  useGetTaskByIdQuery,
  useCreateTaskMutation,
  useUpdateTaskMutation,
  useDeleteTaskMutation,
  useUpdateTaskStatusMutation,
  type Task,
  type TaskRequest,
  type TaskStatus,
  type Priority,
  type TaskListResponse
} from './taskApi';

// User API
export {
  userApi,
  useGetUsersQuery,
  useGetUserByIdQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
  type User,
  type UserListResponse,
  type UserRequest
} from './userApi';

// Roles API
export {
  rolesApi,
  useGetRolesQuery,
  useGetRoleByIdQuery,
  useGetAllPermissionsQuery,
  useCreateRoleMutation,
  useUpdateRoleMutation,
  useDeleteRoleMutation,
  useUpdateRolePermissionsMutation,
  type Role,
  type Permission,
  type RoleRequest,
  type RoleListResponse,
  type PermissionsResponse
} from './rolesApi';
