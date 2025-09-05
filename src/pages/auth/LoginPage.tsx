import React, { useState } from 'react';
import { UserOutlined, LockOutlined, GoogleOutlined, FacebookOutlined } from '@ant-design/icons';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Form, Input, Button, Typography, Divider, Checkbox } from 'antd';
import { useAppDispatch } from '../../redux/hooks';
import { useLoginMutation } from '../../services/authService';
import { loginSuccess, setUser } from '../../redux/slices/authSlice';
import { useGetCurrentUserQuery } from '../../services/api/authApi';
import { LoginResponse } from '../../services/api/authApi';
import styled from 'styled-components';

import { User as AuthUser } from '../../services/api/authApi';

interface User extends Omit<AuthUser, 'role'> {
  role: string; // Keep the single role for backward compatibility
}

const { Title, Text } = Typography;

const AuthContainer = styled.div`
  display: flex;
  min-height: 100vh;
  width: 100%;
  overflow: hidden;
  background: #f0f2f5;
  position: relative;
`;

const LeftPanel = styled.div`
  flex: 0 0 50%;
  background: linear-gradient(135deg, #1890ff 0%, #096dd9 100%);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 40px;
  color: white;
  text-align: center;
  position: relative;
  min-height: 100vh;
  
  @media (max-width: 992px) {
    display: none;
  }
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-image: url('https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=1350&q=80');
    background-size: cover;
    background-position: center;
    opacity: 0.15;
    z-index: 0;
  }
`;

const LeftPanelContent = styled.div`
  position: relative;
  z-index: 1;
  max-width: 380px;
  padding: 10px;
  
  img {
    max-width: 320px;
    height: auto;
    margin-bottom: 30px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  }
`;

const RightPanel = styled.div`
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 24px;
  background: #fff;
  min-height: 100vh;
  
  @media (min-width: 992px) {
    padding: 40px;
  }
`;

const FormContainer = styled.div`
  width: 100%;
  max-width: 400px;
  margin: 0 auto;
  padding: 24px 0;
`;

const StyledTitle = styled(Title)`
  text-align: center;
  margin-bottom: 8px !important;
  color: rgba(0, 0, 0, 0.85) !important;
  font-weight: 600 !important;
`;

const Subtitle = styled.p`
  text-align: center;
  color: #8c8c8c;
  margin: 0 0 32px 0;
  font-size: 14px;
`;

const StyledForm = styled(Form)<any>`
  .ant-form-item {
    margin-bottom: 24px;
  }
  
  .ant-form-item-label {
    padding-bottom: 4px;
    
    > label {
      color: rgba(0, 0, 0, 0.85);
      font-weight: 500;
    }
  }
  
  .ant-input-affix-wrapper, .ant-input {
    border-radius: 6px !important;
    height: 48px !important;
    font-size: 15px !important;
    display: flex !important;
    align-items: center !important;
    
    &:hover, &:focus, &:focus-within {
      border-color: #40a9ff !important;
      box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2) !important;
    }
  }
  
  .ant-input-affix-wrapper:not(.ant-input-password) {
    padding: 0 !important;
    
    .ant-input-prefix {
      padding-left: 11px !important;
      margin-right: 8px !important;
    }
    
    .ant-input {
      padding: 12px 11px 12px 0 !important;
      border: none !important;
      box-shadow: none !important;
      flex: 1 !important;
    }
  }
  
  .ant-input-affix-wrapper.ant-input-password {
    padding: 0 !important;
    height: 48px !important;
    display: flex !important;
    align-items: center !important;
    
    .ant-input-prefix {
      padding-left: 11px !important;
      margin-right: 8px !important;
    }
    
    .ant-input {
      padding: 12px 0 !important;
      height: auto !important;
      border: none !important;
      box-shadow: none !important;
      flex: 1 !important;
    }
    
    .ant-input-suffix {
      padding-right: 11px !important;
    }
  }
  
  .ant-input-password-large.ant-input-affix-wrapper {
    height: 48px !important;
    
    .ant-input {
      padding: 12px 0 !important;
    }
  }
  
  .ant-input-prefix {
    margin-right: 8px;
    color: rgba(0, 0, 0, 0.25);
    display: flex !important;
    align-items: center !important;
  }
  
  .ant-btn {
    height: 44px;
    border-radius: 6px;
    font-weight: 500;
    font-size: 15px;
    transition: all 0.3s;
  }
`;

