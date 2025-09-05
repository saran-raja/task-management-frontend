import { useAppSelector } from '../redux/hooks';

/**
 * Checks if the current user has the specified permission.
 * @param permission Permission string (e.g., 'TASK_CREATE')
 * @returns boolean
 */
export function useHasPermission(permission: string): boolean {
  const user = useAppSelector((state) => state.auth.user);
  
  // Admin users have all permissions
  if (user?.roles?.some((userRole: any) => userRole.name === 'ADMIN' || userRole === 'ADMIN')) {
    return true;
  }
  
  if (!user?.permissions) return false;
  return user.permissions.includes(permission);
}

/**
 * Checks if the current user has any of the specified permissions.
 * @param permissions Array of permission strings
 * @returns boolean
 */
export function useHasAnyPermission(permissions: string[]): boolean {
  const user = useAppSelector((state) => state.auth.user);
  if (!user?.permissions) return false;
  return permissions.some((perm) => user.permissions?.includes(perm));
}

/**
 * Checks if the current user has all of the specified permissions.
 * @param permissions Array of permission strings
 * @returns boolean
 */
export function useHasAllPermissions(permissions: string[]): boolean {
  const user = useAppSelector((state) => state.auth.user);
  if (!user?.permissions) return false;
  return permissions.every((perm) => user.permissions?.includes(perm));
}

/**
 * Checks if the current user has a specific role.
 * @param role Role string (e.g., 'ADMIN')
 * @returns boolean
 */
export function useHasRole(role: string): boolean {
  const user = useAppSelector((state) => state.auth.user);
  if (!user?.roles) return false;
  return user.roles.some((userRole: any) => userRole.name === role || userRole === role);
}

/**
 * Gets all user permissions
 * @returns Array of permission strings
 */
export function useUserPermissions(): string[] {
  const user = useAppSelector((state) => state.auth.user);
  return user?.permissions || [];
}

/**
 * Gets all user roles
 * @returns Array of role objects or strings
 */
export function useUserRoles(): any[] {
  const user = useAppSelector((state) => state.auth.user);
  return user?.roles || [];
}

/**
 * Checks if user is admin
 * @returns boolean
 */
export function useIsAdmin(): boolean {
  return useHasRole('ADMIN');
}
