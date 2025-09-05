import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { useUserPermissions } from '../hooks/useUserPermissions';
import { Layout, Menu, Button, Avatar, Dropdown, Typography, Input, Badge, Breadcrumb, Space, Tooltip, Spin } from 'antd';
import NotificationDropdown from '../components/notifications/NotificationDropdown';
import ThemeToggle from '../components/layout/ThemeToggle';
import {
  DashboardOutlined,
  FileTextOutlined,
  TeamOutlined,
  CalendarOutlined,
  BarChartOutlined,
  UserOutlined,
  SettingOutlined,
  BookOutlined,
  ApiOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  LogoutOutlined,
  SearchOutlined,
  BellOutlined,
  PlusOutlined,
  HomeOutlined,
  ClockCircleOutlined,
  LockOutlined,
  ToolOutlined
} from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import type { TypedUseSelectorHook } from 'react-redux';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';

// Define RootState and AppDispatch types
import { store } from '../redux/store';
import { logout } from '../redux/slices/authSlice';
import type { User } from '../types/user';
import { useHasRole, useHasPermission } from '../hooks/usePermissions';
import RBACTestHelper from '../utils/rbacTestHelper';

type RootState = ReturnType<typeof store.getState>;
type AppDispatch = typeof store.dispatch;

// Auth user type that's compatible with both JWT and our User type
interface AuthUser {
  id?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  // Support both role and roles for backward compatibility
  role?: string | string[];
  roles?: string[];
  [key: string]: any; // For any additional properties
}

// Auth state type
interface AuthState {
  user?: AuthUser | null;
  token?: string | null;
  loading: boolean;
  error: string | null;
}

// Root state with auth
interface AppState {
  auth: AuthState;
}

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

// Menu items configuration
interface MenuItem {
  key: string;
  icon?: React.ReactNode;
  label: string;
  path?: string;
  roles?: string[];
  permissions?: string[];
  children?: MenuItem[];
}

// Define typed hooks at the module level
const useAppDispatch = () => useDispatch<AppDispatch>();
const useAppSelector: TypedUseSelectorHook<AppState> = useSelector;

const MainLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  // Get user data from Redux state
  const user = useAppSelector((state: AppState) => state.auth.user);
  const token = useAppSelector((state: AppState) => state.auth.token);

  // Use permission hooks at component level
  const { isLoading: permissionsLoading } = useUserPermissions();
  const hasTaskView = useHasPermission('TASK_VIEW');
  const hasProjectView = useHasPermission('PROJECT_VIEW');
  const hasTeamView = useHasPermission('TEAM_VIEW');

  // Inline Logo component (from AppSider)
  const Logo: React.FC<{ collapsed: boolean }> = ({ collapsed }) => (
    <div style={{
      height: 64,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '0 16px',
      background: '#001529',
      color: '#fff',
      fontSize: 18,
      fontWeight: 600,
      whiteSpace: 'nowrap',
      overflow: 'hidden',
    }}>
      {collapsed ? 'TM' : 'Task Manager'}
    </div>
  );

  // State for open submenu and selected menu item
  const [openKeys, setOpenKeys] = useState<string[]>(['admin']);
  const [selectedKeys, setSelectedKeys] = useState<string[]>(['dashboard']);

  // Highlight selected menu item based on path - only select leaf nodes
  const getSelectedKeys = () => {
    const path = location.pathname;
    if (path.startsWith('/dashboard')) return ['dashboard'];
    if (path.startsWith('/tasks')) return ['tasks'];
    if (path.startsWith('/projects')) return ['projects'];
    if (path.startsWith('/teams')) return ['teams'];
    if (path.startsWith('/calendar')) return ['calendar'];
    if (path.startsWith('/reports')) return ['reports'];
    if (path.startsWith('/time-tracking')) return ['time-tracking'];
    if (path.startsWith('/users')) return ['users'];
    if (path.startsWith('/settings')) return ['settings'];
    // Only select child menu items, not parent 'admin'
    if (path.startsWith('/admin/users')) return ['/admin/users'];
    if (path.startsWith('/admin/roles')) return ['/admin/roles'];
    if (path.startsWith('/admin/custom-fields')) return ['/admin/custom-fields'];
    if (path.startsWith('/admin/system-settings')) return ['/admin/system-settings'];
    if (path.startsWith('/help/user-guide')) return ['help-guide'];
    if (path.startsWith('/help/api-docs')) return ['help-api'];
    return ['dashboard'];
  };


  // Sync selectedKey and openKeys with location
  useEffect(() => {
    const keys = getSelectedKeys();
    setSelectedKeys(keys);
    // Expand 'admin' submenu if on any admin route
    if (location.pathname.startsWith('/admin')) {
      setOpenKeys(['admin']);
    } else {
      setOpenKeys([]);
    }
  }, [location.pathname]);

  // handleMenuClick logic
  const handleMenuClick = (info: any) => {
    // Prevent navigation for parent menus (admin, help, etc.)
    if (info && info.key) {
      // Only navigate if it's not a parent menu key
      if (info.key !== 'admin' && info.key !== 'help' && info.key !== 'tasks') {
        navigate(info.key);
      }
    }
  };

  const hasReportView = useHasPermission('REPORT_VIEW');
  const hasUserView = useHasPermission('USER_VIEW');
  const hasRoleView = useHasPermission('ROLE_VIEW');
  const hasSystemSettings = useHasPermission('SYSTEM_SETTINGS');
  const isAdmin = useHasRole('ADMIN');

  // Debug RBAC on component mount
  useEffect(() => {
    if (user && token) {
      console.log(' RBAC Debug - MainLayout mounted');
      RBACTestHelper.logUserData();

      // Test key permissions
      const testPermissions = ['TASK_VIEW', 'PROJECT_VIEW', 'TEAM_VIEW', 'USER_VIEW', 'ROLE_VIEW'];
      RBACTestHelper.testPermissions(testPermissions);
    }
  }, [user, token]);

  // Memoize derived user data
  const { avatarUrl, username, email, userRoles } = useMemo(() => {
    // Process user data
    const processedUser = {
      avatarUrl: user?.avatarUrl,
      username: user?.username || user?.firstName || 'User',
      email: user?.email || '',
      userRoles: [] as string[]
    };

    // Process roles
    let roles: string[] = [];

    // 1. Try to get roles from JWT token first
    if (token) {
      try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
          atob(base64)
            .split('')
            .map((c: string) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
            .join('')
        );
        const decoded = JSON.parse(jsonPayload) as { roles?: string | string[] };
        if (decoded?.roles) {
          roles = Array.isArray(decoded.roles) ? decoded.roles : [decoded.roles];
        }
      } catch (e) {
        // Error decoding JWT token
      }
    }

    // 2. Fall back to user object if no roles in token
    if (roles.length === 0 && user) {
      if (user.roles) {
        roles = Array.isArray(user.roles) ? user.roles : [user.roles];
      } else if (user.role) {
        roles = Array.isArray(user.role) ? user.role : [user.role];
      }
    }

    // 3. Clean and normalize roles
    processedUser.userRoles = roles
      .filter((role): role is string => typeof role === 'string')
      .map((role: string) => {
        const cleanRole = role.trim().toUpperCase();
        return cleanRole.startsWith('ROLE_') ? cleanRole : `ROLE_${cleanRole}`;
      })
      .filter(Boolean) as string[];

    return processedUser;
  }, [user, token]);

  // Memoized role check function
  const hasRole = useCallback((requiredRole: string | string[]): boolean => {
    const requiredRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];

    return requiredRoles.some((reqRole: string) => {
      const normalizedReqRole = reqRole.replace(/^ROLE_/, '').toUpperCase();

      return userRoles.some((userRole: string) => {
        const normalizedUserRole = userRole.replace(/^ROLE_/, '').toUpperCase();
        return normalizedUserRole === normalizedReqRole ||
          normalizedUserRole === `ROLE_${normalizedReqRole}` ||
          `ROLE_${normalizedUserRole}` === normalizedReqRole;
      });
    });
  }, [userRoles]);

  // Menu items configuration
  const menuItems: MenuItem[] = [
    {
      key: 'dashboard',
      icon: <DashboardOutlined />,
      label: 'Dashboard',
      path: '/dashboard',
    },
    {
      key: 'tasks',
      icon: <FileTextOutlined />,
      label: 'Tasks',
      path: '/tasks',
      permissions: ['TASK_VIEW']
    },
    {
      key: 'projects',
      icon: <TeamOutlined />,
      label: 'Projects',
      path: '/projects',
      permissions: ['PROJECT_VIEW']
    },
    {
      key: 'teams',
      icon: <TeamOutlined />,
      label: 'Teams',
      path: '/teams',
      permissions: ['TEAM_VIEW']
    },
    {
      key: 'calendar',
      icon: <CalendarOutlined />,
      label: 'Calendar',
      path: '/calendar',
    },
    {
      key: 'gantt',
      icon: <BarChartOutlined />,
      label: 'Timeline',
      path: '/gantt',
      permissions: ['PROJECT_VIEW']
    },
    {
      key: 'reports',
      icon: <BarChartOutlined />,
      label: 'Reports',
      path: '/reports',
      permissions: ['REPORT_VIEW']
    },
    {
      key: 'time-tracking',
      icon: <ClockCircleOutlined />,
      label: 'Time Tracking',
      path: '/time-tracking',
    },
    {
      key: 'admin',
      icon: <SettingOutlined />,
      label: 'Administration',
      roles: ['ADMIN'],
      children: [
        {
          key: '/admin/users',
          label: 'User Management',
          path: '/admin/users',
          icon: <UserOutlined />,
          permissions: ['USER_VIEW']
        },
        {
          key: '/admin/roles',
          label: 'Roles & Permissions',
          path: '/admin/roles',
          icon: <LockOutlined />,
          roles: ['ADMIN'],
          permissions: ['ROLE_VIEW']
        },
        {
          key: '/admin/system-settings',
          label: 'System Settings',
          path: '/admin/system-settings',
          icon: <ToolOutlined />,
          permissions: ['SYSTEM_SETTINGS']
        }
      ]
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: 'Settings',
      path: '/settings',
    },
  ];

  // Filter menu items based on user roles and permissions
  const filteredMenuItems = menuItems.filter(item => {
    // Check role requirements
    if (item.roles && !hasRole(item.roles)) return false;

    // Check permission requirements using pre-computed values
    if (item.permissions) {
      const hasRequiredPermission = item.permissions.some(permission => {
        switch (permission) {
          case 'TASK_VIEW': return hasTaskView;
          case 'PROJECT_VIEW': return hasProjectView;
          case 'TEAM_VIEW': return hasTeamView;
          case 'REPORT_VIEW': return hasReportView;
          case 'USER_VIEW': return hasUserView;
          case 'ROLE_VIEW': return hasRoleView;
          case 'SYSTEM_SETTINGS': return hasSystemSettings;
          default: return false;
        }
      });
      if (!hasRequiredPermission) return false;
    }
    return true;
  }).map(item => {
    // If item has children, filter them too based on roles and permissions
    if (item.children) {
      const filteredChildren = item.children.filter(child => {
        // Check role requirements for child
        if (child.roles && !hasRole(child.roles)) return false;

        // Check permission requirements for child using pre-computed values
        if (child.permissions) {
          const hasRequiredPermission = child.permissions.some(permission => {
            switch (permission) {
              case 'TASK_VIEW': return hasTaskView;
              case 'PROJECT_VIEW': return hasProjectView;
              case 'TEAM_VIEW': return hasTeamView;
              case 'REPORT_VIEW': return hasReportView;
              case 'USER_VIEW': return hasUserView;
              case 'ROLE_VIEW': return hasRoleView;
              case 'SYSTEM_SETTINGS': return hasSystemSettings;
              default: return false;
            }
          });
          if (!hasRequiredPermission) return false;
        }
        return true;
      });
      return { ...item, children: filteredChildren };
    }
    return item;
  });

  const getMenuItems = (items: MenuItem[]) => {
    return items.map(item => {
      if (item.children && item.children.length > 0) {
        return {
          key: item.key,
          icon: item.icon,
          label: <span>{item.label}</span>,
          children: item.children.map((child: MenuItem) => ({
            key: child.key,
            icon: child.icon,
            label: <Link to={child.path!}>{child.label}</Link>,
          })),
          selectable: false, // Prevent parent menu selection
        };
      }
      return {
        key: item.key,
        icon: item.icon,
        label: <Link to={item.path!}>{item.label}</Link>,
      };
    });
  };

  const handleLogout = useCallback(() => {
    dispatch(logout());
    navigate('/login', { replace: true });
  }, [dispatch, navigate]);

  const getOpenKeys = () => {
    const path = location.pathname;
    if (path.startsWith('/help/')) return ['help'];
    if (path.startsWith('/admin/')) return ['admin'];
    if (path.startsWith('/tasks/')) return ['tasks'];
    return [];
  };

  // Breadcrumb generation
  const getBreadcrumbItems = () => {
    const path = location.pathname;
    const pathSegments = path.split('/').filter(Boolean);

    const items = [
      {
        title: <Link to="/dashboard"><HomeOutlined /></Link>,
      }
    ];

    if (pathSegments.length > 0) {
      let currentPath = '';
      pathSegments.forEach((segment, index) => {
        currentPath += `/${segment}`;
        const isLast = index === pathSegments.length - 1;

        // Capitalize and format segment name
        const title = segment.charAt(0).toUpperCase() + segment.slice(1).replace('-', ' ');

        items.push({
          title: isLast ? <span>{title}</span> : <Link to={currentPath}>{title}</Link>,
        });
      });
    }

    return items;
  };

  // Quick actions menu
  const quickActionsMenu = {
    items: [
      { key: 'new-task', label: <Link to="/tasks/create">New Task</Link>, icon: <FileTextOutlined /> },
      { key: 'new-project', label: <Link to="/projects/new">New Project</Link>, icon: <DashboardOutlined /> },
      { key: 'new-team', label: <Link to="/teams/new">New Team</Link>, icon: <TeamOutlined /> },
    ]
  };

  return (
    <>
      <style>
{`
          .custom-menu .ant-menu-item {
            margin: 4px 8px !important;
            border-radius: 8px !important;
            height: 40px !important;
            line-height: 40px !important;
            padding-left: 16px !important;
          }
          .custom-menu .ant-menu-item-selected {
            background: #8b5cf6 !important;
            color: white !important;
          }
          .custom-menu .ant-menu-item:hover {
            background: rgba(139, 92, 246, 0.3) !important;
            color: white !important;
          }
          .custom-menu .ant-menu-submenu-title {
            margin: 4px 8px !important;
            border-radius: 8px !important;
            height: 40px !important;
            line-height: 40px !important;
            padding-left: 16px !important;
          }
          .custom-menu .ant-menu-submenu-selected > .ant-menu-submenu-title {
            background: #8b5cf6 !important;
            color: white !important;
          }
          .custom-menu .ant-menu-submenu-open > .ant-menu-submenu-title {
            background: #8b5cf6 !important;
            color: white !important;
          }
          .custom-menu .ant-menu-submenu .ant-menu-sub {
            background: transparent !important;
            padding-left: 0 !important;
          }
          .custom-menu .ant-menu-submenu .ant-menu-item {
            margin: 2px 16px !important;
            border-radius: 6px !important;
            height: 36px !important;
            line-height: 36px !important;
            padding-left: 24px !important;
          }
          .custom-menu .ant-menu-submenu .ant-menu-item:hover {
            background: rgba(255, 255, 255, 0.1) !important;
          }
          .custom-menu .ant-menu-submenu .ant-menu-item-selected {
            background: rgba(255, 255, 255, 0.15) !important;
          }
        `}
      </style>
      <Layout style={{ minHeight: '100vh' }}>
        <Sider
          trigger={null}
          collapsible
          collapsed={collapsed}
          width={240}
          style={{
            overflow: 'auto',
            height: '100vh',
            position: 'fixed',
            left: 0,
            top: 0,
            bottom: 0,
            zIndex: 100,
            background: 'linear-gradient(180deg, #181c23 0%, #101218 100%)',
          }}
        >
          {permissionsLoading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
              <Spin size="large" style={{ color: '#fff' }} />
            </div>
          ) : (
            <div>
              <div
                style={{
                  height: 64,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  padding: '0 16px',
                  background: 'transparent',
                  color: '#fff',
                  fontSize: 18,
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  borderBottom: '1px solid rgba(255,255,255,0.08)'
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    background: '#8b5cf6',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: collapsed ? 0 : 8
                  }}>
                    <BarChartOutlined style={{ fontSize: 18, color: 'white' }} />
                  </div>
                  {!collapsed && (
                    <div>
                      <div style={{ fontSize: 16, fontWeight: 600, color: 'white' }}>TaskFlow</div>
                      <div style={{ fontSize: 12, color: '#a0aec0', marginTop: -2 }}>Project Management</div>
                    </div>
                  )}
                </span>
              </div>
              {/* Only render menu if user is authenticated and has at least one visible menu item */}
              {user && filteredMenuItems.length > 0 && (
                <Menu
                  theme="dark"
                  mode="inline"
                  selectedKeys={selectedKeys}
                  openKeys={openKeys}
                  onClick={handleMenuClick}
                  onOpenChange={setOpenKeys}
                  onSelect={({ key }) => {
                    // Only allow selection of leaf nodes (not parent menus)
                    const item = filteredMenuItems.find(item => item.key === key);
                    if (item && item.children && item.children.length > 0) {
                      // Prevent selection of parent menus
                      return false;
                    }
                  }}
                  items={getMenuItems(filteredMenuItems)}
                  style={{
                    borderRight: 0,
                    background: 'transparent',
                    padding: '16px 0'
                  }}
                  className="custom-menu"
                />
              )}
              <div
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  padding: '16px',
                  background: 'rgba(0, 0, 0, 0.3)',
                  borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: collapsed ? 0 : '12px', justifyContent: 'flex-start' }}>
                  <div style={{
                    width: collapsed ? 32 : 36,
                    height: collapsed ? 32 : 36,
                    borderRadius: '50%',
                    background: '#8b5cf6',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: collapsed ? 14 : 16,
                    fontWeight: 600
                  }}>
                    SA
                  </div>
                  {!collapsed && (
                    <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                      <div style={{ color: '#fff', fontWeight: 600, fontSize: '14px', textAlign: 'left' }}>
                        System Administrator
                      </div>
                      <div style={{ color: '#a0aec0', fontSize: '12px', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 4 }}>
                        admin@taskflow.com
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981' }}></div>
                      </div>
                    </div>
                  )}
                </div>
                {!collapsed && (
                  <div style={{ display: 'flex', gap: '8px', marginTop: '12px', justifyContent: 'flex-start' }}>
                    <Button 
                      size="small" 
                      icon={<SettingOutlined />}
                      style={{ 
                        flex: 1, 
                        textAlign: 'left',
                        background: 'rgba(255,255,255,0.1)',
                        border: 'none',
                        color: 'white',
                        borderRadius: 6
                      }} 
                      onClick={() => navigate('/settings')}
                    >
                      Settings
                    </Button>
                    <Button 
                      size="small" 
                      icon={<LogoutOutlined />}
                      style={{ 
                        flex: 1, 
                        textAlign: 'left',
                        background: 'rgba(255,255,255,0.1)',
                        border: 'none',
                        color: 'white',
                        borderRadius: 6
                      }} 
                      onClick={handleLogout}
                    >
                      Logout
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}
        </Sider>

        <Layout style={{ marginLeft: collapsed ? 80 : 240, transition: 'margin-left 0.2s' }}>
          <Header
            style={{
              padding: '0 24px',
              background: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
              position: 'sticky',
              top: 0,
              zIndex: 10,
              width: '100%',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <Button
                type="text"
                icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                onClick={() => setCollapsed(!collapsed)}
                style={{ fontSize: '16px', width: 64, height: 64 }}
              />
            </div>

            <div style={{ flex: 1 }}></div>

            {/* Right Section - Search & Actions & User Menu */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {/* Compact Search Bar */}
              <Input
                placeholder="Search..."
                prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
                allowClear
                size="middle"
                style={{
                  width: '250px',
                  borderRadius: '20px',
                  backgroundColor: '#f5f5f5',
                  border: '1px solid #e8e8e8',
                  boxShadow: 'none',
                  transition: 'all 0.3s ease'
                }}
                onPressEnter={(e) => {
                  const value = (e.target as HTMLInputElement).value;
                  if (value.trim()) {
                    navigate(`/search?q=${encodeURIComponent(value.trim())}`);
                  }
                }}
                onFocus={(e) => {
                  e.target.style.backgroundColor = '#ffffff';
                  e.target.style.borderColor = '#1890ff';
                  e.target.style.boxShadow = '0 0 0 2px rgba(24, 144, 255, 0.2)';
                }}
                onBlur={(e) => {
                  e.target.style.backgroundColor = '#f5f5f5';
                  e.target.style.borderColor = '#e8e8e8';
                  e.target.style.boxShadow = 'none';
                }}
              />
              {/* Quick Actions */}
              <Tooltip title="Quick Actions">
                <Dropdown menu={quickActionsMenu} placement="bottomRight" trigger={['click']}>
                  <Button
                    type="text"
                    icon={<PlusOutlined />}
                    style={{ fontSize: '16px', width: 40, height: 40 }}
                  />
                </Dropdown>
              </Tooltip>

              {/* Theme Toggle */}
              <ThemeToggle />

              {/* Notifications */}
              <NotificationDropdown />

              {/* User Menu */}
              <Dropdown
                menu={{
                  items: [
                    { key: 'profile', label: <Link to="/profile">Profile</Link>, icon: <UserOutlined /> },
                    { key: 'settings', label: <Link to="/settings">Settings</Link>, icon: <SettingOutlined /> },
                  ]
                }}
                placement="bottomRight"
                trigger={['click']}
              >
                <div style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 8px', borderRadius: '6px', transition: 'background-color 0.2s' }}>
                  <Avatar src={avatarUrl} icon={<UserOutlined />} size="small" />
                  <Space direction="vertical" size={0} style={{ lineHeight: 1 }}>
                    <Text style={{ fontSize: '14px', fontWeight: 500 }}>
  {username ? username.charAt(0).toUpperCase() + username.slice(1) : ''}
</Text>
                  </Space>
                </div>
              </Dropdown>

            </div>
          </Header>

          <Content style={{ padding: '0', minHeight: 'calc(100vh - 64px)', margin: '0' }}>
            <div style={{ padding: '16px 24px 24px 24px' }}>
              <Outlet />
            </div>
          </Content>
        </Layout>
      </Layout>
    </>
  );
};

export default MainLayout;
