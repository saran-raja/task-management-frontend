import React from 'react';
import { useHasPermission, useHasAnyPermission, useHasRole } from '../../hooks/usePermissions';

interface PermissionGuardProps {
  children: React.ReactNode;
  permission?: string;
  permissions?: string[];
  role?: string;
  requireAll?: boolean;
  fallback?: React.ReactNode;
}

const PermissionGuard: React.FC<PermissionGuardProps> = ({
  children,
  permission,
  permissions,
  role,
  requireAll = false,
  fallback = null,
}) => {
  let hasAccess = false;

  if (role) {
    hasAccess = useHasRole(role);
  } else if (permission) {
    hasAccess = useHasPermission(permission);
  } else if (permissions) {
    hasAccess = requireAll 
      ? permissions.every(perm => useHasPermission(perm))
      : useHasAnyPermission(permissions);
  }

  return hasAccess ? <>{children}</> : <>{fallback}</>;
};

export default PermissionGuard;
