import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { useGetCurrentUserPermissionsQuery } from '../services/userPermissionService';
import { setUser } from '../redux/slices/authSlice';

/**
 * Custom hook to fetch and update user permissions after login
 */
export function useUserPermissions() {
  const dispatch = useAppDispatch();
  const { user, token, isAuthenticated } = useAppSelector((state) => state.auth);
  
  // Only fetch permissions if user is authenticated but doesn't have permissions yet
  const shouldFetchPermissions = isAuthenticated && token && user && (!user.permissions || user.permissions.length === 0);
  
  const { 
    data: permissionsData, 
    error, 
    isLoading,
    refetch 
  } = useGetCurrentUserPermissionsQuery(undefined, {
    skip: !shouldFetchPermissions,
  });

  useEffect(() => {
    if (permissionsData?.data && user) {
      // Update user object with roles and permissions
      const updatedUser = {
        ...user,
        roles: permissionsData.data.roles,
        permissions: permissionsData.data.permissions,
        role: permissionsData.data.roles[0] || 'USER' // Set primary role
      };
      
      dispatch(setUser(updatedUser));
    }
  }, [permissionsData, user, dispatch]);

  return {
    isLoading,
    error,
    refetch,
    hasPermissions: user?.permissions && user.permissions.length > 0
  };
}
