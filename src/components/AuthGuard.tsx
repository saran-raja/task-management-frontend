import { useEffect, useState, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppSelector } from '../redux/hooks';
import { Spin } from 'antd';

interface AuthGuardProps {
  children: React.ReactNode;
  requiredRoles?: string[];
}

// Function to decode JWT token
const decodeJwt = (token: string) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
};

const AuthGuard = ({ children, requiredRoles = [] }: AuthGuardProps) => {
  const navigate = useNavigate();
  const { token, isAuthenticated, user } = useAppSelector((state) => state.auth);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const location = useLocation();

  // Function to check if user has required role
  const hasRole = useCallback((requiredRoles: string[]) => {
    if (!token) return false;
    
    // 1. Try to get roles from JWT token first
    let roles: string[] = [];
    const decoded = decodeJwt(token);
    if (decoded?.roles) {
      roles = Array.isArray(decoded.roles) ? decoded.roles : [decoded.roles];
    }
    
    // 2. Fall back to user object if no roles in token
    if (roles.length === 0 && user?.role) {
      roles = Array.isArray(user.role) ? user.role : [user.role];
    }
    
    // 3. Clean and normalize roles
    const cleanRoles = roles
      .filter(role => typeof role === 'string')
      .map(role => {
        const cleanRole = role.trim().toUpperCase();
        return cleanRole.startsWith('ROLE_') 
          ? cleanRole 
          : `ROLE_${cleanRole}`;
      });

    // If no roles required, allow access
    if (requiredRoles.length === 0) return true;

    // Check if user has any of the required roles
    return requiredRoles.some(requiredRole => {
      const normalizedReqRole = requiredRole.replace(/^ROLE_/, '').toUpperCase();
      return cleanRoles.some(userRole => {
        const normalizedUserRole = userRole.replace(/^ROLE_/, '').toUpperCase();
        return normalizedUserRole === normalizedReqRole;
      });
    });
  }, [token, user]);

  useEffect(() => {
    const checkAuth = async () => {
      setIsCheckingAuth(true);
      
      try {
        // If no token or not authenticated, redirect to login
        if (!token || !isAuthenticated) {
          // Only redirect if we're not already on the login page
          if (location.pathname !== '/login') {
            navigate('/login', { 
              replace: true, 
              state: { from: location.pathname } 
            });
          }
          return;
        }

        // If we have a token and user is authenticated, check roles
        if (token && isAuthenticated) {
          // Check if user has required role if specified
          if (requiredRoles.length > 0 && !hasRole(requiredRoles)) {
            navigate('/unauthorized', { replace: true });
            return;
          }
        }
      } finally {
        // Always set checking to false when done
        setIsCheckingAuth(false);
      }
    };

    checkAuth();
  }, [token, isAuthenticated, navigate, location, requiredRoles, hasRole]);

  // Show loading spinner only during the initial auth check
  if (isCheckingAuth && location.pathname !== '/login') {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: 'calc(100vh - 64px)', // Adjust based on your header height
        backgroundColor: '#f0f2f5' // Match your layout background
      }}>
        <Spin size="large" />
      </div>
    );
  }

  // If not authenticated, show nothing (redirect will happen in useEffect)
  if (!token || !isAuthenticated) {
    return null;
  }

  // Check role if required
  if (requiredRoles.length > 0 && !hasRole(requiredRoles)) {
    return <div>Unauthorized</div>; // Or your custom unauthorized component
  }

  // If we get here, user is authenticated and has the required role
  return <>{children}</>;
};

export default AuthGuard;