const StyledButton = styled(Button)`
  width: 100%;
  margin-top: 8px;
  height: 44px;
  font-size: 15px;
  font-weight: 500;
  background: #1890ff;
  border: none;
  transition: all 0.3s;
  
  &:hover, &:focus {
    background: #40a9ff;
    border: none;
    box-shadow: 0 2px 0 rgba(0, 0, 0, 0.045);
  }
  
  &:active {
    background: #096dd9;
  }
  
  &[disabled] {
    background: #f5f5f5;
    color: rgba(0, 0, 0, 0.25);
    border-color: #d9d9d9;
    text-shadow: none;
    box-shadow: none;
  }
`;

const SocialButton = styled(Button)`
  width: 100%;
  margin-bottom: 12px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-weight: 500;
  border-radius: 6px;
  border: 1px solid #d9d9d9;
  background: #fff;
  color: rgba(0, 0, 0, 0.85);
  transition: all 0.3s;
  
  &:hover {
    color: #1890ff;
    border-color: #1890ff;
    background: #fff;
  }
  
  &:active {
    color: #096dd9;
    border-color: #096dd9;
  }
  
  .anticon {
    font-size: 18px;
    display: flex;
    align-items: center;
  }
`;

const FooterText = styled.div`
  text-align: center;
  margin-top: 24px;
  color: #666;
  
  a {
    font-weight: 500;
    margin-left: 4px;
  }
`;

const RememberForgot = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: -8px 0 24px 0;
  
  .ant-checkbox-wrapper {
    font-size: 14px;
    color: rgba(0, 0, 0, 0.65);
  }
  
  a {
    font-size: 14px;
  }
