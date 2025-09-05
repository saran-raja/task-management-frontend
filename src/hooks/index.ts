// Re-export Redux hooks
export { useAppDispatch, useAppSelector } from '../redux/hooks';

// Re-export task service hooks
export {
  useGetTasksQuery,
  useGetTaskByIdQuery,
  useCreateTaskMutation,
  useUpdateTaskMutation,
  useDeleteTaskMutation,
  useUpdateTaskStatusMutation,
  useAddCommentMutation,
  useGetTaskCommentsQuery
} from '../services/taskService';

// Re-export user service hooks
export {
  useGetUsersQuery,
  useGetUserByIdQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation
} from '../services/userService';

// Re-export auth service hooks
export {
  useLoginMutation,
  useRegisterMutation,
  useGetCurrentUserQuery,
  useRefreshTokenMutation
} from '../services/authService';
