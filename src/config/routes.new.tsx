import { lazy } from 'react';
import { RouteObject } from 'react-router-dom';

// Lazy load pages for better performance
const LoginPage = lazy(() => import('@/pages/auth/LoginPage'));
const DashboardPage = lazy(() => import('@/pages/dashboard/DashboardPage'));
const TasksPage = lazy(() => import('@/pages/tasks/TasksPage'));
const TaskDetailPageV2 = lazy(() => import('@/pages/tasks/TaskDetailPageV2'));
const TaskCreatePage = lazy(() => import('@/pages/tasks/TaskCreatePage'));
const TaskEditPage = lazy(() => import('@/pages/tasks/TaskEditPage'));
const UsersPage = lazy(() => import('@/pages/users/UsersPage'));
const ProfilePage = lazy(() => import('@/pages/profile/ProfilePage'));
const NotFoundPage = lazy(() => import('@/pages/error/NotFoundPage'));

export interface AppRoute extends Omit<RouteObject, 'children'> {
  path: string;
  name: string;
  component: React.ComponentType;
  icon?: React.ReactNode;
  requiresAuth?: boolean;
  roles?: string[];
  children?: AppRoute[];
}

export const routes: AppRoute[] = [
  {
    path: '/',
    name: 'Dashboard',
    component: DashboardPage,
    requiresAuth: true,
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginPage,
    requiresAuth: false,
  },
  {
    path: '/tasks',
    name: 'Tasks',
    component: TasksPage,
    requiresAuth: true,
  },
  {
    path: '/tasks/new',
    name: 'Create Task',
    component: TaskCreatePage,
    requiresAuth: true,
  },
  {
    path: '/tasks/:id',
    name: 'Task Details',
    component: TaskDetailPageV2,
    requiresAuth: true,
  },
  {
    path: '/tasks/:id/edit',
    name: 'Edit Task',
    component: TaskEditPage,
    requiresAuth: true,
  },
  {
    path: '/users',
    name: 'Users',
    component: UsersPage,
    requiresAuth: true,
    roles: ['ADMIN'],
  },
  {
    path: '/profile',
    name: 'Profile',
    component: ProfilePage,
    requiresAuth: true,
  },
  {
    path: '*',
    name: 'Not Found',
    component: NotFoundPage,
  },
];
