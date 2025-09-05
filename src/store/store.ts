import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import authReducer from '../redux/slices/authSlice';
import { authApi } from '../services/authService';
import { taskApi } from '../services/taskService';
import { projectApi } from '../services/projectService';
import { teamApi } from '../services/teamService';
import { userApi } from '../services/userService';
import { notificationApi } from '../services/notificationService';
import { reportApi } from '../services/reportService';
import { taskTemplateApi } from '../services/taskTemplateService';
import { userManagementApi } from '../services/userManagementService';
import { userPermissionApi } from '../services/userPermissionService';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [authApi.reducerPath]: authApi.reducer,
    [taskApi.reducerPath]: taskApi.reducer,
    [projectApi.reducerPath]: projectApi.reducer,
    [teamApi.reducerPath]: teamApi.reducer,
    [userApi.reducerPath]: userApi.reducer,
    [notificationApi.reducerPath]: notificationApi.reducer,
    [userPermissionApi.reducerPath]: userPermissionApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          'persist/PERSIST',
          'persist/REHYDRATE',
          'persist/REGISTER',
        ],
      },
    }).concat(
      authApi.middleware,
      taskApi.middleware,
      projectApi.middleware,
      teamApi.middleware,
      userApi.middleware,
      notificationApi.middleware,
      userPermissionApi.middleware,
    ),
});

setupListeners(store.dispatch);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
