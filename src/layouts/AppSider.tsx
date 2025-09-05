import React from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Layout, Menu, Button, theme, Avatar } from 'antd';
import type { MenuProps } from 'antd';
import { RootState } from '../store/store';
import { routes, AppRoute } from '../config/routes';
import { 
  DashboardOutlined, 
  ProjectOutlined, 
  TeamOutlined,
  BarChartOutlined,
  UserOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined
} from '@ant-design/icons';
import styled from 'styled-components';

const { Sider } = Layout;

// Create a styled component with mobile menu visibility support
const StyledSider = styled(Sider)<{ $mobileMenuVisible?: boolean }>`
  overflow: hidden;
  height: 100vh;
  position: fixed !important;
  left: 0;
  top: 0;
  bottom: 0;
  z-index: 20;
  box-shadow: 2px 0 8px 0 rgba(29, 35, 41, 0.1);
  transition: all 0.3s ease !important;
  
  .ant-layout-sider-children {
    display: flex;
    flex-direction: column;
    height: 100%;
  }
  
  .ant-menu {
    border-right: none;
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    padding-top: 16px;
  }
  
  @media (max-width: 768px) {
    z-index: 1000;
    transform: ${({ $mobileMenuVisible }) => 
      $mobileMenuVisible ? 'translateX(0)' : 'translateX(-100%)'};
    transition: transform 0.3s ease;
    height: 100%;
    position: fixed !important;
  }
`;

const Logo = styled.div`
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 16px;
  background: #001529;
  color: #fff;
  font-size: 18px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
`;

const CollapseButton = styled(Button)`
  width: 100%;
  height: 48px;
  border-radius: 0;
  border-left: none;
  border-right: none;
  border-color: #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: center;
`;

// Extend the default theme type
declare module 'styled-components' {
  export interface DefaultTheme {
    token: {
      colorBorderSecondary: string;
      colorBgContainer: string;
      colorTextHeading: string;
      colorTextSecondary: string;
      colorPrimary: string;
    };
  }
}

const UserInfo = styled.div`
  padding: 16px;
  border-top: 1px solid ${props => props.theme.token?.colorBorderSecondary || '#f0f0f0'};
  display: flex;
  flex-direction: column;
  gap: 4px;
  background: ${props => props.theme.token?.colorBgContainer || '#fff'};

  .user-name {
    font-weight: 500;
    color: ${props => props.theme.token?.colorTextHeading || 'rgba(0, 0, 0, 0.85)'};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    margin: 0;
  }

  .user-email {
    font-size: 12px;
    color: ${props => props.theme.token?.colorTextSecondary || 'rgba(0, 0, 0, 0.45)'};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &.collapsed {
    padding: 8px;
    text-align: center;
    
    .user-avatar {
      margin: 0 auto;
    }
    
    .user-name,
    .user-email {
      display: none;
    }
  }
`;

const UserAvatar = styled(Avatar)`
  background-color: ${props => props.theme.token?.colorPrimary};
  margin-bottom: 8px;
`;

interface AppSiderProps {
  collapsed: boolean;
  onCollapse: (collapsed: boolean) => void;
  mobileMenuVisible?: boolean;
}