`;

interface LoginFormData {
  usernameOrEmail: string;
  password: string;
  remember: boolean;
}

const LoginPage: React.FC<{}> = () => {
  const [form] = Form.useForm();
  const [login, { isLoading }] = useLoginMutation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState<string | null>(null);
  
  const from = location.state?.from?.pathname || '/';
  
  // Function to decode JWT token
  const decodeJwt = (token: string) => {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (e) {
      console.error('Error decoding JWT:', e);
      return null;
    }
  };

  const fetchUserProfile = async (accessToken: string) => {
    try {
      const result = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:8080/api'}/users/me`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      const response = await result.json();
      if (response && response.data && response.data.user) {
        const { user, roles, permissions } = response.data;
        const userObj = {
          ...user,
          roles: Array.isArray(roles) ? roles : [],
          permissions: Array.isArray(permissions)
            ? permissions.map((p: any) => p.name)
            : [],
        };
        dispatch(setUser(userObj));
        localStorage.setItem('user', JSON.stringify(userObj));
      }
    } catch (e) {
      // fallback: do nothing, user will be fetched on reload
    }
  };

  const onFinish = async (values: LoginFormData) => {
    try {
      setError(null);
      const response = await login({
        usernameOrEmail: values.usernameOrEmail.trim(),
        password: values.password.trim()
      }).unwrap();
      
      // Check if response has data property
      if (response?.data) {
        const { accessToken, refreshToken, username } = response.data;
        
        // Decode the JWT token to get user ID
        const decodedToken = decodeJwt(accessToken);
        
        if (!decodedToken || !decodedToken.userId) {
          throw new Error('Invalid token: Missing user ID');
        }
        
        const userId = decodedToken.userId;
        
        // Create user object from the response data (without roles/permissions)
        const user: User = {
          id: userId, // Use the user ID from the token
          username,
          email: '', // Leave blank, will be updated by fetchUserProfile
          firstName: username.split('.')[0] || 'User',
          lastName: username.split('.').slice(1).join(' ') || '',
          role: 'USER', // Default role, will be fetched separately
          roles: [], // Will be fetched separately
          permissions: [], // Will be fetched separately
          enabled: true,
          avatarUrl: undefined
        } as User; // Type assertion to satisfy TypeScript
        
        dispatch(loginSuccess({
          user,
          token: accessToken
        }));
        
        // Store tokens in localStorage
        localStorage.setItem('token', accessToken);
        if (refreshToken) {
          localStorage.setItem('refreshToken', refreshToken);
        }
        // Fetch and update user profile from /users/me
        await fetchUserProfile(accessToken);
        
        navigate(from, { replace: true });
      } else {
        setError('Invalid server response. Please try again.');
      }
    } catch (err: any) {
      console.error('Login error:', err);
      setError(err.data?.message || 'Login failed. Please check your credentials and try again.');
    }
  };

  return (
    <AuthContainer>
      <LeftPanel>
        <LeftPanelContent>
          <img 
            src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80" 
            alt="Team collaboration" 
          />
          <Title level={2} style={{ color: 'white', marginBottom: '16px' }}>Welcome Back!</Title>
          <Text style={{ 
            color: 'rgba(255, 255, 255, 0.9)', 
            fontSize: '16px',
            textShadow: '0 1px 3px rgba(0,0,0,0.3)'
          }}>
            To keep connected with us please login with your personal info
          </Text>
        </LeftPanelContent>
      </LeftPanel>
      
      <RightPanel>
        <FormContainer>
          <StyledTitle level={3}>Sign In</StyledTitle>
          <Subtitle>Sign in to continue to your account</Subtitle>
          
          {error && (
            <div style={{ 
              color: '#ff4d4f', 
              textAlign: 'center', 
              marginBottom: '16px',
              padding: '10px',
              backgroundColor: '#fff2f0',
              border: '1px solid #ffccc7',
              borderRadius: '4px'
            }}>
              {error}
            </div>
          )}

          <SocialButton>
            <GoogleOutlined /> Continue with Google
          </SocialButton>
          
          <SocialButton>
            <FacebookOutlined /> Continue with Facebook
          </SocialButton>
          
          <Divider>Or continue with email</Divider>

          <StyledForm
            form={form}
            name="login"
            onFinish={onFinish}
            layout="vertical"
            requiredMark={false}
            initialValues={{ remember: true }}
            style={{ width: '100%' }}
          >
            <Form.Item
              name="usernameOrEmail"
              rules={[{ required: true, message: 'Please input your username or email!' }] as const}
            >
              <Input
                prefix={<UserOutlined style={{ color: 'rgba(0, 0, 0, 0.25)' }} />}
                placeholder="Username or Email"
                size="large"
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[{ required: true, message: 'Please input your password!' }] as const}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: 'rgba(0, 0, 0, 0.25)' }} />}
                placeholder="Password"
                size="large"
              />
            </Form.Item>
            
            <RememberForgot>
              <Form.Item name="remember" valuePropName="checked" noStyle>
                <Checkbox>Remember me</Checkbox>
              </Form.Item>
              <Link to="/forgot-password">
                <Text type="secondary">Forgot password?</Text>
              </Link>
            </RememberForgot>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                loading={isLoading}
                style={{ width: '100%' }}
              >
                Sign In
              </Button>
            </Form.Item>
          </StyledForm>

          <FooterText>
            Don't have an account? <Link to="/register">Sign up</Link>
          </FooterText>
        </FormContainer>
      </RightPanel>
    </AuthContainer>
  );
};

export default LoginPage;
