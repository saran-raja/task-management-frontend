import React from 'react';
import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAppSelector } from '../redux/hooks';

interface ProtectedRouteProps {
  children?: React.ReactNode;
  roles?: string[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children,
  roles = []
}) => {
  const { token, user } = useAppSelector((state) => state.auth);
  const location = useLocation();

  // If user is not logged in, redirect to login
  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If user doesn't have required role, redirect to dashboard
  if (roles.length > 0 && !roles.includes(user?.role || '')) {
    return <Navigate to="/dashboard" replace />;
  }

  // If all checks pass, render the children or outlet
  return children ? <>{children}</> : <Outlet />;
};

export default ProtectedRoute;
