import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import authReducer from './slices/authSlice';
import themeReducer from './slices/themeSlice';
import { taskApi } from '../services/taskService';
import { userApi } from '../services/userService';
import { teamApi } from '../services/teamService';
import { projectApi } from '../services/projectService';
import { notificationApi } from '../services/notificationService';
import { timeEntryApi } from '../services/timeEntryService';
import { bulkOperationsApi } from '../services/bulkOperationsService';
import { taskTemplateApi } from '../services/taskTemplateService';
import { userManagementApi } from '../services/userManagementService';
import { rolesApi } from '../services/api/rolesApi';
import { roleApi } from '../services/roleService';
import { userPermissionApi } from '../services/userPermissionService';
import { authApi } from '../services/authService';
import { timeTrackingApi } from '../services/timeTrackingService';
import { reportApi } from '../services/reportService';

export const store = configureStore({
  reducer: {
    [taskApi.reducerPath]: taskApi.reducer,
    [userApi.reducerPath]: userApi.reducer,
    [teamApi.reducerPath]: teamApi.reducer,
    [projectApi.reducerPath]: projectApi.reducer,
    [notificationApi.reducerPath]: notificationApi.reducer,
    [taskTemplateApi.reducerPath]: taskTemplateApi.reducer,
    [userManagementApi.reducerPath]: userManagementApi.reducer,
    [rolesApi.reducerPath]: rolesApi.reducer,
    [roleApi.reducerPath]: roleApi.reducer,
    [userPermissionApi.reducerPath]: userPermissionApi.reducer,
    [timeEntryApi.reducerPath]: timeEntryApi.reducer,
    [bulkOperationsApi.reducerPath]: bulkOperationsApi.reducer,
    [authApi.reducerPath]: authApi.reducer,
    [timeTrackingApi.reducerPath]: timeTrackingApi.reducer,
    [reportApi.reducerPath]: reportApi.reducer,
    auth: authReducer,
    theme: themeReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          'persist/PERSIST',
          'persist/REHYDRATE',
          'persist/PAUSE',
          'persist/PURGE',
          'persist/REGISTER',
        ],
      },
    })
      .concat(taskApi.middleware)
      .concat(userApi.middleware)
      .concat(teamApi.middleware)
      .concat(projectApi.middleware)
      .concat(notificationApi.middleware)
      .concat(taskTemplateApi.middleware)
      .concat(userManagementApi.middleware)
      .concat(rolesApi.middleware)
      .concat(roleApi.middleware)
      .concat(userPermissionApi.middleware)
      .concat(timeEntryApi.middleware)
      .concat(bulkOperationsApi.middleware)
      .concat(authApi.middleware)
      .concat(timeTrackingApi.middleware)
      .concat(reportApi.middleware),
});

// Enable refetchOnFocus/refetchOnReconnect behaviors
setupListeners(store.dispatch);

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState> & {
  theme: {
    theme: 'light' | 'dark' | 'system';
  };
};
export type AppDispatch = typeof store.dispatch;
