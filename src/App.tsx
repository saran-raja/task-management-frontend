import React, { Suspense, useEffect, useState } from 'react';
import { Routes, Route, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { Spin } from 'antd';
import { useAppDispatch, useAppSelector } from './redux/hooks';
import AuthGuard from './components/AuthGuard';
import { routes, AppRoute } from './config/routes';
import { ThemeProvider } from './contexts/ThemeContext';
import './styles/theme.css';

// Loading component for Suspense fallback
export const Loading = () => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100%' }}>
    <Spin size="large" />
  </div>
);

// Component to handle initial auth check
const InitialAuthCheck = ({ children }: { children: React.ReactNode }) => {
  const { token, isAuthenticated, isLoading } = useAppSelector((state) => state.auth);
  const [initialCheckDone, setInitialCheckDone] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    // If we're still loading, do nothing yet
    if (isLoading) return;

    // If we have a token but not authenticated, we need to validate it
    if (token && !isAuthenticated) {
      // Here you would typically validate the token with the server
      // For now, we'll just set initialCheckDone to true after a short delay
      const timer = setTimeout(() => {
        setInitialCheckDone(true);
      }, 500);
      return () => clearTimeout(timer);
    }

    const isPublicRoute = ['/login', '/register'].includes(location.pathname);
    
    // If user is authenticated but trying to access auth pages, redirect to home
    if ((isAuthenticated || token) && isPublicRoute) {
      navigate('/', { replace: true });
      return;
    }
    
    // If no token and not on public route, redirect to login
    if (!token && !isAuthenticated && !isPublicRoute) {
      navigate('/login', { 
        replace: true,
        state: { from: location.pathname }
      });
      return;
    }

    // If we get here, we're either logged in or on the login page
    setInitialCheckDone(true);
  }, [token, isAuthenticated, isLoading, location, navigate]);

  // Don't render children until initial auth check is done
  if (!initialCheckDone) {
    return <Loading />;
  }

  return <>{children}</>;
};

// Component to render routes with protection
const RenderRoutes = () => {
  const renderRoute = (route: AppRoute, parentPath: string = ''): React.ReactNode => {
    const { 
      path, 
      element, 
      children, 
      requiresAuth, 
      roles = [], 
      hiddenInMenu, 
      index: isIndex 
    } = route;
    
    const fullPath = path 
      ? (parentPath ? `${parentPath}/${path}`.replace(/\/+/g, '/') : path)
      : parentPath;
    
    const key = fullPath || `route-${Math.random().toString(36).substr(2, 9)}`;

    // Create route element with protection if needed
    const createRouteElement = (el: React.ReactNode) => {
      if (!el) return null;
      
      if (requiresAuth) {
        return (
          <AuthGuard requiredRoles={roles}>
            {el}
          </AuthGuard>
        );
      }
      
      return el;
    };

    // Handle index routes
    if (isIndex) {
      return (
        <Route
          key={`${key}-index`}
          index
          element={createRouteElement(element)}
        />
      );
    }

    // Handle routes with children
    if (children && children.length > 0) {
      return (
        <Route
          key={key}
          path={path}
          element={createRouteElement(element)}
        >
          {children.map((child) => 
            renderRoute(child)
          )}
        </Route>
      );
    }

    // Skip hidden routes that are not explicitly defined
    if (hiddenInMenu && !path) {
      return null;
    }

    // Handle leaf routes
    return (
      <Route
        key={key}
        path={path}
        element={createRouteElement(element)}
      />
    );
  };

  return <Routes>{routes.map((route) => renderRoute(route))}</Routes>;
};

import { useFetchCurrentUserOnStartup } from './hooks/useFetchCurrentUserOnStartup';

function App() {
  useFetchCurrentUserOnStartup();

  return (
    <ThemeProvider>
      <InitialAuthCheck>
        <RenderRoutes />
      </InitialAuthCheck>
    </ThemeProvider>
  );
}

export default App;