const AppSider: React.FC<AppSiderProps> = ({ collapsed, onCollapse, mobileMenuVisible }) => {
  const { token } = theme.useToken();
  const location = useLocation();
  const user = useSelector((state: RootState) => state.auth.user);
  const navigate = useNavigate();
  
  const toggleCollapse = () => {
    onCollapse(!collapsed);
  };
  
  const hasRole = (roleName: string) => {
    if (!user) return false;
    // Support both user.role (string) and user.roles (array of Role objects)
    if (user.roles && Array.isArray(user.roles) && user.roles.length > 0) {
      return user.roles.some((r: any) => r.name === roleName || r.id === roleName);
    }
    // Fallback to user.role (string)
    return user.role === roleName;
  };

  // Filter routes based on user role and authentication status
  const filterRoutes = (routeList: AppRoute[]): AppRoute[] => {
    return routeList.filter((route) => {
      if (route.hiddenInMenu) return false;
      if (!route.requiresAuth) return true;
      if (!user) return false;
      if (!route.roles || route.roles.length === 0) return true;
      // Support both user.role (string) and user.roles (array of Role objects)
      if (user.roles && Array.isArray(user.roles) && user.roles.length > 0) {
        return route.roles.some(roleName => user.roles.some((r: any) => r.name === roleName || r.id === roleName));
      }
      // Fallback to user.role (string)
      return route.roles.includes(user.role);
    }).map(route => ({
      ...route,
      children: route.children ? filterRoutes(route.children) : undefined
    }));
  };

  const mainRoute = routes.find((r: AppRoute) => r.path === '/');
  let filteredRoutes = filterRoutes(mainRoute?.children || []);
  // Remove single User Management route from sidebar (keep only under admin)
  filteredRoutes = filteredRoutes.filter(r => !(r.path === 'users'));
  
  // Force add Reports menu to sidebar
  const reportsMenu = {
    path: 'reports',
    name: 'Reports',
    icon: <BarChartOutlined />,
    requiresAuth: true,
    roles: [], // No role restrictions - available to all authenticated users
  };

  // Always add Reports menu regardless of filtering
  const finalRoutes = [...filteredRoutes, reportsMenu];
  
  
  // Add timestamp to force re-render
  const timestamp = Date.now();

  // Get all parent keys for the current route for proper highlighting
  const getSelectedKeys = (): string[] => {
    const pathname = location.pathname;
    const keys: string[] = [];

    // Helper to find only the deepest matching route (leaf nodes only)
    const findKeys = (route: AppRoute, parentPath = '') => {
      const fullPath = route.path ? `${parentPath}/${route.path}`.replace(/\/+/g, '/') : parentPath;

      // Only add keys for routes that match exactly and don't have children (leaf nodes)
      if (pathname === fullPath && (!route.children || route.children.length === 0)) {
        keys.push(fullPath);
      }
      
      if (route.children) {
        route.children.forEach((child: AppRoute) => findKeys(child, fullPath));
      }
    };
    
    finalRoutes.forEach(route => findKeys(route));
    return keys;
  };

  // Get the default open keys based on the current route
  const getDefaultOpenKeys = () => {
    const pathname = location.pathname;
    const openKeys: string[] = [];
    
    const checkRoute = (route: AppRoute, parentPath = '') => {
      const fullPath = route.path ? `${parentPath}/${route.path}`.replace(/\/+/g, '/') : parentPath;
      
      if (route.children && pathname.startsWith(fullPath + '/')) {
        openKeys.push(fullPath);
        route.children.forEach((child: AppRoute) => checkRoute(child, fullPath));
      }
    };
    
    finalRoutes.forEach(route => checkRoute(route));
    return openKeys;
  };

  // Map route to menu item
  const createMenuItem = (route: AppRoute, parentPath = ''): any => {
    const fullPath = route.path ? `${parentPath}/${route.path}`.replace(/\/+/g, '/') : parentPath;
    
    if (route.children && route.children.length > 0) {
      const visibleChildren = route.children.filter(child => !child.hiddenInMenu);
      
      if (visibleChildren.length > 0) {
        return {
          key: fullPath,
          icon: route.icon,
          label: route.name,
          children: visibleChildren.map((child: AppRoute) => createMenuItem(child, fullPath)),
          disabled: false, // Keep enabled for expansion
          selectable: false, // Prevent selection
        };
      }
    }
    
    return {
      key: fullPath,
      icon: route.icon,
      label: <Link to={fullPath}>{route.name}</Link>,
      selectable: true,
    };
  };

  // Helper function to find route by key
  const findRouteByKey = (key: string, routes: AppRoute[], parentPath = ''): AppRoute | null => {
    for (const route of routes) {
      const fullPath = route.path ? `${parentPath}/${route.path}`.replace(/\/+/g, '/') : parentPath;
      if (fullPath === key) {
        return route;
      }
      if (route.children) {
        const found = findRouteByKey(key, route.children, fullPath);
        if (found) return found;
      }
    }
    return null;
  };

  const menuItems = finalRoutes.map(route => createMenuItem(route));
  
  // Ensure Reports menu is always present
  const hasReportsInMenuItems = menuItems.some(item => 
    item.label === 'Reports' || 
    (typeof item.label === 'object' && item.label?.props?.children === 'Reports')
  );
  if (!hasReportsInMenuItems) {
    menuItems.push({
      key: '/reports',
      icon: <BarChartOutlined />,
      label: <Link to="/reports">Reports</Link>
    });
  }
  

  return (
    <StyledSider 
      trigger={null} 
      collapsible 
      collapsed={collapsed}
      width={200}
      collapsedWidth={80}
      $mobileMenuVisible={mobileMenuVisible}
      style={{
        marginTop: '0',
        backgroundColor: token.colorBgContainer,
        boxShadow: '2px 0 8px 0 rgba(29, 35, 41, 0.05)',
        zIndex: 10,
      }}
    >
      <Logo>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <BarChartOutlined style={{ fontSize: 22, marginRight: collapsed ? 0 : 8 }} />
          {!collapsed && 'Task Manager'}
        </span>
      </Logo>
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <Menu
          mode="inline"
          selectedKeys={getSelectedKeys()}
          openKeys={getDefaultOpenKeys()}
          onSelect={({ key }) => {
            // Only allow selection of leaf nodes (routes without children)
            const route = findRouteByKey(key, finalRoutes);
            if (route && (!route.children || route.children.length === 0)) {
              // Allow selection for leaf nodes only
              return;
            }
            // Prevent selection for parent menus
            return false;
          }}
          style={{ borderRight: 0, flex: 1 }}
          items={menuItems}
        />
        
        {user && (
          <UserInfo className={collapsed ? 'collapsed' : ''}>
            <UserAvatar 
              size={collapsed ? 'default' : 'large'} 
              icon={<UserOutlined />}
              src={user.avatarUrl}
              className="user-avatar"
            />
            {!collapsed && (
              <>
                <div className="user-name">
                  {user.firstName && user.lastName 
                    ? `${user.firstName} ${user.lastName}`
                    : user.username || 'User'}
                </div>
                <div className="user-email">
                  {user.email || ''}
                </div>
              </>
            )}
          </UserInfo>
        )}
        
        <CollapseButton
          type="text"
          onClick={toggleCollapse}
          icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
        />
      </div>
    </StyledSider>
  );
};

export default AppSider;
