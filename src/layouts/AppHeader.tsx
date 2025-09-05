import React from 'react';
import { Layout, Avatar, Dropdown, Menu, Button, Typography, Badge } from 'antd';
import { 
  BellOutlined, 
  LogoutOutlined, 
  UserOutlined, 
  MenuFoldOutlined, 
  MenuUnfoldOutlined,
  MenuOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { logout } from '../redux/slices/authSlice';
import type { User as AuthUser } from '../services/api/authApi';
import NotificationCenter from '../components/notifications/NotificationCenter';
import styled from 'styled-components';

const { Header } = Layout;
const { Text } = Typography;

const StyledHeader = styled(Header)`
  padding: 0 24px;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 10;
  position: fixed;
  top: 0;
  right: 0;
  left: 200px;
  height: 64px;
  transition: all 0.3s ease;
  
  @media (max-width: 992px) {
    left: 80px;
    padding: 0 16px;
  }
  
  @media (max-width: 768px) {
    left: 0;
    padding: 0 12px;
  }
`;

const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
  
  .desktop-toggle {
    display: none;
    
    @media (min-width: 768px) {
      display: block;
    }
  }
  
  .mobile-toggle {
    @media (min-width: 768px) {
      display: none;
    }
  }
`;

const HeaderRight = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

const Logo = styled.div`
  height: 32px;
  margin-right: 24px;
  font-size: 18px;
  font-weight: 600;
  color: #1890ff;
  display: flex;
  align-items: center;
`;

const NotificationIcon = styled(Badge)`
  .ant-badge-count {
    box-shadow: none;
  }
`;

const UserMenu = styled(Menu)`
  width: 160px;
`;

interface AppHeaderProps {
  collapsed: boolean;
  onToggle: () => void;
  onMobileMenuToggle: () => void;
  mobileMenuVisible: boolean;
}

const AppHeader: React.FC<AppHeaderProps> = ({ 
  collapsed, 
  onToggle, 
  onMobileMenuToggle,
  mobileMenuVisible 
}) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAppSelector((state) => state.auth) as { user: AuthUser | null };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const userMenu = (
    <UserMenu>
      <Menu.Item key="profile" icon={<UserOutlined />} onClick={() => navigate('/profile')}>
        Profile
      </Menu.Item>
      <Menu.Divider />
      <Menu.Item key="logout" icon={<LogoutOutlined />} onClick={handleLogout}>
        Logout
      </Menu.Item>
    </UserMenu>
  );

  return (
    <StyledHeader>
      <HeaderLeft>
        <Button
          className="desktop-toggle"
          type="text"
          icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={onToggle}
          style={{
            fontSize: '16px',
            width: 48,
            height: 48,
            marginRight: 8,
          }}
        />
        <Button
          className="mobile-toggle"
          type="text"
          icon={<MenuOutlined />}
          onClick={onMobileMenuToggle}
          style={{
            fontSize: '16px',
            width: 48,
            height: 48,
            marginRight: 8,
          }}
        />
        <Logo>Task Manager</Logo>
      </HeaderLeft>

      <HeaderRight>
        <NotificationCenter />

        {/* Always show user menu when authenticated, otherwise show nothing */}
        <Dropdown overlay={userMenu} placement="bottomRight" trigger={['click']}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
            <Avatar 
              src={user?.avatarUrl} 
              icon={!user?.avatarUrl ? <UserOutlined /> : undefined} 
              style={{ backgroundColor: user?.avatarUrl ? 'transparent' : '#1890ff' }}
            />
            <Text strong>
              {(user?.firstName && user?.lastName)
                ? `${user.firstName} ${user.lastName}`
                : (user?.username || 'User')}
            </Text>
          </div>
        </Dropdown>
      </HeaderRight>
    </StyledHeader>
  );
};

export default AppHeader;
