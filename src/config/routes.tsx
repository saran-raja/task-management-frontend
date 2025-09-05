import { lazy } from 'react';
import { RouteObject, Navigate } from 'react-router-dom';
import { 
  DashboardOutlined, 
  FileTextOutlined, 
  TeamOutlined, 
  UserOutlined,
  CalendarOutlined,
  ProjectOutlined,
  SettingOutlined,
  BookOutlined,
  ApiOutlined,
  BarChartOutlined,
  ClockCircleOutlined,
  BellOutlined
} from '@ant-design/icons';
import React from 'react';
import { Spin } from 'antd';

// Lazy load pages for better performance
const LoginPage = lazy(() => import('../pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('../pages/auth/RegisterPage'));
const DashboardPage = lazy(() => import('../pages/dashboard/DashboardPage'));
const TasksPage = lazy(() => import('../pages/tasks/TasksPage'));
const TaskDetailPage = lazy(() => import('../pages/tasks/TaskDetailPage'));
const TaskCreatePage = lazy(() => import('../pages/tasks/TaskCreatePage'));
const TaskEditPage = lazy(() => import('../pages/tasks/TaskEditPage'));
const UsersPage = lazy(() => import('../pages/users/UsersPage'));
const ProfilePage = lazy(() => import('../pages/profile/ProfilePage'));
const NotFoundPage = lazy(() => import('../pages/error/NotFoundPage'));
const CalendarPage = lazy(() => import('../pages/Calendar'));
const TeamsPage = lazy(() => import('../pages/teams/TeamsPage'));
const TeamDetailPage = lazy(() => import('../pages/teams/TeamDetailPage'));
const ProjectsPage = lazy(() => import('../pages/projects/ProjectsPage'));
const ProjectDetailPage = lazy(() => import('../pages/projects/ProjectDetailPage'));
const SettingsPage = lazy(() => import('../pages/settings/SettingsPage'));
const UserGuidePage = lazy(() => import('../pages/help/UserGuidePage'));
const ApiDocumentationPage = lazy(() => import('../pages/help/ApiDocumentationPage'));
const ReportsPage = lazy(() => import('../components/reports/ReportsPage'));
const TaskTemplatesPage = lazy(() => import('../pages/templates/TaskTemplatesPage'));
const NotificationsPage = lazy(() => import('../pages/notifications/NotificationsPage'));
const RolesPage = lazy(() => import('../pages/admin/RolesPage'));
const RoleDetailPage = lazy(() => import('../pages/admin/RoleDetailPage'));
const RolePermissionsPage = lazy(() => import('../pages/admin/RolePermissionsPage'));
const SystemSettingsPage = lazy(() => import('../pages/admin/SystemSettingsPage'));
const TimeTrackingPage = lazy(() => import('../pages/time-tracking/TimeTrackingPage'));
const MobileStyleTimeTracking = lazy(() => import('../pages/time-tracking/MobileStyleTimeTracking'));
const MobileStyleNotifications = lazy(() => import('../pages/notifications/MobileStyleNotifications'));
const MobileStyleDashboard = lazy(() => import('../pages/dashboard/MobileStyleDashboard'));
const MobileStyleProfile = lazy(() => import('../pages/profile/MobileStyleProfile'));
const MobileStyleTaskCreate = lazy(() => import('../pages/tasks/MobileStyleTaskCreate'));
const GanttPage = lazy(() => import('../pages/gantt/GanttPage'));

// Layouts - Import directly instead of lazy loading to avoid suspension issues
import MainLayout from '../layouts/MainLayout';

export interface AppRouteBase {
  name: string;
  icon?: React.ReactNode;
  requiresAuth?: boolean;
  roles?: string[];
  permissions?: string[];
  hiddenInMenu?: boolean;
}

// Define a simplified route type that's compatible with React Router v6
export type AppRoute = {
  path?: string;
  element?: React.ReactNode;
  children?: AppRoute[];
  index?: boolean;
  caseSensitive?: boolean;
  id?: string;
  loader?: any;
  action?: any;
  errorElement?: React.ReactNode;
  handle?: any;
  // Custom properties
  name: string;
  icon?: React.ReactNode;
  requiresAuth?: boolean;
  roles?: string[];
  permissions?: string[];
  hiddenInMenu?: boolean;
};

// Function to create route elements with proper suspense
const createElement = (Component: React.ComponentType) => (
  <React.Suspense fallback={<div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}><Spin size="large" /></div>}>
    <Component />
  </React.Suspense>
);

export const routes: AppRoute[] = [
  // Public routes
  {
    path: '/login',
    name: 'Login',
    element: createElement(LoginPage),
    requiresAuth: false,
    hiddenInMenu: true
  },
  {
    path: '/register',
    name: 'Register',
    element: createElement(RegisterPage),
    requiresAuth: false,
    hiddenInMenu: true
  },
  
  // Protected routes with MainLayout
  {
    path: '/',
    name: 'Root',
    element: <MainLayout />,
    children: [
      // Dashboard
      {
        path: 'dashboard',
        name: 'Dashboard',
        element: createElement(DashboardPage),
        icon: <DashboardOutlined />,
        requiresAuth: true,
      },
      // Tasks
      {
        path: 'tasks',
        name: 'Tasks',
        element: createElement(TasksPage),
        icon: <FileTextOutlined />,
        requiresAuth: true,
        children: [
          {
            path: 'create',
            name: 'Create Task',
            element: createElement(TaskCreatePage),
            hiddenInMenu: true,
          },
          {
            path: 'new',
            name: 'Create New Task',
            element: createElement(TaskCreatePage),
            hiddenInMenu: true,
          },
          {
            path: 'templates',
            name: 'Task Templates',
            element: createElement(TaskTemplatesPage),
            requiresAuth: true,
          },
          {
            path: ':id',
            name: 'Task Details',
            element: createElement(TaskDetailPage),
            hiddenInMenu: true,
          },
          {
            path: ':id/edit',
            name: 'Edit Task',
            element: createElement(TaskEditPage),
            hiddenInMenu: true,
          },
        ],
      },
      // Teams
      {
        path: 'teams',
        name: 'Teams',
        icon: <TeamOutlined />,
        requiresAuth: true,
        permissions: ['TEAM_VIEW'],
        element: createElement(TeamsPage),
      },
      {
        path: 'teams/:id',
        name: 'Team Details',
        element: createElement(TeamDetailPage),
        hiddenInMenu: true,
        requiresAuth: true,
        permissions: ['TEAM_VIEW'],
      },
      // Projects
      {
        path: 'projects',
        name: 'Projects',
        icon: <ProjectOutlined />,
        requiresAuth: true,
        permissions: ['PROJECT_VIEW'],
        element: createElement(ProjectsPage),
      },
      {
        path: 'projects/:id',
        name: 'Project Details',
        element: createElement(ProjectDetailPage),
        hiddenInMenu: true,
        requiresAuth: true,
        permissions: ['PROJECT_VIEW'],
      },
      {
        path: 'projects/:id/edit',
        name: 'Edit Project',
        element: createElement(lazy(() => import('../pages/projects/ProjectEditPage'))),
        hiddenInMenu: true,
        requiresAuth: true,
        permissions: ['PROJECT_EDIT'],
      },
      // Calendar
      {
        path: 'calendar',
        name: 'Calendar',
        element: createElement(CalendarPage),
        icon: <CalendarOutlined />,
        requiresAuth: true,
      },
      // Gantt Chart
      {
        path: 'gantt',
        name: 'Timeline',
        element: createElement(GanttPage),
        icon: <BarChartOutlined />,
        requiresAuth: true,
        permissions: ['PROJECT_VIEW'],
      },
      // Reports
      {
        path: 'reports',
        name: 'Reports',
        element: createElement(ReportsPage),
        icon: <BarChartOutlined />,
        requiresAuth: true,
        permissions: ['REPORT_VIEW'],
      },
      // Notifications
      {
        path: 'notifications',
        name: 'Notifications',
        element: createElement(NotificationsPage),
        icon: <BellOutlined />,
        requiresAuth: true,
      },
      // Mobile Notifications
      {
        path: 'mobile-notifications',
        name: 'Mobile Notifications',
        element: createElement(MobileStyleNotifications),
        icon: <BellOutlined />,
        requiresAuth: true,
      },
      // Admin Panel
      {
        path: 'admin',
        name: 'Admin Panel',
        icon: <UserOutlined />,
        requiresAuth: true,
        roles: ['ADMIN'],
        children: [
          {
            path: 'users',
            name: 'User Management',
            element: createElement(lazy(() => import('../components/admin/UserManagementPage'))),
            requiresAuth: true,
            roles: ['ADMIN'],
            permissions: ['USER_VIEW'],
          },
          {
            path: 'roles',
            name: 'Roles & Permissions',
            element: createElement(RolesPage),
            requiresAuth: true,
            roles: ['ADMIN'],
            permissions: ['ROLE_VIEW'],
          },
          {
            path: 'roles/:roleId',
            name: 'Role Details',
            element: createElement(RoleDetailPage),
            requiresAuth: true,
            roles: ['ADMIN'],
            hiddenInMenu: true,
          },
          {
            path: 'roles/:roleId/permissions',
            name: 'Role Permissions',
            element: createElement(RolePermissionsPage),
            requiresAuth: true,
            roles: ['ADMIN'],
            hiddenInMenu: true,
          },
          {
            path: 'system-settings',
            name: 'System Settings',
            element: createElement(SystemSettingsPage),
            requiresAuth: true,
            roles: ['ADMIN'],
            permissions: ['SYSTEM_SETTINGS'],
          },
        ],
      },
      // Profile
      {
        path: 'profile',
        name: 'Profile',
        element: createElement(ProfilePage),
        icon: <UserOutlined />,
        requiresAuth: true,
      },
      // Mobile Profile
      {
        path: 'mobile-profile',
        name: 'Mobile Profile',
        element: createElement(MobileStyleProfile),
        icon: <UserOutlined />,
        requiresAuth: true,
      },
      // Time Tracking
      {
        path: 'time-tracking',
        name: 'Time Tracking',
        element: createElement(TimeTrackingPage),
        icon: <ClockCircleOutlined />,
        requiresAuth: true,
      },
      // Mobile Task Create
      {
        path: 'mobile-task-create',
        name: 'Mobile Task Create',
        element: createElement(MobileStyleTaskCreate),
        icon: <FileTextOutlined />,
        requiresAuth: true,
      },
      // Mobile Time Tracking
      {
        path: 'mobile-time-tracking',
        name: 'Mobile Time Tracking',
        element: createElement(MobileStyleTimeTracking),
        icon: <ClockCircleOutlined />,
        requiresAuth: true,
      },
      // Settings
      {
        path: 'settings',
        name: 'Settings',
        element: createElement(SettingsPage),
        icon: <SettingOutlined />,
        requiresAuth: true,
      },
      // Help & Documentation
      {
        path: 'help',
        name: 'Help',
        icon: <BookOutlined />,
        requiresAuth: true,
        children: [
          {
            index: true,
            element: <Navigate to="/help/user-guide" replace />,
            name: 'Help Redirect',
          },
          {
            path: 'user-guide',
            name: 'User Guide',
            element: createElement(UserGuidePage),
            icon: <BookOutlined />,
            requiresAuth: true,
          },
          {
            path: 'api-docs',
            name: 'API Documentation',
            element: createElement(ApiDocumentationPage),
            icon: <ApiOutlined />,
            requiresAuth: true,
          },
        ],
      },
      // Redirect to dashboard by default
      {
        index: true,
        element: <Navigate to="/dashboard" replace />,
        name: 'Home',
      },
      // Not Found
      {
        path: '*',
        name: 'Not Found',
        element: createElement(NotFoundPage),
        hiddenInMenu: true
      }
    ],
  },
  {
    path: '*',
    name: 'Not Found',
    element: createElement(NotFoundPage),
    hiddenInMenu: true
  }
];
