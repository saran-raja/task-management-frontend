import React, { useState } from 'react';
import { UserOutlined, MailOutlined, LockOutlined, GoogleOutlined, FacebookOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { Form, Input, Button, Typography, Checkbox, Divider, FormInstance } from 'antd';
import { useRegisterMutation } from '../../services/authService';
import type { RegisterRequest } from '../../services/authService';
import styled from 'styled-components';

const { Title, Text } = Typography;

const AuthContainer = styled.div`
  display: flex;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
`;

const LeftPanel = styled.div`
  flex: 1;
  background: linear-gradient(135deg, #1890ff 0%, #096dd9 100%);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 20px;
  color: white;
  text-align: center;
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-image: url('https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1350&q=80');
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
  padding: 20px;
  background-color: #f8f9fa;
  overflow: auto;
`;

const FormContainer = styled.div`
  width: 100%;
  max-width: 400px;
`;

const StyledTitle = styled(Title)`
  margin-bottom: 8px !important;
  font-weight: 600 !important;
`;

const Subtitle = styled(Text)`
  display: block;
  margin-bottom: 32px;
  color: #666;
`;

// Create a styled form component with proper typing
const StyledForm = styled(Form)<any>`
  width: 100%;
  max-width: 400px;
  margin: 0 auto;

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

  
  .ant-form-item-control-input {
    min-height: 48px;
  }
  
  .ant-input-affix-wrapper, .ant-input {
    padding: 12px 15px;
    border-radius: 8px;
    height: 48px;
    font-size: 15px;
    border: 1px solid #d9d9d9;
    transition: all 0.3s;
    
    &:hover, &:focus {
      border-color: #1890ff;
      box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
    }
  }
  
  .ant-input {
    height: 100%;
  }
  
  .ant-input-prefix {
    margin-right: 10px;
    color: rgba(0, 0, 0, 0.45);
  }
  
  .ant-checkbox-wrapper {
    margin-bottom: 16px;
  }
  
  .ant-form-item-explain {
    margin-top: 4px;
  }
`;

const StyledButton = styled(Button)`
  width: 100%;
  height: 48px;
  font-weight: 500;
  border-radius: 8px;
  margin-top: 8px;
`;

const SocialButton = styled(Button)`
  width: 100%;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 8px 0;
  border-radius: 8px;
  
  .anticon {
    font-size: 18px;
    margin-right: 8px;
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

const TermsText = styled.div`
  font-size: 12px;
  color: #666;
  text-align: center;
  margin-top: 16px;
  
  a {
    font-weight: 500;
  }
`;

interface RegisterFormValues {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  agreeTerms: boolean;
}

type RegisterFormProps = {
  onFinish: (values: RegisterFormValues) => void;
  form: FormInstance<RegisterFormValues>;
};

const RegisterPage: React.FC = () => {
  const [form] = Form.useForm<RegisterFormValues>();
  const [register, { isLoading }] = useRegisterMutation();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  
  const onFinish = async (values: RegisterFormValues) => {
    if (values.password !== values.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (!values.agreeTerms) {
      setError('You must agree to the terms and conditions');
      return;
    }

    try {
      setError(null);
      const registerData: RegisterRequest = {
        username: values.username.trim(),
        email: values.email.trim(),
        password: values.password.trim(),
        firstName: values.username.trim(),
        lastName: ''
      };
      
      await register(registerData).unwrap();
      navigate('/login', { 
        state: { 
          from: '/', 
          message: 'Registration successful! Please log in.' 
        } 
      });
    } catch (err: any) {
      console.error('Registration error:', err);
      setError(err.data?.message || 'Registration failed. Please try again.');
    }
  };

  return (
    <AuthContainer>
      <LeftPanel>
        <LeftPanelContent>
          <img 
            src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80" 
            alt="Team collaboration" 
          />
          <Title level={2} style={{ color: 'white', marginBottom: '16px' }}>Hello, Friend!</Title>
          <Text style={{ 
            color: 'rgba(255, 255, 255, 0.9)', 
            fontSize: '16px', 
            marginBottom: '32px', 
            display: 'block',
            textShadow: '0 1px 3px rgba(0,0,0,0.3)'
          }}>
            Enter your personal details and start your journey with us
          </Text>
          <Link to="/login">
            <Button 
              type="default" 
              size="large" 
              style={{ 
                marginTop: '16px',
                fontWeight: 500,
                padding: '0 24px',
                height: '40px'
              }}
            >
              Sign In
            </Button>
          </Link>
        </LeftPanelContent>
      </LeftPanel>
      
      <RightPanel>
        <FormContainer>
          <StyledTitle level={3}>Create Account</StyledTitle>
          <Subtitle>Fill in your details to create an account</Subtitle>
          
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
          
          <Divider>Or register with email</Divider>

          <StyledForm
            form={form}
            name="register"
            onFinish={onFinish}
            layout="vertical"
            requiredMark={false}
            scrollToFirstError
          >
            <Form.Item
              name="username"
              rules={[
                { required: true, message: 'Please input your username!' },
                { min: 3, message: 'Username must be at least 3 characters' },
                { max: 20, message: 'Username must be at most 20 characters' },
              ]}
            >
              <Input
                prefix={<UserOutlined style={{ color: 'rgba(0, 0, 0, 0.25)' }} />}
                placeholder="Username"
                size="large"
              />
            </Form.Item>

            <Form.Item
              name="email"
              rules={[
                { required: true, message: 'Please input your email!' },
                { type: 'email', message: 'Please enter a valid email address' },
              ]}
            >
              <Input
                prefix={<MailOutlined style={{ color: 'rgba(0, 0, 0, 0.25)' }} />}
                placeholder="Email"
                size="large"
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[
                { required: true, message: 'Please input your password!' },
                { min: 6, message: 'Password must be at least 6 characters' },
              ]}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: 'rgba(0, 0, 0, 0.25)' }} />}
                placeholder="Password"
                size="large"
              />
            </Form.Item>

            <Form.Item
              name="confirmPassword"
              rules={[
                { required: true, message: 'Please confirm your password!' },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('password') === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error('The two passwords do not match!'));
                  },
                }),
              ]}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: 'rgba(0, 0, 0, 0.25)' }} />}
                placeholder="Confirm Password"
                size="large"
              />
            </Form.Item>

            <Form.Item
              name="agreeTerms"
              valuePropName="checked"
              rules={[
                { 
                  validator: (_, value) =>
                    value ? Promise.resolve() : Promise.reject(new Error('You must agree to the terms and conditions')),
                },
              ]}
            >
              <Checkbox>
                I agree to the <a href="/terms">Terms of Service</a> and <a href="/privacy">Privacy Policy</a>
              </Checkbox>
            </Form.Item>

            <Form.Item>
              <StyledButton
                type="primary"
                htmlType="submit"
                size="large"
                loading={isLoading}
              >
                Sign Up
              </StyledButton>
            </Form.Item>
          </StyledForm>

          <FooterText>
            Already have an account? <Link to="/login">Sign in</Link>
          </FooterText>
          
          <TermsText>
            By signing up, you agree to our <a href="/terms">Terms</a> and <a href="/privacy">Privacy Policy</a>
          </TermsText>
        </FormContainer>
      </RightPanel>
    </AuthContainer>
  );
};

export default RegisterPage;
